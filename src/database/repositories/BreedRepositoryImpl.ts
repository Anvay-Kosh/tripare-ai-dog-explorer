import type {
  Breed,
  BreedCardModel,
  BreedFilters,
  BreedGroup,
  SizeBucket,
  SortOption,
  SyncMetadataInfo,
} from '@/domain/entities/types';
import type { PersistenceAdapter, StoredBreedRow } from '../database';
import { evaluateFilters, matchesSearch, sortCards } from './persistenceCommon';
import { classifySize, type SyncRunRow } from './BreedRepository';

function rowToBreed(row: StoredBreedRow): Breed {
  return {
    id: row.breedId,
    name: row.name,
    description: row.description,
    hypoallergenic: row.hypoallergenic,
    otherNames: row.otherNames,
    recognizedBy: row.recognizedBy,
    groupId: row.groupId,
    measurements: row.measurements,
    origin: row.origin,
    coat: row.coat,
    traits: row.traits,
    images: row.images,
    sources: row.sources,
  };
}

function rowToCard(row: StoredBreedRow): BreedCardModel {
  const firstImage = row.images.find((img) => img.thumb) ?? row.images[0];
  return {
    id: row.breedId,
    name: row.name,
    groupId: row.groupId,
    thumbUrl: firstImage ? firstImage.thumb ?? firstImage.url : null,
    sizeLabel: classifySize(
      row.measurements.maleWeightMin,
      row.measurements.maleWeightMax,
      row.measurements.femaleWeightMin,
      row.measurements.femaleWeightMax,
    ),
    minLife: row.measurements.lifeMin,
    maxLife: row.measurements.lifeMax ?? row.measurements.lifeMin,
  };
}

export interface SyncMetadataUpdate {
  lastSuccessfulSyncAt?: number;
  lastAttemptAt?: number;
  lastSyncStatus?: SyncMetadataInfo['lastSyncStatus'];
  lastError?: string | null;
  totalBreeds?: number;
  totalGroups?: number;
}

export class BreedRepositoryImpl {
  private adapter: PersistenceAdapter;
  private cache: StoredBreedRow[] | null = null;
  private byId = new Map<string, StoredBreedRow>();
  private groupsCache: BreedGroup[] | null = null;

  constructor(adapter: PersistenceAdapter) {
    this.adapter = adapter;
  }

  async init(): Promise<void> {
    await this.adapter.init();
    await this.loadBreedsIntoCache();
  }

  private async loadBreedsIntoCache(): Promise<void> {
    const loaded = await this.adapter.loadAllBreeds('active');
    this.cache = loaded;
    this.byId = new Map(loaded.map((b) => [b.breedId, b]));
  }

  private async rows(): Promise<StoredBreedRow[]> {
    if (!this.cache) {
      await this.loadBreedsIntoCache();
    }
    return this.cache ?? [];
  }

  async replaceSnapshot(
    _snapshotId: string,
    breeds: StoredBreedRow[],
    groups: BreedGroup[],
  ): Promise<void> {
    await this.adapter.stageSnapshot('active', breeds, groups);
    await this.loadBreedsIntoCache();
  }

  async activateSnapshot(): Promise<void> {}

  async getActiveSnapshotId(): Promise<string | null> {
    return this.adapter.loadActiveSnapshot();
  }

  async cleanupOldSnapshots(): Promise<void> {}

  async getActiveBreeds(): Promise<Breed[]> {
    return (await this.rows()).map(rowToBreed);
  }

  async getBreedById(id: string): Promise<Breed | null> {
    await this.rows();
    const row = this.byId.get(id);
    return row ? rowToBreed(row) : null;
  }

  async getBreedCards(): Promise<BreedCardModel[]> {
    return (await this.rows()).map(rowToCard);
  }

  async getGroups(): Promise<BreedGroup[]> {
    if (!this.groupsCache) {
      const groups = await this.adapter.loadGroups('active');
      this.groupsCache = groups;
      return groups;
    }
    return this.groupsCache;
  }

  async searchBreeds(query: string): Promise<BreedCardModel[]> {
    const all = await this.rows();
    return all.filter((row) => matchesSearch(row, query)).map(rowToCard);
  }

  sizeOf = (row: StoredBreedRow): SizeBucket | 'unknown' =>
    classifySize(
      row.measurements.maleWeightMin,
      row.measurements.maleWeightMax,
      row.measurements.femaleWeightMin,
      row.measurements.femaleWeightMax,
    );

  async filterBreeds(filters: BreedFilters, sort: SortOption): Promise<BreedCardModel[]> {
    const all = await this.rows();
    return sortCards(
      all.filter((row) => evaluateFilters(row, filters, this.sizeOf)).map(rowToCard),
      sort,
    );
  }

  async countFilteredBreeds(filters: BreedFilters): Promise<number> {
    const all = await this.rows();
    return all.filter((row) => evaluateFilters(row, filters, this.sizeOf)).length;
  }

  async getSyncMetadata(): Promise<SyncMetadataInfo> {
    return this.adapter.loadSyncMetadata();
  }

  async setSyncMetadata(update: SyncMetadataUpdate): Promise<void> {
    await this.adapter.saveSyncMetadata(update);
  }

  async findStaleRun(): Promise<SyncRunRow | null> {
    return this.adapter.findStaleRun();
  }

  async markRunStatus(runId: string, status: SyncRunRow['status']): Promise<void> {
    await this.adapter.updateRunProgress(runId, { status, completedAt: Date.now() });
  }

  async createRun(run: SyncRunRow): Promise<void> {
    await this.adapter.createRun(run);
  }

  async updateRunProgress(runId: string, update: { receivedBreeds?: number; completedPages?: number; status?: SyncRunRow['status']; completedAt?: number }): Promise<void> {
    await this.adapter.updateRunProgress(runId, update);
  }

  async isFavorite(breedId: string): Promise<boolean> {
    const favorites = await this.adapter.getFavoriteIds();
    return favorites.includes(breedId);
  }

  async getFavoriteIds(): Promise<string[]> {
    return this.adapter.getFavoriteIds();
  }

  async getFavoriteCards(): Promise<BreedCardModel[]> {
    const favoriteIds = await this.adapter.getFavoriteIds();
    await this.rows();
    return favoriteIds
      .map((id) => this.byId.get(id))
      .filter((row): row is StoredBreedRow => row !== undefined)
      .map(rowToCard);
  }

  async addFavorite(breedId: string): Promise<void> {
    await this.adapter.setFavorite(breedId, true);
  }

  async removeFavorite(breedId: string): Promise<void> {
    await this.adapter.setFavorite(breedId, false);
  }

  async addRecentlyViewed(breedId: string): Promise<void> {
    await this.adapter.addRecentlyViewed(breedId);
  }

  async getRecentlyViewed(limit: number): Promise<BreedCardModel[]> {
    const ids = await this.adapter.loadRecentlyViewed(limit);
    await this.rows();
    return ids
      .map((id) => this.byId.get(id))
      .filter((row): row is StoredBreedRow => row !== undefined)
      .map(rowToCard);
  }

  async estimateSizeBytes(): Promise<number> {
    return this.adapter.estimateSizeBytes();
  }

  async clearAllData(): Promise<void> {
    await this.adapter.clearAllData();
    this.cache = [];
    this.byId.clear();
    this.groupsCache = [];
  }
}
