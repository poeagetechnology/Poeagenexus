import { Seo } from '../seo/Seo.jsx';
import { CtaBand } from '../components/CtaBand.jsx';
import { FaqSection } from '../components/FaqSection.jsx';
import { PageHero } from '../components/PageHero.jsx';
import { stages } from '../data/process.js';

const crumbs = [['Home', '/'], ['Recruitment Process', '/recruitment-process']];

export function Component() {
  return (
    <>
      <Seo path="/recruitment-process" crumbs={crumbs} title="Our IT Recruitment Process in Six Stages"
        description="See how Poeage Nexus recruits: requirement discovery, talent identification, screening, shortlisting, interview coordination and onboarding support." />
      <PageHero crumbs={crumbs} title="Our recruitment process, stage by stage" lead="What we do, what we need from you, what you receive, and what usually causes delay." glyph="rpo" />
      <ol className="wrap py-12 lg:py-20">
        {stages.map((s, i) => (
          <li key={s.name} className="rule grid gap-6 border-b py-12 last:border-0 lg:grid-cols-[1fr_1.9fr] lg:gap-16 lg:py-16">
            <h2 className="h-section max-w-[12ch]"><span className="block text-electric">{i + 1}</span>{s.name}</h2>
            <div>
              <p className="text-lg leading-relaxed lg:text-xl">{s.short}</p>
              <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
                {[['What we do', s.we], ['What we need from you', s.you], ['What you receive', `${s.output}.`], ['What usually causes delay', s.delay]].map(([k, v]) => <div key={k}><dt className="font-display text-lg font-semibold">{k}</dt><dd className="muted mt-1">{v}</dd></div>)}
              </dl>
            </div>
          </li>
        ))}
      </ol>
      <FaqSection ids={['share-first', 'hire-developers', 'discuss-employer']} className="bg-mist" />
      <CtaBand />
    </>
  );
}
