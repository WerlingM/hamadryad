/**
 * @file GraphQL types for plantings, and their comments and photos.
 */

import { builder } from "../builder";
import { PlantingStatusEnum } from "../enums";
import { ExternalLinkRef, type ExternalLinkShape } from "./catalog";
import { signedPhotoUrl } from "../../lib/photoUrls";

export const PlantingFilter = builder.inputType("PlantingFilter", {
  fields: (t) => ({
    status: t.field({ type: PlantingStatusEnum }),
    speciesId: t.id(),
  }),
});

export const PlantingRef = builder.prismaObject("Planting", {
  description: "A catalog species growing (or planned) in a bed.",
  fields: (t) => ({
    id: t.exposeID("id"),
    bed: t.relation("bed"),
    species: t.relation("species"),
    nickname: t.exposeString("nickname", { nullable: true }),
    datePurchased: t.expose("datePurchased", { type: "Date", nullable: true }),
    datePlanted: t.expose("datePlanted", { type: "Date", nullable: true }),
    source: t.exposeString("source", { nullable: true, description: "Where it came from, e.g. a nursery." }),
    pricePaidCents: t.exposeInt("pricePaidCents", {
      nullable: true,
      description: "Total paid for this planting (all `quantity` plants), in cents.",
    }),
    quantity: t.exposeInt("quantity", { description: "Number of plants; equals positions' length while any are placed." }),
    positions: t.field({
      type: "JSON",
      description: "Where each plant stands on the map, as [[longitude, latitude], …]; empty when not placed.",
      resolve: (planting, _args, ctx) => ctx.loaders.plantingPositions.load(planting.id),
    }),
    status: t.expose("status", { type: PlantingStatusEnum }),
    maintenanceNotes: t.exposeString("maintenanceNotes", { nullable: true }),
    externalLinks: t.field({
      type: [ExternalLinkRef],
      resolve: (planting) =>
        (Array.isArray(planting.externalLinks) ? planting.externalLinks : []) as unknown as ExternalLinkShape[],
    }),
    photos: t.relation("photos", { description: "Oldest first.", query: { orderBy: { createdAt: "asc" } } }),
    comments: t.relation("comments", { description: "Comment log, newest first.", query: { orderBy: { createdAt: "desc" } } }),
    createdAt: t.expose("createdAt", { type: "DateTime" }),
    updatedAt: t.expose("updatedAt", { type: "DateTime" }),
  }),
});

builder.prismaObject("PlantingComment", {
  fields: (t) => ({
    id: t.exposeID("id"),
    body: t.exposeString("body"),
    author: t.relation("author"),
    createdAt: t.expose("createdAt", { type: "DateTime" }),
  }),
});

builder.prismaObject("PlantingPhoto", {
  fields: (t) => ({
    id: t.exposeID("id"),
    url: t.string({
      description: "Signed URL for the image, valid until the end of the next UTC day.",
      select: { storagePath: true },
      resolve: (photo) => signedPhotoUrl(photo.storagePath),
    }),
    caption: t.exposeString("caption", { nullable: true }),
    takenAt: t.expose("takenAt", { type: "Date", nullable: true }),
    uploadedBy: t.relation("uploadedBy"),
    createdAt: t.expose("createdAt", { type: "DateTime" }),
  }),
});
