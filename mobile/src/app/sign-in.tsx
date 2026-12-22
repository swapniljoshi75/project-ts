import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Logo } from '@/components/brand/Logo';
import { FieldMessage } from '@/components/forms/FieldMessage';
import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { env } from '@/config/env';
import { GoogleButton } from '@/features/auth/components/GoogleButton';
import { getErrorMessage, isAppError } from '@/services/api/errors';
import { useAuthStore } from '@/store/auth.store';
import { fonts, usePalette } from '@/theme';

/** Sign in (or sign up) with Google. New people go on to set up their profile. */
export default function SignInScreen() {
  const palette = usePalette();
  const signInWithGoogle = useAuthStore((state) => state.signInWithGoogle);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = async () => {
    setError(null);
    setLoading(true);
    try {
      // On success the route guards move on to the profile form or home.
      await signInWithGoogle();
    } catch (failure) {
      if (!isAppError(failure, 'SIGN_IN_CANCELLED')) setError(getErrorMessage(failure));
      setLoading(false);
    }
  };

  return (
    <Screen
      header={<ScreenHeader onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
      scroll={false}
      contentStyle={styles.content}
      footer={
        <Text style={[styles.legal, { color: palette.inkMuted }]}>
          By continuing you agree to touchstack’s Terms and Privacy Policy.
        </Text>
      }
    >
      <View style={styles.center}>
        <Animated.View entering={FadeInDown.duration(500)}>
          <Logo size={50} />
        </Animated.View>
        <Animated.Text entering={FadeInDown.delay(80).duration(500)} style={[styles.title, { color: palette.ink }]} accessibilityRole="header">
          Start your wall
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(140).duration(500)} style={[styles.body, { color: palette.inkSoft }]}>
          Sign in to keep your moments safe and pick your username.
        </Animated.Text>
      </View>

      <Animated.View entering={FadeInDown.delay(220).duration(500)} style={styles.actions}>
        <GoogleButton onPress={signIn} loading={loading} />
        {error ? <FieldMessage error={error} /> : null}
        {env.useDevSignIn ? (
          <Text style={[styles.devNote, { color: palette.inkMuted }]}>
            Development build: Google isn’t set up yet, so this signs in as a test account.
          </Text>
        ) : null}
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center', paddingBottom: 40 },
  center: { alignItems: 'center' },
  title: { fontFamily: fonts.serif, fontSize: 32, lineHeight: 38, marginTop: 36, textAlign: 'center' },
  body: { fontFamily: fonts.sans, fontSize: 15.5, lineHeight: 23, marginTop: 10, textAlign: 'center', maxWidth: 300 },
  actions: { marginTop: 40, gap: 14 },
  devNote: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, textAlign: 'center', paddingHorizontal: 12 },
  legal: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, textAlign: 'center', paddingHorizontal: 16 },
});
