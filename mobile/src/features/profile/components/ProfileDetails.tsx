import { Fragment } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AtSign, Cake, Pencil, Phone, UserRound } from 'lucide-react-native';
import { brand, fonts, usePalette } from '@/theme';

export type DetailRow = {
  key: 'username' | 'mobile' | 'gender' | 'dateOfBirth';
  label: string;
  value: string;
  onEdit?: () => void;
};

const ICONS = { username: AtSign, mobile: Phone, gender: UserRound, dateOfBirth: Cake } as const;

/** A tidy list of profile fields, each with an optional "Edit". */
export function ProfileDetails({ rows }: { rows: DetailRow[] }) {
  const palette = usePalette();
  return (
    <View style={[styles.list, { backgroundColor: palette.field, borderColor: palette.divider }]}>
      {rows.map((row, i) => {
        const Icon = ICONS[row.key];
        return (
          <Fragment key={row.key}>
            {i > 0 && <View style={[styles.separator, { backgroundColor: palette.divider }]} />}
            <View style={styles.row} accessible accessibilityLabel={`${row.label}: ${row.value}`}>
              <View style={[styles.icon, { backgroundColor: palette.mode === 'light' ? '#fdf0ea' : 'rgba(228,80,42,0.14)' }]}>
                <Icon size={16} color={brand.accent} strokeWidth={2.2} />
              </View>
              <View style={styles.text}>
                <Text style={[styles.label, { color: palette.inkMuted }]}>{row.label}</Text>
                <Text style={[styles.value, { color: palette.ink }]} numberOfLines={1}>
                  {row.value}
                </Text>
              </View>
              {row.onEdit ? (
                <Pressable onPress={row.onEdit} accessibilityRole="button" accessibilityLabel={`Edit ${row.label.toLowerCase()}`} hitSlop={8} style={styles.edit}>
                  <Pencil size={14} color={brand.accent} strokeWidth={2.2} />
                  <Text style={styles.editText}>Edit</Text>
                </Pressable>
              ) : null}
            </View>
          </Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { borderRadius: 18, borderWidth: 1, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 64, gap: 12 },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 46 },
  icon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  label: { fontFamily: fonts.sansMedium, fontSize: 12, letterSpacing: 0.3 },
  value: { fontFamily: fonts.sansSemiBold, fontSize: 15.5, marginTop: 2 },
  edit: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44, paddingHorizontal: 4 },
  editText: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: brand.accent },
});
