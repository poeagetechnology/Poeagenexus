// Writes src/data/snapshot.json: the articles and open vacancies included in the static HTML.
// With PRERENDER_API_URL set, they come from the live API; otherwise from the launch articles.
import { readFileSync, writeFileSync } from 'node:fs';
import { loadEnv } from 'vite';

const env = { ...loadEnv('production', process.cwd(), ''), ...process.env };

// Without the API every form on the site fails, so never let such a build go live.
if (env.VERCEL_ENV === 'production') {
  const { rewrites } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  if (!rewrites.some((r) => r.source === '/api/:path*' && r.destination.startsWith('https://'))) {
    throw new Error('The API is not connected. Add this as the first entry of "rewrites" in vercel.json: { "source": "/api/:path*", "destination": "https://<your API>/api/:path*" }');
  }
}
const base = env.PRERENDER_API_URL?.replace(/\/+$/, '');

async function fetchItems(path) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const res = await fetch(`${base}/api${path}`, { signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()).items;
    } catch (err) {
      // Stop the build instead of quietly publishing a site with missing pages.
      if (attempt === 4) throw new Error(`Could not read ${path} from PRERENDER_API_URL: ${err.message}`, { cause: err });
      await new Promise((r) => setTimeout(r, attempt * 3000));
    }
  }
}

const [posts, jobs] = base
  ? await Promise.all([fetchItems('/blog'), fetchItems('/jobs')])
  : [JSON.parse(readFileSync(new URL('../src/data/articles.json', import.meta.url), 'utf8')), []];
writeFileSync(new URL('../src/data/snapshot.json', import.meta.url), JSON.stringify({ posts, jobs }));
console.log(`Content snapshot: ${posts.length} articles, ${jobs.length} vacancies (${base ? 'live API' : 'launch content'}).`);
