# Design System (`docs/DESIGN_SYSTEM.md`)

## 1. Brand & Aesthetic Philosophy

Tripare uses a **light-first editorial encyclopedia aesthetic**:

- **Default Theme:** `light` (warm Ivory `#F7F5EF` canvas, crisp `#FFFFFF` card surfaces, `#EFEEE7` secondary surface, `#E5E3DB` subtle hairline borders).
- **Primary Action Color:** Deep Forest Green (`#183C32` in light mode; Sage `#A5C6AE` in dark mode).
- **Secondary Accent:** Terracotta (`#D97757` in light mode; `#E38D70` in dark mode).
- **Zero hardcoded feature colors:** Every screen and component reads semantic tokens via `useTheme().colors` (`src/theme/`).

## 2. Color Tokens (`src/theme/colors.ts`)

| Token              | Light Mode (Default) | Dark Mode |
| ------------------ | -------------------- | --------- |
| `background`       | `#F7F5EF`            | `#141A17` |
| `surface`          | `#FFFFFF`            | `#1D2520` |
| `surfaceSecondary` | `#EFEEE7`            | `#252F29` |
| `primary`          | `#183C32`            | `#A5C6AE` |
| `primaryHover`     | `#245344`            | `#BBD5C1` |
| `primarySoft`      | `#E5EEE8`            | `#263A2F` |
| `accent`           | `#D97757`            | `#E38D70` |
| `accentSoft`       | `#F7E8E1`            | `#442D27` |
| `textPrimary`      | `#262B27`            | `#F0F1E9` |
| `textSecondary`    | `#73786F`            | `#B5BBAF` |
| `textMuted`        | `#9A9D94`            | `#858D82` |
| `border`           | `#E5E3DB`            | `#354139` |
| `divider`          | `#ECEAE3`            | `#303A33` |
| `success`          | `#397B5B`            | `#8DC5A0` |
| `warning`          | `#BA8541`            | `#E0B46F` |
| `error`            | `#B94F49`            | `#E38C83` |
| `information`      | `#557C98`            | `#8CB3D1` |

## 3. Typography (`src/theme/typography.ts` & `assets/fonts/`)

Bundled locally with SIL OFL 1.1 licenses (`assets/fonts/licenses/`):

- **Manrope** (`Regular`, `Medium`, `SemiBold`, `Bold`, `ExtraBold`) — display headlines, screen headers, breed titles, numeric values.
- **DM Sans** (`Regular`, `Medium`, `SemiBold`, `Bold`) — body copy, metadata, inputs, chips, buttons.

## 4. Spacing, Radius, Elevation & Icons

- **Spacing (`src/theme/spacing.ts`):** 4pt scale (`space1 = 4` through `space20 = 80`). Default screen horizontal padding `20pt`.
- **Radius (`src/theme/radius.ts`):** `radiusXS = 6`, `radiusSM = 10`, `radiusMD = 14`, `radiusLG = 18`, `radiusXL = 24`, `radius2XL = 30`, `radiusFull = 999` with `borderCurve: 'continuous'`.
- **Elevation (`src/theme/elevation.ts`):** `none`, `subtle`, `card`, `floating`, `modal` — prioritizing `1px` border contrast over heavy shadows.
- **Icons (`src/theme/icons.tsx`):** Centralized `AppIcon` wrapping `lucide-react-native` (`16`, `20`, `24`, `28`, `32`). Zero emojis in production UI.
