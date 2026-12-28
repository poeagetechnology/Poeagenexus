import * as THREE from 'three';
import { loadLandData } from './land.js';

const rad = Math.PI / 180;
export function toVector(lat, lon, radius = 1) {
  const c = Math.cos(lat * rad) * radius;
  return new THREE.Vector3(c * Math.sin(lon * rad), Math.sin(lat * rad) * radius, c * Math.cos(lon * rad));
}

let pending;
export function loadLand() {
  pending ??= loadLandData()
    .then((raw) => {
      const count = raw.length / 2;
      const position = new Float32Array(count * 3);
      const seed = new Float32Array(count);
      for (let i = 0; i < count; i += 1) {
        toVector(raw[i * 2 + 1] / 100, raw[i * 2] / 100, 1.003).toArray(position, i * 3);
        seed[i] = (Math.sin(i * 127.1) * 43758.5453) % 1;
      }
      return { position, seed };
    })
    .catch((err) => {
      pending = undefined;
      throw err;
    });
  return pending;
}

// A great-circle style arc that rises higher the further it travels.
export function arcCurve([lat1, lon1], [lat2, lon2]) {
  const a = toVector(lat1, lon1);
  const b = toVector(lat2, lon2);
  const angle = a.angleTo(b);
  const points = Array.from({ length: 33 }, (_, i) => {
    const t = i / 32;
    const p = new THREE.Vector3().addScaledVector(a, Math.sin((1 - t) * angle)).addScaledVector(b, Math.sin(t * angle)).normalize();
    return p.multiplyScalar(1.004 + Math.sin(Math.PI * t) * angle * 0.2);
  });
  return new THREE.CatmullRomCurve3(points);
}
