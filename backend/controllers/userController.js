import { prisma } from '../config/prisma.js';
import { audit } from '../services/auditService.js';
import { publicUser } from '../services/authService.js';
import { hashPassword } from '../utils/crypto.js';
import { HttpError, notFound } from '../utils/errors.js';
import { createUserSchema, idParam, updateUserSchema } from '../validators/admin.js';
import { parse } from '../middleware/validate.js';

export const list = async (_req, res) =>
  res.json({ items: (await prisma.adminUser.findMany({ orderBy: { createdAt: 'asc' } })).map(publicUser) });

export async function create(req, res) {
  const { password, ...data } = parse(createUserSchema, req.body);
  const user = await prisma.adminUser.create({ data: { ...data, passwordHash: await hashPassword(password) } });
  await audit(req.admin.id, 'user.created', 'admin_users', user.id);
  res.status(201).json({ item: publicUser(user) });
}

export async function update(req, res) {
  const key = idParam.safeParse(req.params.id);
  if (!key.success) throw notFound('User');
  const { password, ...data } = parse(updateUserSchema, req.body);
  if (key.data === req.admin.id && (data.isActive === false || (data.role && data.role !== req.admin.role))) {
    throw new HttpError(409, 'You cannot remove your own access. Ask another administrator.');
  }
  if (password) data.passwordHash = await hashPassword(password);
  const user = await prisma.adminUser.update({ where: { id: key.data }, data });
  // A new password or a disabled account ends that person's open sessions.
  if ((password || data.isActive === false) && user.id !== req.admin.id) await prisma.adminSession.deleteMany({ where: { adminUserId: user.id } });
  await audit(req.admin.id, 'user.updated', 'admin_users', user.id);
  res.json({ item: publicUser(user) });
}
