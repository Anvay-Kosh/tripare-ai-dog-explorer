# Offline-First Synchronization Strategy (`docs/SYNC_STRATEGY.md`)

## 1. Startup Sequence (`src/app/_layout.tsx` → `SyncStarter`)

1. **Immediate Cached Render:** `DatabaseProvider` opens SQLite (`tripare.db`) and runs `runDatabaseMigrations()` (`PRAGMA user_version = 2`). TanStack Query hooks immediately query `active_dataset` so cached breeds and thumbnails render with zero network dependency (`704 ms` measured Android cached cold start).
2. **Crash Recovery (`SyncRecovery`):** On startup, `syncService.recoverInterruptedRun()` transitions any leftover `in_progress` rows in `sync_runs` (caused by process termination mid-sync) to `abandoned` and purges unpromoted `staging` snapshot rows so partial syncs never surface to UI.
3. **Freshness Check:** If `isOnline` is true (`NetworkProvider`), `SyncStarter` checks `needsInitialSync()` or `isDataStale()` (`> 24h` threshold). Freshly synced devices skip unnecessary network work.

---

## 2. Atomic Staging Sync Sequence (`SyncOrchestrator.execute`)

```mermaid
sequenceDiagram
    participant UI as Expo Router / TanStack Query
    participant Sync as SyncOrchestrator
    participant API as Dog API v2
    participant DB as SQLite (tripare.db)
    participant Img as ImageCacheService

    UI->>Sync: runSync(reason)
    Sync->>DB: createRun("in_progress", snap-TS)
    Sync->>API: GET /groups?page[size]=50 (9 groups)
    loop Pages 1..N (next != null)
        Sync->>API: GET /breeds?page[number]=p&page[size]=48
        Sync-->>UI: emit progress (received/expected)
    end
    Sync->>Sync: enrichIncompleteBreeds (if !detailComplete)
    Sync->>Sync: validateSynchronizedDataset()
    Sync->>DB: BEGIN TRANSACTION -> stageSnapshot(snap-TS)
    Sync->>DB: activateSnapshot(snap-TS) + rebuild breeds_fts
    Sync->>DB: cleanupObsoleteSnapshots (favorites untouched!)
    Sync-->>UI: invalidate breeds, groups, sync.meta queries
    Sync->>Img: preCachePrimaryThumbnails (283 WebPs ~6MB)
```

---

## 3. Why Immutable Snapshots Instead of Direct `UPSERT` / `DELETE`?

- **Zero Partial-Sync UI Torn Reads:** Writing into `snap-<timestamp>` means the active UI continues reading a complete, internally consistent `active_snapshot_id` throughout slow or flaky downloads.
- **Zero Favorite / History Loss:** User tables (`favorites`, `recently_viewed`) live outside `snapshot_id`, keyed solely by `breed_id`, so swapping snapshots or purging stale catalogs never erases user bookmarks.
- **Graceful Network Failure:** On HTTP timeout, `429`, malformed schema, or connection drop midway through page 4 of 6, `SyncOrchestrator` rolls back/marks the run failed, preserves the previous `active_snapshot_id`, updates `sync_metadata.last_error`, announces politely to screen readers (`AccessibilityInfo`), and surfaces a retryable `SyncErrorBanner` without disturbing cached browsing.
