import { Seo } from '../seo/Seo.jsx';
import { PageHero } from '../components/PageHero.jsx';
import { headingId, headingsOf, Markdown } from '../components/RichText.jsx';
import { privacy, terms, UPDATED } from '../data/legal.js';
import { formatDate } from '../utils/format.js';

const pages = {
  privacy: { path: '/privacy-policy', title: 'Privacy Policy', source: privacy, description: 'How Poeage Nexus collects, uses, stores and protects personal data from employers, candidates and website visitors, and which rights you have.' },
  terms: { path: '/terms-and-conditions', title: 'Terms and Conditions', source: terms, description: 'The terms that apply when you use the Poeage Nexus website, send an enquiry, register as a candidate or apply for a vacancy.' },
};

export function LegalPage({ kind }) {
  const p = pages[kind];
  const crumbs = [['Home', '/'], [p.title, p.path]];
  return (
    <>
      <Seo path={p.path} title={p.title} description={p.description} crumbs={crumbs} />
      <PageHero compact crumbs={crumbs} title={p.title} lead={`Last updated ${formatDate(UPDATED)}`} />
      <div className="wrap grid gap-12 py-16 lg:grid-cols-[1fr_2.6fr] lg:gap-16 lg:py-24">
        <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-base">On this page</h2>
          <ul className="mt-3 grid gap-1.5">{headingsOf(p.source).map((h) => <li key={h}><a href={`#${headingId(h)}`} className="muted underline-offset-4 hover:underline">{h}</a></li>)}</ul>
        </nav>
        <Markdown source={p.source} />
      </div>
    </>
  );
}
