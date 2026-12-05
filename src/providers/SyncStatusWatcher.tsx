import type { SyncProgress, SyncStatus } from '@/domain/entities/types';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useDatabase } from './DatabaseProvider';
import { queryClient, queryKeys } from './QueryProvider';

export function useSyncProgress(): SyncProgress | null {
  const { syncService, ready } = useDatabase();
  const [progress, setProgress] = useState<SyncProgress | null>(null);

  useEffect(() => {
    if (!ready || !syncService) return;
    return syncService.addListener((next) => {
      setProgress(next);
      if (next.status === 'completed' || next.status === 'partial') {
        void queryClient.invalidateQueries({ queryKey: queryKeys.breeds.all });
        void queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
        void queryClient.invalidateQueries({ queryKey: queryKeys.favorites.all });
        void queryClient.invalidateQueries({ queryKey: queryKeys.sync.meta });
        void queryClient.invalidateQueries({ queryKey: queryKeys.sync.cacheStats });
      }
    });
  }, [ready, syncService]);

  return progress;
}

export function SyncStatusWatcher() {
  const progress = useSyncProgress();
  const prevStatusRef = useRef<SyncStatus | null>(null);

  useEffect(() => {
    if (!progress) return;
    const prev = prevStatusRef.current;
    const next = progress.status;
    if (prev === next) return;
    prevStatusRef.current = next;

    const wasSyncing =
      prev === 'checking' ||
      prev === 'downloading' ||
      prev === 'validating' ||
      prev === 'enriching' ||
      prev === 'committing';
    const isSyncing =
      next === 'checking' ||
      next === 'downloading' ||
      next === 'validating' ||
      next === 'enriching' ||
      next === 'committing';

    if (!wasSyncing && isSyncing) {
      AccessibilityInfo.announceForAccessibility('Synchronizing breed catalog.');
    } else if (wasSyncing && (next === 'completed' || next === 'partial')) {
      AccessibilityInfo.announceForAccessibility(
        `Breed catalog updated. ${progress.receivedBreeds} breeds saved offline.`,
      );
    } else if (wasSyncing && next === 'failed') {
      AccessibilityInfo.announceForAccessibility(
        "Couldn't update breeds. Your saved library is still available.",
      );
    }
  }, [progress]);

  return null;
}
