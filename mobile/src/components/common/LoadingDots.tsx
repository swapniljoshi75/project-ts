import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { brand } from '@/theme';

function Dot({ delay, color }: { delay: number; color: string }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(
      delay,
      withRepeat(withSequence(withTiming(1, { duration: 420, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 420, easing: Easing.in(Easing.quad) })), -1),
    );
    return () => cancelAnimation(t);
  }, [t, delay]);
  const style = useAnimatedStyle(() => ({ opacity: 0.35 + 0.65 * t.value, transform: [{ translateY: -5 * t.value }] }));
  return <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />;
}

/** Three softly bouncing dots: a quiet "loading". */
export function LoadingDots({ color = brand.accent }: { color?: string }) {
  return (
    <View style={styles.row} accessibilityRole="progressbar" accessibilityLabel="Loading">
      <Dot delay={0} color={color} />
      <Dot delay={150} color={color} />
      <Dot delay={300} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, height: 18, alignItems: 'flex-end' },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
