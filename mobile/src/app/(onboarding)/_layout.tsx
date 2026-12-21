import { Stack } from 'expo-router';
import { usePalette } from '@/theme';

export const unstable_settings = { initialRouteName: 'username' };

/** New profile: username → gender and birthday → confirmation. */
export default function OnboardingLayout() {
  const palette = usePalette();
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: palette.wall } }}>
      <Stack.Screen name="username" />
      <Stack.Screen name="personal-info" />
      <Stack.Screen name="confirmation" />
    </Stack>
  );
}
