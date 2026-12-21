import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePalette, wood } from '@/theme';
import { dim } from '@/utils/color';

type Props = {
  height: number;
  /** The floor is divided into this many equal sections (one per future tab). */
  sections?: number;
  style?: ViewStyle;
  children?: ReactNode;
};

/** The wooden floor and white baseboard from the landing page. */
export function Floor({ height, sections = 4, style, children }: Props) {
  const palette = usePalette();
  const k = palette.roomBrightness;
  return (
    <View style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, height }, style]} pointerEvents="box-none">
      {/* Baseboard where the wall meets the floor. */}
      <LinearGradient
        pointerEvents="none"
        colors={[palette.baseboardTop, palette.baseboardBottom]}
        style={[styles.baseboard, { bottom: height }]}
      />
      <LinearGradient pointerEvents="none" colors={[dim(wood.floorTop, k), dim(wood.floorBottom, k)]} style={StyleSheet.absoluteFill} />
      {/* Seams between the sections. */}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.seams]}>
        {Array.from({ length: sections - 1 }, (_, i) => (
          <View key={i} style={[styles.seam, { left: `${((i + 1) * 100) / sections}%` }]} />
        ))}
      </View>
      {/* Shadow of the wall and furniture falling onto the floor. */}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(40,22,10,0.38)', 'rgba(40,22,10,0)']}
        style={[styles.topShade, { height: Math.min(28, height * 0.4) }]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  baseboard: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    shadowColor: '#28160a',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
  },
  seams: { overflow: 'hidden' },
  seam: { position: 'absolute', top: 0, bottom: 0, width: 1, marginLeft: -1, backgroundColor: 'rgba(60, 30, 10, 0.22)' },
  topShade: { position: 'absolute', left: 0, right: 0, top: 0 },
});
