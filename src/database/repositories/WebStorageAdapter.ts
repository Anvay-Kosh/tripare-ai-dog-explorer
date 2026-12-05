import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PersistenceAdapter, StoredBreedRow } from './persistenceCommon';
import type { BreedGroup, SyncMetadataInfo } from '@/domain/entities/types';
import type { SyncRunRow } from './BreedRepository';

const KEYS = {
  snapshot: 'tripare.active_snapshot',
  breeds: 'tripare.breeds',
  groups: 'tripare.groups',
  syncMeta: 'tripare.sync_meta',
  syncRun: 'tripare.sync_run',
  favorites: 'tripare.favorites',
  recent: 'tripare.recently_viewed',
};

function safeJsonParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export class WebStorageAdapter implements PersistenceAdapter {
  private snapshotId: string | null = null;
  private breeds = new Map<string, StoredBreedRow>();
  private groups: BreedGroup[] = [];
  private favorites = new Set<string>();
  private recent: string[] = [];

  async init(): Promise<void> {
    this.snapshotId = safeJsonParse<string>(await AsyncStorage.getItem(KEYS.snapshot));
    const breeds = safeJsonParse<StoredBreedRow[]>(await AsyncStorage.getItem(KEYS.breeds)) ?? [];
    this.breeds = new Map(breeds.map((b) => [b.breedId, b]));
    this.groups = safeJsonParse<BreedGroup[]>(await AsyncStorage.getItem(KEYS.groups)) ?? [];
    const favs = safeJsonParse<string[]>(await AsyncStorage.getItem(KEYS.favorites)) ?? [];
    this.favorites = new Set(favs);
    this.recent = safeJsonParse<string[]>(await AsyncStorage.getItem(KEYS.recent)) ?? [];
  }

  async loadActiveSnapshot(): Promise<string | null> {
    return this.snapshotId;
  }

  async loadAllBreeds(): Promise<StoredBreedRow[]> {
    return Array.from(this.breeds.values());
  }

  async loadGroups(): Promise<BreedGroup[]> {
    return this.groups;
  }

  async stageSnapshot(snapshotId: string, breeds: StoredBreedRow[], groups: BreedGroup[]): Promise<void> {
    this.snapshotId = snapshotId;
    this.breeds = new Map(breeds.map((b) => [b.breedId, b]));
    this.groups = groups;
    await AsyncStorage.setItem(KEYS.snapshot, JSON.stringify(snapshotId));
    await AsyncStorage.setItem(KEYS.breeds, JSON.stringify(breeds));
    await AsyncStorage.setItem(KEYS.groups, JSON.stringify(groups));
  }

  async activateSnapshot(): Promise<void> {
    // staging and activation are combined on web storage
  }

  async cleanupSnapshots(): Promise<void> {}

  async loadSyncMetadata(): Promise<SyncMetadataInfo> {
    const meta = safeJsonParse<Partial<SyncMetadataInfo>>(await AsyncStorage.getItem(KEYS.syncMeta));
    return {
      lastSuccessfulSyncAt: meta?.lastSuccessfulSyncAt ?? null,
      lastAttemptAt: meta?.lastAttemptAt ?? null,
      lastSyncStatus: (meta?.lastSyncStatus as SyncMetadataInfo['lastSyncStatus']) ?? null,
      lastError: meta?.lastError ?? null,
      totalBreeds: meta?.totalBreeds ?? this.breeds.size,
      totalGroups: meta?.totalGroups ?? this.groups.length,
    };
  }

  async saveSyncMetadata(update: Partial<SyncMetadataInfo>): Promise<void> {
    const current = await this.loadSyncMetadata();
    await AsyncStorage.setItem(KEYS.syncMeta, JSON.stringify({ ...current, ...update }));
  }

  async createRun(run: SyncRunRow): Promise<void> {
    await AsyncStorage.setItem(KEYS.syncRun, JSON.stringify(run));
  }

  async updateRunProgress(runId: string, update: { receivedBreeds?: number; completedPages?: number; status?: SyncRunRow['status']; completedAt?: number }): Promise<void> {
    const run = safeJsonParse<SyncRunRow>(await AsyncStorage.getItem(KEYS.syncRun));
    if (run && run.runId === runId) {
      await AsyncStorage.setItem(KEYS.syncRun, JSON.stringify({ ...run, ...update }));
    }
  }

  async findStaleRun(): Promise<SyncRunRow | null> {
    const run = safeJsonParse<SyncRunRow>(await AsyncStorage.getItem(KEYS.syncRun));
    if (run && run.status === 'in_progress') {
      return run;
    }
    return null;
  }

  async getFavoriteIds(): Promise<string[]> {
    return Array.from(this.favorites);
  }

  async setFavorite(breedId: string, favorite: boolean): Promise<void> {
    if (favorite) {
      this.favorites.add(breedId);
    } else {
      this.favorites.delete(breedId);
    }
    await AsyncStorage.setItem(KEYS.favorites, JSON.stringify(Array.from(this.favorites)));
  }

  async addRecentlyViewed(breedId: string): Promise<void> {
    this.recent = [breedId, ...this.recent.filter((id) => id !== breedId)].slice(0, 10);
    await AsyncStorage.setItem(KEYS.recent, JSON.stringify(this.recent));
  }

  async loadRecentlyViewed(limit: number): Promise<string[]> {
    return this.recent.slice(0, limit);
  }

  async estimateSizeBytes(): Promise<number> {
    const raw = await AsyncStorage.getItem(KEYS.breeds);
    return raw ? raw.length * 2 : 0;
  }

  async clearAllData(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    this.snapshotId = null;
    this.breeds.clear();
    this.groups = [];
    this.favorites.clear();
    this.recent = [];
  }
}
