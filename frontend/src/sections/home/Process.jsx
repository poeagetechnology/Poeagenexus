import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AppLink } from '../../components/AppLink.jsx';
import { stages } from '../../data/process.js';
import { useNearViewport } from '../../hooks/useNearViewport.js';
import { useRenderTier } from '../../hooks/useRenderTier.js';
import { SceneBoundary } from '../../three/GlobeStage.jsx';

const TalentField = lazy(() => import('../../three/TalentField.jsx'));

// On phones each card slides over the previous one; colours deepen towards the joining date.
const deck = ['bg-[#e6efff]', 'bg-[#d5e4ff]', 'bg-[#bfd6ff]', 'bg-[#2058db] is-dark', 'bg-blue is-dark', 'bg-navy is-dark'];

// Six stages in normal document flow. On capable screens a sticky 3D crowd follows the scroll position.
export function Process() {
  const tier = useRenderTier();
  const [ref, { near, visible }] = useNearViewport('50%');
  const list = useRef(null);
  const progress = useRef(0);
  const [stage, setStage] = useState(0);
  const full = tier === 'full';

  useEffect(() => {
    if (!full) return undefined;
    let context;
    let cancelled = false;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      context = gsap.context(() => {
        ScrollTrigger.create({
          trigger: list.current, start: 'top 50%', end: 'bottom 50%',
          onUpdate: ({ progress: p }) => {
            const position = Math.min(5.999, p * 6);
            const index = Math.floor(position);
            // Hold each stage for a while, then move on to the next.
            progress.current = Math.max(0, Math.min(5, index + Math.max(0, position - index - 0.45) / 0.55));
            setStage(index);
          },
        });
      });
    });
    return () => {
      cancelled = true;
      context?.revert();
    };
  }, [full]);

  return (
    <section ref={ref} className="section" aria-labelledby="process-heading">
      <div className="wrap">
        <h2 id="process-heading" className="h-section max-w-[18ch]">From one open role to one new colleague</h2>
        <p className="lead mt-5 max-w-[56ch]">Six stages, the same for every search. You always know which one you are in and what comes next.</p>
        <div className={`mt-8 grid gap-x-16 lg:mt-12 ${full ? 'grid-cols-[1fr_1.45fr]' : ''}`}>
          <ol ref={list} className={full ? '' : 'grid gap-x-10 gap-y-4 lg:grid-cols-3 lg:gap-y-10'}>
            {stages.map((s, i) => (
              <li key={s.name} style={{ '--i': i }} className={full ? `flex min-h-[72vh] flex-col justify-center transition-opacity duration-500 ${stage === i ? 'opacity-100' : 'opacity-45'}` : `max-lg:deck ${deck[i]} lg:border-t-2 lg:border-electric lg:bg-transparent! lg:pt-5`}>
                <span className="font-display text-lg font-semibold text-(--step)" aria-hidden="true">{i + 1}</span>
                <h3 className={`mt-1 ${full ? 'h-block' : 'text-2xl lg:text-xl'}`}>{s.name}</h3>
                <p className="muted mt-3 max-w-[44ch]">{s.short}</p>
                <p className="mt-4 max-w-[44ch] text-[0.95rem]"><strong className="font-semibold">You receive:</strong> {s.output.toLowerCase()}.</p>
              </li>
            ))}
          </ol>
          {full && (
            <div aria-hidden="true">
              <div className="sticky top-20 flex h-[calc(100vh-6rem)] flex-col">
                <div className="min-h-0 grow [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent),linear-gradient(to_bottom,transparent,black_10%,black_84%,transparent)]">
                {near && <SceneBoundary><Suspense fallback={null}><TalentField progress={progress} active={visible} /></Suspense></SceneBoundary>}
                </div>
                <p className="muted pb-6 text-center text-sm">{stages[stage].scene}</p>
              </div>
            </div>
          )}
        </div>
        <p className="mt-8 lg:mt-12"><AppLink to="/recruitment-process" className="link font-medium">Read the recruitment process in detail</AppLink></p>
      </div>
    </section>
  );
}
