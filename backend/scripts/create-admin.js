// Creates an administrator, or resets the password of an existing one.
//   ADMIN_EMAIL=... ADMIN_NAME=... ADMIN_PASSWORD=... npm run admin:create
// Leave ADMIN_PASSWORD out to have a strong one generated and shown once.
import { prisma } from '../config/prisma.js';
import { hashPassword, randomToken } from '../utils/crypto.js';
import { createUserSchema } from '../validators/admin.js';

const generated = !process.env.ADMIN_PASSWORD;
const input = createUserSchema.safeParse({
  email: process.env.ADMIN_EMAIL,
  name: process.env.ADMIN_NAME ?? 'Administrator',
  role: process.env.ADMIN_ROLE ?? 'SUPER_ADMIN',
  password: process.env.ADMIN_PASSWORD ?? randomToken(15),
});
if (!input.success) {
  console.error(input.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n'));
  process.exit(1);
}
const { password, ...data } = input.data;
const values = { ...data, passwordHash: await hashPassword(password), isActive: true, failedAttempts: 0, lockedUntil: null };
const user = await prisma.adminUser.upsert({ where: { email: data.email }, update: values, create: values });
await prisma.adminSession.deleteMany({ where: { adminUserId: user.id } });
console.log(`${user.role} ready: ${user.email}`);
if (generated) console.log(`Password (shown once, store it safely): ${password}`);
await prisma.$disconnect();
