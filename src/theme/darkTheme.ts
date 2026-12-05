import { darkPalette } from './colors';
import type { Theme } from './theme.types';

export const darkTheme: Theme = {
  dark: true,
  colors: { ...darkPalette },
};
