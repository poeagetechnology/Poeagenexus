import { useEffect, useRef, useState } from 'react';

// `near` mounts heavy content shortly before it is needed; `visible` pauses it when off screen.
export function useNearViewport(margin = '60%') {
  const ref = useRef(null);
  const [state, setState] = useState({ near: false, visible: false });
  useEffect(() => {
    const el = ref.current;
    const near = new IntersectionObserver(([e]) => setState((s) => ({ ...s, near: e.isIntersecting })), { rootMargin: `${margin} 0px` });
    const visible = new IntersectionObserver(([e]) => setState((s) => ({ ...s, visible: e.isIntersecting })));
    near.observe(el);
    visible.observe(el);
    return () => {
      near.disconnect();
      visible.disconnect();
    };
  }, [margin]);
  return [ref, state];
}
