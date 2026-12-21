import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { Sheet } from '@/components/common/Sheet';
import { COUNTRIES, type Country } from '@/constants/countries';
import { brand, fonts, usePalette } from '@/theme';

type Props = {
  visible: boolean;
  selected: string;
  onSelect: (country: Country) => void;
  onClose: () => void;
};

export function CountryPicker({ visible, selected, onSelect, onClose }: Props) {
  const palette = usePalette();
  return (
    <Sheet visible={visible} onClose={onClose} accessibilityLabel="Choose your country">
      <Text style={[styles.title, { color: palette.ink }]}>Choose your country</Text>
      <FlatList
        data={COUNTRIES}
        keyExtractor={(country) => country.code}
        ItemSeparatorComponent={() => <View style={[styles.separator, { backgroundColor: palette.divider }]} />}
        renderItem={({ item }) => {
          const active = item.code === selected;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${item.name} ${item.dialCode}`}
              onPress={() => onSelect(item)}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: palette.cream }]}
            >
              <Text style={styles.flag}>{item.flag}</Text>
              <Text style={[styles.name, { color: palette.ink }]}>{item.name}</Text>
              <Text style={[styles.dial, { color: palette.inkSoft }]}>{item.dialCode}</Text>
              <View style={styles.check}>{active && <Check size={18} color={brand.accent} strokeWidth={2.4} />}</View>
            </Pressable>
          );
        }}
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.serif, fontSize: 22, marginBottom: 10, marginLeft: 4 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: 6, borderRadius: 12, gap: 12 },
  flag: { fontSize: 22 },
  name: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 15.5 },
  dial: { fontFamily: fonts.sans, fontSize: 15 },
  check: { width: 22, alignItems: 'flex-end' },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 46 },
});
