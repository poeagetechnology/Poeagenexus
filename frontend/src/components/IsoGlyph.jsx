// Isometric illustrations built from boxes, one composition per service.
// Box: [x, y, z, width, depth, height, tone, lift?]. Boxes marked `lift` rise on hover.
const tones = {
  pale: ['#e6eefa', '#b9cbe6', '#cddbf0'],
  blue: ['#4b86ff', '#1e40af', '#2563eb'],
  navy: ['#29507f', '#0f2645', '#183759'],
  cyan: ['#4fdcf0', '#0782a0', '#06b6d4'],
};
const C = Math.cos(Math.PI / 6);
const pt = (x, y, z) => `${((x - y) * C).toFixed(3)},${((x + y) / 2 - z).toFixed(3)}`;

const grid = (n, fn) => Array.from({ length: n * n }, (_, i) => fn(i % n, Math.floor(i / n))).filter(Boolean);

const scenes = {
  recruit: [
    ...grid(4, (x, y) => (x === 2 && y === 2 ? null : [x, y, 0, 0.84, 0.84, (x + y * 2) % 5 === 0 ? 0.62 : 0.24, (x + y * 2) % 5 === 0 ? 'blue' : 'pale'])),
    [2, 2, 0, 0.84, 0.84, 1.7, 'cyan', true],
  ],
  developer: [
    [0, 0, 0, 4, 4, 0.28, 'navy'],
    [0.4, 0.4, 0.28, 2.4, 0.42, 0.22, 'pale'],
    [0.9, 1.1, 0.28, 2.6, 0.42, 0.22, 'blue'],
    [0.9, 1.8, 0.28, 1.2, 0.42, 0.22, 'blue'],
    [2.4, 1.8, 0.28, 1.1, 0.42, 0.22, 'pale'],
    [1.4, 2.5, 0.28, 1.9, 0.42, 0.7, 'cyan', true],
    [0.4, 3.2, 0.28, 0.9, 0.42, 0.22, 'pale'],
  ],
  ai: [
    ...[0.2, 1.7, 3.2].map((y) => [0, y, 0, 0.62, 0.62, 0.62, 'pale']),
    ...[0.2, 1.7, 3.2].map((y) => [1.7, y, 0, 0.62, 0.62, y === 1.7 ? 2 : 1.2, y === 1.7 ? 'cyan' : 'blue', y === 1.7]),
    ...[0.95, 2.45].map((y) => [3.4, y, 0, 0.62, 0.62, 0.62, 'pale']),
  ],
  cloud: [
    [0, 0, 0, 3.6, 3.6, 0.5, 'navy'],
    [0.3, 0.3, 0.75, 3, 3, 0.45, 'blue'],
    [0.6, 0.6, 1.45, 2.4, 2.4, 0.4, 'pale', true],
    [1.35, 1.35, 1.95, 0.9, 0.9, 0.7, 'cyan', true],
  ],
  staffing: [
    ...grid(3, (x, y) => (x === 1 && y === 1 ? null : [x * 1.25, y * 1.25, 0, 1.1, 1.1, 0.75, (x + y) % 2 ? 'pale' : 'blue'])),
    [1.25, 1.25, 1.5, 1.1, 1.1, 0.75, 'cyan', true],
  ],
  rpo: [
    ...[0, 1, 2, 3].map((i) => [3.2 - i * 0.8, 0, 0, 0.74, 3, 0.4 + i * 0.55, i % 2 ? 'blue' : 'pale']).reverse(),
    [0.05, 1.05, 2.05, 0.64, 0.9, 0.64, 'cyan', true],
  ],
  hr: [
    [0, 0, 0, 3.6, 3.6, 0.34, 'navy'],
    [0, 0, 0.62, 3.6, 3.6, 0.34, 'blue'],
    [0, 0, 1.24, 3.6, 3.6, 0.34, 'pale'],
    [0.35, 0.35, 1.58, 1.2, 1.2, 0.34, 'blue'],
    [2.05, 0.35, 1.58, 1.2, 1.2, 0.34, 'blue'],
    [0.35, 2.05, 1.58, 1.2, 1.2, 0.34, 'blue'],
    [2.05, 2.05, 1.58, 1.2, 1.2, 0.8, 'cyan', true],
  ],
  payroll: [[0, 0, 3], [1.5, 0, 5], [3, 0, 2], [0, 1.5, 2], [1.5, 1.5, 3], [3, 1.5, 4]].flatMap(([x, y, n], s) =>
    Array.from({ length: n }, (_, i) => [x, y, i * 0.34, 1.05, 1.05, 0.25, s === 5 && i === n - 1 ? 'cyan' : i % 2 ? 'blue' : 'pale', s === 5 && i === n - 1])),
  operations: [
    [0, 0, 0, 4.2, 3.2, 0.25, 'pale'],
    ...[0, 1, 2].flatMap((x) => [0, 1].map((y) => [0.3 + x * 1.28, 0.3 + y * 1.4, 0.25, 1.02, 1.12, x === 2 && y === 1 ? 0.95 : 0.3, x === 2 && y === 1 ? 'cyan' : (x + y) % 2 ? 'navy' : 'blue', x === 2 && y === 1])),
  ],
  global: [
    ...[[1.7, 0], [0.5, 0.5], [2.9, 0.5], [0, 1.7]].map(([x, y]) => [x, y, 0, 0.7, 0.7, 0.45, 'blue']),
    [1.35, 1.35, 0, 1.4, 1.4, 1.5, 'cyan', true],
    ...[[3.4, 1.7], [0.5, 2.9], [2.9, 2.9], [1.7, 3.4]].map(([x, y]) => [x, y, 0, 0.7, 0.7, 0.45, 'pale']),
  ],
  consulting: [
    [0, 0, 0, 3.8, 3.8, 0.55, 'pale'],
    [0.6, 0.6, 0.55, 2.6, 2.6, 0.55, 'navy'],
    [1.2, 1.2, 1.1, 1.4, 1.4, 0.55, 'blue'],
    [1.55, 1.55, 1.9, 0.7, 0.7, 0.7, 'cyan', true],
  ],
};

function Box({ box: [x, y, z, w, d, h, tone] }) {
  const [top, left, right] = tones[tone];
  const [X, Y, Z] = [x + w, y + d, z + h];
  return (
    <>
      <polygon fill={left} points={[pt(x, Y, z), pt(X, Y, z), pt(X, Y, Z), pt(x, Y, Z)].join(' ')} />
      <polygon fill={right} points={[pt(X, y, z), pt(X, Y, z), pt(X, Y, Z), pt(X, y, Z)].join(' ')} />
      <polygon fill={top} points={[pt(x, y, Z), pt(X, y, Z), pt(X, Y, Z), pt(x, Y, Z)].join(' ')} />
    </>
  );
}

export function IsoGlyph({ name, className = '', float = false }) {
  return (
    <svg viewBox="-3.7 -2.6 7.4 7" className={className} aria-hidden="true" focusable="false">
      {scenes[name].map((box, i) => (
        <g key={i}>
          {box[7] ? <g className={float ? 'iso-float' : 'iso-lift'}><Box box={box} /></g> : <Box box={box} />}
        </g>
      ))}
    </svg>
  );
}
