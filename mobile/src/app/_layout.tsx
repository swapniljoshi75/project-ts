import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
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

// Keep the native splash up until the fonts are ready; the animated splash takes over from there.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

/**
 * The root of the app. It restores the saved session behind the splash
 * screen, then guards every route group by authentication state:
 * - (public): landing, login, OTP — only when signed out;
 * - (onboarding): profile creation — only after OTP, before the profile exists;
 * - (authenticated): the main app — only with a complete profile.
 * When the state changes (log in, finish onboarding, log out), the guards move
 * the person to the right place and drop the screens they can no longer reach,
 * so "back" can never return to login after signing in.
 */
export default function RootLayout() {
  const fontsReady = useAppFonts();
  const status = useAuthStore((state) => state.status);
  const restoreSession = useAuthStore((state) => state.restoreSession);
  const hydrateRoom = useRoomStore((state) => state.hydrate);
  const palette = usePalette();
  const [splashVisible, setSplashVisible] = useState(true);

  useEffect(() => {
    hydrateRoom();
    restoreSession();
  }, [hydrateRoom, restoreSession]);

  useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsReady]);

  const hideSplash = useCallback(() => setSplashVisible(false), []);

  if (!fontsReady) return null;

  const restoring = status === 'restoring';
  return (
    <SafeAreaProvider>
      <StatusBar style={palette.mode === 'dark' ? 'light' : 'dark'} />
      <View style={[styles.root, { backgroundColor: palette.page }]}>
        {!restoring && (
          <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: palette.wall } }}>
            <Stack.Protected guard={status === 'signedOut'}>
              <Stack.Screen name="(public)" />
            </Stack.Protected>
            <Stack.Protected guard={status === 'onboarding'}>
              <Stack.Screen name="(onboarding)" />
            </Stack.Protected>
            <Stack.Protected guard={status === 'signedIn'}>
              <Stack.Screen name="(authenticated)" />
            </Stack.Protected>
          </Stack>
        )}
        {splashVisible && <AnimatedSplash ready={!restoring} onFinish={hideSplash} />}
        <ToastHost />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
