import { BreedRepositoryImpl, createPersistenceAdapter } from '@/database/database';
import { ImageCacheService } from '@/services/images/ImageCacheService';
import { ImagePrefetchService } from '@/services/images/ImagePrefetchService';
import { SyncService } from '@/services/sync/SyncService';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export interface DatabaseContextValue {
  repository: BreedRepositoryImpl | null;
  syncService: SyncService | null;
  imageCache: ImageCacheService | null;
  imagePrefetch: ImagePrefetchService | null;
  ready: boolean;
  error: string | null;
}

const DatabaseContext = createContext<DatabaseContextValue>({
  repository: null,
  syncService: null,
  imageCache: null,
  imagePrefetch: null,
  ready: false,
  error: null,
});

export function useDatabase() {
  return useContext(DatabaseContext);
}

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DatabaseContextValue>({
    repository: null,
    syncService: null,
    imageCache: null,
    imagePrefetch: null,
    ready: false,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const adapter = createPersistenceAdapter();
        const repository = new BreedRepositoryImpl(adapter);
        await repository.init();
        const imageCache = new ImageCacheService(repository);
        const imagePrefetch = new ImagePrefetchService(imageCache);
        const syncService = new SyncService(repository, imageCache);

        if (!cancelled) {
          setState({
            repository,
            syncService,
            imageCache,
            imagePrefetch,
            ready: true,
            error: null,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            repository: null,
            syncService: null,
            imageCache: null,
            imagePrefetch: null,
            ready: true,
            error: err instanceof Error ? err.message : 'Failed to initialize local database',
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(() => state, [state]);
  return <DatabaseContext.Provider value={value}>{children}</DatabaseContext.Provider>;
}
