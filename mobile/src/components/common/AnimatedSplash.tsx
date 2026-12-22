import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Logo } from '@/components/brand/Logo';
import { WhiteTheme, fonts, whitePalette } from '@/theme';
import { APP_TAGLINE, SPLASH_MIN_MS } from '@/constants/app';
import { LoadingDots } from './LoadingDots';

type Props = {
  /** True once the saved session has been checked. */
  ready: boolean;
  /** Kept for callers; the splash now always stays SPLASH_MIN_MS so its animation is seen. */
  holdForMinimum?: boolean;
  onFinish: () => void;
};

/**
 * The same image, size and spot as the native launch screen (app.json,
 * expo-splash-screen), so the hand-over is seamless: Android 12+ draws the
 * icon at 288dp, iOS and older Android at imageWidth (220).
 */
const MARK = require('../../../assets/splash-icon.png');
const MARK_SIZE = Platform.OS === 'android' ? 288 : 220;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);

/**
 * The branded splash. It starts exactly where the native launch screen ends
 * (the "ts" mark on white), then the mark softly fades away while the
 * touchstack wordmark is written in from left to right and the tagline and
 * loading dots fade up. It stays at least SPLASH_MIN_MS for
 * everyone, then fades into the app.
 */
export function AnimatedSplash({ ready, onFinish }: Props) {
  const [minTimePassed, setMinTimePassed] = useState(false);
  const [logoWidth, setLogoWidth] = useState(0);
  const opacity = useSharedValue(1);
  const mark = useSharedValue(0);
  const write = useSharedValue(0);
  const settle = useSharedValue(0);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimePassed(true), SPLASH_MIN_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    mark.value = withDelay(150, withTiming(1, { duration: 450, easing: EASE }));
    write.value = withDelay(300, withTiming(1, { duration: 750, easing: Easing.inOut(Easing.cubic) }));
    settle.value = withDelay(300, withTiming(1, { duration: 900, easing: EASE }));
  }, [mark, write, settle]);

  useEffect(() => {
    // Everyone sees the whole animation (it ends at ~1.2s), then a short hold.
    if (ready && minTimePassed) {
      opacity.value = withTiming(0, { duration: 380 }, (done) => {
        if (done) scheduleOnRN(onFinish);
      });
    }
  }, [ready, minTimePassed, opacity, onFinish]);

  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const markStyle = useAnimatedStyle(() => ({
    opacity: 1 - mark.value,
    transform: [{ scale: 1 - 0.08 * mark.value }],
  }));
  const wordStyle = useAnimatedStyle(() => ({ transform: [{ translateY: 10 * (1 - settle.value) }] }));
  // The wordmark is "written" in: a clipping box grows from the left edge to its full width.
  // Nothing shows until the wordmark has been measured, so it never flashes in whole first.
  const clipStyle = useAnimatedStyle(() => ({ width: write.value * logoWidth }));
  const extrasStyle = useAnimatedStyle(() => ({ opacity: Math.max(0, (settle.value - 0.7) / 0.3) }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.layer, fade]} accessibilityLabel="touchstack is loading">
      <WhiteTheme>
        <View style={[styles.fill, { backgroundColor: whitePalette.page }]}>
          <View style={styles.center} pointerEvents="none">
            <Animated.Image source={MARK} style={[{ width: MARK_SIZE, height: MARK_SIZE }, markStyle]} resizeMode="contain" />
          </View>
          <View style={styles.center}>
            {/* Invisible copy, only to measure the wordmark. */}
            <View style={[styles.word, styles.measure]} onLayout={(e) => setLogoWidth(e.nativeEvent.layout.width)} pointerEvents="none">
              <Logo size={64} tagline={false} />
            </View>
            <Animated.View style={[styles.clip, { width: logoWidth }, wordStyle]}>
              <Animated.View style={[styles.clipBox, clipStyle]}>
                <View style={[styles.word, { width: logoWidth || undefined }]}>{logoWidth > 0 && <Logo size={64} tagline={false} />}</View>
              </Animated.View>
            </Animated.View>
            <Animated.View style={extrasStyle}>
              <Text style={[styles.tagline, { color: whitePalette.ink }]}>{APP_TAGLINE.toUpperCase()}</Text>
            </Animated.View>
            <Animated.View style={[styles.dots, extrasStyle]}>
              <LoadingDots />
            </Animated.View>
          </View>
        </View>
      </WhiteTheme>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: { zIndex: 50 },
  fill: { flex: 1 },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  word: { paddingHorizontal: 12, paddingVertical: 14 },
  measure: { position: 'absolute', opacity: 0 },
  clip: { alignItems: 'flex-start' },
  clipBox: { overflow: 'hidden' },
  tagline: { fontFamily: fonts.sansSemiBold, fontSize: 13, letterSpacing: 5.4, paddingLeft: 5, marginTop: 8 },
  dots: { marginTop: 40, alignItems: 'center' },
});
