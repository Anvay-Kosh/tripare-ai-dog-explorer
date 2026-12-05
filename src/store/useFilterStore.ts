import { create } from 'zustand';
import type {
  BreedFilters,
  CoatOption,
  HypoallergenicFilter,
  SizeBucket,
  SortOption,
} from '@/domain/entities/types';

interface FilterState extends BreedFilters {
  searchQuery: string;
  sort: SortOption;
  toggleGroup: (groupId: string) => void;
  toggleSize: (size: SizeBucket) => void;
  toggleCoat: (coat: CoatOption) => void;
  setHypoallergenic: (value: HypoallergenicFilter) => void;
  setTraitThreshold: (
    key: 'goodWithChildren' | 'goodWithDogs' | 'goodWithStrangers',
    value: number | null,
  ) => void;
  setSort: (sort: SortOption) => void;
  setSearchQuery: (query: string) => void;
  reset: () => void;
  activeFilterCount: () => number;
}

const initialFilters: BreedFilters = {
  groupIds: [],
  sizes: [],
  coats: [],
  hypoallergenic: 'any',
  traitThresholds: {
    goodWithChildren: null,
    goodWithDogs: null,
    goodWithStrangers: null,
  },
};

export const useFilterStore = create<FilterState>((set, get) => ({
  ...initialFilters,
  searchQuery: '',
  sort: 'name',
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
  setHypoallergenic: (value) => set({ hypoallergenic: value }),
  setTraitThreshold: (key, value) =>
    set((state) => ({
      traitThresholds: { ...state.traitThresholds, [key]: value },
    })),
  setSort: (sort) => set({ sort }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  reset: () => set({ ...initialFilters, searchQuery: get().searchQuery }),
  activeFilterCount: () => {
    const state = get();
    let count = 0;
    if (state.groupIds.length > 0) count += 1;
    if (state.sizes.length > 0) count += 1;
    if (state.coats.length > 0) count += 1;
    if (state.hypoallergenic !== 'any') count += 1;
    if (state.traitThresholds.goodWithChildren !== null) count += 1;
    if (state.traitThresholds.goodWithDogs !== null) count += 1;
    if (state.traitThresholds.goodWithStrangers !== null) count += 1;
    return count;
  },
}));

export const defaultFilters: BreedFilters = initialFilters;
