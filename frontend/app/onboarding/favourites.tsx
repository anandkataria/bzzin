import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../../src/constants/theme';
import { Button } from '../../src/components/Button';
import { useAuthStore } from '../../src/store/authStore';
import { usersApi } from '../../src/services/api';

const MAX_ITEMS_PER_CATEGORY = 4;

interface FavouritesState {
  food: string[];
  movie: string[];
  music: string[];
  place: string[];
}

const CATEGORY_CONFIG = [
  { key: 'food' as const, label: 'Food', icon: 'restaurant-outline', placeholder: 'e.g., Pizza, Sushi' },
  { key: 'movie' as const, label: 'Movie', icon: 'film-outline', placeholder: 'e.g., Inception, The Matrix' },
  { key: 'music' as const, label: 'Music', icon: 'musical-notes-outline', placeholder: 'e.g., Jazz, Rock' },
  { key: 'place' as const, label: 'Place', icon: 'location-outline', placeholder: 'e.g., Paris, Tokyo' },
];

export default function FavouritesScreen() {
  const router = useRouter();
  const { user, updateUser, login, token } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [favourites, setFavourites] = useState<FavouritesState>({
    food: user?.favourites?.food || [],
    movie: user?.favourites?.movie || [],
    music: user?.favourites?.music || [],
    place: user?.favourites?.place || [],
  });
  const [inputValues, setInputValues] = useState({
    food: '',
    movie: '',
    music: '',
    place: '',
  });

  const addItem = (category: keyof FavouritesState) => {
    const value = inputValues[category].trim();
    if (!value) return;
    
    if (favourites[category].length >= MAX_ITEMS_PER_CATEGORY) {
      Alert.alert('Limit Reached', `You can only add up to ${MAX_ITEMS_PER_CATEGORY} items per category.`);
      return;
    }

    if (favourites[category].includes(value)) {
      Alert.alert('Duplicate', 'This item is already in your list.');
      return;
    }

    setFavourites({
      ...favourites,
      [category]: [...favourites[category], value],
    });
    setInputValues({ ...inputValues, [category]: '' });
  };

  const removeItem = (category: keyof FavouritesState, index: number) => {
    setFavourites({
      ...favourites,
      [category]: favourites[category].filter((_, i) => i !== index),
    });
  };

  const handleComplete = async () => {
    setLoading(true);

    try {
      // Get current user data from store
      const currentUser = useAuthStore.getState().user;
      
      if (!currentUser?.id) {
        throw new Error('User not found');
      }

      // Prepare update data
      const updateData = {
        name: currentUser.name,
        age: currentUser.age,
        profession: currentUser.profession,
        gender: currentUser.gender,
        location: currentUser.location,
        bio: currentUser.bio,
        photos: currentUser.photos,
        interests: currentUser.interests,
        traits: currentUser.traits,
        favourites: favourites,
      };

      // Call API to update user
      const updatedUser = await usersApi.updateUser(currentUser.id, updateData);
      
      // Update local store
      await updateUser(updatedUser);
      
      // Navigate to main app
      router.replace('/(tabs)/bees');
    } catch (error: any) {
      console.error('Error completing profile:', error);
      Alert.alert(
        'Error',
        error.response?.data?.detail || 'Failed to complete profile. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.stepIndicator}>
            <View style={[styles.stepDot, styles.stepDotCompleted]} />
            <View style={[styles.stepLine, styles.stepLineCompleted]} />
            <View style={[styles.stepDot, styles.stepDotCompleted]} />
            <View style={[styles.stepLine, styles.stepLineCompleted]} />
            <View style={[styles.stepDot, styles.stepDotCompleted]} />
            <View style={[styles.stepLine, styles.stepLineCompleted]} />
            <View style={[styles.stepDot, styles.stepDotActive]} />
          </View>
          <Text style={styles.stepLabel}>Step 4 of 4</Text>
          <Text style={styles.title}>Favourites</Text>
          <Text style={styles.subtitle}>Share what you love (optional)</Text>
        </View>

        {CATEGORY_CONFIG.map((category) => (
          <View key={category.key} style={styles.categorySection}>
            <View style={styles.categoryHeader}>
              <Ionicons name={category.icon as any} size={20} color={COLORS.primary} />
              <Text style={styles.categoryTitle}>{category.label}</Text>
              <Text style={styles.categoryCount}>
                {favourites[category.key].length}/{MAX_ITEMS_PER_CATEGORY}
              </Text>
            </View>

            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder={category.placeholder}
                placeholderTextColor={COLORS.textMuted}
                value={inputValues[category.key]}
                onChangeText={(text) =>
                  setInputValues({ ...inputValues, [category.key]: text })
                }
                onSubmitEditing={() => addItem(category.key)}
                returnKeyType="done"
              />
              <TouchableOpacity
                style={[
                  styles.addButton,
                  !inputValues[category.key].trim() && styles.addButtonDisabled,
                ]}
                onPress={() => addItem(category.key)}
                disabled={!inputValues[category.key].trim()}
              >
                <Ionicons name="add" size={24} color={COLORS.textOnPrimary} />
              </TouchableOpacity>
            </View>

            {favourites[category.key].length > 0 && (
              <View style={styles.itemsContainer}>
                {favourites[category.key].map((item, index) => (
                  <View key={index} style={styles.item}>
                    <Text style={styles.itemText}>{item}</Text>
                    <TouchableOpacity
                      onPress={() => removeItem(category.key, index)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Ionicons name="close" size={18} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}

        <View style={styles.footer}>
          <Button
            title="Complete Profile"
            onPress={handleComplete}
            size="lg"
            loading={loading}
            style={styles.completeButton}
          />
          <TouchableOpacity onPress={handleComplete} disabled={loading}>
            <Text style={styles.skipText}>Skip for now</Text>
          </TouchableOpacity>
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
    marginBottom: SPACING.xl,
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
  categorySection: {
    marginBottom: SPACING.xl,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  categoryTitle: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  categoryCount: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  inputRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonDisabled: {
    backgroundColor: COLORS.border,
  },
  itemsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.xs,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
  },
  itemText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.primaryDark,
    fontWeight: '500',
  },
  footer: {
    marginTop: 'auto',
    paddingTop: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.md,
  },
  completeButton: {
    width: '100%',
  },
  skipText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
});
