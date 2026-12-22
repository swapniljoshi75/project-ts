import { forwardRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';
import { brand, fonts, radius, usePalette } from '@/theme';
import { FieldMessage } from './FieldMessage';

export type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label?: string;
  error?: string | null;
  hint?: ReactNode;
  success?: string | null;
  /** Shown inside the field, before the text (e.g. "@" or a country code button). */
  leading?: ReactNode;
  /** Shown inside the field, after the text (e.g. an availability tick). */
  trailing?: ReactNode;
};

/** A soft, rounded text field with a label above and a message below. */
export const TextField = forwardRef<TextInputInstance, TextFieldProps>(function TextField(
  { label, error, hint, success, leading, trailing, onFocus, onBlur, editable = true, ...input },
  ref,
) {
  const palette = usePalette();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? brand.danger : focused ? palette.fieldBorderFocus : palette.fieldBorder;
  return (
    <View>
      {label ? <Text style={[styles.label, { color: palette.inkSoft }]}>{label}</Text> : null}
      <View
        style={[
          styles.box,
          { backgroundColor: palette.field, borderColor },
          focused && !error && Platform.OS === 'ios' ? styles.focusRing : null,
          !editable && styles.disabled,
        ]}
      >
        {leading}
        <TextInput
          ref={ref}
          {...input}
          editable={editable}
          accessibilityLabel={input.accessibilityLabel ?? label}
          placeholderTextColor={palette.inkMuted}
          selectionColor={brand.accent}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, { color: palette.ink }]}
        />
        {trailing}
      </View>
      <FieldMessage error={error} hint={hint} success={success} />
    </View>
  );
});

const styles = StyleSheet.create({
  label: { fontFamily: fonts.sansMedium, fontSize: 13, marginBottom: 8, marginLeft: 4 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    borderRadius: radius.md,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    gap: 8,
  },
  focusRing: {
    shadowColor: brand.accent,
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  disabled: { opacity: 0.6 },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.sansMedium,
    fontSize: 17,
    paddingVertical: 14,
    letterSpacing: 0.2,
    // The web preview would otherwise draw its own focus outline inside the field.
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
});
