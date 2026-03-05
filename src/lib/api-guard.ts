import { NextResponse } from "next/server";
import { auth } from "@/auth";

/**
 * Combined auth check + rate limiting guard for API routes.
 * Returns a NextResponse (error) if denied, or null if allowed.
 */

interface GuardOptions {
  /** Max requests per window per user (default: 30) */
  rateLimit?: number;
  /** Window in milliseconds (default: 60_000) */
  rateWindow?: number;
}

interface RateEntry {
  count: number;
  resetAt: number;
}

const rateStore = new Map<string, RateEntry>();

// Clean up expired entries every 2 minutes
const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateStore) {
    if (now > entry.resetAt) rateStore.delete(key);
  }
}, 120_000);
if (typeof cleanup === "object" && "unref" in cleanup) cleanup.unref();

function checkRate(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateStore.get(key);

  if (!entry || now > entry.resetAt) {
    rateStore.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  entry.count++;
  return entry.count <= max;
}

export async function requireAuth(
  options?: GuardOptions
): Promise<NextResponse | null> {
  const { rateLimit = 30, rateWindow = 60_000 } = options ?? {};

  // Skip auth in development
  let userKey = "dev-user";
  if (process.env.NODE_ENV !== "development") {
    try {
      const session = await auth();
      if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      userKey = session.user.email ?? session.user.name ?? "authenticated";
    } catch {
      return NextResponse.json({ error: "Auth service unavailable" }, { status: 503 });
    }
  }

  // Rate limit check (per-user)
  if (!checkRate(userKey, rateLimit, rateWindow)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  return null; // Allowed
}
