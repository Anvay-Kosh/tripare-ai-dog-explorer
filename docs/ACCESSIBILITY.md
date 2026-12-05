# Accessibility Guide (`docs/ACCESSIBILITY.md`)

## 1. Screen Reader & Semantic Roles

- **Action Controls:** Every interactive button, card, and icon control (`AppButton`, `IconButton`, `ClearButton`, `BreedCard`, `BreedFavoriteButton`, Gallery thumbnails, `Close` / `Credits` / `Back` / `Settings` buttons, source links) declares explicit `accessibilityRole` (`button` or `link`), contextual `accessibilityLabel`, and dynamic `accessibilityState` (`disabled`, `busy`, `selected`).
- **Headers & Navigation:** Screen titles (`Explore`, `Discover breeds`, `Favorites`, `Settings`, `About Tripare`), Breed Detail headings, `BreedGroupHeader` group titles, `FilterBottomSheet` sections, `BottomSheet` headers, `EmptyState` / `ErrorState` titles, and `CustomAlertOverlay` headings declare `accessibilityRole="header"`.
- **Tab Navigation & Tab Lists:** `CustomTabBar`, Breed Detail tabs (`Overview | Traits | Gallery`), and `SegmentedControl` (`Light | Dark | System`) declare `accessibilityRole="tablist"` on containers and `accessibilityRole="tab"` + `accessibilityState={{ selected }}` on each tab.
- **Filter Controls & Status Announcers:**
  - `SelectionChip`, `Checkbox`, `RadioButton`, `Toggle`, `TraitSlider`, and `SortSelectorSheet` expose `accessibilityRole` (`button`, `checkbox`, `radio`, `switch`) + `accessibilityState`, with human-friendly removal labels in `SortAndFilterBar` (e.g., `"Remove Size: small filter"`).
  - `OfflineBanner` uses `accessibilityRole="text"` + `accessibilityLiveRegion="polite"` with combined offline + last-synced readout; `SyncErrorBanner` and `CustomAlertOverlay` use `accessibilityRole="alert"` (+ `accessibilityViewIsModal` on modals/sheets).
  - `SyncStatusWatcher` and `NetworkProvider` emit polite screen reader announcements via `AccessibilityInfo.announceForAccessibility(...)` on connectivity loss/restoration and sync completion/failure.
  - `InfoRow` (`BreedMeasurements` / `BreedOrigin`) and `TraitScale` group label + value into single semantic readouts (e.g., `"Energy level: Moderate, 3 out of 5"`).

## 2. Visual & Motor Ergonomics

- **Touch Targets:** Minimum `48 × 48pt` (`dimensions.minTouchTarget = 48`) across buttons, search input, icon buttons, filter pills, and tab items.
- **Non-Color Status Encoding:** Trait bars pair visual fill segments with explicit text ratings (`Very low`..`Very high`, or `Not available`), `OfflineBanner` pairs icon + copy + relative timestamp, and status bars dynamically match Dark Mode (`light` style) and Light Mode (`dark` style).
- **Dynamic Type & Reduced Motion:** `AppText` keeps `allowFontScaling={true}` with generous line heights (`1.35x–1.5x`) and wrapping rows; `PressableScale`, `BreedFavoriteButton`, `Skeleton`, `BottomSheet`, and `BreedImage` respect `useReducedMotion()`.

## 3. Verification Status

- **Automated Jest / RNTL assertions:** Covered in `src/__tests__/ui/storeAndComponents.test.tsx`.
- **Android UI Hierarchy (`uiautomator dump`):** Verified semantic `content-desc` and clickable bounds across Explore, Discover, Filter Sheet, Breed Detail, Gallery Viewer, Attribution, Favorites, Settings, About, and Dark Mode on `Pixel_7_Pro` Release APK.
- **iOS Accessibility Query End-to-End (`TripareUITests` XCUITest):** Executed on `iPhone 17` Release build (`1 test, 0 failures`, matching elements directly by `accessibilityLabel` across the full app walkthrough).
- **Spoken Audio Gesture Pass (physical VoiceOver / TalkBack speaker audio):** `NOT TESTED` in headless simulator/emulator.
