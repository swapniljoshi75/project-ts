import type { TextStyle } from 'react-native';

/**
 * Font families, matching the web landing page: Playfair Display for titles,
 * Inter for the interface and Caveat for the handwritten logo and notes.
 * They are bundled with the app (see useAppFonts), so nothing loads from the network.
 */
export const fonts = {
  serif: 'PlayfairDisplay_400Regular',
  serifItalic: 'PlayfairDisplay_400Regular_Italic',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
  hand: 'Caveat_600SemiBold',
  handBold: 'Caveat_700Bold',
} as const;

export const type = {
  display: { fontFamily: fonts.serif, fontSize: 30, lineHeight: 36, letterSpacing: -0.3 },
  title: { fontFamily: fonts.serif, fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
  heading: { fontFamily: fonts.sansSemiBold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.sansSemiBold, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 17 },
  overline: { fontFamily: fonts.sansSemiBold, fontSize: 11, lineHeight: 14, letterSpacing: 3.4, textTransform: 'uppercase' },
  button: { fontFamily: fonts.sansSemiBold, fontSize: 15.5, lineHeight: 20 },
  hand: { fontFamily: fonts.hand, fontSize: 22, lineHeight: 26 },
} satisfies Record<string, TextStyle>;
