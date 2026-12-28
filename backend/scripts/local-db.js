// Runs a real PostgreSQL server from npm binaries, for development without
// installing Postgres or Docker. Data lives in backend/.pgdata.
import EmbeddedPostgres from 'embedded-postgres';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function startLocalDb({ dir = path.join(root, '.pgdata'), port = 54329, database = 'poeage_nexus', persistent = true } = {}) {
  const pg = new EmbeddedPostgres({
    databaseDir: dir,
    user: 'nexus',
    password: 'nexus',
    port,
    persistent,
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
    onLog: () => {},
    onError: (e) => e && console.error(String(e)),
  });
  const fresh = !existsSync(path.join(dir, 'PG_VERSION'));
  if (fresh) await pg.initialise();
  await pg.start();
  if (fresh) await pg.createDatabase(database);
  return { pg, url: `postgresql://nexus:nexus@localhost:${port}/${database}?schema=public` };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { pg, url } = await startLocalDb();
  console.log(`PostgreSQL is running.\nDATABASE_URL=${url}\nPress Ctrl+C to stop.`);
  const stop = async () => {
    await pg.stop();
    process.exit(0);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
