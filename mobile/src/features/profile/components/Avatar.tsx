import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { brand, fonts, usePalette } from '@/theme';

type Props = { name: string; photoUrl?: string | null; size?: number };

/**
 * The profile picture, as a little polaroid: the Google photo when there is
 * one, otherwise the first letter of the name.
 */
export function Avatar({ name, photoUrl, size = 96 }: Props) {
  const palette = usePalette();
  const initial = name.replace(/[^\p{L}\p{N}]/gu, '').charAt(0).toUpperCase() || '?';
  return (
    <View style={[styles.polaroid, { padding: size * 0.07, paddingBottom: size * 0.2, transform: [{ rotate: '-3deg' }] }]}>
      <View style={[styles.photo, { width: size, height: size, backgroundColor: palette.mode === 'light' ? '#f4ddd2' : '#4a3328' }]}>
        {photoUrl ? (
          <Image source={{ uri: photoUrl }} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityIgnoresInvertColors />
        ) : (
          <Text style={[styles.initial, { fontSize: size * 0.48, color: brand.accent }]}>{initial}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  polaroid: {
    backgroundColor: '#fffdf9',
    shadowColor: '#28190a',
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  photo: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  initial: { fontFamily: fonts.serif },
});
