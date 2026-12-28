import { Seo } from '../seo/Seo.jsx';
import { service as serviceSchema } from '../seo/schema.js';
import { AppLink } from '../components/AppLink.jsx';
import { CtaBand } from '../components/CtaBand.jsx';
import { FaqSection } from '../components/FaqSection.jsx';
import { PageHero } from '../components/PageHero.jsx';
import { Rail } from '../components/Rail.jsx';
import { HrForm } from '../components/forms/HrForm.jsx';
import { ServiceBlocks } from '../sections/blocks/ServiceBlocks.jsx';
import { ServiceCard } from '../sections/ServiceCard.jsx';
import { serviceBySlug, servicePath } from '../data/services/index.js';

const actions = {
  hire: [['/hire-talent', 'Request hiring support'], ['/recruitment-process', 'How we recruit']],
  hr: [['/services/hr-outsourcing#consultation', 'Request a consultation'], ['/contact', 'Ask a question']],
};

export function ServicePage({ slug }) {
  const s = serviceBySlug[slug];
  const parent = s.parent && serviceBySlug[s.parent];
  const crumbs = [['Home', '/'], ['Services', '/services'], ...(parent ? [[parent.name, servicePath(parent.slug)]] : []), [s.name, servicePath(slug)]];
  const [question, answer] = s.answer;
  const hasForm = slug === 'hr-outsourcing';
  return (
    <>
      <Seo path={servicePath(slug)} title={s.title} description={s.description} crumbs={crumbs} schema={[serviceSchema(s)]} />
      <PageHero crumbs={crumbs} title={s.h1} lead={s.lead} glyph={s.glyph}>
        {actions[s.cta].map(([to, label], i) => <AppLink key={to} to={to} className={`btn ${i ? 'btn-ghost' : 'btn-primary'}`}>{label}</AppLink>)}
      </PageHero>
      <section className="border-b border-line">
        <div className="wrap grid gap-4 py-14 lg:grid-cols-[1fr_1.9fr] lg:gap-16 lg:py-20">
          <h2 className="h-block max-w-[16ch]">{question}</h2>
          <p className="text-lg leading-relaxed lg:text-xl">{answer}</p>
        </div>
      </section>
      <ServiceBlocks blocks={s.blocks} />
      {hasForm && (
        <section id="consultation" className="section bg-mist">
          <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div>
              <h2 className="h-section max-w-[12ch]">Request an HR consultation</h2>
              <p className="lead mt-5">Tell us how HR works in your company today. Rough numbers are fine.</p>
            </div>
            <div className="min-w-0 rounded-(--radius-panel) bg-white p-6 shadow-[0_18px_40px_-28px_rgb(7_20_38/0.35)] sm:p-9"><HrForm /></div>
          </div>
        </section>
      )}
      <FaqSection ids={s.faqs} heading={`${s.name}: common questions`} />
      <section className="section bg-mist">
        <div className="wrap">
          <h2 className="h-section">Often combined with</h2>
          <div className="mt-8 lg:mt-10"><Rail label="Related services" className="lg:grid lg:grid-cols-3 lg:gap-5">{s.related.map((r) => <li key={r}><ServiceCard service={serviceBySlug[r]} /></li>)}</Rail></div>
        </div>
      </section>
      {!hasForm && <CtaBand kind={s.cta} />}
    </>
  );
}
