/**
 * Lightweight, zero-dependency per-IP fixed-window rate limiter.
 *
 * Designed for single-process deployments to protect the AI analysis endpoint
 * from excessive requests without blocking normal user workflows or leaving
 * background timers open.
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  maxRequests = 20,
  message = 'Too many analysis requests. Please wait a moment and try again.',
  now = () => Date.now(),
} = {}) {
  const hits = new Map();

  function pruneExpired(currentTime) {
    for (const [key, entry] of hits.entries()) {
      if (currentTime >= entry.resetAt) {
        hits.delete(key);
      }
    }
  }

  return function rateLimiter(req, res, next) {
    const currentTime = now();
    pruneExpired(currentTime);

    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';
    let entry = hits.get(clientIp);

    if (!entry || currentTime >= entry.resetAt) {
      entry = { count: 0, resetAt: currentTime + windowMs };
      hits.set(clientIp, entry);
    }

    entry.count += 1;

    if (entry.count > maxRequests) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((entry.resetAt - currentTime) / 1000)
      );
      res.set('Retry-After', String(retryAfterSeconds));
      return res.status(429).json({
        error: message,
      });
    }

    return next();
  };
}
