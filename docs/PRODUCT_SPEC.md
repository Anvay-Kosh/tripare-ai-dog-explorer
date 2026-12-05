# Product Specification — Tripare (`docs/PRODUCT_SPEC.md`)

## 1. Product Vision

**Tripare** (Tripare AI — Dog Breed Explorer) is an offline-first mobile encyclopedia for Android and iOS built with Expo SDK 58 and React Native. It helps prospective owners, families, and enthusiasts explore all 283 dog breeds from Dog API v2 with editorial clarity, warm nature-inspired typography and color, reliable offline browsing, and multi-dimensional temperament filtering.

## 2. Target Users

- Prospective dog adopters matching breeds to household conditions (children, other dogs, apartment living, exercise capacity, shedding/allergies).
- Mobile users browsing breed guides reliably in low-connectivity or offline environments after a single initial sync.

## 3. Core User Stories

1. **Breed Explorer:** Browse all 283 breeds smoothly (including offline after initial sync) with clear freshness indicators, group navigation, featured breed highlights, and cached thumbnails.
2. **Filtered Discovery:** Combine debounced FTS5 text search (name, alternate names, description) with multi-select filters across Breed Group (9 groups), Adult Size (Small/Medium/Large/Giant), Coat (`short`, `medium`, `long`, `wire`), Hypoallergenic status, and 1–5 Trait thresholds (`Good with children`, `Good with dogs`, `Good with strangers`, `Apartment suitability`, `Energy`).
3. **Rich Breed Profiles:** Inspect `Overview` (about, life/weight/height measurements, origin, coat, other names, recognition, sources), `Traits` (11 numeric scores + daily exercise duration + temperament tags), and `Gallery` (full-screen swipeable viewer with preserved photographer/license/source attribution).
4. **Offline Favorites & Data Management:** Save favorite breeds across restarts and dataset refreshes, switch Light (default) / Dark / System appearance, inspect SQLite + 100 MB managed image cache storage, clear image cache independently, or reset local data with confirmation.

## 4. Explicit Scope Boundaries

No authentication, user accounts, cloud backend, LLM/AI chat features, payments, or social feeds are included.
