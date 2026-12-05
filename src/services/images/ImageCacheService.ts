import type { BreedRepository } from '@/database/repositories/BreedRepository';
import type { ImageVariant } from '@/domain/entities/types';
import { runBoundedPool } from '@/services/sync/RetryPolicy';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { ImageEvictionService } from './ImageEvictionService';
import {
  DEFAULT_IMAGE_CACHE_MAX_BYTES,
  type EnsureCachedOptions,
  type ImageCacheStats,
} from './types';

function hashUrlToFilename(url: string, variant: ImageVariant): string {
  let hash = 2166136261;
  for (let i = 0; i < url.length; i++) {
    hash ^= url.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, '0');
  const tail = url.replace(/[^a-zA-Z0-9]/g, '').slice(-12);
  return `${variant}_${hex}_${tail}.img`;
}

function isSafeHttpsUrl(url: string): boolean {
  return url.startsWith('https://') || url.startsWith('http://');
}

export class ImageCacheService {
  private readonly maxBytes: number;
  private readonly eviction: ImageEvictionService;
  private readonly inFlightDownloads = new Map<string, Promise<string>>();
  private cacheDir: Directory | null = null;

  constructor(
    private readonly repository: BreedRepository,
    maxBytes: number = DEFAULT_IMAGE_CACHE_MAX_BYTES,
  ) {
    this.maxBytes = maxBytes;
    this.eviction = new ImageEvictionService(repository, maxBytes);
  }

  private getCacheDirectory(): Directory | null {
    if (Platform.OS === 'web') return null;
    if (!this.cacheDir) {
      this.cacheDir = new Directory(Paths.document, 'tripare-images');
      if (!this.cacheDir.exists) {
        this.cacheDir.create({ intermediates: true, idempotent: true });
      }
    }
    return this.cacheDir;
  }

  private resolveExistingFileUri(
    storedPath: string | null | undefined,
    remoteUrl: string,
  ): string | null {
    if (!storedPath) return null;
    const direct = new File(storedPath);
    if (direct.exists && direct.size > 0) {
      return direct.uri;
    }
    const dir = this.getCacheDirectory();
    if (!dir) return null;
    const filename = storedPath.split('/').pop();
    if (filename) {
      const migrated = new File(dir, filename);
      if (migrated.exists && migrated.size > 0) {
        return migrated.uri;
      }
    }
    const hashed = new File(dir, hashUrlToFilename(remoteUrl, 'thumb'));
    if (hashed.exists && hashed.size > 0) {
      return hashed.uri;
    }
    return null;
  }

  async resolveImageUri(remoteUrl: string | null): Promise<string | null> {
    if (!remoteUrl || !isSafeHttpsUrl(remoteUrl)) return null;
    if (Platform.OS === 'web') return remoteUrl;

    const record = await this.repository.getCachedImage(remoteUrl);
    if (record && record.downloadStatus === 'cached') {
      const liveUri = this.resolveExistingFileUri(record.localPath, remoteUrl);
      if (liveUri) {
        const now = Date.now();
        if (liveUri !== record.localPath) {
          void this.repository
            .upsertImageCache({
              ...record,
              localPath: liveUri,
              lastAccessedAt: now,
            })
            .catch(() => {});
        } else {
          void this.repository.touchCachedImage(remoteUrl, now).catch(() => {});
        }
        return liveUri;
      }
    }
    return remoteUrl;
  }

  async ensureCached(remoteUrl: string, options: EnsureCachedOptions): Promise<string> {
    if (!isSafeHttpsUrl(remoteUrl) || Platform.OS === 'web') {
      return remoteUrl;
    }

    const existing = await this.repository.getCachedImage(remoteUrl);
    if (existing && existing.downloadStatus === 'cached') {
      const liveUri = this.resolveExistingFileUri(existing.localPath, remoteUrl);
      if (liveUri) {
        const now = Date.now();
        if (liveUri !== existing.localPath) {
          await this.repository.upsertImageCache({
            ...existing,
            localPath: liveUri,
            lastAccessedAt: now,
          });
        } else {
          await this.repository.touchCachedImage(remoteUrl, now);
        }
        return liveUri;
      }
    }

    const pending = this.inFlightDownloads.get(remoteUrl);
    if (pending) {
      return pending;
    }

    const task = (async () => {
      const dir = this.getCacheDirectory();
      if (!dir) return remoteUrl;

      const filename = hashUrlToFilename(remoteUrl, options.variant);
      const destFile = new File(dir, filename);

      try {
        const downloaded = await File.downloadFileAsync(remoteUrl, destFile, {
          idempotent: true,
        });
        const sizeBytes = downloaded.size ?? 0;
        if (!downloaded.exists || sizeBytes <= 0) {
          if (downloaded.exists) downloaded.delete();
          throw new Error('Downloaded image file was empty');
        }

        const now = Date.now();
        await this.repository.upsertImageCache({
          imageUrl: remoteUrl,
          localPath: downloaded.uri,
          variant: options.variant,
          fileSizeBytes: sizeBytes,
          cachedAt: now,
          lastAccessedAt: now,
          downloadStatus: 'cached',
        });

        await this.eviction.enforceBudget();
        return downloaded.uri;
      } catch {
        const now = Date.now();
        await this.repository
          .upsertImageCache({
            imageUrl: remoteUrl,
            localPath: destFile.uri,
            variant: options.variant,
            fileSizeBytes: 0,
            cachedAt: now,
            lastAccessedAt: now,
            downloadStatus: 'failed',
          })
          .catch(() => {});
        return remoteUrl;
      } finally {
        this.inFlightDownloads.delete(remoteUrl);
      }
    })();

    this.inFlightDownloads.set(remoteUrl, task);
    return task;
  }

  async preCachePrimaryThumbnails(
    thumbUrls: string[],
    signal?: AbortSignal,
  ): Promise<{ cached: number; total: number }> {
    if (Platform.OS === 'web' || thumbUrls.length === 0) {
      return { cached: 0, total: thumbUrls.length };
    }

    const uniqueUrls = Array.from(new Set(thumbUrls)).filter(isSafeHttpsUrl);
    let cached = 0;

    await runBoundedPool(
      uniqueUrls,
      async (url) => {
        const uri = await this.ensureCached(url, { variant: 'thumb', signal });
        if (uri !== url) cached += 1;
        return uri;
      },
      { concurrency: 4, signal },
    );

    await this.repository.refreshCardLocalPaths().catch(() => {});
    const dir = this.getCacheDirectory();
    if (dir) {
      await this.eviction.cleanupOrphanedFiles(dir).catch(() => {});
    }

    return { cached, total: uniqueUrls.length };
  }

  async getStats(): Promise<ImageCacheStats> {
    const [usedBytes, records] = await Promise.all([
      this.repository.getTotalCachedImageBytes(),
      this.repository.listCachedImagesOldestFirst(),
    ]);
    return {
      usedBytes,
      maxBytes: this.maxBytes,
      cachedCount: records.length,
    };
  }

  async clearCache(): Promise<void> {
    if (Platform.OS !== 'web') {
      const dir = this.getCacheDirectory();
      if (dir && dir.exists) {
        try {
          dir.delete();
        } catch {
          for (const entry of dir.list()) {
            try {
              entry.delete();
            } catch {
              // ignore individual entry failure
            }
          }
        }
        this.cacheDir = null;
      }
    }
    await this.repository.clearImageCacheRecords();
  }
}
