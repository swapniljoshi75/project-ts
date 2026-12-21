import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { OTP_LENGTH } from '@/constants/app';
import { brand, fonts, radius, usePalette } from '@/theme';

export type OtpInputHandle = { focus: () => void; clear: () => void; shake: () => void };

type Props = {
  value: string;
  onChange: (code: string) => void;
  /** Called once all digits are in. */
  onComplete?: (code: string) => void;
  error?: boolean;
  success?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
};

/**
 * Six separate boxes for the one-time code. One hidden text field takes the
 * keyboard input, so typing moves box to box, backspace moves back, and a
 * pasted or auto-filled (SMS) code fills every box at once.
 */
export const OtpInput = forwardRef<OtpInputHandle, Props>(function OtpInput(
  { value, onChange, onComplete, error, success, disabled, autoFocus },
  ref,
) {
  const palette = usePalette();
  const input = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);
  const shakeX = useSharedValue(0);

  useImperativeHandle(ref, () => ({
    focus: () => input.current?.focus(),
    clear: () => onChange(''),
    shake: () => {
      shakeX.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 70 }),
        withTiming(-7, { duration: 60 }),
        withTiming(7, { duration: 60 }),
        withTiming(0, { duration: 50 }),
      );
    },
  }));

  useEffect(() => {
    if (autoFocus) {
      const timer = setTimeout(() => input.current?.focus(), 350);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [autoFocus]);

  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: shakeX.value }] }));

  const handleChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, OTP_LENGTH);
    onChange(digits);
    if (digits.length === OTP_LENGTH) onComplete?.(digits);
  };

  const activeIndex = Math.min(value.length, OTP_LENGTH - 1);
  return (
    <Pressable onPress={() => input.current?.focus()} accessible={false} disabled={disabled}>
      <Animated.View style={[styles.row, shake]}>
        {Array.from({ length: OTP_LENGTH }, (_, i) => {
          const digit = value[i] ?? '';
          const active = focused && i === activeIndex && !disabled;
          const borderColor = error ? brand.danger : success ? brand.success : active ? palette.fieldBorderFocus : digit ? palette.inkMuted : palette.fieldBorder;
          return (
            <View
              key={i}
              style={[
                styles.box,
                { borderColor, backgroundColor: palette.field },
                active && styles.activeBox,
                success && { backgroundColor: palette.mode === 'light' ? brand.successSoft : 'rgba(62,138,122,0.18)' },
              ]}
            >
              <Text style={[styles.digit, { color: palette.ink }]}>{digit}</Text>
              {active && !digit ? <View style={[styles.caret, { backgroundColor: palette.fieldBorderFocus }]} /> : null}
            </View>
          );
        })}
      </Animated.View>
      <TextInput
        ref={input}
        value={value}
        onChangeText={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={!disabled}
        keyboardType="number-pad"
        inputMode="numeric"
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
        maxLength={OTP_LENGTH}
        caretHidden
        accessibilityLabel={`One-time code, ${OTP_LENGTH} digits`}
        accessibilityValue={{ text: value ? `${value.length} of ${OTP_LENGTH} digits entered` : 'empty' }}
        style={styles.hiddenInput}
      />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  box: {
    flex: 1,
    maxWidth: 54,
    aspectRatio: 0.84,
    borderRadius: radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeBox: {
    shadowColor: brand.accent,
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  digit: { fontFamily: fonts.sansSemiBold, fontSize: 24 },
  caret: { position: 'absolute', width: 2, height: 24, borderRadius: 1 },
  // Kept on screen (but invisible) so it can receive focus, paste and SMS autofill.
  hiddenInput: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: 0.011, color: 'transparent' },
});
