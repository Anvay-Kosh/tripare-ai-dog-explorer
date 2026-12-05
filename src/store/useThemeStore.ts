import { create } from 'zustand';
import type { ThemePreference } from '@/theme/theme.types';

interface ThemeState {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  setPreferenceSilently: (preference: ThemePreference) => void;
}

import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = 'tripare.theme_preference';

async function persistTheme(preference: ThemePreference): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_KEY, preference);
  } catch {
    // theme persistence is best-effort
  }
}

export async function loadThemePreference(): Promise<ThemePreference> {
  try {
    const value = await AsyncStorage.getItem(THEME_KEY);
    if (value === 'light' || value === 'dark' || value === 'system') {
      return value;
    }
  } catch {
    // fall through to default
  }
  return 'system';
}

export const useThemeStore = create<ThemeState>((set) => ({
  preference: 'system',
  setPreference: (preference) => {
    set({ preference });
    void persistTheme(preference);
  },
  setPreferenceSilently: (preference) => set({ preference }),
}));
