import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming, ZoomIn } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Logo } from '@/components/brand/Logo';
import { WhiteTheme, whitePalette } from '@/theme';
import { SPLASH_MIN_MS } from '@/constants/app';
import { LoadingDots } from './LoadingDots';

type Props = {
  /** True once the saved session has been checked. */
  ready: boolean;
  /** Signed-in people: stay at least SPLASH_MIN_MS. Signed-out people go straight to the landing page. */
  holdForMinimum: boolean;
  onFinish: () => void;
};

/**
 * The branded splash: the wall, the touchstack logo and a quiet loading
 * animation, shown at launch while the saved session is checked. For a
 * signed-in person it stays at least SPLASH_MIN_MS so it never flashes, then
 * fades into the app; signed-out people go on to the landing page at once.
 */
export function AnimatedSplash({ ready, holdForMinimum, onFinish }: Props) {
  const [minTimePassed, setMinTimePassed] = useState(false);
  const opacity = useSharedValue(1);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimePassed(true), SPLASH_MIN_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready && (minTimePassed || !holdForMinimum)) {
      opacity.value = withTiming(0, { duration: 380 }, (done) => {
        if (done) scheduleOnRN(onFinish);
      });
    }
  }, [ready, minTimePassed, holdForMinimum, opacity, onFinish]);

  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.layer, fade]} accessibilityLabel="touchstack is loading">
      <WhiteTheme>
        <View style={[styles.center, { backgroundColor: whitePalette.page }]}>
          <Animated.View entering={ZoomIn.springify().damping(14).mass(0.8)}>
            <Logo size={64} />
          </Animated.View>
          <Animated.View entering={FadeIn.delay(450).duration(400)} style={styles.dots}>
            <LoadingDots />
          </Animated.View>
        </View>
      </WhiteTheme>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: { zIndex: 50 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 40 },
  dots: { marginTop: 44 },
});
