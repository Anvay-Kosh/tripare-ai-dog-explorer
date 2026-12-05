import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';
import type { PersistenceAdapter } from './repositories/persistenceCommon';
import { SqliteAdapter } from './repositories/SqliteAdapter';
import { WebStorageAdapter } from './repositories/WebStorageAdapter';

export function createPersistenceAdapter(): PersistenceAdapter {
  const sqliteAvailable =
    Platform.OS !== 'web' && typeof SQLite.openDatabaseAsync === 'function';
  if (sqliteAvailable) {
    return new SqliteAdapter();
  }
  return new WebStorageAdapter();
}

export type { PersistenceAdapter, StoredBreedRow } from './repositories/persistenceCommon';
