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
import {
  classifySize,
  deriveCombinedWeightMidpoint,
  evaluateBreedFilters,
  sortBreedCards,
} from '@/domain/services/breedClassification';
import type { BreedRepository, PersistenceAdapter, SyncRunRow } from './BreedRepository';

function breedToCard(breed: Breed, localThumbPath: string | null = null): BreedCardModel {
  const firstImg = breed.images.find((i) => i.thumb) ?? breed.images[0];
  return {
    id: breed.id,
    name: breed.name,
    groupId: breed.groupId,
    thumbUrl: firstImg ? (firstImg.thumb ?? firstImg.url) : null,
    localThumbPath,
    sizeLabel: classifySize(breed.measurements),
    weightMidpointKg: deriveCombinedWeightMidpoint(breed.measurements),
    minLife: breed.measurements.lifeMin,
    maxLife: breed.measurements.lifeMax ?? breed.measurements.lifeMin,
    hypoallergenic: breed.hypoallergenic,
    coatLength: breed.coat.length,
    coatType: breed.coat.type,
  };
}

export class BreedRepositoryImpl implements BreedRepository {
  private adapter: PersistenceAdapter;
  private activeSnapshotId: string | null = null;
  private cachedBreeds: Breed[] | null = null;
  private cachedBreedsById = new Map<string, Breed>();
  private cachedCards: BreedCardModel[] | null = null;
  private cachedGroups: BreedGroup[] | null = null;
  private cachedGroupSummaries: BreedGroupSummary[] | null = null;

  constructor(adapter: PersistenceAdapter) {
    this.adapter = adapter;
  }

  async init(): Promise<void> {
    await this.adapter.init();
    this.activeSnapshotId = await this.adapter.loadActiveSnapshotId();
    if (this.activeSnapshotId) {
      await this.warmCache(this.activeSnapshotId);
    }
  }

  private invalidateMemoryCache(): void {
    this.cachedBreeds = null;
    this.cachedBreedsById.clear();
    this.cachedCards = null;
    this.cachedGroups = null;
    this.cachedGroupSummaries = null;
  }

  private async warmCache(snapshotId: string): Promise<void> {
    const [breeds, cards, groups] = await Promise.all([
      this.adapter.loadBreeds(snapshotId),
      this.adapter.loadBreedCards(snapshotId),
      this.adapter.loadGroups(snapshotId),
    ]);
    this.cachedBreeds = breeds;
    this.cachedBreedsById = new Map(breeds.map((b) => [b.id, b]));
    this.cachedCards = cards;
    this.cachedGroups = groups;
    this.cachedGroupSummaries = null;
  }

  isFts5Available(): boolean {
    return this.adapter.isFts5Available();
  }

  async getActiveSnapshotId(): Promise<string | null> {
    if (this.activeSnapshotId === null) {
      this.activeSnapshotId = await this.adapter.loadActiveSnapshotId();
    }
    return this.activeSnapshotId;
  }

  async stageSnapshot(input: {
    snapshot: DatasetSnapshot;
    breeds: Breed[];
    groups: BreedGroup[];
  }): Promise<void> {
    await this.adapter.stageSnapshot(input);
  }

  async activateSnapshot(snapshotId: string): Promise<void> {
    await this.adapter.activateSnapshot(snapshotId);
    this.activeSnapshotId = snapshotId;
    this.invalidateMemoryCache();
    await this.warmCache(snapshotId);
  }

  async cleanupOldSnapshots(keepSnapshotId: string): Promise<void> {
    await this.adapter.cleanupSnapshots(keepSnapshotId);
  }

  async upsertBreedDetail(snapshotId: string, breed: Breed): Promise<void> {
    await this.adapter.upsertBreedDetail(snapshotId, breed);
    if (snapshotId === this.activeSnapshotId) {
      this.invalidateMemoryCache();
      await this.warmCache(snapshotId);
    }
  }

  async getActiveBreeds(): Promise<Breed[]> {
    const sid = await this.getActiveSnapshotId();
    if (!sid) return [];
    if (!this.cachedBreeds) {
      await this.warmCache(sid);
    }
    return this.cachedBreeds ?? [];
  }

  async getBreedById(id: string): Promise<Breed | null> {
    const sid = await this.getActiveSnapshotId();
    if (!sid) return null;
    if (this.cachedBreedsById.has(id)) {
      return this.cachedBreedsById.get(id) ?? null;
    }
    return this.adapter.loadBreedById(sid, id);
  }

  async getBreedCards(): Promise<BreedCardModel[]> {
    const sid = await this.getActiveSnapshotId();
    if (!sid) return [];
    if (!this.cachedCards) {
      this.cachedCards = await this.adapter.loadBreedCards(sid);
    }
    return this.cachedCards;
  }

  async refreshCardLocalPaths(): Promise<void> {
    const sid = await this.getActiveSnapshotId();
    if (!sid) return;
    this.cachedCards = await this.adapter.loadBreedCards(sid);
    this.cachedGroupSummaries = null;
  }

  async getGroups(): Promise<BreedGroup[]> {
    const sid = await this.getActiveSnapshotId();
    if (!sid) return [];
    if (!this.cachedGroups) {
      this.cachedGroups = await this.adapter.loadGroups(sid);
    }
    return this.cachedGroups;
  }

  async getGroupSummaries(): Promise<BreedGroupSummary[]> {
    const sid = await this.getActiveSnapshotId();
    if (!sid) return [];
    if (!this.cachedGroupSummaries) {
      this.cachedGroupSummaries = await this.adapter.loadGroupSummaries(sid);
    }
    return this.cachedGroupSummaries;
  }

  async searchBreeds(query: string): Promise<BreedCardModel[]> {
    const sid = await this.getActiveSnapshotId();
    if (!sid) return [];
    const cards = await this.getBreedCards();
    if (query.trim().length === 0) return cards;
    const matchedIds = new Set(await this.adapter.searchBreedIds(sid, query));
    return cards.filter((c) => matchedIds.has(c.id));
  }

  async filterBreeds(
    query: string,
    filters: BreedFilters,
    sort: SortOption,
  ): Promise<BreedCardModel[]> {
    const sid = await this.getActiveSnapshotId();
    if (!sid) return [];

    const [breeds, cards] = await Promise.all([this.getActiveBreeds(), this.getBreedCards()]);
    const cardMap = new Map(cards.map((c) => [c.id, c]));

    let allowedIds: Set<string> | null = null;
    if (query.trim().length > 0) {
      const searched = await this.adapter.searchBreedIds(sid, query);
      allowedIds = new Set(searched);
    }

    const filteredCards: BreedCardModel[] = [];
    for (const breed of breeds) {
      if (allowedIds && !allowedIds.has(breed.id)) continue;
      if (!evaluateBreedFilters(breed, filters)) continue;
      filteredCards.push(cardMap.get(breed.id) ?? breedToCard(breed));
    }

    return sortBreedCards(filteredCards, sort);
  }

  async countFilteredBreeds(query: string, filters: BreedFilters): Promise<number> {
    const results = await this.filterBreeds(query, filters, 'name');
    return results.length;
  }

  async getSyncMetadata(): Promise<SyncMetadataInfo> {
    return this.adapter.loadSyncMetadata();
  }

  async setSyncMetadata(update: Partial<SyncMetadataInfo>): Promise<void> {
    await this.adapter.saveSyncMetadata(update);
  }

  async findStaleRuns(): Promise<SyncRunRow[]> {
    return this.adapter.findStaleRuns();
  }

  async markRunStatus(
    runId: string,
    status: SyncRunRow['status'],
    errorMessage?: string | null,
  ): Promise<void> {
    await this.adapter.updateRunProgress(runId, {
      status,
      completedAt: Date.now(),
      errorMessage: errorMessage ?? null,
    });
  }

  async createRun(run: SyncRunRow): Promise<void> {
    await this.adapter.createRun(run);
  }

  async updateRunProgress(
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
  ): Promise<void> {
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
    const [favoriteIds, cards] = await Promise.all([
      this.adapter.getFavoriteIds(),
      this.getBreedCards(),
    ]);
    const cardById = new Map(cards.map((c) => [c.id, c]));
    return favoriteIds
      .map((id) => cardById.get(id))
      .filter((c): c is BreedCardModel => c !== undefined);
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
    const [ids, cards] = await Promise.all([
      this.adapter.loadRecentlyViewed(limit),
      this.getBreedCards(),
    ]);
    const cardById = new Map(cards.map((c) => [c.id, c]));
    return ids.map((id) => cardById.get(id)).filter((c): c is BreedCardModel => c !== undefined);
  }

  async upsertImageCache(record: CachedImageRecord): Promise<void> {
    await this.adapter.upsertImageCache(record);
  }

  async getCachedImage(imageUrl: string): Promise<CachedImageRecord | null> {
    return this.adapter.getCachedImage(imageUrl);
  }

  async touchCachedImage(imageUrl: string, timestamp: number): Promise<void> {
    await this.adapter.touchCachedImage(imageUrl, timestamp);
  }

  async listCachedImagesOldestFirst(): Promise<CachedImageRecord[]> {
    return this.adapter.listCachedImagesOldestFirst();
  }

  async deleteCachedImageRecords(urls: string[]): Promise<void> {
    await this.adapter.deleteCachedImageRecords(urls);
  }

  async getTotalCachedImageBytes(): Promise<number> {
    return this.adapter.getTotalCachedImageBytes();
  }

  async clearImageCacheRecords(): Promise<void> {
    await this.adapter.clearImageCacheRecords();
    await this.refreshCardLocalPaths();
  }

  async estimateDatabaseSizeBytes(): Promise<number> {
    return this.adapter.estimateDatabaseSizeBytes();
  }

  async clearAllData(): Promise<void> {
    await this.adapter.clearAllData();
    this.activeSnapshotId = null;
    this.invalidateMemoryCache();
  }
}
