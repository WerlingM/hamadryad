import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
const defaultOptions = {} as const;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  Date: { input: string; output: string; }
  DateTime: { input: string; output: string; }
  JSON: { input: unknown; output: unknown; }
};

/** Returned by login and register mutations. */
export type AuthPayload = {
  __typename?: 'AuthPayload';
  token: Scalars['String']['output'];
  user: User;
};

export type Bed = {
  __typename?: 'Bed';
  /** Comment log, newest first. */
  comments: Array<BedComment>;
  createdAt: Scalars['DateTime']['output'];
  description?: Maybe<Scalars['String']['output']>;
  /** Bed outline as a GeoJSON Polygon geometry. */
  geometry?: Maybe<Scalars['JSON']['output']>;
  id: Scalars['ID']['output'];
  /** When plant positions were last saved; pass to saveBedLayout as baseLayoutUpdatedAt. */
  layoutUpdatedAt?: Maybe<Scalars['DateTime']['output']>;
  moisture: Moisture;
  name: Scalars['String']['output'];
  /** Plantings in this bed, oldest first. */
  plantings: Array<Planting>;
  sortOrder: Scalars['Int']['output'];
  sunlight: Sunlight;
  updatedAt: Scalars['DateTime']['output'];
  yard: Yard;
};


export type BedPlantingsArgs = {
  filter?: InputMaybe<PlantingFilter>;
};

export type BedComment = {
  __typename?: 'BedComment';
  author: User;
  body: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
};

export type BedFilter = {
  moisture?: InputMaybe<Moisture>;
  sunlight?: InputMaybe<Sunlight>;
};

/** Counts and spend for one bed. Counts are plantings (rows); plantCount sums their quantities. */
export type BedSummary = {
  __typename?: 'BedSummary';
  bed: Bed;
  plannedCount: Scalars['Int']['output'];
  /** Plants currently growing (sum of quantities). */
  plantCount: Scalars['Int']['output'];
  /** Plantings currently growing. */
  plantedCount: Scalars['Int']['output'];
  removedCount: Scalars['Int']['output'];
  /** Distinct species currently growing. */
  speciesCount: Scalars['Int']['output'];
  /** Total paid across all plantings, including removed ones. */
  totalSpentCents: Scalars['Int']['output'];
};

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

export type CatalogConnection = {
  __typename?: 'CatalogConnection';
  edges: Array<CatalogEdge>;
  pageInfo: PageInfo;
  /** Matches across all pages. */
  totalCount: Scalars['Int']['output'];
};

export type CatalogEdge = {
  __typename?: 'CatalogEdge';
  cursor: Scalars['String']['output'];
  node: CatalogSpecies;
};

export type CatalogFilter = {
  form?: InputMaybe<PlantForm>;
  /** Species with this moisture, plus VARIABLE species (which tolerate a range). */
  moisture?: InputMaybe<MoistureExt>;
  nativeStatus?: InputMaybe<NativeStatus>;
  /** Full-text, prefix-matching search over names, native range, and description. */
  search?: InputMaybe<Scalars['String']['input']>;
  /** Species with this sunlight, plus VARIABLE species (which tolerate a range). */
  sunlight?: InputMaybe<SunlightExt>;
  /** Species having every one of these tags. */
  tags?: InputMaybe<Array<Scalars['String']['input']>>;
};

/** A plant species in the shared catalog. */
export type CatalogSpecies = {
  __typename?: 'CatalogSpecies';
  /** Null for plants grown for foliage or with inconspicuous flowers. */
  bloomColor?: Maybe<BloomColor>;
  /** 1–12; earlier than bloomMonthStart when bloom spans the new year. */
  bloomMonthEnd?: Maybe<Scalars['Int']['output']>;
  /** 1–12 */
  bloomMonthStart?: Maybe<Scalars['Int']['output']>;
  commonName: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  description?: Maybe<Scalars['String']['output']>;
  externalLinks: Array<ExternalLink>;
  form?: Maybe<PlantForm>;
  id: Scalars['ID']['output'];
  matureHeightCm?: Maybe<Scalars['Int']['output']>;
  /** Mature width (crown or clump diameter), for sizing the plant on the map. */
  matureSpreadCm?: Maybe<Scalars['Int']['output']>;
  moisture: MoistureExt;
  nativeRange?: Maybe<Scalars['String']['output']>;
  nativeStatus?: Maybe<NativeStatus>;
  /** Plantings of this species across all homes; it can't be deleted while this is above zero. */
  plantingCount: Scalars['Int']['output'];
  scientificName: Scalars['String']['output'];
  sunlight: SunlightExt;
  /** Plan-symbol color override as #rrggbb; null means bloom or foliage color. */
  symbolColor?: Maybe<Scalars['String']['output']>;
  /** Plan-symbol override; null means chosen automatically. */
  symbolPattern?: Maybe<SymbolPattern>;
  tags: Array<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
};

export type CreateBedInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  /** GeoJSON Polygon in WGS 84. */
  geometry: Scalars['JSON']['input'];
  moisture: Moisture;
  name: Scalars['String']['input'];
  /** Defaults to after the last bed in the yard. */
  sortOrder?: InputMaybe<Scalars['Int']['input']>;
  sunlight: Sunlight;
};

export type CreateCatalogSpeciesInput = {
  bloomColor?: InputMaybe<BloomColor>;
  /** 1–12; may be before bloomMonthStart for winter bloom. */
  bloomMonthEnd?: InputMaybe<Scalars['Int']['input']>;
  /** 1–12; set with bloomMonthEnd, or clear both. */
  bloomMonthStart?: InputMaybe<Scalars['Int']['input']>;
  commonName: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  /** Replaces the full list. */
  externalLinks?: InputMaybe<Array<ExternalLinkInput>>;
  form?: InputMaybe<PlantForm>;
  matureHeightCm?: InputMaybe<Scalars['Int']['input']>;
  matureSpreadCm?: InputMaybe<Scalars['Int']['input']>;
  moisture: MoistureExt;
  nativeRange?: InputMaybe<Scalars['String']['input']>;
  nativeStatus?: InputMaybe<NativeStatus>;
  /** Must be unique in the catalog. */
  scientificName: Scalars['String']['input'];
  sunlight: SunlightExt;
  /** #rrggbb, or null for automatic. */
  symbolColor?: InputMaybe<Scalars['String']['input']>;
  /** Null for automatic. */
  symbolPattern?: InputMaybe<SymbolPattern>;
  /** Normalized to lowercase-hyphenated and de-duplicated. */
  tags?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type CreateHomeInput = {
  address: Scalars['String']['input'];
  name: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
};

export type CreatePlantingInput = {
  datePlanted?: InputMaybe<Scalars['Date']['input']>;
  datePurchased?: InputMaybe<Scalars['Date']['input']>;
  /** Replaces the full list. */
  externalLinks?: InputMaybe<Array<ExternalLinkInput>>;
  maintenanceNotes?: InputMaybe<Scalars['String']['input']>;
  nickname?: InputMaybe<Scalars['String']['input']>;
  /** Total for all plants in this planting, in cents. */
  pricePaidCents?: InputMaybe<Scalars['Int']['input']>;
  /** Defaults to 1. */
  quantity?: InputMaybe<Scalars['Int']['input']>;
  /** Where it came from, e.g. a nursery. */
  source?: InputMaybe<Scalars['String']['input']>;
  speciesId: Scalars['ID']['input'];
  /** Defaults to PLANTED. */
  status?: InputMaybe<PlantingStatus>;
};

export type CreateYardInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  location: YardLocation;
  name: Scalars['String']['input'];
  /** Defaults to after the last yard in the home. */
  sortOrder?: InputMaybe<Scalars['Int']['input']>;
};

/** A species growing at the source home that suits one or more beds at the target home. */
export type CrossHomeCandidate = {
  __typename?: 'CrossHomeCandidate';
  /** Target beds whose sun and moisture suit it. */
  fittingBeds: Array<Bed>;
  /** Where it's growing at the source home. */
  sourcePlantings: Array<Planting>;
  species: CatalogSpecies;
};

export type ExternalLink = {
  __typename?: 'ExternalLink';
  label: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export type ExternalLinkInput = {
  label: Scalars['String']['input'];
  url: Scalars['String']['input'];
};

export type Home = {
  __typename?: 'Home';
  address: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  /** Null until someone first saves an irrigation sketch for the home. */
  irrigationLayer?: Maybe<IrrigationLayer>;
  members: Array<HomeMember>;
  /** The current user's role on this home. */
  myRole?: Maybe<MemberRole>;
  name: Scalars['String']['output'];
  notes?: Maybe<Scalars['String']['output']>;
  parcelGeoJson?: Maybe<Scalars['JSON']['output']>;
  /** Notes on the printed planting plan. */
  planNotes: Array<PlanNote>;
  /** Null until someone first saves site features for the home. */
  siteLayer?: Maybe<SiteLayer>;
  updatedAt: Scalars['DateTime']['output'];
  yards: Array<Yard>;
};


export type HomeYardsArgs = {
  filter?: InputMaybe<YardFilter>;
};

export type HomeMember = {
  __typename?: 'HomeMember';
  id: Scalars['ID']['output'];
  role: MemberRole;
  user: User;
};

/** A home's irrigation sketch: lines (pipes), areas (zones), and points (markers). */
export type IrrigationLayer = {
  __typename?: 'IrrigationLayer';
  /** GeoJSON FeatureCollection. Properties: label (string or null), color (blue, cyan, navy, slate), and for points, markerType (SPRINKLER, DRIPPER, VALVE, SPIGOT, RAIN_BARREL, OTHER). */
  featureCollection: Scalars['JSON']['output'];
  id: Scalars['ID']['output'];
  /** Pass back as saveIrrigationLayer's baseUpdatedAt to detect conflicting saves. */
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
};

export type LoginInput = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

/** One seasonal task for one species, covering every planting of it in scope. */
export type MaintenanceItem = {
  __typename?: 'MaintenanceItem';
  detail: Scalars['String']['output'];
  /** 1–12. */
  month: Scalars['Int']['output'];
  plantings: Array<Planting>;
  species: CatalogSpecies;
  task: MaintenanceTask;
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

/** Root mutation type */
export type Mutation = {
  __typename?: 'Mutation';
  addBedComment: BedComment;
  addPlantingComment: PlantingComment;
  addPlantingPhoto: PlantingPhoto;
  createBed: Bed;
  createCatalogSpecies: CatalogSpecies;
  createHome: Home;
  createPlanNote: PlanNote;
  createPlanting: Planting;
  createYard: Yard;
  deleteBed: Scalars['Boolean']['output'];
  /** Refused while any planting uses the species; remove or change those plantings first. */
  deleteCatalogSpecies: Scalars['Boolean']['output'];
  deleteHome: Scalars['Boolean']['output'];
  deletePlanNote: Scalars['Boolean']['output'];
  deletePlanting: Scalars['Boolean']['output'];
  deletePlantingPhoto: Scalars['Boolean']['output'];
  deleteYard: Scalars['Boolean']['output'];
  /** Replace the home's parcel boundary from GeoJSON text (FeatureCollection, Feature, or Polygon/MultiPolygon in WGS 84). */
  importParcel: Home;
  login: AuthPayload;
  register: AuthPayload;
  /** Replace where the listed plantings' plants stand in a bed; plantings not listed are unchanged. A planting with plants placed takes their count as its quantity. Fails with CONFLICT if the layout changed since baseLayoutUpdatedAt. */
  saveBedLayout: Bed;
  /** Replace the home's whole irrigation sketch. Fails with CONFLICT if it changed since baseUpdatedAt (the updatedAt you loaded, or null if there was no sketch yet), so one person's save never silently overwrites another's. */
  saveIrrigationLayer: IrrigationLayer;
  /** Replace all of the home's site features (house, paving, lawn, existing trees). Fails with CONFLICT if it changed since baseUpdatedAt (the updatedAt you loaded, or null if there were none yet), so one person's save never silently overwrites another's. */
  saveSiteLayer: SiteLayer;
  updateBed: Bed;
  updateCatalogSpecies: CatalogSpecies;
  updateHome: Home;
  updatePlanNote: PlanNote;
  updatePlanting: Planting;
  updateYard: Yard;
};


/** Root mutation type */
export type MutationAddBedCommentArgs = {
  bedId: Scalars['ID']['input'];
  body: Scalars['String']['input'];
};


/** Root mutation type */
export type MutationAddPlantingCommentArgs = {
  body: Scalars['String']['input'];
  plantingId: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationAddPlantingPhotoArgs = {
  input: PlantingPhotoInput;
  plantingId: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationCreateBedArgs = {
  input: CreateBedInput;
  yardId: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationCreateCatalogSpeciesArgs = {
  input: CreateCatalogSpeciesInput;
};


/** Root mutation type */
export type MutationCreateHomeArgs = {
  input: CreateHomeInput;
};


/** Root mutation type */
export type MutationCreatePlanNoteArgs = {
  homeId: Scalars['ID']['input'];
  input: PlanNoteInput;
};


/** Root mutation type */
export type MutationCreatePlantingArgs = {
  bedId: Scalars['ID']['input'];
  input: CreatePlantingInput;
};


/** Root mutation type */
export type MutationCreateYardArgs = {
  homeId: Scalars['ID']['input'];
  input: CreateYardInput;
};


/** Root mutation type */
export type MutationDeleteBedArgs = {
  id: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationDeleteCatalogSpeciesArgs = {
  id: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationDeleteHomeArgs = {
  id: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationDeletePlanNoteArgs = {
  id: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationDeletePlantingArgs = {
  id: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationDeletePlantingPhotoArgs = {
  id: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationDeleteYardArgs = {
  id: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationImportParcelArgs = {
  geoJson: Scalars['String']['input'];
  homeId: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationLoginArgs = {
  input: LoginInput;
};


/** Root mutation type */
export type MutationRegisterArgs = {
  input: RegisterInput;
};


/** Root mutation type */
export type MutationSaveBedLayoutArgs = {
  baseLayoutUpdatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  bedId: Scalars['ID']['input'];
  plantings: Array<PlantingPositionsInput>;
};


/** Root mutation type */
export type MutationSaveIrrigationLayerArgs = {
  baseUpdatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  featureCollection: Scalars['JSON']['input'];
  homeId: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationSaveSiteLayerArgs = {
  baseUpdatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  featureCollection: Scalars['JSON']['input'];
  homeId: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationUpdateBedArgs = {
  id: Scalars['ID']['input'];
  input: UpdateBedInput;
};


/** Root mutation type */
export type MutationUpdateCatalogSpeciesArgs = {
  id: Scalars['ID']['input'];
  input: UpdateCatalogSpeciesInput;
};


/** Root mutation type */
export type MutationUpdateHomeArgs = {
  id: Scalars['ID']['input'];
  input: UpdateHomeInput;
};


/** Root mutation type */
export type MutationUpdatePlanNoteArgs = {
  id: Scalars['ID']['input'];
  input: PlanNoteInput;
};


/** Root mutation type */
export type MutationUpdatePlantingArgs = {
  id: Scalars['ID']['input'];
  input: UpdatePlantingInput;
};


/** Root mutation type */
export type MutationUpdateYardArgs = {
  id: Scalars['ID']['input'];
  input: UpdateYardInput;
};

export type NativeStatus =
  | 'INVASIVE'
  | 'NATIVE'
  | 'NON_NATIVE';

export type PageInfo = {
  __typename?: 'PageInfo';
  endCursor?: Maybe<Scalars['String']['output']>;
  hasNextPage: Scalars['Boolean']['output'];
  hasPreviousPage: Scalars['Boolean']['output'];
  startCursor?: Maybe<Scalars['String']['output']>;
};

/** A note on the printed planting plan, with a leader line from its text to the spot it describes. */
export type PlanNote = {
  __typename?: 'PlanNote';
  /** [lng, lat] of the spot the leader line points to. */
  anchor: Array<Scalars['Float']['output']>;
  id: Scalars['ID']['output'];
  /** [lng, lat] where the note's text sits. */
  label: Array<Scalars['Float']['output']>;
  text: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type PlanNoteInput = {
  /** [lng, lat] of the spot the note points to. */
  anchor?: InputMaybe<Array<Scalars['Float']['input']>>;
  /** [lng, lat] where the note's text sits. */
  label?: InputMaybe<Array<Scalars['Float']['input']>>;
  text?: InputMaybe<Scalars['String']['input']>;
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

/** A catalog species growing (or planned) in a bed. */
export type Planting = {
  __typename?: 'Planting';
  bed: Bed;
  /** Comment log, newest first. */
  comments: Array<PlantingComment>;
  createdAt: Scalars['DateTime']['output'];
  datePlanted?: Maybe<Scalars['Date']['output']>;
  datePurchased?: Maybe<Scalars['Date']['output']>;
  externalLinks: Array<ExternalLink>;
  id: Scalars['ID']['output'];
  maintenanceNotes?: Maybe<Scalars['String']['output']>;
  nickname?: Maybe<Scalars['String']['output']>;
  /** Oldest first. */
  photos: Array<PlantingPhoto>;
  /** Where each plant stands on the map, as [[longitude, latitude], …]; empty when not placed. */
  positions: Scalars['JSON']['output'];
  /** Total paid for this planting (all `quantity` plants), in cents. */
  pricePaidCents?: Maybe<Scalars['Int']['output']>;
  /** Number of plants; equals positions' length while any are placed. */
  quantity: Scalars['Int']['output'];
  /** Where it came from, e.g. a nursery. */
  source?: Maybe<Scalars['String']['output']>;
  species: CatalogSpecies;
  status: PlantingStatus;
  updatedAt: Scalars['DateTime']['output'];
};

export type PlantingComment = {
  __typename?: 'PlantingComment';
  author: User;
  body: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
};

export type PlantingFilter = {
  speciesId?: InputMaybe<Scalars['ID']['input']>;
  status?: InputMaybe<PlantingStatus>;
};

export type PlantingPhoto = {
  __typename?: 'PlantingPhoto';
  caption?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  takenAt?: Maybe<Scalars['Date']['output']>;
  uploadedBy: User;
  /** Signed URL for the image, valid until the end of the next UTC day. */
  url: Scalars['String']['output'];
};

export type PlantingPhotoInput = {
  caption?: InputMaybe<Scalars['String']['input']>;
  /** As returned by POST /upload. */
  storagePath: Scalars['String']['input'];
  takenAt?: InputMaybe<Scalars['Date']['input']>;
};

export type PlantingPositionsInput = {
  plantingId: Scalars['ID']['input'];
  /** [[longitude, latitude], …], one per plant; [] clears. */
  positions: Scalars['JSON']['input'];
};

/** PLANNED: not in the ground yet. PLANTED: growing. REMOVED: died or taken out, kept for history. */
export type PlantingStatus =
  | 'PLANNED'
  | 'PLANTED'
  | 'REMOVED';

export type PurchaseHistoryFilter = {
  /** Purchased on or after. */
  from?: InputMaybe<Scalars['Date']['input']>;
  /** Limit to one home; all your homes when omitted. */
  homeId?: InputMaybe<Scalars['ID']['input']>;
  /** Source contains this text (case-insensitive). */
  source?: InputMaybe<Scalars['String']['input']>;
  /** Purchased on or before. */
  to?: InputMaybe<Scalars['Date']['input']>;
};

/** Root query type */
export type Query = {
  __typename?: 'Query';
  bed?: Maybe<Bed>;
  /** Per-bed planting counts and spend for a home, in yard and bed order. */
  bedSummary: Array<BedSummary>;
  /** Browse and search the shared species catalog, sorted by common name. */
  catalog: CatalogConnection;
  catalogSpecies?: Maybe<CatalogSpecies>;
  /** Every tag used in the catalog, alphabetically, for filter pickers. */
  catalogTags: Array<Scalars['String']['output']>;
  /** Species growing (PLANTED) at the source home, not already planted or planned at the target, that suit at least one target bed's sun and moisture. */
  crossHomeCandidates: Array<CrossHomeCandidate>;
  home?: Maybe<Home>;
  /** Homes the current user is a member of. */
  homes: Array<Home>;
  /** Seasonal tasks for current and planned plantings, from plant type and bloom time (mid-Atlantic native-garden guidance). All your homes when homeId is omitted; all months when month is omitted. */
  maintenanceCalendar: Array<MaintenanceItem>;
  /** Returns the currently authenticated user, or null. */
  me?: Maybe<User>;
  planting?: Maybe<Planting>;
  /** Plantings with any purchase details (date, price, or source), newest purchase first, including removed ones. */
  purchaseHistory: Array<Planting>;
};


/** Root query type */
export type QueryBedArgs = {
  id: Scalars['ID']['input'];
};


/** Root query type */
export type QueryBedSummaryArgs = {
  homeId: Scalars['ID']['input'];
};


/** Root query type */
export type QueryCatalogArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<CatalogFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
};


/** Root query type */
export type QueryCatalogSpeciesArgs = {
  id: Scalars['ID']['input'];
};


/** Root query type */
export type QueryCrossHomeCandidatesArgs = {
  sourceHomeId: Scalars['ID']['input'];
  targetHomeId: Scalars['ID']['input'];
};


/** Root query type */
export type QueryHomeArgs = {
  id: Scalars['ID']['input'];
};


/** Root query type */
export type QueryMaintenanceCalendarArgs = {
  homeId?: InputMaybe<Scalars['ID']['input']>;
  month?: InputMaybe<Scalars['Int']['input']>;
};


/** Root query type */
export type QueryPlantingArgs = {
  id: Scalars['ID']['input'];
};


/** Root query type */
export type QueryPurchaseHistoryArgs = {
  filter?: InputMaybe<PurchaseHistoryFilter>;
};

export type RegisterInput = {
  displayName: Scalars['String']['input'];
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

/** A home's site features: the house, paving, lawn, existing trees and other things the beds sit among. */
export type SiteLayer = {
  __typename?: 'SiteLayer';
  /** GeoJSON FeatureCollection. Properties: kind, label (string or null), and sizeM for kinds with a size. Areas: HOUSE, OUTBUILDING, DECK, DRIVEWAY, WALKWAY, LAWN. Lines: PATH (sizeM = width), FENCE. Points (sizeM = diameter): TREE, STEPPING_STONE, ROCK, BIRDBATH, COMPOST. */
  featureCollection: Scalars['JSON']['output'];
  id: Scalars['ID']['output'];
  /** Pass back as saveSiteLayer's baseUpdatedAt to detect conflicting saves. */
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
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
  description?: InputMaybe<Scalars['String']['input']>;
  /** Replacement GeoJSON Polygon in WGS 84. */
  geometry?: InputMaybe<Scalars['JSON']['input']>;
  moisture?: InputMaybe<Moisture>;
  name?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['Int']['input']>;
  sunlight?: InputMaybe<Sunlight>;
  /** Move the bed to another yard in the same home. */
  yardId?: InputMaybe<Scalars['ID']['input']>;
};

export type UpdateCatalogSpeciesInput = {
  bloomColor?: InputMaybe<BloomColor>;
  /** 1–12; may be before bloomMonthStart for winter bloom. */
  bloomMonthEnd?: InputMaybe<Scalars['Int']['input']>;
  /** 1–12; set with bloomMonthEnd, or clear both. */
  bloomMonthStart?: InputMaybe<Scalars['Int']['input']>;
  commonName?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  /** Replaces the full list. */
  externalLinks?: InputMaybe<Array<ExternalLinkInput>>;
  form?: InputMaybe<PlantForm>;
  matureHeightCm?: InputMaybe<Scalars['Int']['input']>;
  matureSpreadCm?: InputMaybe<Scalars['Int']['input']>;
  moisture?: InputMaybe<MoistureExt>;
  nativeRange?: InputMaybe<Scalars['String']['input']>;
  nativeStatus?: InputMaybe<NativeStatus>;
  /** Must be unique in the catalog. */
  scientificName?: InputMaybe<Scalars['String']['input']>;
  sunlight?: InputMaybe<SunlightExt>;
  /** #rrggbb, or null for automatic. */
  symbolColor?: InputMaybe<Scalars['String']['input']>;
  /** Null for automatic. */
  symbolPattern?: InputMaybe<SymbolPattern>;
  /** Normalized to lowercase-hyphenated and de-duplicated. */
  tags?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type UpdateHomeInput = {
  address?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
};

export type UpdatePlantingInput = {
  datePlanted?: InputMaybe<Scalars['Date']['input']>;
  datePurchased?: InputMaybe<Scalars['Date']['input']>;
  /** Replaces the full list. */
  externalLinks?: InputMaybe<Array<ExternalLinkInput>>;
  maintenanceNotes?: InputMaybe<Scalars['String']['input']>;
  nickname?: InputMaybe<Scalars['String']['input']>;
  /** Total for all plants in this planting, in cents. */
  pricePaidCents?: InputMaybe<Scalars['Int']['input']>;
  /** Defaults to 1. */
  quantity?: InputMaybe<Scalars['Int']['input']>;
  /** Where it came from, e.g. a nursery. */
  source?: InputMaybe<Scalars['String']['input']>;
  speciesId?: InputMaybe<Scalars['ID']['input']>;
  /** Defaults to PLANTED. */
  status?: InputMaybe<PlantingStatus>;
};

export type UpdateYardInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  location?: InputMaybe<YardLocation>;
  name?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['Int']['input']>;
};

export type User = {
  __typename?: 'User';
  displayName: Scalars['String']['output'];
  email: Scalars['String']['output'];
  id: Scalars['ID']['output'];
};

export type Yard = {
  __typename?: 'Yard';
  beds: Array<Bed>;
  createdAt: Scalars['DateTime']['output'];
  description?: Maybe<Scalars['String']['output']>;
  home: Home;
  id: Scalars['ID']['output'];
  location: YardLocation;
  name: Scalars['String']['output'];
  sortOrder: Scalars['Int']['output'];
  updatedAt: Scalars['DateTime']['output'];
};


export type YardBedsArgs = {
  filter?: InputMaybe<BedFilter>;
};

export type YardFilter = {
  location?: InputMaybe<YardLocation>;
};

export type YardLocation =
  | 'BACK'
  | 'FRONT'
  | 'OTHER'
  | 'SIDE_LEFT'
  | 'SIDE_RIGHT';

export type BedFieldsFragment = { __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, layoutUpdatedAt?: string | null, yard: { __typename?: 'Yard', id: string } };

export type BedDetailQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type BedDetailQuery = { __typename?: 'Query', bed?: { __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, layoutUpdatedAt?: string | null, yard: { __typename?: 'Yard', id: string, name: string }, comments: Array<{ __typename?: 'BedComment', id: string, body: string, createdAt: string, author: { __typename?: 'User', id: string, displayName: string } }>, plantings: Array<{ __typename?: 'Planting', id: string, nickname?: string | null, quantity: number, status: PlantingStatus, datePlanted?: string | null, positions: unknown, species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, form?: PlantForm | null, nativeStatus?: NativeStatus | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, tags: Array<string> }, photos: Array<{ __typename?: 'PlantingPhoto', id: string, url: string }> }> } | null };

export type CreateBedMutationVariables = Exact<{
  yardId: Scalars['ID']['input'];
  input: CreateBedInput;
}>;


export type CreateBedMutation = { __typename?: 'Mutation', createBed: { __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, layoutUpdatedAt?: string | null, yard: { __typename?: 'Yard', id: string } } };

export type UpdateBedMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: UpdateBedInput;
}>;


export type UpdateBedMutation = { __typename?: 'Mutation', updateBed: { __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, layoutUpdatedAt?: string | null, yard: { __typename?: 'Yard', id: string } } };

export type DeleteBedMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeleteBedMutation = { __typename?: 'Mutation', deleteBed: boolean };

export type AddBedCommentMutationVariables = Exact<{
  bedId: Scalars['ID']['input'];
  body: Scalars['String']['input'];
}>;


export type AddBedCommentMutation = { __typename?: 'Mutation', addBedComment: { __typename?: 'BedComment', id: string } };

export type IrrigationLayerFieldsFragment = { __typename?: 'IrrigationLayer', id: string, featureCollection: unknown, updatedAt: string, updatedBy?: { __typename?: 'User', id: string, displayName: string } | null };

export type SaveIrrigationLayerMutationVariables = Exact<{
  homeId: Scalars['ID']['input'];
  featureCollection: Scalars['JSON']['input'];
  baseUpdatedAt?: InputMaybe<Scalars['DateTime']['input']>;
}>;


export type SaveIrrigationLayerMutation = { __typename?: 'Mutation', saveIrrigationLayer: { __typename?: 'IrrigationLayer', id: string, featureCollection: unknown, updatedAt: string, updatedBy?: { __typename?: 'User', id: string, displayName: string } | null } };

export type PlanNoteFieldsFragment = { __typename?: 'PlanNote', id: string, text: string, anchor: Array<number>, label: Array<number> };

export type CreatePlanNoteMutationVariables = Exact<{
  homeId: Scalars['ID']['input'];
  input: PlanNoteInput;
}>;


export type CreatePlanNoteMutation = { __typename?: 'Mutation', createPlanNote: { __typename?: 'PlanNote', id: string, text: string, anchor: Array<number>, label: Array<number> } };

export type UpdatePlanNoteMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: PlanNoteInput;
}>;


export type UpdatePlanNoteMutation = { __typename?: 'Mutation', updatePlanNote: { __typename?: 'PlanNote', id: string, text: string, anchor: Array<number>, label: Array<number> } };

export type DeletePlanNoteMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeletePlanNoteMutation = { __typename?: 'Mutation', deletePlanNote: boolean };

export type PlantingSummaryFragment = { __typename?: 'Planting', id: string, nickname?: string | null, quantity: number, status: PlantingStatus, datePlanted?: string | null, positions: unknown, species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, form?: PlantForm | null, nativeStatus?: NativeStatus | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, tags: Array<string> }, photos: Array<{ __typename?: 'PlantingPhoto', id: string, url: string }> };

export type PlacedPlantingFragment = { __typename?: 'Planting', id: string, nickname?: string | null, quantity: number, status: PlantingStatus, positions: unknown, species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, form?: PlantForm | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, matureSpreadCm?: number | null, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, moisture: MoistureExt } };

export type PlantingFieldsFragment = { __typename?: 'Planting', datePurchased?: string | null, source?: string | null, pricePaidCents?: number | null, maintenanceNotes?: string | null, id: string, nickname?: string | null, quantity: number, status: PlantingStatus, datePlanted?: string | null, positions: unknown, externalLinks: Array<{ __typename?: 'ExternalLink', label: string, url: string }>, bed: { __typename?: 'Bed', id: string, name: string, sunlight: Sunlight, moisture: Moisture }, photos: Array<{ __typename?: 'PlantingPhoto', id: string, url: string, caption?: string | null, takenAt?: string | null, createdAt: string }>, comments: Array<{ __typename?: 'PlantingComment', id: string, body: string, createdAt: string, author: { __typename?: 'User', id: string, displayName: string } }>, species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, form?: PlantForm | null, nativeStatus?: NativeStatus | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, tags: Array<string> } };

export type PlantingDetailQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type PlantingDetailQuery = { __typename?: 'Query', planting?: { __typename?: 'Planting', datePurchased?: string | null, source?: string | null, pricePaidCents?: number | null, maintenanceNotes?: string | null, id: string, nickname?: string | null, quantity: number, status: PlantingStatus, datePlanted?: string | null, positions: unknown, externalLinks: Array<{ __typename?: 'ExternalLink', label: string, url: string }>, bed: { __typename?: 'Bed', id: string, name: string, sunlight: Sunlight, moisture: Moisture }, photos: Array<{ __typename?: 'PlantingPhoto', id: string, url: string, caption?: string | null, takenAt?: string | null, createdAt: string }>, comments: Array<{ __typename?: 'PlantingComment', id: string, body: string, createdAt: string, author: { __typename?: 'User', id: string, displayName: string } }>, species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, form?: PlantForm | null, nativeStatus?: NativeStatus | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, tags: Array<string> } } | null };

export type SpeciesPickerQueryVariables = Exact<{
  search: Scalars['String']['input'];
}>;


export type SpeciesPickerQuery = { __typename?: 'Query', catalog: { __typename?: 'CatalogConnection', edges: Array<{ __typename?: 'CatalogEdge', node: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, form?: PlantForm | null, nativeStatus?: NativeStatus | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, tags: Array<string> } }> } };

export type CreatePlantingMutationVariables = Exact<{
  bedId: Scalars['ID']['input'];
  input: CreatePlantingInput;
}>;


export type CreatePlantingMutation = { __typename?: 'Mutation', createPlanting: { __typename?: 'Planting', datePurchased?: string | null, source?: string | null, pricePaidCents?: number | null, maintenanceNotes?: string | null, id: string, nickname?: string | null, quantity: number, status: PlantingStatus, datePlanted?: string | null, positions: unknown, externalLinks: Array<{ __typename?: 'ExternalLink', label: string, url: string }>, bed: { __typename?: 'Bed', id: string, name: string, sunlight: Sunlight, moisture: Moisture }, photos: Array<{ __typename?: 'PlantingPhoto', id: string, url: string, caption?: string | null, takenAt?: string | null, createdAt: string }>, comments: Array<{ __typename?: 'PlantingComment', id: string, body: string, createdAt: string, author: { __typename?: 'User', id: string, displayName: string } }>, species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, form?: PlantForm | null, nativeStatus?: NativeStatus | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, tags: Array<string> } } };

export type UpdatePlantingMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: UpdatePlantingInput;
}>;


export type UpdatePlantingMutation = { __typename?: 'Mutation', updatePlanting: { __typename?: 'Planting', datePurchased?: string | null, source?: string | null, pricePaidCents?: number | null, maintenanceNotes?: string | null, id: string, nickname?: string | null, quantity: number, status: PlantingStatus, datePlanted?: string | null, positions: unknown, externalLinks: Array<{ __typename?: 'ExternalLink', label: string, url: string }>, bed: { __typename?: 'Bed', id: string, name: string, sunlight: Sunlight, moisture: Moisture }, photos: Array<{ __typename?: 'PlantingPhoto', id: string, url: string, caption?: string | null, takenAt?: string | null, createdAt: string }>, comments: Array<{ __typename?: 'PlantingComment', id: string, body: string, createdAt: string, author: { __typename?: 'User', id: string, displayName: string } }>, species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, form?: PlantForm | null, nativeStatus?: NativeStatus | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, tags: Array<string> } } };

export type DeletePlantingMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeletePlantingMutation = { __typename?: 'Mutation', deletePlanting: boolean };

export type AddPlantingCommentMutationVariables = Exact<{
  plantingId: Scalars['ID']['input'];
  body: Scalars['String']['input'];
}>;


export type AddPlantingCommentMutation = { __typename?: 'Mutation', addPlantingComment: { __typename?: 'PlantingComment', id: string } };

export type AddPlantingPhotoMutationVariables = Exact<{
  plantingId: Scalars['ID']['input'];
  input: PlantingPhotoInput;
}>;


export type AddPlantingPhotoMutation = { __typename?: 'Mutation', addPlantingPhoto: { __typename?: 'PlantingPhoto', id: string } };

export type DeletePlantingPhotoMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeletePlantingPhotoMutation = { __typename?: 'Mutation', deletePlantingPhoto: boolean };

export type SaveBedLayoutMutationVariables = Exact<{
  bedId: Scalars['ID']['input'];
  plantings: Array<PlantingPositionsInput> | PlantingPositionsInput;
  baseLayoutUpdatedAt?: InputMaybe<Scalars['DateTime']['input']>;
}>;


export type SaveBedLayoutMutation = { __typename?: 'Mutation', saveBedLayout: { __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, layoutUpdatedAt?: string | null, yard: { __typename?: 'Yard', id: string } } };

export type SiteLayerFieldsFragment = { __typename?: 'SiteLayer', id: string, featureCollection: unknown, updatedAt: string, updatedBy?: { __typename?: 'User', id: string, displayName: string } | null };

export type SaveSiteLayerMutationVariables = Exact<{
  homeId: Scalars['ID']['input'];
  featureCollection: Scalars['JSON']['input'];
  baseUpdatedAt?: InputMaybe<Scalars['DateTime']['input']>;
}>;


export type SaveSiteLayerMutation = { __typename?: 'Mutation', saveSiteLayer: { __typename?: 'SiteLayer', id: string, featureCollection: unknown, updatedAt: string, updatedBy?: { __typename?: 'User', id: string, displayName: string } | null } };

export type CreateYardMutationVariables = Exact<{
  homeId: Scalars['ID']['input'];
  input: CreateYardInput;
}>;


export type CreateYardMutation = { __typename?: 'Mutation', createYard: { __typename?: 'Yard', id: string, name: string, location: YardLocation, description?: string | null, sortOrder: number, beds: Array<{ __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, layoutUpdatedAt?: string | null, plantings: Array<{ __typename?: 'Planting', id: string, nickname?: string | null, quantity: number, status: PlantingStatus, positions: unknown, species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, form?: PlantForm | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, matureSpreadCm?: number | null, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, moisture: MoistureExt } }>, yard: { __typename?: 'Yard', id: string } }> } };

export type UpdateYardMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: UpdateYardInput;
}>;


export type UpdateYardMutation = { __typename?: 'Mutation', updateYard: { __typename?: 'Yard', id: string, name: string, location: YardLocation, description?: string | null, sortOrder: number, beds: Array<{ __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, layoutUpdatedAt?: string | null, plantings: Array<{ __typename?: 'Planting', id: string, nickname?: string | null, quantity: number, status: PlantingStatus, positions: unknown, species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, form?: PlantForm | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, matureSpreadCm?: number | null, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, moisture: MoistureExt } }>, yard: { __typename?: 'Yard', id: string } }> } };

export type DeleteYardMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeleteYardMutation = { __typename?: 'Mutation', deleteYard: boolean };

export type LoginMutationVariables = Exact<{
  input: LoginInput;
}>;


export type LoginMutation = { __typename?: 'Mutation', login: { __typename?: 'AuthPayload', token: string, user: { __typename?: 'User', id: string, email: string, displayName: string } } };

export type CatalogSpeciesSummaryFragment = { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, form?: PlantForm | null, nativeStatus?: NativeStatus | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, tags: Array<string> };

export type CatalogSpeciesFieldsFragment = { __typename?: 'CatalogSpecies', description?: string | null, nativeRange?: string | null, plantingCount: number, updatedAt: string, id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, form?: PlantForm | null, nativeStatus?: NativeStatus | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, tags: Array<string>, externalLinks: Array<{ __typename?: 'ExternalLink', label: string, url: string }> };

export type CatalogQueryVariables = Exact<{
  filter?: InputMaybe<CatalogFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type CatalogQuery = { __typename?: 'Query', catalog: { __typename?: 'CatalogConnection', totalCount: number, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null }, edges: Array<{ __typename?: 'CatalogEdge', cursor: string, node: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, form?: PlantForm | null, nativeStatus?: NativeStatus | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, tags: Array<string> } }> } };

export type CatalogTagsQueryVariables = Exact<{ [key: string]: never; }>;


export type CatalogTagsQuery = { __typename?: 'Query', catalogTags: Array<string> };

export type CatalogSpeciesQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type CatalogSpeciesQuery = { __typename?: 'Query', catalogSpecies?: { __typename?: 'CatalogSpecies', description?: string | null, nativeRange?: string | null, plantingCount: number, updatedAt: string, id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, form?: PlantForm | null, nativeStatus?: NativeStatus | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, tags: Array<string>, externalLinks: Array<{ __typename?: 'ExternalLink', label: string, url: string }> } | null };

export type CreateCatalogSpeciesMutationVariables = Exact<{
  input: CreateCatalogSpeciesInput;
}>;


export type CreateCatalogSpeciesMutation = { __typename?: 'Mutation', createCatalogSpecies: { __typename?: 'CatalogSpecies', description?: string | null, nativeRange?: string | null, plantingCount: number, updatedAt: string, id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, form?: PlantForm | null, nativeStatus?: NativeStatus | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, tags: Array<string>, externalLinks: Array<{ __typename?: 'ExternalLink', label: string, url: string }> } };

export type UpdateCatalogSpeciesMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: UpdateCatalogSpeciesInput;
}>;


export type UpdateCatalogSpeciesMutation = { __typename?: 'Mutation', updateCatalogSpecies: { __typename?: 'CatalogSpecies', description?: string | null, nativeRange?: string | null, plantingCount: number, updatedAt: string, id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, form?: PlantForm | null, nativeStatus?: NativeStatus | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, tags: Array<string>, externalLinks: Array<{ __typename?: 'ExternalLink', label: string, url: string }> } };

export type DeleteCatalogSpeciesMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeleteCatalogSpeciesMutation = { __typename?: 'Mutation', deleteCatalogSpecies: boolean };

export type HomeSummaryFragment = { __typename?: 'Home', id: string, name: string, address: string, notes?: string | null, myRole?: MemberRole | null };

export type YardFieldsFragment = { __typename?: 'Yard', id: string, name: string, location: YardLocation, description?: string | null, sortOrder: number, beds: Array<{ __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, layoutUpdatedAt?: string | null, plantings: Array<{ __typename?: 'Planting', id: string, nickname?: string | null, quantity: number, status: PlantingStatus, positions: unknown, species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, form?: PlantForm | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, matureSpreadCm?: number | null, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, moisture: MoistureExt } }>, yard: { __typename?: 'Yard', id: string } }> };

export type HomesQueryVariables = Exact<{ [key: string]: never; }>;


export type HomesQuery = { __typename?: 'Query', homes: Array<{ __typename?: 'Home', parcelGeoJson?: unknown | null, id: string, name: string, address: string, notes?: string | null, myRole?: MemberRole | null, yards: Array<{ __typename?: 'Yard', id: string, name: string }> }> };

export type HomeQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type HomeQuery = { __typename?: 'Query', home?: { __typename?: 'Home', parcelGeoJson?: unknown | null, id: string, name: string, address: string, notes?: string | null, myRole?: MemberRole | null, irrigationLayer?: { __typename?: 'IrrigationLayer', id: string, featureCollection: unknown, updatedAt: string, updatedBy?: { __typename?: 'User', id: string, displayName: string } | null } | null, siteLayer?: { __typename?: 'SiteLayer', id: string, featureCollection: unknown, updatedAt: string, updatedBy?: { __typename?: 'User', id: string, displayName: string } | null } | null, planNotes: Array<{ __typename?: 'PlanNote', id: string, text: string, anchor: Array<number>, label: Array<number> }>, yards: Array<{ __typename?: 'Yard', id: string, name: string, location: YardLocation, description?: string | null, sortOrder: number, beds: Array<{ __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, layoutUpdatedAt?: string | null, plantings: Array<{ __typename?: 'Planting', id: string, nickname?: string | null, quantity: number, status: PlantingStatus, positions: unknown, species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, form?: PlantForm | null, bloomColor?: BloomColor | null, symbolPattern?: SymbolPattern | null, symbolColor?: string | null, matureSpreadCm?: number | null, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, moisture: MoistureExt } }>, yard: { __typename?: 'Yard', id: string } }> }> } | null };

export type CreateHomeMutationVariables = Exact<{
  input: CreateHomeInput;
}>;


export type CreateHomeMutation = { __typename?: 'Mutation', createHome: { __typename?: 'Home', id: string, name: string, address: string, notes?: string | null, myRole?: MemberRole | null } };

export type UpdateHomeMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: UpdateHomeInput;
}>;


export type UpdateHomeMutation = { __typename?: 'Mutation', updateHome: { __typename?: 'Home', id: string, name: string, address: string, notes?: string | null, myRole?: MemberRole | null } };

export type DeleteHomeMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeleteHomeMutation = { __typename?: 'Mutation', deleteHome: boolean };

export type ImportParcelMutationVariables = Exact<{
  homeId: Scalars['ID']['input'];
  geoJson: Scalars['String']['input'];
}>;


export type ImportParcelMutation = { __typename?: 'Mutation', importParcel: { __typename?: 'Home', id: string, parcelGeoJson?: unknown | null, updatedAt: string } };

export type ReportHomesQueryVariables = Exact<{ [key: string]: never; }>;


export type ReportHomesQuery = { __typename?: 'Query', homes: Array<{ __typename?: 'Home', id: string, name: string }> };

export type ReportPlantingPlaceFragment = { __typename?: 'Planting', id: string, quantity: number, bed: { __typename?: 'Bed', id: string, name: string, yard: { __typename?: 'Yard', id: string, name: string, home: { __typename?: 'Home', id: string, name: string } } } };

export type PurchaseHistoryQueryVariables = Exact<{
  filter?: InputMaybe<PurchaseHistoryFilter>;
}>;


export type PurchaseHistoryQuery = { __typename?: 'Query', purchaseHistory: Array<{ __typename?: 'Planting', datePurchased?: string | null, source?: string | null, pricePaidCents?: number | null, status: PlantingStatus, nickname?: string | null, id: string, quantity: number, species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string }, bed: { __typename?: 'Bed', id: string, name: string, yard: { __typename?: 'Yard', id: string, name: string, home: { __typename?: 'Home', id: string, name: string } } } }> };

export type BedSummaryQueryVariables = Exact<{
  homeId: Scalars['ID']['input'];
}>;


export type BedSummaryQuery = { __typename?: 'Query', bedSummary: Array<{ __typename?: 'BedSummary', plantedCount: number, plannedCount: number, removedCount: number, plantCount: number, speciesCount: number, totalSpentCents: number, bed: { __typename?: 'Bed', id: string, name: string, sunlight: Sunlight, moisture: Moisture, yard: { __typename?: 'Yard', id: string, name: string } } }> };

export type CrossHomeCandidatesQueryVariables = Exact<{
  sourceHomeId: Scalars['ID']['input'];
  targetHomeId: Scalars['ID']['input'];
}>;


export type CrossHomeCandidatesQuery = { __typename?: 'Query', crossHomeCandidates: Array<{ __typename?: 'CrossHomeCandidate', species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null }, sourcePlantings: Array<{ __typename?: 'Planting', id: string, quantity: number, bed: { __typename?: 'Bed', id: string, name: string, yard: { __typename?: 'Yard', id: string, name: string, home: { __typename?: 'Home', id: string, name: string } } } }>, fittingBeds: Array<{ __typename?: 'Bed', id: string, name: string, sunlight: Sunlight, moisture: Moisture, yard: { __typename?: 'Yard', id: string, name: string } }> }> };

export type MaintenanceCalendarQueryVariables = Exact<{
  homeId?: InputMaybe<Scalars['ID']['input']>;
}>;


export type MaintenanceCalendarQuery = { __typename?: 'Query', maintenanceCalendar: Array<{ __typename?: 'MaintenanceItem', month: number, task: MaintenanceTask, detail: string, species: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string }, plantings: Array<{ __typename?: 'Planting', status: PlantingStatus, maintenanceNotes?: string | null, id: string, quantity: number, bed: { __typename?: 'Bed', id: string, name: string, yard: { __typename?: 'Yard', id: string, name: string, home: { __typename?: 'Home', id: string, name: string } } } }> }> };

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
    ${CatalogSpeciesSummaryFragmentDoc}`;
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
    ${PlantingSummaryFragmentDoc}`;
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
    ${CatalogSpeciesSummaryFragmentDoc}`;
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
    ${BedFieldsFragmentDoc}
${PlacedPlantingFragmentDoc}`;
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
${PlantingSummaryFragmentDoc}`;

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
    ${PlantingFieldsFragmentDoc}`;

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
    ${PlantingFieldsFragmentDoc}`;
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
    ${PlantingFieldsFragmentDoc}`;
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
    ${YardFieldsFragmentDoc}`;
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
    ${YardFieldsFragmentDoc}`;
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
export const LoginDocument = gql`
    mutation Login($input: LoginInput!) {
  login(input: $input) {
    token
    user {
      id
      email
      displayName
    }
  }
}
    `;
export type LoginMutationFn = Apollo.MutationFunction<LoginMutation, LoginMutationVariables>;

/**
 * __useLoginMutation__
 *
 * To run a mutation, you first call `useLoginMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useLoginMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [loginMutation, { data, loading, error }] = useLoginMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useLoginMutation(baseOptions?: Apollo.MutationHookOptions<LoginMutation, LoginMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<LoginMutation, LoginMutationVariables>(LoginDocument, options);
      }
export type LoginMutationHookResult = ReturnType<typeof useLoginMutation>;
export type LoginMutationResult = Apollo.MutationResult<LoginMutation>;
export type LoginMutationOptions = Apollo.BaseMutationOptions<LoginMutation, LoginMutationVariables>;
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
    ${CatalogSpeciesFieldsFragmentDoc}`;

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
    ${CatalogSpeciesFieldsFragmentDoc}`;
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
    ${CatalogSpeciesFieldsFragmentDoc}`;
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
${YardFieldsFragmentDoc}`;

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