import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Logo } from '@/components/brand/Logo';
import { lightPalette } from '@/theme';

/** How long the wordmark stays before the landing page fades in. */
const HOLD_MS = 1100;
const FADE_MS = 450;

/**
 * The splash: the touchstack wordmark with its signature line on the wall
 * colour. It picks up exactly where the native splash image (same wordmark)
 * leaves off, so the hand-off is seamless, then fades to the landing page.
 * It also shows in Expo Go, which doesn't use the app's native splash.
 */
export function SplashOverlay({ onDone }: { onDone: () => void }) {
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withTiming(1.04, { duration: HOLD_MS + FADE_MS, easing: Easing.out(Easing.quad) });
    opacity.value = withDelay(
      HOLD_MS,
      withTiming(0, { duration: FADE_MS, easing: Easing.inOut(Easing.quad) }, (finished) => {
        if (finished) scheduleOnRN(onDone);
      }),
    );
  }, [opacity, scale, onDone]);

  const layer = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const mark = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.layer, layer]} accessibilityLabel="touchstack">
      <View style={styles.center}>
        <Animated.View style={mark}>
          <Logo size={58} tagline={false} />
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: { backgroundColor: lightPalette.wall, zIndex: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
