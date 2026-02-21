import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../src/constants/theme';
import { usersApi, User } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';
import { Chip } from '../../src/components/Chip';

export default function BeesScreen() {
  const { user: currentUser } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setError(null);
      const data = await usersApi.getUsers();
      setUsers(data);
    } catch (err: any) {
      console.error('Error fetching users:', err);
      setError(err.response?.data?.detail || 'Failed to load users');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchUsers();
  }, [fetchUsers]);

  const openUserProfile = (user: User) => {
    setSelectedUser(user);
    setModalVisible(true);
  };

  const renderUserCard = ({ item }: { item: User }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => openUserProfile(item)}
      activeOpacity={0.9}
    >
      <View style={styles.cardImageContainer}>
        {item.photos && item.photos.length > 0 ? (
          <Image source={{ uri: item.photos[0] }} style={styles.cardImage} />
        ) : (
          <View style={styles.placeholderImage}>
            <Ionicons name="person" size={64} color={COLORS.textMuted} />
          </View>
        )}
        {item.distance !== undefined && item.distance !== null && (
          <View style={styles.distanceBadge}>
            <Ionicons name="location" size={12} color={COLORS.textOnPrimary} />
            <Text style={styles.distanceText}>{item.distance} km</Text>
          </View>
        )}
      </View>
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardName}>
            {item.name || 'Anonymous'}{item.age ? `, ${item.age}` : ''}
          </Text>
        </View>
        {item.bio ? (
          <Text style={styles.cardBio} numberOfLines={2}>
            {item.bio}
          </Text>
        ) : null}
        {item.interests && item.interests.length > 0 && (
          <View style={styles.cardInterests}>
            {item.interests.slice(0, 3).map((interest, index) => (
              <View key={index} style={styles.interestTag}>
                <Text style={styles.interestText}>
                  {typeof interest === 'object' ? (interest as any).label : interest}
                </Text>
              </View>
            ))}
            {item.interests.length > 3 && (
              <Text style={styles.moreInterests}>+{item.interests.length - 3}</Text>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderUserModal = () => {
    if (!selectedUser) return null;

    return (
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Ionicons name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Profile</Text>
            <View style={{ width: 44 }} />
          </View>

          <ScrollView 
            style={styles.modalContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Photos Grid */}
            {selectedUser.photos && selectedUser.photos.length > 0 && (
              <View style={styles.photosGrid}>
                {selectedUser.photos.slice(0, 6).map((photo, index) => (
                  <Image
                    key={index}
                    source={{ uri: photo }}
                    style={[
                      styles.gridPhoto,
                      index === 0 && styles.mainGridPhoto,
                    ]}
                  />
                ))}
              </View>
            )}

            {/* User Info */}
            <View style={styles.userInfo}>
              <Text style={styles.userName}>
                {selectedUser.name || 'Anonymous'}{selectedUser.age ? `, ${selectedUser.age}` : ''}
              </Text>
              {selectedUser.profession ? (
                <Text style={styles.userProfession}>{selectedUser.profession}</Text>
              ) : null}
              {selectedUser.location?.address ? (
                <View style={styles.locationRow}>
                  <Ionicons name="location-outline" size={16} color={COLORS.textSecondary} />
                  <Text style={styles.locationText}>{selectedUser.location.address}</Text>
                </View>
              ) : null}
            </View>

            {/* Bio */}
            {selectedUser.bio ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>About</Text>
                <Text style={styles.bioText}>{selectedUser.bio}</Text>
              </View>
            ) : null}

            {/* Interests */}
            {selectedUser.interests && selectedUser.interests.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Interests</Text>
                <View style={styles.chipsContainer}>
                  {selectedUser.interests.map((interest, index) => (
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
            {selectedUser.traits && selectedUser.traits.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Personality</Text>
                <View style={styles.chipsContainer}>
                  {selectedUser.traits.map((trait, index) => (
                    <Chip
                      key={index}
                      label={typeof trait === 'object' ? (trait as any).label : String(trait)}
                    />
                  ))}
                </View>
              </View>
            )}

            {/* Favourites */}
            {selectedUser.favourites && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Favourites</Text>
                {selectedUser.favourites.food && selectedUser.favourites.food.length > 0 && (
                  <View style={styles.favouriteRow}>
                    <Ionicons name="restaurant-outline" size={18} color={COLORS.primary} />
                    <Text style={styles.favouriteLabel}>Food:</Text>
                    <Text style={styles.favouriteValue}>
                      {selectedUser.favourites.food.join(', ')}
                    </Text>
                  </View>
                )}
                {selectedUser.favourites.movie && selectedUser.favourites.movie.length > 0 && (
                  <View style={styles.favouriteRow}>
                    <Ionicons name="film-outline" size={18} color={COLORS.primary} />
                    <Text style={styles.favouriteLabel}>Movie:</Text>
                    <Text style={styles.favouriteValue}>
                      {selectedUser.favourites.movie.join(', ')}
                    </Text>
                  </View>
                )}
                {selectedUser.favourites.music && selectedUser.favourites.music.length > 0 && (
                  <View style={styles.favouriteRow}>
                    <Ionicons name="musical-notes-outline" size={18} color={COLORS.primary} />
                    <Text style={styles.favouriteLabel}>Music:</Text>
                    <Text style={styles.favouriteValue}>
                      {selectedUser.favourites.music.join(', ')}
                    </Text>
                  </View>
                )}
                {selectedUser.favourites.place && selectedUser.favourites.place.length > 0 && (
                  <View style={styles.favouriteRow}>
                    <Ionicons name="location-outline" size={18} color={COLORS.primary} />
                    <Text style={styles.favouriteLabel}>Place:</Text>
                    <Text style={styles.favouriteValue}>
                      {selectedUser.favourites.place.join(', ')}
                    </Text>
                  </View>
                )}
              </View>
            )}

            <View style={{ height: SPACING.xxl }} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.locationButton}>
          <Ionicons name="location" size={16} color={COLORS.primary} />
          <Text style={styles.locationButtonText}>
            {currentUser?.location?.address?.slice(0, 3).toUpperCase() || 'LOC'}
          </Text>
        </TouchableOpacity>
        <View style={styles.logoContainer}>
          <Text style={styles.logoEmoji}>🐝</Text>
          <Text style={styles.logoText}>Bzzin</Text>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* Title */}
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Bees Nearby</Text>
        <Text style={styles.subtitle}>
          {users.length > 0 
            ? `${users.length} ${users.length === 1 ? 'person' : 'people'} found`
            : 'Discover people around you'
          }
        </Text>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Finding bees nearby...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchUsers}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : users.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyEmoji}>🐝</Text>
          <Text style={styles.emptyTitle}>No one nearby yet</Text>
          <Text style={styles.emptyText}>Check back later!</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          renderItem={renderUserCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.primary}
            />
          }
        />
      )}

      {renderUserModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
  },
  locationButtonText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  logoEmoji: {
    fontSize: 24,
  },
  logoText: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  notificationButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  listContent: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.md,
    marginBottom: SPACING.md,
  },
  cardImageContainer: {
    width: '100%',
    aspectRatio: 1,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  distanceBadge: {
    position: 'absolute',
    bottom: SPACING.sm,
    left: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  distanceText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    color: COLORS.textOnPrimary,
  },
  cardContent: {
    padding: SPACING.md,
  },
  cardHeader: {
    marginBottom: SPACING.xs,
  },
  cardName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  cardBio: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  cardInterests: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  interestTag: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
  },
  interestText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '500',
    color: COLORS.primaryDark,
  },
  moreInterests: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
    marginLeft: 4,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  errorText: {
    marginTop: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.error,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
  },
  retryText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.textOnPrimary,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalContent: {
    flex: 1,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: SPACING.sm,
    gap: SPACING.xs,
  },
  gridPhoto: {
    width: '32%',
    aspectRatio: 1,
    borderRadius: RADIUS.sm,
  },
  mainGridPhoto: {
    width: '66%',
    aspectRatio: 1,
  },
  userInfo: {
    padding: SPACING.lg,
    alignItems: 'center',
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
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  bioText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    lineHeight: 22,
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
});
