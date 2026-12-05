# Offline-First Synchronization Strategy (`docs/SYNC_STRATEGY.md`)

## 1. Startup Sequence (`src/app/_layout.tsx`)

1. Initialize SQLite (`DatabaseProvider`) and run migrations (`PRAGMA user_version = 2`).
2. Render cached UI immediately from `active_dataset` without blocking on network requests.
3. Run `SyncRecovery.recoverInterruptedRuns()` to mark any crashed `in_progress` sync runs as `abandoned` and purge unpromoted `staging` snapshots.
4. Check connectivity (`NetworkProvider`). Trigger `SyncService.runSync()` only if no active snapshot exists (`needsInitialSync`) or `lastSuccessfulSyncAt` exceeds **24 hours** (`FOREGROUND_REVALIDATION_MS`).

## 2. Sync Pipeline (`src/services/sync/SyncOrchestrator.ts`)

1. **Checking:** Create `sync_runs` row and new `snap-<timestamp>` staging ID.
2. **Downloading:** Fetch all 9 groups (`GET /groups?page[size]=50`), then traverse all breed pages dynamically (`page[size]=48`) updating progress listeners.
3. **Enrichment (`DetailEnrichmentPool`):** Inspect `detailComplete`. Any incomplete records are enriched via `GET /breeds/:id` in a bounded pool (concurrency `4`, minimum `250ms` interval) respecting the 300 req/min rate limit.
4. **Validating (`SyncValidator`):** Verify non-empty groups and breeds, unique IDs, detail completeness, and group relationship integrity.
5. **Committing:** Write all rows inside an atomic SQLite transaction (`stageSnapshot`), switch `active_dataset` + rebuild `breeds_fts` (`activateSnapshot`), remove stale snapshots (`cleanupSnapshots`), and update `sync_metadata`.
6. **Background Thumbnail Pre-Cache:** Enqueue primary `thumb` downloads (`~20 KB` WebP × 283 ≈ 6 MB) in `ImageCacheService` without blocking UI availability.

## 3. Failure & Recovery Guarantees

- **Failed Refresh:** Active snapshot, search index, and favorites remain 100% intact; UI shows non-blocking `SyncErrorBanner`.
- **Network Restoration:** `NetworkProvider` observes offline → online transitions and revalidates only when initial data is missing or stale.
- **Process Kill Mid-Sync:** Staging data never leaks into `active_dataset`; next boot abandons the incomplete run and cleans partial staging rows.
