import type {
  Breed,
  BreedCardModel,
  BreedFilters,
  BreedGroup,
  BreedGroupSummary,
  CachedImageRecord,
  DatasetSnapshot,
  SortOption,
  SyncMetadataInfo,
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
  completeDetails: number;
  errorMessage: string | null;
}

export interface PersistenceAdapter {
  init(): Promise<void>;
  isFts5Available(): boolean;
  loadActiveSnapshotId(): Promise<string | null>;
  loadBreeds(snapshotId: string): Promise<Breed[]>;
  loadBreedById(snapshotId: string, breedId: string): Promise<Breed | null>;
  loadBreedCards(snapshotId: string): Promise<BreedCardModel[]>;
  loadGroups(snapshotId: string): Promise<BreedGroup[]>;
  loadGroupSummaries(snapshotId: string): Promise<BreedGroupSummary[]>;
  searchBreedIds(snapshotId: string, query: string): Promise<string[]>;
  stageSnapshot(input: {
    snapshot: DatasetSnapshot;
    breeds: Breed[];
    groups: BreedGroup[];
  }): Promise<void>;
  activateSnapshot(snapshotId: string): Promise<void>;
  markSnapshotStatus(
    snapshotId: string,
    status: DatasetSnapshot['status'],
    validationStatus: DatasetSnapshot['validationStatus'],
  ): Promise<void>;
  cleanupSnapshots(keepSnapshotId: string): Promise<void>;
  upsertBreedDetail(snapshotId: string, breed: Breed): Promise<void>;
  loadSyncMetadata(): Promise<SyncMetadataInfo>;
  saveSyncMetadata(update: Partial<SyncMetadataInfo>): Promise<void>;
  createRun(run: SyncRunRow): Promise<void>;
  updateRunProgress(
    runId: string,
    update: Partial<
      Pick<
        SyncRunRow,
        | 'receivedBreeds'
        | 'completedPages'
        | 'expectedPages'
        | 'expectedBreeds'
        | 'completeDetails'
        | 'status'
        | 'completedAt'
        | 'errorMessage'
      >
    >,
  ): Promise<void>;
  findStaleRuns(): Promise<SyncRunRow[]>;
  getFavoriteIds(): Promise<string[]>;
  setFavorite(breedId: string, favorite: boolean): Promise<void>;
  addRecentlyViewed(breedId: string): Promise<void>;
  loadRecentlyViewed(limit: number): Promise<string[]>;
  upsertImageCache(record: CachedImageRecord): Promise<void>;
  getCachedImage(imageUrl: string): Promise<CachedImageRecord | null>;
  touchCachedImage(imageUrl: string, timestamp: number): Promise<void>;
  listCachedImagesOldestFirst(): Promise<CachedImageRecord[]>;
  deleteCachedImageRecords(urls: string[]): Promise<void>;
  getTotalCachedImageBytes(): Promise<number>;
  clearImageCacheRecords(): Promise<void>;
  estimateDatabaseSizeBytes(): Promise<number>;
  clearAllData(): Promise<void>;
}

export interface BreedRepository {
  init(): Promise<void>;
  isFts5Available(): boolean;
  getActiveSnapshotId(): Promise<string | null>;
  stageSnapshot(input: {
    snapshot: DatasetSnapshot;
    breeds: Breed[];
    groups: BreedGroup[];
  }): Promise<void>;
  activateSnapshot(snapshotId: string): Promise<void>;
  cleanupOldSnapshots(keepSnapshotId: string): Promise<void>;
  upsertBreedDetail(snapshotId: string, breed: Breed): Promise<void>;
  getActiveBreeds(): Promise<Breed[]>;
  getBreedById(id: string): Promise<Breed | null>;
  getBreedCards(): Promise<BreedCardModel[]>;
  refreshCardLocalPaths(): Promise<void>;
  getGroups(): Promise<BreedGroup[]>;
  getGroupSummaries(): Promise<BreedGroupSummary[]>;
  searchBreeds(query: string): Promise<BreedCardModel[]>;
  filterBreeds(query: string, filters: BreedFilters, sort: SortOption): Promise<BreedCardModel[]>;
  countFilteredBreeds(query: string, filters: BreedFilters): Promise<number>;
  getSyncMetadata(): Promise<SyncMetadataInfo>;
  setSyncMetadata(update: Partial<SyncMetadataInfo>): Promise<void>;
  findStaleRuns(): Promise<SyncRunRow[]>;
  markRunStatus(
    runId: string,
    status: SyncRunRow['status'],
    errorMessage?: string | null,
  ): Promise<void>;
  createRun(run: SyncRunRow): Promise<void>;
  updateRunProgress(
    runId: string,
    update: Partial<
      Pick<
        SyncRunRow,
        | 'receivedBreeds'
        | 'completedPages'
        | 'expectedPages'
        | 'expectedBreeds'
        | 'completeDetails'
        | 'status'
        | 'completedAt'
        | 'errorMessage'
      >
    >,
  ): Promise<void>;
  isFavorite(breedId: string): Promise<boolean>;
  getFavoriteIds(): Promise<string[]>;
  getFavoriteCards(): Promise<BreedCardModel[]>;
  addFavorite(breedId: string): Promise<void>;
  removeFavorite(breedId: string): Promise<void>;
  addRecentlyViewed(breedId: string): Promise<void>;
  getRecentlyViewed(limit: number): Promise<BreedCardModel[]>;
  upsertImageCache(record: CachedImageRecord): Promise<void>;
  getCachedImage(imageUrl: string): Promise<CachedImageRecord | null>;
  touchCachedImage(imageUrl: string, timestamp: number): Promise<void>;
  listCachedImagesOldestFirst(): Promise<CachedImageRecord[]>;
  deleteCachedImageRecords(urls: string[]): Promise<void>;
  getTotalCachedImageBytes(): Promise<number>;
  clearImageCacheRecords(): Promise<void>;
  estimateDatabaseSizeBytes(): Promise<number>;
  clearAllData(): Promise<void>;
}
