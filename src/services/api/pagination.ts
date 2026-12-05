import type { Breed } from '@/domain/entities/types';

export interface PaginatedBreedPage {
  breeds: Breed[];
  currentPage: number;
  nextPage: number | null;
  totalPages: number | null;
  totalRecords: number | null;
  hasNextLink: boolean;
}

export interface PaginationTraversalCallbacks {
  onPageFetched?: (info: {
    page: number;
    totalPages: number | null;
    receivedUnique: number;
    expectedRecords: number | null;
  }) => void;
}

const MAX_SAFETY_PAGES = 50;

export async function traverseAllBreedPages(
  fetchPage: (page: number, signal?: AbortSignal) => Promise<PaginatedBreedPage>,
  options?: { signal?: AbortSignal; callbacks?: PaginationTraversalCallbacks },
): Promise<{
  breeds: Breed[];
  expectedRecords: number | null;
  pagesFetched: number;
  expectedPages: number | null;
}> {
  const byId = new Map<string, Breed>();
  const visitedPages = new Set<number>();

  let nextPage: number | null = 1;
  let expectedRecords: number | null = null;
  let expectedPages: number | null = null;
  let pagesFetched = 0;

  while (nextPage !== null && pagesFetched < MAX_SAFETY_PAGES) {
    if (visitedPages.has(nextPage)) {
      break;
    }
    visitedPages.add(nextPage);

    const pageResult = await fetchPage(nextPage, options?.signal);
    pagesFetched += 1;

    expectedRecords = pageResult.totalRecords ?? expectedRecords;
    expectedPages = pageResult.totalPages ?? expectedPages;

    if (pageResult.breeds.length === 0) {
      break;
    }

    for (const breed of pageResult.breeds) {
      if (!byId.has(breed.id)) {
        byId.set(breed.id, breed);
      }
    }

    options?.callbacks?.onPageFetched?.({
      page: pageResult.currentPage,
      totalPages: expectedPages,
      receivedUnique: byId.size,
      expectedRecords,
    });

    if (pageResult.nextPage !== null && pageResult.nextPage !== pageResult.currentPage) {
      nextPage = pageResult.nextPage;
    } else {
      nextPage = null;
    }
  }

  return {
    breeds: Array.from(byId.values()),
    expectedRecords,
    pagesFetched,
    expectedPages,
  };
}
