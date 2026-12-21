import type { ComponentType } from 'react';
import { ActivityIndicator, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { TOUCH_TARGET, brand, fonts, radius, shadows, usePalette } from '@/theme';
import { PressableScale } from './PressableScale';

type IconComponent = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

type Props = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  /** Fade the button while disabled (default). Off keeps its full look, like the landing page's not-yet-wired button. */
  dimWhenDisabled?: boolean;
  /** Shown in a soft circle on the left, like the landing page's call to action. */
  icon?: IconComponent;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
  testID?: string;
};

/**
 * The app's buttons. `primary` is the landing page's red-orange pill;
 * `secondary` is a quiet outlined pill; `ghost` is a text button.
 */
export function Button({ label, onPress, variant = 'primary', loading, disabled, dimWhenDisabled = true, icon: Icon, fullWidth = true, style, accessibilityHint, testID }: Props) {
  const palette = usePalette();
  const inactive = disabled || loading;
  const press = () => {
    if (inactive) return;
    if (variant === 'primary') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    onPress?.();
  };

  const textColor =
    variant === 'primary' ? '#fff' : variant === 'danger' ? brand.danger : variant === 'ghost' ? palette.inkSoft : palette.ink;

  const content = (
    <View style={[styles.row, Icon && variant === 'primary' ? styles.withIcon : null]}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {Icon && variant === 'primary' ? (
            <View style={styles.iconBubble}>
              <Icon size={17} color="#fff" strokeWidth={2.2} />
            </View>
          ) : Icon ? (
            <Icon size={18} color={textColor} strokeWidth={2} />
          ) : null}
          <Text style={[styles.label, { color: textColor }]} numberOfLines={1}>
            {label}
          </Text>
        </>
      )}
    </View>
  );

  return (
    <PressableScale
      testID={testID}
      onPress={press}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      style={[fullWidth ? styles.full : styles.auto, inactive && !loading && dimWhenDisabled ? styles.disabled : null, style]}
    >
      {variant === 'primary' ? (
        <LinearGradient colors={[brand.accentLight, brand.accentDark]} style={[styles.base, styles.primary]}>
          {content}
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.base,
            variant === 'secondary' && { backgroundColor: palette.card, borderWidth: 1, borderColor: palette.fieldBorder },
            variant === 'danger' && { backgroundColor: palette.mode === 'light' ? brand.dangerSoft : 'rgba(201,68,58,0.16)' },
            variant === 'ghost' && styles.ghost,
          ]}
        >
          {content}
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  full: { alignSelf: 'stretch' },
  auto: { alignSelf: 'center' },
  base: {
    minHeight: 52,
    borderRadius: radius.pill,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { ...shadows.cta },
  ghost: { minHeight: TOUCH_TARGET, paddingHorizontal: 12 },
  disabled: { opacity: 0.5 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  withIcon: { marginLeft: -14 },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 15.5 },
});
