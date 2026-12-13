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
  moisture: Moisture;
  name: Scalars['String']['output'];
  sortOrder: Scalars['Int']['output'];
  sunlight: Sunlight;
  updatedAt: Scalars['DateTime']['output'];
  yard: Yard;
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
  /** Species with this moisture, plus VARIABLE species (which tolerate a range). */
  moisture?: InputMaybe<MoistureExt>;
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
  /** 1–12; earlier than bloomMonthStart when bloom spans the new year. */
  bloomMonthEnd?: Maybe<Scalars['Int']['output']>;
  /** 1–12 */
  bloomMonthStart?: Maybe<Scalars['Int']['output']>;
  commonName: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  description?: Maybe<Scalars['String']['output']>;
  externalLinks: Array<ExternalLink>;
  id: Scalars['ID']['output'];
  matureHeightCm?: Maybe<Scalars['Int']['output']>;
  /** Mature width (crown or clump diameter), for sizing the plant on the map. */
  matureSpreadCm?: Maybe<Scalars['Int']['output']>;
  moisture: MoistureExt;
  nativeRange?: Maybe<Scalars['String']['output']>;
  scientificName: Scalars['String']['output'];
  sunlight: SunlightExt;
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
  /** 1–12; may be before bloomMonthStart for winter bloom. */
  bloomMonthEnd?: InputMaybe<Scalars['Int']['input']>;
  /** 1–12; set with bloomMonthEnd, or clear both. */
  bloomMonthStart?: InputMaybe<Scalars['Int']['input']>;
  commonName: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  /** Replaces the full list. */
  externalLinks?: InputMaybe<Array<ExternalLinkInput>>;
  matureHeightCm?: InputMaybe<Scalars['Int']['input']>;
  matureSpreadCm?: InputMaybe<Scalars['Int']['input']>;
  moisture: MoistureExt;
  nativeRange?: InputMaybe<Scalars['String']['input']>;
  /** Must be unique in the catalog. */
  scientificName: Scalars['String']['input'];
  sunlight: SunlightExt;
  /** Normalized to lowercase-hyphenated and de-duplicated. */
  tags?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type CreateHomeInput = {
  address: Scalars['String']['input'];
  name: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
};

export type CreateYardInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  location: YardLocation;
  name: Scalars['String']['input'];
  /** Defaults to after the last yard in the home. */
  sortOrder?: InputMaybe<Scalars['Int']['input']>;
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
  members: Array<HomeMember>;
  /** The current user's role on this home. */
  myRole?: Maybe<MemberRole>;
  name: Scalars['String']['output'];
  notes?: Maybe<Scalars['String']['output']>;
  parcelGeoJson?: Maybe<Scalars['JSON']['output']>;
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

export type LoginInput = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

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
  createBed: Bed;
  createCatalogSpecies: CatalogSpecies;
  createHome: Home;
  createYard: Yard;
  deleteBed: Scalars['Boolean']['output'];
  deleteHome: Scalars['Boolean']['output'];
  deleteYard: Scalars['Boolean']['output'];
  /** Replace the home's parcel boundary from GeoJSON text (FeatureCollection, Feature, or Polygon/MultiPolygon in WGS 84). */
  importParcel: Home;
  login: AuthPayload;
  register: AuthPayload;
  updateBed: Bed;
  updateCatalogSpecies: CatalogSpecies;
  updateHome: Home;
  updateYard: Yard;
};


/** Root mutation type */
export type MutationAddBedCommentArgs = {
  bedId: Scalars['ID']['input'];
  body: Scalars['String']['input'];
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
export type MutationCreateYardArgs = {
  homeId: Scalars['ID']['input'];
  input: CreateYardInput;
};


/** Root mutation type */
export type MutationDeleteBedArgs = {
  id: Scalars['ID']['input'];
};


/** Root mutation type */
export type MutationDeleteHomeArgs = {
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
export type MutationUpdateYardArgs = {
  id: Scalars['ID']['input'];
  input: UpdateYardInput;
};

export type PageInfo = {
  __typename?: 'PageInfo';
  endCursor?: Maybe<Scalars['String']['output']>;
  hasNextPage: Scalars['Boolean']['output'];
  hasPreviousPage: Scalars['Boolean']['output'];
  startCursor?: Maybe<Scalars['String']['output']>;
};

/** Root query type */
export type Query = {
  __typename?: 'Query';
  bed?: Maybe<Bed>;
  /** Browse and search the shared species catalog, sorted by common name. */
  catalog: CatalogConnection;
  catalogSpecies?: Maybe<CatalogSpecies>;
  /** Every tag used in the catalog, alphabetically, for filter pickers. */
  catalogTags: Array<Scalars['String']['output']>;
  home?: Maybe<Home>;
  /** Homes the current user is a member of. */
  homes: Array<Home>;
  /** Returns the currently authenticated user, or null. */
  me?: Maybe<User>;
};


/** Root query type */
export type QueryBedArgs = {
  id: Scalars['ID']['input'];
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
export type QueryHomeArgs = {
  id: Scalars['ID']['input'];
};

export type RegisterInput = {
  displayName: Scalars['String']['input'];
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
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
  /** 1–12; may be before bloomMonthStart for winter bloom. */
  bloomMonthEnd?: InputMaybe<Scalars['Int']['input']>;
  /** 1–12; set with bloomMonthEnd, or clear both. */
  bloomMonthStart?: InputMaybe<Scalars['Int']['input']>;
  commonName?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  /** Replaces the full list. */
  externalLinks?: InputMaybe<Array<ExternalLinkInput>>;
  matureHeightCm?: InputMaybe<Scalars['Int']['input']>;
  matureSpreadCm?: InputMaybe<Scalars['Int']['input']>;
  moisture?: InputMaybe<MoistureExt>;
  nativeRange?: InputMaybe<Scalars['String']['input']>;
  /** Must be unique in the catalog. */
  scientificName?: InputMaybe<Scalars['String']['input']>;
  sunlight?: InputMaybe<SunlightExt>;
  /** Normalized to lowercase-hyphenated and de-duplicated. */
  tags?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type UpdateHomeInput = {
  address?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  notes?: InputMaybe<Scalars['String']['input']>;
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

export type BedFieldsFragment = { __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, yard: { __typename?: 'Yard', id: string } };

export type BedDetailQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type BedDetailQuery = { __typename?: 'Query', bed?: { __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, yard: { __typename?: 'Yard', id: string, name: string }, comments: Array<{ __typename?: 'BedComment', id: string, body: string, createdAt: string, author: { __typename?: 'User', id: string, displayName: string } }> } | null };

export type CreateBedMutationVariables = Exact<{
  yardId: Scalars['ID']['input'];
  input: CreateBedInput;
}>;


export type CreateBedMutation = { __typename?: 'Mutation', createBed: { __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, yard: { __typename?: 'Yard', id: string } } };

export type UpdateBedMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: UpdateBedInput;
}>;


export type UpdateBedMutation = { __typename?: 'Mutation', updateBed: { __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, yard: { __typename?: 'Yard', id: string } } };

export type DeleteBedMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeleteBedMutation = { __typename?: 'Mutation', deleteBed: boolean };

export type AddBedCommentMutationVariables = Exact<{
  bedId: Scalars['ID']['input'];
  body: Scalars['String']['input'];
}>;


export type AddBedCommentMutation = { __typename?: 'Mutation', addBedComment: { __typename?: 'BedComment', id: string } };

export type CreateYardMutationVariables = Exact<{
  homeId: Scalars['ID']['input'];
  input: CreateYardInput;
}>;


export type CreateYardMutation = { __typename?: 'Mutation', createYard: { __typename?: 'Yard', id: string, name: string, location: YardLocation, description?: string | null, sortOrder: number, beds: Array<{ __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, yard: { __typename?: 'Yard', id: string } }> } };

export type UpdateYardMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: UpdateYardInput;
}>;


export type UpdateYardMutation = { __typename?: 'Mutation', updateYard: { __typename?: 'Yard', id: string, name: string, location: YardLocation, description?: string | null, sortOrder: number, beds: Array<{ __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, yard: { __typename?: 'Yard', id: string } }> } };

export type DeleteYardMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeleteYardMutation = { __typename?: 'Mutation', deleteYard: boolean };

export type LoginMutationVariables = Exact<{
  input: LoginInput;
}>;


export type LoginMutation = { __typename?: 'Mutation', login: { __typename?: 'AuthPayload', token: string, user: { __typename?: 'User', id: string, email: string, displayName: string } } };

export type CatalogSpeciesSummaryFragment = { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, tags: Array<string> };

export type CatalogSpeciesFieldsFragment = { __typename?: 'CatalogSpecies', description?: string | null, nativeRange?: string | null, updatedAt: string, id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, tags: Array<string>, externalLinks: Array<{ __typename?: 'ExternalLink', label: string, url: string }> };

export type CatalogQueryVariables = Exact<{
  filter?: InputMaybe<CatalogFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type CatalogQuery = { __typename?: 'Query', catalog: { __typename?: 'CatalogConnection', totalCount: number, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null }, edges: Array<{ __typename?: 'CatalogEdge', cursor: string, node: { __typename?: 'CatalogSpecies', id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, tags: Array<string> } }> } };

export type CatalogTagsQueryVariables = Exact<{ [key: string]: never; }>;


export type CatalogTagsQuery = { __typename?: 'Query', catalogTags: Array<string> };

export type CatalogSpeciesQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type CatalogSpeciesQuery = { __typename?: 'Query', catalogSpecies?: { __typename?: 'CatalogSpecies', description?: string | null, nativeRange?: string | null, updatedAt: string, id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, tags: Array<string>, externalLinks: Array<{ __typename?: 'ExternalLink', label: string, url: string }> } | null };

export type CreateCatalogSpeciesMutationVariables = Exact<{
  input: CreateCatalogSpeciesInput;
}>;


export type CreateCatalogSpeciesMutation = { __typename?: 'Mutation', createCatalogSpecies: { __typename?: 'CatalogSpecies', description?: string | null, nativeRange?: string | null, updatedAt: string, id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, tags: Array<string>, externalLinks: Array<{ __typename?: 'ExternalLink', label: string, url: string }> } };

export type UpdateCatalogSpeciesMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: UpdateCatalogSpeciesInput;
}>;


export type UpdateCatalogSpeciesMutation = { __typename?: 'Mutation', updateCatalogSpecies: { __typename?: 'CatalogSpecies', description?: string | null, nativeRange?: string | null, updatedAt: string, id: string, commonName: string, scientificName: string, sunlight: SunlightExt, moisture: MoistureExt, bloomMonthStart?: number | null, bloomMonthEnd?: number | null, matureHeightCm?: number | null, matureSpreadCm?: number | null, tags: Array<string>, externalLinks: Array<{ __typename?: 'ExternalLink', label: string, url: string }> } };

export type HomeSummaryFragment = { __typename?: 'Home', id: string, name: string, address: string, notes?: string | null, myRole?: MemberRole | null };

export type YardFieldsFragment = { __typename?: 'Yard', id: string, name: string, location: YardLocation, description?: string | null, sortOrder: number, beds: Array<{ __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, yard: { __typename?: 'Yard', id: string } }> };

export type HomesQueryVariables = Exact<{ [key: string]: never; }>;


export type HomesQuery = { __typename?: 'Query', homes: Array<{ __typename?: 'Home', parcelGeoJson?: unknown | null, id: string, name: string, address: string, notes?: string | null, myRole?: MemberRole | null, yards: Array<{ __typename?: 'Yard', id: string, name: string }> }> };

export type HomeQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type HomeQuery = { __typename?: 'Query', home?: { __typename?: 'Home', parcelGeoJson?: unknown | null, id: string, name: string, address: string, notes?: string | null, myRole?: MemberRole | null, yards: Array<{ __typename?: 'Yard', id: string, name: string, location: YardLocation, description?: string | null, sortOrder: number, beds: Array<{ __typename?: 'Bed', id: string, name: string, description?: string | null, sunlight: Sunlight, moisture: Moisture, sortOrder: number, geometry?: unknown | null, yard: { __typename?: 'Yard', id: string } }> }> } | null };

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
  tags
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
  yard {
    id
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
  }
}
    ${BedFieldsFragmentDoc}`;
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
  }
}
    ${BedFieldsFragmentDoc}`;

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
    yards {
      ...YardFields
    }
  }
}
    ${HomeSummaryFragmentDoc}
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