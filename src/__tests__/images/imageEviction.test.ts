import { ImageEvictionService } from '@/services/images/ImageEvictionService';
import type { BreedRepository } from '@/database/repositories/BreedRepository';
import type { CachedImageRecord } from '@/domain/entities/types';

describe('ImageEvictionService LRU Policy', () => {
  it('evicts oldest accessed images until total bytes are within budget', async () => {
    const records: CachedImageRecord[] = [
      {
        imageUrl: 'https://images.dogapi.dog/1',
        localPath: 'file:///1.img',
        variant: 'thumb',
        fileSizeBytes: 600,
        cachedAt: 1,
        lastAccessedAt: 100,
        downloadStatus: 'cached',
      },
      {
        imageUrl: 'https://images.dogapi.dog/2',
        localPath: 'file:///2.img',
        variant: 'thumb',
        fileSizeBytes: 600,
        cachedAt: 2,
        lastAccessedAt: 200,
        downloadStatus: 'cached',
      },
      {
        imageUrl: 'https://images.dogapi.dog/3',
        localPath: 'file:///3.img',
        variant: 'medium',
        fileSizeBytes: 500,
        cachedAt: 3,
        lastAccessedAt: 300,
        downloadStatus: 'cached',
      },
    ];

    const deleted: string[] = [];
    const mockRepo = {
      getTotalCachedImageBytes: jest.fn(async () => 1700),
      listCachedImagesOldestFirst: jest.fn(async () => records),
      deleteCachedImageRecords: jest.fn(async (urls: string[]) => {
        deleted.push(...urls);
      }),
    } as unknown as BreedRepository;

    const eviction = new ImageEvictionService(mockRepo, 1000);
    const result = await eviction.enforceBudget();

    expect(result.evictedCount).toBe(2);
    expect(result.freedBytes).toBe(1200);
    expect(deleted).toEqual(['https://images.dogapi.dog/1', 'https://images.dogapi.dog/2']);
  });
});
