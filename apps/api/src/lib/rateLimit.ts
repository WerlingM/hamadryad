/**
 * @file Limits how often one address can call a route.
 */

import type { RequestHandler } from "express";

interface Window {
  count: number;
  resetAt: number;
}

/**
 * Creates middleware that limits requests per client address. Counts are held in memory, which is
 * enough for a single API process; they reset when it restarts.
 *
 * @param rule - Requests allowed in each window, and the window's length.
 * @param what - What is being limited, for the error message.
 * @returns The middleware, which answers 429 once the limit is passed.
 */
export function limitByIp({ limit, windowMs }: { limit: number; windowMs: number }, what: string): RequestHandler {
  const windows = new Map<string, Window>();

  // Drop expired windows so the map doesn't grow without bound.
  setInterval(() => {
    const now = Date.now();
    for (const [key, w] of windows) if (w.resetAt <= now) windows.delete(key);
  }, windowMs).unref();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip ?? "unknown";
    let current = windows.get(key);
    if (!current || current.resetAt <= now) windows.set(key, (current = { count: 0, resetAt: now + windowMs }));
    current.count += 1;
    if (current.count <= limit) return next();

    const seconds = Math.ceil((current.resetAt - now) / 1000);
    const minutes = Math.ceil(seconds / 60);
    res.setHeader("Retry-After", String(seconds));
    res.status(429).json({ error: `Too many ${what}. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.` });
  };
}
