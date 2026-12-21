import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { WandSparkles } from 'lucide-react-native';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { brand, fonts, usePalette } from '@/theme';

type Props = { onGetStarted: () => void; onLogin: () => void; wide?: boolean };

/** The welcome card from the web landing page, now with working buttons. */
export function IntroCard({ onGetStarted, onLogin, wide }: Props) {
  const palette = usePalette();
  return (
    <Animated.View entering={FadeInDown.duration(600).delay(150)} style={[styles.wrap, wide && styles.wrapWide]}>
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
            <Button
              label="Design Your Own Wall"
              icon={WandSparkles}
              onPress={onGetStarted}
              fullWidth={false}
              accessibilityHint="Starts sign up with your mobile number"
              testID="landing-get-started"
            />
          </View>
          <Pressable onPress={onLogin} accessibilityRole="link" hitSlop={10} style={styles.loginLink} testID="landing-login">
            <Text style={[styles.loginText, { color: palette.inkSoft }]}>
              Already have a wall? <Text style={styles.loginStrong}>Log in</Text>
            </Text>
          </Pressable>
        </View>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', maxWidth: 393, paddingHorizontal: 16 },
  wrapWide: { maxWidth: 560 },
  card: { width: '100%' },
  inner: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 28, paddingBottom: 18 },
  innerWide: { paddingHorizontal: 56, paddingTop: 44, paddingBottom: 26 },
  heading: { marginTop: 20, fontFamily: fonts.serif, fontSize: 24, lineHeight: 28, letterSpacing: -0.24, textAlign: 'center' },
  headingWide: { marginTop: 28, fontSize: 34, lineHeight: 40 },
  accent: { fontFamily: fonts.serifItalic, color: brand.accent },
  subtitle: { marginTop: 14, fontFamily: fonts.sans, fontSize: 15.5, lineHeight: 24, textAlign: 'center', maxWidth: 400 },
  cta: { marginTop: 24, alignItems: 'center' },
  ctaWide: { marginTop: 32 },
  loginLink: { marginTop: 14, minHeight: 32, justifyContent: 'center' },
  loginText: { fontFamily: fonts.sans, fontSize: 13.5 },
  loginStrong: { fontFamily: fonts.sansSemiBold, color: brand.accent },
});
