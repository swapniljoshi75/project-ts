import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen } from '@/components/layout/Screen';
import { ProfileForm } from '@/features/profile/components/ProfileForm';
import { useAuthStore } from '@/store/auth.store';
import { toast } from '@/store/toast.store';
import { fonts, usePalette } from '@/theme';

/** Right after the first Google sign-in: username and the few details we ask for, on one page. */
export default function SetupProfileScreen() {
  const palette = usePalette();
  const user = useAuthStore((state) => state.user);
  const saveProfile = useAuthStore((state) => state.saveProfile);
  const signOut = useAuthStore((state) => state.signOut);

  return (
    <Screen>
      <Animated.View entering={FadeInDown.duration(450)} style={styles.intro}>
        <Text style={[styles.title, { color: palette.ink }]} accessibilityRole="header">
          Make it yours
        </Text>
        <Text style={[styles.body, { color: palette.inkSoft }]}>Pick a username and tell us a little about you.</Text>
      </Animated.View>

      <ProfileForm
        initial={{
          username: '',
          firstName: user?.firstName ?? '',
          lastName: user?.lastName ?? '',
          dateOfBirth: '',
          gender: null,
        }}
        submitLabel="Continue"
        onSubmit={async (profile) => {
          await saveProfile(profile);
          toast.success(`Welcome to touchstack, @${profile.username}.`);
        }}
      />

      <View style={styles.switch}>
        <Text style={[styles.switchText, { color: palette.inkMuted }]}>
          Signed in as {user?.email ?? 'your Google account'}.{' '}
          <Text style={[styles.link, { color: palette.inkSoft }]} onPress={() => signOut()} accessibilityRole="link">
            Use another account
          </Text>
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { marginTop: 24, marginBottom: 30 },
  title: { fontFamily: fonts.serif, fontSize: 32, lineHeight: 38 },
  body: { fontFamily: fonts.sans, fontSize: 15.5, lineHeight: 23, marginTop: 8 },
  switch: { marginTop: 26, alignItems: 'center' },
  switchText: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  link: { fontFamily: fonts.sansSemiBold, textDecorationLine: 'underline' },
});
