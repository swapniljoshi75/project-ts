import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { brand, fonts, usePalette } from '@/theme';

type Props = { error?: string | null; hint?: ReactNode; success?: string | null };

/** The line under a field: an error, a success note, or a quiet hint. */
export function FieldMessage({ error, hint, success }: Props) {
  const palette = usePalette();
  if (error) {
    return (
      <Animated.View entering={FadeIn.duration(160)} style={styles.wrap}>
        <Text style={[styles.text, { color: brand.danger }]} accessibilityLiveRegion="polite" accessibilityRole="alert">
          {error}
        </Text>
      </Animated.View>
    );
  }
  if (success) {
    return (
      <Animated.View entering={FadeIn.duration(160)} style={styles.wrap}>
        <Text style={[styles.text, { color: brand.success }]} accessibilityLiveRegion="polite">
          {success}
        </Text>
      </Animated.View>
    );
  }
  if (!hint) return null;
  return (
    <View style={styles.wrap}>
      {typeof hint === 'string' ? <Text style={[styles.text, { color: palette.inkMuted }]}>{hint}</Text> : hint}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 8, paddingHorizontal: 4 },
  text: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18 },
});
