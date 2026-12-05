import type { BreedRepository } from '@/database/repositories/BreedRepository';

export class SyncRecovery {
  constructor(private readonly repository: BreedRepository) {}

  async recoverInterruptedRuns(): Promise<number> {
    const staleRuns = await this.repository.findStaleRuns();
    for (const run of staleRuns) {
      await this.repository.markRunStatus(
        run.runId,
        'abandoned',
        'Interrupted by application restart before completion.',
      );
    }

    const activeSnapshotId = await this.repository.getActiveSnapshotId();
    if (activeSnapshotId) {
      await this.repository.cleanupOldSnapshots(activeSnapshotId);
    }

    return staleRuns.length;
  }
}
