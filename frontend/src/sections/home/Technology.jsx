import { ArrowRight } from 'lucide-react';
import { AppLink } from '../../components/AppLink.jsx';
import { disciplines } from '../../data/technology.js';

export function Technology() {
  return (
    <section className="on-dark section">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <h2 className="h-section max-w-[16ch]">We recruit across the whole technology stack</h2>
          <p className="muted max-w-[52ch] text-lg">The tools below are where most searches start. What we screen for is how someone has used them, and on what kind of system.</p>
        </div>
        <ul className="rule mt-9 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:mt-12 lg:block lg:border-t">
          {disciplines.map((d) => (
            <li key={d.name} className="rule lg:border-b">
              <AppLink to={d.to} className="group relative flex h-full min-h-36 flex-col justify-between gap-4 rounded-2xl bg-navy-3/80 p-4 transition-[background-color,scale] duration-200 active:scale-[0.97] lg:grid lg:min-h-0 lg:grid-cols-[13rem_1.2fr_1fr_1.5rem] lg:items-center lg:gap-x-8 lg:rounded-none lg:bg-transparent lg:px-0 lg:py-6 lg:hover:bg-white/[0.04]">
                <span className="font-display text-2xl font-semibold tracking-tight transition-transform duration-300 lg:text-3xl lg:group-hover:translate-x-3">{d.name}</span>
                <span className="muted text-[0.95rem] leading-snug lg:hidden">{d.tools.join(', ')}</span>
                <span className="hidden flex-wrap gap-2 lg:flex">
                  {d.tools.map((t) => <span key={t} className="rounded bg-[#143158] px-2.5 py-1 text-[0.95rem] text-[#d8e6ff] transition-colors duration-300 group-hover:bg-blue">{t}</span>)}
                </span>
                <span className="muted hidden text-[0.95rem] lg:block">{d.roles}</span>
                <ArrowRight aria-hidden="true" className="absolute top-5 right-4 h-4 w-4 text-cyan transition-transform duration-300 group-hover:translate-x-1 lg:static lg:h-5 lg:w-5" />
              </AppLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
