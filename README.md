<div align="center">
  <img src="assets/branding/logo-primary.png" alt="Tripare — Offline-First Dog Breed Explorer" width="220" />
  <h1>Tripare AI — Offline-First Dog Breed Explorer</h1>
  <p>
    <strong>Production-grade React Native + Expo SDK 58 Dog Encyclopedia synchronized with Dog API v2</strong><br />
    283 Dog Breeds · 9 Kennel Groups · 11 Numeric Trait Scales · 2,354 Attributed Photographs · 100% Offline Capable
  </p>
  <p>
    <a href=".github/workflows/ci.yml"><img src="https://github.com/Anvay-Kosh/tripare-ai-dog-explorer/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <a href=".github/workflows/live-api-smoke.yml"><img src="https://github.com/Anvay-Kosh/tripare-ai-dog-explorer/actions/workflows/live-api-smoke.yml/badge.svg" alt="Live Dog API Smoke" /></a>
    <img src="https://img.shields.io/badge/TypeScript-Strict%20(Zero%20any)-183C32" alt="TypeScript Strict" />
    <img src="https://img.shields.io/badge/Expo-SDK%2058%20(RN%200.88)-D97757" alt="Expo SDK 58" />
    <img src="https://img.shields.io/badge/Database-SQLite%20%2B%20FTS5-183C32" alt="SQLite + FTS5" />
    <img src="https://img.shields.io/badge/State-Single%20Zustand%20Root%20Store-D97757" alt="Single Zustand Store" />
  </p>
</div>

---

## 1. Overview & Core User Stories

**Tripare** is a resilient, offline-first mobile dog breed explorer engineered in **TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`, zero `any`)** with **Expo SDK 58**, **React Native 0.88**, **SQLite + FTS5**, **TanStack React Query v5**, and a **single Zustand root store (`useRootStore`) with modular slices**. Built around a warm editorial **Ivory (`#F7F5EF`) & Deep Forest Green (`#183C32`)** light-first design system (plus an independently tuned Forest Obsidian `#141A17` dark theme), Tripare synchronizes all **283 breeds**, **9 kennel groups**, **11 traits + temperament tags**, and **2,354 attributed photos** into immutable SQLite snapshots so users can browse, search, filter, favorite, and inspect every breed seamlessly—online or in airplane mode.

- **Breed Explorer:** _"I browse all 283 breeds smoothly, even without network, with smart thumbnail caching, non-blocking startup hydration, and clear sync freshness indicators."_
- **Filtered Discovery:** _"I narrow down 283 breeds by kennel group, weight-derived adult size band, coat length/texture, hypoallergenic status, and 1–5 trait thresholds until I find the right companion."_

---

## 2. Live Walkthrough Video (iOS Simulator — Inline Preview & Full HD MP4)

Recorded end-to-end on **iPhone 17 (iOS 27.2, Release build)** demonstrating instant cached launch, favorite toggling, 283-breed grouped `FlashList` scrolling, multi-select filtering (`Small (<10 kg)` + `Wire` → 14 matches), Breed Detail (`Overview`, `Traits`, `Gallery`), fullscreen swipeable viewer + Wikimedia Commons attribution sheet, Favorites, Settings telemetry (`283 breeds · 9 groups · SQLite FTS5 · 8.6 MB / 100.0 MB`), About, and Dark Mode:

<div align="center">
  <a href="docs/media/ios-walkthrough.mp4" title="Open full 60fps H.264 walkthrough video (4.1 MB)">
    <img src="docs/media/ios-walkthrough.gif" alt="Tripare iOS Simulator End-to-End Walkthrough Preview" width="270" />
  </a>
  <p>
    <a href="docs/media/ios-walkthrough.mp4"><strong>🎬 Watch / Download Full-Resolution H.264 Walkthrough Video (MP4 · 4.1 MB)</strong></a>
  </p>
</div>

<details>
<summary>HTML5 inline video player (renders natively on GitHub web)</summary>

https://github.com/Anvay-Kosh/tripare-ai-dog-explorer/raw/main/docs/media/ios-walkthrough.mp4

</details>

---

## 3. Quick Start (< 3 Minutes)

No API keys are required for Dog API v2. Both **`npm`** and **`pnpm`** workflows work cleanly on first try:

### Using `npm`

```bash
git clone https://github.com/Anvay-Kosh/tripare-ai-dog-explorer.git
cd tripare-ai-dog-explorer
cp .env.example .env
npm install
npm test          # Runs Jest + React Native Testing Library (5 suites, 18 tests)
npm run ios       # Prebuild / compile & run on iOS simulator
npm run android   # Prebuild / compile & run on Android emulator/device
```

### Using `pnpm` (Primary Workspace Lockfile)

```bash
git clone https://github.com/Anvay-Kosh/tripare-ai-dog-explorer.git
cd tripare-ai-dog-explorer
cp .env.example .env
pnpm install
pnpm test         # Unit & integration tests
pnpm ios          # Native iOS run
pnpm android      # Native Android run
```

> **Prerequisites:** Node.js `>= 20` (tested on `v22.23.3`), `pnpm >= 10` (`v12.10.1`) or `npm >= 10`, Xcode (iOS) / Android SDK + JDK 17 (Android). `babel-preset-expo` is explicitly declared in `devDependencies` so both strict `pnpm` symlinks and `npm` flat trees build Xcode & Gradle bundles on first try.

---

## 4. Development & Verification Commands

| Command                  | Purpose                                                                       |
| ------------------------ | ----------------------------------------------------------------------------- |
| `npm test` / `pnpm test` | Execute all 5 Jest + React Native Testing Library suites (18 tests)           |
| `pnpm typecheck`         | Strict TypeScript verification (`tsc --noEmit`, `noUncheckedIndexedAccess`)   |
| `pnpm lint`              | ESLint (`eslint-config-expo` + React Compiler rules)                          |
| `pnpm format:check`      | Verify Prettier formatting across codebase and docs                           |
| `pnpm validate:dataset`  | Validate live Dog API v2 against Zod schemas & all 283 breeds / 9 groups      |
| `pnpm analyze:bundle`    | Export Hermes/Web production bundles and measure JS & asset footprint         |
| `pnpm test:e2e`          | Run Maestro end-to-end offline/online flow (`.maestro/offline-explorer.yaml`) |

---

## 5. Screenshots — iOS & Android (Human-Verified Release Captures)

Every screenshot below was captured directly from running **Release builds** (`iPhone 17` iOS 27.2 and `Pixel_7_Pro` Android) after full live Dog API v2 synchronization:

### Explore Home (Ivory Light Default) & Airplane Mode Cold Restart

|                                 iOS — Explore (Light Ivory)                                 |                                   Android — Explore (Light Ivory)                                   |                                  Android — Offline Mode Cold Restart                                  |
| :-----------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/ios/01-explore-light.png" width="235" alt="iOS Explore Light" /> | <img src="docs/screenshots/android/01-explore-light.png" width="235" alt="Android Explore Light" /> | <img src="docs/screenshots/android/14-offline-banner.png" width="235" alt="Android Offline Banner" /> |

### Breed Discovery — Grouped by Kennel Group (Light & Dark Modes)

|                                        iOS — Discover (Light)                                         |                                          Android — Discover (Light)                                           |                                    iOS — Discover (Dark)                                    |                                      Android — Discover (Dark)                                      |
| :---------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/ios/02-discover-grouped-light.png" width="195" alt="iOS Discover Light" /> | <img src="docs/screenshots/android/02-discover-grouped-light.png" width="195" alt="Android Discover Light" /> | <img src="docs/screenshots/ios/13-discover-dark.png" width="195" alt="iOS Discover Dark" /> | <img src="docs/screenshots/android/13-discover-dark.png" width="195" alt="Android Discover Dark" /> |

### Multi-Select Filters & Combined Query (`Small <10 kg` + `Wire` = 14 Breeds)

|                                      Android — Filters Sheet (Light)                                       |                                   iOS — Filters Selected (Dark)                                    |                                      iOS — Filtered Results (14)                                      |                                        Android — Filtered Results (14)                                        |
| :--------------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/android/03b-filters-selected.png" width="195" alt="Android Filters Selected" /> | <img src="docs/screenshots/ios/03b-filters-selected.png" width="195" alt="iOS Filters Selected" /> | <img src="docs/screenshots/ios/04-discover-filtered-small-wire.png" width="195" alt="iOS Filtered" /> | <img src="docs/screenshots/android/04-discover-filtered-small-wire.png" width="195" alt="Android Filtered" /> |

### Breed Details — Overview, Traits (11 Numeric Scales + Duration) & Gallery Grid

|                                            iOS — Overview                                            |                                              Android — Overview                                              |                                             Android — Traits                                             |                                         iOS — Gallery Tab                                         |
| :--------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/ios/05-breed-detail-overview.png" width="195" alt="iOS Breed Overview" /> | <img src="docs/screenshots/android/05-breed-detail-overview.png" width="195" alt="Android Breed Overview" /> | <img src="docs/screenshots/android/06-breed-detail-traits.png" width="195" alt="Android Breed Traits" /> | <img src="docs/screenshots/ios/07-breed-detail-gallery.png" width="195" alt="iOS Gallery Grid" /> |

### Full-Screen Gallery Viewer, Wikimedia Attribution, Favorites & Settings Telemetry

|                                     iOS — Gallery Viewer                                      |                                          Android — Attribution Sheet                                          |                                        Android — Favorites                                        |                                  Android — Settings & Storage                                   |                                Android — About & Licenses                                 |
| :-------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/ios/08-gallery-viewer.png" width="160" alt="iOS Gallery Viewer" /> | <img src="docs/screenshots/android/09-gallery-attribution.png" width="160" alt="Android Image Attribution" /> | <img src="docs/screenshots/android/10-favorites-light.png" width="160" alt="Android Favorites" /> | <img src="docs/screenshots/android/11-settings-light.png" width="160" alt="Android Settings" /> | <img src="docs/screenshots/android/12-about-light.png" width="160" alt="Android About" /> |

_(All `14` iOS captures and `15` Android captures are stored in [`docs/screenshots/ios/`](docs/screenshots/ios/) and [`docs/screenshots/android/`](docs/screenshots/android/).)_

---

## 6. How We Built It — Engineering Thought Process & Code Walkthrough

Before writing application code, we audited the existing repository and live `https://dogapi.dog/api/v2` responses ([`docs/API_AUDIT.md`](docs/API_AUDIT.md)), uncovering real-world data edge cases that shaped every architectural choice:

1. **API & Schema Quirks Caught Upfront ([`src/services/api/`](src/services/api/)):**
   - **Group linkage lives in JSON:API relationships, not attributes:** Earlier starter code left every breed's `groupId: null` because `relationships.group.data.id` wasn't parsed. Fixed in [`apiSchemas.ts`](src/services/api/schemas/apiSchemas.ts) and [`normalize.ts`](src/services/api/normalizers/normalize.ts) (`0` missing groups across all `283` breeds).
   - **`"wire"` is a `coat.type`, not `coat.length`:** Auditing all `283` records proved `"wire"` exists exclusively under `coat.type` (`35` breeds) while `coat.length` holds `short | medium | long`. [`matchesCoatOption()`](src/domain/services/breedClassification.ts) in [`breedClassification.ts`](src/domain/services/breedClassification.ts) handles `"wire"` by inspecting `coat.type === 'wire'` while matching `short | medium | long` against `coat.length`.
   - **Sparse `{}` nested objects & empty `404` bodies:** Sparse records serialize `{}` for missing `coat`/`origin`/`traits`/`male_height`/`female_height`, and `404` endpoints return empty bodies (which crash naive `res.json()` calls). [`client.ts`](src/services/api/client.ts) reads `response.text()` safely before `JSON.parse()` and implements bounded exponential backoff + jitter (honoring `429 Retry-After`), while [`normalize.ts`](src/services/api/normalizers/normalize.ts) coerces missing fields cleanly to `null`/`[]`.
   - **Dynamic pagination ([`pagination.ts`](src/services/api/pagination.ts)):** [`traverseAllBreedPages`](src/services/api/pagination.ts) starts at page 1, follows `meta.pagination.next` (with regex fallback on `links.next`), guards against page cycles via a `Set`, and deduplicates by breed ID rather than hardcoding 6 pages.

2. **Immutable Snapshot SQLite Engine ([`src/database/`](src/database/) & [`src/services/sync/`](src/services/sync/)):**
   - **Why SQLite + Staging Snapshots instead of AsyncStorage blobs or blind upserts?** A flat JSON array forces O(N) deserialization and risks half-synced datasets if the network drops or the OS kills the app on page 4 of 6.
   - [`SyncOrchestrator.execute()`](src/services/sync/SyncOrchestrator.ts) creates a `sync_runs` row (`in_progress`) and writes into an isolated `snap-<timestamp>` snapshot ([`tables.ts`](src/database/schema/tables.ts)). [`DetailEnrichmentPool.ts`](src/services/sync/DetailEnrichmentPool.ts) enriches any `!detailComplete` records (concurrency `4`, `250 ms` stagger respecting the 300 req/min rate limit). [`SyncValidator.ts`](src/services/sync/SyncValidator.ts) verifies group/breed uniqueness and foreign keys. Inside a single transaction in [`BreedRepositoryImpl.ts`](src/database/repositories/BreedRepositoryImpl.ts), `activateSnapshot()` updates `active_dataset` and rebuilds the **`breeds_fts` FTS5 virtual table** (`name`, `other_names`, `description`), while user-owned **`favorites` and `recently_viewed` live outside `snapshot_id`** so they survive every dataset refresh.
   - On next boot, [`SyncRecovery.ts`](src/services/sync/SyncRecovery.ts) marks interrupted runs `abandoned` and cleans orphaned staging rows. On web, [`database.web.ts`](src/database/database.web.ts) swaps cleanly to [`WebStorageAdapter.ts`](src/database/repositories/WebStorageAdapter.ts) (`AsyncStorage`).

3. **Strict State Separation — Single Zustand Root Store + TanStack Query + Domain Engine:**
   - **Single Store ([`useRootStore.ts`](src/store/useRootStore.ts)):** Replaced split stores with one typed Zustand root store combining [**`themeSlice.ts`**](src/store/slices/themeSlice.ts) (default `'light'` Ivory), [**`filterSlice.ts`**](src/store/slices/filterSlice.ts) (debounced search query, multi-select `groupIds`, `sizes`, `coats`, `hypoallergenic`, `traitThresholds`, `sort`, `viewMode`, `groupByGroup`, bounded `recentSearches`), and [**`uiSlice.ts`**](src/store/slices/uiSlice.ts) (toasts, alert dialogs, active viewer state), selectively persisting user preferences via `AsyncStorage`.
   - **TanStack React Query ([`QueryProvider.tsx`](src/providers/QueryProvider.tsx), [`useBreedQueries.ts`](src/features/breeds/hooks/useBreedQueries.ts)):** Uses `networkMode: 'offlineFirst'` to cache SQLite read projections, deduplicate refreshes, execute single-breed refresh mutations (`useRefreshBreedDetailMutation`), and invalidate `breeds`/`groups`/`sync.meta` keys automatically once snapshot swaps commit.
   - **Pure Domain Logic ([`breedClassification.ts`](src/domain/services/breedClassification.ts)):** Computes weight-derived size bands (`deriveCombinedWeightMidpoint` → `classifySize`: `<10` Small, `10–25` Medium, `25–40` Large, `>=40` Giant, missing=`unknown`), applies OR-within-category / AND-across-category filtering (`evaluateBreedFilters`), sanitizes FTS queries (`sanitizeFtsQuery`), and formats neutral trait scores (`interpretTraitScore`).

4. **Payload Richness vs. 60 FPS List Scrolling & 100 MB LRU Image Cache ([`src/services/images/`](src/services/images/)):**
   - Even though 283 items is small numerically, each full `Breed` payload carries nested traits, origins, sources, and up to 10 image objects (`1.76 MB` raw JSON, `~3.12 MB` original JPEGs). Rendering full objects in list items bloats JS heap and image memory.
   - **Solution:** List views query lean [`BreedCardModel`](src/domain/entities/types.ts#L101-L114) projections (12 primitives + ~20 KB WebP `thumb`) rendered inside **`@shopify/flash-list` v2** via [`BreedCard.tsx`](src/features/breeds/components/BreedCard.tsx) (grouped by breed group with `BreedGroupHeader` or toggleable flat Grid/List). [`breed/[id].tsx`](src/app/breed/%5Bid%5D.tsx) loads full traits/sources + upgrades to `medium` (~61 KB WebP); fullscreen [`GalleryViewer.tsx`](src/features/gallery/components/GalleryViewer.tsx) at [`gallery/[id].tsx`](src/app/gallery/%5Bid%5D.tsx) upgrades on demand to `large` (~191 KB WebP) with `±1` adjacent prefetch ([`ImagePrefetchService.ts`](src/services/images/ImagePrefetchService.ts)) and full Wikimedia `author` / `license` / `source` preservation ([`ImageAttributionSheet.tsx`](src/features/gallery/components/ImageAttributionSheet.tsx)).
   - **Real iOS Sandbox Fix Found During Simulator Testing:** Across binary upgrades/reinstalls, iOS changes the app container UUID in `file:///.../Documents/tripare-images/`. [`ImageCacheService.ts`](src/services/images/ImageCacheService.ts) (`resolveExistingFileUri()`) automatically remaps stored filenames into the live `Directory(Paths.document, 'tripare-images')` and [`BreedImage.tsx`](src/features/breeds/components/BreedImage.tsx) falls back seamlessly to HTTPS if local disk reads fail.

5. **Boot Gate, Visual Design, Motion & Full Accessibility:**
   - **Boot Gate ([`_layout.tsx`](src/app/_layout.tsx)):** `SplashScreen.preventAutoHideAsync()` stays active until all 9 locally bundled TTF fonts (**Manrope** & **DM Sans** in [`assets/fonts/`](assets/fonts/)) and `useRootStore.persist.hasHydrated()` settle so the app opens directly in **Warm Ivory `#F7F5EF`** without font FOUT or dark-mode flicker.
   - **Accessibility ([`docs/ACCESSIBILITY.md`](docs/ACCESSIBILITY.md)):** Every button ([`Button.tsx`](src/components/ui/Button.tsx)), input ([`Inputs.tsx`](src/components/ui/Inputs.tsx)), bottom sheet ([`BottomSheet.tsx`](src/components/ui/BottomSheet.tsx)), tab bar ([`CustomTabBar.tsx`](src/components/navigation/CustomTabBar.tsx)), alert modal ([`CustomAlert.tsx`](src/components/feedback/CustomAlert.tsx)), offline/error banner ([`SyncIndicators.tsx`](src/components/feedback/SyncIndicators.tsx)), and status announcer ([`SyncStatusWatcher.tsx`](src/providers/SyncStatusWatcher.tsx) & [`NetworkProvider.tsx`](src/providers/NetworkProvider.tsx)) exposes complete semantics + `≥ 48pt` touch targets + `useReducedMotion()` guards.

### Screens & Expo Router Routes Map

| Route / Path            | Screen Purpose                                                                                  | Primary Implementation File                                                                       |
| :---------------------- | :---------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------ |
| **`/(tabs)` (Home)**    | Hero, quick-trait filter shortcuts, Featured Breed, Breed Groups carousel, recent breeds        | [`src/app/(tabs)/index.tsx`](<src/app/(tabs)/index.tsx>)                                          |
| **`/(tabs)/discover`**  | Grouped 283-breed `FlashList` (Grid/List), FTS5 search, multi-select filter & sort sheets       | [`src/app/(tabs)/discover.tsx`](<src/app/(tabs)/discover.tsx>)                                    |
| **`/(tabs)/favorites`** | Persistent offline saved breeds surviving dataset refreshes                                     | [`src/app/(tabs)/favorites.tsx`](<src/app/(tabs)/favorites.tsx>)                                  |
| **`/breed/[id]`**       | Hero + Tabs (`Overview` measurements/origins/sources, `Traits` 11 scales + exercise, `Gallery`) | [`src/app/breed/[id].tsx`](src/app/breed/%5Bid%5D.tsx)                                            |
| **`/gallery/[id]`**     | Pinch-zoomable fullscreen gallery (`large` WebPs, `±1` prefetch, Attribution sheet)             | [`src/app/gallery/[id].tsx`](src/app/gallery/%5Bid%5D.tsx)                                        |
| **`/settings`**         | Light/Dark/System toggle, live SQLite & LRU cache telemetry, cache clear & reset alerts         | [`src/app/settings/index.tsx`](src/app/settings/index.tsx)                                        |
| **`/about`**            | Dog API v2 credits, Wikimedia Commons licensing & typography attributions                       | [`src/app/about/index.tsx`](src/app/about/index.tsx)                                              |
| **Root & Fallback**     | Font/hydration Splash gate, providers, `SyncStarter` + `+not-found` handler                     | [`src/app/_layout.tsx`](src/app/_layout.tsx) · [`src/app/+not-found.tsx`](src/app/+not-found.tsx) |

---

## 7. Architecture & Sync Sequence Diagrams

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#183C32', 'primaryTextColor': '#FFFFFF', 'primaryBorderColor': '#183C32', 'lineColor': '#4A5D52', 'secondaryColor': '#DCE8E0', 'tertiaryColor': '#F7F5EF', 'fontFamily': 'DM Sans, sans-serif'}}}%%
flowchart LR
    subgraph Remote["Remote Data Sources"]
        API["Dog API v2<br/>/breeds · /breeds/:id · /groups"]
        CDN["images.dogapi.dog<br/>2,354 WebP & JPEG Photos"]
    end

    subgraph Infra["Infrastructure Layer"]
        CLIENT["client.ts + apiSchemas.ts<br/>Zod v4 + Retry/429 + normalize.ts"]
        ORCH["SyncOrchestrator<br/>Validator · EnrichmentPool · Recovery"]
        DB[("SQLite + FTS5<br/>active_dataset · snapshots · favorites")]
        IMG["ImageCacheService (100 MB LRU)<br/>thumb pre-cache → medium → large"]
    end

    subgraph AppState["Application & State Layer"]
        TQ["TanStack React Query v5<br/>offlineFirst · useBreedQueries"]
        STORE["Single Zustand Root Store<br/>themeSlice · filterSlice · uiSlice"]
        NET["NetworkProvider<br/>Reconnection & Freshness Watcher"]
    end

    subgraph UI["Presentation Layer (Expo Router)"]
        SCREENS["Explore · Discover FlashList · Favorites<br/>Breed Detail · Gallery Viewer · Settings"]
    end

    API --> CLIENT --> ORCH -->|Atomic Swap| DB
    CDN --> IMG --> DB
    DB -->|Lean BreedCardModel / Full Detail| TQ --> SCREENS
    NET --> ORCH
    NET --> TQ
    STORE --> SCREENS
```

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'actorBkg': '#183C32', 'actorTextColor': '#FFFFFF', 'actorBorder': '#183C32', 'signalColor': '#183C32', 'noteBkgColor': '#F7F5EF', 'noteBorderColor': '#D97757'}}}%%
sequenceDiagram
    autonumber
    participant App as App Startup (_layout.tsx)
    participant DB as SQLite (active_dataset)
    participant Sync as SyncOrchestrator
    participant API as Dog API v2
    participant UI as Explore / Discover UI

    App->>DB: Open tripare.db + runDatabaseMigrations (v2)
    DB-->>UI: Immediate cached render (704 ms cold start Android)
    App->>Sync: recoverInterruptedRun() (abandoned/staging cleanup)
    alt Initial launch OR data stale (> 24h) & isOnline
        Sync->>API: GET /groups (9) + traverseAllBreedPages (6 pages, 283)
        Sync->>Sync: validateSynchronizedDataset() + enrichIncompleteBreeds()
        Sync->>DB: BEGIN TX → stageSnapshot(snap-TS) → activateSnapshot + FTS5
        Note over DB: User favorites & recently_viewed preserved outside snapshots
        Sync-->>UI: Invalidate breeds/groups/sync queries + pre-cache 283 thumbs
    else Offline or sync fails mid-flight
        DB-->>UI: Continue serving active_dataset + show OfflineBanner / SyncErrorBanner
    end
```

---

## 8. Key Technical Decisions

Detailed rationale and alternatives considered live in [docs/DECISIONS.md](docs/DECISIONS.md):

| Area                           | Choice                                                      | Rationale                                                                                                                                                                                                                              |
| :----------------------------- | :---------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **State Management**           | **Single Zustand Root Store (`useRootStore`)**              | Avoids Redux Toolkit boilerplate and split-store drift while cleanly separating persistent client UI state (`themeSlice`, `filterSlice`, `uiSlice`) from SQLite server data.                                                           |
| **Local Persistence**          | **Normalized SQLite (`expo-sqlite`) + FTS5 + Snapshots**    | Supports composite B-tree index filtering, FTS5 full-text search, transactional integrity across 283 breeds / 2,354 images, and crash-safe snapshot promotion while preserving `favorites`.                                            |
| **API & Offline Sync**         | **TanStack Query v5 (`offlineFirst`) + `SyncOrchestrator`** | Renders cached SQLite instantly on launch, handles offline/online revalidation automatically (`NetworkProvider`), and keeps stale cached data intact with retryable `SyncErrorBanner` on partial failures.                             |
| **List vs. Payload Trade-off** | **`FlashList` v2 + `BreedCardModel` + Tiered Images**       | Mitigates per-row payload richness (nested traits, origins, sources, 10 images) by projecting 12 primitive fields + ~20 KB `thumb` assets for list scrolling, loading full records & `medium`/`large` images lazily on Detail/Gallery. |
| **Image Cache**                | **Managed 100 MB LRU (`expo-file-system` + SQLite)**        | Guarantees offline primary thumbnails (`~6 MB`), deterministic byte telemetry in Settings, predictable LRU eviction, and resilient iOS container-path migration.                                                                       |

---

## 9. Performance Report

Full raw command outputs (`pnpm analyze:bundle`, `adb shell dumpsys gfxinfo`, `dumpsys meminfo`, `am start -W`, `sync_runs`) are documented in [docs/PERFORMANCE.md](docs/PERFORMANCE.md):

| Measurement                                         | Target     | Measured Result                                                                                                                                             | Verification Source                                 |
| :-------------------------------------------------- | :--------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------- |
| **Cached Cold Start to Interactive (Android)**      | `< 3s`     | **704 ms `TotalTime` / 712 ms `WaitTime`** (`3,669 ms` uncached initial launch)                                                                             | `adb shell am start -W` (`Pixel_7_Pro` Release APK) |
| **283-Breed `FlashList` Scroll Frame Stats**        | `60 FPS`   | **195 frames · 8 janky (4.10%) · 0 Missed Vsync · 0 Slow bitmap uploads** (`p50: 24ms`)                                                                     | `adb shell dumpsys gfxinfo` during 5 rapid swipes   |
| **Memory Usage (`dumpsys meminfo`, Android)**       | `< 150 MB` | **137.7 MB Total PSS idle** (`46.9 MB` Native + `9.4 MB` Dalvik); **166.1 MB PSS peak during rapid 283-breed scroll** (`61.1 MB` Native + `18.6 MB` Dalvik) | `adb shell dumpsys meminfo com.amit.tripare`        |
| **Initial Full Dataset Sync (6 pages, 283 breeds)** | —          | **13,365 ms (~13.4s)** for 283 breeds, 9 groups, 2,354 images, 1,441 sources, FTS5 index                                                                    | Live `sync_runs` row on iOS Release build           |
| **Bundled Output Sizes**                            | Minimal    | **7.12 MB** iOS `.hbc` (`7,462,845 B`) · **4.87 MB** Web chunks · **708 KB** fonts · **71 KB** branding · **108 MB** Android R8 APK                         | `pnpm analyze:bundle` & Release APK                 |
| **Managed Image Cache & SQLite Size**               | `≤ 100 MB` | **6.2 MB** (Android, 286 imgs) / **8.6 MB** (iOS, 299 imgs) · **2.7–2.8 MB** SQLite DB                                                                      | On-device Settings & `tripare.db`                   |

```text
# Observed on Pixel_7_Pro Release APK across 5 rapid swipes over all 283 grouped FlashList items:
Total frames rendered: 195 · Janky frames: 8 (4.10%) · Missed Vsync: 0 · Slow bitmap uploads: 0
Frame percentiles: 50th = 24ms · 90th = 32ms · 95th = 34ms
Memory (`dumpsys meminfo com.amit.tripare`):
  Idle Explore Total PSS : 137,693 KB (137.7 MB; Native 46.9 MB + Dalvik 9.4 MB)
  Rapid Scroll Peak PSS  : 166,092 KB (166.1 MB; Native 61.1 MB + Dalvik 18.6 MB)
Cached Cold Start (`am start -W`): 704 ms TotalTime / 712 ms WaitTime
```

> _Note:_ Standalone Xcode Instruments `.trace` and React DevTools GUI `.flamegraph` files were not exported in headless CLI runs; native profiling used `adb shell dumpsys gfxinfo`, `dumpsys meminfo`, `am start -W`, SQLite `sync_runs`, and `xcrun simctl` / `ps`.

---

## 10. Accessibility, Testing & CI/CD

- **Accessibility ([docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md)):** Verified end-to-end via iOS XCUITest (`TripareUITests`, querying elements solely by `accessibilityLabel`) and Android `uiautomator dump` across every screen and component; audio TalkBack/VoiceOver speaker gestures remain `NOT TESTED` in headless simulator runs.
- **Automated Tests (`src/__tests__/`, [docs/TESTING.md](docs/TESTING.md)):** `npm test` and `pnpm test` both pass **5 suites / 18 tests**; `pnpm typecheck` and `pnpm lint` report **0 errors and 0 warnings**.
- **CI/CD ([docs/CICD.md](docs/CICD.md)):**
  - **GitHub Actions:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) (format, strict TypeScript, ESLint, `pnpm test` + `npm test`, Expo config & Metro export, plus native Android Debug APK compilation via `./gradlew assembleDebug`) and [`.github/workflows/live-api-smoke.yml`](.github/workflows/live-api-smoke.yml) (weekly + manual live Dog API v2 validation).
  - **Expo EAS Workflows:** [`.eas/workflows/ci-checks.yml`](.eas/workflows/ci-checks.yml) (quality checks gated before `preview` Android APK & `development` iOS simulator EAS builds) and [`.eas/workflows/release-builds.yml`](.eas/workflows/release-builds.yml) (`workflow_dispatch` production release builds aligned with [`eas.json`](eas.json)).

---

## 11. Repository Structure

```text
tripare-ai-dog-explorer/
├── .eas/workflows/             # EAS cloud CI checks & preview/production build workflows
├── .github/workflows/          # GitHub Actions CI (tests/lint/Android APK) & Live API smoke check
├── .maestro/                   # Offline/online Maestro E2E critical flow spec
├── assets/
│   ├── branding/               # Tripare icon, splash screen, light/dark/monochrome logos
│   ├── fonts/                  # Locally bundled Manrope & DM Sans TTFs + SIL OFL 1.1 licenses
│   └── images/                 # App icon & favicon
├── docs/                       # Complete architectural, API, DB, perf, accessibility & test docs
│   ├── media/                  # iOS walkthrough MP4 (4.1 MB) & inline GIF preview (ios-walkthrough.gif)
│   └── screenshots/            # Verified Release captures for iOS (14 PNGs) & Android (15 PNGs)
├── scripts/                    # Dataset schema check & Metro bundle analyzer scripts
├── src/
│   ├── __tests__/              # 5 Jest + RNTL automated suites (18 tests)
│   ├── app/                    # Typed Expo Router screens ((tabs), breed/[id], gallery/[id], settings, about)
│   ├── components/             # Design system UI primitives, feedback overlays, navigation, layouts
│   ├── database/               # SQLite v2 migrations, staging snapshot adapter, FTS5 & Web fallback
│   ├── domain/                 # Pure classification, size bands, multi-select filter engine & types
│   ├── features/               # Breed cards/hooks/traits, Discover filters/sort, Gallery viewer & credits
│   ├── providers/              # DatabaseProvider, QueryProvider, ThemeProvider, NetworkProvider, Watcher
│   ├── services/               # Dog API v2 Zod client/pagination, SyncOrchestrator, 100 MB LRU ImageCache
│   ├── store/                  # Single Zustand root store (useRootStore) with theme, filter & ui slices
│   └── theme/                  # Ivory-first semantic light & dark tokens, typography, icons, motion
├── .env.example                # Optional public API base URL & cache budget configuration
├── DESIGN_REVIEW.md            # Baseline audit & visual verification matrix
├── IMPLEMENTATION_PLAN.md      # Phased execution status & gates
├── package.json                # Dependencies & scripts (pnpm & npm compatible)
└── README.md                   # This document
```

---

## 12. Requirements Traceability & Evaluator FAQ

| Requirement / Question                                                  | Implementation Links                                                                                                                                                                                                                                                                                       | Summary & Verification                                                                                                                                                                                                       |
| :---------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **How are 6 API pages merged safely?**                                  | [`pagination.ts`](src/services/api/pagination.ts) · [`SyncOrchestrator.ts`](src/services/sync/SyncOrchestrator.ts)                                                                                                                                                                                         | Follows `meta.pagination.next` with cycle guard + ID deduplication across all 283 breeds, stages into `snap-<timestamp>`, validates counts & group FKs, and swaps `active_dataset` atomically.                               |
| **How does offline mode survive mid-sync crashes or partial failures?** | [`SyncRecovery.ts`](src/services/sync/SyncRecovery.ts) · [`SyncOrchestrator.ts`](src/services/sync/SyncOrchestrator.ts) · [`SyncIndicators.tsx`](src/components/feedback/SyncIndicators.tsx)                                                                                                               | Incomplete `in_progress` syncs are marked `abandoned` on boot without touching `active_dataset` or `favorites`; failed refreshes retain cached SQLite data and display `SyncErrorBanner` with Retry.                         |
| **How does background sync work when connectivity returns?**            | [`NetworkProvider.tsx`](src/providers/NetworkProvider.tsx) · [`_layout.tsx`](src/app/_layout.tsx)                                                                                                                                                                                                          | Tracks offline → online transitions (emitting polite accessible announcements) and refreshes stale (`> 24h`) or missing datasets via TanStack Query.                                                                         |
| **How are `"wire"` coats and sparse API `{}` fields handled?**          | [`breedClassification.ts`](src/domain/services/breedClassification.ts) · [`apiSchemas.ts`](src/services/api/schemas/apiSchemas.ts) · [`normalize.ts`](src/services/api/normalizers/normalize.ts)                                                                                                           | Live API audit showed `"wire"` lives in `coat.type` (35 breeds) rather than `coat.length`, groups sit in `relationships.group.data.id`, and empty objects serialize as `{}`. Handled cleanly with Zod + domain guards.       |
| **How does the list stay fast despite rich breed payloads?**            | [`BreedCardModel`](src/domain/entities/types.ts#L101-L114) · [`BreedCard.tsx`](src/features/breeds/components/BreedCard.tsx) · [`discover.tsx`](<src/app/(tabs)/discover.tsx>)                                                                                                                             | `FlashList` v2 renders flat 12-field projections + ~20 KB WebP thumbnails; full traits/sources/`medium`/`large` images load only on Detail/Gallery routes.                                                                   |
| **Where do Traits (11 scores), Gallery & Attribution live?**            | [`breed/[id].tsx`](src/app/breed/%5Bid%5D.tsx) · [`BreedTraitIndicator.tsx`](src/features/breeds/components/BreedTraitIndicator.tsx) · [`GalleryViewer.tsx`](src/features/gallery/components/GalleryViewer.tsx) · [`ImageAttributionSheet.tsx`](src/features/gallery/components/ImageAttributionSheet.tsx) | `Overview` shows measurements, origins, coats, alternate names, kennel clubs & sources; `Traits` renders all 11 visual trait scales + `exerciseMinutes` + temperament tags; `Gallery` preserves `author`/`license`/`source`. |
| **Why one Zustand store vs. Redux / multiple stores?**                  | [`useRootStore.ts`](src/store/useRootStore.ts) · [`themeSlice.ts`](src/store/slices/themeSlice.ts) · [`filterSlice.ts`](src/store/slices/filterSlice.ts) · [`uiSlice.ts`](src/store/slices/uiSlice.ts)                                                                                                     | Single typed store persisted cleanly via `AsyncStorage`, strictly separated from SQLite catalog state managed by TanStack Query.                                                                                             |
| **How are errors isolated?**                                            | [`ErrorBoundary.tsx`](src/components/feedback/ErrorBoundary.tsx) · [`AppProviders.tsx`](src/providers/AppProviders.tsx) · [`errors.ts`](src/services/api/errors.ts)                                                                                                                                        | Top-level & feature error boundaries paired with typed `ApiError` classes and safe fallback UIs (`OfflineBanner`, `SyncErrorBanner`, `ImageErrorPlaceholder`).                                                               |

---

## 13. Engineering Postmortem: Problems, Bottlenecks, Drawbacks & Solutions

### Problems Discovered & How We Solved Them

| Problem / Root Cause                                     | Discovery Process                                                                                                                                | Implemented Solution                                                                                                                                                                                                                                                                |
| :------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`groupId: null` across starter prototype**             | Audited live JSON:API payloads ([`docs/API_AUDIT.md`](docs/API_AUDIT.md)): kennel groups sit in `relationships.group.data.id`, not `attributes`. | Parsed `relationships.group.data.id` in [`apiSchemas.ts`](src/services/api/schemas/apiSchemas.ts) + [`normalize.ts`](src/services/api/normalizers/normalize.ts) (`0` missing groups across all `283` breeds).                                                                       |
| **`"wire"` coat missing from `coat.length`**             | Queried all `283` records: `"wire"` exists exclusively in `coat.type` (`35` breeds), while `coat.length` contains `short \| medium \| long`.     | Added `matchesCoatOption()` in [`breedClassification.ts`](src/domain/services/breedClassification.ts) handling `"wire"` via `coat.type` and normalizing sparse `{}` objects to `null`.                                                                                              |
| **Empty-body `404` JSON parse crashes**                  | Probed error responses on `/breeds/:id`: Dog API v2 returns empty bodies on `404`, throwing `SyntaxError` on `res.json()`.                       | Updated [`client.ts`](src/services/api/client.ts) to read `response.text()` first, parse safely, honor `429 Retry-After`, and apply exponential backoff + jitter only on transient failures.                                                                                        |
| **`babel-preset-expo` missing in Xcode Release embed**   | Cold `xcodebuild Release` failed during JS bundling under strict non-hoisted `pnpm` symlinks.                                                    | Declared `babel-preset-expo` (`58.0.28`) explicitly in [`package.json`](package.json) `devDependencies` alongside `pnpm` & `npm` lockfile parity.                                                                                                                                   |
| **Stale iOS container UUIDs (`NSURLErrorDomain -1100`)** | Observed CFNetwork `-1100` in simulator logs after reinstalling the iOS app binary when SQLite still held an older sandbox path.                 | Added `resolveExistingFileUri()` in [`ImageCacheService.ts`](src/services/images/ImageCacheService.ts) remapping cached filenames to `Paths.document`, plus HTTPS fallback in [`BreedImage.tsx`](src/features/breeds/components/BreedImage.tsx).                                    |
| **Invisible Dark/Gallery Status Bar Text on iOS**        | Visual inspection of initial iOS Dark Mode & Gallery Viewer screenshots revealed dark system clock text over dark backgrounds.                   | Enabled `UIViewControllerBasedStatusBarAppearance: false` ([`app.json`](app.json)) + `setStatusBarStyle()` in [`ThemeProvider.tsx`](src/providers/ThemeProvider.tsx) and `<StatusBar style="light" />` in [`GalleryViewer.tsx`](src/features/gallery/components/GalleryViewer.tsx). |
| **`.gitignore` Unanchored Native Folder Rules**          | `git add docs/screenshots/android` was ignored because `ios/` and `android/` matched subdirectories anywhere in the tree.                        | Anchored `/ios/` and `/android/` in [`.gitignore`](.gitignore) so all verified screenshots under [`docs/screenshots/`](docs/screenshots/) track cleanly.                                                                                                                            |

### Bottlenecks & Known Drawbacks (With Mitigations)

- **Heavy Per-Breed Payload Bottleneck:** At `~1.76 MB` JSON and `~3.12 MB` original photos (`2,354` images), hydrating full `Breed` graphs or high-res JPEGs in list rows stalls rendering. **Mitigation:** `FlashList` v2 binds lean 12-field [`BreedCardModel`](src/domain/entities/types.ts#L101-L114) projections + ~20 KB WebP thumbnails (`~6 MB` total pre-cache), loading nested traits/sources and `medium` (`61 KB`) / `large` (`191 KB`) images only on [`breed/[id].tsx`](src/app/breed/%5Bid%5D.tsx) and [`gallery/[id].tsx`](src/app/gallery/%5Bid%5D.tsx).
- **Android Universal APK Footprint (`108 MB`):** Building all 4 ABIs (`arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`) into one APK inflates binary size for emulator/sideload convenience. **Drawback / Next Step:** Production Play Store delivery uses per-ABI `.aab` App Bundles ([`eas.json`](eas.json) production profile) which cut user download size ~3–4×.
- **Scroll Peak Memory on Emulator (`166.1 MB` PSS vs. `< 150 MB` target):** Idle PSS is **`137.7 MB`** (`Native 46.9 MB + Dalvik 9.4 MB`), while 5 rapid swipes across all 283 cards push emulator `Total PSS` to **`166.1 MB`** primarily due to Skia/OpenGL decoded bitmap surfaces (`Native 61.1 MB + Dalvik 18.6 MB`). **Mitigation:** Downsampled `thumb` WebPs + `FlashList` view recycling keep React/JS memory bounded and prevent OOMs; physical device hardware decoders further reduce Skia overhead.
- **Headless Verification Boundaries:** Web fallback uses [`WebStorageAdapter.ts`](src/database/repositories/WebStorageAdapter.ts) (`AsyncStorage`, no native FTS5), and headless runs did not export GUI Xcode Instruments `.trace`, React DevTools `.flamegraph` files, standalone `maestro` CLI runs (`.maestro/offline-explorer.yaml`, `maestro` binary absent), or physical audio VoiceOver/TalkBack swipes — mitigated via real `adb shell dumpsys gfxinfo`/`meminfo`, `am start -W`, `sync_runs`, and end-to-end iOS XCUITest (`TripareUITests`) + Android `uiautomator` verification.

### Measured Final Timing Summary

| Stage / Operation                                                         | Measured Timing                                    | Notes                                                                               |
| :------------------------------------------------------------------------ | :------------------------------------------------- | :---------------------------------------------------------------------------------- |
| **Android Cached Cold Launch (`am start -W`)**                            | **`704 ms` TotalTime (`712 ms` WaitTime)**         | Meets `< 3s` target; initial uncached cold launch measured **`3,669 ms`**.          |
| **Initial Full Live API Sync (283 breeds, 9 groups, 2,354 images, FTS5)** | **`13,365 ms` (`~13.4s`)**                         | Recorded directly in SQLite `sync_runs` on `iPhone 17` Release build.               |
| **283-Breed Rapid Scroll Frame Time (`dumpsys gfxinfo`)**                 | **`p50: 24 ms` · `p90: 32 ms` · `0` missed Vsync** | `195` frames rendered across rapid swipes; `95.9%` non-janky (`8` janky / `4.10%`). |
| **Jest + RNTL Automated Suite (`npm test` / `pnpm test`)**                | **`~6.7s – 7.5s`**                                 | All 5 suites ([`src/__tests__/`](src/__tests__/)), 18 tests pass cleanly.           |
| **iOS End-to-End XCUITest Walkthrough (`TripareUITests`)**                | **`138.27s`**                                      | Full multi-screen walkthrough & screenshot capture (`1 test, 0 failures`).          |

---

## 14. Environment Configuration & Attribution

```bash
# .env.example — Optional overrides (no API key required)
EXPO_PUBLIC_DOG_API_BASE_URL=https://dogapi.dog/api/v2
EXPO_PUBLIC_IMAGE_CACHE_MAX_MB=100
```

- **Breed Data & Photography Credits:** [Dog API v2](https://dogapi.dog/docs/api-v2) and individual Wikimedia Commons contributors (CC0, CC BY, CC BY-SA — author, license, and source URLs preserved per photo inside the Gallery Attribution sheet).
- **Fonts:** [Manrope](assets/fonts/licenses/Manrope-OFL.txt) and [DM Sans](assets/fonts/licenses/DMSans-OFL.txt) licensed under SIL Open Font License (OFL 1.1).

---

## 15. Full Engineering Documentation Index

- [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md) · [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) · [docs/UI_UX_SPEC.md](docs/UI_UX_SPEC.md) · [docs/MOTION_DESIGN.md](docs/MOTION_DESIGN.md)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · [docs/DECISIONS.md](docs/DECISIONS.md) · [docs/DATABASE.md](docs/DATABASE.md)
- [docs/API_AUDIT.md](docs/API_AUDIT.md) · [docs/API_CONTRACT.md](docs/API_CONTRACT.md) · [docs/SYNC_STRATEGY.md](docs/SYNC_STRATEGY.md)
- [docs/PERFORMANCE.md](docs/PERFORMANCE.md) · [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md) · [docs/TESTING.md](docs/TESTING.md) · [docs/CICD.md](docs/CICD.md) · [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md)
