import { useRootStore } from '@/store/useRootStore';
import { darkTheme } from '@/theme/darkTheme';
import { lightTheme } from '@/theme/lightTheme';
import type { Theme } from '@/theme/theme.types';
import { ThemeContext, useTheme, useThemeColors } from '@/theme/ThemeProvider';
import React, { useMemo } from 'react';
import { useColorScheme } from 'react-native';

export { ThemeContext, useTheme, useThemeColors };

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const preference = useRootStore((s) => s.themePreference);

  const theme = useMemo<Theme>(() => {
    const resolved = preference === 'system' ? (systemScheme ?? 'light') : preference;
    return resolved === 'dark' ? darkTheme : lightTheme;
  }, [preference, systemScheme]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}
