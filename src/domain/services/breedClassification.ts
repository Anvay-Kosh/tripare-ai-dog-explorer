import type {
  BreedCardModel,
  BreedCoat,
  BreedFilters,
  BreedMeasurements,
  BreedTraits,
  CoatOption,
  SizeBucket,
  SortOption,
} from '@/domain/entities/types';

export function deriveCombinedWeightMidpoint(measurements: BreedMeasurements): number | null {
  const mins = [measurements.maleWeightMin, measurements.femaleWeightMin].filter(
    (v): v is number => v !== null && Number.isFinite(v),
  );
  const maxs = [measurements.maleWeightMax, measurements.femaleWeightMax].filter(
    (v): v is number => v !== null && Number.isFinite(v),
  );
  if (mins.length === 0 && maxs.length === 0) {
    return null;
  }
  const min = mins.length > 0 ? Math.min(...mins) : Math.min(...maxs);
  const max = maxs.length > 0 ? Math.max(...maxs) : Math.max(...mins);
  return (min + max) / 2;
}

export function classifySize(measurements: BreedMeasurements): SizeBucket | 'unknown' {
  const midpoint = deriveCombinedWeightMidpoint(measurements);
  if (midpoint === null) return 'unknown';
  if (midpoint < 10) return 'small';
  if (midpoint < 25) return 'medium';
  if (midpoint < 40) return 'large';
  return 'giant';
}

export function matchesCoatOption(
  coat: Pick<BreedCoat, 'length' | 'type'>,
  option: CoatOption,
): boolean {
  const normalizedLength = coat.length?.trim().toLowerCase() ?? null;
  const normalizedType = coat.type?.trim().toLowerCase() ?? null;

  if (option === 'wire') {
    return normalizedType === 'wire';
  }
  return normalizedLength === option;
}

export function matchesCoatFilter(
  coat: Pick<BreedCoat, 'length' | 'type'>,
  selected: CoatOption[],
): boolean {
  if (selected.length === 0) return true;
  return selected.some((option) => matchesCoatOption(coat, option));
}

export interface FilterableBreedRecord {
  id: string;
  name: string;
  otherNames: string[];
  description: string | null;
  groupId: string | null;
  hypoallergenic: boolean | null;
  measurements: BreedMeasurements;
  coat: Pick<BreedCoat, 'length' | 'type'>;
  traits: BreedTraits;
}

export function evaluateBreedFilters(breed: FilterableBreedRecord, filters: BreedFilters): boolean {
  if (
    filters.groupIds.length > 0 &&
    (breed.groupId === null || !filters.groupIds.includes(breed.groupId))
  ) {
    return false;
  }

  if (filters.sizes.length > 0) {
    const size = classifySize(breed.measurements);
    if (size === 'unknown' || !filters.sizes.includes(size)) {
      return false;
    }
  }

  if (!matchesCoatFilter(breed.coat, filters.coats)) {
    return false;
  }

  if (filters.hypoallergenic !== 'any') {
    if (breed.hypoallergenic === null) return false;
    const expected = filters.hypoallergenic === 'yes';
    if (breed.hypoallergenic !== expected) return false;
  }

  const t = breed.traits;
  const th = filters.traitThresholds;

  if (th.goodWithChildren !== null && (t.goodWithChildren ?? -1) < th.goodWithChildren) {
    return false;
  }
  if (th.goodWithDogs !== null && (t.goodWithDogs ?? -1) < th.goodWithDogs) {
    return false;
  }
  if (th.goodWithStrangers !== null && (t.goodWithStrangers ?? -1) < th.goodWithStrangers) {
    return false;
  }
  if (th.apartmentFriendly !== null && (t.apartmentFriendly ?? -1) < th.apartmentFriendly) {
    return false;
  }
  if (th.energy !== null && (t.energy ?? -1) < th.energy) {
    return false;
  }
  if (th.maxShedding !== null && (t.shedding === null || t.shedding > th.maxShedding)) {
    return false;
  }

  return true;
}

export function matchesSearchFallback(
  breed: Pick<FilterableBreedRecord, 'name' | 'otherNames' | 'description'>,
  query: string,
): boolean {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return true;
  if (breed.name.toLowerCase().includes(q)) return true;
  if (breed.otherNames.some((alt) => alt.toLowerCase().includes(q))) return true;
  if (breed.description && breed.description.toLowerCase().includes(q)) return true;
  return false;
}

export function sortBreedCards(cards: BreedCardModel[], sort: SortOption): BreedCardModel[] {
  return [...cards].sort((a, b) => {
    switch (sort) {
      case 'life': {
        const aLife = a.maxLife ?? a.minLife ?? -1;
        const bLife = b.maxLife ?? b.minLife ?? -1;
        return bLife - aLife || a.name.localeCompare(b.name);
      }
      case 'weight': {
        const aWeight = a.weightMidpointKg ?? Number.MAX_SAFE_INTEGER;
        const bWeight = b.weightMidpointKg ?? Number.MAX_SAFE_INTEGER;
        return aWeight - bWeight || a.name.localeCompare(b.name);
      }
      case 'name':
      default:
        return a.name.localeCompare(b.name);
    }
  });
}

export function interpretTraitScore(score: number | null): string {
  if (score === null) return 'Not available';
  switch (score) {
    case 1:
      return 'Very low';
    case 2:
      return 'Low';
    case 3:
      return 'Moderate';
    case 4:
      return 'High';
    case 5:
      return 'Very high';
    default:
      return `${score} of 5`;
  }
}

export function formatMeasurementRange(
  min: number | null,
  max: number | null,
  unit: string,
): string {
  if (min === null && max === null) return 'Not available';
  if (min !== null && max !== null && min !== max) return `${min}–${max} ${unit}`;
  return `${min ?? max} ${unit}`;
}

export function sanitizeFtsQuery(raw: string): string {
  const tokens = raw
    .trim()
    .replace(/["'*():^~-]/g, ' ')
    .split(/\s+/)
    .map((token) => token.replace(/[^a-zA-Z0-9]/g, ''))
    .filter((token) => token.length > 0);
  if (tokens.length === 0) return '';
  return tokens.map((token) => `${token}*`).join(' AND ');
}
