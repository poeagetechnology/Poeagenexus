import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as shaders from './shaders.js';
import { arcCurve, loadLand, toVector } from './geo.js';

const rad = Math.PI / 180;
const material = (s, uniforms = {}, extra = {}) =>
  new THREE.ShaderMaterial({ vertexShader: s.vertex, fragmentShader: s.fragment, uniforms, transparent: true, depthWrite: false, ...extra });

function useDisposable(factory, deps) {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller supplies the dependencies
  const value = useMemo(factory, deps);
  useEffect(() => () => value.dispose(), [value]);
  return value;
}

function PointsLayer({ position, seed, shader, size }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const height = useThree((s) => s.size.height);
  const mat = useDisposable(() => material(shader, { uTime: { value: 0 }, uSize: { value: 1 } }), [shader]);
  const geo = useDisposable(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(position, 3));
    g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    return g;
  }, [position, seed]);
  useFrame((_, dt) => {
    mat.uniforms.uTime.value += Math.min(dt, 0.05);
    mat.uniforms.uSize.value = size * height * dpr;
  });
  return <points geometry={geo} material={mat} />;
}

function Arc({ from, to, color, offset }) {
  const mat = useDisposable(
    () => material(shaders.arc, { uTime: { value: 0 }, uOffset: { value: offset }, uDraw: { value: 0 }, uColor: { value: new THREE.Color(color) } }),
    [color, offset],
  );
  const geo = useDisposable(() => new THREE.TubeGeometry(arcCurve(from, to), 48, 0.0042, 6), [from, to]);
  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05);
    mat.uniforms.uTime.value += step;
    mat.uniforms.uDraw.value = Math.min(1, mat.uniforms.uDraw.value + step * (0.5 + offset * 0.4));
  });
  return <mesh geometry={geo} material={mat} />;
}

// Keeps the HTML skill cards pinned to their points on the surface. Cards fade out as the point turns away.
function LabelTracker({ labels, cards, spin }) {
  const anchors = useMemo(() => labels.map((l) => toVector(l.at[0], l.at[1], 1.06)), [labels]);
  const v = useMemo(() => new THREE.Vector3(), []);
  const eye = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    if (!spin.current) return;
    eye.copy(camera.position).normalize();
    anchors.forEach((anchor, i) => {
      const card = cards.current[i];
      if (!card) return;
      v.copy(anchor).applyMatrix4(spin.current.matrixWorld);
      const facing = v.dot(eye) / v.length();
      v.project(camera);
      card.style.opacity = THREE.MathUtils.smoothstep(facing, 0.3, 0.55);
      card.style.transform = `translate3d(${((v.x + 1) / 2) * size.width + 12}px, ${((1 - v.y) / 2) * size.height}px, 0) translateY(-50%)`;
    });
  });
  return null;
}

// Slow drifting particles around the planet.
function Dust({ count = 220 }) {
  const ref = useRef(null);
  const [position, seed] = useMemo(() => {
    const p = new Float32Array(count * 3);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      const r = (k) => Math.abs((Math.sin(i * k) * 43758.5453) % 1);
      new THREE.Vector3(r(12.9) - 0.5, (r(78.2) - 0.5) * 0.8, r(37.7) - 0.5).normalize().multiplyScalar(1.25 + r(91.3) * 0.7).toArray(p, i * 3);
      s[i] = r(5.1);
    }
    return [p, s];
  }, [count]);
  useFrame((_, dt) => {
    ref.current.rotation.y -= Math.min(dt, 0.05) * 0.02;
  });
  return <group ref={ref}><PointsLayer position={position} seed={seed} shader={shaders.dots} size={0.0065} /></group>;
}

function Planet({ land, arcs, labels, focus, drag, spinSpeed, cards }) {
  const spin = useRef(null);
  const angle = useRef({ x: focus[0] * rad, y: -focus[1] * rad, drift: 0 });
  const coreMat = useDisposable(() => material(shaders.core, {}, { transparent: false, depthWrite: true }), []);
  const haloMat = useDisposable(() => material(shaders.halo, {}, { side: THREE.BackSide, blending: THREE.AdditiveBlending }), []);
  const { ends, endSeeds } = useMemo(() => {
    const unique = [...new Map(arcs.flatMap((a) => [a.from, a.to]).map((p) => [p.join(), p])).values()];
    return { ends: new Float32Array(unique.flatMap(([lat, lon]) => toVector(lat, lon, 1.006).toArray())), endSeeds: new Float32Array(unique.map((_, i) => (i * 0.37) % 1)) };
  }, [arcs]);

  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05);
    const a = angle.current;
    const d = drag.current;
    if (!d.active) {
      d.x *= 1 - step * 2.2;
      d.y *= 1 - step * 2.2;
      a.drift += step * spinSpeed;
    }
    const targetY = -focus[1] * rad + a.drift + d.totalX;
    const targetX = THREE.MathUtils.clamp(focus[0] * rad + d.totalY, -0.9, 0.9);
    d.totalX += d.x * step;
    d.totalY = THREE.MathUtils.clamp(d.totalY + d.y * step, -0.7, 0.7);
    const ease = 1 - Math.exp(-step * 3.5);
    a.x += (targetX - a.x) * ease;
    a.y += (targetY - a.y) * ease;
    spin.current.rotation.set(a.x, a.y, 0);
  });

  return (
    <>
      <mesh material={haloMat} scale={1.17}><sphereGeometry args={[1, 48, 48]} /></mesh>
      <group ref={spin}>
        <mesh material={coreMat}><sphereGeometry args={[1, 64, 64]} /></mesh>
        <PointsLayer {...land} shader={shaders.dots} size={0.0145} />
        <PointsLayer key={ends.length} position={ends} seed={endSeeds} shader={shaders.nodes} size={0.14} />
        {arcs.map((a, i) => <Arc key={`${a.from}-${a.to}`} {...a} offset={(i * 0.618) % 1} />)}
        <LabelTracker labels={labels} cards={cards} spin={spin} />
      </group>
      <Dust />
    </>
  );
}

const NONE = [];

export default function Globe({ arcs, labels = NONE, focus, active, spinSpeed = 0.035, onReady }) {
  const [land, setLand] = useState(null);
  const [dpr, setDpr] = useState(1.75);
  const cards = useRef([]);
  const drag = useRef({ active: false, x: 0, y: 0, totalX: 0, totalY: 0, px: 0, py: 0, t: 0 });

  useEffect(() => {
    let alive = true;
    loadLand().then((l) => alive && setLand(l)).catch(() => {}); // the still image simply stays in place
    return () => {
      alive = false;
    };
  }, []);

  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(drag.current, { active: true, px: e.clientX, py: e.clientY, x: 0, y: 0, t: e.timeStamp });
  };
  const move = (e) => {
    const d = drag.current;
    if (!d.active) return;
    const dt = Math.max(0.008, (e.timeStamp - d.t) / 1000);
    const dx = (e.clientX - d.px) * 0.005;
    const dy = (e.clientY - d.py) * 0.004;
    d.totalX += dx;
    d.totalY = THREE.MathUtils.clamp(d.totalY + dy, -0.7, 0.7);
    Object.assign(d, { px: e.clientX, py: e.clientY, t: e.timeStamp, x: THREE.MathUtils.clamp(dx / dt, -3, 3), y: THREE.MathUtils.clamp(dy / dt, -2, 2) });
  };
  const up = () => {
    drag.current.active = false;
  };

  if (!land) return null;
  return (
    <div className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <Canvas dpr={[1, dpr]} frameloop={active ? 'always' : 'never'} camera={{ position: [0, 0, 3.35], fov: 42 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={() => requestAnimationFrame(() => onReady?.())}>
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <Planet land={land} arcs={arcs} labels={labels} focus={focus} drag={drag} spinSpeed={spinSpeed} cards={cards} />
      </Canvas>
      {labels.map((l, i) => (
        <div key={l.title} ref={(el) => { cards.current[i] = el; }} style={{ opacity: 0 }}
          className="pointer-events-none absolute top-0 left-0 whitespace-nowrap rounded-lg border border-[#9cc3ff]/25 bg-[#0c2140]/85 px-3.5 py-2.5 leading-tight text-white shadow-[0_14px_30px_-10px_rgb(0_0_0/0.6)]">
          <span className="block font-display text-sm font-semibold">{l.title}</span>
          <span className="mt-0.5 block text-[0.8rem] text-[#a9c3e8]">{l.detail}</span>
        </div>
      ))}
    </div>
  );
}
