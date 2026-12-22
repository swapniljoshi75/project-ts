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
import { WhiteTheme, usePalette, whitePalette } from '@/theme';

// Keep the native splash up until the brand fonts are ready.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

/**
 * The root of the app. It loads fonts, the lamp setting and the saved session,
 * then shows only the screens that fit where the person is:
 * - signed out: the landing page (with Continue with Google);
 * - signed in, new: "About you" (details from Google), then "Pick a username";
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
      {/* Dark text on the white app; light only on the landing page in the evening. */}
      <StatusBar style={status === 'signedOut' && palette.mode === 'dark' ? 'light' : 'dark'} />
      {restoring ? null : (
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'fade',
            contentStyle: { backgroundColor: whitePalette.page },
          }}
        >
          <Stack.Protected guard={status === 'signedOut'}>
            <Stack.Screen name="index" />
          </Stack.Protected>
          <Stack.Protected guard={status === 'needsDetails'}>
            <Stack.Screen name="about-you" />
          </Stack.Protected>
          <Stack.Protected guard={status === 'needsUsername'}>
            <Stack.Screen name="choose-username" options={{ animation: 'slide_from_right' }} />
          </Stack.Protected>
          <Stack.Protected guard={status === 'signedIn'}>
            <Stack.Screen name="home" />
            <Stack.Screen name="edit-profile" options={{ animation: 'slide_from_right' }} />
          </Stack.Protected>
        </Stack>
      )}
      <WhiteTheme>
        <ToastHost />
      </WhiteTheme>
      {splashDone ? null : <AnimatedSplash ready={!restoring} holdForMinimum={status !== 'signedOut'} onFinish={finishSplash} />}
    </SafeAreaProvider>
  );
}
