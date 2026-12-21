import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAppFonts } from '@/hooks/useAppFonts';
import { useRoomStore } from '@/store/room.store';
import { usePalette } from '@/theme';

// Keep the native splash up until the brand fonts are ready.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

/** The root of the app: loads fonts and the remembered lamp setting, then shows the landing page. */
export default function RootLayout() {
  const fontsReady = useAppFonts();
  const hydrateRoom = useRoomStore((state) => state.hydrate);
  const palette = usePalette();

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
    </SafeAreaProvider>
  );
}
