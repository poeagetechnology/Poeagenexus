import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { AnimatePresence, domAnimation, LazyMotion, m, MotionConfig } from 'framer-motion';
import { ChevronDown, Mail, Menu, Phone, X } from 'lucide-react';
import { AppLink } from './AppLink.jsx';
import { IsoGlyph } from './IsoGlyph.jsx';
import { Logo } from './Logo.jsx';
import { SocialLinks } from './SocialLinks.jsx';
import { company } from '../data/company.js';
import { serviceGroups, servicePath } from '../data/services/index.js';

const links = [['Home', '/'], ['About', '/about'], ['Services', '/services'], ['Industries', '/industries'], ['Global Solutions', '/services/global-talent-solutions'], ['Insights', '/insights'], ['Contact', '/contact']];
const linkClass = ({ isActive }) => `rounded px-3 py-2 text-[0.95rem] transition-colors hover:text-white ${isActive ? 'text-white underline decoration-cyan decoration-2 underline-offset-8' : 'text-[#c3d1e6]'}`;

function MegaMenu({ id }) {
  return (
    <m.div id={id} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
      className="absolute inset-x-0 top-full border-t border-line bg-white text-ink shadow-[0_30px_60px_-20px_rgb(7_20_38/0.45)]">
      <div className="wrap grid grid-cols-[1.5fr_1fr_1fr_0.95fr] gap-8 py-9">
        {serviceGroups.map((group) => (
          <div key={group.name}>
            <h2 className="px-3 text-sm font-semibold tracking-normal text-[#5b6980]">{group.name}</h2>
            <ul className={`mt-3 grid gap-1 ${group.services.length > 4 ? 'grid-cols-2' : ''}`}>
              {group.services.map((s) => (
                <li key={s.slug}>
                  <AppLink to={servicePath(s.slug)} className="group flex items-center gap-3 rounded-lg px-3 py-2 font-medium leading-snug hover:bg-mist">
                    <IsoGlyph name={s.glyph} className="h-9 w-9 shrink-0" />
                    {s.name}
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="on-dark flex flex-col justify-between rounded-(--radius-panel) p-6">
          <p className="font-display text-lg font-semibold leading-snug">Not sure which service fits? Describe the situation and we will suggest one.</p>
          <div className="mt-6 grid gap-3 text-[0.95rem]">
            <AppLink to="/contact" className="btn btn-light min-h-11 py-2">Ask a question</AppLink>
            <AppLink to="/services" className="link justify-self-start">All services</AppLink>
          </div>
        </div>
      </div>
    </m.div>
  );
}

export function Header() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const megaButton = useRef(null);
  const mobileButton = useRef(null);
  const header = useRef(null);
  const closeTimer = useRef();

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 12);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  // Close every menu after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMega(false);
    setMobile(false);
  }

  useEffect(() => {
    if (!mega && !mobile) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (mega) megaButton.current?.focus();
      if (mobile) mobileButton.current?.focus();
      setMega(false);
      setMobile(false);
    };
    const onOutside = (e) => {
      if (!header.current?.contains(e.target)) setMega(false);
    };
    addEventListener('keydown', onKey);
    addEventListener('pointerdown', onOutside);
    document.body.style.overflow = mobile ? 'hidden' : '';
    return () => {
      removeEventListener('keydown', onKey);
      removeEventListener('pointerdown', onOutside);
      document.body.style.overflow = '';
    };
  }, [mega, mobile]);

  // A short delay lets the pointer cross the gap between the button and the panel.
  const hover = (open) => (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(closeTimer.current);
    if (open) setMega(true);
    else closeTimer.current = setTimeout(() => setMega(false), 180);
  };
  const solid = scrolled || mega || mobile;

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <header ref={header} className={`site-header fixed inset-x-0 top-0 z-50 text-white transition-colors duration-300 ${solid ? 'bg-navy' : 'bg-linear-to-b from-navy via-navy/80 to-transparent'}`}
          onBlur={(e) => { if (mega && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMega(false); }}>
          <div className="wrap flex h-16 items-center xl:h-18 justify-between gap-6">
            <AppLink to="/" aria-label="Poeage Nexus, home"><Logo className="h-11 xl:h-13" /></AppLink>
            <nav aria-label="Main" className="hidden xl:block">
              <ul className="flex items-center">
                {links.map(([label, to]) => label === 'Services' ? (
                  <li key={to} onPointerEnter={hover(true)} onPointerLeave={hover(false)} className="flex items-center">
                    <button ref={megaButton} type="button" aria-expanded={mega} aria-controls="services-menu" onClick={(e) => setMega(e.nativeEvent.pointerType === 'mouse' ? true : !mega)}
                      className={`${linkClass({ isActive: pathname.startsWith('/services') && pathname !== '/services/global-talent-solutions' })} flex items-center gap-1.5`}>
                      Services <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${mega ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence>{mega && <MegaMenu id="services-menu" />}</AnimatePresence>
                  </li>
                ) : <li key={to}><NavLink to={to} end={to === '/'} viewTransition className={linkClass}>{label}</NavLink></li>)}
              </ul>
            </nav>
            <div className="flex items-center gap-3">
              <AppLink to="/hire-talent" className="btn btn-primary hidden min-h-11 py-2 lg:inline-flex">Hire talent</AppLink>
              <button ref={mobileButton} type="button" aria-expanded={mobile} aria-controls="mobile-menu" onClick={() => setMobile(!mobile)} className="-mr-2 grid h-12 w-12 place-items-center xl:hidden">
                {mobile ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
                <span className="sr-only">{mobile ? 'Close menu' : 'Open menu'}</span>
              </button>
            </div>
          </div>
          <AnimatePresence>
            {mobile && (
              <m.nav id="mobile-menu" aria-label="Main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
                className="on-dark rule h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t xl:hidden">
                <div className="wrap pt-4 pb-12">
                  <ul>
                    {links.map(([label, to], i) => (
                      <m.li key={to} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i, duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="rule border-b">
                        {label === 'Services' ? (
                          <details className="group">
                            <summary className="flex list-none items-center justify-between py-4 font-display text-2xl font-semibold [&::-webkit-details-marker]:hidden">
                              Services <ChevronDown aria-hidden="true" className="transition-transform group-open:rotate-180" />
                            </summary>
                            <div className="pb-5">
                              {serviceGroups.map((g) => (
                                <div key={g.name} className="mb-4">
                                  <p className="muted text-sm">{g.name}</p>
                                  <ul>{g.services.map((s) => <li key={s.slug}><AppLink to={servicePath(s.slug)} className="block py-2">{s.name}</AppLink></li>)}</ul>
                                </div>
                              ))}
                              <AppLink to="/services" className="link">All services</AppLink>
                            </div>
                          </details>
                        ) : <AppLink to={to} className="block py-4 font-display text-2xl font-semibold">{label}</AppLink>}
                      </m.li>
                    ))}
                  </ul>
                  <div className="mt-8 grid grid-cols-2 gap-3">
                    <AppLink to="/hire-talent" className="btn btn-primary">Hire talent</AppLink>
                    <AppLink to="/careers" className="btn btn-ghost">Find a job</AppLink>
                    {company.phone && <a href={`tel:${company.phone.replace(/[^\d+]/g, '')}`} className="btn btn-ghost"><Phone aria-hidden="true" className="h-5 w-5" />Call</a>}
                    {company.email && <a href={`mailto:${company.email}`} className="btn btn-ghost"><Mail aria-hidden="true" className="h-5 w-5" />Email</a>}
                  </div>
                  <SocialLinks className="mt-6 justify-center" />
                </div>
              </m.nav>
            )}
          </AnimatePresence>
        </header>
      </LazyMotion>
    </MotionConfig>
  );
}
