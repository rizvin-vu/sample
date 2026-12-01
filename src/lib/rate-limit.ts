/**
 * Fixed-window limiter for auth endpoints. In-process only: good enough for a single dev/server
 * instance; swap for Upstash Ratelimit when running multiple instances.
 */

interface RateWindow {
  count: number;
  resetAt: number;
}

const globalForLimiter = globalThis as unknown as { __authRateLimit?: Map<string, RateWindow> };
const windows = (globalForLimiter.__authRateLimit ??= new Map());

export function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const current = windows.get(key);

  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    if (windows.size > 10_000) {
      for (const [k, w] of windows) if (w.resetAt <= now) windows.delete(k);
    }
    return { allowed: true, retryAfterSeconds: 0 };
  }

  current.count += 1;
  return {
    allowed: current.count <= limit,
    retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000),
  };
}

export function resetRateLimit(key: string): void {
  windows.delete(key);
}
