import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../src/constants/theme';
import { useAuthStore, User } from '../../src/store/authStore';
import { authApi } from '../../src/services/api';
import { Chip } from '../../src/components/Chip';
import { Button } from '../../src/components/Button';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateUser } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const userData = await authApi.getMe();
      await updateUser(userData);
    } catch (error) {
      console.error('Error refreshing profile:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/phone');
          },
        },
      ]
    );
  };

  const mainPhoto = user?.photos?.[0] || user?.avatar;
  const otherPhotos = user?.photos?.slice(1) || [];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Main Profile Photo */}
        <View style={styles.profilePhotoContainer}>
          {mainPhoto ? (
            <Image source={{ uri: mainPhoto }} style={styles.profilePhoto} />
          ) : (
            <View style={styles.profilePhotoPlaceholder}>
              <Ionicons name="person" size={64} color={COLORS.textMuted} />
            </View>
          )}
        </View>

        {/* User Info */}
        <View style={styles.userInfo}>
          <Text style={styles.userName}>
            {user?.name || 'Anonymous'}{user?.age ? `, ${user.age}` : ''}
          </Text>
          {user?.profession ? (
            <Text style={styles.userProfession}>{user.profession}</Text>
          ) : null}
          {user?.location?.address ? (
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={16} color={COLORS.textSecondary} />
              <Text style={styles.locationText}>{user.location.address}</Text>
            </View>
          ) : null}
        </View>

        {/* More Photos */}
        {otherPhotos.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              More photos ({otherPhotos.length})
            </Text>
            <View style={styles.photosGrid}>
              {otherPhotos.map((photo, index) => (
                <Image
                  key={index}
                  source={{ uri: photo }}
                  style={styles.gridPhoto}
                />
              ))}
            </View>
          </View>
        )}

        {/* About */}
        {user?.bio ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <View style={styles.card}>
              <Text style={styles.bioText}>{user.bio}</Text>
            </View>
          </View>
        ) : null}

        {/* Interests */}
        {user?.interests && user.interests.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Interests</Text>
            <View style={styles.chipsContainer}>
              {user.interests.map((interest, index) => (
                <Chip
                  key={index}
                  label={typeof interest === 'object' ? (interest as any).label : String(interest)}
                  variant="filled"
                />
              ))}
            </View>
          </View>
        )}

        {/* Personality */}
        {user?.traits && user.traits.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personality</Text>
            <View style={styles.chipsContainer}>
              {user.traits.map((trait, index) => (
                <Chip
                  key={index}
                  label={typeof trait === 'object' ? (trait as any).label : String(trait)}
                />
              ))}
            </View>
          </View>
        )}

        {/* Favourites */}
        {user?.favourites && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Favourites</Text>
            <View style={styles.card}>
              {user.favourites.food && user.favourites.food.length > 0 && (
                <View style={styles.favouriteRow}>
                  <Ionicons name="restaurant-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.favouriteLabel}>Food:</Text>
                  <Text style={styles.favouriteValue}>
                    {user.favourites.food.join(', ')}
                  </Text>
                </View>
              )}
              {user.favourites.movie && user.favourites.movie.length > 0 && (
                <View style={styles.favouriteRow}>
                  <Ionicons name="film-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.favouriteLabel}>Movie:</Text>
                  <Text style={styles.favouriteValue}>
                    {user.favourites.movie.join(', ')}
                  </Text>
                </View>
              )}
              {user.favourites.music && user.favourites.music.length > 0 && (
                <View style={styles.favouriteRow}>
                  <Ionicons name="musical-notes-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.favouriteLabel}>Music:</Text>
                  <Text style={styles.favouriteValue}>
                    {user.favourites.music.join(', ')}
                  </Text>
                </View>
              )}
              {user.favourites.place && user.favourites.place.length > 0 && (
                <View style={styles.favouriteRow}>
                  <Ionicons name="location-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.favouriteLabel}>Place:</Text>
                  <Text style={styles.favouriteValue}>
                    {user.favourites.place.join(', ')}
                  </Text>
                </View>
              )}
              {(!user.favourites.food?.length &&
                !user.favourites.movie?.length &&
                !user.favourites.music?.length &&
                !user.favourites.place?.length) && (
                <Text style={styles.emptyFavourites}>No favourites added yet</Text>
              )}
            </View>
          </View>
        )}

        {/* Logout Button */}
        <View style={styles.logoutContainer}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
            <Text style={styles.logoutText}>Log out</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.lg,
  },
  profilePhotoContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  profilePhoto: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: COLORS.surfaceAlt,
  },
  profilePhotoPlaceholder: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  userName: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  userProfession: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  bioText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  gridPhoto: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceAlt,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  favouriteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  favouriteLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  favouriteValue: {
    flex: 1,
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  emptyFavourites: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  logoutContainer: {
    marginTop: SPACING.xl,
    alignItems: 'center',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  logoutText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.error,
  },
});
