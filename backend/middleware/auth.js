import { can } from '../config/permissions.js';
import { cookieName, findSession } from '../services/authService.js';
import { safeEqual } from '../utils/crypto.js';
import { HttpError } from '../utils/errors.js';

export async function requireAdmin(req, _res, next) {
  const session = await findSession(req.cookies?.[cookieName]);
  if (!session) throw new HttpError(401, 'Please sign in to continue.');
  // SameSite=Strict already blocks cross-site cookies; the token is a second, independent check.
  if (!['GET', 'HEAD'].includes(req.method) && !safeEqual(req.get('x-csrf-token'), session.csrfToken)) {
    throw new HttpError(403, 'Your session token is missing or out of date. Refresh the page and try again.');
  }
  req.session = session;
  req.admin = session.adminUser;
  next();
}

export const requirePermission = (permission) => (req, _res, next) => {
  if (!can(req.admin.role, permission)) throw new HttpError(403, 'Your role does not allow this action.');
  next();
};
