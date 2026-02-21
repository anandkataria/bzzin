import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuthStore } from '../src/store/authStore';
import { COLORS } from '../src/constants/theme';

export default function RootLayout() {
  const { isLoading, isAuthenticated, user, loadStoredAuth } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    loadStoredAuth().then(() => setAppReady(true));
  }, []);

  useEffect(() => {
    if (!appReady || isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboarding = segments[0] === 'onboarding';
    const inMainApp = segments[0] === '(tabs)';

    if (!isAuthenticated) {
      // Not logged in - go to auth
      if (!inAuthGroup) {
        router.replace('/(auth)/phone');
      }
    } else {
      // Logged in - check if profile is complete
      const isProfileComplete = user && user.name && user.photos && user.photos.length >= 3;
      
      if (!isProfileComplete) {
        // Profile not complete - go to onboarding
        if (!inOnboarding) {
          router.replace('/onboarding/basic-info');
        }
      } else {
        // Profile complete - go to main app
        if (!inMainApp) {
          router.replace('/(tabs)/bees');
        }
      }
    }
  }, [appReady, isLoading, isAuthenticated, user, segments]);

  if (isLoading || !appReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <StatusBar style="dark" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
});
