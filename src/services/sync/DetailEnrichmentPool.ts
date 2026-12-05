import type { Breed } from '@/domain/entities/types';
import { fetchBreedDetail } from '@/services/api/apiService';
import { runBoundedPool } from './RetryPolicy';

// Dog API v2 rate limit is 300 req/min/IP. Keep enrichment capped at 4 concurrent & >= 250ms spacing.
const ENRICHMENT_CONCURRENCY = 4;
const ENRICHMENT_MIN_INTERVAL_MS = 250;

export async function enrichIncompleteBreeds(
  breeds: Breed[],
  options?: {
    signal?: AbortSignal;
    onProgress?: (enriched: number, total: number) => void;
  },
): Promise<{ breeds: Breed[]; enrichedCount: number; failedCount: number }> {
  const incomplete = breeds.filter((b) => !b.detailComplete);
  if (incomplete.length === 0) {
    return { breeds, enrichedCount: 0, failedCount: 0 };
  }

  let completed = 0;
  let failedCount = 0;
  const enrichedById = new Map<string, Breed>();

  await runBoundedPool(
    incomplete,
    async (breed) => {
      try {
        const full = await fetchBreedDetail(breed.id, options?.signal);
        enrichedById.set(breed.id, full);
        return full;
      } catch (error) {
        failedCount += 1;
        throw error;
      } finally {
        completed += 1;
        options?.onProgress?.(completed, incomplete.length);
      }
    },
    {
      concurrency: ENRICHMENT_CONCURRENCY,
      minIntervalMs: ENRICHMENT_MIN_INTERVAL_MS,
      signal: options?.signal,
    },
  );

  const merged = breeds.map((b) => enrichedById.get(b.id) ?? b);
  return {
    breeds: merged,
    enrichedCount: enrichedById.size,
    failedCount,
  };
}
