export interface BreedOrigin {
  country: string | null;
  region: string | null;
  era: string | null;
}

export interface BreedCoat {
  type: string | null;
  length: string | null;
  colors: string[];
}

export interface ImageAttribution {
  author: string | null;
  license: string | null;
  licenseUrl: string | null;
  source: string | null;
  sourceUrl: string | null;
}

export interface BreedImage {
  id: string;
  url: string;
  thumb: string | null;
  medium: string | null;
  large: string | null;
  attribution: ImageAttribution;
  sortOrder: number;
}

export interface BreedSource {
  title: string;
  url: string;
}

export interface BreedTraits {
  energy: number | null;
  barking: number | null;
  drooling: number | null;
  grooming: number | null;
  shedding: number | null;
  trainability: number | null;
  goodWithDogs: number | null;
  exerciseMinutes: number | null;
  apartmentFriendly: number | null;
  goodWithChildren: number | null;
  goodWithStrangers: number | null;
  temperament: string[];
}

export interface BreedMeasurements {
  lifeMin: number | null;
  lifeMax: number | null;
  maleWeightMin: number | null;
  maleWeightMax: number | null;
  femaleWeightMin: number | null;
  femaleWeightMax: number | null;
  maleHeightMin: number | null;
  maleHeightMax: number | null;
  femaleHeightMin: number | null;
  femaleHeightMax: number | null;
}

export interface Breed {
  id: string;
  name: string;
  description: string | null;
  hypoallergenic: boolean | null;
  otherNames: string[];
  recognizedBy: string[];
  groupId: string | null;
  measurements: BreedMeasurements;
  origin: BreedOrigin;
  coat: BreedCoat;
  traits: BreedTraits;
  images: BreedImage[];
  sources: BreedSource[];
}

export interface BreedGroup {
  id: string;
  name: string;
}

export interface BreedCardModel {
  id: string;
  name: string;
  groupId: string | null;
  thumbUrl: string | null;
  sizeLabel: SizeBucket | 'unknown';
  minLife: number | null;
  maxLife: number | null;
}

export type SizeBucket = 'small' | 'medium' | 'large' | 'giant';

export type CoatOption = 'short' | 'medium' | 'long' | 'wire';

export type HypoallergenicFilter = 'any' | 'yes' | 'no';

export interface TraitThresholds {
  goodWithChildren: number | null;
  goodWithDogs: number | null;
  goodWithStrangers: number | null;
}

export interface BreedFilters {
  groupIds: string[];
  sizes: SizeBucket[];
  coats: CoatOption[];
  hypoallergenic: HypoallergenicFilter;
  traitThresholds: TraitThresholds;
}

export type SortOption = 'name' | 'life' | 'weight';

export type SyncStatus =
  | 'idle'
  | 'checking'
  | 'downloading'
  | 'validating'
  | 'completed'
  | 'failed'
  | 'offline'
  | 'partial';

export interface SyncProgress {
  status: SyncStatus;
  receivedBreeds: number;
  expectedBreeds: number | null;
  receivedGroups: number;
  expectedGroups: number | null;
  currentPage: number;
  totalPages: number | null;
  message: string | null;
  error: string | null;
}

export interface SyncMetadataInfo {
  lastSuccessfulSyncAt: number | null;
  lastAttemptAt: number | null;
  lastSyncStatus: SyncStatus | null;
  lastError: string | null;
  totalBreeds: number;
  totalGroups: number;
}
