/**
 * @file The interface between the app and wherever photos are stored, so the storage can change
 * without touching the routes or GraphQL code.
 */

import type { Readable } from "node:stream";

/** A stored photo, ready to send. */
export interface StoredPhoto {
  body: Readable;
  size: number;
}

/** Names are always server-generated (see photoStorage.ts), so drivers don't validate them. */
export interface PhotoStore {
  /** Saves image bytes under a new name. */
  save(name: string, data: Buffer, contentType: string): Promise<void>;
  /** Opens a photo for reading, or returns null if there is none by that name. */
  open(name: string): Promise<StoredPhoto | null>;
  exists(name: string): Promise<boolean>;
  /** Removes a photo. Succeeds if it's already gone. */
  remove(name: string): Promise<void>;
}
