import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Tabs } from 'expo-router';
import { LogOut } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo } from '@/components/brand/Logo';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';
import { WallSurface } from '@/components/room/WallSurface';
import { AppTabBar } from '@/features/tabs/components/AppTabBar';
import { useAuthStore } from '@/store/auth.store';

/**
 * The signed-in app: the landing page's wall, empty for now (photos come
 * later), above a white tab bar: Home, Create, Friends and Profile, all
 * blank for now. The small wordmark sits top left and log out top right.
 */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const tablet = useWindowDimensions().width >= 600;
  const signOut = useAuthStore((state) => state.signOut);
  const [confirming, setConfirming] = useState(false);
  const [leaving, setLeaving] = useState(false);

  return (
    <WallSurface vignette={false}>
      <View pointerEvents="none" style={[styles.logo, { top: insets.top + 10 }]}>
        <Logo size={tablet ? 40 : 32} tagline={false} />
      </View>
      <Tabs
        tabBar={(props) => <AppTabBar {...props} />}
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
  logo: { position: 'absolute', left: 18, alignItems: 'flex-start' },
  logout: { position: 'absolute', right: 12 },
});
