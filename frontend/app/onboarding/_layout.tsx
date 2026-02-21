import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="basic-info" />
      <Stack.Screen name="photos" />
      <Stack.Screen name="bio-interests" />
      <Stack.Screen name="favourites" />
    </Stack>
  );
}
