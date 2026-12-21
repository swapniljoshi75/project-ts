import { Stack } from 'expo-router';
import { usePalette } from '@/theme';

export const unstable_settings = { initialRouteName: 'index' };

/** Landing → Login → OTP. */
export default function PublicLayout() {
  const palette = usePalette();
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: palette.wall } }}>
      <Stack.Screen name="index" options={{ animation: 'fade' }} />
      <Stack.Screen name="login" />
      <Stack.Screen name="otp" />
    </Stack>
  );
}
