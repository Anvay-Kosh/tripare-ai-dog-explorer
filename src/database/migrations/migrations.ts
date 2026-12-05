import { CURRENT_SCHEMA_VERSION, FTS5_CREATE_SQL, SCHEMA_SQL_V2 } from '@/database/schema/tables';
import type { SQLiteDatabase } from 'expo-sqlite';

export interface MigrationResult {
  schemaVersion: number;
  fts5Supported: boolean;
}

export async function runDatabaseMigrations(db: SQLiteDatabase): Promise<MigrationResult> {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const versionRow = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;');
  const currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion === 1) {
    // Upgrade cleanly from legacy v1 un-snapshotted Bolt prototype tables, keeping favorites & recently_viewed.
    await db.execAsync(`
      DROP TABLE IF EXISTS breeds;
      DROP TABLE IF EXISTS breed_groups;
      DROP TABLE IF EXISTS sync_runs;
      DROP TABLE IF EXISTS sync_metadata;
    `);
  }

  await db.execAsync(SCHEMA_SQL_V2);
  await db.execAsync(`PRAGMA user_version = ${CURRENT_SCHEMA_VERSION};`);

  let fts5Supported = false;
  try {
    await db.execAsync(FTS5_CREATE_SQL);
    fts5Supported = true;
  } catch {
    fts5Supported = false;
  }

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    fts5Supported,
  };
}
