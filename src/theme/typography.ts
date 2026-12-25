import type { TextStyle } from 'react-native';

/** Serif display (Playfair Display) + clean sans body (Manrope). Loaded in app/_layout.tsx. */
export const fonts = {
  serif: 'PlayfairDisplay_600SemiBold',
  serifBold: 'PlayfairDisplay_700Bold',
  serifMedium: 'PlayfairDisplay_500Medium',
  serifItalic: 'PlayfairDisplay_500Medium_Italic',
  sans: 'Manrope_400Regular',
  sansMedium: 'Manrope_500Medium',
  sansSemiBold: 'Manrope_600SemiBold',
  sansBold: 'Manrope_700Bold',
  sansExtraBold: 'Manrope_800ExtraBold',
} as const;

export const typography = {
  display: {
    fontFamily: fonts.serifBold,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -0.6,
  },
  h1: {
    fontFamily: fonts.serifBold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.4,
  },
  h2: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.2,
  },
  h3: {
    fontFamily: fonts.serif,
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.1,
  },
  title: {
    fontFamily: fonts.sansBold,
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.1,
  },
  subtitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    lineHeight: 21,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 23,
  },
  bodyMedium: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    lineHeight: 23,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
  },
  caption: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    lineHeight: 18,
  },
  captionMedium: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12.5,
    lineHeight: 18,
    letterSpacing: 0.1,
  },
  overline: {
    fontFamily: fonts.sansBold,
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 1.7,
  },
  button: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.2,
  },
  quote: {
    fontFamily: fonts.serifItalic,
    fontSize: 18,
    lineHeight: 26,
  },
  price: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 28,
  },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
