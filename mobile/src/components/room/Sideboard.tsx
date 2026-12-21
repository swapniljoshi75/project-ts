import { memo, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import { dim } from '@/utils/color';
import { roundedRect } from './shapes';

/**
 * The sideboard from the landing page, with the lamp, the plush elephant and
 * the sunflower. Drawn in the web's 420 × 300 sideboard units and scaled with
 * `scale`; its legs stand `base` points above the bottom of the screen and
 * its right edge sits `right` points from the right of the screen.
 *
 * The lamp switches the room between daylight and evening, as on the web.
 */
type Props = {
  scale: number;
  /** Drawn this much taller than wide, standing on the same spot. */
  stretchY?: number;
  base: number;
  right: number;
  lampOn: boolean;
  onToggleLamp?: () => void;
};

// The drawing covers more than the sideboard itself (the sunflower and lamp
// stand above it): x from -100 to 460 and y from -140 to 300 sideboard units.
const VIEW = { x: -100, y: -140, w: 560, h: 440 };
const BOX_W = 420;

const ELEPHANT_BLUE = '#8ec0f0';

function useLoop(duration: number, delay = 0) {
  const reduceMotion = useReducedMotion();
  const t = useSharedValue(0.5);
  useEffect(() => {
    if (reduceMotion) return undefined;
    t.value = withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: duration / 2, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: duration / 2, easing: Easing.inOut(Easing.sin) })), -1));
    return () => cancelAnimation(t);
  }, [t, duration, delay, reduceMotion]);
  return t;
}

function Pulse({ size, border, color, delay }: { size: number; border: number; color: string; delay: number }) {
  const reduceMotion = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return undefined;
    p.value = withDelay(delay, withRepeat(withTiming(1, { duration: 2000, easing: Easing.out(Easing.quad) }), -1));
    return () => cancelAnimation(p);
  }, [p, delay, reduceMotion]);
  const style = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 0 : Math.max(0, 1 - p.value / 0.85),
    transform: [{ scale: 0.6 + Math.min(1, p.value / 0.85) }],
  }));
  return (
    <Animated.View
      style={[
        { position: 'absolute', left: 0, top: 0, width: size, height: size, borderRadius: size / 2, borderWidth: border, borderColor: color },
        style,
      ]}
    />
  );
}

export const Sideboard = memo(function Sideboard({ scale: s, stretchY = 1, base, right, lampOn, onToggleLamp }: Props) {
  // Positions inside the drawing, in points.
  const px = (x: number) => (x - VIEW.x) * s;
  const py = (y: number) => (y - VIEW.y) * s;
  const wood = (hex: string) => dim(hex, lampOn ? 0.75 : 1);

  const sway = useLoop(4500);
  const tilt = useLoop(5000);
  const cord = useLoop(3200);
  const sunflowerStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${-8 + 16 * sway.value}deg` }] }));
  const headStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${-5 + 10 * tilt.value}deg` }] }));
  const cordStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${-5 + 10 * cord.value}deg` }] }));

  const toggle = () => {
    Haptics.selectionAsync().catch(() => undefined);
    onToggleLamp?.();
  };

  // Lamp shade centre, for the evening glow.
  const glowR = 760 * s;
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        right: right - (VIEW.x + VIEW.w - BOX_W) * s,
        bottom: base,
        width: VIEW.w * s,
        height: VIEW.h * s,
        transformOrigin: 'bottom',
        transform: [{ scaleY: stretchY }],
      }}
    >
      {/* Evening: a warm pool of lamplight on the wall. */}
      {lampOn && (
        <View pointerEvents="none" style={{ position: 'absolute', left: px(78) - glowR, top: py(20) - glowR, width: glowR * 2, height: glowR * 2 }}>
          <Svg width="100%" height="100%" viewBox="0 0 100 100">
            <Defs>
              <RadialGradient id="nightGlow" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor="#ffc478" stopOpacity={0.3} />
                <Stop offset="0.4" stopColor="#ffb060" stopOpacity={0.1} />
                <Stop offset="1" stopColor="#ffb060" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={50} cy={50} r={50} fill="url(#nightGlow)" />
          </Svg>
        </View>
      )}

      <Svg pointerEvents="none" style={StyleSheet.absoluteFill} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}>
        <Defs>
          <LinearGradient id="sbBody" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={wood('#b06a37')} />
            <Stop offset="1" stopColor={wood('#8f5026')} />
          </LinearGradient>
          <LinearGradient id="lampBase" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#a68a6e" />
            <Stop offset="1" stopColor="#7d644c" />
          </LinearGradient>
          <LinearGradient id="lampShade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={lampOn ? '#fff6df' : '#f5ead9'} />
            <Stop offset="1" stopColor={lampOn ? '#ffd98f' : '#e2cfb2'} />
          </LinearGradient>
          <RadialGradient id="lampLight" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#ffd68c" stopOpacity={0.75} />
            <Stop offset="0.55" stopColor="#ffbe6e" stopOpacity={0.25} />
            <Stop offset="1" stopColor="#ffbe6e" stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id="pot" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#efe6d8" />
            <Stop offset="1" stopColor="#cfc2ad" />
          </LinearGradient>
          <LinearGradient id="sbShadow" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000" stopOpacity={0.35} />
            <Stop offset="1" stopColor="#000" stopOpacity={0} />
          </LinearGradient>
        </Defs>

        {/* Lamplight spilling out of the shade. */}
        {lampOn && <Ellipse cx={78} cy={20} rx={160} ry={120} fill="url(#lampLight)" />}

        {/* Body, legs and three cabinet doors. */}
        <Rect x={10} y={258} width={400} height={12} fill="url(#sbShadow)" />
        <Rect x={24} y={258} width={12} height={42} fill={wood('#5a3418')} />
        <Rect x={384} y={258} width={12} height={42} fill={wood('#5a3418')} />
        <Path d={roundedRect(0, 120, 420, 140, 6)} fill="url(#sbBody)" />
        <Rect x={0} y={121} width={420} height={3} fill="#fff" opacity={0.18} />
        <Rect x={15} y={135} width={390} height={110} rx={3} fill="none" stroke="#000" strokeOpacity={0.18} strokeWidth={2} />
        <Rect x={143} y={136} width={2} height={108} fill="#000" opacity={0.25} />
        <Rect x={273} y={136} width={2} height={108} fill="#000" opacity={0.25} />

        {/* Lamp: base and shade. */}
        <Path d="M50 120 V80 Q50 54 78 54 Q106 54 106 80 V120 Z" fill="url(#lampBase)" />
        <Polygon points="43,-16 113,-16 128,56 28,56" fill="url(#lampShade)" />

        {/* Flower pot. */}
        <Path d={roundedRect(317, 58, 66, 62, 6, 18)} fill="url(#pot)" />

        {/* Plush elephant body (the head is animated separately). */}
        <G transform="translate(186 39) scale(0.92 0.922)">
          <Ellipse cx={23} cy={79} rx={12} ry={9} fill="#7db2e6" stroke="#74a8dd" strokeWidth={1.2} />
          <Ellipse cx={77} cy={79} rx={12} ry={9} fill="#7db2e6" stroke="#74a8dd" strokeWidth={1.2} />
          <Ellipse cx={50} cy={66} rx={25} ry={21} fill={ELEPHANT_BLUE} stroke="#74a8dd" strokeWidth={1.2} />
          <Rect x={32} y={62} width={16} height={26} rx={8} fill={ELEPHANT_BLUE} stroke="#74a8dd" strokeWidth={1.2} />
          <Rect x={52} y={62} width={16} height={26} rx={8} fill={ELEPHANT_BLUE} stroke="#74a8dd" strokeWidth={1.2} />
          <Path d="M36 85 v-3 M40 86 v-3 M44 85 v-3 M56 85 v-3 M60 86 v-3 M64 85 v-3" stroke="#6c9fd2" strokeWidth={1.4} strokeLinecap="round" fill="none" />
        </G>
      </Svg>

      {/* Elephant head, tilting gently from side to side. */}
      <Animated.View
        pointerEvents="none"
        style={[{ position: 'absolute', left: px(186), top: py(39), width: 92 * s, height: 83 * s, transformOrigin: '50% 66%' }, headStyle]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 100 90">
          <Circle cx={19} cy={36} r={17} fill={ELEPHANT_BLUE} />
          <Ellipse cx={16} cy={37} rx={10} ry={12} fill="#858a93" />
          <Circle cx={81} cy={36} r={17} fill={ELEPHANT_BLUE} />
          <Ellipse cx={84} cy={37} rx={10} ry={12} fill="#858a93" />
          <Ellipse cx={50} cy={34} rx={25} ry={23} fill={ELEPHANT_BLUE} stroke="#74a8dd" strokeWidth={1.2} />
          <Circle cx={40} cy={31} r={2.8} fill="#1d1f24" />
          <Circle cx={60} cy={31} r={2.8} fill="#1d1f24" />
          <Path d="M50 38 C49 48 48 56 54 58 C60 60 63 53 59 50" stroke="#6c9fd4" strokeWidth={13} strokeLinecap="round" fill="none" />
          <Path d="M50 38 C49 48 48 56 54 58 C60 60 63 53 59 50" stroke="#a3cdf5" strokeWidth={10} strokeLinecap="round" fill="none" />
        </Svg>
      </Animated.View>

      {/* Sunflower: in bloom by day, closed and drooping in the evening. */}
      <Animated.View
        pointerEvents="none"
        style={[{ position: 'absolute', left: px(305), top: py(-110), width: 90 * s, height: 230 * s, transformOrigin: '50% 80%' }, sunflowerStyle]}
      >
        <Sunflower closed={lampOn} />
      </Animated.View>

      {/* The lamp is the light/dark switch. */}
      <Pressable
        onPress={toggle}
        hitSlop={10}
        accessibilityRole="switch"
        accessibilityState={{ checked: lampOn }}
        accessibilityLabel={lampOn ? 'Turn the lamp off (daylight)' : 'Turn the lamp on (evening)'}
        style={{ position: 'absolute', left: px(0), top: py(-30), width: 160 * s, height: 175 * s }}
      >
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', left: (124 - 24) * s, top: (54 + 30) * s, width: 48 * s, height: 92 * s, transformOrigin: '50% 0%' }, cordStyle]}
        >
          <View style={{ position: 'absolute', left: 22 * s, top: 0, width: 4 * s, height: 58 * s, backgroundColor: '#8a6f55' }} />
          <View style={{ position: 'absolute', left: 0, top: 44 * s, width: 48 * s, height: 48 * s }}>
            <Pulse size={48 * s} border={Math.max(1, 4 * s)} color={lampOn ? '#ffd28c' : '#e4502a'} delay={0} />
            <Pulse size={48 * s} border={Math.max(1, 4 * s)} color={lampOn ? '#ffd28c' : '#e4502a'} delay={1000} />
          </View>
          <View style={{ position: 'absolute', left: 12 * s, top: 56 * s, width: 24 * s, height: 24 * s }}>
            <Svg width="100%" height="100%" viewBox="0 0 24 24">
              <Defs>
                <RadialGradient id="bead" cx="35%" cy="30%" r="70%">
                  <Stop offset="0" stopColor="#f4e2c4" />
                  <Stop offset="1" stopColor="#b98d5c" />
                </RadialGradient>
              </Defs>
              <Circle cx={12} cy={12} r={12} fill="url(#bead)" />
            </Svg>
          </View>
        </Animated.View>
      </Pressable>
    </View>
  );
});

const PETALS = Array.from({ length: 16 }, (_, i) => i * 22.5);

function Sunflower({ closed }: { closed: boolean }) {
  const headScale = closed ? 1 : 1.3;
  const petalScale = closed ? 0.42 : 1;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 90 230">
      <Path d="M45 184 C42 150 48 125 45 110" stroke="#4f7f45" strokeWidth={6} strokeLinecap="round" fill="none" />
      <Path d="M44 150 C30 136 14 138 6 146 C18 156 32 158 44 150 Z" fill="#5a8a52" transform={closed ? 'rotate(-24 44 150)' : undefined} />
      <Path d="M46 122 C60 108 76 110 84 118 C72 128 58 130 46 122 Z" fill="#5a8a52" transform={closed ? 'rotate(24 46 122)' : undefined} />
      <G transform={closed ? 'rotate(32 45 110)' : undefined}>
        <Path d="M45 111 C44 96 46 86 45 74" stroke="#4f7f45" strokeWidth={6} strokeLinecap="round" fill="none" />
        {/* scale around (45, 72) */}
        <G transform={`translate(45 72) scale(${headScale}) translate(-45 -72)`}>
          <G transform={`translate(45 66) scale(${petalScale}) translate(-45 -66)`}>
            {PETALS.map((angle) => (
              <Ellipse key={angle} cx={45} cy={47} rx={6.5} ry={15} fill="#f6b81e" stroke="#e39a12" strokeWidth={1} transform={`rotate(${angle} 45 66)`} />
            ))}
          </G>
          <Circle cx={45} cy={66} r={14} fill="#6b3f1d" />
          <Circle cx={45} cy={66} r={9} fill="#4a2a12" />
        </G>
      </G>
    </Svg>
  );
}

/** Height of the sideboard with its lamp, in points, for a given scale. */
export const sideboardHeight = (scale: number) => 330 * scale;
