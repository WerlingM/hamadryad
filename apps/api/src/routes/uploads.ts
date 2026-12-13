import express, { type Express } from "express";
import path from "node:path";
import { verifyAccessToken } from "../lib/auth";
import {
  CONTENT_TYPES,
  MAX_UPLOAD_BYTES,
  UPLOAD_DIR,
  detectImageType,
  savePhoto,
  verifyPhotoSignature,
} from "../lib/photoStorage";

/**
 * POST /upload: raw image bytes in, { storagePath } out. A GraphQL mutation (addPlantingPhoto)
 * then attaches the stored file to a record, where the home's access rules apply.
 * GET /uploads/:name: serves a stored photo for a valid signed URL (see signedPhotoUrl).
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

  app.get("/uploads/:name", (req, res) => {
    const { name } = req.params;
    const expires = Number(req.query.expires);
    const sig = typeof req.query.sig === "string" ? req.query.sig : "";
    if (!verifyPhotoSignature(name, expires, sig)) {
      res.status(404).end();
      return;
    }
    const maxAge = Math.max(0, Math.floor(expires - Date.now() / 1000));
    res.sendFile(path.join(UPLOAD_DIR, name), {
      cacheControl: false,
      headers: {
        "Content-Type": CONTENT_TYPES[path.extname(name).slice(1)],
        // Private: the URL is a capability; shared caches must not keep a copy.
        "Cache-Control": `private, max-age=${maxAge}`,
        "Cross-Origin-Resource-Policy": "same-site",
      },
    }, (err) => {
      if (err && !res.headersSent) res.status(404).end();
    });
  });
}
