import type { ImageVariant } from '@/domain/entities/types';

const envMb = Number(process.env.EXPO_PUBLIC_IMAGE_CACHE_MAX_MB ?? 100);

export const DEFAULT_IMAGE_CACHE_MAX_BYTES =
  (Number.isFinite(envMb) && envMb > 0 ? envMb : 100) * 1024 * 1024;

export interface ImageCacheStats {
  usedBytes: number;
  maxBytes: number;
  cachedCount: number;
}

export interface EnsureCachedOptions {
  variant: ImageVariant;
  signal?: AbortSignal;
}
