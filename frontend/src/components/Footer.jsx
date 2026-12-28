import { useId, useState } from 'react';
import { ChevronDown, Mail, Phone } from 'lucide-react';
import { AppLink } from './AppLink.jsx';
import { Logo } from './Logo.jsx';
import { WhatsAppIcon } from './WhatsAppIcon.jsx';
import { SocialLinks } from './SocialLinks.jsx';
import { NewsletterForm } from './forms/NewsletterForm.jsx';
import { company, whatsappLink } from '../data/company.js';
import { services, servicePath } from '../data/services/index.js';

const columns = [
  ['Services', services.map((s) => [s.name, servicePath(s.slug)]), 'lg:col-span-2 [&_ul]:sm:columns-2 [&_li]:break-inside-avoid'],
  ['Company', [['About us', '/about'], ['Industries', '/industries'], ['Recruitment process', '/recruitment-process'], ['Insights', '/insights'], ['Contact', '/contact']]],
  ['Get started', [['Hire talent', '/hire-talent'], ['Career opportunities', '/careers'], ['HR consultation', '/services/hr-outsourcing#consultation']]],
];

// Lists fold on phones; on large screens they are always open and the button is only a heading.
function Column({ title, items, className = '' }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <nav aria-label={title} className={`rule max-lg:border-b ${className}`}>
      <h2 className="text-base font-semibold tracking-normal">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex min-h-14 w-full items-center justify-between lg:hidden">
          {title}<ChevronDown aria-hidden="true" className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        <span className="hidden lg:inline">{title}</span>
      </h2>
      <ul id={id} className={`max-lg:pb-4 lg:mt-3 ${open ? '' : 'max-lg:hidden'}`}>
        {items.map(([label, to]) => <li key={to}><AppLink to={to} className="muted inline-block py-2 hover:text-white lg:py-1.5 lg:text-[0.95rem]">{label}</AppLink></li>)}
      </ul>
    </nav>
  );
}

const Tile = ({ href, icon: Icon, label, ...rest }) => (
  <a href={href} className="flex min-h-20 grow basis-0 flex-col items-center justify-center gap-2 rounded-2xl bg-navy-3 text-[0.95rem] font-medium transition-transform active:scale-[0.97]" {...rest}><Icon aria-hidden="true" className="h-6 w-6 text-cyan" />{label}</a>
);

export function Footer() {
  const contacts = [
    company.email && [company.email, `mailto:${company.email}`],
    company.phone && [company.phone, `tel:${company.phone.replace(/[^\d+]/g, '')}`],
    company.whatsapp && ['WhatsApp', whatsappLink('Hello Poeage Nexus, I have a question.')],
  ].filter(Boolean);
  return (
    <footer className="on-dark rule border-t">
      <div className="wrap pt-12 pb-32 lg:pt-16 lg:pb-28">
        <div className="grid gap-8 lg:gap-12 lg:grid-cols-[1.1fr_2.4fr]">
          <div className="lg:max-w-sm">
            <Logo alt="Poeage Nexus" className="h-20" />
            <p className="muted mt-5">{company.tagline}</p>
            <div className="mt-6 flex gap-2.5 empty:hidden lg:hidden">
              {company.phone && <Tile href={contacts.find(([, h]) => h.startsWith('tel:'))[1]} icon={Phone} label="Call" />}
              {company.email && <Tile href={`mailto:${company.email}`} icon={Mail} label="Email" />}
              {company.whatsapp && <Tile href={whatsappLink('Hello Poeage Nexus, I have a question.')} icon={WhatsAppIcon} label="WhatsApp" />}
            </div>
            {(contacts.length > 0 || company.address) && (
              <address className="mt-5 grid gap-1.5 not-italic max-lg:hidden">
                {contacts.map(([label, href]) => <a key={href} href={href} className="break-words underline-offset-4 hover:underline">{label}</a>)}
                {company.address && <span className="muted whitespace-pre-line">{company.address}</span>}
              </address>
            )}
            <SocialLinks className="mt-6" />
            <NewsletterForm />
          </div>
          <div className="rule grid max-lg:border-t lg:grid-cols-4 lg:gap-10">
            {columns.map(([title, items, className]) => <Column key={title} {...{ title, items, className }} />)}
          </div>
        </div>
        <div className="rule muted mt-8 flex flex-col gap-4 pt-0 lg:mt-14 lg:border-t lg:pt-6 text-sm md:flex-row md:items-center md:justify-between">
          <p suppressHydrationWarning>© {new Date().getFullYear()} {company.parent}. {company.name} is a brand of {company.parent}.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><AppLink to="/privacy-policy" className="hover:text-white">Privacy policy</AppLink></li>
            <li><AppLink to="/terms-and-conditions" className="hover:text-white">Terms and conditions</AppLink></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
