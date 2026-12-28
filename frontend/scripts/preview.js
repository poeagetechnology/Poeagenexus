// Serves dist/ the way the production host does: clean URLs, real 404s, the app shell for
// addresses that only exist in the database, security headers and an /api proxy.
import { createServer, request } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createGzip } from 'node:zlib';
import path from 'node:path';

const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
const dist = path.resolve('dist');
const port = Number(process.env.PORT ?? 4173);
const api = new URL(process.env.API_ORIGIN ?? 'http://localhost:4000');
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', xml: 'application/xml', txt: 'text/plain', json: 'application/json', webmanifest: 'application/manifest+json', bin: 'application/octet-stream' };
const isFile = (f) => f.startsWith(dist) && existsSync(f) && statSync(f).isFile();

createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://x');
  if (pathname.startsWith('/api/')) {
    const up = request({ hostname: api.hostname, port: api.port, path: req.url, method: req.method, headers: req.headers }, (r) => {
      res.writeHead(r.statusCode, r.headers);
      r.pipe(res);
    });
    up.on('error', () => res.writeHead(502, { 'content-type': 'text/plain' }).end('API not running'));
    return req.pipe(up);
  }
  const base = path.join(dist, decodeURIComponent(pathname));
  let status = 200;
  let file = [base, `${base}.html`, path.join(base, 'index.html')].find(isFile);
  if (!file && /^\/(admin|careers|insights)\/|^\/(admin|unsubscribe)$/.test(pathname)) file = path.join(dist, 'app-shell.html');
  if (!file) [status, file] = [404, path.join(dist, '404.html')];
  const headers = Object.fromEntries(config.headers.filter((h) => h.source === '/(.*)').flatMap((h) => h.headers.map((x) => [x.key, x.value])));
  delete headers['Strict-Transport-Security'];
  const zip = /\.(html|js|css|svg|json|xml|txt|webmanifest)$/.test(file) && /gzip/.test(req.headers['accept-encoding']);
  res.writeHead(status, { ...headers, 'content-type': types[path.extname(file).slice(1)] ?? 'application/octet-stream', ...(zip && { 'content-encoding': 'gzip' }) });
  const body = createReadStream(file);
  (zip ? body.pipe(createGzip()) : body).pipe(res);
}).listen(port, () => console.log(`Preview: http://localhost:${port}`));
