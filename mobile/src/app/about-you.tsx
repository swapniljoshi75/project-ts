import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen } from '@/components/layout/Screen';
import { Avatar } from '@/features/profile/components/Avatar';
import { ProfileForm } from '@/features/profile/components/ProfileForm';
import { useAuthStore } from '@/store/auth.store';
import { fonts, usePalette } from '@/theme';

/**
 * Sign-up step 1, right after Google sign-in: the name, date of birth and
 * gender Google shared (whatever it had), for the person to check and edit.
 */
export default function AboutYouScreen() {
  const palette = usePalette();
  const user = useAuthStore((state) => state.user);
  const saveDetails = useAuthStore((state) => state.saveDetails);
  const signOut = useAuthStore((state) => state.signOut);
  const fromGoogle = !!(user?.firstName || user?.dateOfBirth || user?.gender);

  return (
    <Screen>
      <Animated.View entering={FadeInDown.duration(450)} style={styles.intro}>
        <Avatar name={user?.firstName || '?'} photoUrl={user?.avatarUrl} size={64} />
        <Text style={[styles.step, { color: palette.inkMuted }]}>STEP 1 OF 2</Text>
        <Text style={[styles.title, { color: palette.ink }]} accessibilityRole="header">
          About you
        </Text>
        <Text style={[styles.body, { color: palette.inkSoft }]}>
          {fromGoogle
            ? 'We filled in what your Google account shared. Check it and change anything you like.'
            : 'Tell us a little about you.'}
        </Text>
      </Animated.View>

      <ProfileForm
        withUsername={false}
        initial={{
          username: '',
          firstName: user?.firstName ?? '',
          lastName: user?.lastName ?? '',
          dateOfBirth: user?.dateOfBirth ?? '',
          gender: user?.gender ?? null,
        }}
        submitLabel="Continue"
        onSubmit={async ({ firstName, lastName, dateOfBirth, gender }) => {
          await saveDetails({ firstName, lastName, dateOfBirth, gender });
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
  intro: { marginTop: 20, marginBottom: 30, alignItems: 'flex-start' },
  step: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11.5,
    letterSpacing: 1.6,
    marginTop: 26,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 32,
    lineHeight: 38,
    marginTop: 6,
  },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, marginTop: 8 },
  switch: { marginTop: 26, alignItems: 'center' },
  switchText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  link: { fontFamily: fonts.sansSemiBold, textDecorationLine: 'underline' },
});
