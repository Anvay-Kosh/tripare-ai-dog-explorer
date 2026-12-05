import { useRootStore } from '@/store/useRootStore';
import { darkTheme } from '@/theme/darkTheme';
import { lightTheme } from '@/theme/lightTheme';
import type { Theme } from '@/theme/theme.types';
import { ThemeContext, useTheme, useThemeColors } from '@/theme/ThemeProvider';
import { setStatusBarStyle } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import React, { useEffect, useMemo } from 'react';
import { Appearance, Platform, useColorScheme } from 'react-native';

export { ThemeContext, useTheme, useThemeColors };

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const preference = useRootStore((s) => s.themePreference);

  const theme = useMemo<Theme>(() => {
    const resolved = preference === 'system' ? (systemScheme ?? 'light') : preference;
    return resolved === 'dark' ? darkTheme : lightTheme;
  }, [preference, systemScheme]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    try {
      setStatusBarStyle(theme.dark ? 'light' : 'dark', true);
    } catch {
      // ignore in mocked/headless test environments
    }
    try {
      Appearance.setColorScheme?.(theme.dark ? 'dark' : 'light');
    } catch {
      // ignore if unsupported in runtime
    }
    try {
      void SystemUI.setBackgroundColorAsync(theme.colors.background)?.catch?.(() => {});
    } catch {
      // ignore in mocked/headless test environments
    }
  }, [theme.dark, theme.colors.background]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}
