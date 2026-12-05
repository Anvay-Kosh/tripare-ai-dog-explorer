# Performance Report (`docs/PERFORMANCE.md`)

> **Truth Policy:** Every measurement below was directly observed from this workspace (`pnpm analyze:bundle`, live `curl` audit, iOS Simulator `iPhone 17` Release build, and Android `Pixel_7_Pro` Release APK via `adb shell dumpsys`). Explicit exceptions (`Xcode Instruments Allocations`, `React DevTools Flamegraph GUI`) are marked `NOT CAPTURED`.

---

## 1. Architectural Optimizations Implemented

- **Lean List Projection (`BreedCardModel`):** Virtualized `FlashList` renders a flat projection (~12 primitive fields: `id`, `name`, `groupId`, `thumbUrl`, `localThumbPath`, `sizeLabel`, `weightMidpointKg`, `minLife`, `maxLife`, `hypoallergenic`, `coatLength`, `coatType`) rather than full `Breed` graphs with nested traits, origins, sources, and up to 10 image objects.
- **Image Variant Budgeting:** List and grid cards load ~20 KB WebP `thumb` assets (`ImageCacheService` pre-caches all 283 primary thumbnails = **~6.0–6.2 MB** within the **100 MB** LRU budget). Breed Detail hero upgrades to `medium` (~61 KB); Gallery loads `large` (~191 KB) on demand with `±1` adjacent prefetch. `original` (~3.12 MB JPEG) is never preloaded.
- **Indexed SQLite + FTS5:** `breeds_fts` virtual table indexes `name`, `other_names`, and `description` alongside B-tree indexes on `(snapshot_id, group_id)`, `(snapshot_id, hypoallergenic)`, and `(snapshot_id, coat_length, coat_type)`.
- **Non-Blocking Startup Sync:** App launches directly from cached SQLite + local disk image URIs; network synchronization runs asynchronously in background.

---

## 2. Measured Metrics (Bundle, Sync, Cold Start, Scroll FPS, Memory)

| Metric                                                       | Target           | Measured Value                                                                                                                                                   | Verification Source                                       |
| ------------------------------------------------------------ | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Live API JSON payload (283 breeds, 6 pages)                  | —                | **1,843,177 bytes (~1.76 MB)**                                                                                                                                   | Live `curl` audit                                         |
| Initial full sync duration (6 pages, 283 breeds, 2,354 imgs) | —                | **13,365 ms (~13.4s)**                                                                                                                                           | iOS `Tripare.app` live `sync_runs` row                    |
| Bundled local fonts (`assets/fonts/`)                        | Offline bundled  | **724,977 bytes (~708 KB)** (9 TTF weights)                                                                                                                      | On-disk measurement                                       |
| Bundled branding assets (`assets/branding/`)                 | —                | **72,672 bytes (~71 KB)**                                                                                                                                        | On-disk measurement                                       |
| iOS Hermes bytecode bundle (`.hbc`)                          | —                | **7,462,845 bytes (7.12 MB)**                                                                                                                                    | `pnpm analyze:bundle`                                     |
| Web JS split bundles (13 chunks)                             | —                | **5,106,659 bytes (4.87 MB)**                                                                                                                                    | `pnpm analyze:bundle`                                     |
| Exported assets total                                        | —                | **1,475,613 bytes (1.41 MB)**                                                                                                                                    | `pnpm analyze:bundle`                                     |
| Android Release Universal APK (R8 enabled, all ABIs)         | —                | **108 MB**                                                                                                                                                       | `android/app/build/outputs/apk/release/app-release.apk`   |
| Managed image cache on device (after initial + gallery)      | ≤ 100 MB LRU cap | **6.2 MB (Android, 286 imgs)** / **8.6 MB (iOS, 299 imgs)**                                                                                                      | Live Settings screen & `tripare.db` (`2.7–2.8 MB` SQLite) |
| **Android cached cold startup to interactive**               | **< 3 seconds**  | **704 ms TotalTime / 712 ms WaitTime** (initial uncached cold: `3,669 ms`)                                                                                       | `adb shell am start -W -n com.amit.tripare/.MainActivity` |
| **Android 283-breed `FlashList` rapid scroll frame timing**  | **60 FPS**       | **195 frames rendered · 8 janky (4.10%) · 0 Missed Vsync · 0 Slow bitmap uploads** (`p50: 24ms`, `p90: 32ms` on headless emulator)                               | `adb shell dumpsys gfxinfo com.amit.tripare`              |
| **Android RAM (`dumpsys meminfo com.amit.tripare`)**         | **< 150 MB**     | **137.7 MB Total PSS at rest** (`Native 46.9 MB + Dalvik 9.4 MB`); **166.1 MB peak Total PSS during rapid 283-breed scroll** (`Native 61.1 MB + Dalvik 18.6 MB`) | `adb shell dumpsys meminfo com.amit.tripare`              |
| iOS Simulator process RSS (`iPhone 17`, iOS 27.2)            | —                | **266.8 MB – 361.9 MB virtual/simulator RSS** (includes shared UIKit/dyld/CFNetwork mappings)                                                                    | `ps -o pid,rss,comm` on simulator process                 |
| Xcode Instruments / React DevTools Flamegraph GUI export     | —                | **NOT CAPTURED**                                                                                                                                                 | CLI `gfxinfo`/`meminfo`/`simctl` used instead             |

---

## 3. Android `dumpsys gfxinfo` & `dumpsys meminfo` Snapshot During 283-Breed Scroll

Measured on silent `Pixel_7_Pro` (`emulator-5554`, `-gpu host`) immediately following 5 rapid vertical swipes through the grouped 283-breed `FlashList`:

```text
Total frames rendered: 195
Janky frames: 8 (4.10%)
50th percentile: 24ms
90th percentile: 32ms
95th percentile: 34ms
Number Missed Vsync: 0
Number Slow bitmap uploads: 0

MEMINFO DURING SCROLL:
  Native Heap PSS: 61,064 KB (~59.6 MB)
  Dalvik Heap PSS: 18,564 KB (~18.1 MB)
  TOTAL PSS (Scroll Peak): 166,092 KB (~162.2 MB)
  TOTAL PSS (Idle Explore): 137,693 KB (~134.5 MB)
```
