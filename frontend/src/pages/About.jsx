import { Seo } from '../seo/Seo.jsx';
import { AppLink } from '../components/AppLink.jsx';
import { CtaBand } from '../components/CtaBand.jsx';
import { FaqSection } from '../components/FaqSection.jsx';
import { SocialLinks } from '../components/SocialLinks.jsx';
import { PageHero } from '../components/PageHero.jsx';
import { company, values } from '../data/company.js';

const crumbs = [['Home', '/'], ['About', '/about']];
const facts = [
  ['Brand', company.name],
  ['Parent company', company.parent],
  [company.founder.role, `${company.founder.title} ${company.founder.name}`],
  ['What we do', 'IT recruitment, IT staffing, recruitment process outsourcing, global talent acquisition, HR outsourcing, payroll administration and workforce consulting'],
  ['Where we work', 'Based in India, working with employers and candidates in India and internationally'],
  ['Tagline', company.tagline],
];

export function Component() {
  return (
    <>
      <Seo path="/about" pageType="AboutPage" crumbs={crumbs} title="About Us: IT Recruitment & HR Outsourcing in India"
        description="Poeage Nexus is the IT recruitment and HR outsourcing brand of Poeage Technology Private Limited. Read what we do, how we work and what we value." />
      <PageHero crumbs={crumbs} title="Recruitment and HR, treated as one job" lead={company.description} glyph="consulting" />
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
          <div>
            <h2 className="h-section max-w-[16ch]">Why we put the two together</h2>
            <img src="/brand/pawn.webp" alt="Poeage Nexus emblem: a chess pawn" width="640" height="1058" loading="lazy" className="mt-10 h-72 w-auto lg:h-80" />
          </div>
          <div className="grid content-start gap-5 text-lg leading-relaxed">
            <p>A company hires a good engineer. The offer took two rounds of approval, the laptop arrives on day four, and nobody can say who holds the signed contract. The recruitment was a success. The experience was not.</p>
            <p>Hiring and HR are usually bought from different suppliers, or handled by whoever has time. The gap between them is where people lose confidence. {company.name} was set up to work on both sides of that gap.</p>
            <p>Our recruiters concentrate on technology roles. Our HR team runs the administration that keeps a growing company in order. They share what they know, so the start date agreed in the interview is the start date in the onboarding plan.</p>
          </div>
        </div>
      </section>
      <section className="section bg-mist">
        <div className="wrap">
          <h2 className="h-section">What we hold ourselves to</h2>
          <dl className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {values.map(([name, text]) => (
              <div key={name}>
                <dt className="font-display text-2xl font-semibold">{name}</dt>
                <dd className="muted mt-2 max-w-[38ch]">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="on-dark section" aria-labelledby="founder">
        <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.9fr] lg:gap-16">
          <h2 id="founder" className="h-section">Our founder</h2>
          <div>
            <p className="font-display text-[clamp(1.9rem,1.2rem+3vw,3.75rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">{company.founder.title} {company.founder.name}</p>
            <p className="mt-3 text-lg font-medium text-cyan">{company.founder.role}, {company.name}</p>
            <p className="lead mt-6 max-w-[52ch]">{company.founder.title} {company.founder.name} is the founder of {company.name}, the IT recruitment and HR outsourcing brand of {company.parent}.</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-5">
              <AppLink to="/contact" className="btn btn-primary">Contact us</AppLink>
              <SocialLinks />
            </div>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.9fr] lg:gap-16">
          <h2 className="h-section">The facts</h2>
          <dl className="rule border-t">
            {facts.map(([k, v]) => (
              <div key={k} className="rule grid gap-1 border-b py-4 sm:grid-cols-[12rem_1fr]"><dt className="font-semibold">{k}</dt><dd className="muted">{v}</dd></div>
            ))}
            <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr]"><dt className="font-semibold">Talk to us</dt><dd><AppLink to="/contact" className="link">Contact page</AppLink></dd></div>
          </dl>
        </div>
      </section>
      <FaqSection ids={['what-does-poeage-nexus-do', 'international', 'offices']} className="bg-mist" />
      <CtaBand />
    </>
  );
}
