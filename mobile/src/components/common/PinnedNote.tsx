import type { ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { brand, fonts, usePalette } from '@/theme';

type Props = {
  icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  title: string;
  message: string;
  /** Note paper colour (light mode). */
  paper?: string;
  tape?: string;
  tilt?: number;
};

/**
 * An empty state that looks like a note taped to the wall, in the style of the
 * notes on the landing page's sample wall.
 */
export function PinnedNote({ icon: Icon, title, message, paper = '#f7eedb', tape = '#bcd3c6', tilt = -2 }: Props) {
  const palette = usePalette();
  const dark = palette.mode === 'dark';
  return (
    <View style={[styles.wrap, { transform: [{ rotate: `${tilt}deg` }] }]}>
      <View style={[styles.note, { backgroundColor: dark ? '#3a3029' : paper }]}>
        <View style={[styles.tape, { backgroundColor: tape }]} />
        <View style={[styles.icon, { backgroundColor: dark ? 'rgba(228,80,42,0.18)' : 'rgba(228,80,42,0.1)' }]}>
          <Icon size={24} color={brand.accent} strokeWidth={2} />
        </View>
        <Text style={[styles.title, { color: dark ? '#f4ece3' : '#3a2f28' }]}>{title}</Text>
        <Text style={[styles.message, { color: dark ? '#c8b8a8' : '#6b5f55' }]}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center', width: '100%', maxWidth: 320, marginTop: 18 },
  note: {
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 26,
    alignItems: 'center',
    shadowColor: '#28190a',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  tape: { position: 'absolute', top: -11, alignSelf: 'center', width: 84, height: 22, opacity: 0.85, transform: [{ rotate: '-3deg' }] },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.hand, fontSize: 28, lineHeight: 30, marginTop: 12, textAlign: 'center' },
  message: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, marginTop: 6, textAlign: 'center' },
});
