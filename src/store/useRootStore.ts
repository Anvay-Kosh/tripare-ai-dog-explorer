import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createFilterSlice, type FilterSlice } from './slices/filterSlice';
import { createThemeSlice, type ThemeSlice } from './slices/themeSlice';
import { createUISlice, type UISlice } from './slices/uiSlice';

export type RootState = ThemeSlice & FilterSlice & UISlice;

export const useRootStore = create<RootState>()(
  persist(
    (...args) => ({
      ...createThemeSlice(...args),
      ...createFilterSlice(...args),
      ...createUISlice(...args),
    }),
    {
      name: 'tripare.root-store.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        themePreference: state.themePreference,
        viewMode: state.viewMode,
        groupByGroup: state.groupByGroup,
        recentSearches: state.recentSearches,
      }),
    },
  ),
);

export { defaultBreedFilters } from './slices/filterSlice';
export type { FilterSlice } from './slices/filterSlice';
export type { ThemeSlice } from './slices/themeSlice';
export type { AlertOptions, ToastItem, UISlice } from './slices/uiSlice';
