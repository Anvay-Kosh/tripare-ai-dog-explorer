# Testing Strategy & Results (`docs/TESTING.md`)

## 1. Commands

```bash
pnpm typecheck    # TypeScript strict check (tsc --noEmit)
pnpm lint         # ESLint (eslint-config-expo + React Compiler rules)
pnpm format:check # Prettier verification
pnpm test         # Jest + React Native Testing Library
pnpm test:e2e     # Maestro end-to-end offline & online flow
```

## 2. Automated Test Suites (`src/__tests__/`)

1. `api/apiClientAndSchemas.test.ts` — Zod parsing (`relationships.group`, `{}` sparse objects), empty `404` handling, dynamic pagination & deduplication.
2. `domain/breedClassificationAndFilters.test.ts` — Size bucketing (`<10`, `10-25`, `25-40`, `>=40`, missing=`unknown`), `wire` coat texture mapping, multi-category `AND`/`OR` evaluation, trait score interpretation, FTS query sanitization, sorting.
3. `sync/syncAndSnapshots.test.ts` — Staging snapshot isolation, favorites survival across snapshot swaps, interrupted sync run recovery, dataset validation, bounded `DetailEnrichmentPool`.
4. `images/imageEviction.test.ts` — LRU disk budget eviction ordering & deletion.
5. `ui/storeAndComponents.test.tsx` — Single Zustand `useRootStore` slices (default `'light'` theme), `TraitScale`, `OfflineBanner`, and `BreedGridCard` interactions.

## 3. End-to-End Flow (`.maestro/offline-explorer.yaml`)

Covers launch → initial sync → Discover search → combined multi-filter (`Small` + `Wire`) → Breed Detail (`Overview`, `Traits`, `Gallery`) → Attribution credits → Airplane mode toggle + cold restart → offline search and detail verification.
_Note:_ Maestro E2E requires an attached Android emulator or iOS simulator (`NOT RUN` in headless CLI).
