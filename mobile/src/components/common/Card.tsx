import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { radius, shadows, usePalette } from '@/theme';

type Props = { children: ReactNode; style?: StyleProp<ViewStyle>; glow?: boolean; padded?: boolean };

/**
 * A paper card floating over the wall: the landing page's welcome card, with
 * its soft shadow and the warm light washing down from the top.
 */
export function Card({ children, style, glow = true, padded = true }: Props) {
  const palette = usePalette();
  return (
    <View style={[styles.shadow, style]}>
      <LinearGradient colors={[palette.card, palette.cardEnd]} style={[styles.card, { borderColor: palette.cardBorder }, padded && styles.padded]}>
        {glow && (
          <Svg pointerEvents="none" style={styles.glow} viewBox="0 0 130 80" preserveAspectRatio="none">
            <Defs>
              <RadialGradient id="cardGlow" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor="#ff966e" stopOpacity={palette.mode === 'light' ? 0.26 : 0.14} />
                <Stop offset="1" stopColor="#ff966e" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Ellipse cx={65} cy={40} rx={65} ry={40} fill="url(#cardGlow)" />
          </Svg>
        )}
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { borderRadius: radius.card, ...shadows.float },
  card: { borderRadius: radius.card, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth },
  padded: { paddingHorizontal: 24, paddingVertical: 28 },
  glow: { position: 'absolute', top: -160, left: '-15%', width: '130%', height: 320 },
});
