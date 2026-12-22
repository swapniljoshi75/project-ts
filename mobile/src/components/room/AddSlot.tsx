import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import { Plus, Pointer } from 'lucide-react-native';
import { brand } from '@/theme';
// The same timing as the web demo (ADD_DEMO.empty).
import { ADD_DEMO } from '../../../../frontend/src/components/Landing/wallItems';

const T = ADD_DEMO.empty;
const at = (fraction: number) => Math.round(T * fraction);
const MOVE = Easing.bezier(0.45, 0, 0.2, 1);

/**
 * The empty spot in the landing wall's "add a photo" demo: a dashed outline
 * with a +, and a finger that comes in, taps it and leaves.
 */
export function AddSlot() {
  const slot = useSharedValue(0);
  const finger = useSharedValue(0); // 0 = start, 1 = on the +, 2 = gone
  const press = useSharedValue(1);
  const ripple = useSharedValue(0);

  useEffect(() => {
    slot.value = withTiming(1, { duration: 350 });
    finger.value = withSequence(
      withTiming(1, { duration: at(0.46), easing: MOVE }),
      withDelay(at(0.18), withTiming(2, { duration: at(0.36), easing: MOVE })),
    );
    press.value = withDelay(at(0.48), withSequence(withTiming(0.84, { duration: at(0.06) }), withTiming(1, { duration: at(0.1) })));
    ripple.value = withDelay(at(0.52), withTiming(1, { duration: at(0.48), easing: Easing.out(Easing.quad) }));
  }, [slot, finger, press, ripple]);

  const slotStyle = useAnimatedStyle(() => ({ opacity: slot.value, transform: [{ scale: 0.96 + 0.04 * slot.value }] }));
  const plusStyle = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }));
  const rippleStyle = useAnimatedStyle(() => ({ opacity: ripple.value === 0 ? 0 : 1 - ripple.value, transform: [{ scale: 0.8 + 1.4 * ripple.value }] }));
  const fingerStyle = useAnimatedStyle(() => {
    const f = finger.value;
    const coming = Math.min(f, 1);
    const going = Math.max(f - 1, 0);
    return {
      opacity: f < 1 ? Math.min(1, coming * 2.5) : 1 - going,
      transform: [{ translateX: 70 * (1 - coming) + 40 * going }, { translateY: 90 * (1 - coming) + 80 * going }, { scale: f >= 1 && f < 1.01 ? press.value : 1 }],
    };
  });

  return (
    <Animated.View style={[styles.slot, slotStyle]} pointerEvents="none">
      <Animated.View style={[styles.ripple, rippleStyle]} />
      <Animated.View style={[styles.plus, plusStyle]}>
        <Plus size={26} color="#fff" strokeWidth={3} />
      </Animated.View>
      <Animated.View style={[styles.finger, fingerStyle]}>
        <Pointer size={46} color="#2b2420" fill="#fff" strokeWidth={1.6} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  slot: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(228, 80, 42, 0.6)',
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  plus: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: brand.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: brand.accent,
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  ripple: { position: 'absolute', width: 50, height: 50, borderRadius: 25, borderWidth: 3, borderColor: 'rgba(228, 80, 42, 0.55)' },
  finger: { position: 'absolute', left: '50%', top: '50%', marginLeft: -14, marginTop: -6 },
});

