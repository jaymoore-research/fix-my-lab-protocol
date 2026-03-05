/**
 * Simple in-memory rate limiter for API routes.
 * Tracks requests per IP with a sliding window.
 *
 * Usage:
 *   const limiter = createRateLimiter({ windowMs: 60_000, max: 10 });
 *   // In your route handler:
 *   const ip = request.headers.get("x-forwarded-for") ?? "unknown";
 *   if (!limiter.check(ip)) {
 *     return NextResponse.json({ error: "Too many requests" }, { status: 429 });
 *   }
 */

interface RateLimiterOptions {
  /** Time window in milliseconds */
  windowMs: number;
  /** Max requests per window per key */
  max: number;
}

interface Entry {
  count: number;
  resetAt: number;
}

export function createRateLimiter({ windowMs, max }: RateLimiterOptions) {
  const store = new Map<string, Entry>();

  // Periodically clean up expired entries to prevent memory leaks
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store) {
      if (now > entry.resetAt) store.delete(key);
    }
  }, windowMs * 2).unref?.();

  return {
    check(key: string): boolean {
      const now = Date.now();
      const entry = store.get(key);

      if (!entry || now > entry.resetAt) {
        store.set(key, { count: 1, resetAt: now + windowMs });
        return true;
      }

      entry.count++;
      return entry.count <= max;
    },
  };
}

// Shared limiters for different route tiers
// Claude-calling routes: 10 requests per minute
export const claudeLimiter = createRateLimiter({ windowMs: 60_000, max: 10 });
// External fetch routes (Reddit, PubMed, product lookup): 20 per minute
export const fetchLimiter = createRateLimiter({ windowMs: 60_000, max: 20 });
// Feedback: 5 per minute
export const feedbackLimiter = createRateLimiter({ windowMs: 60_000, max: 5 });
