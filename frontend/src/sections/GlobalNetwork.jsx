import { useId, useState } from 'react';
import { GlobeStage } from '../three/GlobeStage.jsx';
import { hiringRoutes } from '../data/network.js';
import { AppLink } from '../components/AppLink.jsx';

export function GlobalNetwork({ heading = 'Talent does not stop at a border', link = true }) {
  const [active, setActive] = useState(0);
  const name = useId();
  const route = hiringRoutes[active];
  return (
    <section className="on-dark section overflow-hidden">
      <div className="wrap grid items-center gap-6 lg:gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <figure className="order-2 mx-auto -my-4 w-[calc(100%+2.5rem)] max-w-xl max-lg:-ml-5 sm:max-lg:mx-auto lg:order-none lg:my-0 lg:w-full lg:max-w-none">
          <GlobeStage className="lg:-ml-16" arcs={route.arcs} focus={route.focus} spinSpeed={0.012} />
          <figcaption className="muted text-center text-sm">Example connections. They do not represent offices or client locations.</figcaption>
        </figure>
        <div className="max-lg:contents">
          <div className="order-1">
            <h2 className="h-section max-w-[14ch]">{heading}</h2>
            <p className="lead mt-5">International recruitment is mostly coordination. Tell us which way you are hiring:</p>
          </div>
          <div className="order-3">
          <fieldset className="grid gap-2 lg:mt-7">
            <legend className="sr-only">Hiring direction</legend>
            {hiringRoutes.map((r, i) => (
              <label key={r.id} className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3.5 font-medium transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-cyan ${i === active ? 'border-cyan bg-[#0d2a4b]' : 'rule hover:border-white/50'}`}>
                <input type="radio" name={name} checked={i === active} onChange={() => setActive(i)} className="h-4 w-4 accent-cyan outline-none" />
                {r.name}
              </label>
            ))}
          </fieldset>
          <div aria-live="polite" className="mt-6 lg:min-h-44">
            <p>{route.body}</p>
            <p className="muted mt-4"><strong className="font-semibold text-white">To settle first:</strong> {route.settle.toLowerCase()}.</p>
          </div>
          {link && <AppLink to="/services/global-talent-solutions" className="btn btn-ghost mt-6 max-sm:w-full">Global talent solutions</AppLink>}
          </div>
        </div>
      </div>
    </section>
  );
}
