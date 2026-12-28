// Build step on Vercel: prepares the database client and, for the live API only, brings the database up to date.
import { execSync } from 'node:child_process';

const run = (command) => execSync(command, { stdio: 'inherit' });
if (process.env.VERCEL_ENV === 'production') await import('../config/env.js'); // stops here with a list of missing settings
run('npx prisma generate');
if (process.env.VERCEL_ENV === 'production') {
  run('npx prisma migrate deploy');
  run('node prisma/seed.js --if-empty');
}
