import { createContext, useContext, useEffect } from 'react';
import { absolute, breadcrumbs as crumbsSchema, organization, SITE_URL, webPage, website } from './schema.js';
import { company } from '../data/company.js';

// During prerendering this holds a collector; in the browser it stays null.
export const HeadContext = createContext(null);

export function buildHead({ title, description, path, type = 'website', pageType, crumbs, schema = [], noindex = false, published, modified }) {
  const fullTitle = title.includes(company.name) ? title : `${title} | ${company.name}`;
  const url = absolute(path);
  const image = `${SITE_URL}/og.png`;
  const meta = (attrs) => ['meta', attrs];
  const tags = [
    meta({ name: 'description', content: description }),
    meta({ property: 'og:site_name', content: company.name }),
    meta({ property: 'og:type', content: type }),
    meta({ property: 'og:title', content: fullTitle }),
    meta({ property: 'og:description', content: description }),
    meta({ property: 'og:image', content: image }),
    meta({ property: 'og:image:width', content: '1200' }),
    meta({ property: 'og:image:height', content: '630' }),
    meta({ property: 'og:image:alt', content: `${company.name}: ${company.tagline}` }),
    meta({ name: 'twitter:card', content: 'summary_large_image' }),
    meta({ name: 'twitter:title', content: fullTitle }),
    meta({ name: 'twitter:description', content: description }),
    meta({ name: 'twitter:image', content: image }),
  ];
  if (published) tags.push(meta({ property: 'article:published_time', content: published }));
  if (modified) tags.push(meta({ property: 'article:modified_time', content: modified }));
  if (noindex) {
    tags.push(meta({ name: 'robots', content: 'noindex' }));
    return { title: fullTitle, tags, jsonLd: null };
  }
  tags.push(meta({ property: 'og:url', content: url }), ['link', { rel: 'canonical', href: url }]);
  const graph = [organization(), website(), webPage({ path, title: fullTitle, description, type: pageType }), ...schema.filter(Boolean)];
  if (crumbs?.length > 1) graph.push(crumbsSchema(crumbs));
  return { title: fullTitle, tags, jsonLd: { '@context': 'https://schema.org', '@graph': graph } };
}

const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const json = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

export function headToString({ title, tags, jsonLd }) {
  const lines = [`<title>${escape(title)}</title>`];
  for (const [tag, attrs] of tags) lines.push(`<${tag} data-seo ${Object.entries(attrs).map(([k, v]) => `${k}="${escape(v)}"`).join(' ')}>`);
  if (jsonLd) lines.push(`<script data-seo type="application/ld+json">${json(jsonLd)}</script>`);
  return lines.join('\n    ');
}

function applyHead({ title, tags, jsonLd }) {
  document.title = title;
  document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove());
  const add = (tag, attrs) => {
    const el = document.createElement(tag);
    el.dataset.seo = '';
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.head.append(el);
    return el;
  };
  tags.forEach(([tag, attrs]) => add(tag, attrs));
  if (jsonLd) add('script', { type: 'application/ld+json' }).textContent = json(jsonLd);
}

export function Seo(props) {
  const collector = useContext(HeadContext);
  const head = buildHead(props);
  if (collector) collector.head = head;
  const key = JSON.stringify(head);
  useEffect(() => applyHead(JSON.parse(key)), [key]);
  return null;
}
