interface RateBucket {
  timestamps: number[];
}

const WINDOW_MS = 10 * 60 * 1000; // 10 menit
const MAX_REQUESTS = 15; // 15 request per 10 menit per IP
const MAX_KEYS = 2000;

const buckets = new Map<string, RateBucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export function checkRateLimit(clientKey: string): RateLimitResult {
  const now = Date.now();
  const windowStart = now - WINDOW_MS;

  // Pembersihan ringan agar memori serverless tidak menumpuk
  if (buckets.size > MAX_KEYS) {
    for (const [key, bucket] of buckets.entries()) {
      const fresh = bucket.timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) {
        buckets.delete(key);
      } else {
        bucket.timestamps = fresh;
      }
    }
  }

  const existing = buckets.get(clientKey);
  const recent = existing
    ? existing.timestamps.filter((ts) => ts > windowStart)
    : [];

  if (recent.length >= MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    buckets.set(clientKey, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      resetAt: oldest + WINDOW_MS,
    };
  }

  recent.push(now);
  buckets.set(clientKey, { timestamps: recent });

  return {
    allowed: true,
    remaining: Math.max(0, MAX_REQUESTS - recent.length),
    resetAt: recent[0] + WINDOW_MS,
  };
}
