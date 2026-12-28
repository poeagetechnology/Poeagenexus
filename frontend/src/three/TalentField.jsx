import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Canvas, useFrame, useThree } from '@react-three/fiber';

// An abstract crowd that reorganises itself through the six recruitment stages.
// Figure 0 is the person who is eventually hired. The empty outline at the centre is the vacancy.
const COUNT = 300;
const palette = { faint: new THREE.Color('#a8c0e4'), soft: new THREE.Color('#8db0ea'), blue: new THREE.Color('#2563eb'), pale: new THREE.Color('#12305c'), cyan: new THREE.Color('#06b6d4') };
const rand = (i, k) => Math.abs((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1);

const SHORTLIST = 5;
const TEAM = 24;
function layout(stage, i) {
  const g = Math.floor(i / 20) - 7;
  const h = (i % 20) - 9.5;
  const field = [h * 0.95 + (rand(i, 1) - 0.5) * 0.55, 0, g * 0.95 + (rand(i, 2) - 0.5) * 0.55];
  const hired = i === 0;
  const passed = i < 40;
  const short = i < SHORTLIST;
  const team = i >= 100 && i < 100 + TEAM;
  switch (stage) {
    case 0: { // a quiet ring around one empty place
      const a = (i / COUNT) * Math.PI * 2 * 3;
      const r = 3.5 + (i % 3) * 0.75;
      return [Math.cos(a) * r, 0, Math.sin(a) * r, 0.5, i % 9 ? 'faint' : 'soft'];
    }
    case 1: // everyone who might fit
      return [field[0], 0, field[2] + (Math.hypot(field[0], field[2]) < 1.2 ? 1.2 : 0), 0.72, i % 4 ? 'soft' : 'blue'];
    case 2: { // those who match step forward, the rest recede
      if (!passed) return [field[0] * 1.12, -0.5, field[2] * 1.12 - 1, 0.36, 'faint'];
      return [((i % 10) - 4.5) * 1.15, 0, 2.2 + Math.floor(i / 10) * 1.1, 0.95, 'blue'];
    }
    case 3: // a handful remain
      if (short) return [(((i + 2) % 5) - 2) * 1.5, 0, 3, 1.3, hired ? 'cyan' : 'pale'];
      return [field[0] * 1.2, -0.6, field[2] * 1.1 - 3, 0.3, 'faint'];
    case 4: { // one candidate meets the team
      if (hired) return [0, 0, 2.6, 1.4, 'cyan'];
      if (short) return [-4.6 + i * 0.7, 0, 3.4, 0.6, 'soft'];
      if (i >= 100 && i < 107) {
        const a = Math.PI + ((i - 100) / 6) * Math.PI;
        return [Math.cos(a) * 3.1, 0, Math.sin(a) * 2.7 - 0.2, 1.15, 'blue'];
      }
      return [field[0] * 1.2, -0.6, field[2] - 5, 0.3, 'faint'];
    }
    default: { // the empty place is filled
      if (hired) return [0, 0, 0, 1.4, 'cyan'];
      if (team) {
        const slot = i - 100 + (i - 100 >= 12 ? 1 : 0);
        return [((slot % 5) - 2) * 1.55, 0, (Math.floor(slot / 5) - 2) * 1.55, 1.15, i % 3 ? 'blue' : 'pale'];
      }
      const a = rand(i, 4) * Math.PI * 2;
      const r = 8 + rand(i, 5) * 4;
      return [Math.cos(a) * r, -0.6, Math.sin(a) * r, 0.28, 'faint'];
    }
  }
}

function buildFrames() {
  return Array.from({ length: 6 }, (_, stage) => {
    const data = new Float32Array(COUNT * 7);
    for (let i = 0; i < COUNT; i += 1) {
      const [x, y, z, s, tone] = layout(stage, i);
      const c = palette[tone];
      data.set([x, y, z, s, c.r, c.g, c.b], i * 7);
    }
    return data;
  });
}

function figureGeometry() {
  const body = new THREE.CylinderGeometry(0.13, 0.27, 0.62, 14).translate(0, 0.31, 0);
  const shoulders = new THREE.SphereGeometry(0.13, 14, 8).translate(0, 0.62, 0);
  const head = new THREE.SphereGeometry(0.17, 16, 12).translate(0, 0.9, 0);
  return mergeGeometries([body, shoulders, head]);
}

const smooth = (t) => t * t * (3 - 2 * t);

function Crowd({ progress }) {
  const mesh = useRef(null);
  const vacancy = useRef(null);
  const shown = useRef(-1);
  const frames = useMemo(buildFrames, []);
  const geometry = useMemo(figureGeometry, []);
  const camera = useThree((s) => s.camera);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useLayoutEffect(() => {
    mesh.current.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.current.setColorAt(0, palette.faint); // allocates the colour buffer
  }, []);

  useFrame((state, dt) => {
    const target = progress.current;
    if (shown.current < 0) shown.current = target;
    shown.current += (target - shown.current) * (1 - Math.exp(-Math.min(dt, 0.05) * 7));
    const p = THREE.MathUtils.clamp(shown.current, 0, 5);
    const from = Math.min(4, Math.floor(p));
    const local = p - from;
    const a = frames[from];
    const b = frames[from + 1];
    const m = mesh.current.instanceMatrix.array;
    const col = mesh.current.instanceColor.array;
    const time = state.clock.elapsedTime;
    for (let i = 0; i < COUNT; i += 1) {
      const wait = i === 0 ? 0 : rand(i, 3) * 0.35;
      const t = smooth(THREE.MathUtils.clamp((local - wait) / (1 - 0.35), 0, 1));
      const k = i * 7;
      const s = a[k + 3] + (b[k + 3] - a[k + 3]) * t;
      const hop = Math.sin(t * Math.PI) * 0.35 * s;
      const o = i * 16;
      m[o] = m[o + 5] = m[o + 10] = s;
      m[o + 12] = a[k] + (b[k] - a[k]) * t;
      m[o + 13] = a[k + 1] + (b[k + 1] - a[k + 1]) * t + hop + Math.sin(time * 1.1 + i) * 0.025;
      m[o + 14] = a[k + 2] + (b[k + 2] - a[k + 2]) * t;
      m[o + 15] = 1;
      for (let c = 0; c < 3; c += 1) col[i * 3 + c] = a[k + 4 + c] + (b[k + 4 + c] - a[k + 4 + c]) * t;
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.instanceColor.needsUpdate = true;
    vacancy.current.material.opacity = 0.38 * (1 - smooth(THREE.MathUtils.clamp(p - 4.2, 0, 0.8) / 0.8));
    vacancy.current.scale.setScalar(1.4 + Math.sin(time * 2) * 0.03);
    const sway = Math.sin(time * 0.15) * 0.4;
    camera.position.set(sway + 5.6 - p * 0.5, 9.4 - p * 0.35, 15.4 - p * 0.5);
    camera.lookAt(0, 0.1, 0.6);
  });

  return (
    <>
      <instancedMesh ref={mesh} args={[geometry, undefined, COUNT]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.5} metalness={0.05} />
      </instancedMesh>
      <mesh ref={vacancy} geometry={geometry}>
        <meshBasicMaterial color="#06b6d4" wireframe transparent />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.01}>
        <ringGeometry args={[0.62, 0.68, 48]} />
        <meshBasicMaterial color="#06b6d4" transparent opacity={0.8} />
      </mesh>
    </>
  );
}

export default function TalentField({ progress, active }) {
  return (
    <Canvas dpr={[1, 1.75]} frameloop={active ? 'always' : 'never'} camera={{ fov: 36, position: [5.2, 8.6, 12.4] }} gl={{ antialias: true, alpha: true }}>
      <hemisphereLight args={['#ffffff', '#b9c9e4', 2.1]} />
      <directionalLight position={[-5, 9, 6]} intensity={2} />
      <fog attach="fog" args={['#ffffff', 17, 30]} />
      <Crowd progress={progress} />
    </Canvas>
  );
}
