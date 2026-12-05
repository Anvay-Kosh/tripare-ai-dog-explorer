import type { BreedFilters, SortOption } from '@/domain/entities/types';
import { queryClient, queryKeys, useDatabase } from '@/providers/AppProviders';
import { fetchBreedDetail } from '@/services/api/apiService';
import { useRootStore } from '@/store/useRootStore';
import { useMutation, useQuery } from '@tanstack/react-query';

export function useBreedCardsQuery() {
  const { repository, ready } = useDatabase();
  return useQuery({
    queryKey: queryKeys.breeds.cards(),
    enabled: ready && repository !== null,
    queryFn: async () => {
      if (!repository) return [];
      return repository.getBreedCards();
    },
  });
}

export function useFilteredBreedsQuery(query: string, filters: BreedFilters, sort: SortOption) {
  const { repository, ready } = useDatabase();
  const filterKey = JSON.stringify({ query: query.trim().toLowerCase(), filters, sort });

  return useQuery({
    queryKey: queryKeys.breeds.filtered(filterKey),
    enabled: ready && repository !== null,
    queryFn: async () => {
      if (!repository) return [];
      return repository.filterBreeds(query, filters, sort);
    },
  });
}

export function useGroupSummariesQuery() {
  const { repository, ready } = useDatabase();
  return useQuery({
    queryKey: queryKeys.groups.summaries(),
    enabled: ready && repository !== null,
    queryFn: async () => {
      if (!repository) return [];
      return repository.getGroupSummaries();
    },
  });
}

export function useBreedDetailQuery(breedId: string) {
  const { repository, ready } = useDatabase();
  return useQuery({
    queryKey: queryKeys.breeds.detail(breedId),
    enabled: ready && repository !== null && breedId.length > 0,
    queryFn: async () => {
      if (!repository) return null;
      const local = await repository.getBreedById(breedId);
      if (local) {
        void repository.addRecentlyViewed(breedId).then(() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.breeds.recent() });
        });
        return local;
      }
      return null;
    },
  });
}

export function useRefreshBreedDetailMutation(breedId: string) {
  const { repository } = useDatabase();
  const showToast = useRootStore((s) => s.showToast);

  return useMutation({
    mutationFn: async () => {
      if (!repository || !breedId) return null;
      const snapshotId = await repository.getActiveSnapshotId();
      const fresh = await fetchBreedDetail(breedId);
      if (snapshotId) {
        await repository.upsertBreedDetail(snapshotId, fresh);
      }
      return fresh;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.breeds.detail(breedId) });
      await queryClient.invalidateQueries({ queryKey: queryKeys.breeds.cards() });
    },
    onError: () => {
      showToast({
        type: 'warning',
        message: 'Could not refresh breed details. Showing saved data.',
      });
    },
  });
}

export function useFavoriteIdsQuery() {
  const { repository, ready } = useDatabase();
  return useQuery({
    queryKey: queryKeys.favorites.ids(),
    enabled: ready && repository !== null,
    queryFn: async () => {
      if (!repository) return [];
      return repository.getFavoriteIds();
    },
  });
}

export function useFavoriteCardsQuery() {
  const { repository, ready } = useDatabase();
  return useQuery({
    queryKey: queryKeys.favorites.cards(),
    enabled: ready && repository !== null,
    queryFn: async () => {
      if (!repository) return [];
      return repository.getFavoriteCards();
    },
  });
}

export function useToggleFavoriteMutation() {
  const { repository } = useDatabase();
  const showToast = useRootStore((s) => s.showToast);

  return useMutation({
    mutationFn: async ({ breedId, isFavorite }: { breedId: string; isFavorite: boolean }) => {
      if (!repository) return;
      if (isFavorite) {
        await repository.removeFavorite(breedId);
      } else {
        await repository.addFavorite(breedId);
      }
    },
    onMutate: async ({ breedId, isFavorite }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.favorites.ids() });
      const previous = queryClient.getQueryData<string[]>(queryKeys.favorites.ids()) ?? [];
      const optimistic = isFavorite
        ? previous.filter((id) => id !== breedId)
        : [breedId, ...previous.filter((id) => id !== breedId)];
      queryClient.setQueryData(queryKeys.favorites.ids(), optimistic);
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.favorites.ids(), context.previous);
      }
      showToast({ type: 'error', message: 'Failed to update favorite.' });
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.favorites.all });
    },
  });
}

export function useRecentlyViewedQuery(limit = 8) {
  const { repository, ready } = useDatabase();
  return useQuery({
    queryKey: queryKeys.breeds.recent(),
    enabled: ready && repository !== null,
    queryFn: async () => {
      if (!repository) return [];
      return repository.getRecentlyViewed(limit);
    },
  });
}

export function useSyncMetadataQuery() {
  const { repository, ready } = useDatabase();
  return useQuery({
    queryKey: queryKeys.sync.meta,
    enabled: ready && repository !== null,
    queryFn: async () => {
      if (!repository) return null;
      return repository.getSyncMetadata();
    },
  });
}

export function useImageCacheStatsQuery() {
  const { imageCache, repository, ready } = useDatabase();
  return useQuery({
    queryKey: queryKeys.sync.cacheStats,
    enabled: ready && imageCache !== null && repository !== null,
    queryFn: async () => {
      if (!imageCache || !repository) {
        return { usedBytes: 0, maxBytes: 100 * 1024 * 1024, cachedCount: 0, dbBytes: 0 };
      }
      const [stats, dbBytes] = await Promise.all([
        imageCache.getStats(),
        repository.estimateDatabaseSizeBytes(),
      ]);
      return { ...stats, dbBytes };
    },
  });
}

export function useSyncMutation() {
  const { syncService } = useDatabase();
  const showToast = useRootStore((s) => s.showToast);

  return useMutation({
    mutationFn: async (manual: boolean = true) => {
      if (!syncService) return;
      await syncService.runSync({ manual, reason: manual ? 'manual' : 'stale' });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.breeds.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.groups.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.favorites.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.sync.meta }),
        queryClient.invalidateQueries({ queryKey: queryKeys.sync.cacheStats }),
      ]);
    },
    onError: () => {
      showToast({
        type: 'warning',
        message: "Couldn't update breeds. Your saved library is still available.",
      });
    },
  });
}
