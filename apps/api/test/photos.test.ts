/**
 * @file Checks photo storage and signed links: both drivers behave the same, and links can't be
 * forged, reused for another photo or used after they expire. The S3 driver runs against a small
 * local stand-in for S3.
 */

import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { buffer } from "node:stream/consumers";
import { after, test } from "node:test";
import { photoSigningKey, signedPhotoUrl, verifyPhotoSignature } from "../src/lib/photoUrls";
import { createPhotoStore } from "../src/lib/storage";
import type { PhotoStore } from "../src/lib/storage/types";

const NAME = "0f8fad5b-d9cb-469f-a165-70867728950e.jpg";
const OTHER = "7c9e6679-7425-40de-944b-e07fc1f90ae7.png";
process.env.PHOTO_SIGNING_KEY = "k".repeat(32);

const directory = mkdtemp(path.join(tmpdir(), "photos-"));
const objects = new Map<string, Buffer>();
const fakeS3 = createServer(async (req, res) => {
  const key = new URL(req.url ?? "", "http://localhost").pathname;
  if (req.method === "PUT") objects.set(key, await buffer(req));
  if (req.method === "DELETE") objects.delete(key);
  if (req.method === "PUT" || req.method === "DELETE") return res.writeHead(req.method === "PUT" ? 200 : 204).end();
  const data = objects.get(key);
  if (!data) return res.writeHead(404).end();
  res.writeHead(200, { "Content-Length": data.length }).end(req.method === "HEAD" ? undefined : data);
});
after(async () => {
  fakeS3.closeAllConnections();
  fakeS3.close();
  await rm(await directory, { recursive: true });
});

/**
 * Saves, reads and removes a photo.
 *
 * @param store - Store to exercise.
 */
async function roundTrip(store: PhotoStore): Promise<void> {
  const data = Buffer.from("image bytes");
  assert.equal(await store.open(NAME), null);
  assert.equal(await store.exists(NAME), false);
  await store.save(NAME, data, "image/jpeg");
  assert.equal(await store.exists(NAME), true);
  const photo = await store.open(NAME);
  assert.equal(photo?.size, data.length);
  assert.deepEqual(await buffer(photo!.body), data);
  await store.remove(NAME);
  await store.remove(NAME);
  assert.equal(await store.exists(NAME), false);
}

test("filesystem store saves, reads and removes photos", async () => {
  await roundTrip(createPhotoStore({ UPLOAD_DIR: path.join(await directory, "uploads") }));
});

test("S3 store saves, reads and removes photos", async () => {
  await new Promise<void>((resolve) => fakeS3.listen(0, "127.0.0.1", resolve));
  Object.assign(process.env, { AWS_REGION: "us-east-1", AWS_ACCESS_KEY_ID: "test", AWS_SECRET_ACCESS_KEY: "test" });
  const endpoint = `http://127.0.0.1:${(fakeS3.address() as AddressInfo).port}`;
  await roundTrip(createPhotoStore({ PHOTO_STORAGE: "s3", PHOTO_BUCKET: "photos", S3_ENDPOINT: endpoint }));
});

test("storage settings are checked", () => {
  assert.throws(() => createPhotoStore({ PHOTO_STORAGE: "s3" }), /PHOTO_BUCKET/);
  assert.throws(() => createPhotoStore({ PHOTO_STORAGE: "ftp" }), /PHOTO_STORAGE/);
});

test("a photo link works only for its own photo, unaltered and unexpired", () => {
  const now = Date.UTC(2027, 0, 1, 12);
  const query = new URL(signedPhotoUrl(NAME, now), "http://localhost").searchParams;
  const expires = Number(query.get("expires"));
  const sig = query.get("sig")!;
  assert.equal(expires * 1000, Date.UTC(2027, 0, 3));
  assert.equal(verifyPhotoSignature(NAME, expires, sig, now), true);
  assert.equal(verifyPhotoSignature(OTHER, expires, sig, now), false);
  assert.equal(verifyPhotoSignature(NAME, expires + 1, sig, now), false);
  assert.equal(verifyPhotoSignature(NAME, expires, `${sig}x`, now), false);
  assert.equal(verifyPhotoSignature(NAME, expires, sig, expires * 1000 + 1), false);
  assert.equal(verifyPhotoSignature("../../etc/passwd", expires, sig, now), false);
});

test("production refuses to start without a strong signing key", (t) => {
  const { NODE_ENV, PHOTO_SIGNING_KEY } = process.env;
  t.after(() => Object.assign(process.env, { NODE_ENV: NODE_ENV ?? "test", PHOTO_SIGNING_KEY }));
  process.env.NODE_ENV = "production";
  process.env.PHOTO_SIGNING_KEY = "short";
  assert.throws(photoSigningKey, /PHOTO_SIGNING_KEY/);
  delete process.env.PHOTO_SIGNING_KEY;
  assert.throws(photoSigningKey, /PHOTO_SIGNING_KEY/);
});
