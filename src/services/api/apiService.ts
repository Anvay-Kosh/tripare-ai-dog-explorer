import type { Breed, BreedGroup } from '@/domain/entities/types';
import { fetchJson } from './client';
import { endpoints } from './endpoints';
import { normalizeBreed, normalizeGroup } from './normalizers/normalize';
import type { PaginatedBreedPage } from './pagination';
import {
  breedsPageSchema,
  groupsPageSchema,
  singleBreedResponseSchema,
} from './schemas/apiSchemas';

export async function fetchBreedsPage(
  page: number,
  signal?: AbortSignal,
): Promise<PaginatedBreedPage> {
  const dto = await fetchJson(endpoints.breeds(page), breedsPageSchema, { signal });
  const breeds = dto.data.map(normalizeBreed);
  const pagination = dto.meta.pagination;

  let nextPage = pagination.next;
  if (nextPage === null && dto.links?.next) {
    const match = /page\[number\]=(\d+)/.exec(dto.links.next);
    if (match?.[1]) {
      const parsed = Number(match[1]);
      if (Number.isFinite(parsed) && parsed > pagination.current) {
        nextPage = parsed;
      }
    }
  }

  return {
    breeds,
    currentPage: pagination.current,
    nextPage,
    totalPages: pagination.last,
    totalRecords: pagination.records,
    hasNextLink: Boolean(dto.links?.next),
  };
}

export async function fetchAllGroups(signal?: AbortSignal): Promise<BreedGroup[]> {
  const dto = await fetchJson(endpoints.groups(), groupsPageSchema, { signal });
  return dto.data.map(normalizeGroup);
}

export async function fetchBreedDetail(id: string, signal?: AbortSignal): Promise<Breed> {
  const dto = await fetchJson(endpoints.breedDetail(id), singleBreedResponseSchema, {
    signal,
  });
  return normalizeBreed(dto.data);
}
