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

**Tripare** is a resilient, offline-first mobile dog breed explorer engineered in **TypeScript (strict mode, zero `any`)** with **Expo SDK 58**, **React Native 0.88**, **SQLite + FTS5**, **TanStack React Query**, and a **single Zustand root store with modular slices**. Designed around a warm editorial **Ivory (`#F7F5EF`) & Forest Green (`#183C32`)** light-first palette (with an independently tuned Forest Obsidian dark mode), Tripare synchronizes all **283 breeds** across **9 kennel groups** and **2,354 attributed photos** into immutable SQLite staging snapshots so users can search, filter, favorite, and inspect every breed seamlessly with zero network connectivity.

- **Breed Explorer:** _"I browse all 283 breeds smoothly, even without network, with smart thumbnail caching, non-blocking startup hydration, and clear sync freshness indicators."_
- **Filtered Discovery:** _"I narrow down 283 breeds by kennel group, weight-derived adult size band, coat length/texture, hypoallergenic status, and 1–5 trait thresholds until I find the right companion."_

---

## 2. Walkthrough Video (iOS Simulator)

Recorded end-to-end on **iPhone 17 (iOS 27.2, Release build)** demonstrating initial cached load, Favorite toggling, 283-breed grouped `FlashList` scrolling, multi-select filtering (`Small (<10 kg)` + `Wire` → 14 matches), Breed Detail (`Overview`, `Traits`, `Gallery`), fullscreen image viewer + Wikimedia Commons attribution sheet, Favorites, Settings telemetry (`283 breeds · 9 groups · SQLite FTS5 · 8.6 MB / 100.0 MB`), About, and Dark Mode:

- 🎬 **[Watch / Download iOS Walkthrough Video (MP4, 4.1 MB)](docs/media/ios-walkthrough.mp4)**

---

## 3. Quick Start (< 3 Minutes)

No API keys are required for Dog API v2. Both **`npm`** and **`pnpm`** workflows are supported:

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

> **Prerequisites:** Node.js `>= 20` (verified on `v22.23.3`), `pnpm >= 10` (`v12.10.1`) or `npm >= 10`, Xcode (iOS) / Android SDK + JDK 17 (Android).

---

## 4. Development & Verification Commands

| Command                  | Purpose                                                                       |
| ------------------------ | ----------------------------------------------------------------------------- |
| `npm test` / `pnpm test` | Execute all 5 Jest + React Native Testing Library suites (18 tests)           |
| `pnpm typecheck`         | Strict TypeScript verification (`tsc --noEmit`, `noUncheckedIndexedAccess`)   |
| `pnpm lint`              | ESLint (`eslint-config-expo` + React Compiler rules)                          |
| `pnpm format:check`      | Verify Prettier formatting across codebase and docs                           |
| `pnpm validate:dataset`  | Validate live Dog API v2 against schemas & all 283 breeds / 9 groups          |
| `pnpm analyze:bundle`    | Export Hermes/Web production bundles and measure bundle & asset sizes         |
| `pnpm test:e2e`          | Run Maestro end-to-end offline/online flow (`.maestro/offline-explorer.yaml`) |

---

## 5. Screenshots — iOS & Android (Human-Verified Captures)

Every screenshot below was captured directly from running **Release builds** (`iPhone 17` iOS 27.2 and `Pixel_7_Pro` Android) after full Dog API v2 synchronization:

### Explore Home (Ivory Light Default) & Offline Airplane Mode

|                                 iOS — Explore (Light Ivory)                                 |                                   Android — Explore (Light Ivory)                                   |                                  Android — Offline Mode Cold Restart                                  |
| :-----------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/ios/01-explore-light.png" width="240" alt="iOS Explore Light" /> | <img src="docs/screenshots/android/01-explore-light.png" width="240" alt="Android Explore Light" /> | <img src="docs/screenshots/android/14-offline-banner.png" width="240" alt="Android Offline Banner" /> |

### Breed Discovery — Grouped by Kennel Group (Light & Dark Modes)

|                                        iOS — Discover (Light)                                         |                                          Android — Discover (Light)                                           |                                    iOS — Discover (Dark)                                    |                                      Android — Discover (Dark)                                      |
| :---------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/ios/02-discover-grouped-light.png" width="200" alt="iOS Discover Light" /> | <img src="docs/screenshots/android/02-discover-grouped-light.png" width="200" alt="Android Discover Light" /> | <img src="docs/screenshots/ios/13-discover-dark.png" width="200" alt="iOS Discover Dark" /> | <img src="docs/screenshots/android/13-discover-dark.png" width="200" alt="Android Discover Dark" /> |

### Multi-Select Filters & Combined Query (`Small <10 kg` + `Wire` = 14 Breeds)

|                                      Android — Filters Sheet (Light)                                       |                                   iOS — Filters Selected (Dark)                                    |                                      iOS — Filtered Results (14)                                      |                                        Android — Filtered Results (14)                                        |
| :--------------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/android/03b-filters-selected.png" width="200" alt="Android Filters Selected" /> | <img src="docs/screenshots/ios/03b-filters-selected.png" width="200" alt="iOS Filters Selected" /> | <img src="docs/screenshots/ios/04-discover-filtered-small-wire.png" width="200" alt="iOS Filtered" /> | <img src="docs/screenshots/android/04-discover-filtered-small-wire.png" width="200" alt="Android Filtered" /> |

### Breed Details — Overview, Traits (11 Scores) & Gallery

|                                            iOS — Overview                                            |                                              Android — Overview                                              |                                             Android — Traits                                             |                                         iOS — Gallery Tab                                         |
| :--------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/ios/05-breed-detail-overview.png" width="200" alt="iOS Breed Overview" /> | <img src="docs/screenshots/android/05-breed-detail-overview.png" width="200" alt="Android Breed Overview" /> | <img src="docs/screenshots/android/06-breed-detail-traits.png" width="200" alt="Android Breed Traits" /> | <img src="docs/screenshots/ios/07-breed-detail-gallery.png" width="200" alt="iOS Gallery Grid" /> |

### Full-Screen Gallery Viewer, Wikimedia Attribution, Favorites & Settings

|                                     iOS — Gallery Viewer                                      |                                          Android — Attribution Sheet                                          |                                        Android — Favorites                                        |                                Android — Settings & Cache Stats                                 |
| :-------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/ios/08-gallery-viewer.png" width="200" alt="iOS Gallery Viewer" /> | <img src="docs/screenshots/android/09-gallery-attribution.png" width="200" alt="Android Image Attribution" /> | <img src="docs/screenshots/android/10-favorites-light.png" width="200" alt="Android Favorites" /> | <img src="docs/screenshots/android/11-settings-light.png" width="200" alt="Android Settings" /> |

_(Additional captures for Settings/About on iOS and Android live under [`docs/screenshots/ios/`](docs/screenshots/ios/) and [`docs/screenshots/android/`](docs/screenshots/android/).)_

---

## 6. Architecture Overview & Data Flow

Tripare follows a strict four-layer separation of concerns (**Presentation → Application → Domain → Infrastructure**) with TypeScript `strict: true` and `noUncheckedIndexedAccess: true` ([docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)). The UI never consumes raw API shapes or parses JSON blobs on the JS thread: every remote response from Dog API v2 passes through Zod v4 schemas and pure normalizers (`src/services/api/`) before entering an atomic SQLite transaction (`SyncOrchestrator`).

During synchronization, `SyncOrchestrator` creates a staged `snapshot_id`, dynamically follows `meta.pagination.next` across all pages (verified live: **6 pages, 283 breeds, 9 groups**), verifies foreign-key and completeness invariants (`SyncValidator`), and atomically swaps `active_dataset` while rebuilding the `breeds_fts` FTS5 virtual table. User `favorites` and `recently_viewed` live outside snapshots so personal saves never vanish across dataset refreshes.

On screen, TanStack React Query (`networkMode: 'offlineFirst'`) reads lean typed projections directly from the active SQLite snapshot (`BreedCardModel` for 60fps virtualized lists, full `Breed` only for `/breed/[id]`), while interactive client state (`themePreference`, multi-select filters, sort order, search query, toasts/alerts) lives in a single Zustand root store (`useRootStore`) backed selectively by `AsyncStorage`. Simultaneously, `ImageCacheService` manages a strict **100 MB LRU disk cache** via `expo-file-system` so all 283 primary `thumb` images (~6 MB) render completely offline while `medium` and `large` variants upgrade on demand.

```mermaid
flowchart LR
    API["Dog API v2\n(/breeds 6 pages + /groups)"] -->|Zod v4 + Normalizer| SYNC["SyncOrchestrator\n(Retry + Validator + Recovery)"]
    SYNC -->|Atomic Snapshot Swap| DB[("Expo SQLite + FTS5\n(active_dataset + favorites)")]
    CDN["images.dogapi.dog\n(2,354 images)"] -->|100 MB LRU Budget| IMG["ImageCacheService\n(thumb pre-cache -> medium/large)"]
    IMG --> DB
    DB -->|Lean BreedCardModel / Detail| TQ["TanStack React Query v5\n(offlineFirst + invalidation)"]
    STORE["Single Zustand Root Store\n(themeSlice · filterSlice · uiSlice)"] --> UI["Expo Router UI Screens\n(FlashList · Reanimated · Accessibility)"]
    TQ --> UI
```

---

## 7. Key Technical Decisions

Detailed rationale for every major architectural trade-off is documented in [docs/DECISIONS.md](docs/DECISIONS.md):

| Area                                      | Decision                                                                                | Why (Summary)                                                                                                                                                                                                                                                                                                                                                              |
| :---------------------------------------- | :-------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **State Management**                      | **Single Zustand Root Store (`useRootStore`)** (`themeSlice`, `filterSlice`, `uiSlice`) | Eliminates Redux boilerplate and prevents split stores across UI concerns while keeping server/catalog data exclusively in SQLite + TanStack Query (no duplicated 283-breed catalog in JS state). Default theme is `'light'`.                                                                                                                                              |
| **Local Persistence**                     | **Normalized SQLite (`expo-sqlite`) + FTS5 + Immutable Staging Snapshots**              | AsyncStorage JSON blobs cannot execute indexed multi-column filters (`group_id`, `hypoallergenic`, `coat_length`, `coat_type`), joins across 2,354 image rows, or full-text search. Immutable staging snapshots prevent partial/crashed syncs from corrupting cached data and preserve `favorites` across updates.                                                         |
| **API & Offline Sync Strategy**           | **TanStack Query v5 (`offlineFirst`) + `SyncOrchestrator` + `SyncRecovery`**            | UI immediately boots from cached SQLite in `< 1s`. Startup runs `SyncRecovery` to abandon incomplete runs and only syncs when stale (>24h) or missing. `NetworkProvider` automatically triggers background refresh on connectivity restoration; failures retain cached data and surface `SyncErrorBanner` with retry.                                                      |
| **List Performance vs. Payload Richness** | **`FlashList` v2 + Lean `BreedCardModel` Projection + Variant Tiering**                 | Although 283 records is a modest row count, each full `Breed` record carries 11 nested traits, coat/origin metadata, sources, and up to 10 image records (~1.76 MB JSON total). List items project only 12 primitive fields (`BreedCardModel`) and ~20 KB WebP `thumb` files; nested details + `medium`/`large` upgrades load lazily on `/breed/[id]` and `/gallery/[id]`. |
| **Image Caching**                         | **Managed 100 MB LRU Cache (`expo-file-system` + `image_cache` table)**                 | Guarantees offline availability for all 283 primary thumbnails (~6.0–6.2 MB), enforces deterministic LRU byte eviction, reports real disk bytes in Settings, and handles iOS app-container UUID migrations cleanly.                                                                                                                                                        |

---

## 8. Performance Report

Full raw command outputs and profiling tables live in [docs/PERFORMANCE.md](docs/PERFORMANCE.md):

| Measurement                                         | Target     | Measured Result                                                                                                                                             | Source                                              |
| :-------------------------------------------------- | :--------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------- |
| **Cached Cold Start to Interactive (Android)**      | `< 3s`     | **704 ms `TotalTime` / 712 ms `WaitTime`** (`3,669 ms` uncached cold start)                                                                                 | `adb shell am start -W` (`Pixel_7_Pro` Release APK) |
| **283-Breed `FlashList` Scroll Frame Stats**        | `60 FPS`   | **195 frames · 8 janky (4.10%) · 0 Missed Vsync · 0 Slow bitmap uploads** (`p50: 24ms`)                                                                     | `adb shell dumpsys gfxinfo` during 5 rapid swipes   |
| **Memory Usage (`dumpsys meminfo`, Android)**       | `< 150 MB` | **137.7 MB Total PSS idle** (`46.9 MB` Native + `9.4 MB` Dalvik); **166.1 MB PSS peak during rapid 283-breed scroll** (`61.1 MB` Native + `18.6 MB` Dalvik) | `adb shell dumpsys meminfo com.amit.tripare`        |
| **Initial Full Dataset Sync (6 pages, 283 breeds)** | —          | **13,365 ms (~13.4s)** for 283 breeds, 9 groups, 2,354 images, 1,441 sources, FTS5 index                                                                    | Live `sync_runs` row on iOS Release build           |
| **Bundled Output Sizes**                            | Minimal    | **7.12 MB** iOS `.hbc` · **4.87 MB** Web chunks · **708 KB** fonts · **71 KB** branding · **108 MB** Android R8 universal APK                               | `pnpm analyze:bundle` & Release APK                 |
| **Managed Image Cache & DB Size**                   | `≤ 100 MB` | **6.2 MB** (Android, 286 imgs) / **8.6 MB** (iOS, 299 imgs) · **2.7–2.8 MB** SQLite DB                                                                      | On-device Settings screen & SQLite inspection       |

> _Note:_ Standalone Xcode Instruments `.trace` and React DevTools GUI `.flamegraph` files were not exported; runtime validation used `adb shell dumpsys gfxinfo`, `adb shell dumpsys meminfo`, `am start -W`, SQLite `sync_runs`, and `xcrun simctl` / `ps`.

---

## 9. Accessibility & Quality Assurance

- **Full Screen Reader Support ([docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md)):** Semantic `accessibilityRole` (`header`, `button`, `tab`, `tablist`, `checkbox`, `radio`, `switch`, `link`, `progressbar`, `alert`), contextual `accessibilityLabel`s (including `"Remove <filter> filter"` chips, `TraitScale` plain-language summaries, `InfoRow` paired readouts), `accessibilityViewIsModal` on modals/sheets, `accessibilityLiveRegion="polite"` on offline/sync banners, `AccessibilityInfo.announceForAccessibility` on sync/network transitions, `≥ 48pt` touch targets, dynamic type scaling, and `useReducedMotion()` guards.
- **Automated Tests (`src/__tests__/`):** 5 Jest/RNTL suites (**18 tests passing**) covering API schemas & dynamic pagination, domain classification (`wire` texture, size buckets, multi-select AND/OR rules, FTS sanitization), snapshot isolation & recovery, LRU image eviction, and Zustand store slices + UI components.
- **Native End-to-End Verification ([docs/TESTING.md](docs/TESTING.md)):**
  - **iOS XCUITest (`TripareUITests`):** **PASSED (1 test, 0 failures, `138.27s`)** matching elements strictly via accessibility labels across the entire flow.
  - **Android ADB + `uiautomator` + Airplane Mode Cold Restart:** **PASSED** (`Small + Wire`, Details, Gallery Attribution, Favorites, Dark Mode, Airplane Mode cold start).
  - **Maestro Flow (`.maestro/offline-explorer.yaml`):** Authored; standalone `maestro` CLI binary not installed on host (`NOT RUN`).
- **CI/CD Pipelines ([docs/CICD.md](docs/CICD.md)):**
  - [`.github/workflows/ci.yml`](.github/workflows/ci.yml): Format, strict TypeScript (`tsc --noEmit`), ESLint, Jest (`pnpm test` + `npm test` compatibility), and bundle verification.
  - [`.github/workflows/live-api-smoke.yml`](.github/workflows/live-api-smoke.yml): Scheduled + manual live Dog API v2 schema & completeness verification (`scripts/validate-dataset.ts`).

---

## 10. Repository Structure

```text
tripare-ai-dog-explorer/
├── .github/workflows/          # CI (tests/lint/typecheck/bundle) & Live API v2 smoke workflows
├── .maestro/                   # Offline/online Maestro E2E critical flow spec
├── assets/
│   ├── branding/               # Tripare icon, splash screen, light/dark/monochrome logos
│   ├── fonts/                  # Locally bundled Manrope & DM Sans TTFs + SIL OFL 1.1 licenses
│   └── images/                 # App icon & favicon
├── docs/                       # Complete architectural, API, DB, perf, accessibility & test docs
│   ├── media/                  # Compressed iOS walkthrough video (ios-walkthrough.mp4)
│   └── screenshots/            # Verified Release captures for iOS & Android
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

## 11. Environment Configuration

`.env.example` documents optional runtime overrides (no API keys required):

```bash
EXPO_PUBLIC_DOG_API_BASE_URL=https://dogapi.dog/api/v2
EXPO_PUBLIC_IMAGE_CACHE_MAX_MB=100
```

---

## 12. Limitations & Known Notes

- **Web Platform Persistence:** Web builds automatically use `WebStorageAdapter` (`AsyncStorage`) because `expo-sqlite` async native bindings + FTS5 target iOS and Android.
- **Physical Screen Reader Audio & GUI Profilers:** Accessibility trees were verified via iOS XCUITest and Android `uiautomator`, and runtime performance via `adb shell dumpsys gfxinfo`/`meminfo`; physical VoiceOver/TalkBack audio gestures and standalone Xcode Instruments `.trace` / React DevTools Flamegraph GUI exports were not captured in headless simulator runs.

---

## 13. API Attribution & Open-Source Licenses

- **Breed Data & Photography Credits:** [Dog API v2](https://dogapi.dog/docs/api-v2) and individual Wikimedia Commons contributors (CC0, CC BY, CC BY-SA — author, license, and source URLs preserved per photo inside the Gallery Attribution sheet).
- **Fonts:** [Manrope](assets/fonts/licenses/Manrope-OFL.txt) and [DM Sans](assets/fonts/licenses/DMSans-OFL.txt) licensed under SIL Open Font License (OFL 1.1).

---

## 14. Full Engineering Documentation Index

- [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md) · [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) · [docs/UI_UX_SPEC.md](docs/UI_UX_SPEC.md) · [docs/MOTION_DESIGN.md](docs/MOTION_DESIGN.md)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · [docs/DECISIONS.md](docs/DECISIONS.md) · [docs/DATABASE.md](docs/DATABASE.md)
- [docs/API_AUDIT.md](docs/API_AUDIT.md) · [docs/API_CONTRACT.md](docs/API_CONTRACT.md) · [docs/SYNC_STRATEGY.md](docs/SYNC_STRATEGY.md)
- [docs/PERFORMANCE.md](docs/PERFORMANCE.md) · [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md) · [docs/TESTING.md](docs/TESTING.md) · [docs/CICD.md](docs/CICD.md) · [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md)
