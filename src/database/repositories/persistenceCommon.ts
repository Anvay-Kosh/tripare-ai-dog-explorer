import type {
  Breed,
  BreedCardModel,
  BreedFilters,
  BreedGroup,
  SortOption,
  SyncMetadataInfo,
} from '@/domain/entities/types';
import type { SyncRunRow } from './BreedRepository';

export interface StoredBreedRow {
  breedId: string;
  name: string;
  description: string | null;
  hypoallergenic: boolean | null;
  otherNames: string[];
  recognizedBy: string[];
  groupId: string | null;
  measurements: Breed['measurements'];
  origin: Breed['origin'];
  coat: Breed['coat'];
  traits: Breed['traits'];
  images: Breed['images'];
  sources: Breed['sources'];
}

export interface PersistenceAdapter {
  init(): Promise<void>;
  loadActiveSnapshot(): Promise<string | null>;
  loadAllBreeds(snapshotId: string): Promise<StoredBreedRow[]>;
  loadGroups(snapshotId: string): Promise<BreedGroup[]>;
  stageSnapshot(
    snapshotId: string,
    breeds: StoredBreedRow[],
    groups: BreedGroup[],
  ): Promise<void>;
  activateSnapshot(snapshotId: string): Promise<void>;
  cleanupSnapshots(keepSnapshotId: string): Promise<void>;
  loadSyncMetadata(): Promise<SyncMetadataInfo>;
  saveSyncMetadata(update: Partial<SyncMetadataInfo>): Promise<void>;
  createRun(run: SyncRunRow): Promise<void>;
  updateRunProgress(
    runId: string,
    update: { receivedBreeds?: number; completedPages?: number; status?: SyncRunRow['status']; completedAt?: number },
  ): Promise<void>;
  findStaleRun(): Promise<SyncRunRow | null>;
  getFavoriteIds(): Promise<string[]>;
  setFavorite(breedId: string, favorite: boolean): Promise<void>;
  addRecentlyViewed(breedId: string): Promise<void>;
  loadRecentlyViewed(limit: number): Promise<string[]>;
  estimateSizeBytes(): Promise<number>;
  clearAllData(): Promise<void>;
}

export interface FilterPredicateResult {
  matches: (breed: StoredBreedRow) => boolean;
}

export function sortCards(cards: BreedCardModel[], sort: SortOption): BreedCardModel[] {
  return [...cards].sort((a, b) => {
    switch (sort) {
      case 'life': {
        const aMax = a.maxLife ?? Number.MAX_SAFE_INTEGER;
        const bMax = b.maxLife ?? Number.MAX_SAFE_INTEGER;
        return aMax - bMax || a.name.localeCompare(b.name);
      }
      case 'weight': {
        return a.name.localeCompare(b.name);
      }
      case 'name':
      default:
        return a.name.localeCompare(b.name);
    }
  });
}

export function evaluateFilters(
  breed: StoredBreedRow,
  filters: BreedFilters,
  sizeOf: (breed: StoredBreedRow) => BreedCardModel['sizeLabel'],
): boolean {
  if (filters.groupIds.length > 0 && (breed.groupId === null || !filters.groupIds.includes(breed.groupId))) {
    return false;
  }
  if (filters.sizes.length > 0) {
    const size = sizeOf(breed);
    if (size === 'unknown' || !filters.sizes.includes(size)) {
      return false;
    }
  }
  if (filters.coats.length > 0) {
    const coat = [breed.coat.length, breed.coat.type]
      .map((v) => v?.trim().toLowerCase())
      .filter((v): v is string => !!v);
    if (!coat.some((c) => filters.coats.includes(c as BreedFilters['coats'][number]))) {
      return false;
    }
  }
  if (filters.hypoallergenic !== 'any') {
    if (breed.hypoallergenic === null) return false;
    const expected = filters.hypoallergenic === 'yes';
    if (breed.hypoallergenic !== expected) return false;
  }
  const t = breed.traits;
  const thresholds = filters.traitThresholds;
  if (thresholds.goodWithChildren !== null && (t.goodWithChildren ?? -1) < thresholds.goodWithChildren) {
    return false;
  }
  if (thresholds.goodWithDogs !== null && (t.goodWithDogs ?? -1) < thresholds.goodWithDogs) {
    return false;
  }
  if (thresholds.goodWithStrangers !== null && (t.goodWithStrangers ?? -1) < thresholds.goodWithStrangers) {
    return false;
  }
  return true;
}

export function matchesSearch(breed: StoredBreedRow, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return true;
  if (breed.name.toLowerCase().includes(q)) return true;
  if (breed.otherNames.some((n) => n.toLowerCase().includes(q))) return true;
  if (breed.description && breed.description.toLowerCase().includes(q)) return true;
  return false;
}
