import { useCallback, useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AnimatedSplash } from '@/components/common/AnimatedSplash';
import { ToastHost } from '@/components/common/ToastHost';
import { useAppFonts } from '@/hooks/useAppFonts';
import { useAuthStore } from '@/store/auth.store';
import { useRoomStore } from '@/store/room.store';
import { usePalette } from '@/theme';

// Keep the native splash up until the brand fonts are ready.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

/**
 * The root of the app. It loads fonts, the lamp setting and the saved session,
 * then shows only the screens that fit where the person is:
 * - signed out: the landing page and Google sign-in;
 * - signed in, profile not set up: the profile form;
 * - signed in: home and edit profile (signed-in people never see the landing page;
 *   they get the splash screen while the session is checked).
 */
export default function RootLayout() {
  const fontsReady = useAppFonts();
  const hydrateRoom = useRoomStore((state) => state.hydrate);
  const status = useAuthStore((state) => state.status);
  const restoreSession = useAuthStore((state) => state.restoreSession);
  const palette = usePalette();
  const [splashDone, setSplashDone] = useState(false);
  const finishSplash = useCallback(() => setSplashDone(true), []);

  useEffect(() => {
    hydrateRoom();
    restoreSession();
  }, [hydrateRoom, restoreSession]);

  useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsReady]);

  if (!fontsReady) return null;
  const restoring = status === 'restoring';

  return (
    <SafeAreaProvider>
      <StatusBar style={palette.mode === 'dark' ? 'light' : 'dark'} />
      {restoring ? null : (
        <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: palette.wall } }}>
          <Stack.Protected guard={status === 'signedOut'}>
            <Stack.Screen name="index" />
            <Stack.Screen name="sign-in" options={{ animation: 'slide_from_right' }} />
          </Stack.Protected>
          <Stack.Protected guard={status === 'needsProfile'}>
            <Stack.Screen name="setup-profile" />
          </Stack.Protected>
          <Stack.Protected guard={status === 'signedIn'}>
            <Stack.Screen name="home" />
            <Stack.Screen name="edit-profile" options={{ animation: 'slide_from_right' }} />
          </Stack.Protected>
        </Stack>
      )}
      <ToastHost />
      {splashDone ? null : <AnimatedSplash ready={!restoring} holdForMinimum={status !== 'signedOut'} onFinish={finishSplash} />}
    </SafeAreaProvider>
  );
}
