# Tripare AI — Offline-First Dog Breed Explorer

**Tripare** is a production-grade, offline-first mobile dog encyclopedia built with **Expo SDK 58**, **React Native**, **TypeScript (strict)**, **SQLite (FTS5)**, **TanStack Query**, and a **single Zustand root store with slices**. It synchronizes all **283 dog breeds**, **9 kennel groups**, **11 numeric trait scores**, and **2,354 attributed photographs** from Dog API v2 so users can browse, search, filter, and inspect every breed seamlessly—online or in airplane mode.

---

## 1. Main Features

- **Light-First Warm Ivory Editorial Design:** Default warm Ivory (`#F7F5EF`) surface with Deep Forest Green (`#183C32`) primary actions and Terracotta (`#D97757`) accents, plus an independently tuned Dark theme (`#141A17`) selectable in Settings (`Light` | `Dark` | `System`).
- **Offline-First SQLite + FTS5 Engine:** Normalized schema with immutable staging snapshots, atomic snapshot promotion, interrupted sync recovery, and full-text search across breed names, alternate names, and descriptions.
- **Multi-Dimensional Filtered Discovery:** Combine debounced FTS5 search with OR-within-category / AND-across-category filters for **Breed Group**, **Adult Size** (Small, Medium, Large, Giant), **Coat** (Short, Medium, Long, Wire), **Hypoallergenic status**, and **1–5 Trait thresholds**, plus sorting (`Name`, `Lifespan`, `Weight`) and Grid/List switching.
- **Complete Breed Profiles (`Overview` | `Traits` | `Gallery`):**
  - **Overview:** Description, life expectancy, male/female weight and height ranges, origin (country/region/era), coat type/length/colors, alternate names, kennel club recognition, and clickable sources.
  - **Traits:** Visual 1–5 trait scales (with neutral interpretations), daily exercise duration in minutes, and temperament tags.
  - **Gallery & Attribution:** Full-screen swipeable viewer with adjacent image prefetching and preserved photographer, license, and Wikimedia Commons source attribution.
- **Managed 100 MB Image Cache (`expo-file-system`):** Pre-caches all 283 primary WebP thumbnails (~6 MB total) after initial sync, upgrades detail heroes to `medium`, loads `large` on demand in gallery, and enforces LRU eviction.
- **Persistent Favorites & Storage Controls:** Favorites survive restarts and dataset refreshes; Settings surfaces real SQLite + managed cache sizes and separates clearing image cache from full local data reset.

---

## 2. Screenshots

Running-app simulator/device screenshots are tracked in [DESIGN_REVIEW.md](DESIGN_REVIEW.md) and stored under `docs/screenshots/` once captured on an attached simulator/device (`NOT CAPTURED` in headless CLI).

---

## 3. Technology Stack

| Layer                | Technology                                                                             |
| -------------------- | -------------------------------------------------------------------------------------- |
| Framework            | Expo SDK 58 + React Native 0.88 (New Architecture)                                     |
| Language             | TypeScript 6 (`strict: true`, zero `any`)                                              |
| Navigation           | Expo Router (typed routes in `src/app/`)                                               |
| Remote Orchestration | TanStack React Query v5 (`offlineFirst`)                                               |
| Client UI State      | Single Zustand root store (`useRootStore`) with `themeSlice`, `filterSlice`, `uiSlice` |
| Local Persistence    | Expo SQLite + FTS5 (WebStorage fallback on web)                                        |
| Validation           | Zod v4                                                                                 |
| Virtualized Lists    | Shopify FlashList v2                                                                   |
| Images & Disk Cache  | Expo Image + Expo FileSystem (`Directory` / `File` / `Paths`)                          |
| Motion & Gestures    | React Native Reanimated 4 + Gesture Handler 3 + Expo Haptics                           |
| Typography & Icons   | Locally bundled Manrope & DM Sans (SIL OFL) + Lucide Icons                             |
| Testing              | Jest 30 + React Native Testing Library + Maestro E2E                                   |

---

## 4. Requirements

- **Node.js** `>= 20` (tested on `v22.23.3`)
- **pnpm** `>= 10` (tested on `12.10.1`)
- **Xcode** (for iOS builds) / **Android Studio + SDK** (for Android builds)

---

## 5. Installation & Quick Start

```bash
git clone <repo-url>
cd tripare-ai-dog-explorer
cp .env.example .env
pnpm install
```

Run on device or simulator:

```bash
pnpm android   # Run native Android build
pnpm ios       # Run native iOS build
pnpm start     # Start Expo Metro dev server
```

> **Note:** Dog API v2 requires no API key. `.env.example` contains only optional configuration (`EXPO_PUBLIC_DOG_API_BASE_URL` and `EXPO_PUBLIC_IMAGE_CACHE_MAX_MB`).

---

## 6. Development Commands

| Command               | Purpose                                        |
| --------------------- | ---------------------------------------------- |
| `pnpm start`          | Start Expo development server                  |
| `pnpm android`        | Build & launch on Android                      |
| `pnpm ios`            | Build & launch on iOS                          |
| `pnpm typecheck`      | Run strict TypeScript check (`tsc --noEmit`)   |
| `pnpm lint`           | Run ESLint (`eslint .`)                        |
| `pnpm format`         | Format codebase with Prettier                  |
| `pnpm format:check`   | Check Prettier formatting                      |
| `pnpm test`           | Run Jest & React Native Testing Library suites |
| `pnpm test:coverage`  | Run tests with coverage report                 |
| `pnpm test:e2e`       | Run Maestro offline/online E2E flow            |
| `pnpm analyze:bundle` | Export bundle and measure JS/asset sizes       |

---

## 7. Architecture Overview & Data Flow

Tripare follows a four-layer architecture (**Presentation → Application → Domain → Infrastructure**) documented in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md):

```mermaid
flowchart LR
    API["Dog API v2"] -->|Zod + Normalizer| SYNC["SyncOrchestrator"]
    SYNC -->|Immutable Staging Snapshot| DB[("SQLite + FTS5")]
    CDN["images.dogapi.dog"] -->|100 MB LRU Cache| IMG["ImageCacheService"]
    IMG --> DB
    DB -->|Typed Projections| TQ["TanStack Query"]
    STORE["Zustand useRootStore"] --> UI["Expo Router Screens"]
    TQ --> UI
```

---

## 8. SQLite, Offline-First Sync & Image Cache Strategy

- **SQLite Immutable Snapshots ([docs/DATABASE.md](docs/DATABASE.md)):** Every sync writes into a staging `snapshot_id`, validates completeness and group foreign keys, atomically flips `active_dataset` + rebuilds `breeds_fts`, and deletes obsolete snapshots. User `favorites` and `recently_viewed` live outside snapshots so they survive every update.
- **Synchronization ([docs/SYNC_STRATEGY.md](docs/SYNC_STRATEGY.md)):** Startup renders cached SQLite immediately, runs `SyncRecovery` to abandon crashed runs, and triggers background sync only if no snapshot exists or data is older than 24 hours. Dynamic pagination follows `meta.pagination.next` across all pages.
- **Image Caching:** List cards load ~20 KB WebP `thumb` images (283 primary thumbnails pre-cached on initial sync ≈ 6 MB). Detail screens upgrade to `medium` (~61 KB); gallery loads `large` (~191 KB) with `±1` prefetch under a 100 MB LRU budget.

---

## 9. Testing & Performance

- **Automated Tests ([docs/TESTING.md](docs/TESTING.md)):** `pnpm test` executes 5 Jest/RNTL suites covering API schemas/pagination/404 handling, domain classification/filter logic, snapshot isolation & recovery, LRU image eviction, and Zustand store + UI components.
- **Performance ([docs/PERFORMANCE.md](docs/PERFORMANCE.md)):** Documents payload-richness trade-offs (`BreedCardModel` vs full `Breed`), measured bundle/asset sizes, and profiling methodology. Native runtime FPS and RAM benchmarks are marked `NOT MEASURED` until executed on a simulator/device.

---

## 10. Limitations & Known Issues

- Web builds fall back to `WebStorageAdapter` (`AsyncStorage`) because `expo-sqlite` async native bindings target iOS and Android.
- Background sync relies on foreground/connectivity restoration (`NetworkProvider`); OS-scheduled background fetch when app is terminated is best-effort.
- Native Android/iOS runtime profiling and Maestro E2E verification require an attached emulator/simulator (`NOT RUN` in headless CLI).

---

## 11. API Attribution & Open-Source Licenses

- **Breed Data & Photography Credits:** [Dog API v2](https://dogapi.dog/docs/api-v2) and respective Wikimedia Commons photographers under CC0, CC BY, and CC BY-SA licenses (preserved per image in the app's Gallery Attribution sheet).
- **Fonts:** [Manrope](assets/fonts/licenses/Manrope-OFL.txt) and [DM Sans](assets/fonts/licenses/DMSans-OFL.txt) under the SIL Open Font License (OFL 1.1).
- **Dependencies:** Licensed under MIT / Apache-2.0 / BSD open-source licenses (`package.json`).

---

## 12. Engineering Documentation Index

- [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md)
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
- [docs/UI_UX_SPEC.md](docs/UI_UX_SPEC.md)
- [docs/MOTION_DESIGN.md](docs/MOTION_DESIGN.md)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/DECISIONS.md](docs/DECISIONS.md)
- [docs/DATABASE.md](docs/DATABASE.md)
- [docs/API_AUDIT.md](docs/API_AUDIT.md)
- [docs/API_CONTRACT.md](docs/API_CONTRACT.md)
- [docs/SYNC_STRATEGY.md](docs/SYNC_STRATEGY.md)
- [docs/PERFORMANCE.md](docs/PERFORMANCE.md)
- [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md)
- [docs/TESTING.md](docs/TESTING.md)
- [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md)
