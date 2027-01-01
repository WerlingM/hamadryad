/**
 * @file REST routes for photos, which GraphQL handles poorly: uploading raw image bytes, and
 * serving stored photos to <img> tags through signed links.
 */

import express, { type Express } from "express";
import { pipeline } from "node:stream/promises";
import { verifyAccessToken } from "../lib/auth";
import { CONTENT_TYPES, MAX_UPLOAD_BYTES, contentTypeOf, detectImageType, savePhoto } from "../lib/photoStorage";
import { verifyPhotoSignature } from "../lib/photoUrls";
import { photoStore } from "../lib/storage";

/**
 * Adds the photo routes.
 * POST /upload: raw image bytes in, { storagePath } out. A GraphQL mutation (addPlantingPhoto)
 * then attaches the stored file to a record, where the home's access rules apply.
 * GET /uploads/:name: serves a stored photo for a valid signed URL (see signedPhotoUrl).
 *
 * @param app - Express app to add the routes to.
 */
export function registerUploadRoutes(app: Express): void {
  app.post(
    "/upload",
    express.raw({ type: Object.values(CONTENT_TYPES), limit: MAX_UPLOAD_BYTES }),
    async (req, res, next) => {
      try {
        const token = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : null;
        try {
          if (!token) throw new Error("missing token");
          verifyAccessToken(token);
        } catch {
          res.status(401).json({ error: "Not authenticated" });
          return;
        }

        const data = Buffer.isBuffer(req.body) ? req.body : null;
        const ext = data && detectImageType(data);
        if (!data || !ext) {
          res.status(400).json({ error: "Upload a JPEG, PNG, or WebP image." });
          return;
        }
        res.status(201).json({ storagePath: await savePhoto(data, ext) });
      } catch (err) {
        next(err);
      }
    }
  );

  app.get("/uploads/:name", async (req, res, next) => {
    try {
      const { name } = req.params;
      const expires = Number(req.query.expires);
      const sig = typeof req.query.sig === "string" ? req.query.sig : "";
      const photo = verifyPhotoSignature(name, expires, sig) ? await photoStore().open(name) : null;
      if (!photo) {
        res.status(404).end();
        return;
      }
      const maxAge = Math.max(0, Math.floor(expires - Date.now() / 1000));
      res.set({
        "Content-Type": contentTypeOf(name),
        "Content-Length": String(photo.size),
        // Private: the URL is a capability; shared caches must not keep a copy.
        "Cache-Control": `private, max-age=${maxAge}`,
        "Cross-Origin-Resource-Policy": "same-site",
      });
      await pipeline(photo.body, res);
    } catch (err) {
      // Once the photo has started sending, all that's left is to drop the connection, which
      // pipeline has already done. A visitor leaving mid-photo ends up here too.
      if (!res.headersSent) next(err);
    }
  });
}
