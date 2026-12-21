import { StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import { PressableScale } from '@/components/common/PressableScale';
import { FieldMessage } from '@/components/forms/FieldMessage';
import { brand, fonts, radius, usePalette } from '@/theme';
import { GENDERS, GENDER_LABELS, type Gender } from '@/types/user';

type Props = {
  value: Gender | null | undefined;
  onChange: (value: Gender) => void;
  error?: string | null;
};

/** Four soft tiles; tap one to choose it. */
export function GenderSelector({ value, onChange, error }: Props) {
  const palette = usePalette();
  return (
    <View>
      <Text style={[styles.label, { color: palette.inkSoft }]}>Gender</Text>
      <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Gender">
        {GENDERS.map((gender) => {
          const selected = gender === value;
          return (
            <PressableScale
              key={gender}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={GENDER_LABELS[gender]}
              onPress={() => {
                Haptics.selectionAsync().catch(() => undefined);
                onChange(gender);
              }}
              style={[
                styles.tile,
                { backgroundColor: palette.field, borderColor: palette.fieldBorder },
                selected && { borderColor: brand.accent, backgroundColor: palette.mode === 'light' ? '#fff3ee' : 'rgba(228,80,42,0.14)' },
              ]}
              testID={`gender-${gender}`}
            >
              <Text style={[styles.tileText, { color: selected ? palette.ink : palette.inkSoft }, selected && styles.tileTextSelected]}>
                {GENDER_LABELS[gender]}
              </Text>
              <View style={[styles.radio, { borderColor: selected ? brand.accent : palette.fieldBorder }, selected && { backgroundColor: brand.accent }]}>
                {selected && (
                  <Animated.View entering={ZoomIn.springify().damping(12)}>
                    <Check size={12} color="#fff" strokeWidth={3.2} />
                  </Animated.View>
                )}
              </View>
            </PressableScale>
          );
        })}
      </View>
      <FieldMessage error={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: fonts.sansMedium, fontSize: 13, marginBottom: 8, marginLeft: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: 56,
    borderRadius: radius.md,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  tileText: { fontFamily: fonts.sansMedium, fontSize: 15, flexShrink: 1 },
  tileTextSelected: { fontFamily: fonts.sansSemiBold },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
