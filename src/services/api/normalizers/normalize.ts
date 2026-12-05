import type {
  Breed,
  BreedGroup,
  BreedImage,
  BreedMeasurements,
  BreedTraits,
} from '@/domain/entities/types';
import type { breedsPageSchema, groupsPageSchema } from '@/services/api/schemas/apiSchemas';
import type { z } from 'zod';

export type BreedsPageDto = z.infer<typeof breedsPageSchema>;
export type GroupsPageDto = z.infer<typeof groupsPageSchema>;
export type BreedResourceDto = BreedsPageDto['data'][number];

export function hasCompleteBreedDetail(dto: BreedResourceDto): boolean {
  const a = dto.attributes;
  return (
    typeof a.name === 'string' &&
    a.name.trim().length > 0 &&
    a.description !== null &&
    Array.isArray(a.images)
  );
}

export function normalizeBreed(dto: BreedResourceDto): Breed {
  const a = dto.attributes;
  const traits: BreedTraits = {
    energy: a.traits.energy,
    barking: a.traits.barking,
    drooling: a.traits.drooling,
    grooming: a.traits.grooming,
    shedding: a.traits.shedding,
    trainability: a.traits.trainability,
    goodWithDogs: a.traits.good_with_dogs,
    exerciseMinutes: a.traits.exercise_minutes,
    apartmentFriendly: a.traits.apartment_friendly,
    goodWithChildren: a.traits.good_with_children,
    goodWithStrangers: a.traits.good_with_strangers,
    temperament: a.traits.temperament,
  };

  const measurements: BreedMeasurements = {
    lifeMin: a.life.min,
    lifeMax: a.life.max,
    maleWeightMin: a.male_weight.min,
    maleWeightMax: a.male_weight.max,
    femaleWeightMin: a.female_weight.min,
    femaleWeightMax: a.female_weight.max,
    maleHeightMin: a.male_height.min,
    maleHeightMax: a.male_height.max,
    femaleHeightMin: a.female_height.min,
    femaleHeightMax: a.female_height.max,
  };

  const images: BreedImage[] = a.images.map((img, index) => ({
    id: img.id,
    url: img.url,
    thumb: img.thumb,
    medium: img.medium,
    large: img.large,
    attribution: {
      author: img.attribution.author,
      license: img.attribution.license,
      licenseUrl: img.attribution.license_url,
      source: img.attribution.source,
      sourceUrl: img.attribution.source_url,
    },
    sortOrder: index,
  }));

  const groupId = dto.relationships?.group?.data?.id ?? null;

  return {
    id: dto.id,
    name: a.name,
    description: a.description,
    hypoallergenic: a.hypoallergenic,
    otherNames: a.other_names,
    recognizedBy: a.recognized_by,
    groupId,
    measurements,
    origin: {
      country: a.origin.country,
      region: a.origin.region,
      era: a.origin.era,
    },
    coat: {
      type: a.coat.type,
      length: a.coat.length,
      colors: a.coat.colors,
    },
    traits,
    images,
    sources: a.sources
      .filter((s) => s.url.trim().length > 0 || s.title.trim().length > 0)
      .map((s) => ({ title: s.title, url: s.url })),
    detailComplete: hasCompleteBreedDetail(dto),
  };
}

export function normalizeGroup(dto: { id: string; attributes: { name: string } }): BreedGroup {
  return { id: dto.id, name: dto.attributes.name };
}
