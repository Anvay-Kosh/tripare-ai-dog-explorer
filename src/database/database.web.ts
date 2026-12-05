import type { PersistenceAdapter } from './repositories/BreedRepository';
import { WebStorageAdapter } from './repositories/WebStorageAdapter';

export function createPersistenceAdapter(): PersistenceAdapter {
  return new WebStorageAdapter();
}

export * from './repositories/BreedRepository';
export { BreedRepositoryImpl } from './repositories/BreedRepositoryImpl';
