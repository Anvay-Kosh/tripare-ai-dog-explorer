# Tripare AI — Visual & UX Design Review (`DESIGN_REVIEW.md`)

**Design Direction:** Light-first warm editorial encyclopedia — **Ivory (`#F7F5EF`)** canvas, crisp **Pure White (`#FFFFFF`)** cards with subtle **Stone (`#E5E3DB`)** borders, **Deep Forest Green (`#183C32`)** primary actions, and **Terracotta (`#D97757`)** secondary accents.  
**Default Theme:** `'light'` (Dark mode `#141A17` / `#1D2520` / `#A5C6AE` independently tuned and selectable in Settings).

---

## 1. Phase 0 Baseline Audit of Existing Prototype

An inspection of the existing Bolt-generated code revealed the following UI/UX and design-system defects to fix in Phases 1–11:

| Area                     | Current Prototype Defect                                                                                | Target Design Resolution                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Theme Default**        | `useThemeStore.ts` defaults to `'system'`; `app.json` uses `'automatic'`                                | Default theme preference to `'light'` (Ivory `#F7F5EF`), with `'dark'` and `'system'` selectable in Settings |
| **Typography**           | `Manrope` & `DM Sans` weights referenced in `typography.ts` are never loaded in `app/_layout.tsx`       | Bundle local Manrope & DM Sans `.ttf` assets in `assets/fonts/` and load before splash hides                 |
| **Branding**             | `app.json` named `"bolt-expo-nativewind"`; no Tripare wordmark or custom dog-inspired geometric emblem  | Create Tripare branding assets (light, dark, monochrome wordmarks, app icon, splash)                         |
| **Safe Areas**           | Screens hardcode `paddingTop: spacing.space8` instead of `react-native-safe-area-context` insets        | Wrap every screen in `SafeAreaScreen` / `ScreenContainer` respecting top/bottom insets                       |
| **Explore Quick Chips**  | "Apartment-friendly" & "Active companions" do nothing; "Low shedding" maps to `short` coat              | Map to real traits (`apartmentFriendly >= 4`, `energy >= 4`, `shedding <= 2`) or remove if unsupported       |
| **Explore Group Cards**  | Text-only boxes with `0` count (due to `groupId: null` bug)                                             | Horizontal group cards with live SQLite counts + representative API breed photography                        |
| **Discover Cards**       | Hardcoded `width={160}` regardless of viewport width                                                    | Responsive 2-column grid width calculation + compact 1-column list toggle                                    |
| **Filter Sheet**         | Basic RN `<Modal>` with unstyled scroll; missing active filter summary & nested scroll safety           | Gesture-friendly `FilterBottomSheet` with sticky Reset / Show Results footer and live counts                 |
| **Breed Detail Hero**    | Negative margin hack (`marginTop: -spacing.space8`), uses RN `Image` instead of `ExpoImage`             | Proper safe-area overlaid floating controls, `ExpoImage` with local cache fallback, image counter badge      |
| **Breed Detail Tabs**    | Basic underline tabs; missing `Gallery` route `/gallery/[id]` and full `ImageAttributionSheet`          | Animated tab indicator (`200ms`), full-screen swipeable `/gallery/[id]` with zoom & attribution sheet        |
| **Traits Visualization** | `exerciseMinutes` shown as plain sentence; missing visual indicator & neutral 1–5 interpretation badges | Add duration bar for `exerciseMinutes` + accessible `TraitScale` avoiding "high = good" bias                 |
| **Offline & Sync UX**    | Text-only sync banner; no `OfflineBanner`, `SyncProgressIndicator`, or retry CTA                        | Persistent non-blocking `OfflineBanner` & `SyncErrorBanner` with retry and last-synced label                 |

---

## 2. Screen-by-Screen Review Checklist (Phases 5–13)

Every primary screen and state will be inspected against:

- **Alignment & Spacing:** 4-point grid, `20-24pt` horizontal screen padding, `16-20pt` card padding, `48x48pt` minimum touch targets.
- **Typography & Scaling:** Manrope headings/titles, DM Sans body/controls, dynamic font scaling without clipping.
- **Color & Contrast:** Warm Ivory `#F7F5EF` light background, crisp `#FFFFFF` surface contrast, WCAG AA text contrast, zero hardcoded hex values in screens.
- **Radius & Elevation:** Consistent radius tokens (`radiusMD = 14`, `radiusLG = 18`, `radiusXL = 24`, `radiusFull = 999`), border differentiation over heavy shadows.
- **Image Crops & States:** `cover` crop with reserved dimensions, placeholder & error states, zero original 3MB JPEGs in lists.
- **States:** Initial loading skeleton, populated, empty, offline cached, sync progress, refresh error.

---

## 3. Required Running-App Screenshot Verification Matrix

_(To be captured from running Android/iOS builds during Phase 12–13 — never mocked.)_

| #   | Screenshot                              | Status    | Path                                         | Visual Review Notes          |
| --- | --------------------------------------- | --------- | -------------------------------------------- | ---------------------------- |
| 1   | Explore — Light Mode (Ivory Default)    | `pending` | `docs/screenshots/01-explore-light.png`      | Pending Phase 5 & 13 capture |
| 2   | Explore — Dark Mode                     | `pending` | `docs/screenshots/02-explore-dark.png`       | Pending Phase 5 & 13 capture |
| 3   | Discover — Results Grid                 | `pending` | `docs/screenshots/03-discover-results.png`   | Pending Phase 6 & 13 capture |
| 4   | Discover — Search Active                | `pending` | `docs/screenshots/04-discover-search.png`    | Pending Phase 6 & 13 capture |
| 5   | Filter Bottom Sheet Open                | `pending` | `docs/screenshots/05-filters-open.png`       | Pending Phase 7 & 13 capture |
| 6   | Discover — Multi-Filters Applied        | `pending` | `docs/screenshots/06-filters-applied.png`    | Pending Phase 7 & 13 capture |
| 7   | Breed Detail — Overview Tab             | `pending` | `docs/screenshots/07-breed-overview.png`     | Pending Phase 8 & 13 capture |
| 8   | Breed Detail — Traits Tab               | `pending` | `docs/screenshots/08-breed-traits.png`       | Pending Phase 8 & 13 capture |
| 9   | Breed Detail — Gallery Tab              | `pending` | `docs/screenshots/09-breed-gallery.png`      | Pending Phase 8 & 13 capture |
| 10  | Full-Screen Gallery & Attribution Sheet | `pending` | `docs/screenshots/10-fullscreen-gallery.png` | Pending Phase 8 & 13 capture |
| 11  | Favorites Screen                        | `pending` | `docs/screenshots/11-favorites.png`          | Pending Phase 9 & 13 capture |
| 12  | Offline Mode Banner (Airplane Mode)     | `pending` | `docs/screenshots/12-offline-banner.png`     | Pending Phase 9 & 13 capture |
| 13  | Sync Progress Indicator                 | `pending` | `docs/screenshots/13-sync-progress.png`      | Pending Phase 5 & 13 capture |
| 14  | Settings & Storage Management           | `pending` | `docs/screenshots/14-settings.png`           | Pending Phase 9 & 13 capture |
