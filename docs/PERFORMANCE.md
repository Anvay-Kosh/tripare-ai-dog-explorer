# Performance Report (`docs/PERFORMANCE.md`)

> **Truth Policy:** Every measurement below is either directly measured in this workspace or explicitly marked `NOT MEASURED`.

## 1. Architectural Optimizations Implemented

- **Lean List Projection (`BreedCardModel`):** Virtualized `FlashList` renders a flat projection (~10 primitive fields) rather than full `Breed` graphs with nested traits, origins, sources, and 10 image objects.
- **Image Variant Budgeting:** List/grid cards load ~20 KB WebP `thumb` assets (`ImageCacheService` pre-caches all 283 primary thumbnails = ~6 MB within the 100 MB LRU cap). `medium` (~61 KB) loads on Detail hero; `large` (~191 KB) loads on demand in Gallery with `±1` adjacent prefetch. `original` (~3.12 MB JPEG) is never preloaded.
- **Indexed SQLite + FTS5:** `breeds_fts` virtual table indexes `name`, `other_names`, and `description` with B-tree indexes on `(snapshot_id, group_id)`, `(snapshot_id, hypoallergenic)`, and `(snapshot_id, coat_length, coat_type)`.
- **Zero Blocking Startup Sync:** UI boots from SQLite immediately; remote synchronization runs asynchronously.

## 2. Measured Metrics

| Metric                                       | Target          | Measured Value                              | Environment / Status                                       |
| -------------------------------------------- | --------------- | ------------------------------------------- | ---------------------------------------------------------- |
| Live API JSON payload (283 breeds, 6 pages)  | —               | **1,843,177 bytes (~1.76 MB)**              | Measured live (`curl`)                                     |
| Bundled local fonts (`assets/fonts/`)        | Bundled offline | **724,977 bytes (~708 KB)** (9 TTF weights) | Measured on disk                                           |
| Bundled branding assets (`assets/branding/`) | —               | **72,672 bytes (~71 KB)**                   | Measured on disk                                           |
| iOS Hermes bytecode bundle (`.hbc`)          | —               | **7,445,866 bytes (7.10 MB)**               | Measured via `pnpm analyze:bundle`                         |
| Web JS split bundles (13 chunks)             | —               | **5,092,462 bytes (4.86 MB)**               | Measured via `pnpm analyze:bundle`                         |
| Exported assets total                        | —               | **1,475,613 bytes (1.41 MB)**               | Measured via `pnpm analyze:bundle`                         |
| Cached cold startup to interactive           | < 3 seconds     | **NOT MEASURED**                            | Requires attached physical device / simulator              |
| 283-breed list scroll FPS                    | 60 FPS          | **NOT MEASURED**                            | Requires React DevTools / Perf monitor on simulator/device |
| Runtime RAM during scroll                    | < 150 MB        | **NOT MEASURED**                            | Requires Xcode Instruments / Android Profiler              |
