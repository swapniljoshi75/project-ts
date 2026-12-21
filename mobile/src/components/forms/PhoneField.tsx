import { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type TextInputInstance } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { findCountry } from '@/constants/countries';
import { fonts, usePalette } from '@/theme';
import { CountryPicker } from './CountryPicker';
import { TextField } from './TextField';

type Props = {
  countryCode: string;
  mobileNumber: string;
  onChangeCountry: (code: string) => void;
  onChangeNumber: (digits: string) => void;
  onSubmit?: () => void;
  onBlur?: () => void;
  error?: string | null;
  autoFocus?: boolean;
};

/** Country selector (India by default) plus the mobile number. */
export const PhoneField = forwardRef<TextInputInstance, Props>(function PhoneField(
  { countryCode, mobileNumber, onChangeCountry, onChangeNumber, onSubmit, onBlur, error, autoFocus },
  ref,
) {
  const palette = usePalette();
  const [picking, setPicking] = useState(false);
  const country = findCountry(countryCode);
  return (
    <>
      <TextField
        ref={ref}
        label="Mobile number"
        value={mobileNumber}
        onChangeText={(text) => onChangeNumber(text.replace(/[^\d]/g, '').slice(0, country.maxLength))}
        onBlur={onBlur}
        onSubmitEditing={onSubmit}
        placeholder={country.code === 'IN' ? '98765 43210' : 'Mobile number'}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        returnKeyType="done"
        maxLength={country.maxLength}
        autoFocus={autoFocus}
        error={error}
        accessibilityLabel={`Mobile number, ${country.name} ${country.dialCode}`}
        leading={
          <Pressable
            onPress={() => setPicking(true)}
            accessibilityRole="button"
            accessibilityLabel={`Country: ${country.name} ${country.dialCode}. Change country`}
            hitSlop={8}
            style={[styles.country, { borderRightColor: palette.fieldBorder }]}
          >
            <Text style={styles.flag}>{country.flag}</Text>
            <Text style={[styles.dial, { color: palette.ink }]}>{country.dialCode}</Text>
            <ChevronDown size={16} color={palette.inkSoft} />
          </Pressable>
        }
      />
      <CountryPicker
        visible={picking}
        selected={country.code}
        onClose={() => setPicking(false)}
        onSelect={(next) => {
          setPicking(false);
          onChangeCountry(next.code);
        }}
      />
    </>
  );
});

const styles = StyleSheet.create({
  country: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: 10, marginRight: 4, borderRightWidth: 1, minHeight: 32 },
  flag: { fontSize: 20 },
  dial: { fontFamily: fonts.sansSemiBold, fontSize: 16 },
});
