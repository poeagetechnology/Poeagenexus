import { useState } from 'react';
import { Seo } from '../seo/Seo.jsx';
import { PageHero } from '../components/PageHero.jsx';
import { ArticleRow, FeaturedArticle } from '../sections/ArticleList.jsx';
import { useContent } from '../hooks/useContent.js';

const crumbs = [['Home', '/'], ['Insights', '/insights']];
const categories = ['IT Recruitment Trends', 'HR Outsourcing', 'Talent Acquisition', 'Workforce Management', 'Technology Careers'];

export function Component() {
  const { items } = useContent('posts');
  const [category, setCategory] = useState('All');
  const [first, ...others] = items.filter((p) => category === 'All' || p.category === category);
  return (
    <>
      <Seo path="/insights" pageType="CollectionPage" crumbs={crumbs} title="Insights on IT Recruitment, HR Outsourcing & Tech Careers"
        description="Practical articles on IT recruitment, HR outsourcing, talent acquisition, workforce management and technology careers from Poeage Nexus." />
      <PageHero compact crumbs={crumbs} title="Insights" lead="Practical reading for people who hire, people who run HR and people looking for their next role." />
      <section className="section">
        <div className="wrap">
          <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-2">
            {['All', ...categories].map((c) => (
              <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)} className={`min-h-11 rounded-(--radius-control) border px-4 py-2 font-medium transition-colors ${c === category ? 'border-navy bg-navy text-white' : 'border-line hover:border-navy'}`}>{c}</button>
            ))}
          </div>
          {first ? (
            <div className="mt-12 grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
              <FeaturedArticle key={first.slug} post={first} as="h2" />
              {others.length > 0 && <div className="rule border-t">{others.map((p) => <ArticleRow key={p.slug} post={p} as="h2" />)}</div>}
            </div>
          ) : <p className="muted mt-12 text-lg">No articles on this topic yet. Choose another one above.</p>}
        </div>
      </section>
    </>
  );
}
