/**
 * @file Picks the photo store from the environment: PHOTO_STORAGE is "filesystem" (the default,
 * in UPLOAD_DIR) or "s3" (in PHOTO_BUCKET, optionally at S3_ENDPOINT).
 */

import path from "node:path";
import { createFilesystemStore } from "./filesystem";
import { createS3Store } from "./s3";
import type { PhotoStore } from "./types";

/**
 * Creates the store the environment asks for.
 *
 * @param env - Environment variables to read.
 * @returns The store.
 * @throws If PHOTO_STORAGE is unknown, or "s3" without a bucket.
 */
export function createPhotoStore(env: NodeJS.ProcessEnv): PhotoStore {
  const driver = env.PHOTO_STORAGE || "filesystem";
  if (driver === "filesystem") return createFilesystemStore(path.resolve(env.UPLOAD_DIR || "uploads"));
  if (driver !== "s3") throw new Error(`PHOTO_STORAGE must be "filesystem" or "s3", not "${driver}"`);
  if (!env.PHOTO_BUCKET) throw new Error("PHOTO_BUCKET must be set when PHOTO_STORAGE is s3");
  return createS3Store({ bucket: env.PHOTO_BUCKET, endpoint: env.S3_ENDPOINT || undefined });
}

let store: PhotoStore | undefined;

/**
 * The app's photo store, created on first use because Prisma loads .env only once its client exists.
 *
 * @returns The shared store.
 */
export const photoStore = (): PhotoStore => (store ??= createPhotoStore(process.env));
