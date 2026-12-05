import { createContext, useContext } from 'react';
import type { Theme } from './theme.types';
import { lightTheme } from './lightTheme';

export const ThemeContext = createContext<Theme>(lightTheme);

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

export function useThemeColors() {
  return useTheme().colors;
}
