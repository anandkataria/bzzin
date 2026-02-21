import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, FONTS, SPACING } from '../src/constants/theme';
import { useAuthStore } from '../src/store/authStore';

export default function SplashScreen() {
  const router = useRouter();
  const { isAuthenticated, user, isLoading } = useAuthStore();

  useEffect(() => {
    // After 2 seconds, navigate based on auth state
    const timer = setTimeout(() => {
      if (isLoading) return;

      if (!isAuthenticated) {
        router.replace('/(auth)/phone');
      } else {
        const isProfileComplete = user && user.name && user.photos && user.photos.length >= 3;
        if (isProfileComplete) {
          router.replace('/(tabs)/bees');
        } else {
          router.replace('/onboarding/basic-info');
        }
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [isLoading, isAuthenticated, user]);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoEmoji}>🐝</Text>
        </View>
        <Text style={styles.title}>Bzzin</Text>
        <Text style={styles.tagline}>Meet people nearby</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  logoEmoji: {
    fontSize: 50,
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: COLORS.background,
    marginBottom: SPACING.sm,
  },
  tagline: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.background,
    opacity: 0.9,
  },
});
