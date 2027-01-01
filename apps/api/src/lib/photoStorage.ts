/**
 * @file Rules for uploaded photos, whatever stores them: which images are accepted, how they're
 * named, and saving and deleting them. Signed links are in photoUrls.ts.
 */

import { randomUUID } from "node:crypto";
import { photoStore } from "./storage";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export const CONTENT_TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;
export type ImageExtension = keyof typeof CONTENT_TYPES;

/** Stored names are server-generated: a UUID plus an extension. Anything else is rejected. */
const STORAGE_NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;

/**
 * Checks that a name could have come from savePhoto, so it's safe to look up.
 *
 * @param name - Name supplied by a client.
 * @returns Whether it has the form of a stored name.
 */
export const isStorageName = (name: string) => STORAGE_NAME.test(name);

/**
 * Finds the content type for a stored photo.
 *
 * @param name - A valid stored name.
 * @returns The image's MIME type.
 */
export const contentTypeOf = (name: string) => CONTENT_TYPES[name.slice(name.lastIndexOf(".") + 1) as ImageExtension];

/**
 * Identifies an image by its leading bytes, never by the client's Content-Type.
 *
 * @param data - The uploaded bytes.
 * @returns The matching extension, or null if it isn't an accepted image.
 */
export function detectImageType(data: Buffer): ImageExtension | null {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "jpg";
  if (data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (data.length >= 12 && data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

/**
 * Saves image bytes under a fresh random name.
 *
 * @param data - The image.
 * @param ext - Its type, from detectImageType.
 * @returns The name it was stored under.
 */
export async function savePhoto(data: Buffer, ext: ImageExtension): Promise<string> {
  const name = `${randomUUID()}.${ext}`;
  await photoStore().save(name, data, CONTENT_TYPES[ext]);
  return name;
}

/**
 * Deletes stored photos, ignoring ones already gone. Call after the database rows are deleted.
 * Failures are logged, not thrown: the rows are gone, so the user's delete has succeeded.
 *
 * @param names - Stored names.
 */
export async function deletePhotoFiles(names: string[]): Promise<void> {
  await Promise.all(
    names.filter(isStorageName).map((name) =>
      photoStore()
        .remove(name)
        .catch((err) => console.error(`Could not delete photo ${name}:`, err))
    )
  );
}
