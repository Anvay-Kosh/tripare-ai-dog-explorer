import type { SyncProgress } from '@/domain/entities/types';

export type SyncListener = (progress: SyncProgress) => void;

export function makeInitialProgress(): SyncProgress {
  return {
    status: 'idle',
    receivedBreeds: 0,
    expectedBreeds: null,
    receivedGroups: 0,
    expectedGroups: null,
    currentPage: 0,
    totalPages: null,
    message: null,
    error: null,
  };
}
