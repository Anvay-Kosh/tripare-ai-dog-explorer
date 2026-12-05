import type {
  BreedFilters,
  CoatOption,
  HypoallergenicFilter,
  SizeBucket,
  SortOption,
  ViewMode,
} from '@/domain/entities/types';
import type { RootState } from '@/store/useRootStore';
import type { StateCreator } from 'zustand';

export const defaultBreedFilters: BreedFilters = {
  groupIds: [],
  sizes: [],
  coats: [],
  hypoallergenic: 'any',
  traitThresholds: {
    goodWithChildren: null,
    goodWithDogs: null,
    goodWithStrangers: null,
    apartmentFriendly: null,
    energy: null,
    maxShedding: null,
  },
};

export interface FilterSlice extends BreedFilters {
  searchQuery: string;
  sort: SortOption;
  viewMode: ViewMode;
  groupByGroup: boolean;
  recentSearches: string[];
  toggleGroup: (groupId: string) => void;
  toggleSize: (size: SizeBucket) => void;
  toggleCoat: (coat: CoatOption) => void;
  setHypoallergenic: (value: HypoallergenicFilter) => void;
  setTraitThreshold: (key: keyof BreedFilters['traitThresholds'], value: number | null) => void;
  setSort: (sort: SortOption) => void;
  setViewMode: (viewMode: ViewMode) => void;
  setGroupByGroup: (groupByGroup: boolean) => void;
  setSearchQuery: (query: string) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  resetFilters: (preserveSearch?: boolean) => void;
  activeFilterCount: () => number;
}

const MAX_RECENT_SEARCHES = 6;

export const createFilterSlice: StateCreator<RootState, [], [], FilterSlice> = (set, get) => ({
  ...defaultBreedFilters,
  searchQuery: '',
  sort: 'name',
  viewMode: 'grid',
  groupByGroup: true,
  recentSearches: [],

  toggleGroup: (groupId) =>
    set((state) => ({
      groupIds: state.groupIds.includes(groupId)
        ? state.groupIds.filter((id) => id !== groupId)
        : [...state.groupIds, groupId],
    })),

  toggleSize: (size) =>
    set((state) => ({
      sizes: state.sizes.includes(size)
        ? state.sizes.filter((s) => s !== size)
        : [...state.sizes, size],
    })),

  toggleCoat: (coat) =>
    set((state) => ({
      coats: state.coats.includes(coat)
        ? state.coats.filter((c) => c !== coat)
        : [...state.coats, coat],
    })),

  setHypoallergenic: (hypoallergenic) => set({ hypoallergenic }),

  setTraitThreshold: (key, value) =>
    set((state) => ({
      traitThresholds: { ...state.traitThresholds, [key]: value },
    })),

  setSort: (sort) => set({ sort }),

  setViewMode: (viewMode) => set({ viewMode }),

  setGroupByGroup: (groupByGroup) => set({ groupByGroup }),

  setSearchQuery: (searchQuery) => set({ searchQuery }),

  addRecentSearch: (query) => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    set((state) => ({
      recentSearches: [
        trimmed,
        ...state.recentSearches.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, MAX_RECENT_SEARCHES),
    }));
  },

  clearRecentSearches: () => set({ recentSearches: [] }),

  resetFilters: (preserveSearch = true) =>
    set((state) => ({
      ...defaultBreedFilters,
      traitThresholds: { ...defaultBreedFilters.traitThresholds },
      searchQuery: preserveSearch ? state.searchQuery : '',
    })),

  activeFilterCount: () => {
    const s = get();
    let count = 0;
    if (s.groupIds.length > 0) count += 1;
    if (s.sizes.length > 0) count += 1;
    if (s.coats.length > 0) count += 1;
    if (s.hypoallergenic !== 'any') count += 1;
    if (s.traitThresholds.goodWithChildren !== null) count += 1;
    if (s.traitThresholds.goodWithDogs !== null) count += 1;
    if (s.traitThresholds.goodWithStrangers !== null) count += 1;
    if (s.traitThresholds.apartmentFriendly !== null) count += 1;
    if (s.traitThresholds.energy !== null) count += 1;
    if (s.traitThresholds.maxShedding !== null) count += 1;
    return count;
  },
});
