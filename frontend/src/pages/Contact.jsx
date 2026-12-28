import { Seo } from '../seo/Seo.jsx';
import { AppLink } from '../components/AppLink.jsx';
import { PageHero } from '../components/PageHero.jsx';
import { SocialLinks } from '../components/SocialLinks.jsx';
import { ContactForm } from '../components/forms/ContactForm.jsx';
import { company, whatsappLink } from '../data/company.js';

const crumbs = [['Home', '/'], ['Contact', '/contact']];
const routes = [
  ['I want to hire', 'Send the role, skills and number of vacancies.', '/hire-talent', 'Hiring enquiry'],
  ['I need HR support', 'Tell us about your team and the tasks to hand over.', '/services/hr-outsourcing#consultation', 'HR consultation'],
  ['I am looking for a job', 'See vacancies or register your résumé.', '/careers', 'Career opportunities'],
];

export function Component() {
  const direct = [
    company.email && ['Email', company.email, `mailto:${company.email}`],
    company.phone && ['Phone', company.phone, `tel:${company.phone.replace(/[^\d+]/g, '')}`],
    company.whatsapp && ['WhatsApp', 'Start a chat', whatsappLink('Hello Poeage Nexus, I have a question.')],
    company.address && ['Address', company.address, null],
  ].filter(Boolean);
  return (
    <>
      <Seo path="/contact" pageType="ContactPage" crumbs={crumbs} title="Contact Us About IT Recruitment or HR Outsourcing"
        description="Contact Poeage Nexus about IT recruitment, IT staffing, HR outsourcing or career opportunities. Choose the right form or send us a general message." />
      <PageHero compact crumbs={crumbs} title="Contact us" lead="Choose the route that fits and your message goes straight to the right person." />
      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div>
            <h2 className="h-block">The quickest way</h2>
            <ul className="rule mt-6 border-t">
              {routes.map(([t, b, to, label]) => (
                <li key={to} className="rule border-b py-5"><h3 className="text-xl">{t}</h3><p className="muted mt-1">{b}</p><AppLink to={to} className="link mt-2 inline-block font-medium">{label}</AppLink></li>
              ))}
            </ul>
            {direct.length > 0 && (
              <>
                <h2 className="h-block mt-12">Direct contact</h2>
                <dl className="mt-5 grid gap-4">{direct.map(([k, v, href]) => <div key={k}><dt className="muted text-sm">{k}</dt><dd className="font-medium whitespace-pre-line">{href ? <a href={href} className="link">{v}</a> : v}</dd></div>)}</dl>
              </>
            )}
            {company.social.length > 0 && <><h2 className="h-block mt-12">Follow us</h2><SocialLinks labels className="mt-5" /></>}
          </div>
          <div className="rounded-(--radius-panel) bg-mist p-6 sm:p-9">
            <h2 className="h-block mb-7">Send a message</h2>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
