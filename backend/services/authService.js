import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { rolePermissions } from '../config/permissions.js';
import { hashPassword, randomToken, sha256, verifyPassword } from '../utils/crypto.js';
import { HttpError } from '../utils/errors.js';

const MAX_FAILURES = 5;
const LOCK_MINUTES = 15;

// The __Host- prefix makes browsers insist on HTTPS, path=/ and no Domain attribute.
export const cookieName = env.isProduction ? '__Host-nexus_admin' : 'nexus_admin';
export const cookieOptions = { httpOnly: true, secure: env.isProduction, sameSite: 'strict', path: '/' };

export const publicUser = (u) => ({
  id: u.id, email: u.email, name: u.name, role: u.role, isActive: u.isActive,
  lastLoginAt: u.lastLoginAt, createdAt: u.createdAt, permissions: rolePermissions[u.role],
});

let decoyHash;

export async function login(emailAddress, password) {
  const user = await prisma.adminUser.findUnique({ where: { email: emailAddress } });
  // Do the same work for unknown accounts, so response time does not reveal which emails exist.
  decoyHash ??= await hashPassword(randomToken());
  const locked = user?.lockedUntil && user.lockedUntil > new Date();
  const matches = await verifyPassword(password, user?.passwordHash ?? decoyHash);

  if (!user || !user.isActive || locked || !matches) {
    if (user && !locked && !matches) {
      const { failedAttempts } = await prisma.adminUser.update({
        where: { id: user.id },
        data: { failedAttempts: { increment: 1 } },
        select: { failedAttempts: true },
      });
      if (failedAttempts >= MAX_FAILURES) {
        await prisma.adminUser.update({
          where: { id: user.id },
          data: { failedAttempts: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) },
        });
      }
    }
    throw new HttpError(401, 'The email or password is incorrect, or the account is temporarily locked.');
  }

  const token = randomToken();
  const csrfToken = randomToken();
  const expiresAt = new Date(Date.now() + env.SESSION_HOURS * 3_600_000);
  const [updated] = await prisma.$transaction([
    prisma.adminUser.update({ where: { id: user.id }, data: { failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() } }),
    prisma.adminSession.create({ data: { tokenHash: sha256(token), csrfToken, adminUserId: user.id, expiresAt } }),
    prisma.adminSession.deleteMany({ where: { expiresAt: { lt: new Date() } } }),
  ]);
  return { token, csrfToken, expiresAt, user: publicUser(updated) };
}

export async function findSession(token) {
  if (!token || typeof token !== 'string') return null;
  const session = await prisma.adminSession.findUnique({ where: { tokenHash: sha256(token) }, include: { adminUser: true } });
  if (!session || session.expiresAt < new Date() || !session.adminUser.isActive) return null;
  return session;
}

export const logout = (sessionId) => prisma.adminSession.deleteMany({ where: { id: sessionId } });

export async function changePassword(user, sessionId, { currentPassword, newPassword }) {
  if (!(await verifyPassword(currentPassword, user.passwordHash))) {
    throw new HttpError(422, 'Please check the highlighted fields.', { fields: { currentPassword: 'This is not your current password.' } });
  }
  await prisma.$transaction([
    prisma.adminUser.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(newPassword) } }),
    prisma.adminSession.deleteMany({ where: { adminUserId: user.id, id: { not: sessionId } } }),
  ]);
}
