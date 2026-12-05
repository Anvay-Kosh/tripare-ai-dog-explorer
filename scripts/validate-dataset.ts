import { execFileSync } from 'node:child_process';
import { breedsPageSchema, groupsPageSchema } from '../src/services/api/schemas/apiSchemas';
import { normalizeBreed, normalizeGroup } from '../src/services/api/normalizers/normalize';
import { classifySize } from '../src/domain/services/breedClassification';

function curlJson(url: string): unknown {
  const stdout = execFileSync(
    'curl',
    ['-g', '-sS', '-H', 'Accept: application/vnd.api+json', url],
    { encoding: 'utf8' },
  );
  return JSON.parse(stdout) as unknown;
}

function main() {
  const groupsRaw = curlJson('https://dogapi.dog/api/v2/groups?page[size]=50');
  const groupsParsed = groupsPageSchema.parse(groupsRaw);
  const groups = groupsParsed.data.map(normalizeGroup);

  const allBreeds = [];
  let page = 1;
  let expectedRecords: number | null = null;

  while (true) {
    const raw = curlJson(`https://dogapi.dog/api/v2/breeds?page[number]=${page}&page[size]=48`);
    const parsed = breedsPageSchema.parse(raw);
    expectedRecords = parsed.meta.pagination.records ?? expectedRecords;
    if (parsed.data.length === 0) break;
    for (const item of parsed.data) {
      allBreeds.push(normalizeBreed(item));
    }
    if (parsed.meta.pagination.next === null) break;
    page = parsed.meta.pagination.next;
  }

  const missingGroups = allBreeds.filter((b) => b.groupId === null).length;
  const sizeCounts = allBreeds.reduce<Record<string, number>>((acc, b) => {
    const bucket = classifySize(b.measurements);
    acc[bucket] = (acc[bucket] ?? 0) + 1;
    return acc;
  }, {});

  console.warn(
    JSON.stringify(
      {
        groups: groups.length,
        breedsFetched: allBreeds.length,
        expectedRecords,
        missingGroups,
        sizeCounts,
      },
      null,
      2,
    ),
  );
}

main();
