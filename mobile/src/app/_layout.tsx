import { useCallback, useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SplashOverlay } from '@/components/common/SplashOverlay';
import { useAppFonts } from '@/hooks/useAppFonts';
import { useRoomStore } from '@/store/room.store';
import { usePalette } from '@/theme';

// Keep the native splash up until the brand fonts are ready.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

/** The root of the app: loads fonts and the remembered lamp setting, shows the splash, then the landing page. */
export default function RootLayout() {
  const fontsReady = useAppFonts();
  const hydrateRoom = useRoomStore((state) => state.hydrate);
  const palette = usePalette();
  const [splashVisible, setSplashVisible] = useState(true);
  const hideSplash = useCallback(() => setSplashVisible(false), []);

  useEffect(() => {
    hydrateRoom();
  }, [hydrateRoom]);

  useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsReady]);

  if (!fontsReady) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style={palette.mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.wall } }} />
      {splashVisible && <SplashOverlay onDone={hideSplash} />}
    </SafeAreaProvider>
  );
}
