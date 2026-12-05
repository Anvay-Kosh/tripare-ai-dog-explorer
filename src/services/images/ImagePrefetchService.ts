import type { BreedImage } from '@/domain/entities/types';
import type { ImageCacheService } from './ImageCacheService';

export class ImagePrefetchService {
  constructor(private readonly imageCache: ImageCacheService) {}

  async prefetchAdjacentGalleryImages(
    images: BreedImage[],
    activeIndex: number,
    signal?: AbortSignal,
  ): Promise<void> {
    const candidateIndexes = [activeIndex, activeIndex - 1, activeIndex + 1].filter(
      (idx) => idx >= 0 && idx < images.length,
    );

    for (const idx of candidateIndexes) {
      if (signal?.aborted) return;
      const img = images[idx];
      if (!img) continue;
      const targetUrl = img.large ?? img.medium ?? img.thumb;
      if (!targetUrl) continue;
      await this.imageCache.ensureCached(targetUrl, {
        variant: img.large ? 'large' : img.medium ? 'medium' : 'thumb',
        signal,
      });
    }
  }
}
