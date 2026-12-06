/**
 * In-memory rate limiter: at most `maxRequests` per key every `windowMs`.
 *
 * On Vercel each function instance has its own memory and instances are
 * recycled, so this slows down abuse but is not a strict global limit.
 *
 * @param {{ windowMs: number, maxRequests: number }} options
 * @returns {(key: string, now?: number) => boolean} true when the key is over the limit
 */
export function createRateLimiter({ windowMs, maxRequests }) {
  /** @type {Map<string, number[]>} */
  const hits = new Map();

  return function isRateLimited(key, now = Date.now()) {
    const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
    const limited = recent.length >= maxRequests;
    if (!limited) recent.push(now);
    hits.set(key, recent);

    // Forget keys without recent requests so the map does not grow forever.
    if (hits.size > 1000) {
      for (const [otherKey, times] of hits) {
        if (times.every((time) => now - time >= windowMs)) hits.delete(otherKey);
      }
    }

    return limited;
  };
}
