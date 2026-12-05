# System Architecture (`docs/ARCHITECTURE.md`)

## 1. Layered Architecture

Tripare AI separates concerns cleanly into four layers:

1. **Presentation Layer (`src/app/`, `src/components/`, `src/features/*/components/`):**
   Screens, navigation, reusable UI tokens, and presentation view models (`BreedCardModel`). Contains zero SQL and zero direct `fetch()` logic.
2. **Application Layer (`src/features/*/hooks/`, `src/services/sync/`):**
   TanStack Query hooks (`useBreedQueries.ts`) coordinating SQLite reads, sync mutations, single-breed refreshes, and cache invalidations alongside `SyncOrchestrator`, `SyncValidator`, and `SyncRecovery`.
3. **Domain Layer (`src/domain/`):**
   Pure TypeScript entities (`Breed`, `BreedGroup`, `BreedFilters`, `SyncProgress`) and business rules (`classifySize`, `matchesCoatFilter`, `evaluateBreedFilters`, `sortBreedCards`, `interpretTraitScore`, `sanitizeFtsQuery`) with zero React Native dependencies.
4. **Infrastructure Layer (`src/database/`, `src/services/api/`, `src/services/images/`, `src/services/network/`):**
   Expo SQLite + FTS5 repositories with immutable staging snapshots, Zod-validated HTTP client, Expo FileSystem 100 MB LRU image cache, and `expo-network` listener.

## 2. Data Flow Diagram

```mermaid
flowchart LR
    API["Dog API v2\n(/breeds, /groups, /breeds/:id)"] -->|Zod + Normalizer| SYNC["SyncOrchestrator\n(Staging Snapshot + Validator)"]
    SYNC -->|Atomic Promotion| DB[("SQLite + FTS5\n(active_dataset)")]
    CDN["images.dogapi.dog"] -->|Bounded Cache <=100MB| IMG["ImageCacheService\n(expo-file-system + LRU)"]
    IMG --> DB
    DB -->|Typed Queries| TQ["TanStack Query\n(Orchestration & Invalidation)"]
    ZUSTAND["Zustand useRootStore\n(themeSlice, filterSlice, uiSlice)"] --> UI["Expo Router UI\n(Explore, Discover, Favorites, Detail)"]
    TQ --> UI
```

## 3. State Ownership

| State Layer                  | Owns                                                                                                                                                | Never Owns                                          |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| **SQLite (`expo-sqlite`)**   | All 283 breeds, 9 groups, traits, 2,354 images & attributions, sources, favorites, recently viewed, sync snapshots/runs, `image_cache` metadata     | Transient modal visibility, temporary filter drafts |
| **TanStack Query**           | Async read caching of SQLite queries, manual/background sync mutations, single-breed refresh lifecycle, query invalidation                          | Permanent offline source of truth                   |
| **Zustand (`useRootStore`)** | `themeSlice` (default `'light'`), `filterSlice` (active filters, search query, sort, viewMode, recent searches), `uiSlice` (modals, toasts, alerts) | Duplicate copies of the 283-breed catalog           |
