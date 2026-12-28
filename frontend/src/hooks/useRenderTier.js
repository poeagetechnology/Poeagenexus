import { useEffect, useState } from 'react';

// 'full': WebGL scenes, for capable large screens. 'lite': the 2D touch globe, for phones and small tablets.
// 'static': the still image, for everyone else: reduced motion, data saver, weak computers, no JavaScript.
let cached;
function detect() {
  if (cached) return cached;
  const nav = navigator;
  const weak = (nav.deviceMemory && nav.deviceMemory < 4) || (nav.hardwareConcurrency && nav.hardwareConcurrency < 4);
  if (weak || nav.connection?.saveData) return (cached = 'static');
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    cached = gl ? 'full' : 'static';
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cached = 'static';
  }
  return cached;
}

export function useRenderTier() {
  const [tier, setTier] = useState('static');
  useEffect(() => {
    const wide = matchMedia('(min-width: 56.25rem)');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setTier(calm.matches || navigator.connection?.saveData ? 'static' : wide.matches ? detect() : 'lite');
    // Wait for the page itself to finish before spending time on 3D.
    const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 200));
    const start = () => idle(update, { timeout: 1500 });
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    wide.addEventListener('change', update);
    calm.addEventListener('change', update);
    return () => {
      window.removeEventListener('load', start);
      wide.removeEventListener('change', update);
      calm.removeEventListener('change', update);
    };
  }, []);
  return tier;
}
