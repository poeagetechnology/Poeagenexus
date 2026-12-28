import { useEffect, useRef } from 'react';
import { animate, inView, stagger } from 'framer-motion';

// Fades content in as it is scrolled to. The HTML is always visible by default: content is
// only hidden in the browser, only while still below the fold, and never with reduced motion.
export function Reveal({ as: Tag = 'div', children, each = false, ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const targets = each ? [...el.children] : [el];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || el.getBoundingClientRect().top < innerHeight) return undefined;
    targets.forEach((t) => Object.assign(t.style, { opacity: 0, transform: 'translateY(22px)' }));
    let controls;
    const stop = inView(el, () => {
      controls = animate(targets, { opacity: 1, transform: 'translateY(0px)' }, { duration: 0.6, delay: stagger(0.06), ease: [0.22, 1, 0.36, 1] });
      controls.then(() => targets.forEach((t) => Object.assign(t.style, { opacity: '', transform: '' })));
    }, { margin: '0px 0px -6% 0px' });
    return () => {
      stop();
      controls?.stop();
      targets.forEach((t) => Object.assign(t.style, { opacity: '', transform: '' }));
    };
  }, [each]);
  return <Tag ref={ref} {...props}>{children}</Tag>;
}
