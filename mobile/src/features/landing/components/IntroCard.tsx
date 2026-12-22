import { StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useState } from 'react';
import { Logo } from '@/components/brand/Logo';
import { GoogleButton } from '@/features/auth/components/GoogleButton';
import { getErrorMessage, isAppError } from '@/services/api/errors';
import { useAuthStore } from '@/store/auth.store';
import { Card } from '@/components/common/Card';
import { brand, fonts, usePalette } from '@/theme';

type Props = { wide?: boolean };

/** The welcome card from the web landing page. */
export function IntroCard({ wide }: Props) {
  const palette = usePalette();
  const { signIn, loading, error } = useGoogleSignIn();

  return (
    <Animated.View entering={FadeInDown.duration(600).delay(150)} style={[styles.wrap, wide && styles.wrapWide]}>
      {/* Tablets: drawn a little smaller, as on the web (sm:max-lg:scale-[0.85]). */}
      <View style={wide && styles.tabletScale}>
        <Card style={styles.card} padded={false}>
          <View style={[styles.inner, wide && styles.innerWide]}>
            <Logo size={wide ? 80 : 54} />
            <WallHeading wide={wide} style={styles.headingGap} />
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
            ) : null}
          </View>
        </Card>
      </View>
    </Animated.View>
  );
}

/** Signs in with Google; on success the route guards move on to "About you", or home for returning people. */
function useGoogleSignIn() {
  const signInWithGoogle = useAuthStore((state) => state.signInWithGoogle);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const signIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (failure) {
      if (!isAppError(failure, 'SIGN_IN_CANCELLED')) setError(getErrorMessage(failure));
      setLoading(false);
    }
  };
  return { signIn, loading, error };
}

/** "Every moment deserves a place on your wall." On the card (wide screens) or on the bare wall. */
export function WallHeading({ wide, style }: { wide?: boolean; style?: StyleProp<TextStyle> }) {
  const palette = usePalette();
  return (
    <Text style={[styles.heading, wide && styles.headingWide, { color: palette.ink }, style]} accessibilityRole="header">
      Every moment deserves{'\n'}
      <Text style={styles.accent}>a place</Text> on your wall.
    </Text>
  );
}

/** The Google button on its own (it sits on the floor on phones and tablets), with any error above it. */
export function FloorSignIn() {
  const { signIn, loading, error } = useGoogleSignIn();
  return (
    <View style={styles.floorSignIn}>
      {error ? (
        <Text style={[styles.floorError]} accessibilityRole="alert" numberOfLines={2}>
          {error}
        </Text>
      ) : null}
      <GoogleButton onPress={signIn} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  floorSignIn: { alignItems: 'center' },
  floorError: {
    position: 'absolute',
    bottom: '100%',
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.94)',
    color: brand.danger,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    width: 300,
  },
  headingGap: { marginTop: 20 },
  error: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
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
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.24,
    textAlign: 'center',
  },
  headingWide: { fontSize: 34, lineHeight: 42 },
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
