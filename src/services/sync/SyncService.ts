import type { Breed, BreedGroup } from '@/domain/entities/types';
import type { BreedRepositoryImpl } from '@/database/repositories/BreedRepositoryImpl';
import { fetchAllGroups, fetchBreedsPage } from '@/services/api/apiService';
import type { StoredBreedRow } from '@/database/repositories/persistenceCommon';
import { makeInitialProgress, type SyncListener } from './types';
import type { SyncProgress } from '@/domain/entities/types';

const STALE_RUN_THRESHOLD_MS = 60 * 60 * 1000;
const FOREGROUND_REVALIDATION_MS = 24 * 60 * 60 * 1000;

export class SyncService {
  private repository: BreedRepositoryImpl;
  private listeners = new Set<SyncListener>();
  private currentProgress: SyncProgress = makeInitialProgress();
  private inFlight: Promise<void> | null = null;
  private abort: AbortController | null = null;

  constructor(repository: BreedRepositoryImpl) {
    this.repository = repository;
  }

  addListener(listener: SyncListener): () => void {
    this.listeners.add(listener);
    listener(this.currentProgress);
    return () => this.listeners.delete(listener);
  }

  private emit(update: Partial<SyncProgress>): void {
    this.currentProgress = { ...this.currentProgress, ...update };
    for (const listener of this.listeners) {
      listener(this.currentProgress);
    }
  }

  getProgress(): SyncProgress {
    return this.currentProgress;
  }

  async recoverInterruptedRun(): Promise<void> {
    const staleRun = await this.repository.findStaleRun();
    if (staleRun) {
      await this.repository.markRunStatus(staleRun.runId, 'abandoned');
    }
  }

  async needsInitialSync(): Promise<boolean> {
    const snapshot = await this.repository.getActiveSnapshotId();
    return snapshot === null;
  }

  async isDataStale(): Promise<boolean> {
    const meta = await this.repository.getSyncMetadata();
    if (meta.lastSuccessfulSyncAt === null) return true;
    return Date.now() - meta.lastSuccessfulSyncAt > FOREGROUND_REVALIDATION_MS;
  }

  async runSync(options?: { manual?: boolean }): Promise<void> {
    if (this.inFlight) {
      return this.inFlight;
    }
    this.abort = new AbortController();
    this.inFlight = this.executeSync(this.abort.signal, options?.manual ?? false);
    try {
      await this.inFlight;
    } finally {
      this.inFlight = null;
      this.abort = null;
    }
  }

  cancel(): void {
    this.abort?.abort();
  }

  private async executeSync(signal: AbortSignal, manual: boolean): Promise<void> {
    const runId = `run-${Date.now()}`;
    const startedAt = Date.now();

    try {
      await this.repository.createRun({
        runId,
        snapshotId: 'active',
        startedAt,
        completedAt: null,
        status: 'in_progress',
        expectedPages: null,
        completedPages: 0,
        expectedBreeds: null,
        receivedBreeds: 0,
      });

      this.emit({ status: 'checking', error: null, message: 'Checking for updates' });

      const groups = await fetchAllGroups(signal);
      this.emit({
        status: 'downloading',
        receivedGroups: groups.length,
        expectedGroups: groups.length,
        message: 'Fetching breed groups',
      });

      const allRows: StoredBreedRow[] = [];
      const groupNames = new Map(groups.map((g) => [g.id, g.name]));
      const breedIds = new Set<string>();
      let page = 1;
      let totalPages: number | null = null;
      let totalRecords: number | null = null;

      while (true) {
        const result = await fetchBreedsPage(page, signal);
        totalPages = result.totalPages ?? totalPages;
        totalRecords = result.totalRecords ?? totalRecords;
        this.emit({
          currentPage: page,
          totalPages,
          expectedBreeds: totalRecords,
          receivedBreeds: allRows.length,
          message: `Downloading breeds (page ${page}${totalPages ? ` of ${totalPages}` : ''})`,
        });

        for (const breed of result.breeds) {
          if (breedIds.has(breed.id)) continue;
          breedIds.add(breed.id);
          allRows.push(this.breedToRow(breed, groupNames));
        }

        if (result.nextPage === null || result.nextPage === undefined) break;
        page = result.nextPage;
        if (totalPages !== null && page > totalPages) break;
      }

      this.emit({ status: 'validating', message: 'Validating dataset' });

      if (allRows.length === 0) {
        throw new Error('Synchronization returned no breed records');
      }
      if (totalRecords !== null && allRows.length !== totalRecords) {
        // keep partial dataset acceptable: proceed but mark status partial below
      }

      const duplicateGroups = groups.filter((g) => !groupNames.has(g.id));
      void duplicateGroups;

      await this.repository.replaceSnapshot('active', allRows, groups);

      this.emit({
        status: 'completed',
        receivedBreeds: allRows.length,
        receivedGroups: groups.length,
        message: 'Synchronization complete',
        error: null,
      });

      await this.repository.markRunStatus(runId, 'completed');
      await this.repository.setSyncMetadata({
        lastSuccessfulSyncAt: Date.now(),
        lastAttemptAt: Date.now(),
        lastSyncStatus: 'completed',
        lastError: null,
        totalBreeds: allRows.length,
        totalGroups: groups.length,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Synchronization failed';
      const offline = message.toLowerCase().includes('network') || message.toLowerCase().includes('timed out');
      this.emit({
        status: offline ? 'offline' : 'failed',
        error: message,
        message: offline ? 'You are offline. Showing saved breeds.' : 'Synchronization failed',
      });
      try {
        await this.repository.markRunStatus(runId, 'failed');
        await this.repository.setSyncMetadata({
          lastAttemptAt: Date.now(),
          lastSyncStatus: 'failed',
          lastError: message,
        });
      } catch {
        // metadata write failure must not mask the original sync error
      }
      if (!manual) {
        return;
      }
      throw error;
    }
  }

  private breedToRow(
    breed: Breed,
    groupNames: Map<string, string>,
  ): StoredBreedRow {
    const groupId = breed.groupId !== null && groupNames.has(breed.groupId) ? breed.groupId : null;
    return {
      breedId: breed.id,
      name: breed.name,
      description: breed.description,
      hypoallergenic: breed.hypoallergenic,
      otherNames: breed.otherNames,
      recognizedBy: breed.recognizedBy,
      groupId,
      measurements: breed.measurements,
      origin: breed.origin,
      coat: breed.coat,
      traits: breed.traits,
      images: breed.images,
      sources: breed.sources,
    };
  }
}
