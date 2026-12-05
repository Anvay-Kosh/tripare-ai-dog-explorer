import { useEffect, useState } from 'react';
import { useDatabase } from './AppProviders';
import type { SyncProgress } from '@/domain/entities/types';

export function useSyncProgress(): SyncProgress | null {
  const { syncService, ready } = useDatabase();
  const [progress, setProgress] = useState<SyncProgress | null>(null);

  useEffect(() => {
    if (!ready || !syncService) return;
    return syncService.addListener(setProgress);
  }, [ready, syncService]);

  return progress;
}

export function SyncStatusWatcher() {
  useSyncProgress();
  return null;
}
