import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../src/constants/theme';
import { Button } from '../../src/components/Button';
import { useAuthStore } from '../../src/store/authStore';

const MIN_PHOTOS = 3;
const MAX_PHOTOS = 6;

export default function PhotosScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuthStore();
  const [photos, setPhotos] = useState<string[]>(user?.photos || []);
  const [loading, setLoading] = useState(false);

  const pickImage = async (index?: number) => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant camera roll permissions to add photos.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 5],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets[0].base64) {
        const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
        
        if (index !== undefined) {
          // Replace existing photo
          const newPhotos = [...photos];
          newPhotos[index] = base64Image;
          setPhotos(newPhotos);
        } else {
          // Add new photo
          if (photos.length < MAX_PHOTOS) {
            setPhotos([...photos, base64Image]);
          }
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const removePhoto = (index: number) => {
    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setPhotos(photos.filter((_, i) => i !== index));
          },
        },
      ]
    );
  };

  const handleNext = async () => {
    if (photos.length < MIN_PHOTOS) {
      Alert.alert(
        'More Photos Needed',
        `Please add at least ${MIN_PHOTOS} photos to continue.`
      );
      return;
    }

    await updateUser({ photos, avatar: photos[0] });
    router.push('/onboarding/bio-interests');
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.stepIndicator}>
            <View style={[styles.stepDot, styles.stepDotCompleted]} />
            <View style={[styles.stepLine, styles.stepLineCompleted]} />
            <View style={[styles.stepDot, styles.stepDotActive]} />
            <View style={styles.stepLine} />
            <View style={styles.stepDot} />
            <View style={styles.stepLine} />
            <View style={styles.stepDot} />
          </View>
          <Text style={styles.stepLabel}>Step 2 of 4</Text>
          <Text style={styles.title}>Add Photos</Text>
          <Text style={styles.subtitle}>
            Add {MIN_PHOTOS}-{MAX_PHOTOS} photos. First one will be your main photo.
          </Text>
        </View>

        <View style={styles.photoCount}>
          <Text style={[
            styles.countText,
            photos.length >= MIN_PHOTOS && styles.countTextValid,
          ]}>
            {photos.length} of {MAX_PHOTOS} photos
          </Text>
          {photos.length < MIN_PHOTOS && (
            <Text style={styles.minText}>
              (min {MIN_PHOTOS} required)
            </Text>
          )}
        </View>

        <View style={styles.photosGrid}>
          {[...Array(MAX_PHOTOS)].map((_, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.photoSlot,
                index === 0 && styles.mainPhotoSlot,
              ]}
              onPress={() => photos[index] ? null : pickImage()}
            >
              {photos[index] ? (
                <>
                  <Image
                    source={{ uri: photos[index] }}
                    style={styles.photo}
                  />
                  <View style={styles.photoActions}>
                    <TouchableOpacity
                      style={styles.photoAction}
                      onPress={() => pickImage(index)}
                    >
                      <Ionicons name="camera" size={16} color={COLORS.textOnPrimary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.photoAction, styles.photoActionDelete]}
                      onPress={() => removePhoto(index)}
                    >
                      <Ionicons name="trash" size={16} color={COLORS.textOnPrimary} />
                    </TouchableOpacity>
                  </View>
                  {index === 0 && (
                    <View style={styles.mainBadge}>
                      <Text style={styles.mainBadgeText}>Main</Text>
                    </View>
                  )}
                </>
              ) : (
                <View style={styles.emptySlot}>
                  <Ionicons name="add" size={32} color={COLORS.primary} />
                  {index === 0 && (
                    <Text style={styles.emptyText}>Main photo</Text>
                  )}
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.tips}>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
            <Text style={styles.tipText}>Clear face photos work best</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
            <Text style={styles.tipText}>Show your personality</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Button
            title="Next"
            onPress={handleNext}
            size="lg"
            disabled={photos.length < MIN_PHOTOS}
            style={styles.nextButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    marginTop: SPACING.xl,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.border,
  },
  stepDotActive: {
    backgroundColor: COLORS.primary,
  },
  stepDotCompleted: {
    backgroundColor: COLORS.success,
  },
  stepLine: {
    width: 24,
    height: 2,
    backgroundColor: COLORS.border,
    marginHorizontal: 4,
  },
  stepLineCompleted: {
    backgroundColor: COLORS.success,
  },
  stepLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  photoCount: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  countText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  countTextValid: {
    color: COLORS.success,
  },
  minText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  photoSlot: {
    width: '31%',
    aspectRatio: 0.8,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  mainPhotoSlot: {
    width: '48%',
    aspectRatio: 0.8,
    borderColor: COLORS.primary,
  },
  photo: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  emptySlot: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  photoActions: {
    position: 'absolute',
    bottom: SPACING.xs,
    right: SPACING.xs,
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  photoAction: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoActionDelete: {
    backgroundColor: COLORS.error,
  },
  mainBadge: {
    position: 'absolute',
    top: SPACING.xs,
    left: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primary,
  },
  mainBadgeText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    color: COLORS.textOnPrimary,
  },
  tips: {
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  tipText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  footer: {
    marginTop: 'auto',
  },
  nextButton: {
    width: '100%',
  },
});
