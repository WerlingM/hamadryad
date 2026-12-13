import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/** Where uploaded photos live: UPLOAD_DIR in production (a volume), ./uploads in dev. */
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR ?? "uploads");

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** Stored names are server-generated: a UUID plus an extension. Anything else is rejected. */
const STORAGE_NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;
export const isStorageName = (name: string) => STORAGE_NAME.test(name);

export const CONTENT_TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Identify an image by its leading bytes, never by the client's Content-Type. */
export function detectImageType(data: Buffer): "jpg" | "png" | "webp" | null {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "jpg";
  if (data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (data.length >= 12 && data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

/** Save image bytes under a fresh random name and return that name. */
export async function savePhoto(data: Buffer, ext: string): Promise<string> {
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), data, { flag: "wx" });
  return name;
}

/** Delete stored photos, ignoring ones already gone. Call after the database rows are deleted. */
export async function deletePhotoFiles(names: string[]): Promise<void> {
  await Promise.all(
    names.filter(isStorageName).map((name) =>
      unlink(path.join(UPLOAD_DIR, name)).catch((err: NodeJS.ErrnoException) => {
        if (err.code !== "ENOENT") console.error(`Could not delete photo ${name}:`, err);
      })
    )
  );
}

// ── Signed URLs ─────────────────────────────────────────────────────────────
// <img> tags can't send the Authorization header, so GraphQL hands photo URLs only to people
// who may see the planting, signed so they can't be forged or used past their expiry.

const DAY_SECONDS = 24 * 60 * 60;

function signingKey(): Buffer {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("Environment variable JWT_SECRET is not set");
  // Derived, so a photo signature can never double as a JWT signature.
  return createHash("sha256").update(`photo-urls:${secret}`).digest();
}

const signature = (name: string, expires: number) =>
  createHmac("sha256", signingKey()).update(`${name}:${expires}`).digest("base64url");

/**
 * URL for a stored photo, valid until the end of the next UTC day. Expiry is rounded to a day
 * so the URL stays the same all day and the browser can cache the image.
 */
export function signedPhotoUrl(name: string, now = Date.now()): string {
  const expires = (Math.floor(now / 1000 / DAY_SECONDS) + 2) * DAY_SECONDS;
  return `/uploads/${name}?expires=${expires}&sig=${signature(name, expires)}`;
}

export function verifyPhotoSignature(name: string, expires: number, sig: string, now = Date.now()): boolean {
  if (!isStorageName(name) || !Number.isInteger(expires) || expires * 1000 < now) return false;
  const expected = Buffer.from(signature(name, expires));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
