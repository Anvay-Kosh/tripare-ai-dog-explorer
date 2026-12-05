import type { BreedRepository } from '@/database/repositories/BreedRepository';
import type { SyncProgress } from '@/domain/entities/types';
import type { ImageCacheService } from '@/services/images/ImageCacheService';
import { SyncOrchestrator } from './SyncOrchestrator';
import { SyncRecovery } from './SyncRecovery';
import { makeInitialProgress, type SyncListener, type SyncRunOptions } from './types';

export const FOREGROUND_REVALIDATION_MS = 24 * 60 * 60 * 1000;

export class SyncService {
  private readonly listeners = new Set<SyncListener>();
  private readonly recovery: SyncRecovery;
  private readonly orchestrator: SyncOrchestrator;
  private currentProgress: SyncProgress = makeInitialProgress();
  private inFlight: Promise<void> | null = null;
  private abort: AbortController | null = null;

  constructor(
    private readonly repository: BreedRepository,
    imageCache?: ImageCacheService,
  ) {
    this.recovery = new SyncRecovery(repository);
    this.orchestrator = new SyncOrchestrator(repository, imageCache);
  }

  addListener(listener: SyncListener): () => void {
    this.listeners.add(listener);
    listener(this.currentProgress);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getProgress(): SyncProgress {
    return this.currentProgress;
  }

  private emit = (update: Partial<SyncProgress>): void => {
    this.currentProgress = { ...this.currentProgress, ...update };
    for (const listener of this.listeners) {
      listener(this.currentProgress);
    }
  };

  async recoverInterruptedRun(): Promise<number> {
    return this.recovery.recoverInterruptedRuns();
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

  async runSync(options?: SyncRunOptions): Promise<void> {
    if (this.inFlight) {
      return this.inFlight;
    }

    this.abort = new AbortController();
    const signal = this.abort.signal;

    this.inFlight = (async () => {
      try {
        await this.orchestrator.execute(signal, this.emit);
      } catch (error) {
        if (options?.manual) {
          throw error;
        }
      } finally {
        this.inFlight = null;
        this.abort = null;
      }
    })();

    return this.inFlight;
  }

  cancel(): void {
    this.abort?.abort();
  }
}
