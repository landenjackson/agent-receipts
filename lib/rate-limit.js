'use strict';
/**
 * Hand-rolled sliding-window rate limiter. Zero dependencies.
 * Express middleware: rateLimit(max, windowMs) → 429 JSON when exceeded.
 * In-memory; buckets are pruned defensively so it can't grow unbounded.
 */
const _buckets = new Map();

module.exports = function rateLimit(max, windowMs) {
  return function (req, res, next) {
    const ip = req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'] ||
               req.ip || req.socket?.remoteAddress || 'unknown';
    const key = 'heavy:' + ip;
    const now = Date.now();
    let hits = _buckets.get(key) || [];
    hits = hits.filter(ts => now - ts < windowMs);
    if (hits.length >= max) {
      _buckets.set(key, hits);
      return res.status(429).json({ error: 'Rate limit reached. Try again in a few minutes.' });
    }
    hits.push(now);
    _buckets.set(key, hits);

    // memory guard: drop stale buckets
    if (_buckets.size > 5000) {
      for (const [k, v] of _buckets) {
        if (!v.length || now - v[v.length - 1] > windowMs * 2) _buckets.delete(k);
        if (_buckets.size <= 4000) break;
      }
    }
    next();
  };
};
