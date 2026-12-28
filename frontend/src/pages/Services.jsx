import { Seo } from '../seo/Seo.jsx';
import { CtaBand } from '../components/CtaBand.jsx';
import { FaqSection } from '../components/FaqSection.jsx';
import { PageHero } from '../components/PageHero.jsx';
import { Rail } from '../components/Rail.jsx';
import { ServiceCard } from '../sections/ServiceCard.jsx';
import { AppLink } from '../components/AppLink.jsx';
import { serviceGroups } from '../data/services/index.js';

const crumbs = [['Home', '/'], ['Services', '/services']];
const intros = {
  Recruitment: 'Find technology professionals for permanent roles or projects, or hand over the hiring process itself.',
  'HR Outsourcing': 'Give recurring HR work an owner, a schedule and a record.',
  'Global & Advisory': 'Hire across borders, or plan your team before you start.',
};
const guide = [
  ['I need one or two permanent people', '/services/it-recruitment', 'IT recruitment'],
  ['I need extra people for a project', '/services/it-staffing', 'IT staffing'],
  ['We hire every month and cannot keep up', '/services/recruitment-process-outsourcing', 'Recruitment process outsourcing'],
  ['HR work is taking over my week', '/services/hr-outsourcing', 'Complete HR outsourcing'],
  ['Payroll inputs are always late or wrong', '/services/payroll-administration', 'Payroll administration'],
  ['We want to hire in another country', '/services/global-talent-solutions', 'Global talent acquisition'],
];

export function Component() {
  return (
    <>
      <Seo path="/services" pageType="CollectionPage" crumbs={crumbs} title="IT Recruitment, Staffing & HR Outsourcing Services"
        description="Explore Poeage Nexus services: IT recruitment, developer, AI and cloud hiring, IT staffing, RPO, HR outsourcing, payroll administration and consulting." />
      <PageHero crumbs={crumbs} title="Services for hiring people and looking after them" lead="Eleven services in three groups. Not sure where to begin? The short guide below points you to the right one." />
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.9fr] lg:gap-16">
          <h2 className="h-section max-w-[12ch]">What brings you here?</h2>
          <ul className="rule border-t">
            {guide.map(([need, to, label]) => (
              <li key={to} className="rule grid gap-1 border-b py-5 sm:grid-cols-[1.4fr_1fr] sm:items-center sm:gap-8">
                <span className="font-display text-xl font-semibold leading-snug">{need}</span>
                <AppLink to={to} className="link">{label}</AppLink>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <div className="bg-mist">
        {serviceGroups.map((g) => (
          <section key={g.name} className="wrap pt-14 last:pb-14 lg:pt-24 lg:last:pb-32">
            <h2 className="h-section">{g.name}</h2>
            <p className="muted mt-3 text-lg">{intros[g.name]}</p>
            <div className="mt-7 lg:mt-9"><Rail label={g.name} className={`lg:grid lg:gap-5 ${g.services.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'}`}>
              {g.services.map((s) => <li key={s.slug}><ServiceCard service={s} large={g.services.length === 2} /></li>)}
            </Rail></div>
          </section>
        ))}
      </div>
      <FaqSection ids={['what-does-poeage-nexus-do', 'contract-or-permanent', 'what-can-be-outsourced']} />
      <CtaBand />
    </>
  );
}
