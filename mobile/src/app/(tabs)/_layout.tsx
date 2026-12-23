import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Tabs, usePathname } from 'expo-router';
import { LogOut } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo } from '@/components/brand/Logo';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';
import { Couch } from '@/components/room/Couch';
import { Sideboard } from '@/components/room/Sideboard';
import { WallSurface } from '@/components/room/WallSurface';
import { FloorTabBar, useTabFloorHeight } from '@/features/tabs/components/FloorTabBar';
import { useRoomStore } from '@/store/room.store';
import { usePalette } from '@/theme';
import { useAuthStore } from '@/store/auth.store';

/**
 * The signed-in app: the landing page's room with an empty wall (photos come
 * later). Its floor is the tab bar: Home, Create, Friends and Profile, all
 * blank for now. The couch and sideboard stand on it on Home only. The
 * small wordmark sits top left and log out top right on every tab.
 */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { floorHeight, layout } = useTabFloorHeight();
  const roomScale = layout.roomScale;
  const onHome = usePathname() === '/home';
  const palette = usePalette();
  const lampOn = useRoomStore((state) => state.lampOn);
  const toggleLamp = useRoomStore((state) => state.toggleLamp);
  // Legs stand just below the floor's top edge, as on the landing page.
  const base = floorHeight - 31 * roomScale;
  const signOut = useAuthStore((state) => state.signOut);
  const [confirming, setConfirming] = useState(false);
  const [leaving, setLeaving] = useState(false);

  return (
    <WallSurface vignette={false}>
      <View pointerEvents="none" style={[styles.logo, { top: insets.top + 10 }]}>
        <Logo size={layout.tablet ? 40 : 32} tagline={false} />
      </View>
      <Tabs
        tabBar={(props) => <FloorTabBar {...props} />}
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
      >
        <Tabs.Screen name="home" />
        <Tabs.Screen name="create" />
        <Tabs.Screen name="friends" />
        <Tabs.Screen name="profile" />
      </Tabs>
      {onHome ? (
        <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
          <Couch scale={roomScale} base={base} brightness={palette.roomBrightness} cut={layout.couchCut} />
          <Sideboard scale={roomScale} base={base} right={16} lampOn={lampOn} onToggleLamp={toggleLamp} />
        </View>
      ) : null}
      <View style={[styles.logout, { top: insets.top + 8 }]}>
        <IconButton icon={LogOut} onPress={() => setConfirming(true)} accessibilityLabel="Log out" />
      </View>
      <ConfirmDialog
        visible={confirming}
        title="Log out?"
        message="Your profile stays safe. Sign in with Google again any time to come back."
        confirmLabel="Log out"
        destructive
        loading={leaving}
        onCancel={() => setConfirming(false)}
        onConfirm={async () => {
          setLeaving(true);
          await signOut();
        }}
      />
    </WallSurface>
  );
}

const styles = StyleSheet.create({
  logo: { position: 'absolute', left: 18, alignItems: 'flex-start' },
  logout: { position: 'absolute', right: 12 },
});
