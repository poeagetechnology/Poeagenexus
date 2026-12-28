import { useEffect, useRef } from 'react';
import { loadLandData } from './land.js';

// The globe for phones: the same dots and arcs as the WebGL version, drawn on a 2D canvas.
// It needs no 3D library, can be turned with a finger and pauses when it is off screen.
const RAD = Math.PI / 180;
const RADIUS = 0.372; // share of the canvas width, matches the still image underneath
const SHADES = ['#3c78b4', '#6fb0dd', '#a5d8f2', '#d9f3ff'];

const vector = ([lat, lon], r = 1) => {
  const c = Math.cos(lat * RAD) * r;
  return [c * Math.sin(lon * RAD), Math.sin(lat * RAD) * r, c * Math.cos(lon * RAD)];
};

function arcPoints(from, to) {
  const [a, b] = [vector(from), vector(to)];
  const angle = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  return Array.from({ length: 29 }, (_, i) => {
    const t = i / 28;
    const [p, q] = [Math.sin((1 - t) * angle), Math.sin(t * angle)];
    const v = a.map((n, k) => n * p + b[k] * q);
    const scale = (1.004 + Math.sin(Math.PI * t) * angle * 0.2) / Math.hypot(...v);
    return v.map((n) => n * scale);
  });
}

function drawBody(size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  const [c, r] = [size / 2, size * RADIUS];
  const halo = g.createRadialGradient(c, c, r * 0.96, c, c, r * 1.22);
  halo.addColorStop(0, 'rgba(45,140,230,0.5)');
  halo.addColorStop(0.25, 'rgba(37,99,235,0.18)');
  halo.addColorStop(1, 'rgba(37,99,235,0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, size, size);
  const body = g.createRadialGradient(c - r * 0.2, c - r * 0.25, r * 0.1, c, c, r);
  body.addColorStop(0, '#10305a');
  body.addColorStop(0.72, '#0a2040');
  body.addColorStop(0.93, '#114a83');
  body.addColorStop(1, '#3fa3e6');
  g.fillStyle = body;
  g.beginPath();
  g.arc(c, c, r, 0, 7);
  g.fill();
  return canvas;
}

export default function TouchSphere({ arcs, labels = [], focus, active, onReady }) {
  const canvasRef = useRef(null);
  const chips = useRef([]);
  const live = useRef({});
  const view = useRef(null);
  view.current ??= { lat: focus[0], lon: focus[1] + 40, speed: 0, target: focus };

  useEffect(() => {
    live.current.arcs = arcs.map(({ from, to, color }, i) => ({ points: arcPoints(from, to), color, offset: (i * 0.37) % 1 }));
    view.current.target = focus;
  }, [arcs, focus]);

  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const v = view.current;
    const anchors = labels.map((l) => vector(l.at, 1.05));
    let frame;
    let stopped = false;
    let last = 0;
    let land = [];
    let body;
    let size = 0;
    let css = 0;
    let ready = false;

    const resize = () => {
      css = canvas.clientWidth;
      const next = Math.round(css * Math.min(devicePixelRatio, 2));
      if (!next || next === size) return;
      size = canvas.width = canvas.height = next;
      body = drawBody(size);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      // 30 frames a second is plenty for a slow turn and saves battery; follow the finger at full rate.
      if (!v.dragging && Math.abs(v.speed) < 0.02 && now - last < 30) return;
      const dt = Math.min(50, now - last);
      last = now;
      if (!size) return;
      if (!v.dragging) {
        if (v.target) {
          const gap = ((v.target[1] - v.lon + 540) % 360) - 180;
          v.lon += gap * Math.min(1, dt * 0.0028);
          v.lat += (v.target[0] - v.lat) * Math.min(1, dt * 0.0028);
          if (Math.abs(gap) < 0.6) v.target = null;
        } else {
          v.lon -= dt * 0.0035 + v.speed * dt;
          v.speed *= 0.995 ** dt;
        }
      }
      const [cl, sl, cp, sp] = [Math.cos(v.lon * RAD), Math.sin(v.lon * RAD), Math.cos(v.lat * RAD), Math.sin(v.lat * RAD)];
      const [c, r] = [size / 2, size * RADIUS];
      const turn = ([x, y, z]) => {
        const zz = x * sl + z * cl;
        return [c + (x * cl - z * sl) * r, c - (y * cp - zz * sp) * r, y * sp + zz * cp];
      };
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(body, 0, 0);

      const layers = [[], [], [], []];
      for (let i = 0; i < land.length; i += 3) {
        const zz = land[i] * sl + land[i + 2] * cl;
        const depth = land[i + 1] * sp + zz * cp;
        if (depth > 0.04) layers[Math.min(3, Math.floor(depth * 4))].push(c + (land[i] * cl - land[i + 2] * sl) * r, c - (land[i + 1] * cp - zz * sp) * r);
      }
      layers.forEach((points, i) => {
        const dot = size * (0.0024 + i * 0.0007);
        ctx.fillStyle = SHADES[i];
        for (let k = 0; k < points.length; k += 2) ctx.fillRect(points[k] - dot / 2, points[k + 1] - dot / 2, dot, dot);
      });

      ctx.lineCap = 'round';
      for (const arc of live.current.arcs) {
        const path = arc.points.map(turn);
        const pulse = ((now * 0.00032 + arc.offset) % 1.4) * 28;
        for (let i = 1; i < path.length; i += 1) {
          const [x, y, z] = path[i];
          if (z < 0 && Math.hypot(x - c, y - c) < r) continue;
          const glow = Math.max(0, 1 - Math.abs(pulse - i) / 5);
          ctx.strokeStyle = glow > 0.55 ? '#e6fbff' : arc.color;
          ctx.globalAlpha = 0.4 + glow * 0.6;
          ctx.lineWidth = size * (0.0028 + glow * 0.0028);
          ctx.beginPath();
          ctx.moveTo(path[i - 1][0], path[i - 1][1]);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
        for (const [x, y, z] of [path[0], path.at(-1)]) {
          if (z < 0.05) continue;
          ctx.fillStyle = arc.color;
          ctx.globalAlpha = 0.35;
          ctx.beginPath();
          ctx.arc(x, y, size * 0.013, 0, 7);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(x, y, size * 0.005, 0, 7);
          ctx.fill();
        }
      }

      anchors.forEach((a, i) => {
        const chip = chips.current[i];
        if (!chip) return;
        const [x, y, z] = turn(a);
        chip.style.transform = `translate(${(x / size) * css}px, ${(y / size) * css}px) translate(-50%, -130%)`;
        chip.style.opacity = Math.max(0, Math.min(1, (z - 0.55) * 6));
      });
      if (!ready && land.length) {
        ready = true;
        onReady?.();
      }
    };

    loadLandData().then((raw) => {
      if (stopped) return;
      land = new Float32Array((raw.length / 2) * 3);
      for (let i = 0; i < raw.length / 2; i += 1) land.set(vector([raw[i * 2 + 1] / 100, raw[i * 2] / 100]), i * 3);
      frame = requestAnimationFrame(draw);
    }).catch(() => {}); // the still image stays
    return () => {
      stopped = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- labels and onReady do not change while mounted
  }, [active]);

  const grab = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(view.current, { dragging: true, x: e.clientX, time: e.timeStamp, speed: 0, target: null });
  };
  const move = (e) => {
    const v = view.current;
    if (!v.dragging) return;
    const degrees = ((e.clientX - v.x) / e.currentTarget.clientWidth) * 150;
    v.lon -= degrees;
    v.speed = degrees / Math.max(8, e.timeStamp - v.time);
    v.x = e.clientX;
    v.time = e.timeStamp;
  };
  const release = () => { view.current.dragging = false; };

  return (
    <div className="absolute inset-0">
      {/* pan-y: sideways turns the globe, up and down still scrolls the page */}
      <canvas ref={canvasRef} className="pointer-events-auto h-full w-full touch-pan-y" onPointerDown={grab} onPointerMove={move} onPointerUp={release} onPointerCancel={release} />
      {labels.map((l, i) => (
        <span key={l.title} ref={(el) => { chips.current[i] = el; }} className="pointer-events-none absolute top-0 left-0 rounded-full border border-white/20 bg-navy/80 px-3 py-1 text-[0.8rem] font-medium whitespace-nowrap text-white opacity-0">{l.title}</span>
      ))}
    </div>
  );
}
