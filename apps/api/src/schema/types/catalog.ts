import type { CatalogSpecies } from "@prisma/client";
import { builder } from "../builder";
import { BloomColorEnum, MoistureExtEnum, NativeStatusEnum, PlantFormEnum, SunlightExtEnum, SymbolPatternEnum } from "../enums";
import { PageInfoRef, type PageInfoShape } from "./pageInfo";

export interface ExternalLinkShape {
  label: string;
  url: string;
}

export const ExternalLinkRef = builder.objectRef<ExternalLinkShape>("ExternalLink").implement({
  fields: (t) => ({
    label: t.exposeString("label"),
    url: t.exposeString("url"),
  }),
});

export const CatalogSpeciesRef = builder.prismaObject("CatalogSpecies", {
  description: "A plant species in the shared catalog.",
  fields: (t) => ({
    id: t.exposeID("id"),
    commonName: t.exposeString("commonName"),
    scientificName: t.exposeString("scientificName"),
    description: t.exposeString("description", { nullable: true }),
    nativeRange: t.exposeString("nativeRange", { nullable: true }),
    sunlight: t.expose("sunlight", { type: SunlightExtEnum }),
    moisture: t.expose("moisture", { type: MoistureExtEnum }),
    bloomMonthStart: t.exposeInt("bloomMonthStart", { nullable: true, description: "1–12" }),
    bloomMonthEnd: t.exposeInt("bloomMonthEnd", {
      nullable: true,
      description: "1–12; earlier than bloomMonthStart when bloom spans the new year.",
    }),
    matureHeightCm: t.exposeInt("matureHeightCm", { nullable: true }),
    matureSpreadCm: t.exposeInt("matureSpreadCm", {
      nullable: true,
      description: "Mature width (crown or clump diameter), for sizing the plant on the map.",
    }),
    form: t.expose("form", { type: PlantFormEnum, nullable: true }),
    nativeStatus: t.expose("nativeStatus", { type: NativeStatusEnum, nullable: true }),
    bloomColor: t.expose("bloomColor", {
      type: BloomColorEnum,
      nullable: true,
      description: "Null for plants grown for foliage or with inconspicuous flowers.",
    }),
    symbolPattern: t.expose("symbolPattern", {
      type: SymbolPatternEnum,
      nullable: true,
      description: "Plan-symbol override; null means chosen automatically.",
    }),
    symbolColor: t.exposeString("symbolColor", {
      nullable: true,
      description: "Plan-symbol color override as #rrggbb; null means bloom or foliage color.",
    }),
    tags: t.exposeStringList("tags"),
    externalLinks: t.field({
      type: [ExternalLinkRef],
      resolve: (species) => (Array.isArray(species.externalLinks) ? species.externalLinks : []) as unknown as ExternalLinkShape[],
    }),
    plantingCount: t.relationCount("plantings", {
      description: "Plantings of this species across all homes; it can't be deleted while this is above zero.",
    }),
    createdAt: t.expose("createdAt", { type: "DateTime" }),
    updatedAt: t.expose("updatedAt", { type: "DateTime" }),
  }),
});

export interface CatalogEdgeShape {
  node: CatalogSpecies;
  cursor: string;
}

export interface CatalogConnectionShape {
  edges: CatalogEdgeShape[];
  pageInfo: PageInfoShape;
  totalCount: number;
}

const CatalogEdgeRef = builder.objectRef<CatalogEdgeShape>("CatalogEdge").implement({
  fields: (t) => ({
    node: t.field({ type: CatalogSpeciesRef, resolve: (edge) => edge.node }),
    cursor: t.exposeString("cursor"),
  }),
});

export const CatalogConnectionRef = builder.objectRef<CatalogConnectionShape>("CatalogConnection").implement({
  fields: (t) => ({
    edges: t.field({ type: [CatalogEdgeRef], resolve: (c) => c.edges }),
    pageInfo: t.field({ type: PageInfoRef, resolve: (c) => c.pageInfo }),
    totalCount: t.exposeInt("totalCount", { description: "Matches across all pages." }),
  }),
});
