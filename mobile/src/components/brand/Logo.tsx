import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { APP_NAME, APP_TAGLINE } from '@/constants/app';
import { brand, fonts, usePalette } from '@/theme';

/** The swash under the wordmark, in points at the web's 54px wordmark size ("touchstack" is ~201px wide). */
const SWASH_LEFT = 4;
const SWASH_WIDTH = 193;

type Props = {
  /** Font size of the wordmark; the swash and tagline scale with it. */
  size?: number;
  tagline?: boolean;
  color?: string;
};

/**
 * The touchstack logo from the web landing page: a tilted handwritten
 * wordmark with a signature swash, and the spaced-out tagline below it.
 */
export function Logo({ size = 54, tagline = true, color = brand.accent }: Props) {
  const palette = usePalette();
  const k = size / 54;
  return (
    <View style={styles.wrap} accessible accessibilityRole="header" accessibilityLabel={`${APP_NAME}, ${APP_TAGLINE}`}>
      <View style={{ transform: [{ rotate: '-5deg' }] }}>
        <Text style={{ fontFamily: fonts.hand, fontSize: size, lineHeight: size * 1.1, color, includeFontPadding: false }}>{APP_NAME}</Text>
        {/* Sized from the font size, not the measured text box (which differs per platform),
            so it matches the web: 96% of the wordmark's 201-unit width, starting 2% in. */}
        <Svg
          viewBox="0 0 400 40"
          preserveAspectRatio="none"
          style={{ position: 'absolute', left: SWASH_LEFT * k, width: SWASH_WIDTH * k, bottom: -10 * k, height: 20 * k }}
        >
          <Path d="M4 34 C100 14 250 6 396 10 C392 13 380 14 360 14 C250 15 110 24 4 34 Z" fill={color} />
        </Svg>
      </View>
      {tagline && (
        <Text style={[styles.tagline, { color: palette.ink, marginTop: 20 * k, fontSize: Math.max(9, 11 * k), letterSpacing: 4.6 * k }]}>
          {APP_TAGLINE.toUpperCase()}
        </Text>
      )}
    </View>
  );
}

/** The round "ts" signature mark (favicon / app icon). */
export function LogoMark({ size = 64 }: { size?: number }) {
  return (
    <View style={[styles.mark, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={{ fontFamily: fonts.handBold, fontSize: size * 0.56, lineHeight: size * 0.62, color: brand.accent, marginTop: -size * 0.06 }}>ts</Text>
      <Svg viewBox="0 0 400 40" preserveAspectRatio="none" style={{ position: 'absolute', bottom: size * 0.2, width: size * 0.56, height: size * 0.08 }}>
        <Path d="M4 34 C100 14 250 6 396 10 C392 13 380 14 360 14 C250 15 110 24 4 34 Z" fill={brand.accent} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  tagline: { fontFamily: fonts.sansSemiBold, paddingLeft: 4 },
  mark: {
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(228, 80, 42, 0.12)',
    shadowColor: '#28190a',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
});
