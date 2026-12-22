import { useState, type ReactNode } from 'react';
import { Image, StyleSheet, View, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { usePalette } from '@/theme';

const GRAIN = require('../../../assets/images/textures/wall-grain.png');
const TILE = 240;

/**
 * The painted wall from the landing page: warm off-white (charcoal in the
 * evening), a fine paint grain and a soft vignette, as if lit from the middle.
 */
export function WallSurface({ children, style, vignette = true }: { children?: ReactNode; style?: ViewStyle; vignette?: boolean }) {
  const palette = usePalette();
  return (
    <View style={[styles.fill, { backgroundColor: palette.wall }, style]}>
      <Grain light={palette.mode === 'light'} />
      {/* Light mode is a plain white wall, as on the web; the evening wall keeps its shading. */}
      {vignette && palette.mode !== 'light' && <Vignette />}
      {children}
    </View>
  );
}

/** The fine paint grain, tiled by hand so it looks the same on every platform. */
function Grain({ light }: { light: boolean }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const columns = Math.ceil(size.width / TILE);
  const rows = Math.ceil(size.height / TILE);
  return (
    <View
      pointerEvents="none"
      // Softer on the white wall, so it reads like the web's fine grain.
      style={[StyleSheet.absoluteFill, styles.clip, light && { opacity: 0.5 }]}
      onLayout={(event: LayoutChangeEvent) => setSize(event.nativeEvent.layout)}
    >
      {Array.from({ length: rows * columns }, (_, i) => (
        <Image key={i} source={GRAIN} style={{ position: 'absolute', width: TILE, height: TILE, left: (i % columns) * TILE, top: Math.floor(i / columns) * TILE }} />
      ))}
    </View>
  );
}

/** Soft darkening towards the edges, as if the room were lit from the middle. */
export function Vignette() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="vignette" cx={50} cy={30} r={95} fx={50} fy={30} gradientUnits="userSpaceOnUse">
            <Stop offset="0.42" stopColor="#1e1208" stopOpacity={0} />
            <Stop offset="1" stopColor="#1e1208" stopOpacity={0.24} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={100} height={100} fill="url(#vignette)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  clip: { overflow: 'hidden' },
});
