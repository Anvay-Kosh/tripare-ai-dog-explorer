import type { SyncProgress } from '@/domain/entities/types';

export type SyncListener = (progress: SyncProgress) => void;

export interface SyncRunOptions {
  manual?: boolean;
  reason?: 'initial' | 'stale' | 'manual' | 'network_restored';
}

export function makeInitialProgress(): SyncProgress {
  return {
    status: 'idle',
    receivedBreeds: 0,
    expectedBreeds: null,
    receivedGroups: 0,
    expectedGroups: null,
    currentPage: 0,
    totalPages: null,
    enrichedBreeds: 0,
    totalToEnrich: 0,
    message: null,
    error: null,
  };
}
