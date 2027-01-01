/**
 * @file Signed links to photos. <img> tags can't send the Authorization header, so GraphQL hands
 * photo URLs only to people who may see the planting, signed so they can't be forged or used
 * past their expiry.
 */

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { isStorageName } from "./photoStorage";

const DAY_SECONDS = 24 * 60 * 60;
const MIN_KEY_LENGTH = 32;

let temporaryKey: string | undefined;

/**
 * Reads the key that signs photo links. Outside production a missing key is replaced by a random
 * one, so links stop working when the API restarts, until the page is reloaded.
 *
 * @returns The signing key.
 * @throws In production, if PHOTO_SIGNING_KEY is missing; anywhere, if it's too short.
 */
export function photoSigningKey(): string {
  const key = process.env.PHOTO_SIGNING_KEY;
  if (!key && process.env.NODE_ENV !== "production") return (temporaryKey ??= randomBytes(32).toString("hex"));
  if (!key || key.length < MIN_KEY_LENGTH) {
    throw new Error(`PHOTO_SIGNING_KEY must be set to at least ${MIN_KEY_LENGTH} characters`);
  }
  return key;
}

const signature = (name: string, expires: number) =>
  createHmac("sha256", photoSigningKey()).update(`${name}:${expires}`).digest("base64url");

/**
 * Builds a link to a stored photo, valid until the end of the next UTC day. Expiry is rounded to
 * a day so the URL stays the same all day and the browser can cache the image.
 *
 * @param name - Stored name.
 * @param now - Current time in milliseconds.
 * @returns A path on this site.
 */
export function signedPhotoUrl(name: string, now = Date.now()): string {
  const expires = (Math.floor(now / 1000 / DAY_SECONDS) + 2) * DAY_SECONDS;
  return `/uploads/${name}?expires=${expires}&sig=${signature(name, expires)}`;
}

/**
 * Checks a photo link's signature and expiry.
 *
 * @param name - Name from the URL.
 * @param expires - Expiry from the URL, in seconds.
 * @param sig - Signature from the URL.
 * @param now - Current time in milliseconds.
 * @returns Whether the photo may be served.
 */
export function verifyPhotoSignature(name: string, expires: number, sig: string, now = Date.now()): boolean {
  if (!isStorageName(name) || !Number.isInteger(expires) || expires * 1000 < now) return false;
  const expected = Buffer.from(signature(name, expires));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
