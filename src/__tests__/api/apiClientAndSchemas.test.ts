import { breedsPageSchema } from '@/services/api/schemas/apiSchemas';
import { normalizeBreed } from '@/services/api/normalizers/normalize';
import { fetchJson } from '@/services/api/client';
import { ApiError } from '@/services/api/errors';
import { traverseAllBreedPages } from '@/services/api/pagination';

describe('API Schemas, Normalizers, Client & Pagination', () => {
  it('extracts groupId from relationships and preserves all images & attribution', () => {
    const rawPage = {
      data: [
        {
          id: '036feed0-da8a-42c9-ab9a-57449b530b13',
          type: 'breed',
          attributes: {
            name: 'Affenpinscher',
            description: 'Small playful companion.',
            life: { min: 14, max: 16 },
            male_weight: { min: 4, max: 6 },
            female_weight: { min: 4, max: 6 },
            male_height: { min: 23, max: 29 },
            female_height: { min: 23, max: 29 },
            hypoallergenic: true,
            origin: { country: 'Germany', region: 'Central Europe', era: '17th century' },
            coat: { type: 'wire', length: 'short', colors: ['black', 'gray'] },
            traits: {
              energy: 3,
              barking: 3,
              drooling: 1,
              grooming: 3,
              shedding: 2,
              temperament: ['confident', 'curious'],
              trainability: 3,
              good_with_dogs: 3,
              exercise_minutes: 30,
              apartment_friendly: 5,
              good_with_children: 3,
              good_with_strangers: 2,
            },
            other_names: ['Monkey Terrier'],
            recognized_by: ['AKC', 'FCI'],
            sources: [{ title: 'AKC', url: 'https://akc.org' }],
            images: [
              {
                id: 'img-1',
                url: 'https://images.dogapi.dog/orig.jpg',
                thumb: 'https://images.dogapi.dog/thumb.webp',
                medium: 'https://images.dogapi.dog/med.webp',
                large: 'https://images.dogapi.dog/large.webp',
                attribution: {
                  author: 'Futurebreak',
                  license: 'CC0',
                  license_url: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
                  source: 'wikimedia_commons',
                  source_url: 'https://commons.wikimedia.org/wiki/File:Affen.jpg',
                },
              },
            ],
          },
          relationships: {
            group: {
              data: { id: 'f56dc4b1-ba1a-4454-8ce2-bd5d41404a0c', type: 'group' },
            },
          },
        },
      ],
      meta: {
        pagination: { current: 6, records: 283 },
      },
    };

    const parsed = breedsPageSchema.parse(rawPage);
    expect(parsed.meta.pagination.next).toBeNull();
    const breed = normalizeBreed(parsed.data[0]!);
    expect(breed.groupId).toBe('f56dc4b1-ba1a-4454-8ce2-bd5d41404a0c');
    expect(breed.coat.type).toBe('wire');
    expect(breed.coat.length).toBe('short');
    expect(breed.images[0]?.attribution.author).toBe('Futurebreak');
    expect(breed.detailComplete).toBe(true);
  });

  it('safely parses sparse {} nested objects like Bavarian Mountain Scent Hound', () => {
    const sparse = {
      data: [
        {
          id: '406e8454-d350-4187-9788-6d857ee52e06',
          type: 'breed',
          attributes: {
            name: 'Bavarian Mountain Scent Hound',
            description: 'Hunting hound.',
            life: { min: 12, max: 15 },
            male_weight: { min: 20, max: 30 },
            female_weight: { min: 20, max: 30 },
            male_height: {},
            female_height: {},
            hypoallergenic: false,
            origin: {},
            coat: {},
            traits: {},
            other_names: [],
            recognized_by: [],
            sources: [],
            images: [],
          },
          relationships: {
            group: { data: { id: '8000793f-a1ae-4ec4-8d55-ef83f1f644e5', type: 'group' } },
          },
        },
      ],
    };

    const parsed = breedsPageSchema.parse(sparse);
    const breed = normalizeBreed(parsed.data[0]!);
    expect(breed.traits.energy).toBeNull();
    expect(breed.traits.exerciseMinutes).toBeNull();
    expect(breed.origin.country).toBeNull();
    expect(breed.coat.type).toBeNull();
    expect(breed.coat.length).toBeNull();
  });

  it('handles empty 404 responses without crashing JSON.parse', async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn(async () => ({
      ok: false,
      status: 404,
      headers: new Headers(),
      text: async () => '',
    })) as unknown as typeof fetch;

    await expect(
      fetchJson('https://dogapi.dog/api/v2/breeds/missing', breedsPageSchema, { maxRetries: 0 }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      kind: 'http',
      status: 404,
      retryable: false,
    } satisfies Partial<ApiError>);

    global.fetch = originalFetch;
  });

  it('dynamically traverses paginated pages and deduplicates breed IDs', async () => {
    const pages: Record<number, ReturnType<typeof normalizeBreed>[]> = {
      1: [
        normalizeBreed(
          breedsPageSchema.parse({
            data: [
              {
                id: 'b1',
                type: 'breed',
                attributes: {
                  name: 'Alpha',
                  description: 'Desc',
                  life: {},
                  male_weight: {},
                  female_weight: {},
                  male_height: {},
                  female_height: {},
                },
              },
            ],
          }).data[0]!,
        ),
      ],
      2: [
        normalizeBreed(
          breedsPageSchema.parse({
            data: [
              {
                id: 'b1',
                type: 'breed',
                attributes: {
                  name: 'Alpha',
                  description: 'Desc',
                  life: {},
                  male_weight: {},
                  female_weight: {},
                  male_height: {},
                  female_height: {},
                },
              },
              {
                id: 'b2',
                type: 'breed',
                attributes: {
                  name: 'Beta',
                  description: 'Desc',
                  life: {},
                  male_weight: {},
                  female_weight: {},
                  male_height: {},
                  female_height: {},
                },
              },
            ],
          }).data[0]!,
        ),
        normalizeBreed(
          breedsPageSchema.parse({
            data: [
              {
                id: 'b2',
                type: 'breed',
                attributes: {
                  name: 'Beta',
                  description: 'Desc',
                  life: {},
                  male_weight: {},
                  female_weight: {},
                  male_height: {},
                  female_height: {},
                },
              },
            ],
          }).data[0]!,
        ),
      ],
    };

    const result = await traverseAllBreedPages(async (page) => ({
      breeds: pages[page] ?? [],
      currentPage: page,
      nextPage: page === 1 ? 2 : null,
      totalPages: 2,
      totalRecords: 2,
      hasNextLink: page === 1,
    }));

    expect(result.breeds.map((b) => b.id)).toEqual(['b1', 'b2']);
    expect(result.pagesFetched).toBe(2);
    expect(result.expectedRecords).toBe(2);
  });
});
