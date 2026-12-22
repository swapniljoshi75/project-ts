import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { brand, fonts, usePalette } from '@/theme';

type Props = { name: string; photoUrl?: string | null; size?: number };

/** The profile picture: a clean circle with the Google photo, or the first letter of the name. */
export function Avatar({ name, photoUrl, size = 96 }: Props) {
  const palette = usePalette();
  const initial = name.replace(/[^\p{L}\p{N}]/gu, '').charAt(0).toUpperCase() || '?';
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2, backgroundColor: palette.cream }]}>
      {photoUrl ? (
        <Image source={{ uri: photoUrl }} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityIgnoresInvertColors />
      ) : (
        <Text style={[styles.initial, { fontSize: size * 0.42, color: brand.accent }]}>{initial}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  initial: { fontFamily: fonts.serif },
});
