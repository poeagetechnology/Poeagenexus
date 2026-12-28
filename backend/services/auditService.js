import { prisma } from '../config/prisma.js';

export const audit = (adminUserId, action, entityType, entityId = null) =>
  prisma.auditLog.create({ data: { adminUserId, action, entityType, entityId } });
