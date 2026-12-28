// Renders every public page to static HTML, then writes sitemap.xml and robots.txt.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { loadEnv } from 'vite';
import { pages, render, siteUrl } from '../dist-ssr/entry-server.js';

const dist = path.resolve('dist');
const env = { ...loadEnv('production', process.cwd(), ''), ...process.env };
const manifest = JSON.parse(readFileSync(path.join(dist, '.vite/manifest.json'), 'utf8'));
const verification = env.GOOGLE_SITE_VERIFICATION ? `<meta name="google-site-verification" content="${env.GOOGLE_SITE_VERIFICATION.replace(/[^\w-]/g, '')}">\n    ` : '';

// Preload the display font and the page's own JavaScript chunk.
const font = Object.values(manifest).find((f) => /manrope-latin-wght-normal/.test(f.file ?? ''))?.file ?? manifest['index.html'].assets?.find((f) => /manrope-latin-wght-normal/.test(f));
const fontTag = font ? `<link rel="preload" as="font" type="font/woff2" crossorigin href="/${font}">\n    ` : '';
const chunkFor = (p) => {
  const file = { '/': 'Home', '/about': 'About', '/services': 'Services', '/industries': 'Industries', '/hire-talent': 'HireTalent', '/careers': 'Careers', '/recruitment-process': 'RecruitmentProcess', '/insights': 'Insights', '/contact': 'Contact', '/privacy-policy': 'Legal', '/terms-and-conditions': 'Legal' }[p]
    ?? (p.startsWith('/services/') ? 'ServicePage' : p.startsWith('/insights/') ? 'Article' : p.startsWith('/careers/') ? 'Job' : 'NotFound');
  const seen = new Set();
  const visit = (key) => {
    if (seen.has(key) || !manifest[key]) return;
    seen.add(key);
    manifest[key].imports?.forEach(visit);
  };
  visit(`src/pages/${file}.jsx`);
  return [...seen].filter((k) => k !== 'index.html').map((k) => `<link rel="modulepreload" crossorigin href="/${manifest[k].file}">`).join('\n    ');
};

const template = readFileSync(path.join(dist, 'index.html'), 'utf8');
const shell = template.replace('<!--app-->', '').replace('<!--head-->', '<title>Poeage Nexus</title>');
const fill = ({ html, head }, extra) => template.replace('<!--head-->', () => `${verification}${fontTag}${extra}\n    ${head}`).replace('<!--app-->', () => html);

const problems = [];
const titles = new Map();
for (const { path: p } of pages) {
  const result = await render(p);
  const count = result.html.match(/<h1[\s>]/g)?.length ?? 0;
  if (count !== 1) problems.push(`${p}: ${count} <h1> elements`);
  const title = result.head.match(/<title>(.*?)<\/title>/)[1];
  if (titles.has(title)) problems.push(`${p}: same title as ${titles.get(title)}`);
  titles.set(title, p);
  const target = path.join(dist, p === '/' ? 'index.html' : `${p.slice(1)}.html`);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, fill(result, chunkFor(p)));
}
writeFileSync(path.join(dist, '404.html'), fill(await render('/404'), chunkFor('/404')));
writeFileSync(path.join(dist, 'app-shell.html'), shell);

const xml = (s) => s.replace(/&/g, '&amp;');
writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
  .map(({ path: p, lastmod }) => `  <url><loc>${xml(siteUrl + p)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
rmSync(path.resolve('dist-ssr'), { recursive: true, force: true });
rmSync(path.join(dist, '.vite'), { recursive: true, force: true });

if (problems.length) {
  console.error(`SEO checks failed:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`Prerendered ${pages.length} pages for ${siteUrl}`);
if (siteUrl.includes('localhost')) console.warn('Warning: VITE_SITE_URL is not set, so canonical URLs and the sitemap point to localhost.');
