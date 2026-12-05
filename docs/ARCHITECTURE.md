# System Architecture (`docs/ARCHITECTURE.md`)

## 1. Layered Architecture

Tripare AI separates concerns strictly across four architectural layers (**Presentation → Application → Domain → Infrastructure**), ensuring UI components contain zero SQL queries, zero raw `fetch()` calls, and zero API DTO assumptions:

1. **Presentation Layer (`src/app/`, `src/components/`, `src/features/*/components/`):**
   Typed Expo Router file-based screens, design tokens (`src/theme/`), accessible UI primitives (`AppButton`, `SearchInput`, `SelectionChip`, `BottomSheet`, `CustomAlertOverlay`, `OfflineBanner`), and presentation view models (`BreedCardModel`). Fonts (9 weights of **Manrope** & **DM Sans**) are loaded via `useFonts` and SplashScreen remains visible until fonts and `useRootStore.persist.hasHydrated()` both resolve.
2. **Application Layer (`src/features/*/hooks/`, `src/services/sync/`, `src/providers/`):**
   - `QueryProvider` configures TanStack React Query v5 (`networkMode: 'offlineFirst'`).
   - `useBreedQueries.ts` exposes reactive SQLite-backed queries (`useBreedCardsQuery`, `useFilteredBreedsQuery`, `useBreedDetailQuery`, `useGroupSummariesQuery`, `useFavoriteCardsQuery`) and mutations (`useSyncMutation`, `useRefreshBreedDetailMutation`, `useToggleFavoriteMutation`).
   - `SyncOrchestrator`, `SyncValidator`, `SyncRecovery`, and `DetailEnrichmentPool` coordinate staged remote ingestion without ever disrupting UI availability.
3. **Domain Layer (`src/domain/`):**
   Pure TypeScript types (`Breed`, `BreedGroupSummary`, `BreedCardModel`, `BreedFilters`, `SyncProgress`) and deterministic classification/filtering helpers (`deriveCombinedWeightMidpoint`, `classifySize`, `matchesCoatOption`, `evaluateBreedFilters`, `sortBreedCards`, `interpretTraitScore`, `sanitizeFtsQuery`) with zero React Native dependencies.
4. **Infrastructure Layer (`src/database/`, `src/services/api/`, `src/services/images/`, `src/services/network/`):**
   - `SqliteAdapter` (`expo-sqlite` + conditional FTS5 + `LIKE` fallback) and `WebStorageAdapter` (`AsyncStorage` fallback on web).
   - `client.ts` (Zod-validated HTTP client handling `429 Retry-After`, exponential backoff + jitter, empty `404` bodies) and `pagination.ts` (`traverseAllBreedPages`).
   - `ImageCacheService` + `ImageEvictionService` + `ImagePrefetchService` (`expo-file-system` `Directory`/`File`/`Paths` with 100 MB LRU eviction and iOS container-UUID migration fallback).

---

## 2. Runtime Data Flow & Sync Pipeline

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#183C32', 'primaryTextColor': '#FFFFFF', 'primaryBorderColor': '#183C32', 'lineColor': '#4A5D52', 'secondaryColor': '#DCE8E0', 'tertiaryColor': '#F7F5EF'}}}%%
flowchart LR
    subgraph Remote["Remote Data Sources"]
        API["Dog API v2<br/>/breeds · /groups · /breeds/:id"]
        CDN["images.dogapi.dog<br/>(2,354 photos)"]
    end
    subgraph Infrastructure["Infrastructure Layer"]
        CLIENT["client.ts + Zod v4<br/>normalize.ts + pagination.ts"]
        SYNC["SyncOrchestrator<br/>Validator · EnrichmentPool · Recovery"]
        DB[("SQLite + FTS5<br/>active_dataset + favorites")]
        IMG["ImageCacheService<br/>(100 MB LRU Disk Budget)"]
    end
    subgraph Application["Application & State"]
        TQ["TanStack Query v5<br/>(offlineFirst + invalidation)"]
        ZUSTAND["Single Zustand Root Store<br/>themeSlice · filterSlice · uiSlice"]
    end
    subgraph UI["Presentation (Expo Router)"]
        SCREENS["Explore · Discover FlashList · Favorites<br/>Breed Detail · Gallery Viewer · Settings"]
    end
    API --> CLIENT --> SYNC -->|Atomic Swap| DB
    CDN --> IMG --> DB
    DB -->|BreedCardModel / Detail| TQ --> SCREENS
    ZUSTAND --> SCREENS
```

---

## 3. State Ownership Boundaries

| Layer                        | Owns                                                                                                                                                                                                          | Never Owns                                         |
| :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------- |
| **SQLite (`expo-sqlite`)**   | All 283 breeds, 9 groups, 11 traits + temperaments, 2,354 images & Wikimedia attributions, 1,441 sources, user `favorites`, `recently_viewed`, `dataset_snapshots`, `sync_runs`, `image_cache`                | Transient filter drafts or open bottom-sheet flags |
| **TanStack Query v5**        | In-memory query cache over SQLite reads, deduped refresh/sync mutations (`useSyncMutation`, `useRefreshBreedDetailMutation`), automatic invalidation after snapshot swaps                                     | Authoritative offline dataset storage              |
| **Zustand (`useRootStore`)** | `themeSlice` (`'light'` Ivory default), `filterSlice` (search query, multi-select groups/sizes/coats/hypo/trait minimums, sort, `groupByGroup`, bounded `recentSearches`), `uiSlice` (toasts, alerts, modals) | Duplicated 283-breed catalog arrays                |
