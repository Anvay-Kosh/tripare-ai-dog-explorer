import {
  classifySize,
  evaluateBreedFilters,
  interpretTraitScore,
  matchesCoatFilter,
  sanitizeFtsQuery,
  sortBreedCards,
  type FilterableBreedRecord,
} from '@/domain/services/breedClassification';
import type { BreedCardModel, BreedFilters } from '@/domain/entities/types';
import { defaultBreedFilters } from '@/store/slices/filterSlice';

function makeRecord(overrides: Partial<FilterableBreedRecord> = {}): FilterableBreedRecord {
  return {
    id: 'breed-1',
    name: 'Affenpinscher',
    otherNames: ['Monkey Terrier'],
    description: 'Confident small companion.',
    groupId: 'toy',
    hypoallergenic: true,
    measurements: {
      lifeMin: 12,
      lifeMax: 15,
      maleWeightMin: 4,
      maleWeightMax: 6,
      femaleWeightMin: 4,
      femaleWeightMax: 6,
      maleHeightMin: 24,
      maleHeightMax: 29,
      femaleHeightMin: 24,
      femaleHeightMax: 29,
    },
    coat: { length: 'short', type: 'wire' },
    traits: {
      energy: 4,
      barking: 3,
      drooling: 1,
      grooming: 3,
      shedding: 2,
      trainability: 4,
      goodWithDogs: 3,
      exerciseMinutes: 40,
      apartmentFriendly: 5,
      goodWithChildren: 4,
      goodWithStrangers: 3,
      temperament: ['curious'],
    },
    ...overrides,
  };
}

describe('Domain Classification & Filter Engine', () => {
  it('classifies size buckets accurately and maps missing weights to unknown', () => {
    expect(
      classifySize({
        lifeMin: null,
        lifeMax: null,
        maleWeightMin: 4,
        maleWeightMax: 8,
        femaleWeightMin: 4,
        femaleWeightMax: 7,
        maleHeightMin: null,
        maleHeightMax: null,
        femaleHeightMin: null,
        femaleHeightMax: null,
      }),
    ).toBe('small');

    expect(
      classifySize({
        lifeMin: null,
        lifeMax: null,
        maleWeightMin: 15,
        maleWeightMax: 22,
        femaleWeightMin: 14,
        femaleWeightMax: 20,
        maleHeightMin: null,
        maleHeightMax: null,
        femaleHeightMin: null,
        femaleHeightMax: null,
      }),
    ).toBe('medium');

    expect(
      classifySize({
        lifeMin: null,
        lifeMax: null,
        maleWeightMin: 28,
        maleWeightMax: 36,
        femaleWeightMin: 25,
        femaleWeightMax: 32,
        maleHeightMin: null,
        maleHeightMax: null,
        femaleHeightMin: null,
        femaleHeightMax: null,
      }),
    ).toBe('large');

    expect(
      classifySize({
        lifeMin: null,
        lifeMax: null,
        maleWeightMin: 45,
        maleWeightMax: 60,
        femaleWeightMin: 40,
        femaleWeightMax: 52,
        maleHeightMin: null,
        maleHeightMax: null,
        femaleHeightMin: null,
        femaleHeightMax: null,
      }),
    ).toBe('giant');

    expect(
      classifySize({
        lifeMin: null,
        lifeMax: null,
        maleWeightMin: null,
        maleWeightMax: null,
        femaleWeightMin: null,
        femaleWeightMax: null,
        maleHeightMin: null,
        maleHeightMax: null,
        femaleHeightMin: null,
        femaleHeightMax: null,
      }),
    ).toBe('unknown');
  });

  it('matches wire against coat.type and short/medium/long against coat.length', () => {
    expect(matchesCoatFilter({ length: 'short', type: 'wire' }, ['wire'])).toBe(true);
    expect(matchesCoatFilter({ length: 'short', type: 'wire' }, ['short'])).toBe(true);
    expect(matchesCoatFilter({ length: 'medium', type: 'double' }, ['wire'])).toBe(false);
    expect(matchesCoatFilter({ length: null, type: null }, ['short'])).toBe(false);
  });

  it('applies OR within categories and AND across categories', () => {
    const record = makeRecord();
    const filters: BreedFilters = {
      ...defaultBreedFilters,
      groupIds: ['herding', 'toy'],
      sizes: ['small', 'medium'],
      coats: ['wire'],
      hypoallergenic: 'yes',
      traitThresholds: {
        ...defaultBreedFilters.traitThresholds,
        goodWithChildren: 4,
      },
    };
    expect(evaluateBreedFilters(record, filters)).toBe(true);

    expect(
      evaluateBreedFilters(record, {
        ...filters,
        traitThresholds: { ...filters.traitThresholds, goodWithChildren: 5 },
      }),
    ).toBe(false);

    expect(
      evaluateBreedFilters(makeRecord({ hypoallergenic: null }), {
        ...defaultBreedFilters,
        hypoallergenic: 'no',
      }),
    ).toBe(false);
  });

  it('interprets trait scores and sanitizes FTS queries safely', () => {
    expect(interpretTraitScore(null)).toBe('Not available');
    expect(interpretTraitScore(1)).toBe('Very low');
    expect(interpretTraitScore(5)).toBe('Very high');
    expect(sanitizeFtsQuery('golden "retriever" *')).toBe('golden* AND retriever*');
    expect(sanitizeFtsQuery('***')).toBe('');
  });

  it('sorts cards by name, life expectancy, and weight', () => {
    const cards: BreedCardModel[] = [
      {
        id: '1',
        name: 'Zulu',
        groupId: null,
        thumbUrl: null,
        localThumbPath: null,
        sizeLabel: 'large',
        weightMidpointKg: 30,
        minLife: 10,
        maxLife: 12,
        hypoallergenic: false,
        coatLength: 'short',
        coatType: 'smooth',
      },
      {
        id: '2',
        name: 'Alpha',
        groupId: null,
        thumbUrl: null,
        localThumbPath: null,
        sizeLabel: 'small',
        weightMidpointKg: 5,
        minLife: 14,
        maxLife: 16,
        hypoallergenic: true,
        coatLength: 'short',
        coatType: 'wire',
      },
    ];
    expect(sortBreedCards(cards, 'name').map((c) => c.id)).toEqual(['2', '1']);
    expect(sortBreedCards(cards, 'life').map((c) => c.id)).toEqual(['2', '1']);
    expect(sortBreedCards(cards, 'weight').map((c) => c.id)).toEqual(['2', '1']);
  });
});
