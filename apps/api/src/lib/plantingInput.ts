/**
 * @file Validation for plantings, their comments and photos.
 */

import { z } from "zod";
import { PlantingStatus } from "@prisma/client";
import { externalLink, optionalText } from "./catalogInput";

/** The Date scalar parses to a Date; null clears the field. */
const date = z.date({ error: "must be a date" }).nullable().optional();

const fields = {
  speciesId: z.guid("must be a catalog species"),
  nickname: optionalText(200),
  datePurchased: date,
  datePlanted: date,
  source: optionalText(200),
  pricePaidCents: z.number().int().min(0, "can't be negative").max(100_000_000, "is too large").nullable().optional(),
  quantity: z.number().int().min(1, "must be at least 1").max(10_000),
  status: z.nativeEnum(PlantingStatus),
  maintenanceNotes: optionalText(10000),
  externalLinks: z.array(externalLink).max(20),
};

export const createPlantingSchema = z.object({
  ...fields,
  quantity: fields.quantity.default(1),
  status: fields.status.default("PLANTED"),
  externalLinks: fields.externalLinks.default([]),
});

export const updatePlantingSchema = z.object({
  ...fields,
  speciesId: fields.speciesId.optional(),
  quantity: fields.quantity.optional(),
  status: fields.status.optional(),
  externalLinks: fields.externalLinks.optional(),
});

export const commentSchema = z.string().trim().min(1, "Comment is empty").max(5000);

export const photoSchema = z.object({
  storagePath: z.string(),
  caption: optionalText(500),
  takenAt: date,
});
