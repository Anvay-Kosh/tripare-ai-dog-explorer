# Database Design (`docs/DATABASE.md`)

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    dataset_snapshots ||--o{ active_dataset : points_to
    dataset_snapshots ||--o{ breed_groups : contains
    dataset_snapshots ||--o{ breeds : contains
    breeds ||--|| breed_traits : has
    breeds ||--o{ breed_images : has
    breeds ||--o{ breed_sources : cites
    breeds ||--o{ favorites : bookmarked_by_id
    breeds ||--o{ recently_viewed : viewed_by_id
```

## 2. Tables (`src/database/schema/tables.ts`)

- **`dataset_snapshots`:** Tracks `snapshot_id`, `created_at`, `completed_at`, `total_expected_records`, `total_received_records`, `total_complete_details`, `total_groups`, `status` (`staging | ready | failed | abandoned`), and `validation_status` (`pending | valid | partial | invalid`).
- **`active_dataset`:** Singleton row (`singleton_id = 1`) holding `active_snapshot_id`.
- **`breeds`:** Composite PK `(snapshot_id, breed_id)`. Stores measurements, origin, coat (`coat_type`, `coat_length`, `coat_colors`), `group_id`, `other_names`, `recognized_by`, `detail_complete`. Indexed on `(snapshot_id, name)`, `(snapshot_id, group_id)`, `(snapshot_id, hypoallergenic)`, `(snapshot_id, coat_length, coat_type)`.
- **`breed_groups`:** Composite PK `(snapshot_id, group_id)`.
- **`breed_traits`:** Composite PK `(snapshot_id, breed_id)` storing all 11 numeric traits + `temperament` JSON array.
- **`breed_images`:** Composite PK `(snapshot_id, image_id)` preserving `original_url`, `thumb_url`, `medium_url`, `large_url`, `author`, `license`, `license_url`, `source`, `source_url`, `sort_order`.
- **`breed_sources`:** Composite PK `(snapshot_id, source_id)`.
- **`favorites` & `recently_viewed`:** User-owned tables keyed by `breed_id` outside `snapshot_id` so they survive every dataset refresh.
- **`sync_runs` & `sync_metadata`:** Track run progress, interrupted run recovery, and last sync timestamp.
- **`image_cache`:** Tracks `image_url`, `local_path`, `variant`, `file_size_bytes`, `cached_at`, `last_accessed_at`, `download_status`.
- **`breeds_fts`:** Conditional FTS5 virtual table over `(breed_id UNINDEXED, name, other_names, description)` with automatic runtime fallback to parameterized SQL `LIKE` if FTS5 is unsupported.

## 3. Migrations & Snapshot Promotion

`runDatabaseMigrations()` (`src/database/migrations/migrations.ts`) uses `PRAGMA user_version = 2` (upgrading legacy v1 tables while preserving user `favorites` and `recently_viewed`). New syncs write into `snap-<timestamp>`, validate, atomically update `active_dataset` + `breeds_fts`, and delete obsolete snapshots afterward.
