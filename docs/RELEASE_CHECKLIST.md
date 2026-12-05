# Release & Delivery Checklist (`docs/RELEASE_CHECKLIST.md`)

## Engineering & Code Quality

- [x] Strict TypeScript (`pnpm typecheck` passes with 0 errors, 0 `any`).
- [x] ESLint (`pnpm lint` passes with 0 errors, 0 warnings).
- [x] Unit & component tests (`pnpm test` — 5 suites, 17 tests passing).
- [x] Single Zustand root store (`useRootStore`) with `themeSlice` (default `'light'`), `filterSlice`, `uiSlice`.
- [x] TanStack Query integrated for sync & detail refresh orchestration.
- [x] Normalized SQLite v2 schema with immutable snapshots & FTS5 fallback.
- [x] Managed 100 MB LRU image cache (`expo-file-system`).
- [x] Local bundled `Manrope` & `DM Sans` fonts + Tripare branding assets.

## Device / Simulator Verification (Pending Attached Simulator/Device)

- [ ] Run `pnpm android` on physical device / emulator and inspect clean logcat.
- [ ] Run `pnpm ios` on iOS simulator / device.
- [ ] Run `pnpm test:e2e` (`.maestro/offline-explorer.yaml`) including real Airplane mode restart.
- [ ] Profile startup time (<3s), scroll FPS (60 FPS), and RAM (<150 MB) and update `docs/PERFORMANCE.md`.
- [ ] Capture all 14 screenshots in `docs/screenshots/` and update `DESIGN_REVIEW.md`.
