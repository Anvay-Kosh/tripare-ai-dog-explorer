# Dog API v2 — Live Audit Report (`docs/API_AUDIT.md`)

**Audit Date:** 2026-12-06  
**Target Base URL:** `https://dogapi.dog/api/v2`  
**Documentation:** `https://dogapi.dog/docs/api-v2`  
**Verification Method:** Live HTTP `GET` requests across all breed pages (`page[number]=1..7`, `page[size]=48`), `GET /groups`, `GET /groups?page[size]=50`, `GET /breeds/:id` detail comparisons, and `HEAD` inspection of `images.dogapi.dog` asset variants.

---

## 1. Endpoint Results Summary

| Endpoint                                           | HTTP Status     | Records Returned  | Notes                                                                                          |
| -------------------------------------------------- | --------------- | ----------------- | ---------------------------------------------------------------------------------------------- |
| `GET /breeds?page[number]=1&page[size]=48`         | `200 OK`        | 48                | `meta.pagination.records = 283`, `last = 6`, `next = 2`                                        |
| `GET /breeds?page[number]=2..5&page[size]=48`      | `200 OK`        | 48 each           | `first = 1`, `prev`, `next`, `last = 6`, `records = 283`                                       |
| `GET /breeds?page[number]=6&page[size]=48`         | `200 OK`        | 43                | Final page (`48 * 5 + 43 = 283`). `next` and `last` omitted from `meta.pagination` and `links` |
| `GET /breeds?page[number]=7&page[size]=48`         | `200 OK`        | 0 (`data: []`)    | `meta.pagination = { current: 7, first: 1, prev: 6, records: 283 }`                            |
| `GET /groups`                                      | `200 OK`        | 9                 | All 9 groups fit on page 1 (`meta.pagination = { current: 1, records: 9 }`)                    |
| `GET /groups?page[size]=50`                        | `200 OK`        | 9                 | Same 9 groups returned                                                                         |
| `GET /breeds/:id` (valid UUID)                     | `200 OK`        | 1 object          | Identical attributes and relationships to list endpoint items                                  |
| `GET /breeds/00000000-0000-0000-0000-000000000000` | `404 Not Found` | Empty body (`""`) | Response header `content-type: application/vnd.api+json`, body length 0 (not JSON!)            |

- **Total Unique Breeds:** **283** (0 duplicate IDs across pages 1–6).
- **Total Breed Groups:** **9**.
- **Total JSON Payload (all 6 breed pages combined):** **1,843,177 bytes** (~1.76 MB raw UTF-8 JSON).
- **Authentication:** None required. `Accept: application/vnd.api+json` works cleanly.
- **Caching Headers Observed:** `cache-control: max-age=300, public, stale-while-revalidate=3600`.

---

## 2. Sample Sanitized Response Structures

### 2.1 `GET /breeds?page[number]=1&page[size]=48` (Excerpt)

```json
{
  "data": [
    {
      "id": "036feed0-da8a-42c9-ab9a-57449b530b13",
      "type": "breed",
      "attributes": {
        "name": "Affenpinscher",
        "description": "The Affenpinscher is a small and playful breed...",
        "life": { "min": 14, "max": 16 },
        "male_weight": { "min": 4, "max": 6 },
        "female_weight": { "min": 4, "max": 6 },
        "hypoallergenic": true,
        "male_height": { "min": 23, "max": 29 },
        "female_height": { "min": 23, "max": 29 },
        "origin": { "era": "17th century", "region": "Central Europe", "country": "Germany" },
        "coat": {
          "type": "wire",
          "length": "short",
          "colors": ["black", "gray", "silver", "red", "black and tan"]
        },
        "traits": {
          "energy": 3,
          "barking": 3,
          "drooling": 1,
          "grooming": 3,
          "shedding": 2,
          "temperament": ["confident", "curious", "stubborn", "playful", "alert", "mischievous"],
          "trainability": 3,
          "good_with_dogs": 3,
          "exercise_minutes": 30,
          "apartment_friendly": 5,
          "good_with_children": 3,
          "good_with_strangers": 2
        },
        "other_names": ["Monkey Terrier", "Affen", "Diablotin Moustachu"],
        "recognized_by": ["AKC", "FCI", "UKC", "KC", "CKC", "ANKC", "NZKC"],
        "sources": [
          {
            "url": "https://images.akc.org/pdf/breeds/standards/Affenpinscher.pdf",
            "title": "Official Standard of the Affenpinscher (AKC)"
          }
        ],
        "images": [
          {
            "id": "1861dc37-a00b-4e34-b9b8-8c03b6e58b61",
            "url": "https://images.dogapi.dog/01v98q4ttqulz609aw8r5h8i1g44",
            "thumb": "https://images.dogapi.dog/zpwegcab6hzq09q0eyl8oxf66lve",
            "medium": "https://images.dogapi.dog/f57sae5b2xqi6pxdq6r8tw1h4c8t",
            "large": "https://images.dogapi.dog/21mg55zlym6nq3o6cm56v0itkdad",
            "attribution": {
              "author": "Futurebreak",
              "license": "CC0",
              "license_url": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
              "source": "wikimedia_commons",
              "source_url": "https://commons.wikimedia.org/wiki/File:Affenpinscher_breed.jpg"
            }
          }
        ]
      },
      "relationships": {
        "group": {
          "data": {
            "id": "f56dc4b1-ba1a-4454-8ce2-bd5d41404a0c",
            "type": "group"
          }
        }
      }
    }
  ],
  "meta": {
    "pagination": {
      "current": 1,
      "next": 2,
      "last": 6,
      "records": 283
    }
  },
  "links": {
    "self": "https://dogapi.dog/api/v2/breeds?page[number]=1&page[size]=48",
    "current": "https://dogapi.dog/api/v2/breeds?page[number]=1&page[size]=48",
    "next": "https://dogapi.dog/api/v2/breeds?page[number]=2&page[size]=48",
    "last": "https://dogapi.dog/api/v2/breeds?page[number]=6&page[size]=48"
  }
}
```

### 2.2 Sparse / Partial Object Example (`Bavarian Mountain Scent Hound`)

`GET /breeds/406e8454-d350-4187-9788-6d857ee52e06` (identical in list and detail responses):

```json
{
  "male_height": {},
  "female_height": {},
  "origin": {},
  "coat": {},
  "traits": {},
  "other_names": [],
  "recognized_by": [],
  "sources": []
}
```

**Important Finding:** Missing nested objects are serialized as `{}` (empty objects with omitted keys), NOT `null`! Zod schemas must accept `.optional()` (or `.nullish()`) on every nested key inside `life`, `male_weight`, `female_weight`, `male_height`, `female_height`, `origin`, `coat`, and `traits`.

### 2.3 `GET /groups` (Excerpt)

Returns 9 groups:

1. `Foundation Stock Service` (`8000793f-a1ae-4ec4-8d55-ef83f1f644e5`) — 72 breeds
2. `Herding Group` (`b8e4e89d-057f-432a-9e58-0b85b29b693c`) — 32 breeds
3. `Hound Group` (`be0147df-7755-4228-b132-2518c0c6d10d`) — 32 breeds
4. `Miscellaneous Class` (`d4b72541-a1c6-46d7-b13c-709e148c7884`) — 9 breeds
5. `Non-Sporting Group` (`7f6ea988-366a-4e20-b4ba-4d04274fea61`) — 21 breeds
6. `Sporting Group` (`ab110192-e41b-43ff-a630-f7aee156b33a`) — 32 breeds
7. `Terrier Group` (`1bbf373b-1937-4e73-9863-45385daa4979`) — 31 breeds
8. `Toy Group` (`f56dc4b1-ba1a-4454-8ce2-bd5d41404a0c`) — 23 breeds
9. `Working Group` (`56081cf0-fdf2-4114-9bf7-23a3f5b6af91`) — 31 breeds

Sum of `relationships.breeds.data` across all 9 groups = `72 + 32 + 32 + 9 + 21 + 32 + 31 + 23 + 31 = 283`.

---

## 3. Actual Pagination Contract

- **Query Parameters:** `page[number]` (1-indexed integer) and `page[size]` (`48`).
- **Meta Pagination Fields:**
  - `current`: integer (present on all pages)
  - `records`: integer (`283`, authoritative total)
  - `first`, `prev`: present when `current > 1`
  - `next`, `last`: **present only when a next page exists**; omitted on the final page (page 6) and beyond (page 7).
- **Termination Condition:** Stop when `meta.pagination.next` is `null`/`undefined` OR `links.next` is absent OR `data.length === 0`. Cross-check `uniqueBreeds.size === meta.pagination.records` during validation.

---

## 4. Field Inventory & Nullability Across All 283 Breeds

| Field                                        | Present Count            | Null / Empty Count     | Observed Value Range / Enum                                                                                                     |
| -------------------------------------------- | ------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `id` / `attributes.name`                     | 283                      | 0                      | UUID string / non-empty string                                                                                                  |
| `description`                                | 283                      | 0                      | Non-empty text                                                                                                                  |
| `hypoallergenic`                             | 283                      | 0                      | `true` / `false`                                                                                                                |
| `life.min` / `life.max`                      | 283                      | 0                      | Numeric years                                                                                                                   |
| `male_weight` / `female_weight`              | 283                      | 0                      | Numeric kg (all 283 classify into size buckets; 0 unknown)                                                                      |
| `male_height`                                | 279                      | 4                      | `{}` on 4 breeds (Bavarian Mountain Scent Hound, Brussels Griffon, Bull Terrier, Cesky Terrier)                                 |
| `female_height`                              | 277                      | 6                      | `{}` on 6 breeds (the 4 above + Glen of Imaal Terrier, Saluki)                                                                  |
| `origin.country`                             | 281                      | 2                      | Missing on Bavarian Mountain Scent Hound & Czechoslovakian Vlcak                                                                |
| `origin.region`                              | 233                      | 50                     | Optional string                                                                                                                 |
| `origin.era`                                 | 179                      | 104                    | Optional string                                                                                                                 |
| `coat.type`                                  | 282                      | 1                      | `double` (95), `smooth` (62), `wire` (35), `long` (26), `short` (23), `curly` (19), `medium` (15), `hairless` (4), `corded` (3) |
| `coat.length`                                | 282                      | 1                      | `short` (126), `medium` (102), `long` (50), `hairless` (4)                                                                      |
| `coat.colors`                                | 278                      | 5                      | Array of lowercase strings                                                                                                      |
| `other_names`                                | 272                      | 11                     | Array of strings                                                                                                                |
| `recognized_by`                              | 280                      | 3                      | Array of kennel club abbreviations                                                                                              |
| `sources`                                    | 282                      | 1                      | Array of `{ title, url }`                                                                                                       |
| `relationships.group.data.id`                | 283                      | 0                      | Always present in live data!                                                                                                    |
| `traits` (object)                            | 282                      | 1                      | `{}` on Bavarian Mountain Scent Hound                                                                                           |
| `traits.energy`                              | 282                      | 1                      | `2..5`                                                                                                                          |
| `traits.barking`                             | 282                      | 1                      | `1..5`                                                                                                                          |
| `traits.drooling`                            | 282                      | 1                      | `1..5`                                                                                                                          |
| `traits.grooming`                            | 282                      | 1                      | `1..5`                                                                                                                          |
| `traits.shedding`                            | 282                      | 1                      | `1..5`                                                                                                                          |
| `traits.trainability`                        | 282                      | 1                      | `2..5`                                                                                                                          |
| `traits.good_with_dogs`                      | 282                      | 1                      | `1..5`                                                                                                                          |
| `traits.exercise_minutes`                    | 282                      | 1                      | `20..120` (duration in minutes, NOT 1–5 scale)                                                                                  |
| `traits.apartment_friendly`                  | 282                      | 1                      | `1..5`                                                                                                                          |
| `traits.good_with_children`                  | 282                      | 1                      | `2..5`                                                                                                                          |
| `traits.good_with_strangers`                 | 282                      | 1                      | `1..5`                                                                                                                          |
| `traits.temperament`                         | 282                      | 1                      | Non-empty string array when `traits` populated                                                                                  |
| `images`                                     | 283 breeds (2,354 total) | 0 breeds with 0 images | `1..10` images per breed (NOTE: spec estimated "up to 9", live max is **10**!)                                                  |
| `images[].url / thumb / medium / large`      | 2,354                    | 0                      | All 4 URLs populated on all 2,354 images                                                                                        |
| `images[].attribution.author`                | 2,293                    | 61                     | Nullable string                                                                                                                 |
| `images[].attribution.license`               | 2,354                    | 0                      | e.g., `CC0`, `CC BY 2.0`, `CC BY 2.5`, `CC BY-SA 3.0`, `CC BY-SA 4.0`                                                           |
| `images[].attribution.license_url`           | 2,157                    | 197                    | Nullable URL string                                                                                                             |
| `images[].attribution.source` / `source_url` | 2,354                    | 0                      | e.g., `wikimedia_commons`                                                                                                       |

---

## 5. Image Asset Measurements (`images.dogapi.dog`)

Measured via `HEAD` on Affenpinscher image #1 (`1861dc37-a00b-4e34-b9b8-8c03b6e58b61`):

| Variant          | Content-Type | Content-Length             | Caching Role                                                                                                                      |
| ---------------- | ------------ | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `thumb`          | `image/webp` | 20,442 bytes (~20 KB)      | Pre-cached on initial sync for all 283 primary breed images (~5–8 MB total); used in BreedCard lists/grids and gallery thumbnails |
| `medium`         | `image/webp` | 62,354 bytes (~61 KB)      | Loaded/upgraded on Breed Detail hero and cached within 100 MB LRU budget                                                          |
| `large`          | `image/webp` | 195,632 bytes (~191 KB)    | Loaded on demand in Full-Screen Gallery Viewer (`+1/-1` adjacent prefetch)                                                        |
| `url` (original) | `image/jpeg` | 3,267,134 bytes (~3.12 MB) | Never fetched in lists or proactively cached; fallback only                                                                       |

---

## 6. Detail Enrichment Findings

**Critical Verification:** Direct deep-equality comparison between `GET /breeds?page[number]=N&page[size]=48` items and `GET /breeds/:id` items (`Affenpinscher`, `English Cocker Spaniel`, `Yorkshire Terrier`, `Bavarian Mountain Scent Hound`) proves **`list_item === detail_item`**.

- List responses already contain all 15 attribute fields (description, measurements, origin, coat, all 11 traits + temperament, other_names, recognized_by, sources, full images array with attribution) AND `relationships.group.data.id`.
- Even sparse records (e.g. `Bavarian Mountain Scent Hound`) return identical `{}` fields from `/breeds/:id`.
- **Sync Architecture Implication:**
  - Initial sync marks `detail_complete = 1` for every breed whose list payload contains the full schema (`description !== null` or `images` present, etc.).
  - We do **NOT** fire 283 redundant `GET /breeds/:id` requests during initial sync, conserving bandwidth and staying far under the 300 req/min rate limit.
  - A bounded `DetailEnrichmentPool` (concurrency 4, token-bucket rate limiter, AbortController) remains wired into `SyncOrchestrator` for any record flagged `detail_complete = 0` (future API changes where list becomes summary-only), and `GET /breeds/:id` powers single-breed on-demand refresh via TanStack Query.

---

## 7. Normalization Decisions & Existing Repo Defect Discovery

1. **Relationship Extraction Bug in Existing Repo:** Existing `src/services/api/schemas/apiSchemas.ts` omits `relationships` and `src/services/api/normalizers/normalize.ts` hardcodes `groupId: null`! Fixing this to parse `relationships?.group?.data?.id ?? null` immediately restores all 9 groups across 283 breeds.
2. **Coat Normalization:** `wire` exists exclusively in `coat.type` (35 breeds), never in `coat.length`. Keep `coat.length` (`short | medium | long | hairless | null`) and `coat.type` (`wire | double | smooth | ... | null`) separate; map coat filter `'wire'` to `coat_type = 'wire'`, and `'short' | 'medium' | 'long'` to `coat_length`.
3. **Size Classification:** Combine `mins = [male_weight.min, female_weight.min].filter(nonNull)`, `maxs = [male_weight.max, female_weight.max].filter(nonNull)`. `midpoint = (min(mins) + max(maxs)) / 2`. Bands: `<10` small (67), `10..<25` medium (106), `25..<40` large (74), `>=40` giant (36), missing -> `'unknown'` (0 in current dataset).
4. **404 Error Handling:** `404` responses return `content-type: application/vnd.api+json` with an empty body (`""`). `client.ts` must safely check `content-length` / `response.text()` before attempting `JSON.parse`.
5. **Images per Breed:** Expect up to 10+ images per breed (spec said ~9; live API has up to 10, total 2,354). Do not cap array length.
