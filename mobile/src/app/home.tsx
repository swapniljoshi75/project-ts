import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Screen } from '@/components/layout/Screen';
import { Avatar } from '@/features/profile/components/Avatar';
import { useAuthStore } from '@/store/auth.store';
import { fonts, usePalette } from '@/theme';

/**
 * Home, for now an empty page: the wall features come next. From here the
 * person can edit their profile or log out.
 */
export default function HomeScreen() {
  const palette = usePalette();
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const [confirming, setConfirming] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ');

  return (
    <Screen
      header={
        <View style={styles.top}>
          <Logo size={30} tagline={false} />
        </View>
      }
      contentStyle={styles.content}
      footer={<Button label="Log out" variant="ghost" onPress={() => setConfirming(true)} testID="logout" />}
    >
      <Animated.View entering={FadeInDown.duration(450)} style={styles.profile}>
        <Avatar name={user?.firstName || user?.username || '?'} photoUrl={user?.avatarUrl} size={88} />
        <Text style={[styles.name, { color: palette.ink }]}>{name || `@${user?.username}`}</Text>
        <Text style={[styles.username, { color: palette.inkMuted }]}>@{user?.username}</Text>
        <View style={styles.edit}>
          <Button
            label="Edit profile"
            variant="secondary"
            fullWidth={false}
            onPress={() => router.push('/edit-profile')}
            testID="edit-profile"
          />
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120).duration(450)} style={[styles.empty, { borderColor: palette.divider }]}>
        <Text style={[styles.emptyTitle, { color: palette.ink }]}>Your wall is ready</Text>
        <Text style={[styles.emptyBody, { color: palette.inkSoft }]}>This is where your moments will hang. More is on its way.</Text>
      </Animated.View>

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
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center' },
  content: { paddingTop: 28 },
  profile: { alignItems: 'center' },
  name: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 34,
    marginTop: 26,
    textAlign: 'center',
  },
  username: { fontFamily: fonts.sansMedium, fontSize: 15, marginTop: 4 },
  edit: { marginTop: 18 },
  empty: {
    marginTop: 40,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 24,
    paddingVertical: 40,
    paddingHorizontal: 28,
    alignItems: 'center',
  },
  emptyTitle: { fontFamily: fonts.serif, fontSize: 22, textAlign: 'center' },
  emptyBody: {
    fontFamily: fonts.sans,
    fontSize: 14.5,
    lineHeight: 21,
    marginTop: 8,
    textAlign: 'center',
    maxWidth: 260,
  },
});
