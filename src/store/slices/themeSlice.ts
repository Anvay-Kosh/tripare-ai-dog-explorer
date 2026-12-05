import type { RootState } from '@/store/useRootStore';
import type { ThemePreference } from '@/theme/theme.types';
import type { StateCreator } from 'zustand';

export interface ThemeSlice {
  themePreference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => void;
}

export const createThemeSlice: StateCreator<RootState, [], [], ThemeSlice> = (set) => ({
  themePreference: 'light',
  setThemePreference: (themePreference) => set({ themePreference }),
});
