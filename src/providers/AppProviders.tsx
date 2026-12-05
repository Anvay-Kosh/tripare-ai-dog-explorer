import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { ThemeContext } from '@/theme/ThemeProvider';
import { lightTheme, darkTheme } from '@/theme';
import type { Theme } from '@/theme/theme.types';
import { loadThemePreference, useThemeStore } from '@/store/useThemeStore';

interface DatabaseContextValue {
  repository: BreedRepositoryImpl | null;
  syncService: SyncService | null;
  ready: boolean;
  error: string | null;
}

const DatabaseContext = createContext<DatabaseContextValue>({
  repository: null,
  syncService: null,
  ready: false,
  error: null,
});

export function useDatabase() {
  return useContext(DatabaseContext);
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  const preference = useThemeStore((s) => s.preference);
  const [themePrefLoaded, setThemePrefLoaded] = useState(false);
  const [dbState, setDbState] = useState<{
    repository: BreedRepositoryImpl | null;
    syncService: SyncService | null;
    ready: boolean;
    error: string | null;
  }>({ repository: null, syncService: null, ready: false, error: null });

  useEffect(() => {
    void loadThemePreference().then((pref) => {
      useThemeStore.getState().setPreferenceSilently?.(pref);
      setThemePrefLoaded(true);
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { createPersistenceAdapter } = await import('@/database/database');
        const adapter = createPersistenceAdapter();
        const repository = new BreedRepositoryImpl(adapter);
        await repository.init();
        const { SyncService } = await import('@/services/sync/SyncService');
        const syncService = new SyncService(repository);
        if (!cancelled) {
          setDbState({ repository, syncService, ready: true, error: null });
        }
      } catch (error) {
        if (!cancelled) {
          setDbState({
            repository: null,
            syncService: null,
            ready: true,
            error: error instanceof Error ? error.message : 'Failed to initialize local storage',
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const theme: Theme = useMemo(() => {
    const resolved = preference === 'system' ? scheme ?? 'light' : preference;
    return resolved === 'dark' ? darkTheme : lightTheme;
  }, [preference, scheme]);

  const dbValue = useMemo(() => dbState, [dbState]);

  if (!themePrefLoaded) {
    return null;
  }

  return (
    <ThemeContext.Provider value={theme}>
      <DatabaseContext.Provider value={dbValue}>{children}</DatabaseContext.Provider>
    </ThemeContext.Provider>
  );
}

import { BreedRepositoryImpl } from '@/database/repositories/BreedRepositoryImpl';
import { SyncService } from '@/services/sync/SyncService';
