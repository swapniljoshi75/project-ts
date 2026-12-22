import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useState } from 'react';
import { Logo } from '@/components/brand/Logo';
import { env } from '@/config/env';
import { GoogleButton } from '@/features/auth/components/GoogleButton';
import { getErrorMessage, isAppError } from '@/services/api/errors';
import { useAuthStore } from '@/store/auth.store';
import { Card } from '@/components/common/Card';
import { brand, fonts, usePalette } from '@/theme';

type Props = { wide?: boolean };

/** The welcome card from the web landing page. */
export function IntroCard({ wide }: Props) {
  const palette = usePalette();
  const signInWithGoogle = useAuthStore((state) => state.signInWithGoogle);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = async () => {
    setError(null);
    setLoading(true);
    try {
      // On success the route guards move on to "About you", or home for returning people.
      await signInWithGoogle();
    } catch (failure) {
      if (!isAppError(failure, 'SIGN_IN_CANCELLED')) setError(getErrorMessage(failure));
      setLoading(false);
    }
  };

  return (
    <Animated.View entering={FadeInDown.duration(600).delay(150)} style={[styles.wrap, wide && styles.wrapWide]}>
      {/* Tablets: drawn a little smaller, as on the web (sm:max-lg:scale-[0.85]). */}
      <View style={wide && styles.tabletScale}>
        <Card style={styles.card} padded={false}>
          <View style={[styles.inner, wide && styles.innerWide]}>
            <Logo size={wide ? 80 : 54} />
            <Text style={[styles.heading, wide && styles.headingWide, { color: palette.ink }]} accessibilityRole="header">
              Every moment deserves{'\n'}
              <Text style={styles.accent}>a place</Text> on your wall.
            </Text>
            {wide ? (
              <Text style={[styles.subtitle, { color: palette.inkSoft }]}>All your favorite moments, together on one digital wall.</Text>
            ) : null}
            <View style={[styles.cta, wide && styles.ctaWide]}>
              {/* Sign in (or up) right here; new people then check their details and pick a username. */}
              <GoogleButton onPress={signIn} loading={loading} />
            </View>
            {error ? (
              <Text style={[styles.error, { color: brand.danger }]} accessibilityRole="alert">
                {error}
              </Text>
            ) : env.useDevSignIn ? (
              <Text style={[styles.devNote, { color: palette.inkMuted }]}>Development build: signs in as a test account.</Text>
            ) : null}
          </View>
        </Card>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  error: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 12,
  },
  devNote: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 12,
  },
  wrap: { width: '100%', maxWidth: 393, paddingHorizontal: 16 },
  wrapWide: { maxWidth: 560 },
  tabletScale: { transform: [{ scale: 0.85 }] },
  card: { width: '100%' },
  inner: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 28,
  },
  innerWide: { paddingHorizontal: 56, paddingTop: 44, paddingBottom: 40 },
  heading: {
    marginTop: 20,
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.24,
    textAlign: 'center',
  },
  headingWide: { marginTop: 28, fontSize: 34, lineHeight: 40 },
  accent: { fontFamily: fonts.serifItalic, color: brand.accent },
  subtitle: {
    marginTop: 14,
    fontFamily: fonts.sans,
    fontSize: 15.5,
    lineHeight: 24,
    textAlign: 'center',
    maxWidth: 400,
  },
  cta: { marginTop: 24, alignItems: 'center' },
  ctaWide: { marginTop: 32 },
});
