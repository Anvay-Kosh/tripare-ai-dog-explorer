import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      retry: 1,
      networkMode: 'offlineFirst',
    },
    mutations: {
      networkMode: 'offlineFirst',
      retry: 0,
    },
  },
});

export const queryKeys = {
  breeds: {
    all: ['breeds'] as const,
    cards: () => [...queryKeys.breeds.all, 'cards'] as const,
    filtered: (key: string) => [...queryKeys.breeds.all, 'filtered', key] as const,
    detail: (id: string) => [...queryKeys.breeds.all, 'detail', id] as const,
    recent: () => [...queryKeys.breeds.all, 'recent'] as const,
  },
  groups: {
    all: ['groups'] as const,
    summaries: () => [...queryKeys.groups.all, 'summaries'] as const,
  },
  favorites: {
    all: ['favorites'] as const,
    ids: () => [...queryKeys.favorites.all, 'ids'] as const,
    cards: () => [...queryKeys.favorites.all, 'cards'] as const,
  },
  sync: {
    meta: ['sync', 'metadata'] as const,
    cacheStats: ['sync', 'imageCacheStats'] as const,
  },
} as const;

export function QueryProvider({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
