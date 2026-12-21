import { StyleSheet, Text, View } from 'react-native';
import { Camera } from 'lucide-react-native';
import { brand, fonts, usePalette } from '@/theme';

type Props = { username: string; size?: number; showCamera?: boolean };

/**
 * The profile picture, as a little polaroid. Photos come later: for now it
 * shows the first letter of the username (profileImage is always null).
 */
export function Avatar({ username, size = 96, showCamera }: Props) {
  const palette = usePalette();
  const initial = username.replace(/[^a-z0-9]/gi, '').charAt(0).toUpperCase() || '?';
  return (
    <View style={[styles.polaroid, { padding: size * 0.07, paddingBottom: size * 0.2, transform: [{ rotate: '-3deg' }] }]}>
      <View style={[styles.photo, { width: size, height: size, backgroundColor: palette.mode === 'light' ? '#f4ddd2' : '#4a3328' }]}>
        <Text style={[styles.initial, { fontSize: size * 0.48, color: brand.accent }]}>{initial}</Text>
      </View>
      {showCamera ? (
        <View style={[styles.camera, { backgroundColor: palette.card, borderColor: palette.cardBorder }]} accessibilityLabel="Profile photo: coming soon">
          <Camera size={16} color={palette.inkSoft} strokeWidth={2} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  polaroid: {
    backgroundColor: '#fffdf9',
    shadowColor: '#28190a',
    shadowOpacity: 0.28,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  photo: { alignItems: 'center', justifyContent: 'center' },
  initial: { fontFamily: fonts.serif },
  camera: {
    position: 'absolute',
    right: -12,
    bottom: -8,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#28190a',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
});
