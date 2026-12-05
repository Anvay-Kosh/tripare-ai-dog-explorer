import { fetchJson } from './client';
import { endpoints } from './endpoints';
import { breedsPageSchema, groupsPageSchema, singleBreedResourceSchema } from './schemas/apiSchemas';
import { normalizeBreed, normalizeGroup } from './normalizers/normalize';
import type { Breed, BreedGroup } from '@/domain/entities/types';
import { ApiError } from './errors';

export interface BreedsFetchResult {
  breeds: Breed[];
  totalPages: number | null;
  totalRecords: number | null;
}

export async function fetchBreedsPage(
  page: number,
  signal?: AbortSignal,
): Promise<BreedsFetchResult & { nextPage: number | null }> {
  const dto = await fetchJson(endpoints.breeds(page), breedsPageSchema, { signal });
  const breeds = dto.data.map(normalizeBreed);
  return {
    breeds,
    nextPage: dto.meta.pagination.next,
    totalPages: dto.meta.pagination.last,
    totalRecords: dto.meta.pagination.records,
  };
}

export async function fetchAllGroups(signal?: AbortSignal): Promise<BreedGroup[]> {
  const dto = await fetchJson(endpoints.groups(), groupsPageSchema, { signal });
  return dto.data.map(normalizeGroup);
}

export async function fetchBreedDetail(
  id: string,
  signal?: AbortSignal,
): Promise<Breed> {
  const breed = await fetchJson(endpoints.breedDetail(id), singleBreedResourceSchema, {
    signal,
  });
  if (!breed) {
    throw new ApiError('http', 'Breed not found', { status: 404, retryable: false });
  }
  return normalizeBreed(breed);
}
