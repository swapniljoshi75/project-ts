import { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
// The same wall layout the web landing page hangs (single source of truth).
import { ITEM_SCALE } from '../../../../frontend/src/components/Landing/wallItems';
import { WallItem, type WallItemData } from './WallItem';

export type Wall = { width: number; height: number; items: WallItemData[] };

/** One strip scrolls by every 90 seconds, as on the web. */
const STRIP_DURATION_MS = 70_000;

type Props = {
  /** Width of the screen. */
  width: number;
  /** The wall to hang (four or five rows, picked by layoutRoom). */
  wall: Wall;
  /** Points per wall unit. */
  scale: number;
  /** How many strips to lay side by side so the screen is always covered. */
  copies: number;
  top: number;
  dimmed?: boolean;
};

/**
 * The landing page's sample gallery wall, scaled to fit above the furniture
 * and sliding slowly sideways in an endless loop. Decorative only.
 */
export function SampleWall({ width, wall, scale, copies, top, dimmed }: Props) {
  const height = wall.height * scale;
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
