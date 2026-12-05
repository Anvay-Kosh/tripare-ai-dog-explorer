# API Contract (`docs/API_CONTRACT.md`)

**Base URL:** `https://dogapi.dog/api/v2` (configurable via `EXPO_PUBLIC_DOG_API_BASE_URL`)  
**Content-Type / Accept:** `application/vnd.api+json`  
**Authentication:** None required.

## 1. Endpoints (`src/services/api/endpoints.ts`)

- `GET /breeds?page[number]={page}&page[size]=48` — Paginated JSON:API breed collection.
- `GET /breeds/{id}` — Single JSON:API breed resource (used for on-demand refresh & enrichment fallback).
- `GET /groups?page[size]=50` — Breed group resources (returns 9 groups).

## 2. Pagination (`src/services/api/pagination.ts`)

`traverseAllBreedPages` starts at page 1, tracks visited page numbers to prevent cycles, deduplicates breeds by `id`, reads `meta.pagination.next` (with regex fallback on `links.next`), and stops when `nextPage === null` or `data.length === 0`.

## 3. Zod Validation & Normalization (`src/services/api/schemas/apiSchemas.ts`, `normalizers/normalize.ts`)

- Parses `relationships.group.data.id` into `Breed.groupId` (`string | null`).
- Handles sparse `{}` nested objects (`traits: {}`, `coat: {}`, `origin: {}`, `male_height: {}`, `female_height: {}`) by normalizing omitted fields to `null` or `[]`.
- Preserves all image variants (`url`, `thumb`, `medium`, `large`) and full `attribution` (`author`, `license`, `license_url`, `source`, `source_url`).

## 4. Error Handling (`src/services/api/client.ts`, `errors.ts`)

- **Empty Error Bodies:** Reads `response.text()` before `JSON.parse()` so empty `404` bodies do not throw `SyntaxError`.
- **Retry Policy:** Up to 3 retries with exponential backoff (`800ms * 2^attempt`) + 25% jitter for `network`, `timeout`, `server` (5xx), and `rate_limited` (`429` honoring `Retry-After`). Permanent `4xx` and `invalid_schema` / `invalid_json` errors fail immediately without retry.
