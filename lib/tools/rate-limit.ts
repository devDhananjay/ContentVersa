import { getRedisClient } from "@/lib/redis";

const buckets = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const recent = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  buckets.set(key, recent);

  // Prune stale keys periodically so memory never grows unbounded
  if (buckets.size > 5000) {
    for (const [k, times] of buckets.entries()) {
      if (!times.some((ts) => ts > cutoff)) buckets.delete(k);
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

/** Multi-worker safe Redis sliding counter with in-memory fallback when Redis is unavailable. */
export async function checkRateLimitAsync(
  key: string,
  maxRequests: number,
  windowMs: number,
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const redis = await getRedisClient();
  if (!redis) {
    return checkRateLimit(key, maxRequests, windowMs);
  }
  try {
    const redisKey = `rl:${key}`;
    const count = await redis.incr(redisKey);
    if (count === 1) {
      await redis.pexpire(redisKey, windowMs);
    }
    if (count > maxRequests) {
      const ttlMs = await redis.pttl(redisKey);
      const retryAfterSec = Math.max(1, Math.ceil((ttlMs > 0 ? ttlMs : windowMs) / 1000));
      return { allowed: false, retryAfterSec };
    }
    return { allowed: true, retryAfterSec: 0 };
  } catch {
    return checkRateLimit(key, maxRequests, windowMs);
  }
}

export function clientIpFromRequest(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "local";
}
