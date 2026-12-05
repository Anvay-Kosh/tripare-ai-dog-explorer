import { z } from 'zod';

const nullableString = z
  .string()
  .nullish()
  .transform((v) => v ?? null);
const nullableNumber = z
  .number()
  .nullish()
  .transform((v) => v ?? null);

const rangeSchema = z
  .object({
    min: nullableNumber,
    max: nullableNumber,
  })
  .nullish()
  .transform((v) => v ?? { min: null, max: null });

const originSchema = z
  .object({
    country: nullableString,
    region: nullableString,
    era: nullableString,
  })
  .nullish()
  .transform((v) => v ?? { country: null, region: null, era: null });

const coatSchema = z
  .object({
    type: nullableString,
    length: nullableString,
    colors: z
      .array(z.string())
      .nullish()
      .transform((v) => v ?? []),
  })
  .nullish()
  .transform((v) => v ?? { type: null, length: null, colors: [] });

const temperamentSchema = z
  .array(z.string())
  .nullish()
  .transform((v) => v ?? []);

const traitsSchema = z
  .object({
    energy: nullableNumber,
    barking: nullableNumber,
    drooling: nullableNumber,
    grooming: nullableNumber,
    shedding: nullableNumber,
    temperament: temperamentSchema,
    trainability: nullableNumber,
    good_with_dogs: nullableNumber,
    exercise_minutes: nullableNumber,
    apartment_friendly: nullableNumber,
    good_with_children: nullableNumber,
    good_with_strangers: nullableNumber,
  })
  .nullish()
  .transform(
    (v) =>
      v ?? {
        energy: null,
        barking: null,
        drooling: null,
        grooming: null,
        shedding: null,
        temperament: [],
        trainability: null,
        good_with_dogs: null,
        exercise_minutes: null,
        apartment_friendly: null,
        good_with_children: null,
        good_with_strangers: null,
      },
  );

const attributionSchema = z
  .object({
    author: nullableString,
    license: nullableString,
    license_url: nullableString,
    source: nullableString,
    source_url: nullableString,
  })
  .nullish()
  .transform(
    (v) =>
      v ?? {
        author: null,
        license: null,
        license_url: null,
        source: null,
        source_url: null,
      },
  );

const imageSchema = z.object({
  id: z.string(),
  url: z
    .string()
    .nullish()
    .transform((v) => v ?? ''),
  thumb: nullableString,
  medium: nullableString,
  large: nullableString,
  attribution: attributionSchema,
});

const sourceSchema = z.object({
  title: nullableString.transform((v) => v ?? ''),
  url: nullableString.transform((v) => v ?? ''),
});

const breedRelationshipsSchema = z
  .object({
    group: z
      .object({
        data: z
          .object({
            id: z.string(),
            type: z.string().optional(),
          })
          .nullish(),
      })
      .nullish(),
  })
  .nullish();

export const breedAttributesSchema = z.object({
  name: z.string(),
  description: nullableString,
  life: rangeSchema,
  male_weight: rangeSchema,
  female_weight: rangeSchema,
  male_height: rangeSchema,
  female_height: rangeSchema,
  hypoallergenic: z
    .boolean()
    .nullish()
    .transform((v) => v ?? null),
  origin: originSchema,
  coat: coatSchema,
  traits: traitsSchema,
  other_names: z
    .array(z.string())
    .nullish()
    .transform((v) => v ?? []),
  recognized_by: z
    .array(z.string())
    .nullish()
    .transform((v) => v ?? []),
  sources: z
    .array(sourceSchema)
    .nullish()
    .transform((v) => v ?? []),
  images: z
    .array(imageSchema)
    .nullish()
    .transform((v) => v ?? []),
});

export const breedResourceSchema = z.object({
  id: z.string(),
  type: z.string(),
  attributes: breedAttributesSchema,
  relationships: breedRelationshipsSchema,
});

export const paginationMetaSchema = z
  .object({
    current: z
      .number()
      .nullish()
      .transform((v) => v ?? 1),
    next: nullableNumber,
    last: nullableNumber,
    records: nullableNumber,
  })
  .nullish()
  .transform((v) => v ?? { current: 1, next: null, last: null, records: null });

export const linksSchema = z
  .object({
    self: nullableString,
    current: nullableString,
    next: nullableString,
    last: nullableString,
  })
  .nullish();

export const breedsPageSchema = z.object({
  data: z.array(breedResourceSchema),
  meta: z
    .object({
      pagination: paginationMetaSchema,
    })
    .nullish()
    .transform((v) => v ?? { pagination: { current: 1, next: null, last: null, records: null } }),
  links: linksSchema,
});

export const singleBreedResponseSchema = z.object({
  data: breedResourceSchema,
});

export const groupResourceSchema = z.object({
  id: z.string(),
  type: z.string(),
  attributes: z.object({
    name: z.string(),
  }),
});

export const groupsPageSchema = z.object({
  data: z.array(groupResourceSchema),
});
