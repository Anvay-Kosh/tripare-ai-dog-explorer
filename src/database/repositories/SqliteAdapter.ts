import * as SQLite from 'expo-sqlite';
import type { PersistenceAdapter, StoredBreedRow } from './persistenceCommon';
import type { Breed, BreedGroup, SyncMetadataInfo } from '@/domain/entities/types';
import type { SyncRunRow } from './BreedRepository';

const SCHEMA_VERSION = 1;

const MIGRATIONS_SQL = `
CREATE TABLE IF NOT EXISTS breeds (
  breed_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  hypoallergenic INTEGER,
  other_names TEXT NOT NULL DEFAULT '[]',
  recognized_by TEXT NOT NULL DEFAULT '[]',
  group_id TEXT,
  measurements TEXT NOT NULL,
  origin TEXT NOT NULL,
  coat TEXT NOT NULL,
  traits TEXT NOT NULL,
  images TEXT NOT NULL DEFAULT '[]',
  sources TEXT NOT NULL DEFAULT '[]',
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_breeds_name ON breeds(name);
CREATE INDEX IF NOT EXISTS idx_breeds_group ON breeds(group_id);

CREATE TABLE IF NOT EXISTS breed_groups (
  group_id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS favorites (
  breed_id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS recently_viewed (
  breed_id TEXT PRIMARY KEY,
  viewed_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sync_metadata (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  last_successful_sync_at INTEGER,
  last_attempt_at INTEGER,
  last_sync_status TEXT,
  last_error TEXT,
  total_breeds INTEGER NOT NULL DEFAULT 0,
  total_groups INTEGER NOT NULL DEFAULT 0,
  schema_version INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS sync_runs (
  run_id TEXT PRIMARY KEY,
  started_at INTEGER NOT NULL,
  completed_at INTEGER,
  status TEXT NOT NULL,
  expected_pages INTEGER,
  completed_pages INTEGER NOT NULL DEFAULT 0,
  expected_breeds INTEGER,
  received_breeds INTEGER NOT NULL DEFAULT 0
);
`;

function safeJsonParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export class SqliteAdapter implements PersistenceAdapter {
  private db: SQLite.SQLiteDatabase | null = null;

  async init(): Promise<void> {
    this.db = await SQLite.openDatabaseAsync('tripare.db');
    await this.db.execAsync('PRAGMA journal_mode = WAL;');
    await this.db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION};`);
    await this.db.execAsync(MIGRATIONS_SQL);
  }

  private get database(): SQLite.SQLiteDatabase {
    if (!this.db) {
      throw new Error('SQLite database not initialized');
    }
    return this.db;
  }

  async loadActiveSnapshot(): Promise<string | null> {
    const row = await this.database.getFirstSync<{ total_breeds: number } | null>(
      'SELECT total_breeds FROM sync_metadata WHERE id = 1',
    );
    // Single active snapshot model: dataset is live once breeds exist.
    return row && row.total_breeds > 0 ? 'active' : null;
  }

  async loadAllBreeds(): Promise<StoredBreedRow[]> {
    const rows = await this.database.getAllSync<{
      breed_id: string;
      name: string;
      description: string | null;
      hypoallergenic: number | null;
      other_names: string;
      recognized_by: string;
      group_id: string | null;
      measurements: string;
      origin: string;
      coat: string;
      traits: string;
      images: string;
      sources: string;
    }>('SELECT * FROM breeds ORDER BY name COLLATE NOCASE');
    return rows.map((row) => ({
      breedId: row.breed_id,
      name: row.name,
      description: row.description,
      hypoallergenic: row.hypoallergenic === null ? null : row.hypoallergenic === 1,
      otherNames: safeJsonParse<string[]>(row.other_names) ?? [],
      recognizedBy: safeJsonParse<string[]>(row.recognized_by) ?? [],
      groupId: row.group_id,
      measurements: safeJsonParse<Breed['measurements']>(row.measurements) ?? row.measurements as unknown as Breed['measurements'],
      origin: safeJsonParse<Breed['origin']>(row.origin) ?? row.origin as unknown as Breed['origin'],
      coat: safeJsonParse<Breed['coat']>(row.coat) ?? row.coat as unknown as Breed['coat'],
      traits: safeJsonParse<Breed['traits']>(row.traits) ?? row.traits as unknown as Breed['traits'],
      images: safeJsonParse<Breed['images']>(row.images) ?? [],
      sources: safeJsonParse<Breed['sources']>(row.sources) ?? [],
    }));
  }

  async loadGroups(): Promise<BreedGroup[]> {
    const rows = await this.database.getAllSync<{ group_id: string; name: string }>(
      'SELECT group_id, name FROM breed_groups ORDER BY name COLLATE NOCASE',
    );
    return rows.map((r) => ({ id: r.group_id, name: r.name }));
  }

  async stageSnapshot(snapshotId: string, breeds: StoredBreedRow[], groups: BreedGroup[]): Promise<void> {
    const db = this.database;
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM breeds');
      await db.runAsync('DELETE FROM breed_groups');

      const insertBreed = await db.prepareAsync(
        `INSERT INTO breeds (breed_id, name, description, hypoallergenic, other_names, recognized_by, group_id, measurements, origin, coat, traits, images, sources, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      try {
        for (const b of breeds) {
          await insertBreed.executeAsync(
            b.breedId,
            b.name,
            b.description,
            b.hypoallergenic === null ? null : b.hypoallergenic ? 1 : 0,
            JSON.stringify(b.otherNames),
            JSON.stringify(b.recognizedBy),
            b.groupId,
            JSON.stringify(b.measurements),
            JSON.stringify(b.origin),
            JSON.stringify(b.coat),
            JSON.stringify(b.traits),
            JSON.stringify(b.images),
            JSON.stringify(b.sources),
            Date.now(),
          );
        }
      } finally {
        await insertBreed.finalizeAsync();
      }

      const insertGroup = await db.prepareAsync(
        'INSERT INTO breed_groups (group_id, name) VALUES (?, ?)',
      );
      try {
        for (const g of groups) {
          await insertGroup.executeAsync(g.id, g.name);
        }
      } finally {
        await insertGroup.finalizeAsync();
      }
    });
  }

  async activateSnapshot(): Promise<void> {}

  async cleanupSnapshots(): Promise<void> {}

  async loadSyncMetadata(): Promise<SyncMetadataInfo> {
    const row = await this.database.getFirstSync<{
      last_successful_sync_at: number | null;
      last_attempt_at: number | null;
      last_sync_status: string | null;
      last_error: string | null;
      total_breeds: number;
      total_groups: number;
    }>('SELECT * FROM sync_metadata WHERE id = 1');
    if (!row) {
      return {
        lastSuccessfulSyncAt: null,
        lastAttemptAt: null,
        lastSyncStatus: null,
        lastError: null,
        totalBreeds: 0,
        totalGroups: 0,
      };
    }
    return {
      lastSuccessfulSyncAt: row.last_successful_sync_at,
      lastAttemptAt: row.last_attempt_at,
      lastSyncStatus: (row.last_sync_status as SyncMetadataInfo['lastSyncStatus']) ?? null,
      lastError: row.last_error,
      totalBreeds: row.total_breeds,
      totalGroups: row.total_groups,
    };
  }

  async saveSyncMetadata(update: Partial<SyncMetadataInfo>): Promise<void> {
    const db = this.database;
    await db.runAsync('INSERT OR IGNORE INTO sync_metadata (id) VALUES (1)', 1);
    await db.runAsync(
      `UPDATE sync_metadata SET
        last_successful_sync_at = COALESCE(?, last_successful_sync_at),
        last_attempt_at = COALESCE(?, last_attempt_at),
        last_sync_status = COALESCE(?, last_sync_status),
        last_error = COALESCE(?, last_error),
        total_breeds = COALESCE(?, total_breeds),
        total_groups = COALESCE(?, total_groups)
      WHERE id = 1`,
      update.lastSuccessfulSyncAt ?? null,
      update.lastAttemptAt ?? null,
      update.lastSyncStatus ?? null,
      update.lastError ?? null,
      update.totalBreeds ?? null,
      update.totalGroups ?? null,
    );
  }

  async createRun(run: SyncRunRow): Promise<void> {
    await this.database.runAsync(
      `INSERT INTO sync_runs (run_id, started_at, completed_at, status, expected_pages, completed_pages, expected_breeds, received_breeds)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      run.runId,
      run.startedAt,
      run.completedAt,
      run.status,
      run.expectedPages,
      run.completedPages,
      run.expectedBreeds,
      run.receivedBreeds,
    );
  }

  async updateRunProgress(
    runId: string,
    update: { receivedBreeds?: number; completedPages?: number; status?: SyncRunRow['status']; completedAt?: number },
  ): Promise<void> {
    await this.database.runAsync(
      `UPDATE sync_runs SET
        received_breeds = COALESCE(?, received_breeds),
        completed_pages = COALESCE(?, completed_pages),
        status = COALESCE(?, status),
        completed_at = COALESCE(?, completed_at)
      WHERE run_id = ?`,
      update.receivedBreeds ?? null,
      update.completedPages ?? null,
      update.status ?? null,
      update.completedAt ?? null,
      runId,
    );
  }

  async findStaleRun(): Promise<SyncRunRow | null> {
    const row = await this.database.getFirstSync<{
      run_id: string;
      started_at: number;
      completed_at: number | null;
      status: string;
      expected_pages: number | null;
      completed_pages: number;
      expected_breeds: number | null;
      received_breeds: number;
    }>("SELECT * FROM sync_runs WHERE status = 'in_progress' ORDER BY started_at DESC LIMIT 1");
    if (!row) return null;
    return {
      runId: row.run_id,
      snapshotId: 'active',
      startedAt: row.started_at,
      completedAt: row.completed_at,
      status: row.status as SyncRunRow['status'],
      expectedPages: row.expected_pages,
      completedPages: row.completed_pages,
      expectedBreeds: row.expected_breeds,
      receivedBreeds: row.received_breeds,
    };
  }

  async getFavoriteIds(): Promise<string[]> {
    const rows = await this.database.getAllSync<{ breed_id: string }>(
      'SELECT breed_id FROM favorites ORDER BY created_at DESC',
    );
    return rows.map((r) => r.breed_id);
  }

  async setFavorite(breedId: string, favorite: boolean): Promise<void> {
    if (favorite) {
      await this.database.runAsync(
        'INSERT OR REPLACE INTO favorites (breed_id, created_at) VALUES (?, ?)',
        breedId,
        Date.now(),
      );
    } else {
      await this.database.runAsync('DELETE FROM favorites WHERE breed_id = ?', breedId);
    }
  }

  async addRecentlyViewed(breedId: string): Promise<void> {
    await this.database.runAsync(
      'INSERT OR REPLACE INTO recently_viewed (breed_id, viewed_at) VALUES (?, ?)',
      breedId,
      Date.now(),
    );
    await this.database.runAsync(
      `DELETE FROM recently_viewed WHERE breed_id NOT IN (
         SELECT breed_id FROM recently_viewed ORDER BY viewed_at DESC LIMIT 10
       )`,
    );
  }

  async loadRecentlyViewed(limit: number): Promise<string[]> {
    const rows = await this.database.getAllSync<{ breed_id: string }>(
      'SELECT breed_id FROM recently_viewed ORDER BY viewed_at DESC LIMIT ?',
      limit,
    );
    return rows.map((r) => r.breed_id);
  }

  async estimateSizeBytes(): Promise<number> {
    try {
      const row = await this.database.getFirstSync<{ size: number }>(
        "SELECT page_count * page_size AS size FROM pragma_page_count(), pragma_page_size()",
      );
      return row?.size ?? 0;
    } catch {
      return 0;
    }
  }

  async clearAllData(): Promise<void> {
    await this.database.execAsync(
      'DELETE FROM breeds; DELETE FROM breed_groups; DELETE FROM favorites; DELETE FROM recently_viewed; DELETE FROM sync_runs; DELETE FROM sync_metadata;',
    );
  }
}
