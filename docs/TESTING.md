# Testing Strategy & Results (`docs/TESTING.md`)

## 1. Commands

```bash
pnpm typecheck    # TypeScript strict check (tsc --noEmit)
pnpm lint         # ESLint (eslint-config-expo + React Compiler rules)
pnpm format:check # Prettier verification
pnpm test         # Jest + React Native Testing Library (also `npm test`)
pnpm test:e2e     # Maestro offline & online flow (.maestro/offline-explorer.yaml)
```

## 2. Automated Unit & Integration Suites (`src/__tests__/`) — 5 Suites, 18 Tests Passing

1. `api/apiClientAndSchemas.test.ts` — Zod parsing (`relationships.group`, `{}` sparse objects), empty `404` handling, dynamic pagination & deduplication.
2. `domain/breedClassificationAndFilters.test.ts` — Size bucketing (`<10`, `10-25`, `25-40`, `>=40`, missing=`unknown`), `wire` coat texture mapping, multi-category `AND`/`OR` evaluation, trait score interpretation, FTS query sanitization, sorting.
3. `sync/syncAndSnapshots.test.ts` — Staging snapshot isolation, favorites survival across snapshot swaps, interrupted sync run recovery, dataset validation, bounded `DetailEnrichmentPool`.
4. `images/imageEviction.test.ts` — LRU disk budget eviction ordering & deletion.
5. `ui/storeAndComponents.test.tsx` — Single Zustand `useRootStore` slices (default `'light'` theme), `TraitScale`, `OfflineBanner`, and `BreedGridCard` interactions.

## 3. Live On-Device E2E Verification Results

- **iOS Native XCUITest (`TripareUITests.testFullWalkthroughAndScreenshots` on `iPhone 17`, iOS 27.2 Release build):** **PASSED (`1 test, 0 failures` in `138.27s`)** — verified Explore, Favorites toggle, Discover 283-breed FlashList scroll, `Small (<10 kg)` + `Wire` filter (`14` matches), Affenpinscher Overview / Traits / Gallery (`9` photos), Fullscreen Viewer + Wikimedia Commons Attribution sheet, Favorites persistence, Settings telemetry (`283 breeds`, `9 groups`, `SQLite FTS5`, `8.6 MB / 100.0 MB`), About screen, and Dark Mode. Recorded in [docs/media/ios-walkthrough.mp4](media/ios-walkthrough.mp4).
- **Android Native UI & Offline Airplane-Mode Verification (`Pixel_7_Pro` Release APK via ADB):** **PASSED** — verified live sync (`283` breeds, `9` groups, `6.2 MB` image cache, `SQLite FTS5`), `Small (<10 kg)` + `Wire` filter (`14` matches), Detail tabs + Attribution sheet, Favorites, Settings, About, Dark Mode, plus full Airplane Mode (`svc wifi disable && svc data disable`) cold restart (`704 ms`, `OfflineBanner` visible, saved data rendered offline).
- **Maestro CLI (`.maestro/offline-explorer.yaml`):** **NOT RUN** (Maestro CLI binary not installed on host; full equivalent flow verified natively via iOS XCUITest and Android ADB automation).
