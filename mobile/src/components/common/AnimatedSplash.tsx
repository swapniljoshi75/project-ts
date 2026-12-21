import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming, ZoomIn } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Logo } from '@/components/brand/Logo';
import { WallSurface } from '@/components/room/WallSurface';
import { SPLASH_MIN_MS } from '@/constants/app';
import { LoadingDots } from './LoadingDots';

type Props = {
  /** True once the saved session has been checked. */
  ready: boolean;
  onFinish: () => void;
};

/**
 * The branded splash: the wall, the touchstack logo and a quiet loading
 * animation, shown while the saved session is restored. It stays at least
 * SPLASH_MIN_MS so it never flashes, then fades away to reveal the right screen.
 */
export function AnimatedSplash({ ready, onFinish }: Props) {
  const [minTimePassed, setMinTimePassed] = useState(false);
  const opacity = useSharedValue(1);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimePassed(true), SPLASH_MIN_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready && minTimePassed) {
      opacity.value = withTiming(0, { duration: 380 }, (done) => {
        if (done) scheduleOnRN(onFinish);
      });
    }
  }, [ready, minTimePassed, opacity, onFinish]);

  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.layer, fade]} accessibilityLabel="touchstack is loading">
      <WallSurface>
        <View style={styles.center}>
          <Animated.View entering={ZoomIn.springify().damping(14).mass(0.8)}>
            <Logo size={64} />
          </Animated.View>
          <Animated.View entering={FadeIn.delay(450).duration(400)} style={styles.dots}>
            <LoadingDots />
          </Animated.View>
        </View>
      </WallSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: { zIndex: 50 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 40 },
  dots: { marginTop: 44 },
});
