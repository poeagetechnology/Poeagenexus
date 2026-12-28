import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { HttpError } from '../utils/errors.js';

// The API returns JSON and file downloads only, so nothing needs to load or frame it.
export const headers = helmet({
  contentSecurityPolicy: { useDefaults: false, directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } },
  crossOriginResourcePolicy: { policy: 'same-site' },
  referrerPolicy: { policy: 'no-referrer' },
});

// Browsers attach Origin to every cross-site write. Anything not from our own site is refused.
export function requireKnownOrigin(req, _res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (origin && !env.SITE_ORIGINS.includes(origin)) throw new HttpError(403, 'Requests from this origin are not allowed.');
  next();
}

const limiter = (limit, minutes, message) =>
  rateLimit({
    windowMs: minutes * 60_000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => env.RATE_LIMIT_DISABLED === 'true',
    handler: (_req, res) => res.status(429).json({ error: message }),
  });

export const apiLimiter = limiter(400, 15, 'Too many requests. Please wait a few minutes and try again.');
export const formLimiter = limiter(10, 15, 'You have sent several requests in a short time. Please wait 15 minutes and try again.');
export const loginLimiter = limiter(10, 15, 'Too many sign-in attempts. Please wait 15 minutes and try again.');

// Bots fill every field, including the one people cannot see. Answer normally, store nothing.
export function honeypot(req, res, next) {
  if (req.body?.website) return res.status(201).json({ ok: true, reference: null });
  next();
}
