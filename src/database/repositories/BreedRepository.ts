import type {
  Breed,
  BreedGroup,
  BreedCardModel,
  BreedFilters,
  SortOption,
  SyncMetadataInfo,
  SizeBucket,
} from '@/domain/entities/types';

export interface SyncRunRow {
  runId: string;
  snapshotId: string;
  startedAt: number;
  completedAt: number | null;
  status: 'in_progress' | 'completed' | 'failed' | 'abandoned';
  expectedPages: number | null;
  completedPages: number;
  expectedBreeds: number | null;
  receivedBreeds: number;
}

export interface BreedRepository {
  replaceSnapshot(input: {
    snapshotId: string;
    breeds: Breed[];
    groups: BreedGroup[];
  }): Promise<void>;
  activateSnapshot(snapshotId: string): Promise<void>;
  getActiveSnapshotId(): Promise<string | null>;
  cleanupOldSnapshots(keepSnapshotId: string): Promise<void>;
  getActiveBreeds(): Promise<Breed[]>;
  getBreedById(id: string): Promise<Breed | null>;
  getBreedCards(): Promise<BreedCardModel[]>;
  getGroups(): Promise<BreedGroup[]>;
  searchBreeds(query: string): Promise<BreedCardModel[]>;
  filterBreeds(filters: BreedFilters, sort: SortOption): Promise<BreedCardModel[]>;
  countFilteredBreeds(filters: BreedFilters): Promise<number>;
  getSyncMetadata(): Promise<SyncMetadataInfo>;
  setSyncMetadata(input: {
    lastSuccessfulSyncAt?: number;
    lastAttemptAt?: number;
    lastSyncStatus?: string;
    lastError?: string | null;
    totalBreeds?: number;
    totalGroups?: number;
  }): Promise<void>;
  findStaleRun(): Promise<SyncRunRow | null>;
  markRunStatus(runId: string, status: SyncRunRow['status']): Promise<void>;
  createRun(run: SyncRunRow): Promise<void>;
  updateRunProgress(runId: string, update: Partial<SyncRunRow>): Promise<void>;
  isFavorite(breedId: string): Promise<boolean>;
  getFavoriteIds(): Promise<string[]>;
  getFavoriteCards(): Promise<BreedCardModel[]>;
  addFavorite(breedId: string): Promise<void>;
  removeFavorite(breedId: string): Promise<void>;
  addRecentlyViewed(breedId: string): Promise<void>;
  getRecentlyViewed(limit: number): Promise<BreedCardModel[]>;
  estimateSizeBytes(): Promise<number>;
  clearAllData(): Promise<void>;
}

export function classifySize(
  maleWeightMin: number | null,
  maleWeightMax: number | null,
  femaleWeightMin: number | null,
  femaleWeightMax: number | null,
): SizeBucket | 'unknown' {
  const mins = [maleWeightMin, femaleWeightMin].filter((v): v is number => v !== null);
  const maxs = [maleWeightMax, femaleWeightMax].filter((v): v is number => v !== null);
  if (mins.length === 0 && maxs.length === 0) {
    return 'unknown';
  }
  const min = mins.length > 0 ? Math.min(...mins) : Math.min(...maxs);
  const max = maxs.length > 0 ? Math.max(...maxs) : Math.max(...mins);
  const midpoint = (min + max) / 2;
  if (midpoint < 10) return 'small';
  if (midpoint < 25) return 'medium';
  if (midpoint < 40) return 'large';
  return 'giant';
}

export function normalizeCoatLength(length: string | null, type: string | null): string | null {
  if (length && length.trim().length > 0) return length.trim().toLowerCase();
  if (type && type.trim().length > 0) return type.trim().toLowerCase();
  return null;
}
