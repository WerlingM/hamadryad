import type { RequestHandler } from "express";
import { GraphQLError } from "graphql";

interface Window {
  count: number;
  resetAt: number;
}

export interface RateLimiter {
  /** Count one attempt for `key`. Returns seconds to wait if it's over the limit, else 0. */
  hit(key: string): number;
  /** Seconds to wait if `key` is already over the limit, without counting an attempt. */
  blocked(key: string): number;
  reset(key: string): void;
}

/**
 * Fixed-window counter held in memory. Enough for a single API process; counts reset
 * when the server restarts.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }): RateLimiter {
  const windows = new Map<string, Window>();

  const current = (key: string, now: number) => {
    const w = windows.get(key);
    return w && w.resetAt > now ? w : undefined;
  };
  const wait = (w: Window | undefined, now: number) =>
    w && w.count > limit ? Math.ceil((w.resetAt - now) / 1000) : 0;

  // Drop expired windows so the map doesn't grow without bound.
  setInterval(() => {
    const now = Date.now();
    for (const [key, w] of windows) if (w.resetAt <= now) windows.delete(key);
  }, windowMs).unref();

  return {
    hit(key) {
      const now = Date.now();
      const w = current(key, now) ?? { count: 0, resetAt: now + windowMs };
      w.count += 1;
      windows.set(key, w);
      return wait(w, now);
    },
    blocked(key) {
      const now = Date.now();
      return wait(current(key, now), now);
    },
    reset(key) {
      windows.delete(key);
    },
  };
}

const minutes = (seconds: number) => Math.max(1, Math.ceil(seconds / 60));

/** The GraphQL error for an over-limit request. */
export function rateLimited(seconds: number, what: string): GraphQLError {
  const m = minutes(seconds);
  return new GraphQLError(`Too many ${what}. Try again in ${m} minute${m === 1 ? "" : "s"}.`, {
    extensions: { code: "RATE_LIMITED", retryAfter: seconds },
  });
}

/** Express middleware limiting requests per client address. */
export function limitByIp(limiter: RateLimiter, what: string): RequestHandler {
  return (req, res, next) => {
    const seconds = limiter.hit(req.ip ?? "unknown");
    if (!seconds) return next();
    res.setHeader("Retry-After", String(seconds));
    res.status(429).json({ error: rateLimited(seconds, what).message });
  };
}
