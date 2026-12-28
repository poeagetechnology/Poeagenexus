import { useState } from 'react';
import { AppLink } from '../../components/AppLink.jsx';
import { industries } from '../../data/industries.js';

export function Industries() {
  const [active, setActive] = useState(0);
  const current = industries[active];
  return (
    <section className="section bg-mist">
      <div className="wrap grid gap-5 lg:gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
        <div>
          <h2 className="h-section">Industries we serve</h2>
          <ul className="mt-6 flex flex-wrap gap-2 lg:hidden">
            {industries.map((ind, i) => (
              <li key={ind.id}><button type="button" aria-pressed={i === active} onClick={() => setActive(i)} className={`min-h-11 rounded-full border px-4 text-[0.95rem] font-medium transition-colors ${i === active ? 'border-electric bg-electric text-white' : 'border-[#c4d1e2] bg-white'}`}>{ind.name}</button></li>
            ))}
          </ul>
          <ul className="mt-8 hidden lg:block">
            {industries.map((ind, i) => (
              <li key={ind.id}>
                <AppLink to={`/industries#${ind.id}`} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}
                  className={`block py-2 font-display text-[clamp(1.5rem,1rem+2vw,2.6rem)] font-semibold leading-tight tracking-[-0.025em] transition-colors duration-200 ${i === active ? 'lg:text-electric' : 'lg:text-[#5f7290]'}`}>
                  {ind.name}
                </AppLink>
              </li>
            ))}
          </ul>
        </div>
        <div aria-live="polite">
          <div key={current.id} className="swap on-dark rounded-(--radius-panel) p-6 lg:sticky lg:top-28 lg:p-9">
            <h3 className="text-2xl">{current.name}</h3>
            <p className="muted mt-3">{current.line}</p>
            <h4 className="mt-6 font-sans text-base lg:mt-8 font-semibold tracking-normal">Roles we are often asked for</h4>
            <ul className="mt-2">{current.roles.map((r) => <li key={r} className="rule border-b py-2.5 last:border-0">{r}</li>)}</ul>
            <AppLink to={`/industries#${current.id}`} className="link mt-6 inline-block">How we hire for {current.name}</AppLink>
          </div>
        </div>
      </div>
    </section>
  );
}
