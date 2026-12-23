import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Tabs } from 'expo-router';
import { LogOut } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo } from '@/components/brand/Logo';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';
import { WallSurface } from '@/components/room/WallSurface';
import { FloorTabBar } from '@/features/tabs/components/FloorTabBar';
import { useAuthStore } from '@/store/auth.store';
// The same layout rules as the landing page (logo position).
import { APP_LAYOUT, layoutRoom } from '../../../../frontend/src/components/Landing/roomLayout';

/**
 * The signed-in app: the landing page's room with an empty wall (photos come
 * later) and no furniture. Its floor is the tab bar: Home, Create, Friends
 * and Profile, all blank for now. Log out stays in the top corner.
 */
export default function TabsLayout() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const layout = layoutRoom(width, height - insets.top - insets.bottom, APP_LAYOUT);
  const signOut = useAuthStore((state) => state.signOut);
  const [confirming, setConfirming] = useState(false);
  const [leaving, setLeaving] = useState(false);

  return (
    <WallSurface vignette={false}>
      <View pointerEvents="none" style={[styles.logo, { top: insets.top + layout.logoTop }]}>
        <Logo size={layout.tablet ? 80 : 54} />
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
  logo: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  logout: { position: 'absolute', right: 12 },
});
