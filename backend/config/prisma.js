import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

// Many short-lived servers share the database on Vercel, so they go through its connection pool when it has one.
// `pgbouncer` turns off prepared statements, which a pool cannot keep between queries.
function databaseUrl() {
  if (!env.DATABASE_URL_POOLED) return env.DATABASE_URL;
  const url = new URL(env.DATABASE_URL_POOLED);
  url.searchParams.set('pgbouncer', 'true');
  if (!url.searchParams.has('connection_limit')) url.searchParams.set('connection_limit', '5');
  return url.href;
}

export const prisma = new PrismaClient({ datasourceUrl: databaseUrl(), log: env.isProduction ? ['error'] : ['warn', 'error'] });
