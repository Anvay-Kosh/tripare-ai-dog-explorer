# Tripare AI (`tripare-ai-dog-explorer`) — Agent Contract & Governance

Authoritative engineering contract for all coding agents working in `tripare-ai-dog-explorer`.  
This repository follows **`PRODUCT_MASTER_SPEC.md`** as the product/architecture specification and adopts **AnvayKosh Golden Stack** conventions adapted for Tripare AI's offline-first Dog Breed Explorer scope.

---

## 1. Product Identity & Scope Boundaries

- **Product:** Tripare (Tripare AI — Dog Breed Explorer), an offline-first dog encyclopedia powered by Dog API v2 (`https://dogapi.dog/api/v2`).
- **Scope Guardrails:** No auth, no user accounts, no cloud DB/Supabase calls, no LLM/AI chat features, no payments, no unrelated gamification.
- **Package Manager:** `pnpm` exclusively (`pnpm install`, `pnpm typecheck`, `pnpm lint`, `pnpm test`). Never mix npm `package-lock.json` after migration to `pnpm-lock.yaml`.

---

## 2. Hard Architectural Rules

1. **Strict TypeScript (`tsconfig.json` `strict: true`):**
   - Zero `any` anywhere in `src/` or `app/`. Use `unknown` + Zod parsing or explicit type guards.
   - Use `@/*` path aliases (`@/` -> `./src/*`). Never use deep relative parent imports (`../../../`).
2. **Design System & Light-First Warm Ivory Theme:**
   - **Default theme preference is `'light'`** (warm ivory `#F7F5EF`, crisp `#FFFFFF` surface, `#EFEEE7` secondary surface, deep forest green primary `#183C32`, terracotta accent `#D97757`, charcoal ink `#262B27`).
   - Dark theme (`#141A17` background, `#1D2520` surface, `#A5C6AE` primary, `#E38D70` accent) is independently designed and selectable in Settings (`Light` | `Dark` | `System`).
   - **Zero hardcoded hex colors in screens or feature components.** Always resolve colors from `useTheme().colors`.
   - Bundled local typography: **Manrope** (display/headings/breed names/trait values) and **DM Sans** (body/labels/inputs/buttons).
   - Iconography via centralized Lucide abstraction (`src/theme/icons.ts`). Never use emojis as production UI icons.
   - Continuous squircle/rounded surfaces with subtle `1px` border differentiation; no heavy drop shadows or arbitrary gradients.
3. **Single Zustand Root Store with Multiple Slices (`src/store/`):**
   - All client UI state lives in **one** root Zustand store (`useRootStore`) composed of typed slices:
     - `themeSlice`: `preference` (`'light' | 'dark' | 'system'`, default `'light'`), persisted via AsyncStorage.
     - `filterSlice`: `searchQuery`, `groupIds`, `sizes`, `coats`, `hypoallergenic`, `traitThresholds`, `sort`, `viewMode` (`'grid' | 'list'`), `resetFilters`, `activeFilterCount`.
     - `uiSlice`: `activeGalleryIndex`, `filterSheetOpen`, `attributionImageId`, `toast` notifications.
   - Never duplicate the 283-breed SQLite catalog inside Zustand.
4. **TanStack Query + SQLite + Offline-First Separation:**
   - **SQLite (`expo-sqlite`)** is the single permanent source of truth for breeds, groups, traits, images/attribution, sources, favorites, recently viewed, sync snapshots/runs, and managed image cache metadata.
   - **Immutable Staging Snapshots:** Sync writes into a staging `snapshot_id`, validates completeness & relationships, promotes `active_dataset` atomically, and cleans old snapshots only after promotion succeeds. Failed refreshes never corrupt or replace the active snapshot.
   - **Favorites Survival:** `favorites` (and `recently_viewed`) are keyed by `breed_id` outside snapshot rows so they survive dataset refreshes.
   - **TanStack Query (`@tanstack/react-query`)** orchestrates remote sync triggers, single-breed refresh (`GET /breeds/:id`), retry/deduplication/cancellation, and reactive cache invalidation of SQLite read queries (`useBreedsQuery`, `useBreedDetailQuery`, `useGroupsQuery`, `useFavoritesQuery`, `useSyncMetadataQuery`).
   - **Zero raw SQL or `fetch()` calls inside UI screens.** Screens call feature hooks/usecases only.
5. **Offline Image Cache (`src/services/images/`):**
   - 100 MB configurable managed disk budget via `expo-file-system`.
   - Initial sync pre-caches primary `thumb` (~20 KB WebP each, ~6 MB total for 283 breeds).
   - Detail screens upgrade to `medium`; full-screen gallery loads `large` with `±1` adjacent prefetch and LRU eviction.
   - Never cache or load `original` (`url`, ~3+ MB JPEG) in list cards or thumbnails.
   - Always preserve and surface `author`, `license`, `license_url`, `source`, `source_url` attribution.
6. **Search & Filtering:**
   - SQLite **FTS5** full-text search across `name`, `other_names`, `description` with runtime detection and indexed `LIKE` fallback if FTS5 is unavailable.
   - Combined filter semantics: **OR** within a category (`groupIds`, `sizes`, `coats`), **AND** across categories (`group AND size AND coat AND hypoallergenic AND traitThresholds`).
   - Missing numeric traits or measurements render as `"Not available"`, never `0` or `"Small"`.

---

## 3. Repository Map

```text
tripare-ai-dog-explorer/
├── app/                     # Expo Router routes (or src/app/ per unified layout)
├── assets/
│   ├── branding/            # Primary/compact wordmarks, monochrome/light/dark logos, icon, splash
│   ├── fonts/               # Local Manrope & DM Sans TTFs + OFL licenses
│   └── images/              # App icons
├── docs/                    # Architecture, API audit, DB, Sync, Design, Perf, Testing docs
├── src/
│   ├── components/          # Shared UI primitives (ui, layout, navigation, feedback)
│   ├── features/            # Feature modules (explore, discovery, breeds, gallery, favorites, settings)
│   ├── domain/              # Pure TS entities, enums, classification/filter/trait rules, usecases
│   ├── database/            # SQLite schema, migrations, FTS5, snapshot repositories
│   ├── services/            # api (Zod + Fetch + pagination), sync (orchestrator + recovery), images, network
│   ├── store/               # Single Zustand root store (useRootStore) + slices
│   ├── providers/           # AppProviders, DatabaseProvider, QueryProvider, ThemeProvider, NetworkProvider
│   ├── theme/               # Semantic light/dark tokens, typography, spacing, radius, shadows, motion, icons
│   └── __tests__/           # Jest + RNTL unit & integration suites
├── .maestro/                # Maestro E2E offline/online verification flows
├── AGENTS.md                # This contract
├── IMPLEMENTATION_PLAN.md   # Phase 0-13 checklist with status & verification commands
└── DESIGN_REVIEW.md         # Screen-by-screen visual & UX audit log
```

---

## 4. Verification Gates (Required Before Marking Any Phase Complete)

```bash
pnpm typecheck      # tsc --noEmit (0 errors, strict mode)
pnpm lint           # eslint . (0 errors)
pnpm format:check   # prettier --check .
pnpm test           # Jest + RNTL unit & integration tests
```

- Never claim a script, test, build, or performance figure passes without running it after the final edit and observing actual output.
- Maintain `IMPLEMENTATION_PLAN.md` and `DESIGN_REVIEW.md` truthfully at every phase boundary.
