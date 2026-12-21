import type { ComponentType } from 'react';
import { StyleSheet } from 'react-native';
import { TOUCH_TARGET, usePalette } from '@/theme';
import { PressableScale } from './PressableScale';

type Props = {
  icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  onPress: () => void;
  accessibilityLabel: string;
  disabled?: boolean;
};

/** A round, 44-point icon button on a paper chip (back, close). */
export function IconButton({ icon: Icon, onPress, accessibilityLabel, disabled }: Props) {
  const palette = usePalette();
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      style={[styles.button, { backgroundColor: palette.card, borderColor: palette.cardBorder }]}
    >
      <Icon size={20} color={palette.ink} strokeWidth={2} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: TOUCH_TARGET / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#28190a',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
});
