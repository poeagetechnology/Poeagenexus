// One-time preparation: creates .env files, the local database, tables and launch articles.
import { copyFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const dir of ['backend', 'frontend']) {
  const env = path.join(root, dir, '.env');
  if (!existsSync(env)) copyFileSync(`${env}.example`, env);
}
const { startLocalDb } = await import('../backend/scripts/local-db.js');
let db = null;
try {
  db = await startLocalDb();
} catch {
  console.log('The local database is already running, or DATABASE_URL points elsewhere. Continuing.');
}
const run = (command) => execSync(command, { cwd: path.join(root, 'backend'), stdio: 'inherit' });
try {
  run('npx prisma generate');
  run('npx prisma migrate deploy');
  run('node prisma/seed.js');
} finally {
  await db?.pg.stop();
}
console.log('\nReady. Create an administrator (see README), then run: npm run dev');
process.exit(0);
