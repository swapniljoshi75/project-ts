import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card } from '@/components/common/Card';
import { fonts, usePalette } from '@/theme';

type Props = { title: ReactNode; subtitle?: ReactNode; children: ReactNode; overline?: string };

/** The paper card that holds each sign-in and onboarding step. */
export function AuthCard({ title, subtitle, children, overline }: Props) {
  const palette = usePalette();
  return (
    <Animated.View entering={FadeInDown.duration(450)}>
      <Card>
        {overline ? <Text style={[styles.overline, { color: palette.inkMuted }]}>{overline.toUpperCase()}</Text> : null}
        <Text style={[styles.title, { color: palette.ink }]} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={[styles.subtitle, { color: palette.inkSoft }]}>{subtitle}</Text> : null}
        <View style={styles.body}>{children}</View>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overline: { fontFamily: fonts.sansSemiBold, fontSize: 11, letterSpacing: 2.6, textAlign: 'center', marginBottom: 10 },
  title: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 34, letterSpacing: -0.3, textAlign: 'center' },
  subtitle: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 10 },
  body: { marginTop: 24 },
});
