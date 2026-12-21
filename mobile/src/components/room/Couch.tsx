import { memo } from 'react';
import { View } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Path, Polygon, RadialGradient, Stop } from 'react-native-svg';
import { dim } from '@/utils/color';
import { roundedRect } from './shapes';

/**
 * The red-orange three-seater from the landing page (Room.jsx / index.css on
 * the web), drawn in the same 1000 × 470 scene units and scaled with `scale`.
 * Its legs stand `base` points above the bottom of the screen.
 */
/** stretchY: drawn this much taller than wide, standing on the same spot. */
type Props = { scale: number; stretchY?: number; base: number; brightness?: number };

/** Where the legs end, in scene units from the top of the scene. */
const LEGS_END = 364;
const SCENE_W = 1000;
const SCENE_H = 470;

const BACK_CUSHIONS = [150, 387, 624];
const SEATS = [130, 377, 624];
const LEGS = [90, 492, 894];
const ARMS = [40, 830];

export const Couch = memo(function Couch({ scale, stretchY = 1, base, brightness = 1 }: Props) {
  const c = (hex: string) => dim(hex, brightness);
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: -200 * scale,
        bottom: base - (SCENE_H - LEGS_END) * scale,
        width: SCENE_W * scale,
        height: SCENE_H * scale,
        // Stretch upwards from where the legs stand.
        transformOrigin: ['50%', LEGS_END * scale, 0],
        transform: [{ scaleY: stretchY }],
      }}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}>
        <Defs>
          <RadialGradient id="couchShadow" cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor="#140a04" stopOpacity={0.55} />
            <Stop offset="1" stopColor="#140a04" stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id="couchBack" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c('#e4502a')} />
            <Stop offset="0.7" stopColor={c('#cf4622')} />
            <Stop offset="1" stopColor={c('#bd3f1d')} />
          </LinearGradient>
          <LinearGradient id="couchCushion" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c('#ea5b33')} />
            <Stop offset="0.75" stopColor={c('#d24a24')} />
            <Stop offset="1" stopColor={c('#c4421f')} />
          </LinearGradient>
          <LinearGradient id="couchSeat" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c('#ee6a43')} />
            <Stop offset="1" stopColor={c('#d6532c')} />
          </LinearGradient>
          <LinearGradient id="couchSkirt" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c('#a5361a')} />
            <Stop offset="1" stopColor={c('#8e2e15')} />
          </LinearGradient>
          <LinearGradient id="couchArm" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c('#dd4b26')} />
            <Stop offset="1" stopColor={c('#bf401d')} />
          </LinearGradient>
          <LinearGradient id="cushionShade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.8" stopColor="#000" stopOpacity={0} />
            <Stop offset="1" stopColor="#000" stopOpacity={0.14} />
          </LinearGradient>
        </Defs>

        <Ellipse cx={500} cy={382} rx={470} ry={34} fill="url(#couchShadow)" />
        {LEGS.map((x) => (
          <Polygon key={x} points={`${x},334 ${x + 16},334 ${x + 12},364 ${x + 4},364`} fill={c('#5a3418')} />
        ))}
        <Path d={roundedRect(95, 20, 810, 280, 46, 18)} fill="url(#couchBack)" />
        {BACK_CUSHIONS.map((x) => (
          <Path key={x} d={roundedRect(x, 38, 226, 200, 34, 20)} fill="url(#couchCushion)" />
        ))}
        {BACK_CUSHIONS.map((x) => (
          <Path key={`s${x}`} d={roundedRect(x, 38, 226, 200, 34, 20)} fill="url(#cushionShade)" />
        ))}
        {/* Soft shadow under the back cushions, onto the seats. */}
        <Path d={roundedRect(130, 230, 740, 10, 5)} fill="#3c0f00" opacity={0.18} />
        {SEATS.map((x) => (
          <Path key={x} d={roundedRect(x, 228, 246, 78, 22)} fill="url(#couchSeat)" />
        ))}
        <Path d={roundedRect(58, 296, 884, 40, 0, 14)} fill="url(#couchSkirt)" />
        {ARMS.map((x) => (
          <Path key={x} d={roundedRect(x, 120, 130, 200, 56, 16)} fill="url(#couchArm)" />
        ))}
        {/* A faint highlight along the tops, like the web's inset light. */}
        {ARMS.map((x) => (
          <Path key={`h${x}`} d={`M${x + 30} 123 Q${x + 65} 116 ${x + 100} 123`} stroke="#fff" strokeOpacity={0.14} strokeWidth={4} fill="none" />
        ))}
      </Svg>
    </View>
  );
});

/** How tall the couch stands above its legs, in points, for a given scale. */
export const couchHeight = (scale: number) => (LEGS_END - 20) * scale;
