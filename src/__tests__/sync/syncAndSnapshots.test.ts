import { BreedRepositoryImpl } from '@/database/repositories/BreedRepositoryImpl';
import type { PersistenceAdapter, SyncRunRow } from '@/database/repositories/BreedRepository';
import type {
  Breed,
  BreedCardModel,
  BreedGroup,
  BreedGroupSummary,
  CachedImageRecord,
  DatasetSnapshot,
  SyncMetadataInfo,
} from '@/domain/entities/types';
import {
  classifySize,
  deriveCombinedWeightMidpoint,
  matchesSearchFallback,
} from '@/domain/services/breedClassification';
import { SyncRecovery } from '@/services/sync/SyncRecovery';
import { enrichIncompleteBreeds } from '@/services/sync/DetailEnrichmentPool';
import { validateSynchronizedDataset } from '@/services/sync/SyncValidator';
import { SyncService } from '@/services/sync/SyncService';

class InMemoryAdapter implements PersistenceAdapter {
  activeSnapshotId: string | null = null;
  snapshots = new Map<
    string,
    { snapshot: DatasetSnapshot; breeds: Breed[]; groups: BreedGroup[] }
  >();
  favorites: string[] = [];
  recent: string[] = [];
  runs = new Map<string, SyncRunRow>();
  imageCache = new Map<string, CachedImageRecord>();
  meta: SyncMetadataInfo = {
    lastSuccessfulSyncAt: null,
    lastAttemptAt: null,
    lastSyncStatus: null,
    lastError: null,
    activeSnapshotId: null,
    totalBreeds: 0,
    totalGroups: 0,
    schemaVersion: 2,
  };

  async init() {}
  isFts5Available() {
    return false;
  }
  async loadActiveSnapshotId() {
    return this.activeSnapshotId;
  }
  async loadBreeds(snapshotId: string) {
    return this.snapshots.get(snapshotId)?.breeds ?? [];
  }
  async loadBreedById(snapshotId: string, breedId: string) {
    return (await this.loadBreeds(snapshotId)).find((b) => b.id === breedId) ?? null;
  }
  async loadBreedCards(snapshotId: string): Promise<BreedCardModel[]> {
    return (await this.loadBreeds(snapshotId)).map((b) => ({
      id: b.id,
      name: b.name,
      groupId: b.groupId,
      thumbUrl: b.images[0]?.thumb ?? null,
      localThumbPath: null,
      sizeLabel: classifySize(b.measurements),
      weightMidpointKg: deriveCombinedWeightMidpoint(b.measurements),
      minLife: b.measurements.lifeMin,
      maxLife: b.measurements.lifeMax,
      hypoallergenic: b.hypoallergenic,
      coatLength: b.coat.length,
      coatType: b.coat.type,
    }));
  }
  async loadGroups(snapshotId: string) {
    return this.snapshots.get(snapshotId)?.groups ?? [];
  }
  async loadGroupSummaries(snapshotId: string): Promise<BreedGroupSummary[]> {
    const groups = await this.loadGroups(snapshotId);
    const breeds = await this.loadBreeds(snapshotId);
    return groups.map((g) => ({
      ...g,
      breedCount: breeds.filter((b) => b.groupId === g.id).length,
      coverImageUrl: null,
    }));
  }
  async searchBreedIds(snapshotId: string, query: string) {
    return (await this.loadBreeds(snapshotId))
      .filter((b) => matchesSearchFallback(b, query))
      .map((b) => b.id);
  }
  async stageSnapshot(input: { snapshot: DatasetSnapshot; breeds: Breed[]; groups: BreedGroup[] }) {
    this.snapshots.set(input.snapshot.snapshotId, input);
  }
  async activateSnapshot(snapshotId: string) {
    this.activeSnapshotId = snapshotId;
  }
  async markSnapshotStatus(
    snapshotId: string,
    status: DatasetSnapshot['status'],
    validationStatus: DatasetSnapshot['validationStatus'],
  ) {
    const entry = this.snapshots.get(snapshotId);
    if (entry) entry.snapshot = { ...entry.snapshot, status, validationStatus };
  }
  async cleanupSnapshots(keepSnapshotId: string) {
    for (const id of Array.from(this.snapshots.keys())) {
      if (id !== keepSnapshotId) this.snapshots.delete(id);
    }
  }
  async upsertBreedDetail(snapshotId: string, breed: Breed) {
    const entry = this.snapshots.get(snapshotId);
    if (entry) {
      entry.breeds = [...entry.breeds.filter((b) => b.id !== breed.id), breed];
    }
  }
  async loadSyncMetadata() {
    return this.meta;
  }
  async saveSyncMetadata(update: Partial<SyncMetadataInfo>) {
    this.meta = { ...this.meta, ...update };
  }
  async createRun(run: SyncRunRow) {
    this.runs.set(run.runId, run);
  }
  async updateRunProgress(runId: string, update: Partial<SyncRunRow>) {
    const existing = this.runs.get(runId);
    if (existing) this.runs.set(runId, { ...existing, ...update });
  }
  async findStaleRuns() {
    return Array.from(this.runs.values()).filter((r) => r.status === 'in_progress');
  }
  async getFavoriteIds() {
    return this.favorites;
  }
  async setFavorite(breedId: string, favorite: boolean) {
    this.favorites = favorite
      ? [breedId, ...this.favorites.filter((id) => id !== breedId)]
      : this.favorites.filter((id) => id !== breedId);
  }
  async addRecentlyViewed(breedId: string) {
    this.recent = [breedId, ...this.recent.filter((id) => id !== breedId)].slice(0, 10);
  }
  async loadRecentlyViewed(limit: number) {
    return this.recent.slice(0, limit);
  }
  async upsertImageCache(record: CachedImageRecord) {
    this.imageCache.set(record.imageUrl, record);
  }
  async getCachedImage(imageUrl: string) {
    return this.imageCache.get(imageUrl) ?? null;
  }
  async touchCachedImage(imageUrl: string, timestamp: number) {
    const r = this.imageCache.get(imageUrl);
    if (r) r.lastAccessedAt = timestamp;
  }
  async listCachedImagesOldestFirst() {
    return Array.from(this.imageCache.values()).sort((a, b) => a.lastAccessedAt - b.lastAccessedAt);
  }
  async deleteCachedImageRecords(urls: string[]) {
    for (const u of urls) this.imageCache.delete(u);
  }
  async getTotalCachedImageBytes() {
    return Array.from(this.imageCache.values()).reduce((sum, r) => sum + r.fileSizeBytes, 0);
  }
  async clearImageCacheRecords() {
    this.imageCache.clear();
  }
  async estimateDatabaseSizeBytes() {
    return 1024;
  }
  async clearAllData() {
    this.activeSnapshotId = null;
    this.snapshots.clear();
    this.favorites = [];
  }
}

function makeBreed(id: string, name: string, detailComplete = true): Breed {
  return {
    id,
    name,
    description: detailComplete ? `${name} description` : null,
    hypoallergenic: false,
    otherNames: [],
    recognizedBy: ['AKC'],
    groupId: 'g1',
    detailComplete,
    measurements: {
      lifeMin: 10,
      lifeMax: 13,
      maleWeightMin: 20,
      maleWeightMax: 25,
      femaleWeightMin: 18,
      femaleWeightMax: 22,
      maleHeightMin: 50,
      maleHeightMax: 55,
      femaleHeightMin: 48,
      femaleHeightMax: 52,
    },
    origin: { country: 'Germany', region: null, era: null },
    coat: { type: 'smooth', length: 'short', colors: ['black'] },
    traits: {
      energy: 4,
      barking: 2,
      drooling: 1,
      grooming: 2,
      shedding: 2,
      trainability: 4,
      goodWithDogs: 4,
      exerciseMinutes: 60,
      apartmentFriendly: 3,
      goodWithChildren: 4,
      goodWithStrangers: 3,
      temperament: ['loyal'],
    },
    images: [],
    sources: [],
  };
}

describe('Snapshot Isolation, Favorites Preservation & Sync Recovery', () => {
  it('preserves active snapshot and favorites when staging a new snapshot fails or succeeds', async () => {
    const adapter = new InMemoryAdapter();
    const repo = new BreedRepositoryImpl(adapter);
    await repo.init();

    const snap1: DatasetSnapshot = {
      snapshotId: 'snap-1',
      createdAt: 100,
      completedAt: 200,
      totalExpectedRecords: 1,
      totalReceivedRecords: 1,
      totalCompleteDetails: 1,
      totalGroups: 1,
      status: 'ready',
      validationStatus: 'valid',
    };

    await repo.stageSnapshot({
      snapshot: snap1,
      breeds: [makeBreed('b1', 'Boxer')],
      groups: [{ id: 'g1', name: 'Working Group' }],
    });
    await repo.activateSnapshot('snap-1');
    await repo.addFavorite('b1');

    // Stage snap-2 without activating yet
    const snap2: DatasetSnapshot = { ...snap1, snapshotId: 'snap-2', status: 'staging' };
    await repo.stageSnapshot({
      snapshot: snap2,
      breeds: [makeBreed('b1', 'Boxer'), makeBreed('b2', 'Beagle')],
      groups: [{ id: 'g1', name: 'Working Group' }],
    });

    // Active reads must still resolve against snap-1 until activation
    expect((await repo.getBreedCards()).map((b) => b.id)).toEqual(['b1']);

    await repo.activateSnapshot('snap-2');
    await repo.cleanupOldSnapshots('snap-2');

    expect((await repo.getBreedCards()).map((b) => b.id)).toEqual(['b1', 'b2']);
    expect(await repo.getFavoriteIds()).toEqual(['b1']);
    expect(adapter.snapshots.has('snap-1')).toBe(false);
  });

  it('recovers interrupted runs and cleans abandoned staging snapshots', async () => {
    const adapter = new InMemoryAdapter();
    const repo = new BreedRepositoryImpl(adapter);
    await repo.init();

    adapter.activeSnapshotId = 'snap-1';
    adapter.snapshots.set('snap-1', {
      snapshot: {
        snapshotId: 'snap-1',
        createdAt: 1,
        completedAt: 2,
        totalExpectedRecords: 1,
        totalReceivedRecords: 1,
        totalCompleteDetails: 1,
        totalGroups: 1,
        status: 'ready',
        validationStatus: 'valid',
      },
      breeds: [makeBreed('b1', 'Boxer')],
      groups: [{ id: 'g1', name: 'Working Group' }],
    });
    adapter.snapshots.set('snap-abandoned', {
      snapshot: {
        snapshotId: 'snap-abandoned',
        createdAt: 3,
        completedAt: null,
        totalExpectedRecords: 283,
        totalReceivedRecords: 12,
        totalCompleteDetails: 12,
        totalGroups: 9,
        status: 'staging',
        validationStatus: 'pending',
      },
      breeds: [],
      groups: [],
    });
    await repo.createRun({
      runId: 'run-stale',
      snapshotId: 'snap-abandoned',
      startedAt: 3,
      completedAt: null,
      status: 'in_progress',
      expectedPages: 6,
      completedPages: 1,
      expectedBreeds: 283,
      receivedBreeds: 48,
      completeDetails: 48,
      errorMessage: null,
    });

    const recovery = new SyncRecovery(repo);
    const recoveredCount = await recovery.recoverInterruptedRuns();

    expect(recoveredCount).toBe(1);
    expect(adapter.runs.get('run-stale')?.status).toBe('abandoned');
    expect(adapter.snapshots.has('snap-abandoned')).toBe(false);
    expect(adapter.snapshots.has('snap-1')).toBe(true);
  });

  it('validates dataset completeness and enriches only incomplete breeds', async () => {
    const validation = validateSynchronizedDataset({
      breeds: [makeBreed('b1', 'Boxer', true), makeBreed('b2', 'Beagle', false)],
      groups: [{ id: 'g1', name: 'Working Group' }],
      expectedRecords: 2,
    });
    expect(validation.valid).toBe(true);
    expect(validation.validationStatus).toBe('partial');

    const originalFetch = global.fetch;
    const fetchMock = jest.fn(async () => ({
      ok: true,
      status: 200,
      headers: new Headers(),
      text: async () =>
        JSON.stringify({
          data: {
            id: 'b2',
            type: 'breed',
            attributes: {
              name: 'Beagle',
              description: 'Scent hound enriched.',
              life: {},
              male_weight: {},
              female_weight: {},
              male_height: {},
              female_height: {},
            },
          },
        }),
    }));
    global.fetch = fetchMock as unknown as typeof fetch;

    const enriched = await enrichIncompleteBreeds([
      makeBreed('b1', 'Boxer', true),
      makeBreed('b2', 'Beagle', false),
    ]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(enriched.enrichedCount).toBe(1);
    expect(enriched.breeds.find((b) => b.id === 'b2')?.detailComplete).toBe(true);
    global.fetch = originalFetch;
  });

  it('runs full SyncService lifecycle and preserves previous snapshot on failed manual refresh', async () => {
    const adapter = new InMemoryAdapter();
    const repo = new BreedRepositoryImpl(adapter);
    await repo.init();

    const originalFetch = global.fetch;
    global.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/groups')) {
        return {
          ok: true,
          status: 200,
          headers: new Headers(),
          text: async () =>
            JSON.stringify({
              data: [{ id: 'g1', type: 'group', attributes: { name: 'Working Group' } }],
            }),
        };
      }
      return {
        ok: true,
        status: 200,
        headers: new Headers(),
        text: async () =>
          JSON.stringify({
            data: [
              {
                id: 'b1',
                type: 'breed',
                attributes: {
                  name: 'Boxer',
                  description: 'Playful and loyal guardian.',
                  life: { min: 10, max: 12 },
                  male_weight: { min: 25, max: 32 },
                  female_weight: { min: 22, max: 28 },
                  male_height: { min: 57, max: 63 },
                  female_height: { min: 53, max: 59 },
                  hypoallergenic: false,
                  origin: { country: 'Germany', region: null, era: '19th century' },
                  coat: { type: 'smooth', length: 'short', colors: ['fawn', 'brindle'] },
                  traits: {
                    energy: 4,
                    barking: 3,
                    drooling: 4,
                    grooming: 1,
                    shedding: 2,
                    temperament: ['playful', 'loyal'],
                    trainability: 4,
                    good_with_dogs: 3,
                    exercise_minutes: 60,
                    apartment_friendly: 3,
                    good_with_children: 5,
                    good_with_strangers: 3,
                  },
                  other_names: ['Deutscher Boxer'],
                  recognized_by: ['AKC'],
                  sources: [],
                  images: [],
                },
                relationships: { group: { data: { id: 'g1', type: 'group' } } },
              },
            ],
            meta: { pagination: { current: 1, records: 1 } },
          }),
      };
    }) as unknown as typeof fetch;

    const syncService = new SyncService(repo);
    await syncService.runSync({ reason: 'initial' });
    await repo.addFavorite('b1');

    expect((await repo.getBreedCards()).map((b) => b.name)).toEqual(['Boxer']);
    expect((await repo.getGroupSummaries())[0]?.breedCount).toBe(1);
    expect(
      (
        await repo.filterBreeds(
          'Deutscher',
          {
            groupIds: ['g1'],
            sizes: ['large'],
            coats: ['short'],
            hypoallergenic: 'no',
            traitThresholds: {
              goodWithChildren: 4,
              goodWithDogs: null,
              goodWithStrangers: null,
              apartmentFriendly: null,
              energy: null,
              maxShedding: null,
            },
          },
          'name',
        )
      ).map((c) => c.id),
    ).toEqual(['b1']);

    // Simulate failed refresh (network down -> retries 3x with backoff and preserves previous snapshot)
    const failFetch = jest.fn(async () => {
      throw new Error('Network unavailable');
    });
    global.fetch = failFetch as unknown as typeof fetch;

    await expect(syncService.runSync({ manual: true, reason: 'manual' })).rejects.toThrow();
    expect(failFetch).toHaveBeenCalledTimes(4);
    // Last-known-good snapshot and favorites must stay intact
    expect((await repo.getBreedCards()).map((b) => b.id)).toEqual(['b1']);
    expect(await repo.getFavoriteIds()).toEqual(['b1']);

    global.fetch = originalFetch;
  }, 15000);
});
