import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** Main flower color, from a fixed palette. */
export type BloomColor =
  | 'BLUE'
  | 'LAVENDER'
  | 'MAGENTA'
  | 'ORANGE'
  | 'PINK'
  | 'PURPLE'
  | 'RED'
  | 'WHITE'
  | 'YELLOW';

export type CatalogFilter = {
  form?: PlantForm | null | undefined;
  /** Species with this moisture, plus VARIABLE species (which tolerate a range). */
  moisture?: MoistureExt | null | undefined;
  nativeStatus?: NativeStatus | null | undefined;
  /** Full-text, prefix-matching search over names, native range, and description. */
  search?: string | null | undefined;
  /** Species with this sunlight, plus VARIABLE species (which tolerate a range). */
  sunlight?: SunlightExt | null | undefined;
  /** Species having every one of these tags. */
  tags?: Array<string> | null | undefined;
};

export type CreateBedInput = {
  description?: string | null | undefined;
  /** GeoJSON Polygon in WGS 84. */
  geometry: unknown;
  moisture: Moisture;
  name: string;
  /** Defaults to after the last bed in the yard. */
  sortOrder?: number | null | undefined;
  sunlight: Sunlight;
};

export type CreateCatalogSpeciesInput = {
  bloomColor?: BloomColor | null | undefined;
  /** 1–12; may be before bloomMonthStart for winter bloom. */
  bloomMonthEnd?: number | null | undefined;
  /** 1–12; set with bloomMonthEnd, or clear both. */
  bloomMonthStart?: number | null | undefined;
  commonName: string;
  description?: string | null | undefined;
  /** Replaces the full list. */
  externalLinks?: Array<ExternalLinkInput> | null | undefined;
  form?: PlantForm | null | undefined;
  matureHeightCm?: number | null | undefined;
  matureSpreadCm?: number | null | undefined;
  moisture: MoistureExt;
  nativeRange?: string | null | undefined;
  nativeStatus?: NativeStatus | null | undefined;
  /** Must be unique in the catalog. */
  scientificName: string;
  sunlight: SunlightExt;
  /** #rrggbb, or null for automatic. */
  symbolColor?: string | null | undefined;
  /** Null for automatic. */
  symbolPattern?: SymbolPattern | null | undefined;
  /** Normalized to lowercase-hyphenated and de-duplicated. */
  tags?: Array<string> | null | undefined;
};

export type CreateHomeInput = {
  address: string;
  name: string;
  notes?: string | null | undefined;
};

export type CreatePlantingInput = {
  datePlanted?: string | null | undefined;
  datePurchased?: string | null | undefined;
  /** Replaces the full list. */
  externalLinks?: Array<ExternalLinkInput> | null | undefined;
  maintenanceNotes?: string | null | undefined;
  nickname?: string | null | undefined;
  /** Total for all plants in this planting, in cents. */
  pricePaidCents?: number | null | undefined;
  /** Defaults to 1. */
  quantity?: number | null | undefined;
  /** Where it came from, e.g. a nursery. */
  source?: string | null | undefined;
  speciesId: string;
  /** Defaults to PLANTED. */
  status?: PlantingStatus | null | undefined;
};

export type CreateYardInput = {
  description?: string | null | undefined;
  location: YardLocation;
  name: string;
  /** Defaults to after the last yard in the home. */
  sortOrder?: number | null | undefined;
};

export type ExternalLinkInput = {
  label: string;
  url: string;
};

export type MaintenanceTask =
  | 'CUT_BACK'
  | 'DEADHEAD'
  | 'LEAVE_SEEDHEADS'
  | 'LEAVE_STANDING'
  | 'PLANT'
  | 'PRUNE'
  | 'WATER';

export type MemberRole =
  | 'EDITOR'
  | 'OWNER'
  | 'VIEWER';

export type Moisture =
  | 'AVERAGE'
  | 'DRY'
  | 'MOIST'
  | 'WET';

/** Catalog moisture tolerance; VARIABLE means the species tolerates a range. */
export type MoistureExt =
  | 'AVERAGE'
  | 'DRY'
  | 'MOIST'
  | 'VARIABLE'
  | 'WET';

export type NativeStatus =
  | 'INVASIVE'
  | 'NATIVE'
  | 'NON_NATIVE';

export type PlanNoteInput = {
  /** [lng, lat] of the spot the note points to. */
  anchor?: Array<number> | null | undefined;
  /** [lng, lat] where the note's text sits. */
  label?: Array<number> | null | undefined;
  text?: string | null | undefined;
};

/** What kind of plant it is; sets the plan symbol's shape and the maintenance rules. */
export type PlantForm =
  | 'FERN'
  | 'GRASS'
  | 'PERENNIAL'
  | 'SEDGE'
  | 'SHRUB'
  | 'TREE'
  | 'VINE';

export type PlantingPhotoInput = {
  caption?: string | null | undefined;
  /** As returned by POST /upload. */
  storagePath: string;
  takenAt?: string | null | undefined;
};

export type PlantingPositionsInput = {
  plantingId: string;
  /** [[longitude, latitude], …], one per plant; [] clears. */
  positions: unknown;
};

/** PLANNED: not in the ground yet. PLANTED: growing. REMOVED: died or taken out, kept for history. */
export type PlantingStatus =
  | 'PLANNED'
  | 'PLANTED'
  | 'REMOVED';

export type PurchaseHistoryFilter = {
  /** Purchased on or after. */
  from?: string | null | undefined;
  /** Limit to one home; all your homes when omitted. */
  homeId?: string | null | undefined;
  /** Source contains this text (case-insensitive). */
  source?: string | null | undefined;
  /** Purchased on or before. */
  to?: string | null | undefined;
};

export type Sunlight =
  | 'FULL_SHADE'
  | 'FULL_SUN'
  | 'PART_SHADE';

/** Catalog sunlight tolerance; VARIABLE means the species tolerates a range. */
export type SunlightExt =
  | 'FULL_SHADE'
  | 'FULL_SUN'
  | 'PART_SHADE'
  | 'VARIABLE';

/** Mark drawn inside a plan symbol to tell species of the same color apart. */
export type SymbolPattern =
  | 'CROSS'
  | 'DOT'
  | 'FROND'
  | 'PETALS'
  | 'RING'
  | 'SPOKES'
  | 'STAR'
  | 'TUFT';

export type UpdateBedInput = {
  description?: string | null | undefined;
  /** Replacement GeoJSON Polygon in WGS 84. */
  geometry?: unknown;
  moisture?: Moisture | null | undefined;
  name?: string | null | undefined;
  sortOrder?: number | null | undefined;
  sunlight?: Sunlight | null | undefined;
  /** Move the bed to another yard in the same home. */
  yardId?: string | null | undefined;
};

export type UpdateCatalogSpeciesInput = {
  bloomColor?: BloomColor | null | undefined;
  /** 1–12; may be before bloomMonthStart for winter bloom. */
  bloomMonthEnd?: number | null | undefined;
  /** 1–12; set with bloomMonthEnd, or clear both. */
  bloomMonthStart?: number | null | undefined;
  commonName?: string | null | undefined;
  description?: string | null | undefined;
  /** Replaces the full list. */
  externalLinks?: Array<ExternalLinkInput> | null | undefined;
  form?: PlantForm | null | undefined;
  matureHeightCm?: number | null | undefined;
  matureSpreadCm?: number | null | undefined;
  moisture?: MoistureExt | null | undefined;
  nativeRange?: string | null | undefined;
  nativeStatus?: NativeStatus | null | undefined;
  /** Must be unique in the catalog. */
  scientificName?: string | null | undefined;
  sunlight?: SunlightExt | null | undefined;
  /** #rrggbb, or null for automatic. */
  symbolColor?: string | null | undefined;
  /** Null for automatic. */
  symbolPattern?: SymbolPattern | null | undefined;
  /** Normalized to lowercase-hyphenated and de-duplicated. */
  tags?: Array<string> | null | undefined;
};

export type UpdateHomeInput = {
  address?: string | null | undefined;
  name?: string | null | undefined;
  notes?: string | null | undefined;
};

export type UpdatePlantingInput = {
  datePlanted?: string | null | undefined;
  datePurchased?: string | null | undefined;
  /** Replaces the full list. */
  externalLinks?: Array<ExternalLinkInput> | null | undefined;
  maintenanceNotes?: string | null | undefined;
  nickname?: string | null | undefined;
  /** Total for all plants in this planting, in cents. */
  pricePaidCents?: number | null | undefined;
  /** Defaults to 1. */
  quantity?: number | null | undefined;
  /** Where it came from, e.g. a nursery. */
  source?: string | null | undefined;
  speciesId?: string | null | undefined;
  /** Defaults to PLANTED. */
  status?: PlantingStatus | null | undefined;
};

export type UpdateYardInput = {
  description?: string | null | undefined;
  location?: YardLocation | null | undefined;
  name?: string | null | undefined;
  sortOrder?: number | null | undefined;
};

export type YardLocation =
  | 'BACK'
  | 'FRONT'
  | 'OTHER'
  | 'SIDE_LEFT'
  | 'SIDE_RIGHT';

export type BedFieldsFragment = { id: string, name: string, description: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry: unknown, layoutUpdatedAt: string | null, yard: { id: string } };

export type BedDetailQueryVariables = Exact<{
  id: string;
}>;


export type BedDetailQuery = { bed: { id: string, name: string, description: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry: unknown, layoutUpdatedAt: string | null, yard: { id: string, name: string }, comments: Array<{ id: string, body: string, createdAt: string, author: { id: string, displayName: string } }>, plantings: Array<{ id: string, nickname: string | null, quantity: number, status: PlantingStatus, datePlanted: string | null, positions: unknown, species: { id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null, matureHeightCm: number | null, matureSpreadCm: number | null, form: PlantForm | null, nativeStatus: NativeStatus | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, tags: Array<string> }, photos: Array<{ id: string, url: string }> }> } | null };

export type CreateBedMutationVariables = Exact<{
  yardId: string;
  input: CreateBedInput;
}>;


export type CreateBedMutation = { createBed: { id: string, name: string, description: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry: unknown, layoutUpdatedAt: string | null, yard: { id: string } } };

export type UpdateBedMutationVariables = Exact<{
  id: string;
  input: UpdateBedInput;
}>;


export type UpdateBedMutation = { updateBed: { id: string, name: string, description: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry: unknown, layoutUpdatedAt: string | null, yard: { id: string } } };

export type DeleteBedMutationVariables = Exact<{
  id: string;
}>;


export type DeleteBedMutation = { deleteBed: boolean };

export type AddBedCommentMutationVariables = Exact<{
  bedId: string;
  body: string;
}>;


export type AddBedCommentMutation = { addBedComment: { id: string } };

export type IrrigationLayerFieldsFragment = { id: string, featureCollection: unknown, updatedAt: string, updatedBy: { id: string, displayName: string } | null };

export type SaveIrrigationLayerMutationVariables = Exact<{
  homeId: string;
  featureCollection: unknown;
  baseUpdatedAt?: string | null | undefined;
}>;


export type SaveIrrigationLayerMutation = { saveIrrigationLayer: { id: string, featureCollection: unknown, updatedAt: string, updatedBy: { id: string, displayName: string } | null } };

export type PlanNoteFieldsFragment = { id: string, text: string, anchor: Array<number>, label: Array<number> };

export type CreatePlanNoteMutationVariables = Exact<{
  homeId: string;
  input: PlanNoteInput;
}>;


export type CreatePlanNoteMutation = { createPlanNote: { id: string, text: string, anchor: Array<number>, label: Array<number> } };

export type UpdatePlanNoteMutationVariables = Exact<{
  id: string;
  input: PlanNoteInput;
}>;


export type UpdatePlanNoteMutation = { updatePlanNote: { id: string, text: string, anchor: Array<number>, label: Array<number> } };

export type DeletePlanNoteMutationVariables = Exact<{
  id: string;
}>;


export type DeletePlanNoteMutation = { deletePlanNote: boolean };

export type PlantingSummaryFragment = { id: string, nickname: string | null, quantity: number, status: PlantingStatus, datePlanted: string | null, positions: unknown, species: { id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null, matureHeightCm: number | null, matureSpreadCm: number | null, form: PlantForm | null, nativeStatus: NativeStatus | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, tags: Array<string> }, photos: Array<{ id: string, url: string }> };

export type PlacedPlantingFragment = { id: string, nickname: string | null, quantity: number, status: PlantingStatus, positions: unknown, species: { id: string, commonName: string, scientificName: string, form: PlantForm | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, matureSpreadCm: number | null, bloomMonthStart: number | null, bloomMonthEnd: number | null, moisture: MoistureExt } };

export type PlantingFieldsFragment = { datePurchased: string | null, source: string | null, pricePaidCents: number | null, maintenanceNotes: string | null, id: string, nickname: string | null, quantity: number, status: PlantingStatus, datePlanted: string | null, positions: unknown, externalLinks: Array<{ label: string, url: string }>, bed: { id: string, name: string, sunlight: Sunlight, moisture: Moisture }, photos: Array<{ id: string, url: string, caption: string | null, takenAt: string | null, createdAt: string }>, comments: Array<{ id: string, body: string, createdAt: string, author: { id: string, displayName: string } }>, species: { id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null, matureHeightCm: number | null, matureSpreadCm: number | null, form: PlantForm | null, nativeStatus: NativeStatus | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, tags: Array<string> } };

export type PlantingDetailQueryVariables = Exact<{
  id: string;
}>;


export type PlantingDetailQuery = { planting: { datePurchased: string | null, source: string | null, pricePaidCents: number | null, maintenanceNotes: string | null, id: string, nickname: string | null, quantity: number, status: PlantingStatus, datePlanted: string | null, positions: unknown, externalLinks: Array<{ label: string, url: string }>, bed: { id: string, name: string, sunlight: Sunlight, moisture: Moisture }, photos: Array<{ id: string, url: string, caption: string | null, takenAt: string | null, createdAt: string }>, comments: Array<{ id: string, body: string, createdAt: string, author: { id: string, displayName: string } }>, species: { id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null, matureHeightCm: number | null, matureSpreadCm: number | null, form: PlantForm | null, nativeStatus: NativeStatus | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, tags: Array<string> } } | null };

export type SpeciesPickerQueryVariables = Exact<{
  search: string;
}>;


export type SpeciesPickerQuery = { catalog: { edges: Array<{ node: { id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null, matureHeightCm: number | null, matureSpreadCm: number | null, form: PlantForm | null, nativeStatus: NativeStatus | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, tags: Array<string> } }> } };

export type CreatePlantingMutationVariables = Exact<{
  bedId: string;
  input: CreatePlantingInput;
}>;


export type CreatePlantingMutation = { createPlanting: { datePurchased: string | null, source: string | null, pricePaidCents: number | null, maintenanceNotes: string | null, id: string, nickname: string | null, quantity: number, status: PlantingStatus, datePlanted: string | null, positions: unknown, externalLinks: Array<{ label: string, url: string }>, bed: { id: string, name: string, sunlight: Sunlight, moisture: Moisture }, photos: Array<{ id: string, url: string, caption: string | null, takenAt: string | null, createdAt: string }>, comments: Array<{ id: string, body: string, createdAt: string, author: { id: string, displayName: string } }>, species: { id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null, matureHeightCm: number | null, matureSpreadCm: number | null, form: PlantForm | null, nativeStatus: NativeStatus | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, tags: Array<string> } } };

export type UpdatePlantingMutationVariables = Exact<{
  id: string;
  input: UpdatePlantingInput;
}>;


export type UpdatePlantingMutation = { updatePlanting: { datePurchased: string | null, source: string | null, pricePaidCents: number | null, maintenanceNotes: string | null, id: string, nickname: string | null, quantity: number, status: PlantingStatus, datePlanted: string | null, positions: unknown, externalLinks: Array<{ label: string, url: string }>, bed: { id: string, name: string, sunlight: Sunlight, moisture: Moisture }, photos: Array<{ id: string, url: string, caption: string | null, takenAt: string | null, createdAt: string }>, comments: Array<{ id: string, body: string, createdAt: string, author: { id: string, displayName: string } }>, species: { id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null, matureHeightCm: number | null, matureSpreadCm: number | null, form: PlantForm | null, nativeStatus: NativeStatus | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, tags: Array<string> } } };

export type DeletePlantingMutationVariables = Exact<{
  id: string;
}>;


export type DeletePlantingMutation = { deletePlanting: boolean };

export type AddPlantingCommentMutationVariables = Exact<{
  plantingId: string;
  body: string;
}>;


export type AddPlantingCommentMutation = { addPlantingComment: { id: string } };

export type AddPlantingPhotoMutationVariables = Exact<{
  plantingId: string;
  input: PlantingPhotoInput;
}>;


export type AddPlantingPhotoMutation = { addPlantingPhoto: { id: string } };

export type DeletePlantingPhotoMutationVariables = Exact<{
  id: string;
}>;


export type DeletePlantingPhotoMutation = { deletePlantingPhoto: boolean };

export type SaveBedLayoutMutationVariables = Exact<{
  bedId: string;
  plantings: Array<PlantingPositionsInput> | PlantingPositionsInput;
  baseLayoutUpdatedAt?: string | null | undefined;
}>;


export type SaveBedLayoutMutation = { saveBedLayout: { id: string, name: string, description: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry: unknown, layoutUpdatedAt: string | null, yard: { id: string } } };

export type SiteLayerFieldsFragment = { id: string, featureCollection: unknown, updatedAt: string, updatedBy: { id: string, displayName: string } | null };

export type SaveSiteLayerMutationVariables = Exact<{
  homeId: string;
  featureCollection: unknown;
  baseUpdatedAt?: string | null | undefined;
}>;


export type SaveSiteLayerMutation = { saveSiteLayer: { id: string, featureCollection: unknown, updatedAt: string, updatedBy: { id: string, displayName: string } | null } };

export type CreateYardMutationVariables = Exact<{
  homeId: string;
  input: CreateYardInput;
}>;


export type CreateYardMutation = { createYard: { id: string, name: string, location: YardLocation, description: string | null, sortOrder: number, beds: Array<{ id: string, name: string, description: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry: unknown, layoutUpdatedAt: string | null, plantings: Array<{ id: string, nickname: string | null, quantity: number, status: PlantingStatus, positions: unknown, species: { id: string, commonName: string, scientificName: string, form: PlantForm | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, matureSpreadCm: number | null, bloomMonthStart: number | null, bloomMonthEnd: number | null, moisture: MoistureExt } }>, yard: { id: string } }> } };

export type UpdateYardMutationVariables = Exact<{
  id: string;
  input: UpdateYardInput;
}>;


export type UpdateYardMutation = { updateYard: { id: string, name: string, location: YardLocation, description: string | null, sortOrder: number, beds: Array<{ id: string, name: string, description: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry: unknown, layoutUpdatedAt: string | null, plantings: Array<{ id: string, nickname: string | null, quantity: number, status: PlantingStatus, positions: unknown, species: { id: string, commonName: string, scientificName: string, form: PlantForm | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, matureSpreadCm: number | null, bloomMonthStart: number | null, bloomMonthEnd: number | null, moisture: MoistureExt } }>, yard: { id: string } }> } };

export type DeleteYardMutationVariables = Exact<{
  id: string;
}>;


export type DeleteYardMutation = { deleteYard: boolean };

export type CatalogSpeciesSummaryFragment = { id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null, matureHeightCm: number | null, matureSpreadCm: number | null, form: PlantForm | null, nativeStatus: NativeStatus | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, tags: Array<string> };

export type CatalogSpeciesFieldsFragment = { description: string | null, nativeRange: string | null, plantingCount: number, updatedAt: string, id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null, matureHeightCm: number | null, matureSpreadCm: number | null, form: PlantForm | null, nativeStatus: NativeStatus | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, tags: Array<string>, externalLinks: Array<{ label: string, url: string }> };

export type CatalogQueryVariables = Exact<{
  filter?: CatalogFilter | null | undefined;
  first?: number | null | undefined;
  after?: string | null | undefined;
}>;


export type CatalogQuery = { catalog: { totalCount: number, pageInfo: { hasNextPage: boolean, endCursor: string | null }, edges: Array<{ cursor: string, node: { id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null, matureHeightCm: number | null, matureSpreadCm: number | null, form: PlantForm | null, nativeStatus: NativeStatus | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, tags: Array<string> } }> } };

export type CatalogTagsQueryVariables = Exact<{ [key: string]: never; }>;


export type CatalogTagsQuery = { catalogTags: Array<string> };

export type CatalogSpeciesQueryVariables = Exact<{
  id: string;
}>;


export type CatalogSpeciesQuery = { catalogSpecies: { description: string | null, nativeRange: string | null, plantingCount: number, updatedAt: string, id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null, matureHeightCm: number | null, matureSpreadCm: number | null, form: PlantForm | null, nativeStatus: NativeStatus | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, tags: Array<string>, externalLinks: Array<{ label: string, url: string }> } | null };

export type CreateCatalogSpeciesMutationVariables = Exact<{
  input: CreateCatalogSpeciesInput;
}>;


export type CreateCatalogSpeciesMutation = { createCatalogSpecies: { description: string | null, nativeRange: string | null, plantingCount: number, updatedAt: string, id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null, matureHeightCm: number | null, matureSpreadCm: number | null, form: PlantForm | null, nativeStatus: NativeStatus | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, tags: Array<string>, externalLinks: Array<{ label: string, url: string }> } };

export type UpdateCatalogSpeciesMutationVariables = Exact<{
  id: string;
  input: UpdateCatalogSpeciesInput;
}>;


export type UpdateCatalogSpeciesMutation = { updateCatalogSpecies: { description: string | null, nativeRange: string | null, plantingCount: number, updatedAt: string, id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null, matureHeightCm: number | null, matureSpreadCm: number | null, form: PlantForm | null, nativeStatus: NativeStatus | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, tags: Array<string>, externalLinks: Array<{ label: string, url: string }> } };

export type DeleteCatalogSpeciesMutationVariables = Exact<{
  id: string;
}>;


export type DeleteCatalogSpeciesMutation = { deleteCatalogSpecies: boolean };

export type HomeSummaryFragment = { id: string, name: string, address: string, notes: string | null, myRole: MemberRole | null };

export type YardFieldsFragment = { id: string, name: string, location: YardLocation, description: string | null, sortOrder: number, beds: Array<{ id: string, name: string, description: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry: unknown, layoutUpdatedAt: string | null, plantings: Array<{ id: string, nickname: string | null, quantity: number, status: PlantingStatus, positions: unknown, species: { id: string, commonName: string, scientificName: string, form: PlantForm | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, matureSpreadCm: number | null, bloomMonthStart: number | null, bloomMonthEnd: number | null, moisture: MoistureExt } }>, yard: { id: string } }> };

export type HomesQueryVariables = Exact<{ [key: string]: never; }>;


export type HomesQuery = { homes: Array<{ parcelGeoJson: unknown, id: string, name: string, address: string, notes: string | null, myRole: MemberRole | null, yards: Array<{ id: string, name: string }> }> };

export type HomeQueryVariables = Exact<{
  id: string;
}>;


export type HomeQuery = { home: { parcelGeoJson: unknown, id: string, name: string, address: string, notes: string | null, myRole: MemberRole | null, irrigationLayer: { id: string, featureCollection: unknown, updatedAt: string, updatedBy: { id: string, displayName: string } | null } | null, siteLayer: { id: string, featureCollection: unknown, updatedAt: string, updatedBy: { id: string, displayName: string } | null } | null, planNotes: Array<{ id: string, text: string, anchor: Array<number>, label: Array<number> }>, yards: Array<{ id: string, name: string, location: YardLocation, description: string | null, sortOrder: number, beds: Array<{ id: string, name: string, description: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry: unknown, layoutUpdatedAt: string | null, plantings: Array<{ id: string, nickname: string | null, quantity: number, status: PlantingStatus, positions: unknown, species: { id: string, commonName: string, scientificName: string, form: PlantForm | null, bloomColor: BloomColor | null, symbolPattern: SymbolPattern | null, symbolColor: string | null, matureSpreadCm: number | null, bloomMonthStart: number | null, bloomMonthEnd: number | null, moisture: MoistureExt } }>, yard: { id: string } }> }> } | null };

export type CreateHomeMutationVariables = Exact<{
  input: CreateHomeInput;
}>;


export type CreateHomeMutation = { createHome: { id: string, name: string, address: string, notes: string | null, myRole: MemberRole | null } };

export type UpdateHomeMutationVariables = Exact<{
  id: string;
  input: UpdateHomeInput;
}>;


export type UpdateHomeMutation = { updateHome: { id: string, name: string, address: string, notes: string | null, myRole: MemberRole | null } };

export type DeleteHomeMutationVariables = Exact<{
  id: string;
}>;


export type DeleteHomeMutation = { deleteHome: boolean };

export type ImportParcelMutationVariables = Exact<{
  homeId: string;
  geoJson: string;
}>;


export type ImportParcelMutation = { importParcel: { id: string, parcelGeoJson: unknown, updatedAt: string } };

export type ReportHomesQueryVariables = Exact<{ [key: string]: never; }>;


export type ReportHomesQuery = { homes: Array<{ id: string, name: string }> };

export type ReportPlantingPlaceFragment = { id: string, quantity: number, bed: { id: string, name: string, yard: { id: string, name: string, home: { id: string, name: string } } } };

export type PurchaseHistoryQueryVariables = Exact<{
  filter?: PurchaseHistoryFilter | null | undefined;
}>;


export type PurchaseHistoryQuery = { purchaseHistory: Array<{ datePurchased: string | null, source: string | null, pricePaidCents: number | null, status: PlantingStatus, nickname: string | null, id: string, quantity: number, species: { id: string, commonName: string, scientificName: string }, bed: { id: string, name: string, yard: { id: string, name: string, home: { id: string, name: string } } } }> };

export type BedSummaryQueryVariables = Exact<{
  homeId: string;
}>;


export type BedSummaryQuery = { bedSummary: Array<{ plantedCount: number, plannedCount: number, removedCount: number, plantCount: number, speciesCount: number, totalSpentCents: number, bed: { id: string, name: string, sunlight: Sunlight, moisture: Moisture, yard: { id: string, name: string } } }> };

export type CrossHomeCandidatesQueryVariables = Exact<{
  sourceHomeId: string;
  targetHomeId: string;
}>;


export type CrossHomeCandidatesQuery = { crossHomeCandidates: Array<{ species: { id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart: number | null, bloomMonthEnd: number | null }, sourcePlantings: Array<{ id: string, quantity: number, bed: { id: string, name: string, yard: { id: string, name: string, home: { id: string, name: string } } } }>, fittingBeds: Array<{ id: string, name: string, sunlight: Sunlight, moisture: Moisture, yard: { id: string, name: string } }> }> };

export type MaintenanceCalendarQueryVariables = Exact<{
  homeId?: string | null | undefined;
}>;


export type MaintenanceCalendarQuery = { maintenanceCalendar: Array<{ month: number, task: MaintenanceTask, detail: string, species: { id: string, commonName: string, scientificName: string }, plantings: Array<{ status: PlantingStatus, maintenanceNotes: string | null, id: string, quantity: number, bed: { id: string, name: string, yard: { id: string, name: string, home: { id: string, name: string } } } }> }> };

export const IrrigationLayerFieldsFragmentDoc = gql`
    fragment IrrigationLayerFields on IrrigationLayer {
  id
  featureCollection
  updatedAt
  updatedBy {
    id
    displayName
  }
}
    `;
export const PlanNoteFieldsFragmentDoc = gql`
    fragment PlanNoteFields on PlanNote {
  id
  text
  anchor
  label
}
    `;
export const CatalogSpeciesSummaryFragmentDoc = gql`
    fragment CatalogSpeciesSummary on CatalogSpecies {
  id
  commonName
  scientificName
  sunlight
  moisture
  bloomMonthStart
  bloomMonthEnd
  matureHeightCm
  matureSpreadCm
  form
  nativeStatus
  bloomColor
  symbolPattern
  symbolColor
  tags
}
    `;
export const PlantingSummaryFragmentDoc = gql`
    fragment PlantingSummary on Planting {
  id
  nickname
  quantity
  status
  datePlanted
  positions
  species {
    ...CatalogSpeciesSummary
  }
  photos {
    id
    url
  }
}
    `;
export const PlantingFieldsFragmentDoc = gql`
    fragment PlantingFields on Planting {
  ...PlantingSummary
  datePurchased
  source
  pricePaidCents
  maintenanceNotes
  externalLinks {
    label
    url
  }
  bed {
    id
    name
    sunlight
    moisture
  }
  photos {
    id
    url
    caption
    takenAt
    createdAt
  }
  comments {
    id
    body
    createdAt
    author {
      id
      displayName
    }
  }
}
    `;
export const SiteLayerFieldsFragmentDoc = gql`
    fragment SiteLayerFields on SiteLayer {
  id
  featureCollection
  updatedAt
  updatedBy {
    id
    displayName
  }
}
    `;
export const CatalogSpeciesFieldsFragmentDoc = gql`
    fragment CatalogSpeciesFields on CatalogSpecies {
  ...CatalogSpeciesSummary
  description
  nativeRange
  externalLinks {
    label
    url
  }
  plantingCount
  updatedAt
}
    `;
export const HomeSummaryFragmentDoc = gql`
    fragment HomeSummary on Home {
  id
  name
  address
  notes
  myRole
}
    `;
export const BedFieldsFragmentDoc = gql`
    fragment BedFields on Bed {
  id
  name
  description
  sunlight
  moisture
  sortOrder
  geometry
  layoutUpdatedAt
  yard {
    id
  }
}
    `;
export const PlacedPlantingFragmentDoc = gql`
    """Enough to draw a planting's plants on the map and arrange them."""
fragment PlacedPlanting on Planting {
  id
  nickname
  quantity
  status
  positions
  species {
    id
    commonName
    scientificName
    form
    bloomColor
    symbolPattern
    symbolColor
    matureSpreadCm
    bloomMonthStart
    bloomMonthEnd
    moisture
  }
}
    `;
export const YardFieldsFragmentDoc = gql`
    fragment YardFields on Yard {
  id
  name
  location
  description
  sortOrder
  beds {
    ...BedFields
    plantings {
      ...PlacedPlanting
    }
  }
}
    `;
export const ReportPlantingPlaceFragmentDoc = gql`
    fragment ReportPlantingPlace on Planting {
  id
  quantity
  bed {
    id
    name
    yard {
      id
      name
      home {
        id
        name
      }
    }
  }
}
    `;
export const BedDetailDocument = gql`
    query BedDetail($id: ID!) {
  bed(id: $id) {
    ...BedFields
    yard {
      id
      name
    }
    comments {
      id
      body
      createdAt
      author {
        id
        displayName
      }
    }
    plantings {
      ...PlantingSummary
    }
  }
}
    ${BedFieldsFragmentDoc}
${PlantingSummaryFragmentDoc}
${CatalogSpeciesSummaryFragmentDoc}`;

/**
 * __useBedDetailQuery__
 *
 * To run a query within a React component, call `useBedDetailQuery` and pass it any options that fit your needs.
 * When your component renders, `useBedDetailQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useBedDetailQuery({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useBedDetailQuery(baseOptions: Apollo.QueryHookOptions<BedDetailQuery, BedDetailQueryVariables> & ({ variables: BedDetailQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<BedDetailQuery, BedDetailQueryVariables>(BedDetailDocument, options);
      }
export function useBedDetailLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<BedDetailQuery, BedDetailQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<BedDetailQuery, BedDetailQueryVariables>(BedDetailDocument, options);
        }
// @ts-ignore
export function useBedDetailSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<BedDetailQuery, BedDetailQueryVariables>): Apollo.UseSuspenseQueryResult<BedDetailQuery, BedDetailQueryVariables>;
export function useBedDetailSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<BedDetailQuery, BedDetailQueryVariables>): Apollo.UseSuspenseQueryResult<BedDetailQuery | undefined, BedDetailQueryVariables>;
export function useBedDetailSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<BedDetailQuery, BedDetailQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<BedDetailQuery, BedDetailQueryVariables>(BedDetailDocument, options);
        }
export type BedDetailQueryHookResult = ReturnType<typeof useBedDetailQuery>;
export type BedDetailLazyQueryHookResult = ReturnType<typeof useBedDetailLazyQuery>;
export type BedDetailSuspenseQueryHookResult = ReturnType<typeof useBedDetailSuspenseQuery>;
export type BedDetailQueryResult = Apollo.QueryResult<BedDetailQuery, BedDetailQueryVariables>;
export const CreateBedDocument = gql`
    mutation CreateBed($yardId: ID!, $input: CreateBedInput!) {
  createBed(yardId: $yardId, input: $input) {
    ...BedFields
  }
}
    ${BedFieldsFragmentDoc}`;
export type CreateBedMutationFn = Apollo.MutationFunction<CreateBedMutation, CreateBedMutationVariables>;

/**
 * __useCreateBedMutation__
 *
 * To run a mutation, you first call `useCreateBedMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateBedMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createBedMutation, { data, loading, error }] = useCreateBedMutation({
 *   variables: {
 *      yardId: // value for 'yardId'
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateBedMutation(baseOptions?: Apollo.MutationHookOptions<CreateBedMutation, CreateBedMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateBedMutation, CreateBedMutationVariables>(CreateBedDocument, options);
      }
export type CreateBedMutationHookResult = ReturnType<typeof useCreateBedMutation>;
export type CreateBedMutationResult = Apollo.MutationResult<CreateBedMutation>;
export type CreateBedMutationOptions = Apollo.BaseMutationOptions<CreateBedMutation, CreateBedMutationVariables>;
export const UpdateBedDocument = gql`
    mutation UpdateBed($id: ID!, $input: UpdateBedInput!) {
  updateBed(id: $id, input: $input) {
    ...BedFields
  }
}
    ${BedFieldsFragmentDoc}`;
export type UpdateBedMutationFn = Apollo.MutationFunction<UpdateBedMutation, UpdateBedMutationVariables>;

/**
 * __useUpdateBedMutation__
 *
 * To run a mutation, you first call `useUpdateBedMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateBedMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateBedMutation, { data, loading, error }] = useUpdateBedMutation({
 *   variables: {
 *      id: // value for 'id'
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdateBedMutation(baseOptions?: Apollo.MutationHookOptions<UpdateBedMutation, UpdateBedMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdateBedMutation, UpdateBedMutationVariables>(UpdateBedDocument, options);
      }
export type UpdateBedMutationHookResult = ReturnType<typeof useUpdateBedMutation>;
export type UpdateBedMutationResult = Apollo.MutationResult<UpdateBedMutation>;
export type UpdateBedMutationOptions = Apollo.BaseMutationOptions<UpdateBedMutation, UpdateBedMutationVariables>;
export const DeleteBedDocument = gql`
    mutation DeleteBed($id: ID!) {
  deleteBed(id: $id)
}
    `;
export type DeleteBedMutationFn = Apollo.MutationFunction<DeleteBedMutation, DeleteBedMutationVariables>;

/**
 * __useDeleteBedMutation__
 *
 * To run a mutation, you first call `useDeleteBedMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteBedMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteBedMutation, { data, loading, error }] = useDeleteBedMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeleteBedMutation(baseOptions?: Apollo.MutationHookOptions<DeleteBedMutation, DeleteBedMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteBedMutation, DeleteBedMutationVariables>(DeleteBedDocument, options);
      }
export type DeleteBedMutationHookResult = ReturnType<typeof useDeleteBedMutation>;
export type DeleteBedMutationResult = Apollo.MutationResult<DeleteBedMutation>;
export type DeleteBedMutationOptions = Apollo.BaseMutationOptions<DeleteBedMutation, DeleteBedMutationVariables>;
export const AddBedCommentDocument = gql`
    mutation AddBedComment($bedId: ID!, $body: String!) {
  addBedComment(bedId: $bedId, body: $body) {
    id
  }
}
    `;
export type AddBedCommentMutationFn = Apollo.MutationFunction<AddBedCommentMutation, AddBedCommentMutationVariables>;

/**
 * __useAddBedCommentMutation__
 *
 * To run a mutation, you first call `useAddBedCommentMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddBedCommentMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addBedCommentMutation, { data, loading, error }] = useAddBedCommentMutation({
 *   variables: {
 *      bedId: // value for 'bedId'
 *      body: // value for 'body'
 *   },
 * });
 */
export function useAddBedCommentMutation(baseOptions?: Apollo.MutationHookOptions<AddBedCommentMutation, AddBedCommentMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<AddBedCommentMutation, AddBedCommentMutationVariables>(AddBedCommentDocument, options);
      }
export type AddBedCommentMutationHookResult = ReturnType<typeof useAddBedCommentMutation>;
export type AddBedCommentMutationResult = Apollo.MutationResult<AddBedCommentMutation>;
export type AddBedCommentMutationOptions = Apollo.BaseMutationOptions<AddBedCommentMutation, AddBedCommentMutationVariables>;
export const SaveIrrigationLayerDocument = gql`
    mutation SaveIrrigationLayer($homeId: ID!, $featureCollection: JSON!, $baseUpdatedAt: DateTime) {
  saveIrrigationLayer(
    homeId: $homeId
    featureCollection: $featureCollection
    baseUpdatedAt: $baseUpdatedAt
  ) {
    ...IrrigationLayerFields
  }
}
    ${IrrigationLayerFieldsFragmentDoc}`;
export type SaveIrrigationLayerMutationFn = Apollo.MutationFunction<SaveIrrigationLayerMutation, SaveIrrigationLayerMutationVariables>;

/**
 * __useSaveIrrigationLayerMutation__
 *
 * To run a mutation, you first call `useSaveIrrigationLayerMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSaveIrrigationLayerMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [saveIrrigationLayerMutation, { data, loading, error }] = useSaveIrrigationLayerMutation({
 *   variables: {
 *      homeId: // value for 'homeId'
 *      featureCollection: // value for 'featureCollection'
 *      baseUpdatedAt: // value for 'baseUpdatedAt'
 *   },
 * });
 */
export function useSaveIrrigationLayerMutation(baseOptions?: Apollo.MutationHookOptions<SaveIrrigationLayerMutation, SaveIrrigationLayerMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SaveIrrigationLayerMutation, SaveIrrigationLayerMutationVariables>(SaveIrrigationLayerDocument, options);
      }
export type SaveIrrigationLayerMutationHookResult = ReturnType<typeof useSaveIrrigationLayerMutation>;
export type SaveIrrigationLayerMutationResult = Apollo.MutationResult<SaveIrrigationLayerMutation>;
export type SaveIrrigationLayerMutationOptions = Apollo.BaseMutationOptions<SaveIrrigationLayerMutation, SaveIrrigationLayerMutationVariables>;
export const CreatePlanNoteDocument = gql`
    mutation CreatePlanNote($homeId: ID!, $input: PlanNoteInput!) {
  createPlanNote(homeId: $homeId, input: $input) {
    ...PlanNoteFields
  }
}
    ${PlanNoteFieldsFragmentDoc}`;
export type CreatePlanNoteMutationFn = Apollo.MutationFunction<CreatePlanNoteMutation, CreatePlanNoteMutationVariables>;

/**
 * __useCreatePlanNoteMutation__
 *
 * To run a mutation, you first call `useCreatePlanNoteMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreatePlanNoteMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createPlanNoteMutation, { data, loading, error }] = useCreatePlanNoteMutation({
 *   variables: {
 *      homeId: // value for 'homeId'
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreatePlanNoteMutation(baseOptions?: Apollo.MutationHookOptions<CreatePlanNoteMutation, CreatePlanNoteMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreatePlanNoteMutation, CreatePlanNoteMutationVariables>(CreatePlanNoteDocument, options);
      }
export type CreatePlanNoteMutationHookResult = ReturnType<typeof useCreatePlanNoteMutation>;
export type CreatePlanNoteMutationResult = Apollo.MutationResult<CreatePlanNoteMutation>;
export type CreatePlanNoteMutationOptions = Apollo.BaseMutationOptions<CreatePlanNoteMutation, CreatePlanNoteMutationVariables>;
export const UpdatePlanNoteDocument = gql`
    mutation UpdatePlanNote($id: ID!, $input: PlanNoteInput!) {
  updatePlanNote(id: $id, input: $input) {
    ...PlanNoteFields
  }
}
    ${PlanNoteFieldsFragmentDoc}`;
export type UpdatePlanNoteMutationFn = Apollo.MutationFunction<UpdatePlanNoteMutation, UpdatePlanNoteMutationVariables>;

/**
 * __useUpdatePlanNoteMutation__
 *
 * To run a mutation, you first call `useUpdatePlanNoteMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdatePlanNoteMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updatePlanNoteMutation, { data, loading, error }] = useUpdatePlanNoteMutation({
 *   variables: {
 *      id: // value for 'id'
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdatePlanNoteMutation(baseOptions?: Apollo.MutationHookOptions<UpdatePlanNoteMutation, UpdatePlanNoteMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdatePlanNoteMutation, UpdatePlanNoteMutationVariables>(UpdatePlanNoteDocument, options);
      }
export type UpdatePlanNoteMutationHookResult = ReturnType<typeof useUpdatePlanNoteMutation>;
export type UpdatePlanNoteMutationResult = Apollo.MutationResult<UpdatePlanNoteMutation>;
export type UpdatePlanNoteMutationOptions = Apollo.BaseMutationOptions<UpdatePlanNoteMutation, UpdatePlanNoteMutationVariables>;
export const DeletePlanNoteDocument = gql`
    mutation DeletePlanNote($id: ID!) {
  deletePlanNote(id: $id)
}
    `;
export type DeletePlanNoteMutationFn = Apollo.MutationFunction<DeletePlanNoteMutation, DeletePlanNoteMutationVariables>;

/**
 * __useDeletePlanNoteMutation__
 *
 * To run a mutation, you first call `useDeletePlanNoteMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeletePlanNoteMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deletePlanNoteMutation, { data, loading, error }] = useDeletePlanNoteMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeletePlanNoteMutation(baseOptions?: Apollo.MutationHookOptions<DeletePlanNoteMutation, DeletePlanNoteMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeletePlanNoteMutation, DeletePlanNoteMutationVariables>(DeletePlanNoteDocument, options);
      }
export type DeletePlanNoteMutationHookResult = ReturnType<typeof useDeletePlanNoteMutation>;
export type DeletePlanNoteMutationResult = Apollo.MutationResult<DeletePlanNoteMutation>;
export type DeletePlanNoteMutationOptions = Apollo.BaseMutationOptions<DeletePlanNoteMutation, DeletePlanNoteMutationVariables>;
export const PlantingDetailDocument = gql`
    query PlantingDetail($id: ID!) {
  planting(id: $id) {
    ...PlantingFields
  }
}
    ${PlantingFieldsFragmentDoc}
${PlantingSummaryFragmentDoc}
${CatalogSpeciesSummaryFragmentDoc}`;

/**
 * __usePlantingDetailQuery__
 *
 * To run a query within a React component, call `usePlantingDetailQuery` and pass it any options that fit your needs.
 * When your component renders, `usePlantingDetailQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePlantingDetailQuery({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function usePlantingDetailQuery(baseOptions: Apollo.QueryHookOptions<PlantingDetailQuery, PlantingDetailQueryVariables> & ({ variables: PlantingDetailQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<PlantingDetailQuery, PlantingDetailQueryVariables>(PlantingDetailDocument, options);
      }
export function usePlantingDetailLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<PlantingDetailQuery, PlantingDetailQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<PlantingDetailQuery, PlantingDetailQueryVariables>(PlantingDetailDocument, options);
        }
// @ts-ignore
export function usePlantingDetailSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<PlantingDetailQuery, PlantingDetailQueryVariables>): Apollo.UseSuspenseQueryResult<PlantingDetailQuery, PlantingDetailQueryVariables>;
export function usePlantingDetailSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<PlantingDetailQuery, PlantingDetailQueryVariables>): Apollo.UseSuspenseQueryResult<PlantingDetailQuery | undefined, PlantingDetailQueryVariables>;
export function usePlantingDetailSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<PlantingDetailQuery, PlantingDetailQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<PlantingDetailQuery, PlantingDetailQueryVariables>(PlantingDetailDocument, options);
        }
export type PlantingDetailQueryHookResult = ReturnType<typeof usePlantingDetailQuery>;
export type PlantingDetailLazyQueryHookResult = ReturnType<typeof usePlantingDetailLazyQuery>;
export type PlantingDetailSuspenseQueryHookResult = ReturnType<typeof usePlantingDetailSuspenseQuery>;
export type PlantingDetailQueryResult = Apollo.QueryResult<PlantingDetailQuery, PlantingDetailQueryVariables>;
export const SpeciesPickerDocument = gql`
    query SpeciesPicker($search: String!) {
  catalog(filter: {search: $search}, first: 8) {
    edges {
      node {
        ...CatalogSpeciesSummary
      }
    }
  }
}
    ${CatalogSpeciesSummaryFragmentDoc}`;

/**
 * __useSpeciesPickerQuery__
 *
 * To run a query within a React component, call `useSpeciesPickerQuery` and pass it any options that fit your needs.
 * When your component renders, `useSpeciesPickerQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSpeciesPickerQuery({
 *   variables: {
 *      search: // value for 'search'
 *   },
 * });
 */
export function useSpeciesPickerQuery(baseOptions: Apollo.QueryHookOptions<SpeciesPickerQuery, SpeciesPickerQueryVariables> & ({ variables: SpeciesPickerQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<SpeciesPickerQuery, SpeciesPickerQueryVariables>(SpeciesPickerDocument, options);
      }
export function useSpeciesPickerLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<SpeciesPickerQuery, SpeciesPickerQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<SpeciesPickerQuery, SpeciesPickerQueryVariables>(SpeciesPickerDocument, options);
        }
// @ts-ignore
export function useSpeciesPickerSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<SpeciesPickerQuery, SpeciesPickerQueryVariables>): Apollo.UseSuspenseQueryResult<SpeciesPickerQuery, SpeciesPickerQueryVariables>;
export function useSpeciesPickerSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<SpeciesPickerQuery, SpeciesPickerQueryVariables>): Apollo.UseSuspenseQueryResult<SpeciesPickerQuery | undefined, SpeciesPickerQueryVariables>;
export function useSpeciesPickerSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<SpeciesPickerQuery, SpeciesPickerQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<SpeciesPickerQuery, SpeciesPickerQueryVariables>(SpeciesPickerDocument, options);
        }
export type SpeciesPickerQueryHookResult = ReturnType<typeof useSpeciesPickerQuery>;
export type SpeciesPickerLazyQueryHookResult = ReturnType<typeof useSpeciesPickerLazyQuery>;
export type SpeciesPickerSuspenseQueryHookResult = ReturnType<typeof useSpeciesPickerSuspenseQuery>;
export type SpeciesPickerQueryResult = Apollo.QueryResult<SpeciesPickerQuery, SpeciesPickerQueryVariables>;
export const CreatePlantingDocument = gql`
    mutation CreatePlanting($bedId: ID!, $input: CreatePlantingInput!) {
  createPlanting(bedId: $bedId, input: $input) {
    ...PlantingFields
  }
}
    ${PlantingFieldsFragmentDoc}
${PlantingSummaryFragmentDoc}
${CatalogSpeciesSummaryFragmentDoc}`;
export type CreatePlantingMutationFn = Apollo.MutationFunction<CreatePlantingMutation, CreatePlantingMutationVariables>;

/**
 * __useCreatePlantingMutation__
 *
 * To run a mutation, you first call `useCreatePlantingMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreatePlantingMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createPlantingMutation, { data, loading, error }] = useCreatePlantingMutation({
 *   variables: {
 *      bedId: // value for 'bedId'
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreatePlantingMutation(baseOptions?: Apollo.MutationHookOptions<CreatePlantingMutation, CreatePlantingMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreatePlantingMutation, CreatePlantingMutationVariables>(CreatePlantingDocument, options);
      }
export type CreatePlantingMutationHookResult = ReturnType<typeof useCreatePlantingMutation>;
export type CreatePlantingMutationResult = Apollo.MutationResult<CreatePlantingMutation>;
export type CreatePlantingMutationOptions = Apollo.BaseMutationOptions<CreatePlantingMutation, CreatePlantingMutationVariables>;
export const UpdatePlantingDocument = gql`
    mutation UpdatePlanting($id: ID!, $input: UpdatePlantingInput!) {
  updatePlanting(id: $id, input: $input) {
    ...PlantingFields
  }
}
    ${PlantingFieldsFragmentDoc}
${PlantingSummaryFragmentDoc}
${CatalogSpeciesSummaryFragmentDoc}`;
export type UpdatePlantingMutationFn = Apollo.MutationFunction<UpdatePlantingMutation, UpdatePlantingMutationVariables>;

/**
 * __useUpdatePlantingMutation__
 *
 * To run a mutation, you first call `useUpdatePlantingMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdatePlantingMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updatePlantingMutation, { data, loading, error }] = useUpdatePlantingMutation({
 *   variables: {
 *      id: // value for 'id'
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdatePlantingMutation(baseOptions?: Apollo.MutationHookOptions<UpdatePlantingMutation, UpdatePlantingMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdatePlantingMutation, UpdatePlantingMutationVariables>(UpdatePlantingDocument, options);
      }
export type UpdatePlantingMutationHookResult = ReturnType<typeof useUpdatePlantingMutation>;
export type UpdatePlantingMutationResult = Apollo.MutationResult<UpdatePlantingMutation>;
export type UpdatePlantingMutationOptions = Apollo.BaseMutationOptions<UpdatePlantingMutation, UpdatePlantingMutationVariables>;
export const DeletePlantingDocument = gql`
    mutation DeletePlanting($id: ID!) {
  deletePlanting(id: $id)
}
    `;
export type DeletePlantingMutationFn = Apollo.MutationFunction<DeletePlantingMutation, DeletePlantingMutationVariables>;

/**
 * __useDeletePlantingMutation__
 *
 * To run a mutation, you first call `useDeletePlantingMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeletePlantingMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deletePlantingMutation, { data, loading, error }] = useDeletePlantingMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeletePlantingMutation(baseOptions?: Apollo.MutationHookOptions<DeletePlantingMutation, DeletePlantingMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeletePlantingMutation, DeletePlantingMutationVariables>(DeletePlantingDocument, options);
      }
export type DeletePlantingMutationHookResult = ReturnType<typeof useDeletePlantingMutation>;
export type DeletePlantingMutationResult = Apollo.MutationResult<DeletePlantingMutation>;
export type DeletePlantingMutationOptions = Apollo.BaseMutationOptions<DeletePlantingMutation, DeletePlantingMutationVariables>;
export const AddPlantingCommentDocument = gql`
    mutation AddPlantingComment($plantingId: ID!, $body: String!) {
  addPlantingComment(plantingId: $plantingId, body: $body) {
    id
  }
}
    `;
export type AddPlantingCommentMutationFn = Apollo.MutationFunction<AddPlantingCommentMutation, AddPlantingCommentMutationVariables>;

/**
 * __useAddPlantingCommentMutation__
 *
 * To run a mutation, you first call `useAddPlantingCommentMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddPlantingCommentMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addPlantingCommentMutation, { data, loading, error }] = useAddPlantingCommentMutation({
 *   variables: {
 *      plantingId: // value for 'plantingId'
 *      body: // value for 'body'
 *   },
 * });
 */
export function useAddPlantingCommentMutation(baseOptions?: Apollo.MutationHookOptions<AddPlantingCommentMutation, AddPlantingCommentMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<AddPlantingCommentMutation, AddPlantingCommentMutationVariables>(AddPlantingCommentDocument, options);
      }
export type AddPlantingCommentMutationHookResult = ReturnType<typeof useAddPlantingCommentMutation>;
export type AddPlantingCommentMutationResult = Apollo.MutationResult<AddPlantingCommentMutation>;
export type AddPlantingCommentMutationOptions = Apollo.BaseMutationOptions<AddPlantingCommentMutation, AddPlantingCommentMutationVariables>;
export const AddPlantingPhotoDocument = gql`
    mutation AddPlantingPhoto($plantingId: ID!, $input: PlantingPhotoInput!) {
  addPlantingPhoto(plantingId: $plantingId, input: $input) {
    id
  }
}
    `;
export type AddPlantingPhotoMutationFn = Apollo.MutationFunction<AddPlantingPhotoMutation, AddPlantingPhotoMutationVariables>;

/**
 * __useAddPlantingPhotoMutation__
 *
 * To run a mutation, you first call `useAddPlantingPhotoMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddPlantingPhotoMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addPlantingPhotoMutation, { data, loading, error }] = useAddPlantingPhotoMutation({
 *   variables: {
 *      plantingId: // value for 'plantingId'
 *      input: // value for 'input'
 *   },
 * });
 */
export function useAddPlantingPhotoMutation(baseOptions?: Apollo.MutationHookOptions<AddPlantingPhotoMutation, AddPlantingPhotoMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<AddPlantingPhotoMutation, AddPlantingPhotoMutationVariables>(AddPlantingPhotoDocument, options);
      }
export type AddPlantingPhotoMutationHookResult = ReturnType<typeof useAddPlantingPhotoMutation>;
export type AddPlantingPhotoMutationResult = Apollo.MutationResult<AddPlantingPhotoMutation>;
export type AddPlantingPhotoMutationOptions = Apollo.BaseMutationOptions<AddPlantingPhotoMutation, AddPlantingPhotoMutationVariables>;
export const DeletePlantingPhotoDocument = gql`
    mutation DeletePlantingPhoto($id: ID!) {
  deletePlantingPhoto(id: $id)
}
    `;
export type DeletePlantingPhotoMutationFn = Apollo.MutationFunction<DeletePlantingPhotoMutation, DeletePlantingPhotoMutationVariables>;

/**
 * __useDeletePlantingPhotoMutation__
 *
 * To run a mutation, you first call `useDeletePlantingPhotoMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeletePlantingPhotoMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deletePlantingPhotoMutation, { data, loading, error }] = useDeletePlantingPhotoMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeletePlantingPhotoMutation(baseOptions?: Apollo.MutationHookOptions<DeletePlantingPhotoMutation, DeletePlantingPhotoMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeletePlantingPhotoMutation, DeletePlantingPhotoMutationVariables>(DeletePlantingPhotoDocument, options);
      }
export type DeletePlantingPhotoMutationHookResult = ReturnType<typeof useDeletePlantingPhotoMutation>;
export type DeletePlantingPhotoMutationResult = Apollo.MutationResult<DeletePlantingPhotoMutation>;
export type DeletePlantingPhotoMutationOptions = Apollo.BaseMutationOptions<DeletePlantingPhotoMutation, DeletePlantingPhotoMutationVariables>;
export const SaveBedLayoutDocument = gql`
    mutation SaveBedLayout($bedId: ID!, $plantings: [PlantingPositionsInput!]!, $baseLayoutUpdatedAt: DateTime) {
  saveBedLayout(
    bedId: $bedId
    plantings: $plantings
    baseLayoutUpdatedAt: $baseLayoutUpdatedAt
  ) {
    ...BedFields
  }
}
    ${BedFieldsFragmentDoc}`;
export type SaveBedLayoutMutationFn = Apollo.MutationFunction<SaveBedLayoutMutation, SaveBedLayoutMutationVariables>;

/**
 * __useSaveBedLayoutMutation__
 *
 * To run a mutation, you first call `useSaveBedLayoutMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSaveBedLayoutMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [saveBedLayoutMutation, { data, loading, error }] = useSaveBedLayoutMutation({
 *   variables: {
 *      bedId: // value for 'bedId'
 *      plantings: // value for 'plantings'
 *      baseLayoutUpdatedAt: // value for 'baseLayoutUpdatedAt'
 *   },
 * });
 */
export function useSaveBedLayoutMutation(baseOptions?: Apollo.MutationHookOptions<SaveBedLayoutMutation, SaveBedLayoutMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SaveBedLayoutMutation, SaveBedLayoutMutationVariables>(SaveBedLayoutDocument, options);
      }
export type SaveBedLayoutMutationHookResult = ReturnType<typeof useSaveBedLayoutMutation>;
export type SaveBedLayoutMutationResult = Apollo.MutationResult<SaveBedLayoutMutation>;
export type SaveBedLayoutMutationOptions = Apollo.BaseMutationOptions<SaveBedLayoutMutation, SaveBedLayoutMutationVariables>;
export const SaveSiteLayerDocument = gql`
    mutation SaveSiteLayer($homeId: ID!, $featureCollection: JSON!, $baseUpdatedAt: DateTime) {
  saveSiteLayer(
    homeId: $homeId
    featureCollection: $featureCollection
    baseUpdatedAt: $baseUpdatedAt
  ) {
    ...SiteLayerFields
  }
}
    ${SiteLayerFieldsFragmentDoc}`;
export type SaveSiteLayerMutationFn = Apollo.MutationFunction<SaveSiteLayerMutation, SaveSiteLayerMutationVariables>;

/**
 * __useSaveSiteLayerMutation__
 *
 * To run a mutation, you first call `useSaveSiteLayerMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSaveSiteLayerMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [saveSiteLayerMutation, { data, loading, error }] = useSaveSiteLayerMutation({
 *   variables: {
 *      homeId: // value for 'homeId'
 *      featureCollection: // value for 'featureCollection'
 *      baseUpdatedAt: // value for 'baseUpdatedAt'
 *   },
 * });
 */
export function useSaveSiteLayerMutation(baseOptions?: Apollo.MutationHookOptions<SaveSiteLayerMutation, SaveSiteLayerMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SaveSiteLayerMutation, SaveSiteLayerMutationVariables>(SaveSiteLayerDocument, options);
      }
export type SaveSiteLayerMutationHookResult = ReturnType<typeof useSaveSiteLayerMutation>;
export type SaveSiteLayerMutationResult = Apollo.MutationResult<SaveSiteLayerMutation>;
export type SaveSiteLayerMutationOptions = Apollo.BaseMutationOptions<SaveSiteLayerMutation, SaveSiteLayerMutationVariables>;
export const CreateYardDocument = gql`
    mutation CreateYard($homeId: ID!, $input: CreateYardInput!) {
  createYard(homeId: $homeId, input: $input) {
    ...YardFields
  }
}
    ${YardFieldsFragmentDoc}
${BedFieldsFragmentDoc}
${PlacedPlantingFragmentDoc}`;
export type CreateYardMutationFn = Apollo.MutationFunction<CreateYardMutation, CreateYardMutationVariables>;

/**
 * __useCreateYardMutation__
 *
 * To run a mutation, you first call `useCreateYardMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateYardMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createYardMutation, { data, loading, error }] = useCreateYardMutation({
 *   variables: {
 *      homeId: // value for 'homeId'
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateYardMutation(baseOptions?: Apollo.MutationHookOptions<CreateYardMutation, CreateYardMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateYardMutation, CreateYardMutationVariables>(CreateYardDocument, options);
      }
export type CreateYardMutationHookResult = ReturnType<typeof useCreateYardMutation>;
export type CreateYardMutationResult = Apollo.MutationResult<CreateYardMutation>;
export type CreateYardMutationOptions = Apollo.BaseMutationOptions<CreateYardMutation, CreateYardMutationVariables>;
export const UpdateYardDocument = gql`
    mutation UpdateYard($id: ID!, $input: UpdateYardInput!) {
  updateYard(id: $id, input: $input) {
    ...YardFields
  }
}
    ${YardFieldsFragmentDoc}
${BedFieldsFragmentDoc}
${PlacedPlantingFragmentDoc}`;
export type UpdateYardMutationFn = Apollo.MutationFunction<UpdateYardMutation, UpdateYardMutationVariables>;

/**
 * __useUpdateYardMutation__
 *
 * To run a mutation, you first call `useUpdateYardMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateYardMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateYardMutation, { data, loading, error }] = useUpdateYardMutation({
 *   variables: {
 *      id: // value for 'id'
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdateYardMutation(baseOptions?: Apollo.MutationHookOptions<UpdateYardMutation, UpdateYardMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdateYardMutation, UpdateYardMutationVariables>(UpdateYardDocument, options);
      }
export type UpdateYardMutationHookResult = ReturnType<typeof useUpdateYardMutation>;
export type UpdateYardMutationResult = Apollo.MutationResult<UpdateYardMutation>;
export type UpdateYardMutationOptions = Apollo.BaseMutationOptions<UpdateYardMutation, UpdateYardMutationVariables>;
export const DeleteYardDocument = gql`
    mutation DeleteYard($id: ID!) {
  deleteYard(id: $id)
}
    `;
export type DeleteYardMutationFn = Apollo.MutationFunction<DeleteYardMutation, DeleteYardMutationVariables>;

/**
 * __useDeleteYardMutation__
 *
 * To run a mutation, you first call `useDeleteYardMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteYardMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteYardMutation, { data, loading, error }] = useDeleteYardMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeleteYardMutation(baseOptions?: Apollo.MutationHookOptions<DeleteYardMutation, DeleteYardMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteYardMutation, DeleteYardMutationVariables>(DeleteYardDocument, options);
      }
export type DeleteYardMutationHookResult = ReturnType<typeof useDeleteYardMutation>;
export type DeleteYardMutationResult = Apollo.MutationResult<DeleteYardMutation>;
export type DeleteYardMutationOptions = Apollo.BaseMutationOptions<DeleteYardMutation, DeleteYardMutationVariables>;
export const CatalogDocument = gql`
    query Catalog($filter: CatalogFilter, $first: Int, $after: String) {
  catalog(filter: $filter, first: $first, after: $after) {
    totalCount
    pageInfo {
      hasNextPage
      endCursor
    }
    edges {
      cursor
      node {
        ...CatalogSpeciesSummary
      }
    }
  }
}
    ${CatalogSpeciesSummaryFragmentDoc}`;

/**
 * __useCatalogQuery__
 *
 * To run a query within a React component, call `useCatalogQuery` and pass it any options that fit your needs.
 * When your component renders, `useCatalogQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCatalogQuery({
 *   variables: {
 *      filter: // value for 'filter'
 *      first: // value for 'first'
 *      after: // value for 'after'
 *   },
 * });
 */
export function useCatalogQuery(baseOptions?: Apollo.QueryHookOptions<CatalogQuery, CatalogQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<CatalogQuery, CatalogQueryVariables>(CatalogDocument, options);
      }
export function useCatalogLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<CatalogQuery, CatalogQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<CatalogQuery, CatalogQueryVariables>(CatalogDocument, options);
        }
// @ts-ignore
export function useCatalogSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<CatalogQuery, CatalogQueryVariables>): Apollo.UseSuspenseQueryResult<CatalogQuery, CatalogQueryVariables>;
export function useCatalogSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<CatalogQuery, CatalogQueryVariables>): Apollo.UseSuspenseQueryResult<CatalogQuery | undefined, CatalogQueryVariables>;
export function useCatalogSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<CatalogQuery, CatalogQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<CatalogQuery, CatalogQueryVariables>(CatalogDocument, options);
        }
export type CatalogQueryHookResult = ReturnType<typeof useCatalogQuery>;
export type CatalogLazyQueryHookResult = ReturnType<typeof useCatalogLazyQuery>;
export type CatalogSuspenseQueryHookResult = ReturnType<typeof useCatalogSuspenseQuery>;
export type CatalogQueryResult = Apollo.QueryResult<CatalogQuery, CatalogQueryVariables>;
export const CatalogTagsDocument = gql`
    query CatalogTags {
  catalogTags
}
    `;

/**
 * __useCatalogTagsQuery__
 *
 * To run a query within a React component, call `useCatalogTagsQuery` and pass it any options that fit your needs.
 * When your component renders, `useCatalogTagsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCatalogTagsQuery({
 *   variables: {
 *   },
 * });
 */
export function useCatalogTagsQuery(baseOptions?: Apollo.QueryHookOptions<CatalogTagsQuery, CatalogTagsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<CatalogTagsQuery, CatalogTagsQueryVariables>(CatalogTagsDocument, options);
      }
export function useCatalogTagsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<CatalogTagsQuery, CatalogTagsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<CatalogTagsQuery, CatalogTagsQueryVariables>(CatalogTagsDocument, options);
        }
// @ts-ignore
export function useCatalogTagsSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<CatalogTagsQuery, CatalogTagsQueryVariables>): Apollo.UseSuspenseQueryResult<CatalogTagsQuery, CatalogTagsQueryVariables>;
export function useCatalogTagsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<CatalogTagsQuery, CatalogTagsQueryVariables>): Apollo.UseSuspenseQueryResult<CatalogTagsQuery | undefined, CatalogTagsQueryVariables>;
export function useCatalogTagsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<CatalogTagsQuery, CatalogTagsQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<CatalogTagsQuery, CatalogTagsQueryVariables>(CatalogTagsDocument, options);
        }
export type CatalogTagsQueryHookResult = ReturnType<typeof useCatalogTagsQuery>;
export type CatalogTagsLazyQueryHookResult = ReturnType<typeof useCatalogTagsLazyQuery>;
export type CatalogTagsSuspenseQueryHookResult = ReturnType<typeof useCatalogTagsSuspenseQuery>;
export type CatalogTagsQueryResult = Apollo.QueryResult<CatalogTagsQuery, CatalogTagsQueryVariables>;
export const CatalogSpeciesDocument = gql`
    query CatalogSpecies($id: ID!) {
  catalogSpecies(id: $id) {
    ...CatalogSpeciesFields
  }
}
    ${CatalogSpeciesFieldsFragmentDoc}
${CatalogSpeciesSummaryFragmentDoc}`;

/**
 * __useCatalogSpeciesQuery__
 *
 * To run a query within a React component, call `useCatalogSpeciesQuery` and pass it any options that fit your needs.
 * When your component renders, `useCatalogSpeciesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCatalogSpeciesQuery({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useCatalogSpeciesQuery(baseOptions: Apollo.QueryHookOptions<CatalogSpeciesQuery, CatalogSpeciesQueryVariables> & ({ variables: CatalogSpeciesQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<CatalogSpeciesQuery, CatalogSpeciesQueryVariables>(CatalogSpeciesDocument, options);
      }
export function useCatalogSpeciesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<CatalogSpeciesQuery, CatalogSpeciesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<CatalogSpeciesQuery, CatalogSpeciesQueryVariables>(CatalogSpeciesDocument, options);
        }
// @ts-ignore
export function useCatalogSpeciesSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<CatalogSpeciesQuery, CatalogSpeciesQueryVariables>): Apollo.UseSuspenseQueryResult<CatalogSpeciesQuery, CatalogSpeciesQueryVariables>;
export function useCatalogSpeciesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<CatalogSpeciesQuery, CatalogSpeciesQueryVariables>): Apollo.UseSuspenseQueryResult<CatalogSpeciesQuery | undefined, CatalogSpeciesQueryVariables>;
export function useCatalogSpeciesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<CatalogSpeciesQuery, CatalogSpeciesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<CatalogSpeciesQuery, CatalogSpeciesQueryVariables>(CatalogSpeciesDocument, options);
        }
export type CatalogSpeciesQueryHookResult = ReturnType<typeof useCatalogSpeciesQuery>;
export type CatalogSpeciesLazyQueryHookResult = ReturnType<typeof useCatalogSpeciesLazyQuery>;
export type CatalogSpeciesSuspenseQueryHookResult = ReturnType<typeof useCatalogSpeciesSuspenseQuery>;
export type CatalogSpeciesQueryResult = Apollo.QueryResult<CatalogSpeciesQuery, CatalogSpeciesQueryVariables>;
export const CreateCatalogSpeciesDocument = gql`
    mutation CreateCatalogSpecies($input: CreateCatalogSpeciesInput!) {
  createCatalogSpecies(input: $input) {
    ...CatalogSpeciesFields
  }
}
    ${CatalogSpeciesFieldsFragmentDoc}
${CatalogSpeciesSummaryFragmentDoc}`;
export type CreateCatalogSpeciesMutationFn = Apollo.MutationFunction<CreateCatalogSpeciesMutation, CreateCatalogSpeciesMutationVariables>;

/**
 * __useCreateCatalogSpeciesMutation__
 *
 * To run a mutation, you first call `useCreateCatalogSpeciesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateCatalogSpeciesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createCatalogSpeciesMutation, { data, loading, error }] = useCreateCatalogSpeciesMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateCatalogSpeciesMutation(baseOptions?: Apollo.MutationHookOptions<CreateCatalogSpeciesMutation, CreateCatalogSpeciesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateCatalogSpeciesMutation, CreateCatalogSpeciesMutationVariables>(CreateCatalogSpeciesDocument, options);
      }
export type CreateCatalogSpeciesMutationHookResult = ReturnType<typeof useCreateCatalogSpeciesMutation>;
export type CreateCatalogSpeciesMutationResult = Apollo.MutationResult<CreateCatalogSpeciesMutation>;
export type CreateCatalogSpeciesMutationOptions = Apollo.BaseMutationOptions<CreateCatalogSpeciesMutation, CreateCatalogSpeciesMutationVariables>;
export const UpdateCatalogSpeciesDocument = gql`
    mutation UpdateCatalogSpecies($id: ID!, $input: UpdateCatalogSpeciesInput!) {
  updateCatalogSpecies(id: $id, input: $input) {
    ...CatalogSpeciesFields
  }
}
    ${CatalogSpeciesFieldsFragmentDoc}
${CatalogSpeciesSummaryFragmentDoc}`;
export type UpdateCatalogSpeciesMutationFn = Apollo.MutationFunction<UpdateCatalogSpeciesMutation, UpdateCatalogSpeciesMutationVariables>;

/**
 * __useUpdateCatalogSpeciesMutation__
 *
 * To run a mutation, you first call `useUpdateCatalogSpeciesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateCatalogSpeciesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateCatalogSpeciesMutation, { data, loading, error }] = useUpdateCatalogSpeciesMutation({
 *   variables: {
 *      id: // value for 'id'
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdateCatalogSpeciesMutation(baseOptions?: Apollo.MutationHookOptions<UpdateCatalogSpeciesMutation, UpdateCatalogSpeciesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdateCatalogSpeciesMutation, UpdateCatalogSpeciesMutationVariables>(UpdateCatalogSpeciesDocument, options);
      }
export type UpdateCatalogSpeciesMutationHookResult = ReturnType<typeof useUpdateCatalogSpeciesMutation>;
export type UpdateCatalogSpeciesMutationResult = Apollo.MutationResult<UpdateCatalogSpeciesMutation>;
export type UpdateCatalogSpeciesMutationOptions = Apollo.BaseMutationOptions<UpdateCatalogSpeciesMutation, UpdateCatalogSpeciesMutationVariables>;
export const DeleteCatalogSpeciesDocument = gql`
    mutation DeleteCatalogSpecies($id: ID!) {
  deleteCatalogSpecies(id: $id)
}
    `;
export type DeleteCatalogSpeciesMutationFn = Apollo.MutationFunction<DeleteCatalogSpeciesMutation, DeleteCatalogSpeciesMutationVariables>;

/**
 * __useDeleteCatalogSpeciesMutation__
 *
 * To run a mutation, you first call `useDeleteCatalogSpeciesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteCatalogSpeciesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteCatalogSpeciesMutation, { data, loading, error }] = useDeleteCatalogSpeciesMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeleteCatalogSpeciesMutation(baseOptions?: Apollo.MutationHookOptions<DeleteCatalogSpeciesMutation, DeleteCatalogSpeciesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteCatalogSpeciesMutation, DeleteCatalogSpeciesMutationVariables>(DeleteCatalogSpeciesDocument, options);
      }
export type DeleteCatalogSpeciesMutationHookResult = ReturnType<typeof useDeleteCatalogSpeciesMutation>;
export type DeleteCatalogSpeciesMutationResult = Apollo.MutationResult<DeleteCatalogSpeciesMutation>;
export type DeleteCatalogSpeciesMutationOptions = Apollo.BaseMutationOptions<DeleteCatalogSpeciesMutation, DeleteCatalogSpeciesMutationVariables>;
export const HomesDocument = gql`
    query Homes {
  homes {
    ...HomeSummary
    parcelGeoJson
    yards {
      id
      name
    }
  }
}
    ${HomeSummaryFragmentDoc}`;

/**
 * __useHomesQuery__
 *
 * To run a query within a React component, call `useHomesQuery` and pass it any options that fit your needs.
 * When your component renders, `useHomesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useHomesQuery({
 *   variables: {
 *   },
 * });
 */
export function useHomesQuery(baseOptions?: Apollo.QueryHookOptions<HomesQuery, HomesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<HomesQuery, HomesQueryVariables>(HomesDocument, options);
      }
export function useHomesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<HomesQuery, HomesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<HomesQuery, HomesQueryVariables>(HomesDocument, options);
        }
// @ts-ignore
export function useHomesSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<HomesQuery, HomesQueryVariables>): Apollo.UseSuspenseQueryResult<HomesQuery, HomesQueryVariables>;
export function useHomesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<HomesQuery, HomesQueryVariables>): Apollo.UseSuspenseQueryResult<HomesQuery | undefined, HomesQueryVariables>;
export function useHomesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<HomesQuery, HomesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<HomesQuery, HomesQueryVariables>(HomesDocument, options);
        }
export type HomesQueryHookResult = ReturnType<typeof useHomesQuery>;
export type HomesLazyQueryHookResult = ReturnType<typeof useHomesLazyQuery>;
export type HomesSuspenseQueryHookResult = ReturnType<typeof useHomesSuspenseQuery>;
export type HomesQueryResult = Apollo.QueryResult<HomesQuery, HomesQueryVariables>;
export const HomeDocument = gql`
    query Home($id: ID!) {
  home(id: $id) {
    ...HomeSummary
    parcelGeoJson
    irrigationLayer {
      ...IrrigationLayerFields
    }
    siteLayer {
      ...SiteLayerFields
    }
    planNotes {
      ...PlanNoteFields
    }
    yards {
      ...YardFields
    }
  }
}
    ${HomeSummaryFragmentDoc}
${IrrigationLayerFieldsFragmentDoc}
${SiteLayerFieldsFragmentDoc}
${PlanNoteFieldsFragmentDoc}
${YardFieldsFragmentDoc}
${BedFieldsFragmentDoc}
${PlacedPlantingFragmentDoc}`;

/**
 * __useHomeQuery__
 *
 * To run a query within a React component, call `useHomeQuery` and pass it any options that fit your needs.
 * When your component renders, `useHomeQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useHomeQuery({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useHomeQuery(baseOptions: Apollo.QueryHookOptions<HomeQuery, HomeQueryVariables> & ({ variables: HomeQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<HomeQuery, HomeQueryVariables>(HomeDocument, options);
      }
export function useHomeLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<HomeQuery, HomeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<HomeQuery, HomeQueryVariables>(HomeDocument, options);
        }
// @ts-ignore
export function useHomeSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<HomeQuery, HomeQueryVariables>): Apollo.UseSuspenseQueryResult<HomeQuery, HomeQueryVariables>;
export function useHomeSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<HomeQuery, HomeQueryVariables>): Apollo.UseSuspenseQueryResult<HomeQuery | undefined, HomeQueryVariables>;
export function useHomeSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<HomeQuery, HomeQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<HomeQuery, HomeQueryVariables>(HomeDocument, options);
        }
export type HomeQueryHookResult = ReturnType<typeof useHomeQuery>;
export type HomeLazyQueryHookResult = ReturnType<typeof useHomeLazyQuery>;
export type HomeSuspenseQueryHookResult = ReturnType<typeof useHomeSuspenseQuery>;
export type HomeQueryResult = Apollo.QueryResult<HomeQuery, HomeQueryVariables>;
export const CreateHomeDocument = gql`
    mutation CreateHome($input: CreateHomeInput!) {
  createHome(input: $input) {
    ...HomeSummary
  }
}
    ${HomeSummaryFragmentDoc}`;
export type CreateHomeMutationFn = Apollo.MutationFunction<CreateHomeMutation, CreateHomeMutationVariables>;

/**
 * __useCreateHomeMutation__
 *
 * To run a mutation, you first call `useCreateHomeMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateHomeMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createHomeMutation, { data, loading, error }] = useCreateHomeMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateHomeMutation(baseOptions?: Apollo.MutationHookOptions<CreateHomeMutation, CreateHomeMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateHomeMutation, CreateHomeMutationVariables>(CreateHomeDocument, options);
      }
export type CreateHomeMutationHookResult = ReturnType<typeof useCreateHomeMutation>;
export type CreateHomeMutationResult = Apollo.MutationResult<CreateHomeMutation>;
export type CreateHomeMutationOptions = Apollo.BaseMutationOptions<CreateHomeMutation, CreateHomeMutationVariables>;
export const UpdateHomeDocument = gql`
    mutation UpdateHome($id: ID!, $input: UpdateHomeInput!) {
  updateHome(id: $id, input: $input) {
    ...HomeSummary
  }
}
    ${HomeSummaryFragmentDoc}`;
export type UpdateHomeMutationFn = Apollo.MutationFunction<UpdateHomeMutation, UpdateHomeMutationVariables>;

/**
 * __useUpdateHomeMutation__
 *
 * To run a mutation, you first call `useUpdateHomeMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateHomeMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateHomeMutation, { data, loading, error }] = useUpdateHomeMutation({
 *   variables: {
 *      id: // value for 'id'
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdateHomeMutation(baseOptions?: Apollo.MutationHookOptions<UpdateHomeMutation, UpdateHomeMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdateHomeMutation, UpdateHomeMutationVariables>(UpdateHomeDocument, options);
      }
export type UpdateHomeMutationHookResult = ReturnType<typeof useUpdateHomeMutation>;
export type UpdateHomeMutationResult = Apollo.MutationResult<UpdateHomeMutation>;
export type UpdateHomeMutationOptions = Apollo.BaseMutationOptions<UpdateHomeMutation, UpdateHomeMutationVariables>;
export const DeleteHomeDocument = gql`
    mutation DeleteHome($id: ID!) {
  deleteHome(id: $id)
}
    `;
export type DeleteHomeMutationFn = Apollo.MutationFunction<DeleteHomeMutation, DeleteHomeMutationVariables>;

/**
 * __useDeleteHomeMutation__
 *
 * To run a mutation, you first call `useDeleteHomeMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteHomeMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteHomeMutation, { data, loading, error }] = useDeleteHomeMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeleteHomeMutation(baseOptions?: Apollo.MutationHookOptions<DeleteHomeMutation, DeleteHomeMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteHomeMutation, DeleteHomeMutationVariables>(DeleteHomeDocument, options);
      }
export type DeleteHomeMutationHookResult = ReturnType<typeof useDeleteHomeMutation>;
export type DeleteHomeMutationResult = Apollo.MutationResult<DeleteHomeMutation>;
export type DeleteHomeMutationOptions = Apollo.BaseMutationOptions<DeleteHomeMutation, DeleteHomeMutationVariables>;
export const ImportParcelDocument = gql`
    mutation ImportParcel($homeId: ID!, $geoJson: String!) {
  importParcel(homeId: $homeId, geoJson: $geoJson) {
    id
    parcelGeoJson
    updatedAt
  }
}
    `;
export type ImportParcelMutationFn = Apollo.MutationFunction<ImportParcelMutation, ImportParcelMutationVariables>;

/**
 * __useImportParcelMutation__
 *
 * To run a mutation, you first call `useImportParcelMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useImportParcelMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [importParcelMutation, { data, loading, error }] = useImportParcelMutation({
 *   variables: {
 *      homeId: // value for 'homeId'
 *      geoJson: // value for 'geoJson'
 *   },
 * });
 */
export function useImportParcelMutation(baseOptions?: Apollo.MutationHookOptions<ImportParcelMutation, ImportParcelMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<ImportParcelMutation, ImportParcelMutationVariables>(ImportParcelDocument, options);
      }
export type ImportParcelMutationHookResult = ReturnType<typeof useImportParcelMutation>;
export type ImportParcelMutationResult = Apollo.MutationResult<ImportParcelMutation>;
export type ImportParcelMutationOptions = Apollo.BaseMutationOptions<ImportParcelMutation, ImportParcelMutationVariables>;
export const ReportHomesDocument = gql`
    query ReportHomes {
  homes {
    id
    name
  }
}
    `;

/**
 * __useReportHomesQuery__
 *
 * To run a query within a React component, call `useReportHomesQuery` and pass it any options that fit your needs.
 * When your component renders, `useReportHomesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useReportHomesQuery({
 *   variables: {
 *   },
 * });
 */
export function useReportHomesQuery(baseOptions?: Apollo.QueryHookOptions<ReportHomesQuery, ReportHomesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<ReportHomesQuery, ReportHomesQueryVariables>(ReportHomesDocument, options);
      }
export function useReportHomesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<ReportHomesQuery, ReportHomesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<ReportHomesQuery, ReportHomesQueryVariables>(ReportHomesDocument, options);
        }
// @ts-ignore
export function useReportHomesSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<ReportHomesQuery, ReportHomesQueryVariables>): Apollo.UseSuspenseQueryResult<ReportHomesQuery, ReportHomesQueryVariables>;
export function useReportHomesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<ReportHomesQuery, ReportHomesQueryVariables>): Apollo.UseSuspenseQueryResult<ReportHomesQuery | undefined, ReportHomesQueryVariables>;
export function useReportHomesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<ReportHomesQuery, ReportHomesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<ReportHomesQuery, ReportHomesQueryVariables>(ReportHomesDocument, options);
        }
export type ReportHomesQueryHookResult = ReturnType<typeof useReportHomesQuery>;
export type ReportHomesLazyQueryHookResult = ReturnType<typeof useReportHomesLazyQuery>;
export type ReportHomesSuspenseQueryHookResult = ReturnType<typeof useReportHomesSuspenseQuery>;
export type ReportHomesQueryResult = Apollo.QueryResult<ReportHomesQuery, ReportHomesQueryVariables>;
export const PurchaseHistoryDocument = gql`
    query PurchaseHistory($filter: PurchaseHistoryFilter) {
  purchaseHistory(filter: $filter) {
    ...ReportPlantingPlace
    datePurchased
    source
    pricePaidCents
    status
    nickname
    species {
      id
      commonName
      scientificName
    }
  }
}
    ${ReportPlantingPlaceFragmentDoc}`;

/**
 * __usePurchaseHistoryQuery__
 *
 * To run a query within a React component, call `usePurchaseHistoryQuery` and pass it any options that fit your needs.
 * When your component renders, `usePurchaseHistoryQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePurchaseHistoryQuery({
 *   variables: {
 *      filter: // value for 'filter'
 *   },
 * });
 */
export function usePurchaseHistoryQuery(baseOptions?: Apollo.QueryHookOptions<PurchaseHistoryQuery, PurchaseHistoryQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<PurchaseHistoryQuery, PurchaseHistoryQueryVariables>(PurchaseHistoryDocument, options);
      }
export function usePurchaseHistoryLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<PurchaseHistoryQuery, PurchaseHistoryQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<PurchaseHistoryQuery, PurchaseHistoryQueryVariables>(PurchaseHistoryDocument, options);
        }
// @ts-ignore
export function usePurchaseHistorySuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<PurchaseHistoryQuery, PurchaseHistoryQueryVariables>): Apollo.UseSuspenseQueryResult<PurchaseHistoryQuery, PurchaseHistoryQueryVariables>;
export function usePurchaseHistorySuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<PurchaseHistoryQuery, PurchaseHistoryQueryVariables>): Apollo.UseSuspenseQueryResult<PurchaseHistoryQuery | undefined, PurchaseHistoryQueryVariables>;
export function usePurchaseHistorySuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<PurchaseHistoryQuery, PurchaseHistoryQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<PurchaseHistoryQuery, PurchaseHistoryQueryVariables>(PurchaseHistoryDocument, options);
        }
export type PurchaseHistoryQueryHookResult = ReturnType<typeof usePurchaseHistoryQuery>;
export type PurchaseHistoryLazyQueryHookResult = ReturnType<typeof usePurchaseHistoryLazyQuery>;
export type PurchaseHistorySuspenseQueryHookResult = ReturnType<typeof usePurchaseHistorySuspenseQuery>;
export type PurchaseHistoryQueryResult = Apollo.QueryResult<PurchaseHistoryQuery, PurchaseHistoryQueryVariables>;
export const BedSummaryDocument = gql`
    query BedSummary($homeId: ID!) {
  bedSummary(homeId: $homeId) {
    bed {
      id
      name
      sunlight
      moisture
      yard {
        id
        name
      }
    }
    plantedCount
    plannedCount
    removedCount
    plantCount
    speciesCount
    totalSpentCents
  }
}
    `;

/**
 * __useBedSummaryQuery__
 *
 * To run a query within a React component, call `useBedSummaryQuery` and pass it any options that fit your needs.
 * When your component renders, `useBedSummaryQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useBedSummaryQuery({
 *   variables: {
 *      homeId: // value for 'homeId'
 *   },
 * });
 */
export function useBedSummaryQuery(baseOptions: Apollo.QueryHookOptions<BedSummaryQuery, BedSummaryQueryVariables> & ({ variables: BedSummaryQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<BedSummaryQuery, BedSummaryQueryVariables>(BedSummaryDocument, options);
      }
export function useBedSummaryLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<BedSummaryQuery, BedSummaryQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<BedSummaryQuery, BedSummaryQueryVariables>(BedSummaryDocument, options);
        }
// @ts-ignore
export function useBedSummarySuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<BedSummaryQuery, BedSummaryQueryVariables>): Apollo.UseSuspenseQueryResult<BedSummaryQuery, BedSummaryQueryVariables>;
export function useBedSummarySuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<BedSummaryQuery, BedSummaryQueryVariables>): Apollo.UseSuspenseQueryResult<BedSummaryQuery | undefined, BedSummaryQueryVariables>;
export function useBedSummarySuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<BedSummaryQuery, BedSummaryQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<BedSummaryQuery, BedSummaryQueryVariables>(BedSummaryDocument, options);
        }
export type BedSummaryQueryHookResult = ReturnType<typeof useBedSummaryQuery>;
export type BedSummaryLazyQueryHookResult = ReturnType<typeof useBedSummaryLazyQuery>;
export type BedSummarySuspenseQueryHookResult = ReturnType<typeof useBedSummarySuspenseQuery>;
export type BedSummaryQueryResult = Apollo.QueryResult<BedSummaryQuery, BedSummaryQueryVariables>;
export const CrossHomeCandidatesDocument = gql`
    query CrossHomeCandidates($sourceHomeId: ID!, $targetHomeId: ID!) {
  crossHomeCandidates(sourceHomeId: $sourceHomeId, targetHomeId: $targetHomeId) {
    species {
      id
      commonName
      scientificName
      sunlight
      moisture
      bloomMonthStart
      bloomMonthEnd
    }
    sourcePlantings {
      ...ReportPlantingPlace
    }
    fittingBeds {
      id
      name
      sunlight
      moisture
      yard {
        id
        name
      }
    }
  }
}
    ${ReportPlantingPlaceFragmentDoc}`;

/**
 * __useCrossHomeCandidatesQuery__
 *
 * To run a query within a React component, call `useCrossHomeCandidatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useCrossHomeCandidatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCrossHomeCandidatesQuery({
 *   variables: {
 *      sourceHomeId: // value for 'sourceHomeId'
 *      targetHomeId: // value for 'targetHomeId'
 *   },
 * });
 */
export function useCrossHomeCandidatesQuery(baseOptions: Apollo.QueryHookOptions<CrossHomeCandidatesQuery, CrossHomeCandidatesQueryVariables> & ({ variables: CrossHomeCandidatesQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<CrossHomeCandidatesQuery, CrossHomeCandidatesQueryVariables>(CrossHomeCandidatesDocument, options);
      }
export function useCrossHomeCandidatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<CrossHomeCandidatesQuery, CrossHomeCandidatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<CrossHomeCandidatesQuery, CrossHomeCandidatesQueryVariables>(CrossHomeCandidatesDocument, options);
        }
// @ts-ignore
export function useCrossHomeCandidatesSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<CrossHomeCandidatesQuery, CrossHomeCandidatesQueryVariables>): Apollo.UseSuspenseQueryResult<CrossHomeCandidatesQuery, CrossHomeCandidatesQueryVariables>;
export function useCrossHomeCandidatesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<CrossHomeCandidatesQuery, CrossHomeCandidatesQueryVariables>): Apollo.UseSuspenseQueryResult<CrossHomeCandidatesQuery | undefined, CrossHomeCandidatesQueryVariables>;
export function useCrossHomeCandidatesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<CrossHomeCandidatesQuery, CrossHomeCandidatesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<CrossHomeCandidatesQuery, CrossHomeCandidatesQueryVariables>(CrossHomeCandidatesDocument, options);
        }
export type CrossHomeCandidatesQueryHookResult = ReturnType<typeof useCrossHomeCandidatesQuery>;
export type CrossHomeCandidatesLazyQueryHookResult = ReturnType<typeof useCrossHomeCandidatesLazyQuery>;
export type CrossHomeCandidatesSuspenseQueryHookResult = ReturnType<typeof useCrossHomeCandidatesSuspenseQuery>;
export type CrossHomeCandidatesQueryResult = Apollo.QueryResult<CrossHomeCandidatesQuery, CrossHomeCandidatesQueryVariables>;
export const MaintenanceCalendarDocument = gql`
    query MaintenanceCalendar($homeId: ID) {
  maintenanceCalendar(homeId: $homeId) {
    month
    task
    detail
    species {
      id
      commonName
      scientificName
    }
    plantings {
      ...ReportPlantingPlace
      status
      maintenanceNotes
    }
  }
}
    ${ReportPlantingPlaceFragmentDoc}`;

/**
 * __useMaintenanceCalendarQuery__
 *
 * To run a query within a React component, call `useMaintenanceCalendarQuery` and pass it any options that fit your needs.
 * When your component renders, `useMaintenanceCalendarQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMaintenanceCalendarQuery({
 *   variables: {
 *      homeId: // value for 'homeId'
 *   },
 * });
 */
export function useMaintenanceCalendarQuery(baseOptions?: Apollo.QueryHookOptions<MaintenanceCalendarQuery, MaintenanceCalendarQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<MaintenanceCalendarQuery, MaintenanceCalendarQueryVariables>(MaintenanceCalendarDocument, options);
      }
export function useMaintenanceCalendarLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<MaintenanceCalendarQuery, MaintenanceCalendarQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<MaintenanceCalendarQuery, MaintenanceCalendarQueryVariables>(MaintenanceCalendarDocument, options);
        }
// @ts-ignore
export function useMaintenanceCalendarSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<MaintenanceCalendarQuery, MaintenanceCalendarQueryVariables>): Apollo.UseSuspenseQueryResult<MaintenanceCalendarQuery, MaintenanceCalendarQueryVariables>;
export function useMaintenanceCalendarSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<MaintenanceCalendarQuery, MaintenanceCalendarQueryVariables>): Apollo.UseSuspenseQueryResult<MaintenanceCalendarQuery | undefined, MaintenanceCalendarQueryVariables>;
export function useMaintenanceCalendarSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<MaintenanceCalendarQuery, MaintenanceCalendarQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<MaintenanceCalendarQuery, MaintenanceCalendarQueryVariables>(MaintenanceCalendarDocument, options);
        }
export type MaintenanceCalendarQueryHookResult = ReturnType<typeof useMaintenanceCalendarQuery>;
export type MaintenanceCalendarLazyQueryHookResult = ReturnType<typeof useMaintenanceCalendarLazyQuery>;
export type MaintenanceCalendarSuspenseQueryHookResult = ReturnType<typeof useMaintenanceCalendarSuspenseQuery>;
export type MaintenanceCalendarQueryResult = Apollo.QueryResult<MaintenanceCalendarQuery, MaintenanceCalendarQueryVariables>;