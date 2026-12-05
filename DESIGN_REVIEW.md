# Tripare AI — Visual & UX Design Review (`DESIGN_REVIEW.md`)

**Design Direction:** Light-first warm editorial encyclopedia — **Ivory (`#F7F5EF`)** canvas, crisp **Pure White (`#FFFFFF`)** cards with subtle **Stone (`#E5E3DB`)** borders, **Deep Forest Green (`#183C32`)** primary actions, and **Terracotta (`#D97757`)** secondary accents.  
**Default Theme:** `'light'` (Dark mode `#141A17` / `#1D2520` / `#A5C6AE` independently tuned and selectable in Settings).

---

## 1. Phase 0 Baseline Audit of Existing Prototype & Final Resolutions

All baseline Bolt prototype defects identified in Phase 0 have been fixed and verified visually on running iOS and Android builds:

| Area                     | Original Prototype Defect                                                                      | Implemented Resolution & Verification                                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Theme Default**        | `useThemeStore.ts` defaulted to `'system'`; `app.json` forced `'automatic'`                    | Single `useRootStore` `themeSlice` defaults to `'light'` (Ivory `#F7F5EF`); `'dark'` & `'system'` work cleanly  |
| **Typography**           | `Manrope` & `DM Sans` weights referenced in `typography.ts` were never loaded in `_layout.tsx` | Bundled 9 local Manrope & DM Sans `.ttf` weights + SIL OFL licenses; loaded via `useFonts` before Splash hides  |
| **Branding**             | Named `"bolt-expo-nativewind"`; no Tripare wordmark or emblem                                  | Created Tripare geometric squircle emblem & wordmarks (`assets/branding/`, `BrandMark`)                         |
| **Safe Areas**           | Hardcoded `paddingTop` instead of `react-native-safe-area-context` insets                      | Standardized `SafeAreaScreen` + safe-area insets across every screen and Dark/Gallery status bar contrast       |
| **Explore Quick Chips**  | Inactive chips and mis-mapped "Low shedding" chip                                              | Mapped directly to domain trait/size filters (`small`, `goodWithChildren>=4`, `apartmentFriendly>=4`, etc.)     |
| **Explore Group Cards**  | Text-only boxes with `0` count (`groupId: null` bug)                                           | Live SQLite counts + representative Dog API photography across all 9 groups                                     |
| **Discover Cards**       | Hardcoded `width={160}` regardless of viewport width                                           | Responsive 2-column grid + compact 1-column list toggle inside grouped/flat `FlashList`                         |
| **Filter Sheet**         | Unstyled `<Modal>` with missing summary and scroll handling                                    | Gesture-friendly `FilterBottomSheet` with live `Show results (N)` counter and active filter chips               |
| **Breed Detail Hero**    | Negative margin hack and RN `Image`                                                            | Safe-area floating back/share/favorite controls, `ExpoImage` cache fallback, photo count badge                  |
| **Breed Detail Tabs**    | Basic tabs without `/gallery/[id]` or attribution sheet                                        | Animated tabs (`Overview`, `Traits`, `Gallery`), swipeable zoom viewer `/gallery/[id]`, `ImageAttributionSheet` |
| **Traits Visualization** | Plain text `exerciseMinutes`, raw bars without interpretation                                  | Duration meter + visual 5-segment `TraitScale` with neutral interpretations and full screen reader labels       |
| **Offline & Sync UX**    | Minimal banner without retry or freshness telemetry                                            | `OfflineBanner`, `SyncErrorBanner` with retry CTA, `SyncProgressIndicator`, and `LastSyncedLabel`               |

---

## 2. Screen-by-Screen Review & Visual Fixes Applied

During human visual review of the running iOS Simulator and Android Emulator captures, the following issues were caught and resolved:

1. Eliminated iOS `openurl` confirmation dialogs by automating native XCUITest interactions cleanly inside the app.
2. Fixed iOS container UUID path migration in `ImageCacheService` and remote fallback in `BreedImage` so cached thumbnails survive app binary updates without `-1100` `NSURLErrorDomain` failures.
3. Fixed iOS Dark Mode and full-screen Gallery status bar text contrast (`setStatusBarStyle` + `GalleryViewer` light status bar).

---

## 3. Running-App Screenshot Verification Matrix (iOS & Android)

Every screenshot below was captured directly from running Release builds (`iPhone 17` iOS 27.2 & `Pixel_7_Pro` Android) and visually inspected:

| #   | Screen / State                          | Status     | iOS Capture                                                                                                                     | Android Capture                                                                                                                             |
| --- | --------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Explore — Light Mode (Ivory Default)    | `verified` | [ios/01-explore-light.png](docs/screenshots/ios/01-explore-light.png)                                                           | [android/01-explore-light.png](docs/screenshots/android/01-explore-light.png)                                                               |
| 2   | Discover — Grouped Grid (Light)         | `verified` | [ios/02-discover-grouped-light.png](docs/screenshots/ios/02-discover-grouped-light.png)                                         | [android/02-discover-grouped-light.png](docs/screenshots/android/02-discover-grouped-light.png)                                             |
| 3   | Discover — Grouped Grid (Dark Mode)     | `verified` | [ios/13-discover-dark.png](docs/screenshots/ios/13-discover-dark.png)                                                           | [android/13-discover-dark.png](docs/screenshots/android/13-discover-dark.png)                                                               |
| 4   | Filter Bottom Sheet (Closed / Selected) | `verified` | [ios/03b-filters-selected.png](docs/screenshots/ios/03b-filters-selected.png)                                                   | [android/03b-filters-selected.png](docs/screenshots/android/03b-filters-selected.png)                                                       |
| 5   | Discover — Filtered (`Small` + `Wire`)  | `verified` | [ios/04-discover-filtered-small-wire.png](docs/screenshots/ios/04-discover-filtered-small-wire.png)                             | [android/04-discover-filtered-small-wire.png](docs/screenshots/android/04-discover-filtered-small-wire.png)                                 |
| 6   | Breed Detail — Overview Tab             | `verified` | [ios/05-breed-detail-overview.png](docs/screenshots/ios/05-breed-detail-overview.png)                                           | [android/05-breed-detail-overview.png](docs/screenshots/android/05-breed-detail-overview.png)                                               |
| 7   | Breed Detail — Traits Tab               | `verified` | [ios/06-breed-detail-traits.png](docs/screenshots/ios/06-breed-detail-traits.png)                                               | [android/06-breed-detail-traits.png](docs/screenshots/android/06-breed-detail-traits.png)                                                   |
| 8   | Breed Detail — Gallery Tab              | `verified` | [ios/07-breed-detail-gallery.png](docs/screenshots/ios/07-breed-detail-gallery.png)                                             | [android/07-breed-detail-gallery.png](docs/screenshots/android/07-breed-detail-gallery.png)                                                 |
| 9   | Full-Screen Gallery & Attribution Sheet | `verified` | [ios/08-gallery-viewer.png](docs/screenshots/ios/08-gallery-viewer.png) / [09](docs/screenshots/ios/09-gallery-attribution.png) | [android/08-gallery-viewer.png](docs/screenshots/android/08-gallery-viewer.png) / [09](docs/screenshots/android/09-gallery-attribution.png) |
| 10  | Favorites Screen                        | `verified` | [ios/10-favorites-light.png](docs/screenshots/ios/10-favorites-light.png)                                                       | [android/10-favorites-light.png](docs/screenshots/android/10-favorites-light.png)                                                           |
| 11  | Settings & Storage Telemetry            | `verified` | [ios/11-settings-light.png](docs/screenshots/ios/11-settings-light.png)                                                         | [android/11-settings-light.png](docs/screenshots/android/11-settings-light.png)                                                             |
| 12  | About & Open-Source Attribution         | `verified` | [ios/12-about-light.png](docs/screenshots/ios/12-about-light.png)                                                               | [android/12-about-light.png](docs/screenshots/android/12-about-light.png)                                                                   |
| 13  | Offline Mode Banner (Airplane Mode)     | `verified` | — (verified offline UI in Android capture & live DB cache on iOS)                                                               | [android/14-offline-banner.png](docs/screenshots/android/14-offline-banner.png)                                                             |
| 14  | Full iOS Simulator Walkthrough Video    | `verified` | [docs/media/ios-walkthrough.mp4](docs/media/ios-walkthrough.mp4)                                                                | —                                                                                                                                           |
