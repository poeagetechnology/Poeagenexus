import { AppLink } from '../../components/AppLink.jsx';
import { GlobeStage } from '../../three/GlobeStage.jsx';
import { heroGlobe } from '../../data/network.js';

export function Hero() {
  return (
    <section className="on-dark relative isolate flex min-h-svh flex-col overflow-hidden">
      <div className="order-last -mt-6 -mb-[30vw] w-[122vw] max-w-[46rem] shrink-0 self-center sm:-mb-40 desk:absolute desk:top-1/2 desk:right-[-19vw] desk:-z-10 desk:m-0 desk:w-[min(74vw,120svh)] desk:max-w-none desk:-translate-y-[44%]">
        <GlobeStage priority {...heroGlobe} />
      </div>
      <div className="wrap pointer-events-none flex flex-col pt-28 sm:pt-32 desk:grow desk:justify-center desk:pt-24 desk:pb-16">
        <div className="pointer-events-auto max-w-[50rem]">
          <h1 className="text-[clamp(1.8rem,0.55rem+7.1vw,3.5rem)] desk:text-[clamp(2.45rem,1.2rem+3.6vw,5.25rem)] leading-[1.06] tracking-[-0.035em]">
            <span className="block">The Right Talent.</span> <span className="block">The Right Strategy.</span> <span className="block">The Future of Work.</span>
          </h1>
          <p className="mt-5 max-w-[34rem] text-[1.0625rem] desk:mt-7 leading-relaxed text-[#c3d1e6] lg:text-xl">Empowering businesses with intelligent IT recruitment, integrated HR outsourcing and global workforce solutions.</p>
          <div className="mt-7 flex flex-wrap gap-3 max-sm:[&>.btn]:grow max-sm:[&>.btn]:px-2.5 max-sm:[&>.btn]:text-[0.95rem] sm:gap-4 desk:mt-9">
            <AppLink to="/hire-talent" className="btn btn-primary">Hire IT talent</AppLink>
            <AppLink to="/services" className="btn btn-ghost bg-navy/70">Explore our solutions</AppLink>
          </div>
        </div>
      </div>
    </section>
  );
}
