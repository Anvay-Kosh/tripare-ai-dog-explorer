export const CURRENT_SCHEMA_VERSION = 2;

export const SCHEMA_SQL_V2 = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS dataset_snapshots (
  snapshot_id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  completed_at INTEGER,
  total_expected_records INTEGER,
  total_received_records INTEGER NOT NULL DEFAULT 0,
  total_complete_details INTEGER NOT NULL DEFAULT 0,
  total_groups INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  validation_status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS active_dataset (
  singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
  active_snapshot_id TEXT REFERENCES dataset_snapshots(snapshot_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS breed_groups (
  snapshot_id TEXT NOT NULL,
  group_id TEXT NOT NULL,
  name TEXT NOT NULL,
  PRIMARY KEY (snapshot_id, group_id),
  FOREIGN KEY (snapshot_id) REFERENCES dataset_snapshots(snapshot_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS breeds (
  snapshot_id TEXT NOT NULL,
  breed_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  hypoallergenic INTEGER,
  life_min REAL,
  life_max REAL,
  male_weight_min REAL,
  male_weight_max REAL,
  female_weight_min REAL,
  female_weight_max REAL,
  male_height_min REAL,
  male_height_max REAL,
  female_height_min REAL,
  female_height_max REAL,
  origin_country TEXT,
  origin_region TEXT,
  origin_era TEXT,
  coat_type TEXT,
  coat_length TEXT,
  coat_colors TEXT NOT NULL DEFAULT '[]',
  group_id TEXT,
  other_names TEXT NOT NULL DEFAULT '[]',
  recognized_by TEXT NOT NULL DEFAULT '[]',
  detail_complete INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (snapshot_id, breed_id),
  FOREIGN KEY (snapshot_id) REFERENCES dataset_snapshots(snapshot_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_breeds_snapshot_name ON breeds(snapshot_id, name);
CREATE INDEX IF NOT EXISTS idx_breeds_snapshot_group ON breeds(snapshot_id, group_id);
CREATE INDEX IF NOT EXISTS idx_breeds_snapshot_hypo ON breeds(snapshot_id, hypoallergenic);
CREATE INDEX IF NOT EXISTS idx_breeds_snapshot_coat ON breeds(snapshot_id, coat_length, coat_type);

CREATE TABLE IF NOT EXISTS breed_traits (
  snapshot_id TEXT NOT NULL,
  breed_id TEXT NOT NULL,
  energy INTEGER,
  barking INTEGER,
  drooling INTEGER,
  grooming INTEGER,
  shedding INTEGER,
  trainability INTEGER,
  good_with_dogs INTEGER,
  exercise_minutes INTEGER,
  apartment_friendly INTEGER,
  good_with_children INTEGER,
  good_with_strangers INTEGER,
  temperament TEXT NOT NULL DEFAULT '[]',
  PRIMARY KEY (snapshot_id, breed_id),
  FOREIGN KEY (snapshot_id, breed_id) REFERENCES breeds(snapshot_id, breed_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS breed_images (
  snapshot_id TEXT NOT NULL,
  image_id TEXT NOT NULL,
  breed_id TEXT NOT NULL,
  original_url TEXT NOT NULL,
  thumb_url TEXT,
  medium_url TEXT,
  large_url TEXT,
  author TEXT,
  license TEXT,
  license_url TEXT,
  source TEXT,
  source_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (snapshot_id, image_id),
  FOREIGN KEY (snapshot_id, breed_id) REFERENCES breeds(snapshot_id, breed_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_breed_images_breed ON breed_images(snapshot_id, breed_id, sort_order);

CREATE TABLE IF NOT EXISTS breed_sources (
  snapshot_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  breed_id TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  PRIMARY KEY (snapshot_id, source_id),
  FOREIGN KEY (snapshot_id, breed_id) REFERENCES breeds(snapshot_id, breed_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_breed_sources_breed ON breed_sources(snapshot_id, breed_id);

CREATE TABLE IF NOT EXISTS favorites (
  breed_id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS recently_viewed (
  breed_id TEXT PRIMARY KEY,
  viewed_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sync_runs (
  run_id TEXT PRIMARY KEY,
  snapshot_id TEXT NOT NULL,
  started_at INTEGER NOT NULL,
  completed_at INTEGER,
  status TEXT NOT NULL,
  expected_pages INTEGER,
  completed_pages INTEGER NOT NULL DEFAULT 0,
  expected_breeds INTEGER,
  received_breeds INTEGER NOT NULL DEFAULT 0,
  complete_details INTEGER NOT NULL DEFAULT 0,
  error_message TEXT
);

CREATE TABLE IF NOT EXISTS sync_metadata (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  last_successful_sync_at INTEGER,
  last_attempt_at INTEGER,
  last_sync_status TEXT,
  last_error TEXT,
  active_snapshot_id TEXT,
  total_breeds INTEGER NOT NULL DEFAULT 0,
  total_groups INTEGER NOT NULL DEFAULT 0,
  schema_version INTEGER NOT NULL DEFAULT 2
);

CREATE TABLE IF NOT EXISTS image_cache (
  image_url TEXT PRIMARY KEY,
  local_path TEXT NOT NULL,
  variant TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL DEFAULT 0,
  cached_at INTEGER NOT NULL,
  last_accessed_at INTEGER NOT NULL,
  download_status TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_image_cache_lru ON image_cache(download_status, last_accessed_at);
`;

export const FTS5_CREATE_SQL = `
CREATE VIRTUAL TABLE IF NOT EXISTS breeds_fts USING fts5(
  breed_id UNINDEXED,
  name,
  other_names,
  description
);
`;
