import { CURRENT_SCHEMA_VERSION } from '@/database/schema/tables';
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
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PersistenceAdapter, SyncRunRow } from './BreedRepository';

const KEYS = {
  activeSnapshot: 'tripare.v2.active_snapshot',
  snapshots: 'tripare.v2.snapshots',
  syncMeta: 'tripare.v2.sync_meta',
  syncRuns: 'tripare.v2.sync_runs',
  favorites: 'tripare.v2.favorites',
  recent: 'tripare.v2.recently_viewed',
  imageCache: 'tripare.v2.image_cache',
};

interface StoredSnapshotBundle {
  snapshot: DatasetSnapshot;
  breeds: Breed[];
  groups: BreedGroup[];
}

function safeJsonParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export class WebStorageAdapter implements PersistenceAdapter {
  private activeSnapshotId: string | null = null;
  private snapshots = new Map<string, StoredSnapshotBundle>();
  private favorites: string[] = [];
  private recent: string[] = [];
  private imageCache = new Map<string, CachedImageRecord>();

  async init(): Promise<void> {
    this.activeSnapshotId = safeJsonParse<string>(await AsyncStorage.getItem(KEYS.activeSnapshot));
    const snapList =
      safeJsonParse<StoredSnapshotBundle[]>(await AsyncStorage.getItem(KEYS.snapshots)) ?? [];
    this.snapshots = new Map(snapList.map((s) => [s.snapshot.snapshotId, s]));
    this.favorites = safeJsonParse<string[]>(await AsyncStorage.getItem(KEYS.favorites)) ?? [];
    this.recent = safeJsonParse<string[]>(await AsyncStorage.getItem(KEYS.recent)) ?? [];
    const cached =
      safeJsonParse<CachedImageRecord[]>(await AsyncStorage.getItem(KEYS.imageCache)) ?? [];
    this.imageCache = new Map(cached.map((c) => [c.imageUrl, c]));
  }

  isFts5Available(): boolean {
    return false;
  }

  async loadActiveSnapshotId(): Promise<string | null> {
    return this.activeSnapshotId;
  }

  async loadBreeds(snapshotId: string): Promise<Breed[]> {
    const bundle = this.snapshots.get(snapshotId);
    return bundle ? [...bundle.breeds].sort((a, b) => a.name.localeCompare(b.name)) : [];
  }

  async loadBreedById(snapshotId: string, breedId: string): Promise<Breed | null> {
    const bundle = this.snapshots.get(snapshotId);
    return bundle?.breeds.find((b) => b.id === breedId) ?? null;
  }

  async loadBreedCards(snapshotId: string): Promise<BreedCardModel[]> {
    const breeds = await this.loadBreeds(snapshotId);
    return breeds.map((b) => {
      const firstImg = b.images[0];
      const thumbUrl = firstImg ? (firstImg.thumb ?? firstImg.url) : null;
      return {
        id: b.id,
        name: b.name,
        groupId: b.groupId,
        thumbUrl,
        localThumbPath: null,
        sizeLabel: classifySize(b.measurements),
        weightMidpointKg: deriveCombinedWeightMidpoint(b.measurements),
        minLife: b.measurements.lifeMin,
        maxLife: b.measurements.lifeMax ?? b.measurements.lifeMin,
        hypoallergenic: b.hypoallergenic,
        coatLength: b.coat.length,
        coatType: b.coat.type,
      };
    });
  }

  async loadGroups(snapshotId: string): Promise<BreedGroup[]> {
    const bundle = this.snapshots.get(snapshotId);
    return bundle ? [...bundle.groups].sort((a, b) => a.name.localeCompare(b.name)) : [];
  }

  async loadGroupSummaries(snapshotId: string): Promise<BreedGroupSummary[]> {
    const bundle = this.snapshots.get(snapshotId);
    if (!bundle) return [];
    return [...bundle.groups]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((g) => {
        const groupBreeds = bundle.breeds.filter((b) => b.groupId === g.id);
        const firstImg = groupBreeds.find((b) => b.images.length > 0)?.images[0];
        return {
          ...g,
          breedCount: groupBreeds.length,
          coverImageUrl: firstImg ? (firstImg.thumb ?? firstImg.medium ?? null) : null,
        };
      });
  }

  async searchBreedIds(snapshotId: string, query: string): Promise<string[]> {
    const breeds = await this.loadBreeds(snapshotId);
    return breeds.filter((b) => matchesSearchFallback(b, query)).map((b) => b.id);
  }

  async stageSnapshot(input: {
    snapshot: DatasetSnapshot;
    breeds: Breed[];
    groups: BreedGroup[];
  }): Promise<void> {
    this.snapshots.set(input.snapshot.snapshotId, input);
    await AsyncStorage.setItem(KEYS.snapshots, JSON.stringify(Array.from(this.snapshots.values())));
  }

  async activateSnapshot(snapshotId: string): Promise<void> {
    const bundle = this.snapshots.get(snapshotId);
    if (bundle) {
      bundle.snapshot = { ...bundle.snapshot, status: 'ready', completedAt: Date.now() };
      this.snapshots.set(snapshotId, bundle);
      await AsyncStorage.setItem(
        KEYS.snapshots,
        JSON.stringify(Array.from(this.snapshots.values())),
      );
    }
    this.activeSnapshotId = snapshotId;
    await AsyncStorage.setItem(KEYS.activeSnapshot, JSON.stringify(snapshotId));
  }

  async markSnapshotStatus(
    snapshotId: string,
    status: DatasetSnapshot['status'],
    validationStatus: DatasetSnapshot['validationStatus'],
  ): Promise<void> {
    const bundle = this.snapshots.get(snapshotId);
    if (!bundle) return;
    bundle.snapshot = {
      ...bundle.snapshot,
      status,
      validationStatus,
      completedAt: Date.now(),
    };
    await AsyncStorage.setItem(KEYS.snapshots, JSON.stringify(Array.from(this.snapshots.values())));
  }

  async cleanupSnapshots(keepSnapshotId: string): Promise<void> {
    for (const key of Array.from(this.snapshots.keys())) {
      if (key !== keepSnapshotId) this.snapshots.delete(key);
    }
    await AsyncStorage.setItem(KEYS.snapshots, JSON.stringify(Array.from(this.snapshots.values())));
  }

  async upsertBreedDetail(snapshotId: string, breed: Breed): Promise<void> {
    const bundle = this.snapshots.get(snapshotId);
    if (!bundle) return;
    const idx = bundle.breeds.findIndex((b) => b.id === breed.id);
    if (idx >= 0) bundle.breeds[idx] = breed;
    else bundle.breeds.push(breed);
    await AsyncStorage.setItem(KEYS.snapshots, JSON.stringify(Array.from(this.snapshots.values())));
  }

  async loadSyncMetadata(): Promise<SyncMetadataInfo> {
    const meta = safeJsonParse<Partial<SyncMetadataInfo>>(
      await AsyncStorage.getItem(KEYS.syncMeta),
    );
    const active = this.activeSnapshotId ? this.snapshots.get(this.activeSnapshotId) : undefined;
    return {
      lastSuccessfulSyncAt: meta?.lastSuccessfulSyncAt ?? null,
      lastAttemptAt: meta?.lastAttemptAt ?? null,
      lastSyncStatus: meta?.lastSyncStatus ?? null,
      lastError: meta?.lastError ?? null,
      activeSnapshotId: meta?.activeSnapshotId ?? this.activeSnapshotId,
      totalBreeds: meta?.totalBreeds ?? active?.breeds.length ?? 0,
      totalGroups: meta?.totalGroups ?? active?.groups.length ?? 0,
      schemaVersion: CURRENT_SCHEMA_VERSION,
    };
  }

  async saveSyncMetadata(update: Partial<SyncMetadataInfo>): Promise<void> {
    const current = await this.loadSyncMetadata();
    await AsyncStorage.setItem(KEYS.syncMeta, JSON.stringify({ ...current, ...update }));
  }

  async createRun(run: SyncRunRow): Promise<void> {
    const runs = safeJsonParse<SyncRunRow[]>(await AsyncStorage.getItem(KEYS.syncRuns)) ?? [];
    runs.unshift(run);
    await AsyncStorage.setItem(KEYS.syncRuns, JSON.stringify(runs.slice(0, 20)));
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
    const runs = safeJsonParse<SyncRunRow[]>(await AsyncStorage.getItem(KEYS.syncRuns)) ?? [];
    const idx = runs.findIndex((r) => r.runId === runId);
    if (idx >= 0 && runs[idx]) {
      runs[idx] = { ...runs[idx], ...update };
      await AsyncStorage.setItem(KEYS.syncRuns, JSON.stringify(runs));
    }
  }

  async findStaleRuns(): Promise<SyncRunRow[]> {
    const runs = safeJsonParse<SyncRunRow[]>(await AsyncStorage.getItem(KEYS.syncRuns)) ?? [];
    return runs.filter((r) => r.status === 'in_progress');
  }

  async getFavoriteIds(): Promise<string[]> {
    return [...this.favorites];
  }

  async setFavorite(breedId: string, favorite: boolean): Promise<void> {
    if (favorite) {
      this.favorites = [breedId, ...this.favorites.filter((id) => id !== breedId)];
    } else {
      this.favorites = this.favorites.filter((id) => id !== breedId);
    }
    await AsyncStorage.setItem(KEYS.favorites, JSON.stringify(this.favorites));
  }

  async addRecentlyViewed(breedId: string): Promise<void> {
    this.recent = [breedId, ...this.recent.filter((id) => id !== breedId)].slice(0, 10);
    await AsyncStorage.setItem(KEYS.recent, JSON.stringify(this.recent));
  }

  async loadRecentlyViewed(limit: number): Promise<string[]> {
    return this.recent.slice(0, limit);
  }

  async upsertImageCache(record: CachedImageRecord): Promise<void> {
    this.imageCache.set(record.imageUrl, record);
    await AsyncStorage.setItem(
      KEYS.imageCache,
      JSON.stringify(Array.from(this.imageCache.values())),
    );
  }

  async getCachedImage(imageUrl: string): Promise<CachedImageRecord | null> {
    return this.imageCache.get(imageUrl) ?? null;
  }

  async touchCachedImage(imageUrl: string, timestamp: number): Promise<void> {
    const rec = this.imageCache.get(imageUrl);
    if (rec) {
      rec.lastAccessedAt = timestamp;
      await AsyncStorage.setItem(
        KEYS.imageCache,
        JSON.stringify(Array.from(this.imageCache.values())),
      );
    }
  }

  async listCachedImagesOldestFirst(): Promise<CachedImageRecord[]> {
    return Array.from(this.imageCache.values())
      .filter((r) => r.downloadStatus === 'cached')
      .sort((a, b) => a.lastAccessedAt - b.lastAccessedAt);
  }

  async deleteCachedImageRecords(urls: string[]): Promise<void> {
    for (const u of urls) this.imageCache.delete(u);
    await AsyncStorage.setItem(
      KEYS.imageCache,
      JSON.stringify(Array.from(this.imageCache.values())),
    );
  }

  async getTotalCachedImageBytes(): Promise<number> {
    let total = 0;
    for (const rec of this.imageCache.values()) {
      if (rec.downloadStatus === 'cached') total += rec.fileSizeBytes;
    }
    return total;
  }

  async clearImageCacheRecords(): Promise<void> {
    this.imageCache.clear();
    await AsyncStorage.removeItem(KEYS.imageCache);
  }

  async estimateDatabaseSizeBytes(): Promise<number> {
    const raw = await AsyncStorage.getItem(KEYS.snapshots);
    return raw ? raw.length * 2 : 0;
  }

  async clearAllData(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    this.activeSnapshotId = null;
    this.snapshots.clear();
    this.favorites = [];
    this.recent = [];
    this.imageCache.clear();
  }
}
