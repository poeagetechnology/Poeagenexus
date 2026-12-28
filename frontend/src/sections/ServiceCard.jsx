import { ArrowRight } from 'lucide-react';
import { AppLink } from '../components/AppLink.jsx';
import { IsoGlyph } from '../components/IsoGlyph.jsx';
import { Tilt } from '../animations/Tilt.jsx';
import { servicePath } from '../data/services/index.js';

export function ServiceCard({ service, large = false, as: Heading = 'h3' }) {
  return (
    <Tilt className="h-full">
      <article className={`group relative flex h-full overflow-hidden rounded-(--radius-panel) border border-line bg-white p-6 shadow-[0_18px_40px_-28px_rgb(7_20_38/0.35)] transition-shadow duration-300 hover:shadow-[0_34px_60px_-30px_rgb(7_20_38/0.5)] ${large ? 'flex-col gap-5 lg:flex-row lg:items-center lg:gap-8 lg:p-8' : 'flex-col gap-5'}`}>
        <div className={`tilt-pop shrink-0 max-lg:rail-stage ${large ? 'lg:w-56' : 'lg:w-32'}`}><IsoGlyph name={service.glyph} className="w-full max-lg:mx-auto max-lg:max-w-44" /></div>
        <div className="flex grow flex-col">
          <Heading className={large ? 'text-[1.4rem] lg:text-[length:clamp(1.5rem,1.2rem+1vw,2.1rem)]' : 'text-[1.4rem] lg:text-xl'}>{service.name}</Heading>
          <p className="muted mt-3">{service.short}</p>
          <AppLink to={servicePath(service.slug)} className="mt-auto inline-flex items-center gap-2 pt-5 font-medium text-electric after:absolute after:inset-0" aria-label={`Explore service: ${service.name}`}>
            Explore service <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </AppLink>
        </div>
      </article>
    </Tilt>
  );
}
