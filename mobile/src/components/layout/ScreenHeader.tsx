import { StyleSheet, Text, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { IconButton } from '@/components/common/IconButton';
import { brand, fonts, usePalette } from '@/theme';

type Props = {
  onBack?: () => void;
  /** 1-based step, out of `steps`, shown as a row of dots. */
  step?: number;
  steps?: number;
  title?: string;
};

/** Back button on the left, and either a title or onboarding progress in the middle. */
export function ScreenHeader({ onBack, step, steps, title }: Props) {
  const palette = usePalette();
  return (
    <View style={styles.row}>
      <View style={styles.side}>{onBack ? <IconButton icon={ChevronLeft} onPress={onBack} accessibilityLabel="Go back" /> : null}</View>
      <View style={styles.middle}>
        {step && steps ? (
          <View style={styles.dots} accessible accessibilityLabel={`Step ${step} of ${steps}`}>
            {Array.from({ length: steps }, (_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  { backgroundColor: i < step ? brand.accent : palette.mode === 'light' ? 'rgba(43,36,32,0.15)' : 'rgba(255,255,255,0.15)' },
                  i === step - 1 && styles.dotActive,
                ]}
              />
            ))}
          </View>
        ) : title ? (
          <Text style={[styles.title, { color: palette.ink }]} accessibilityRole="header">
            {title}
          </Text>
        ) : null}
      </View>
      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  side: { width: 48 },
  middle: { flex: 1, alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { width: 24 },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 16 },
});
