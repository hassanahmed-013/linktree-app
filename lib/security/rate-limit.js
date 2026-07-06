const buckets = new Map();

/** Extract client IP from proxy headers (server-side). */
export function getClientIpFromRequest(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return (
    request.headers.get('x-real-ip') ||
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-vercel-forwarded-for') ||
    'unknown'
  );
}

/**
 * Simple in-memory sliding-window rate limiter for API routes.
 * For multi-instance production, replace with Redis/Upstash.
 */
export function checkRateLimit(key, { limit = 60, windowMs = 60_000 } = {}) {
  const now = Date.now();
  let bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    bucket = { count: 0, resetAt: now + windowMs };
  }

  bucket.count += 1;
  buckets.set(key, bucket);

  if (bucket.count > limit) {
    return {
      allowed: false,
      retryAfterMs: Math.max(0, bucket.resetAt - now),
      remaining: 0,
    };
  }

  return {
    allowed: true,
    retryAfterMs: 0,
    remaining: Math.max(0, limit - bucket.count),
  };
}

export function rateLimitKey(request, prefix) {
  return `${prefix}:${getClientIpFromRequest(request)}`;
}

/** Prune stale buckets periodically to avoid unbounded memory growth. */
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets.entries()) {
      if (now > bucket.resetAt + 60_000) buckets.delete(key);
    }
  }, 5 * 60_000);
}
