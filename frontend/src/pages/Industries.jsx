import { Seo } from '../seo/Seo.jsx';
import { AppLink } from '../components/AppLink.jsx';
import { CtaBand } from '../components/CtaBand.jsx';
import { PageHero } from '../components/PageHero.jsx';
import { industries } from '../data/industries.js';
import { serviceBySlug, servicePath } from '../data/services/index.js';

const crumbs = [['Home', '/'], ['Industries', '/industries']];

export function Component() {
  return (
    <>
      <Seo path="/industries" crumbs={crumbs} title="Industries We Serve: IT, SaaS, FinTech, Healthcare & More"
        description="Technology recruitment and HR support for IT services, SaaS, FinTech, healthcare technology, e-commerce, manufacturing, telecom and engineering firms." />
      <PageHero crumbs={crumbs} title="The same job title means different things in different industries" lead="A backend developer in payments and a backend developer in retail solve different problems. We ask about yours first.">
        <ul className="flex flex-wrap gap-x-6 gap-y-2">{industries.map((i) => <li key={i.id}><a href={`#${i.id}`} className="link">{i.name}</a></li>)}</ul>
      </PageHero>
      <div className="wrap">
        {industries.map((ind) => (
          <section key={ind.id} id={ind.id} className="rule grid gap-8 border-b py-16 last:border-0 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-20">
            <div>
              <h2 className="h-section max-w-[11ch]">{ind.name}</h2>
              <p className="muted mt-3 max-w-[36ch]">{ind.line}</p>
            </div>
            <div>
              <p className="text-lg leading-relaxed lg:text-xl">{ind.need}</p>
              <div className="mt-8 grid gap-8 sm:grid-cols-2">
                <div><h3 className="text-lg">Roles we are often asked for</h3><ul className="muted mt-2 list-disc pl-5">{ind.roles.map((r) => <li key={r} className="py-0.5">{r}</li>)}</ul></div>
                <div><h3 className="text-lg">What we look for</h3><p className="muted mt-2">{ind.look}</p></div>
              </div>
              <p className="mt-7">Useful services: {ind.services.map((slug, i) => <span key={slug}>{i > 0 && ', '}<AppLink to={servicePath(slug)} className="link">{serviceBySlug[slug].name}</AppLink></span>)}</p>
            </div>
          </section>
        ))}
      </div>
      <CtaBand />
    </>
  );
}
