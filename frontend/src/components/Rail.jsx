import { useEffect, useRef, useState } from 'react';

// A list that becomes a swipeable row on phones and tablets, and stays a normal grid from `lg` up.
// `className` holds the grid classes for large screens. Swiping, snapping and keyboard scrolling are native.
export function Rail({ label, className = '', children }) {
  const ref = useRef(null);
  const bar = useRef(null);
  const [swipes, setSwipes] = useState(false);
  useEffect(() => {
    const el = ref.current;
    const update = () => {
      const room = el.scrollWidth - el.clientWidth;
      setSwipes(room > 4);
      if (!bar.current) return;
      const share = el.clientWidth / el.scrollWidth;
      bar.current.style.width = `${share * 100}%`;
      bar.current.style.transform = `translateX(${room > 0 ? (el.scrollLeft / room) * (1 / share - 1) * 100 : 0}%)`;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, []);
  return (
    <>
      <ul ref={ref} className={`rail ${className}`} aria-label={label} tabIndex={swipes ? 0 : undefined}>{children}</ul>
      <div aria-hidden="true" className="mt-5 h-1 overflow-hidden rounded-full bg-[#7f95b5]/30 lg:hidden"><div ref={bar} className="h-full w-1/4 rounded-full bg-electric" /></div>
    </>
  );
}
