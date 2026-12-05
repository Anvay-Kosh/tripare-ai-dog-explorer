import { createContext, useContext } from 'react';
import { lightTheme } from './lightTheme';
import type { Theme } from './theme.types';

export const ThemeContext = createContext<Theme>(lightTheme);

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

export function useThemeColors() {
  return useTheme().colors;
}
