# Accessibility Guide (`docs/ACCESSIBILITY.md`)

## 1. Screen Reader & Semantic Roles

- Every interactive icon button (`IconButton`, `BreedFavoriteButton`, back, settings, clear, gallery controls) defines explicit `accessibilityRole="button"` and descriptive `accessibilityLabel`.
- Tabs (`CustomTabBar`, `BreedDetailScreen` Overview/Traits/Gallery, `SegmentedControl`) set `accessibilityRole="tab"` and `accessibilityState={{ selected }}`.
- Filter chips (`SelectionChip`), sort options (`RadioButton` / `SortSelectorSheet`), and switches (`Toggle`) communicate `accessibilityState` (`selected`, `checked`, `disabled`, `busy`).

## 2. Visual & Motor Ergonomics

- **Touch Targets:** Minimum `48 × 48pt` (`dimensions.minTouchTarget = 48`) on buttons, search input, icon buttons, and tab items.
- **Non-Color Status Encoding:** Trait scores display explicit text interpretations (`Very low`..`Very high`, or `Not available`), `OfflineBanner` pairs icon + text, and `TraitScale` provides combined accessible labels (`"Energy level: High, 4 out of 5"`).
- **Dynamic Type:** `AppText` enables `allowFontScaling={true}` with generous line heights (`1.35x–1.5x`) and flexible wrapping containers (`flexWrap: 'wrap'`).
- **Reduced Motion:** `PressableScale`, `BreedFavoriteButton`, `Skeleton`, `BottomSheet`, and `BreedImage` honor `useReducedMotion()`.

## 3. Verification Status

- Component accessibility labels and state assertions are covered in `src/__tests__/ui/storeAndComponents.test.tsx`.
- Physical VoiceOver (iOS) / TalkBack (Android) traversal: `NOT TESTED` (requires device/simulator runtime).
