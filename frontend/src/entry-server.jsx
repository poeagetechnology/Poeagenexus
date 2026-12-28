import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router';
import { routes } from './routes.jsx';
import { HeadContext, headToString } from './seo/Seo.jsx';
import snapshot from './data/snapshot.json';
import { services, servicePath } from './data/services/index.js';

const handler = createStaticHandler(routes);

export async function render(path) {
  const context = await handler.query(new Request(`http://localhost${path}`));
  if (context instanceof Response) throw new Error(`Unexpected redirect while rendering ${path}`);
  const collector = { head: null };
  const html = renderToString(
    <StrictMode><HeadContext value={collector}><StaticRouterProvider router={createStaticRouter(handler.dataRoutes, context)} context={context} hydrate={false} /></HeadContext></StrictMode>,
  );
  return { html, head: headToString(collector.head) };
}

const page = (path, lastmod) => ({ path, lastmod });
export const pages = [
  ...['/', '/about', '/services'].map((p) => page(p)),
  ...services.map((s) => page(servicePath(s.slug))),
  ...['/industries', '/hire-talent', '/careers', '/recruitment-process', '/insights', '/contact', '/privacy-policy', '/terms-and-conditions'].map((p) => page(p)),
  ...snapshot.posts.map((p) => page(`/insights/${p.slug}`, p.updatedAt)),
  ...snapshot.jobs.map((j) => page(`/careers/${j.slug}`, j.updatedAt)),
];
export const siteUrl = __SITE_URL__;
