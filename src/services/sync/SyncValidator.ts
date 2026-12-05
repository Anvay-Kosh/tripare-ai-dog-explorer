import type { Breed, BreedGroup, DatasetSnapshot } from '@/domain/entities/types';

export interface ValidationOutcome {
  valid: boolean;
  validationStatus: DatasetSnapshot['validationStatus'];
  completeDetailsCount: number;
  missingGroupRefs: number;
  issues: string[];
}

export function validateSynchronizedDataset(input: {
  breeds: Breed[];
  groups: BreedGroup[];
  expectedRecords: number | null;
}): ValidationOutcome {
  const issues: string[] = [];
  const { breeds, groups, expectedRecords } = input;

  if (groups.length === 0) {
    issues.push('No breed groups received from API.');
  }
  if (breeds.length === 0) {
    issues.push('No breeds received from API.');
  }

  const groupIds = new Set(groups.map((g) => g.id));
  const seenBreedIds = new Set<string>();
  let completeDetailsCount = 0;
  let missingGroupRefs = 0;

  for (const breed of breeds) {
    if (seenBreedIds.has(breed.id)) {
      issues.push(`Duplicate breed id encountered: ${breed.id}`);
      continue;
    }
    seenBreedIds.add(breed.id);
    if (breed.detailComplete) {
      completeDetailsCount += 1;
    }
    if (breed.groupId !== null && !groupIds.has(breed.groupId)) {
      missingGroupRefs += 1;
    }
  }

  if (expectedRecords !== null && breeds.length < expectedRecords) {
    issues.push(`Expected ${expectedRecords} breeds, received ${breeds.length}.`);
  }

  const hasCriticalFailure = breeds.length === 0 || groups.length === 0;
  const isPartial =
    !hasCriticalFailure &&
    ((expectedRecords !== null && breeds.length < expectedRecords) ||
      completeDetailsCount < breeds.length);

  return {
    valid: !hasCriticalFailure,
    validationStatus: hasCriticalFailure ? 'invalid' : isPartial ? 'partial' : 'valid',
    completeDetailsCount,
    missingGroupRefs,
    issues,
  };
}
