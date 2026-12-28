// JSON-LD builders. Only facts that are also visible on the site go in here.
import { company } from '../data/company.js';

export const SITE_URL = __SITE_URL__;
export const absolute = (path) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`);
const ORG = `${SITE_URL}/#organization`;
const SITE = `${SITE_URL}/#website`;

export const organization = () => ({
  '@type': 'Organization',
  '@id': ORG,
  name: company.name,
  url: `${SITE_URL}/`,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/brand/logo.png`, width: 1200, height: 630 },
  slogan: company.tagline,
  description: company.description,
  parentOrganization: { '@type': 'Organization', name: company.parent },
  founder: { '@type': 'Person', name: company.founder.name, honorificPrefix: company.founder.title, jobTitle: company.founder.role },
  areaServed: [{ '@type': 'Country', name: 'India' }, 'International'],
  knowsAbout: ['IT recruitment', 'IT staffing', 'Recruitment process outsourcing', 'HR outsourcing', 'Payroll administration', 'Global talent acquisition', 'Workforce consulting'],
  ...(company.email && { email: company.email }),
  ...(company.phone && { telephone: company.phone }),
  ...(company.address && { address: company.address }),
  ...(company.social.length && { sameAs: company.social.map(([, url]) => url) }),
});

export const website = () => ({
  '@type': 'WebSite', '@id': SITE, url: `${SITE_URL}/`, name: company.name, inLanguage: 'en', publisher: { '@id': ORG },
});

export const webPage = ({ path, title, description, type = 'WebPage' }) => ({
  '@type': type, '@id': `${absolute(path)}#webpage`, url: absolute(path), name: title, description, inLanguage: 'en',
  isPartOf: { '@id': SITE }, about: { '@id': ORG },
});

export const breadcrumbs = (crumbs) => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absolute(path) })),
});

export const service = (s) => ({
  '@type': 'Service', '@id': `${absolute(`/services/${s.slug}`)}#service`, name: s.name, serviceType: s.name, description: s.description,
  url: absolute(`/services/${s.slug}`), provider: { '@id': ORG }, areaServed: [{ '@type': 'Country', name: 'India' }, 'International'],
});

export const article = (post) => ({
  '@type': 'Article', headline: post.title, description: post.metaDescription || post.excerpt, articleSection: post.category,
  datePublished: post.publishedAt, dateModified: post.updatedAt, inLanguage: 'en',
  image: `${SITE_URL}/og.png`, mainEntityOfPage: { '@id': `${absolute(`/insights/${post.slug}`)}#webpage` }, publisher: { '@id': ORG },
  author: post.authorName
    ? { '@type': 'Person', name: post.authorName, ...(post.authorTitle && { jobTitle: post.authorTitle }), ...(post.authorUrl && { url: post.authorUrl }) }
    : { '@id': ORG },
});

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Google asks for the real employer's name. Confidential searches therefore get no JobPosting markup.
export function jobPosting(job) {
  if (!job.hiringOrganization) return null;
  const place = { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: job.city ?? undefined, addressRegion: job.region ?? undefined, addressCountry: job.country } };
  return {
    '@type': 'JobPosting', title: job.title, datePosted: job.publishedAt, employmentType: job.employmentType, url: absolute(`/careers/${job.slug}`),
    description: job.description.split(/\n{2,}/).map((p) => `<p>${escapeHtml(p)}</p>`).join(''),
    identifier: { '@type': 'PropertyValue', name: company.name, value: job.id },
    hiringOrganization: { '@type': 'Organization', name: job.hiringOrganization },
    totalJobOpenings: job.openings, skills: job.skills.join(', '), directApply: true,
    ...(job.validThrough && { validThrough: job.validThrough }),
    ...(job.workMode === 'REMOTE'
      ? { jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: { '@type': 'Country', name: job.country } }
      : { jobLocation: place }),
  };
}
