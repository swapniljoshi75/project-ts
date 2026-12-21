import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Calendar } from 'lucide-react-native';
import { Button } from '@/components/common/Button';
import { Sheet } from '@/components/common/Sheet';
import { FieldMessage } from '@/components/forms/FieldMessage';
import { TextField } from '@/components/forms/TextField';
import { OLDEST_BIRTH_YEAR } from '@/constants/app';
import { brand, fonts, radius, usePalette } from '@/theme';
import { formatDisplayDate, parseISODate, startOfToday, toISODate } from '@/utils/date';

type Props = {
  /** YYYY-MM-DD, or '' when not chosen yet. */
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
};

const MIN_DATE = new Date(OLDEST_BIRTH_YEAR, 0, 1);
/** Where the picker opens when nothing is chosen yet. */
const DEFAULT_PICK = new Date(2000, 0, 1);

/**
 * Date of birth with the platform's own date picker: the Material dialog on
 * Android, a wheel in a bottom sheet on iOS. Future dates can't be picked.
 * (The web preview, which has no native picker, takes YYYY-MM-DD text.)
 */
export function DateOfBirthField({ value, onChange, error }: Props) {
  const palette = usePalette();
  const [iosOpen, setIosOpen] = useState(false);
  const [iosDraft, setIosDraft] = useState<Date>(DEFAULT_PICK);
  const selected = parseISODate(value);
  const today = startOfToday();

  if (Platform.OS === 'web') {
    return (
      <TextField
        label="Date of birth"
        value={value}
        onChangeText={(text) => onChange(text.replace(/[^\d-]/g, '').slice(0, 10))}
        placeholder="YYYY-MM-DD"
        keyboardType="numbers-and-punctuation"
        error={error}
        hint={selected ? formatDisplayDate(value) : undefined}
        testID="dob-input"
      />
    );
  }

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: selected ?? DEFAULT_PICK,
        mode: 'date',
        maximumDate: today,
        minimumDate: MIN_DATE,
        onValueChange: (_event, date) => onChange(toISODate(date)),
      });
      return;
    }
    setIosDraft(selected ?? DEFAULT_PICK);
    setIosOpen(true);
  };

  return (
    <View>
      <Text style={[styles.label, { color: palette.inkSoft }]}>Date of birth</Text>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={selected ? `Date of birth, ${formatDisplayDate(value)}. Change` : 'Choose your date of birth'}
        style={({ pressed }) => [
          styles.field,
          { backgroundColor: palette.field, borderColor: error ? brand.danger : palette.fieldBorder },
          pressed && { opacity: 0.8 },
        ]}
        testID="dob-input"
      >
        <Calendar size={19} color={selected ? brand.accent : palette.inkMuted} strokeWidth={2} />
        <Text style={[styles.value, { color: selected ? palette.ink : palette.inkMuted }]}>
          {selected ? formatDisplayDate(value) : 'Select your birthday'}
        </Text>
      </Pressable>
      <FieldMessage error={error} hint="Only you can see this." />

      {Platform.OS === 'ios' && (
        <Sheet visible={iosOpen} onClose={() => setIosOpen(false)} accessibilityLabel="Choose your date of birth">
          <Text style={[styles.sheetTitle, { color: palette.ink }]}>Your birthday</Text>
          <DateTimePicker
            value={iosDraft}
            mode="date"
            display="spinner"
            maximumDate={today}
            minimumDate={MIN_DATE}
            themeVariant={palette.mode}
            onValueChange={(_event, date) => setIosDraft(date)}
            style={styles.wheel}
          />
          <Button
            label="Done"
            onPress={() => {
              onChange(toISODate(iosDraft));
              setIosOpen(false);
            }}
          />
        </Sheet>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: fonts.sansMedium, fontSize: 13, marginBottom: 8, marginLeft: 4 },
  field: {
    minHeight: 56,
    borderRadius: radius.md,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  value: { fontFamily: fonts.sansMedium, fontSize: 16.5 },
  sheetTitle: { fontFamily: fonts.serif, fontSize: 22, textAlign: 'center' },
  wheel: { alignSelf: 'stretch', marginVertical: 8 },
});
