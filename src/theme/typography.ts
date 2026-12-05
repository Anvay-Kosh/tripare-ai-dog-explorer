import type { TextStyle } from 'react-native';

export const fontFamilies = {
  display: 'Manrope-Bold',
  displayExtra: 'Manrope-ExtraBold',
  body: 'DMSans-Regular',
  bodyMedium: 'DMSans-Medium',
  bodyBold: 'DMSans-Bold',
} as const;

export const typography = {
  displayLarge: {
    fontFamily: fontFamilies.displayExtra,
    fontSize: 36,
    lineHeight: 44,
  },
  displayMedium: {
    fontFamily: fontFamilies.displayExtra,
    fontSize: 32,
    lineHeight: 40,
  },
  heading1: {
    fontFamily: fontFamilies.display,
    fontSize: 28,
    lineHeight: 36,
  },
  heading2: {
    fontFamily: fontFamilies.display,
    fontSize: 24,
    lineHeight: 32,
  },
  heading3: {
    fontFamily: fontFamilies.display,
    fontSize: 20,
    lineHeight: 28,
  },
  heading4: {
    fontFamily: fontFamilies.display,
    fontSize: 18,
    lineHeight: 26,
  },
  bodyLarge: {
    fontFamily: fontFamilies.body,
    fontSize: 16,
    lineHeight: 24,
  },
  body: {
    fontFamily: fontFamilies.body,
    fontSize: 14,
    lineHeight: 22,
  },
  bodySmall: {
    fontFamily: fontFamilies.body,
    fontSize: 13,
    lineHeight: 19,
  },
  caption: {
    fontFamily: fontFamilies.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
  },
  overline: {
    fontFamily: fontFamilies.bodyBold,
    fontSize: 10,
    lineHeight: 14,
    textTransform: 'uppercase' as TextStyle['textTransform'],
    letterSpacing: 1.2,
  },
  button: {
    fontFamily: fontFamilies.bodyBold,
    fontSize: 14,
    lineHeight: 20,
  },
} as const;

export type TypographyToken = keyof typeof typography;
