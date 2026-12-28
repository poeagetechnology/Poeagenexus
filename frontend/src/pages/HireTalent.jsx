import { Seo } from '../seo/Seo.jsx';
import { AppLink } from '../components/AppLink.jsx';
import { FaqSection } from '../components/FaqSection.jsx';
import { PageHero } from '../components/PageHero.jsx';
import { EmployerForm } from '../components/forms/EmployerForm.jsx';

const crumbs = [['Home', '/'], ['Hire Talent', '/hire-talent']];
const next = [
  ['We read your requirement', 'A recruiter checks whether we are the right partner for this role, and tells you if we are not.'],
  ['We talk it through', 'A short call covers the work, the essential skills, the pay range and the interview stages.'],
  ['You approve the brief', 'The search starts once we both agree on what we are looking for.'],
];

export function Component() {
  return (
    <>
      <Seo path="/hire-talent" crumbs={crumbs} title="Hire IT Talent: Developers, AI, Cloud & Data Specialists"
        description="Hire software developers, AI, cloud, data and security professionals. Send your hiring requirement to Poeage Nexus and discuss it with a recruiter." />
      <PageHero compact crumbs={crumbs} title="Hire IT talent" lead="Describe the role in your own words. You do not need a finished job description." />
      <section className="section bg-mist">
        <div className="wrap grid gap-12 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
          <div className="min-w-0 rounded-(--radius-panel) bg-white p-6 shadow-[0_18px_40px_-28px_rgb(7_20_38/0.35)] sm:p-9">
            <h2 className="h-block mb-7">Your hiring requirement</h2>
            <EmployerForm />
          </div>
          <div>
            <h2 className="h-block">What happens next</h2>
            <ol className="mt-6 grid gap-7">
              {next.map(([t, b], i) => <li key={t} className="border-l-2 border-electric pl-5"><h3 className="text-lg">{i + 1}. {t}</h3><p className="muted mt-1">{b}</p></li>)}
            </ol>
            <p className="mt-9">Looking for HR support instead? <AppLink to="/services/hr-outsourcing#consultation" className="link">Request an HR consultation</AppLink>.</p>
            <p className="mt-3">Looking for a job? <AppLink to="/careers" className="link">Go to career opportunities</AppLink>.</p>
          </div>
        </div>
      </section>
      <FaqSection ids={['share-first', 'hire-developers', 'contract-or-permanent', 'international']} />
    </>
  );
}
