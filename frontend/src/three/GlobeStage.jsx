import { Component, lazy, Suspense, useState } from 'react';
import { useNearViewport } from '../hooks/useNearViewport.js';
import { useRenderTier } from '../hooks/useRenderTier.js';

const Globe = lazy(() => import('./Globe.jsx'));
const TouchSphere = lazy(() => import('./TouchSphere.jsx'));

// If the GPU or driver fails, keep the still image and carry on.
export class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// Shows a still globe straight away and swaps in WebGL when the device and the moment are right.
export function GlobeStage({ className = '', priority = false, ...globe }) {
  const tier = useRenderTier();
  const [ref, { near, visible }] = useNearViewport('30%');
  const [ready, setReady] = useState(false);
  const live = tier !== 'static' && near;
  const Scene = tier === 'lite' ? TouchSphere : Globe;
  return (
    <div ref={ref} className={`relative aspect-square ${className}`} aria-hidden="true">
      {/* Phones are told 210px on purpose: behind text, the small file is sharp enough on any screen. */}
      <img src="/globe/globe.webp" srcSet="/globe/globe-640.webp 640w, /globe/globe.webp 1100w" sizes="(width < 56.25rem) 210px, 60vw" alt="" width="1100" height="1100" loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async"
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${live && ready ? 'opacity-0' : 'opacity-100'}`} />
      {live && (
        <SceneBoundary>
          <Suspense fallback={null}><Scene {...globe} active={visible} onReady={() => setReady(true)} /></Suspense>
        </SceneBoundary>
      )}
    </div>
  );
}
