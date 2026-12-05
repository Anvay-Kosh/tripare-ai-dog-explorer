import { runDatabaseMigrations } from '@/database/migrations/migrations';
import { CURRENT_SCHEMA_VERSION } from '@/database/schema/tables';
import type {
  Breed,
  BreedCardModel,
  BreedGroup,
  BreedGroupSummary,
  BreedImage,
  BreedSource,
  CachedImageRecord,
  DatasetSnapshot,
  SyncMetadataInfo,
} from '@/domain/entities/types';
import {
  classifySize,
  deriveCombinedWeightMidpoint,
  sanitizeFtsQuery,
} from '@/domain/services/breedClassification';
import * as SQLite from 'expo-sqlite';
import type { PersistenceAdapter, SyncRunRow } from './BreedRepository';

interface RawBreedRow {
  snapshot_id: string;
  breed_id: string;
  name: string;
  description: string | null;
  hypoallergenic: number | null;
  life_min: number | null;
  life_max: number | null;
  male_weight_min: number | null;
  male_weight_max: number | null;
  female_weight_min: number | null;
  female_weight_max: number | null;
  male_height_min: number | null;
  male_height_max: number | null;
  female_height_min: number | null;
  female_height_max: number | null;
  origin_country: string | null;
  origin_region: string | null;
  origin_era: string | null;
  coat_type: string | null;
  coat_length: string | null;
  coat_colors: string;
  group_id: string | null;
  other_names: string;
  recognized_by: string;
  detail_complete: number;
}

interface RawTraitRow {
  breed_id: string;
  energy: number | null;
  barking: number | null;
  drooling: number | null;
  grooming: number | null;
  shedding: number | null;
  trainability: number | null;
  good_with_dogs: number | null;
  exercise_minutes: number | null;
  apartment_friendly: number | null;
  good_with_children: number | null;
  good_with_strangers: number | null;
  temperament: string;
}

interface RawImageRow {
  image_id: string;
  breed_id: string;
  original_url: string;
  thumb_url: string | null;
  medium_url: string | null;
  large_url: string | null;
  author: string | null;
  license: string | null;
  license_url: string | null;
  source: string | null;
  source_url: string | null;
  sort_order: number;
}

interface RawSourceRow {
  breed_id: string;
  title: string;
  url: string;
}

function safeJsonArray(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

export class SqliteAdapter implements PersistenceAdapter {
  private db: SQLite.SQLiteDatabase | null = null;
  private fts5Enabled = false;

  async init(): Promise<void> {
    this.db = await SQLite.openDatabaseAsync('tripare.db');
    const result = await runDatabaseMigrations(this.db);
    this.fts5Enabled = result.fts5Supported;
  }

  private get database(): SQLite.SQLiteDatabase {
    if (!this.db) {
      throw new Error('SQLite database not initialized');
    }
    return this.db;
  }

  isFts5Available(): boolean {
    return this.fts5Enabled;
  }

  async loadActiveSnapshotId(): Promise<string | null> {
    const row = await this.database.getFirstAsync<{ active_snapshot_id: string | null }>(
      'SELECT active_snapshot_id FROM active_dataset WHERE singleton_id = 1',
    );
    return row?.active_snapshot_id ?? null;
  }

  private mapBreed(
    row: RawBreedRow,
    trait: RawTraitRow | undefined,
    images: BreedImage[],
    sources: BreedSource[],
  ): Breed {
    return {
      id: row.breed_id,
      name: row.name,
      description: row.description,
      hypoallergenic: row.hypoallergenic === null ? null : row.hypoallergenic === 1,
      otherNames: safeJsonArray(row.other_names),
      recognizedBy: safeJsonArray(row.recognized_by),
      groupId: row.group_id,
      detailComplete: row.detail_complete === 1,
      measurements: {
        lifeMin: row.life_min,
        lifeMax: row.life_max,
        maleWeightMin: row.male_weight_min,
        maleWeightMax: row.male_weight_max,
        femaleWeightMin: row.female_weight_min,
        femaleWeightMax: row.female_weight_max,
        maleHeightMin: row.male_height_min,
        maleHeightMax: row.male_height_max,
        femaleHeightMin: row.female_height_min,
        femaleHeightMax: row.female_height_max,
      },
      origin: {
        country: row.origin_country,
        region: row.origin_region,
        era: row.origin_era,
      },
      coat: {
        type: row.coat_type,
        length: row.coat_length,
        colors: safeJsonArray(row.coat_colors),
      },
      traits: {
        energy: trait?.energy ?? null,
        barking: trait?.barking ?? null,
        drooling: trait?.drooling ?? null,
        grooming: trait?.grooming ?? null,
        shedding: trait?.shedding ?? null,
        trainability: trait?.trainability ?? null,
        goodWithDogs: trait?.good_with_dogs ?? null,
        exerciseMinutes: trait?.exercise_minutes ?? null,
        apartmentFriendly: trait?.apartment_friendly ?? null,
        goodWithChildren: trait?.good_with_children ?? null,
        goodWithStrangers: trait?.good_with_strangers ?? null,
        temperament: safeJsonArray(trait?.temperament ?? '[]'),
      },
      images,
      sources,
    };
  }

  async loadBreeds(snapshotId: string): Promise<Breed[]> {
    const db = this.database;
    const [breedRows, traitRows, imageRows, sourceRows] = await Promise.all([
      db.getAllAsync<RawBreedRow>(
        'SELECT * FROM breeds WHERE snapshot_id = ? ORDER BY name COLLATE NOCASE',
        snapshotId,
      ),
      db.getAllAsync<RawTraitRow>('SELECT * FROM breed_traits WHERE snapshot_id = ?', snapshotId),
      db.getAllAsync<RawImageRow>(
        'SELECT * FROM breed_images WHERE snapshot_id = ? ORDER BY sort_order ASC',
        snapshotId,
      ),
      db.getAllAsync<RawSourceRow>(
        'SELECT breed_id, title, url FROM breed_sources WHERE snapshot_id = ?',
        snapshotId,
      ),
    ]);

    const traitsByBreed = new Map(traitRows.map((t) => [t.breed_id, t]));
    const imagesByBreed = new Map<string, BreedImage[]>();
    for (const img of imageRows) {
      const list = imagesByBreed.get(img.breed_id) ?? [];
      list.push({
        id: img.image_id,
        url: img.original_url,
        thumb: img.thumb_url,
        medium: img.medium_url,
        large: img.large_url,
        attribution: {
          author: img.author,
          license: img.license,
          licenseUrl: img.license_url,
          source: img.source,
          sourceUrl: img.source_url,
        },
        sortOrder: img.sort_order,
      });
      imagesByBreed.set(img.breed_id, list);
    }

    const sourcesByBreed = new Map<string, BreedSource[]>();
    for (const src of sourceRows) {
      const list = sourcesByBreed.get(src.breed_id) ?? [];
      list.push({ title: src.title, url: src.url });
      sourcesByBreed.set(src.breed_id, list);
    }

    return breedRows.map((row) =>
      this.mapBreed(
        row,
        traitsByBreed.get(row.breed_id),
        imagesByBreed.get(row.breed_id) ?? [],
        sourcesByBreed.get(row.breed_id) ?? [],
      ),
    );
  }

  async loadBreedById(snapshotId: string, breedId: string): Promise<Breed | null> {
    const db = this.database;
    const row = await db.getFirstAsync<RawBreedRow>(
      'SELECT * FROM breeds WHERE snapshot_id = ? AND breed_id = ?',
      snapshotId,
      breedId,
    );
    if (!row) return null;

    const [trait, imageRows, sourceRows] = await Promise.all([
      db.getFirstAsync<RawTraitRow>(
        'SELECT * FROM breed_traits WHERE snapshot_id = ? AND breed_id = ?',
        snapshotId,
        breedId,
      ),
      db.getAllAsync<RawImageRow>(
        'SELECT * FROM breed_images WHERE snapshot_id = ? AND breed_id = ? ORDER BY sort_order ASC',
        snapshotId,
        breedId,
      ),
      db.getAllAsync<RawSourceRow>(
        'SELECT breed_id, title, url FROM breed_sources WHERE snapshot_id = ? AND breed_id = ?',
        snapshotId,
        breedId,
      ),
    ]);

    const images: BreedImage[] = imageRows.map((img) => ({
      id: img.image_id,
      url: img.original_url,
      thumb: img.thumb_url,
      medium: img.medium_url,
      large: img.large_url,
      attribution: {
        author: img.author,
        license: img.license,
        licenseUrl: img.license_url,
        source: img.source,
        sourceUrl: img.source_url,
      },
      sortOrder: img.sort_order,
    }));

    return this.mapBreed(
      row,
      trait ?? undefined,
      images,
      sourceRows.map((s) => ({ title: s.title, url: s.url })),
    );
  }

  async loadBreedCards(snapshotId: string): Promise<BreedCardModel[]> {
    const rows = await this.database.getAllAsync<{
      breed_id: string;
      name: string;
      group_id: string | null;
      hypoallergenic: number | null;
      coat_length: string | null;
      coat_type: string | null;
      life_min: number | null;
      life_max: number | null;
      male_weight_min: number | null;
      male_weight_max: number | null;
      female_weight_min: number | null;
      female_weight_max: number | null;
      thumb_url: string | null;
      local_path: string | null;
    }>(
      `SELECT
        b.breed_id, b.name, b.group_id, b.hypoallergenic, b.coat_length, b.coat_type,
        b.life_min, b.life_max, b.male_weight_min, b.male_weight_max,
        b.female_weight_min, b.female_weight_max,
        COALESCE(i.thumb_url, i.original_url) AS thumb_url,
        ic.local_path AS local_path
      FROM breeds b
      LEFT JOIN breed_images i
        ON i.snapshot_id = b.snapshot_id AND i.breed_id = b.breed_id AND i.sort_order = 0
      LEFT JOIN image_cache ic
        ON ic.image_url = COALESCE(i.thumb_url, i.original_url) AND ic.download_status = 'cached'
      WHERE b.snapshot_id = ?
      ORDER BY b.name COLLATE NOCASE`,
      snapshotId,
    );

    return rows.map((row) => {
      const measurements = {
        lifeMin: row.life_min,
        lifeMax: row.life_max,
        maleWeightMin: row.male_weight_min,
        maleWeightMax: row.male_weight_max,
        femaleWeightMin: row.female_weight_min,
        femaleWeightMax: row.female_weight_max,
        maleHeightMin: null,
        maleHeightMax: null,
        femaleHeightMin: null,
        femaleHeightMax: null,
      };
      return {
        id: row.breed_id,
        name: row.name,
        groupId: row.group_id,
        thumbUrl: row.thumb_url,
        localThumbPath: row.local_path,
        sizeLabel: classifySize(measurements),
        weightMidpointKg: deriveCombinedWeightMidpoint(measurements),
        minLife: row.life_min,
        maxLife: row.life_max ?? row.life_min,
        hypoallergenic: row.hypoallergenic === null ? null : row.hypoallergenic === 1,
        coatLength: row.coat_length,
        coatType: row.coat_type,
      };
    });
  }

  async loadGroups(snapshotId: string): Promise<BreedGroup[]> {
    const rows = await this.database.getAllAsync<{ group_id: string; name: string }>(
      'SELECT group_id, name FROM breed_groups WHERE snapshot_id = ? ORDER BY name COLLATE NOCASE',
      snapshotId,
    );
    return rows.map((r) => ({ id: r.group_id, name: r.name }));
  }

  async loadGroupSummaries(snapshotId: string): Promise<BreedGroupSummary[]> {
    const rows = await this.database.getAllAsync<{
      group_id: string;
      name: string;
      breed_count: number;
      cover_image_url: string | null;
    }>(
      `SELECT
        g.group_id,
        g.name,
        COUNT(b.breed_id) AS breed_count,
        (
          SELECT COALESCE(ic.local_path, img.thumb_url, img.medium_url)
          FROM breeds b2
          JOIN breed_images img
            ON img.snapshot_id = b2.snapshot_id AND img.breed_id = b2.breed_id AND img.sort_order = 0
          LEFT JOIN image_cache ic
            ON ic.image_url = COALESCE(img.thumb_url, img.original_url) AND ic.download_status = 'cached'
          WHERE b2.snapshot_id = g.snapshot_id AND b2.group_id = g.group_id
          ORDER BY b2.name COLLATE NOCASE
          LIMIT 1
        ) AS cover_image_url
      FROM breed_groups g
      LEFT JOIN breeds b ON b.snapshot_id = g.snapshot_id AND b.group_id = g.group_id
      WHERE g.snapshot_id = ?
      GROUP BY g.group_id, g.name
      ORDER BY g.name COLLATE NOCASE`,
      snapshotId,
    );

    return rows.map((r) => ({
      id: r.group_id,
      name: r.name,
      breedCount: r.breed_count,
      coverImageUrl: r.cover_image_url,
    }));
  }

  async searchBreedIds(snapshotId: string, query: string): Promise<string[]> {
    const trimmed = query.trim();
    if (trimmed.length === 0) {
      const all = await this.database.getAllAsync<{ breed_id: string }>(
        'SELECT breed_id FROM breeds WHERE snapshot_id = ? ORDER BY name COLLATE NOCASE',
        snapshotId,
      );
      return all.map((r) => r.breed_id);
    }

    if (this.fts5Enabled) {
      const ftsQuery = sanitizeFtsQuery(trimmed);
      if (ftsQuery.length > 0) {
        try {
          const rows = await this.database.getAllAsync<{ breed_id: string }>(
            `SELECT b.breed_id
             FROM breeds_fts f
             JOIN breeds b ON b.breed_id = f.breed_id AND b.snapshot_id = ?
             WHERE breeds_fts MATCH ?
             ORDER BY rank`,
            snapshotId,
            ftsQuery,
          );
          if (rows.length > 0) {
            return rows.map((r) => r.breed_id);
          }
        } catch {
          // Fall back to LIKE below on query syntax edge cases
        }
      }
    }

    const pattern = `%${trimmed.toLowerCase()}%`;
    const rows = await this.database.getAllAsync<{ breed_id: string }>(
      `SELECT breed_id
       FROM breeds
       WHERE snapshot_id = ?
         AND (
           LOWER(name) LIKE ?
           OR LOWER(other_names) LIKE ?
           OR LOWER(COALESCE(description, '')) LIKE ?
         )
       ORDER BY name COLLATE NOCASE`,
      snapshotId,
      pattern,
      pattern,
      pattern,
    );
    return rows.map((r) => r.breed_id);
  }

  async stageSnapshot(input: {
    snapshot: DatasetSnapshot;
    breeds: Breed[];
    groups: BreedGroup[];
  }): Promise<void> {
    const db = this.database;
    const { snapshot, breeds, groups } = input;
    const now = Date.now();

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT OR REPLACE INTO dataset_snapshots
         (snapshot_id, created_at, completed_at, total_expected_records, total_received_records, total_complete_details, total_groups, status, validation_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        snapshot.snapshotId,
        snapshot.createdAt,
        snapshot.completedAt,
        snapshot.totalExpectedRecords,
        snapshot.totalReceivedRecords,
        snapshot.totalCompleteDetails,
        snapshot.totalGroups,
        snapshot.status,
        snapshot.validationStatus,
      );

      const insertGroup = await db.prepareAsync(
        'INSERT INTO breed_groups (snapshot_id, group_id, name) VALUES (?, ?, ?)',
      );
      try {
        for (const g of groups) {
          await insertGroup.executeAsync(snapshot.snapshotId, g.id, g.name);
        }
      } finally {
        await insertGroup.finalizeAsync();
      }

      const insertBreed = await db.prepareAsync(
        `INSERT INTO breeds (
          snapshot_id, breed_id, name, description, hypoallergenic,
          life_min, life_max, male_weight_min, male_weight_max, female_weight_min, female_weight_max,
          male_height_min, male_height_max, female_height_min, female_height_max,
          origin_country, origin_region, origin_era, coat_type, coat_length, coat_colors,
          group_id, other_names, recognized_by, detail_complete, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      const insertTrait = await db.prepareAsync(
        `INSERT INTO breed_traits (
          snapshot_id, breed_id, energy, barking, drooling, grooming, shedding,
          trainability, good_with_dogs, exercise_minutes, apartment_friendly,
          good_with_children, good_with_strangers, temperament
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      const insertImage = await db.prepareAsync(
        `INSERT INTO breed_images (
          snapshot_id, image_id, breed_id, original_url, thumb_url, medium_url, large_url,
          author, license, license_url, source, source_url, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      const insertSource = await db.prepareAsync(
        `INSERT INTO breed_sources (snapshot_id, source_id, breed_id, title, url)
         VALUES (?, ?, ?, ?, ?)`,
      );

      try {
        for (const b of breeds) {
          await insertBreed.executeAsync(
            snapshot.snapshotId,
            b.id,
            b.name,
            b.description,
            b.hypoallergenic === null ? null : b.hypoallergenic ? 1 : 0,
            b.measurements.lifeMin,
            b.measurements.lifeMax,
            b.measurements.maleWeightMin,
            b.measurements.maleWeightMax,
            b.measurements.femaleWeightMin,
            b.measurements.femaleWeightMax,
            b.measurements.maleHeightMin,
            b.measurements.maleHeightMax,
            b.measurements.femaleHeightMin,
            b.measurements.femaleHeightMax,
            b.origin.country,
            b.origin.region,
            b.origin.era,
            b.coat.type,
            b.coat.length,
            JSON.stringify(b.coat.colors),
            b.groupId,
            JSON.stringify(b.otherNames),
            JSON.stringify(b.recognizedBy),
            b.detailComplete ? 1 : 0,
            now,
          );

          await insertTrait.executeAsync(
            snapshot.snapshotId,
            b.id,
            b.traits.energy,
            b.traits.barking,
            b.traits.drooling,
            b.traits.grooming,
            b.traits.shedding,
            b.traits.trainability,
            b.traits.goodWithDogs,
            b.traits.exerciseMinutes,
            b.traits.apartmentFriendly,
            b.traits.goodWithChildren,
            b.traits.goodWithStrangers,
            JSON.stringify(b.traits.temperament),
          );

          for (const img of b.images) {
            await insertImage.executeAsync(
              snapshot.snapshotId,
              img.id,
              b.id,
              img.url,
              img.thumb,
              img.medium,
              img.large,
              img.attribution.author,
              img.attribution.license,
              img.attribution.licenseUrl,
              img.attribution.source,
              img.attribution.sourceUrl,
              img.sortOrder,
            );
          }

          for (let i = 0; i < b.sources.length; i++) {
            const src = b.sources[i];
            if (!src) continue;
            await insertSource.executeAsync(
              snapshot.snapshotId,
              `${b.id}-src-${i}`,
              b.id,
              src.title,
              src.url,
            );
          }
        }
      } finally {
        await insertBreed.finalizeAsync();
        await insertTrait.finalizeAsync();
        await insertImage.finalizeAsync();
        await insertSource.finalizeAsync();
      }
    });
  }

  async activateSnapshot(snapshotId: string): Promise<void> {
    const db = this.database;
    const now = Date.now();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `UPDATE dataset_snapshots
         SET status = 'ready', completed_at = COALESCE(completed_at, ?)
         WHERE snapshot_id = ?`,
        now,
        snapshotId,
      );
      await db.runAsync(
        'INSERT OR REPLACE INTO active_dataset (singleton_id, active_snapshot_id) VALUES (1, ?)',
        snapshotId,
      );

      if (this.fts5Enabled) {
        await db.runAsync('DELETE FROM breeds_fts');
        await db.runAsync(
          `INSERT INTO breeds_fts (breed_id, name, other_names, description)
           SELECT breed_id, name, other_names, COALESCE(description, '')
           FROM breeds
           WHERE snapshot_id = ?`,
          snapshotId,
        );
      }
    });
  }

  async markSnapshotStatus(
    snapshotId: string,
    status: DatasetSnapshot['status'],
    validationStatus: DatasetSnapshot['validationStatus'],
  ): Promise<void> {
    await this.database.runAsync(
      `UPDATE dataset_snapshots
       SET status = ?, validation_status = ?, completed_at = ?
       WHERE snapshot_id = ?`,
      status,
      validationStatus,
      Date.now(),
      snapshotId,
    );
  }

  async cleanupSnapshots(keepSnapshotId: string): Promise<void> {
    await this.database.runAsync(
      'DELETE FROM dataset_snapshots WHERE snapshot_id != ?',
      keepSnapshotId,
    );
  }

  async upsertBreedDetail(snapshotId: string, breed: Breed): Promise<void> {
    const db = this.database;
    const now = Date.now();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT OR REPLACE INTO breeds (
          snapshot_id, breed_id, name, description, hypoallergenic,
          life_min, life_max, male_weight_min, male_weight_max, female_weight_min, female_weight_max,
          male_height_min, male_height_max, female_height_min, female_height_max,
          origin_country, origin_region, origin_era, coat_type, coat_length, coat_colors,
          group_id, other_names, recognized_by, detail_complete, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        snapshotId,
        breed.id,
        breed.name,
        breed.description,
        breed.hypoallergenic === null ? null : breed.hypoallergenic ? 1 : 0,
        breed.measurements.lifeMin,
        breed.measurements.lifeMax,
        breed.measurements.maleWeightMin,
        breed.measurements.maleWeightMax,
        breed.measurements.femaleWeightMin,
        breed.measurements.femaleWeightMax,
        breed.measurements.maleHeightMin,
        breed.measurements.maleHeightMax,
        breed.measurements.femaleHeightMin,
        breed.measurements.femaleHeightMax,
        breed.origin.country,
        breed.origin.region,
        breed.origin.era,
        breed.coat.type,
        breed.coat.length,
        JSON.stringify(breed.coat.colors),
        breed.groupId,
        JSON.stringify(breed.otherNames),
        JSON.stringify(breed.recognizedBy),
        breed.detailComplete ? 1 : 0,
        now,
      );

      await db.runAsync(
        `INSERT OR REPLACE INTO breed_traits (
          snapshot_id, breed_id, energy, barking, drooling, grooming, shedding,
          trainability, good_with_dogs, exercise_minutes, apartment_friendly,
          good_with_children, good_with_strangers, temperament
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        snapshotId,
        breed.id,
        breed.traits.energy,
        breed.traits.barking,
        breed.traits.drooling,
        breed.traits.grooming,
        breed.traits.shedding,
        breed.traits.trainability,
        breed.traits.goodWithDogs,
        breed.traits.exerciseMinutes,
        breed.traits.apartmentFriendly,
        breed.traits.goodWithChildren,
        breed.traits.goodWithStrangers,
        JSON.stringify(breed.traits.temperament),
      );

      await db.runAsync(
        'DELETE FROM breed_images WHERE snapshot_id = ? AND breed_id = ?',
        snapshotId,
        breed.id,
      );
      for (const img of breed.images) {
        await db.runAsync(
          `INSERT INTO breed_images (
            snapshot_id, image_id, breed_id, original_url, thumb_url, medium_url, large_url,
            author, license, license_url, source, source_url, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          snapshotId,
          img.id,
          breed.id,
          img.url,
          img.thumb,
          img.medium,
          img.large,
          img.attribution.author,
          img.attribution.license,
          img.attribution.licenseUrl,
          img.attribution.source,
          img.attribution.sourceUrl,
          img.sortOrder,
        );
      }

      await db.runAsync(
        'DELETE FROM breed_sources WHERE snapshot_id = ? AND breed_id = ?',
        snapshotId,
        breed.id,
      );
      for (let i = 0; i < breed.sources.length; i++) {
        const src = breed.sources[i];
        if (!src) continue;
        await db.runAsync(
          'INSERT INTO breed_sources (snapshot_id, source_id, breed_id, title, url) VALUES (?, ?, ?, ?, ?)',
          snapshotId,
          `${breed.id}-src-${i}`,
          breed.id,
          src.title,
          src.url,
        );
      }
    });
  }

  async loadSyncMetadata(): Promise<SyncMetadataInfo> {
    const row = await this.database.getFirstAsync<{
      last_successful_sync_at: number | null;
      last_attempt_at: number | null;
      last_sync_status: string | null;
      last_error: string | null;
      active_snapshot_id: string | null;
      total_breeds: number;
      total_groups: number;
      schema_version: number;
    }>('SELECT * FROM sync_metadata WHERE id = 1');

    if (!row) {
      return {
        lastSuccessfulSyncAt: null,
        lastAttemptAt: null,
        lastSyncStatus: null,
        lastError: null,
        activeSnapshotId: null,
        totalBreeds: 0,
        totalGroups: 0,
        schemaVersion: CURRENT_SCHEMA_VERSION,
      };
    }

    return {
      lastSuccessfulSyncAt: row.last_successful_sync_at,
      lastAttemptAt: row.last_attempt_at,
      lastSyncStatus: (row.last_sync_status as SyncMetadataInfo['lastSyncStatus']) ?? null,
      lastError: row.last_error,
      activeSnapshotId: row.active_snapshot_id,
      totalBreeds: row.total_breeds,
      totalGroups: row.total_groups,
      schemaVersion: row.schema_version,
    };
  }

  async saveSyncMetadata(update: Partial<SyncMetadataInfo>): Promise<void> {
    const db = this.database;
    await db.runAsync(
      'INSERT OR IGNORE INTO sync_metadata (id, schema_version) VALUES (1, ?)',
      CURRENT_SCHEMA_VERSION,
    );
    await db.runAsync(
      `UPDATE sync_metadata SET
        last_successful_sync_at = COALESCE(?, last_successful_sync_at),
        last_attempt_at = COALESCE(?, last_attempt_at),
        last_sync_status = COALESCE(?, last_sync_status),
        last_error = ?,
        active_snapshot_id = COALESCE(?, active_snapshot_id),
        total_breeds = COALESCE(?, total_breeds),
        total_groups = COALESCE(?, total_groups),
        schema_version = COALESCE(?, schema_version)
      WHERE id = 1`,
      update.lastSuccessfulSyncAt ?? null,
      update.lastAttemptAt ?? null,
      update.lastSyncStatus ?? null,
      update.lastError === undefined ? null : update.lastError,
      update.activeSnapshotId ?? null,
      update.totalBreeds ?? null,
      update.totalGroups ?? null,
      update.schemaVersion ?? null,
    );
  }

  async createRun(run: SyncRunRow): Promise<void> {
    await this.database.runAsync(
      `INSERT INTO sync_runs (
        run_id, snapshot_id, started_at, completed_at, status,
        expected_pages, completed_pages, expected_breeds, received_breeds, complete_details, error_message
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      run.runId,
      run.snapshotId,
      run.startedAt,
      run.completedAt,
      run.status,
      run.expectedPages,
      run.completedPages,
      run.expectedBreeds,
      run.receivedBreeds,
      run.completeDetails,
      run.errorMessage,
    );
  }

  async updateRunProgress(
    runId: string,
    update: Partial<
      Pick<
        SyncRunRow,
        | 'receivedBreeds'
        | 'completedPages'
        | 'expectedPages'
        | 'expectedBreeds'
        | 'completeDetails'
        | 'status'
        | 'completedAt'
        | 'errorMessage'
      >
    >,
  ): Promise<void> {
    await this.database.runAsync(
      `UPDATE sync_runs SET
        received_breeds = COALESCE(?, received_breeds),
        completed_pages = COALESCE(?, completed_pages),
        expected_pages = COALESCE(?, expected_pages),
        expected_breeds = COALESCE(?, expected_breeds),
        complete_details = COALESCE(?, complete_details),
        status = COALESCE(?, status),
        completed_at = COALESCE(?, completed_at),
        error_message = COALESCE(?, error_message)
      WHERE run_id = ?`,
      update.receivedBreeds ?? null,
      update.completedPages ?? null,
      update.expectedPages ?? null,
      update.expectedBreeds ?? null,
      update.completeDetails ?? null,
      update.status ?? null,
      update.completedAt ?? null,
      update.errorMessage ?? null,
      runId,
    );
  }

  async findStaleRuns(): Promise<SyncRunRow[]> {
    const rows = await this.database.getAllAsync<{
      run_id: string;
      snapshot_id: string;
      started_at: number;
      completed_at: number | null;
      status: string;
      expected_pages: number | null;
      completed_pages: number;
      expected_breeds: number | null;
      received_breeds: number;
      complete_details: number;
      error_message: string | null;
    }>("SELECT * FROM sync_runs WHERE status = 'in_progress' ORDER BY started_at DESC");

    return rows.map((row) => ({
      runId: row.run_id,
      snapshotId: row.snapshot_id,
      startedAt: row.started_at,
      completedAt: row.completed_at,
      status: row.status as SyncRunRow['status'],
      expectedPages: row.expected_pages,
      completedPages: row.completed_pages,
      expectedBreeds: row.expected_breeds,
      receivedBreeds: row.received_breeds,
      completeDetails: row.complete_details,
      errorMessage: row.error_message,
    }));
  }

  async getFavoriteIds(): Promise<string[]> {
    const rows = await this.database.getAllAsync<{ breed_id: string }>(
      'SELECT breed_id FROM favorites ORDER BY created_at DESC',
    );
    return rows.map((r) => r.breed_id);
  }

  async setFavorite(breedId: string, favorite: boolean): Promise<void> {
    if (favorite) {
      await this.database.runAsync(
        'INSERT OR REPLACE INTO favorites (breed_id, created_at) VALUES (?, ?)',
        breedId,
        Date.now(),
      );
    } else {
      await this.database.runAsync('DELETE FROM favorites WHERE breed_id = ?', breedId);
    }
  }

  async addRecentlyViewed(breedId: string): Promise<void> {
    await this.database.runAsync(
      'INSERT OR REPLACE INTO recently_viewed (breed_id, viewed_at) VALUES (?, ?)',
      breedId,
      Date.now(),
    );
    await this.database.runAsync(
      `DELETE FROM recently_viewed WHERE breed_id NOT IN (
         SELECT breed_id FROM recently_viewed ORDER BY viewed_at DESC LIMIT 10
       )`,
    );
  }

  async loadRecentlyViewed(limit: number): Promise<string[]> {
    const rows = await this.database.getAllAsync<{ breed_id: string }>(
      'SELECT breed_id FROM recently_viewed ORDER BY viewed_at DESC LIMIT ?',
      limit,
    );
    return rows.map((r) => r.breed_id);
  }

  async upsertImageCache(record: CachedImageRecord): Promise<void> {
    await this.database.runAsync(
      `INSERT OR REPLACE INTO image_cache
       (image_url, local_path, variant, file_size_bytes, cached_at, last_accessed_at, download_status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      record.imageUrl,
      record.localPath,
      record.variant,
      record.fileSizeBytes,
      record.cachedAt,
      record.lastAccessedAt,
      record.downloadStatus,
    );
  }

  async getCachedImage(imageUrl: string): Promise<CachedImageRecord | null> {
    const row = await this.database.getFirstAsync<{
      image_url: string;
      local_path: string;
      variant: string;
      file_size_bytes: number;
      cached_at: number;
      last_accessed_at: number;
      download_status: string;
    }>('SELECT * FROM image_cache WHERE image_url = ?', imageUrl);
    if (!row) return null;
    return {
      imageUrl: row.image_url,
      localPath: row.local_path,
      variant: row.variant as CachedImageRecord['variant'],
      fileSizeBytes: row.file_size_bytes,
      cachedAt: row.cached_at,
      lastAccessedAt: row.last_accessed_at,
      downloadStatus: row.download_status as CachedImageRecord['downloadStatus'],
    };
  }

  async touchCachedImage(imageUrl: string, timestamp: number): Promise<void> {
    await this.database.runAsync(
      'UPDATE image_cache SET last_accessed_at = ? WHERE image_url = ?',
      timestamp,
      imageUrl,
    );
  }

  async listCachedImagesOldestFirst(): Promise<CachedImageRecord[]> {
    const rows = await this.database.getAllAsync<{
      image_url: string;
      local_path: string;
      variant: string;
      file_size_bytes: number;
      cached_at: number;
      last_accessed_at: number;
      download_status: string;
    }>("SELECT * FROM image_cache WHERE download_status = 'cached' ORDER BY last_accessed_at ASC");

    return rows.map((row) => ({
      imageUrl: row.image_url,
      localPath: row.local_path,
      variant: row.variant as CachedImageRecord['variant'],
      fileSizeBytes: row.file_size_bytes,
      cachedAt: row.cached_at,
      lastAccessedAt: row.last_accessed_at,
      downloadStatus: row.download_status as CachedImageRecord['downloadStatus'],
    }));
  }

  async deleteCachedImageRecords(urls: string[]): Promise<void> {
    if (urls.length === 0) return;
    await this.database.withTransactionAsync(async () => {
      for (const url of urls) {
        await this.database.runAsync('DELETE FROM image_cache WHERE image_url = ?', url);
      }
    });
  }

  async getTotalCachedImageBytes(): Promise<number> {
    const row = await this.database.getFirstAsync<{ total: number | null }>(
      "SELECT SUM(file_size_bytes) AS total FROM image_cache WHERE download_status = 'cached'",
    );
    return row?.total ?? 0;
  }

  async clearImageCacheRecords(): Promise<void> {
    await this.database.runAsync('DELETE FROM image_cache');
  }

  async estimateDatabaseSizeBytes(): Promise<number> {
    try {
      const row = await this.database.getFirstAsync<{ size: number }>(
        'SELECT page_count * page_size AS size FROM pragma_page_count(), pragma_page_size()',
      );
      return row?.size ?? 0;
    } catch {
      return 0;
    }
  }

  async clearAllData(): Promise<void> {
    await this.database.withTransactionAsync(async () => {
      await this.database.execAsync(`
        DELETE FROM active_dataset;
        DELETE FROM dataset_snapshots;
        DELETE FROM favorites;
        DELETE FROM recently_viewed;
        DELETE FROM sync_runs;
        DELETE FROM sync_metadata;
        DELETE FROM image_cache;
      `);
      if (this.fts5Enabled) {
        await this.database.runAsync('DELETE FROM breeds_fts');
      }
    });
  }
}
