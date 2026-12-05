import type { BreedRepository } from '@/database/repositories/BreedRepository';
import type { DatasetSnapshot, SyncProgress } from '@/domain/entities/types';
import { fetchAllGroups, fetchBreedsPage } from '@/services/api/apiService';
import { ApiError } from '@/services/api/errors';
import { traverseAllBreedPages } from '@/services/api/pagination';
import type { ImageCacheService } from '@/services/images/ImageCacheService';
import { enrichIncompleteBreeds } from './DetailEnrichmentPool';
import { validateSynchronizedDataset } from './SyncValidator';

export class SyncOrchestrator {
  constructor(
    private readonly repository: BreedRepository,
    private readonly imageCache?: ImageCacheService,
  ) {}

  async execute(
    signal: AbortSignal,
    emit: (update: Partial<SyncProgress>) => void,
  ): Promise<{ totalBreeds: number; totalGroups: number; snapshotId: string }> {
    const startedAt = Date.now();
    const runId = `run-${startedAt}`;
    const snapshotId = `snap-${startedAt}`;

    await this.repository.createRun({
      runId,
      snapshotId,
      startedAt,
      completedAt: null,
      status: 'in_progress',
      expectedPages: null,
      completedPages: 0,
      expectedBreeds: null,
      receivedBreeds: 0,
      completeDetails: 0,
      errorMessage: null,
    });

    try {
      emit({ status: 'checking', error: null, message: 'Checking for breed updates…' });

      const groups = await fetchAllGroups(signal);
      emit({
        status: 'downloading',
        receivedGroups: groups.length,
        expectedGroups: groups.length,
        message: 'Loaded breed groups…',
      });

      const pageBundle = await traverseAllBreedPages(fetchBreedsPage, {
        signal,
        callbacks: {
          onPageFetched: ({ page, totalPages, receivedUnique, expectedRecords }) => {
            emit({
              status: 'downloading',
              currentPage: page,
              totalPages,
              receivedBreeds: receivedUnique,
              expectedBreeds: expectedRecords,
              message: `Downloading breeds (${receivedUnique}${expectedRecords ? ` of ${expectedRecords}` : ''})`,
            });
            void this.repository.updateRunProgress(runId, {
              completedPages: page,
              expectedPages: totalPages,
              expectedBreeds: expectedRecords,
              receivedBreeds: receivedUnique,
            });
          },
        },
      });

      const incompleteCount = pageBundle.breeds.filter((b) => !b.detailComplete).length;
      let finalBreeds = pageBundle.breeds;

      if (incompleteCount > 0) {
        emit({
          status: 'enriching',
          enrichedBreeds: 0,
          totalToEnrich: incompleteCount,
          message: `Enriching ${incompleteCount} breed profiles…`,
        });
        const enriched = await enrichIncompleteBreeds(finalBreeds, {
          signal,
          onProgress: (done, total) => {
            emit({
              status: 'enriching',
              enrichedBreeds: done,
              totalToEnrich: total,
              message: `Enriching breed details (${done}/${total})…`,
            });
          },
        });
        finalBreeds = enriched.breeds;
      }

      emit({ status: 'validating', message: 'Validating offline dataset…' });

      const validation = validateSynchronizedDataset({
        breeds: finalBreeds,
        groups,
        expectedRecords: pageBundle.expectedRecords,
      });

      if (!validation.valid) {
        throw new Error(validation.issues.join(' ') || 'Synchronization returned incomplete data.');
      }

      const validGroupIds = new Set(groups.map((g) => g.id));
      const normalizedBreeds = finalBreeds.map((b) => ({
        ...b,
        groupId: b.groupId && validGroupIds.has(b.groupId) ? b.groupId : null,
      }));

      emit({ status: 'committing', message: 'Saving offline catalog…' });

      const snapshot: DatasetSnapshot = {
        snapshotId,
        createdAt: startedAt,
        completedAt: Date.now(),
        totalExpectedRecords: pageBundle.expectedRecords,
        totalReceivedRecords: normalizedBreeds.length,
        totalCompleteDetails: validation.completeDetailsCount,
        totalGroups: groups.length,
        status: 'staging',
        validationStatus: validation.validationStatus,
      };

      await this.repository.stageSnapshot({
        snapshot,
        breeds: normalizedBreeds,
        groups,
      });
      await this.repository.activateSnapshot(snapshotId);
      await this.repository.cleanupOldSnapshots(snapshotId);

      const finalSyncStatus = validation.validationStatus === 'partial' ? 'partial' : 'completed';

      await this.repository.markRunStatus(runId, 'completed');
      await this.repository.updateRunProgress(runId, {
        completeDetails: validation.completeDetailsCount,
      });

      const finishedAt = Date.now();
      await this.repository.setSyncMetadata({
        lastSuccessfulSyncAt: finishedAt,
        lastAttemptAt: finishedAt,
        lastSyncStatus: finalSyncStatus,
        lastError: null,
        activeSnapshotId: snapshotId,
        totalBreeds: normalizedBreeds.length,
        totalGroups: groups.length,
      });

      emit({
        status: finalSyncStatus,
        receivedBreeds: normalizedBreeds.length,
        receivedGroups: groups.length,
        message:
          finalSyncStatus === 'partial'
            ? 'Catalog saved with partial updates.'
            : 'Offline library up to date.',
        error: null,
      });

      // Pre-cache primary thumbnails in the background without blocking UI catalog readiness.
      if (this.imageCache) {
        const thumbUrls = normalizedBreeds
          .map((b) => b.images[0]?.thumb ?? null)
          .filter((u): u is string => Boolean(u));
        void this.imageCache.preCachePrimaryThumbnails(thumbUrls, signal).catch(() => {});
      }

      return {
        totalBreeds: normalizedBreeds.length,
        totalGroups: groups.length,
        snapshotId,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Synchronization failed';
      const isOfflineError =
        error instanceof ApiError && (error.kind === 'network' || error.kind === 'timeout');

      emit({
        status: isOfflineError ? 'offline' : 'failed',
        error: message,
        message: isOfflineError
          ? "You're offline. Showing saved breeds."
          : "Couldn't update breeds. Your saved library is still available.",
      });

      try {
        await this.repository.markRunStatus(runId, 'failed', message);
        await this.repository.setSyncMetadata({
          lastAttemptAt: Date.now(),
          lastSyncStatus: isOfflineError ? 'offline' : 'failed',
          lastError: message,
        });
      } catch {
        // Metadata write error must not mask primary sync error
      }

      throw error;
    }
  }
}
