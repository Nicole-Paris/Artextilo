const buckets = new Map();

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}, 60_000);
cleanupTimer.unref?.();

function requestIdentity(req) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const email = typeof req.body?.correo === 'string'
    ? req.body.correo.trim().toLowerCase().slice(0, 254)
    : '';
  return { ip, email };
}

export function createRateLimiter({ windowMs, maxIp, maxEmail, prefix }) {
  return (req, res, next) => {
    const now = Date.now();
    const { ip, email } = requestIdentity(req);
    const keys = [{ key: `${prefix}:ip:${ip}`, max: maxIp }];
    if (email && maxEmail) keys.push({ key: `${prefix}:email:${email}`, max: maxEmail });

    const exceeded = keys.find(({ key, max }) => {
      const bucket = buckets.get(key);
      return bucket && bucket.resetAt > now && bucket.count >= max;
    });

    if (exceeded) {
      const bucket = buckets.get(exceeded.key);
      res.set('Retry-After', String(Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))));
      return res.status(429).json({
        success: false,
        error: 'Demasiados intentos. Intenta nuevamente más tarde.',
        message: 'Demasiados intentos. Intenta nuevamente más tarde.',
      });
    }

    for (const { key } of keys) {
      const bucket = buckets.get(key);
      if (!bucket || bucket.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + windowMs });
      } else {
        bucket.count += 1;
      }
    }

    return next();
  };
}

export const loginRateLimit = createRateLimiter({
  prefix: 'login',
  windowMs: 15 * 60 * 1000,
  maxIp: 30,
  maxEmail: 8,
});

export const recoveryRequestRateLimit = createRateLimiter({
  prefix: 'recovery-request',
  windowMs: 15 * 60 * 1000,
  maxIp: 10,
  maxEmail: 3,
});

export const recoveryAttemptRateLimit = createRateLimiter({
  prefix: 'recovery-attempt',
  windowMs: 15 * 60 * 1000,
  maxIp: 10,
  maxEmail: 5,
});
