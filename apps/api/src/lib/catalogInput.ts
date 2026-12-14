import { z } from "zod";
import { BloomColor, MoistureExt, NativeStatus, PlantForm, SunlightExt, SymbolPattern } from "@prisma/client";

/** Lowercase, trim, hyphenate spaces, and de-duplicate tags ("Deer Resistant" -> "deer-resistant"). */
export function normalizeTags(tags: string[]): string[] {
  const clean = tags.map((tag) => tag.trim().toLowerCase().replace(/\s+/g, "-")).filter(Boolean);
  return [...new Set(clean)];
}

const month = z.number().int().min(1, "must be 1–12").max(12, "must be 1–12");
/** A plant dimension in whole centimeters, up to 100 m. */
const lengthCm = z
  .number()
  .int()
  .min(1, "must be positive")
  .max(10000, "must be 100 m (328 ft) or less")
  .nullable()
  .optional();
export const optionalText = (max: number) => z.string().trim().max(max).nullable().optional().transform((v) => v || null);

const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-f]{6}$/i, "must be a color like #3a7d44")
  .transform((c) => c.toLowerCase())
  .nullable()
  .optional();

export const externalLink = z.object({
  label: z.string().trim().min(1, "is required").max(100),
  url: z
    .string()
    .trim()
    .url("must be a valid URL")
    .refine((u) => /^https?:\/\//i.test(u), "must start with http:// or https://"),
});

const fields = {
  commonName: z.string().trim().min(1, "is required").max(200),
  scientificName: z.string().trim().min(1, "is required").max(200),
  description: optionalText(10000),
  nativeRange: optionalText(1000),
  sunlight: z.nativeEnum(SunlightExt),
  moisture: z.nativeEnum(MoistureExt),
  bloomMonthStart: month.nullable().optional(),
  bloomMonthEnd: month.nullable().optional(),
  matureHeightCm: lengthCm,
  matureSpreadCm: lengthCm,
  form: z.nativeEnum(PlantForm).nullable().optional(),
  nativeStatus: z.nativeEnum(NativeStatus).nullable().optional(),
  bloomColor: z.nativeEnum(BloomColor).nullable().optional(),
  symbolPattern: z.nativeEnum(SymbolPattern).nullable().optional(),
  symbolColor: hexColor,
  tags: z.array(z.string().max(50)).max(30).transform(normalizeTags),
  externalLinks: z.array(externalLink).max(20),
};

/** A bloom window is set (or cleared) as a pair: both months given, both numbers or both null. */
const bloomPair = ({ bloomMonthStart: start, bloomMonthEnd: end }: { bloomMonthStart?: number | null; bloomMonthEnd?: number | null }) =>
  (start === undefined && end === undefined) ||
  (start !== undefined && end !== undefined && (start === null) === (end === null));
const bloomPairMessage = { message: "Set both bloom start and end months together, or clear both", path: ["bloomMonthEnd"] };

export const createSpeciesSchema = z
  .object({ ...fields, tags: fields.tags.default([]), externalLinks: fields.externalLinks.default([]) })
  .refine(bloomPair, bloomPairMessage);

export const updateSpeciesSchema = z
  .object({
    ...fields,
    commonName: fields.commonName.optional(),
    scientificName: fields.scientificName.optional(),
    sunlight: fields.sunlight.optional(),
    moisture: fields.moisture.optional(),
    tags: fields.tags.optional(),
    externalLinks: fields.externalLinks.optional(),
  })
  .refine(bloomPair, bloomPairMessage);
