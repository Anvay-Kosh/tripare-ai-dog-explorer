# UI/UX Specification (`docs/UI_UX_SPEC.md`)

## 1. Navigation Architecture (`src/app/`)

- **Primary Tabs (`(tabs)/_layout.tsx` + `CustomTabBar.tsx`):**
  1. **Explore (`/(tabs)/`):** Editorial home with `BrandMark`, sync freshness label, Settings trigger, Hero headline, search jump bar, 5 trait-accurate quick category shortcuts, featured breed card, horizontal Breed Groups carousel with live SQLite counts & photos, recently viewed strip, and alphabetical directory preview.
  2. **Discover (`/(tabs)/discover`):** Debounced FTS5 search bar, recent searches, Filter sheet trigger with active count badge, Sort selector sheet, Grid/List layout toggle, active filter removal pills, and virtualized `FlashList`.
  3. **Favorites (`/(tabs)/favorites`):** Offline-persisted saved breeds with grid/list toggle, instant removal, and `"Your favorite companions will appear here."` empty state.
- **Secondary Stack Routes:**
  - `/breed/[id]` — Breed Detail (`Overview`, `Traits`, `Gallery` tabs)
  - `/gallery/[id]?index=N` — Full-screen swipeable image viewer + `ImageAttributionSheet`
  - `/settings` — Appearance (`Light` default | `Dark` | `System`), Sync controls, Storage cache metrics, Clear cache, Reset local data
  - `/about` — Data source attribution, CC image notice, OFL font & open-source stack

## 2. Screen States Coverage

- **Initial Loading:** Shimmering `Skeleton` blocks (Explore & Discover) or `LoadingIndicator` (Detail/Favorites) respecting reduced motion.
- **Offline Cached:** Non-blocking `OfflineBanner` (`"You're offline. Showing saved breeds."`) while all local search, filters, traits, favorites, and cached thumbnails remain fully functional.
- **Refresh Failed:** Non-blocking `SyncErrorBanner` (`"Couldn't update breeds. Your saved library is still available."`) with retry CTA; active snapshot stays intact.
- **Empty & Missing Data:** Clear empty states with actionable recovery buttons; missing breed fields display `"Not available"`, never `0` or fabricated defaults.
