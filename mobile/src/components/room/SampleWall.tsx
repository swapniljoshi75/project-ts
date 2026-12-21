import { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
// The same wall layout the web landing page hangs (single source of truth).
import { ITEM_SCALE, buildWall } from '../../../../src/components/Landing/wallItems';
import { WallItem, type WallItemData } from './WallItem';

type Wall = { width: number; height: number; items: WallItemData[] };

/** The narrow (phone) layout of the web landing page: five rows of photos. */
const PHONE_WALL = buildWall(5) as unknown as Wall;

/** One strip scrolls by every 90 seconds, as on the web. */
const STRIP_DURATION_MS = 90_000;

type Props = {
  /** Width of the screen. */
  width: number;
  /** Space the wall may fill, from `top` down. */
  height: number;
  top: number;
  dimmed?: boolean;
};

/**
 * The landing page's sample gallery wall, scaled to fit above the furniture
 * and sliding slowly sideways in an endless loop. Decorative only.
 */
export function SampleWall({ width, height, top, dimmed }: Props) {
  const wall = PHONE_WALL;
  const scale = Math.max(0.1, height / wall.height);
  const copies = Math.ceil(width / scale / wall.width) + 1;
  const reduceMotion = useReducedMotion();
  const offset = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return undefined;
    offset.value = 0;
    offset.value = withRepeat(withTiming(1, { duration: STRIP_DURATION_MS, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(offset);
  }, [offset, reduceMotion]);

  const stripStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -offset.value * wall.width * scale }] }));

  const items = useMemo(
    () =>
      Array.from({ length: copies }, (_, copy) =>
        wall.items.map((item) => <WallItem key={`${copy}:${item.id}`} item={{ ...item, x: item.x + copy * wall.width }} itemScale={ITEM_SCALE} />),
      ),
    [copies, wall],
  );

  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top, width, height, overflow: 'visible', opacity: dimmed ? 0.82 : 1 }}>
      <Animated.View style={stripStyle}>
        <View style={{ width: wall.width * copies, height: wall.height, transformOrigin: 'left top', transform: [{ scale }] }}>{items}</View>
      </Animated.View>
    </View>
  );
}
