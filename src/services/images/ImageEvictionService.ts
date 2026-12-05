import type { BreedRepository } from '@/database/repositories/BreedRepository';
import { Directory, File } from 'expo-file-system';
import { Platform } from 'react-native';

export class ImageEvictionService {
  constructor(
    private readonly repository: BreedRepository,
    private readonly maxBytes: number,
  ) {}

  async enforceBudget(): Promise<{ evictedCount: number; freedBytes: number }> {
    let totalBytes = await this.repository.getTotalCachedImageBytes();
    if (totalBytes <= this.maxBytes) {
      return { evictedCount: 0, freedBytes: 0 };
    }

    const oldest = await this.repository.listCachedImagesOldestFirst();
    const urlsToDelete: string[] = [];
    let freedBytes = 0;

    for (const record of oldest) {
      if (totalBytes - freedBytes <= this.maxBytes) {
        break;
      }
      if (Platform.OS !== 'web') {
        try {
          const file = new File(record.localPath);
          if (file.exists) {
            file.delete();
          }
        } catch {
          // Best-effort file removal; DB record still evicted
        }
      }
      urlsToDelete.push(record.imageUrl);
      freedBytes += record.fileSizeBytes;
    }

    if (urlsToDelete.length > 0) {
      await this.repository.deleteCachedImageRecords(urlsToDelete);
    }

    return { evictedCount: urlsToDelete.length, freedBytes };
  }

  async cleanupOrphanedFiles(cacheDirectory: Directory): Promise<number> {
    if (Platform.OS === 'web' || !cacheDirectory.exists) {
      return 0;
    }

    const knownRecords = await this.repository.listCachedImagesOldestFirst();
    const knownUris = new Set(knownRecords.map((r) => r.localPath));
    let removed = 0;

    for (const entry of cacheDirectory.list()) {
      if (entry instanceof File && !knownUris.has(entry.uri)) {
        try {
          entry.delete();
          removed += 1;
        } catch {
          // Ignore locked/transient files
        }
      }
    }
    return removed;
  }
}
