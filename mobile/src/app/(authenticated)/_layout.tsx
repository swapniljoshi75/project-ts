import { Stack } from 'expo-router';
import { usePalette } from '@/theme';

export const unstable_settings = { initialRouteName: '(tabs)' };

/** The signed-in app: the four tabs, plus screens opened on top of them. */
export default function AuthenticatedLayout() {
  const palette = usePalette();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.wall } }}>
      <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      <Stack.Screen name="profile/edit" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
