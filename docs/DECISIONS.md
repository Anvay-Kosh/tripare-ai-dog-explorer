# Architecture & Engineering Decisions (`docs/DECISIONS.md`)

## 1. Expo SDK 58 + Expo Router

- **Choice:** Expo SDK 58 (`react-native` 0.88.1, `expo-router` ~58.0.34) with `src/app/` file-based typed routes.
- **Alternative Considered:** Bare React Native CLI + React Navigation manual wiring.
- **Rationale:** Matches the existing repository SDK and AnvayKosh golden stack while giving typed route params, native `expo-sqlite`, `expo-image`, `expo-file-system`, and `expo-network` compatibility out of the box.

## 2. SQLite (`expo-sqlite`) with Immutable Snapshots + FTS5

- **Choice:** Normalized SQLite v2 schema using `dataset_snapshots` + `active_dataset` pointer and conditional FTS5 (`breeds_fts`).
- **Alternative Considered:** AsyncStorage JSON blobs or WatermelonDB.
- **Rationale:** AsyncStorage JSON blobs do not scale cleanly to relational queries across 283 breeds, 2,354 images, and full-text search. Immutable staging snapshots guarantee a failed or interrupted refresh never corrupts or clears the last-known-good catalog, while keeping `favorites` independent across refreshes.

## 3. Single Zustand Root Store (`useRootStore`) with Multiple Slices

- **Choice:** One Zustand store combining `themeSlice` (default `'light'`), `filterSlice`, and `uiSlice`, selectively persisted to `AsyncStorage`.
- **Alternative Considered:** Redux Toolkit, Jotai, or multiple separate stores.
- **Rationale:** Eliminates boilerplate while keeping clean slice isolation and zero duplication of the SQLite catalog.

## 4. TanStack Query + Zod

- **Choice:** TanStack Query v5 (`offlineFirst` networkMode) paired with Zod v4 runtime validation at the API boundary.
- **Alternative Considered:** Custom `useEffect` fetch hooks without schema parsing.
- **Rationale:** Live API audit revealed empty `{}` nested objects and empty-body `404` responses. Zod parsing catches API drift cleanly at ingress, while TanStack Query handles request deduplication, mutations, and reactive UI query invalidation after SQLite snapshot swaps.

## 5. Payload Richness vs. Row Count Trade-off (`FlashList` + `BreedCardModel`)

- **Explicit Trade-off:** Although 283 records is a modest row count, each full `Breed` entity carries 11 nested traits, temperament arrays, measurements, origin, coat data, sources, and up to 10 attributed images (~1.76 MB JSON total). Rendering full `Breed` objects or `medium`/`large`/`original` (~3.1 MB JPEG) images directly in scrolling lists would bloat JS heap memory and hurt frame rates.
- **Mitigation:** List/grid views query a lean `BreedCardModel` projection (`id`, `name`, `groupId`, `thumbUrl`, `localThumbPath`, `sizeLabel`, `weightMidpointKg`, `minLife`, `maxLife`) paired with `@shopify/flash-list` v2 recycling and ~20 KB WebP `thumb` images. Full detail rows (`breed_traits`, `breed_images`, `breed_sources`) are fetched by `breed_id` only on `/breed/[id]`.

## 6. Managed Image Cache (`expo-file-system`, 100 MB LRU)

- **Choice:** Application-managed `ImageCacheService` + `ImageEvictionService` backed by SQLite `image_cache` metadata and `expo-file-system` `Directory`/`File`/`Paths.document`.
- **Alternative Considered:** Relying exclusively on `expo-image`'s opaque internal cache.
- **Rationale:** An application-managed directory gives deterministic byte measurement in Settings, guaranteed offline pre-caching of the 283 primary `thumb` images (~6 MB total), controlled `medium`/`large` upgrades, and predictable LRU eviction under the 100 MB budget.
