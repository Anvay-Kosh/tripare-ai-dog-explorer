# Motion Design System (`docs/MOTION_DESIGN.md`)

All motion parameters are centralized in `src/theme/animation.ts`:

## 1. Timing & Spring Tokens

- **Durations:** `instant = 100ms`, `micro = 150ms`, `fast = 200ms`, `normal = 280ms`, `medium = 350ms`, `slow = 450ms`, `emphasis = 600ms`.
- **Easing:** `easeIn`, `easeOut`, `easeInOut` via Reanimated `Easing.cubic`.
- **Springs:** `responsiveSpring` (`damping: 20, stiffness: 260, mass: 0.9`) and `gentleSpring` (`damping: 24, stiffness: 180, mass: 1`).

## 2. Interaction Specs

- **PressableScale (`src/components/ui/PressableScale.tsx`):** Scales to `0.98` over `100ms` on press-in and returns smoothly over `130ms`.
- **Favorite Pulse (`src/features/breeds/components/BreedFavoriteButton.tsx`):** Immediate optimistic update accompanied by a `1.2x` scale pulse (`150ms`) and light/medium haptic feedback.
- **BottomSheet (`src/components/ui/BottomSheet.tsx`):** Spring entrance, dimmed overlay, pan-down dismissal on the handle/header (`>110px` or velocity `>750`), and nested scroll safety (`nestedScrollEnabled` on body `ScrollView`).
- **Skeletons (`src/components/ui/States.tsx`):** Subtle opacity pulse (`0.45–0.95`) automatically cancelled on unmount or when `active={false}`.

## 3. Reduced Motion

Every Reanimated component (`PressableScale`, `BreedFavoriteButton`, `BottomSheet`, `Skeleton`, `BreedImage`) checks `useReducedMotion()` and disables or simplifies motion transitions when enabled at the OS level.
