import { useRef } from 'react';

const MAX = 5; // degrees

export function Tilt({ className = '', children }) {
  const ref = useRef(null);
  const move = (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 2 * MAX}deg`);
    ref.current.style.setProperty('--rx', `${(0.5 - (e.clientY - box.top) / box.height) * 2 * MAX}deg`);
  };
  const reset = () => {
    ref.current.style.removeProperty('--rx');
    ref.current.style.removeProperty('--ry');
  };
  return (
    <div ref={ref} className={`tilt ${className}`} onPointerMove={move} onPointerLeave={reset}>
      <div className="tilt-body h-full">{children}</div>
    </div>
  );
}
