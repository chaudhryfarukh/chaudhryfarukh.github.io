// Point clouds for the particle stage. Every shape fits roughly inside a radius of 1.
// Each point is x, y, z and an accent from 0 to 1 that makes it brighter.
import { palettes } from "../config";

export type ShapeName =
  | "gyroscope" | "document" | "shield" | "calendar" | "bell" | "scale" | "helm" | "globe" | "plane";

type P = [number, number, number, number?];
type Part = [weight: number, sample: () => P];
export type Palette = (typeof palettes)[keyof typeof palettes];

// A small seeded generator, so the shapes look the same on every visit.
let seed = 7;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const span = (a: number, b: number) => a + (b - a) * rnd();
const jitter = (s: number) => (rnd() + rnd() - 1) * s;
const { PI, sin, cos, sqrt, exp, abs, max } = Math;

const line = (a: P, b: P, thick = 0.012, accent = 0) => (): P => {
  const t = rnd();
  return [a[0] + (b[0] - a[0]) * t + jitter(thick), a[1] + (b[1] - a[1]) * t + jitter(thick), a[2] + (b[2] - a[2]) * t + jitter(thick), accent];
};
const box = (x0: number, y0: number, x1: number, y1: number, z = 0, depth = 0.02, accent = 0) => (): P =>
  [span(x0, x1), span(y0, y1), z + jitter(depth), accent];
const frame = (x0: number, y0: number, x1: number, y1: number, z = 0, thick = 0.014) => {
  const w = x1 - x0, h = y1 - y0;
  return (): P => {
    const t = rnd() * 2 * (w + h);
    const p: P = t < w ? [x0 + t, y0, z] : t < w + h ? [x1, y0 + t - w, z] : t < 2 * w + h ? [x1 - (t - w - h), y1, z] : [x0, y1 - (t - 2 * w - h), z];
    return [p[0] + jitter(thick), p[1] + jitter(thick), z + jitter(thick * 2), 0];
  };
};
const torus = (R: number, r: number, accent = 0) => (): P => {
  const a = rnd() * 2 * PI, b = rnd() * 2 * PI, q = R + r * cos(b);
  return [q * cos(a), q * sin(a), r * sin(b), accent];
};
const ball = (r: number, shell = 0.2, accent = 0) => (): P => {
  const u = span(-1, 1), a = rnd() * 2 * PI, q = r * (1 - shell * rnd()), s = sqrt(1 - u * u);
  return [q * s * cos(a), q * u, q * s * sin(a), accent];
};
const triangle = (a: P, b: P, c: P, accent = 0) => (): P => {
  let u = rnd(), v = rnd();
  if (u + v > 1) { u = 1 - u; v = 1 - v; }
  const at = (i: 0 | 1 | 2) => a[i] + (b[i] - a[i]) * u + (c[i] - a[i]) * v;
  return [at(0), at(1), at(2), accent];
};

const gyroscope: Part[] = [
  // The first three parts are the rings, which turn on their own axes in the shader.
  [32, () => { const p = torus(1.04, 0.045)(); const tick = rnd() < 0.18; return tick ? tickOn(1.04) : p; }],
  [24, () => (rnd() < 0.18 ? tickOn(0.8) : torus(0.8, 0.045)())],
  [18, () => (rnd() < 0.18 ? tickOn(0.57) : torus(0.57, 0.04)())],
  [17, ball(0.25, 0.08, 0.75)],
  [8, ball(0.13, 1, 1)],
  [3, line([0, -0.5, 0], [0, 0.5, 0], 0.012, 0.6)],
  // A fixed outer frame with a scale of ticks.
  [13, torus(1.24, 0.012, 0.35)],
  [9, () => { const n = Math.floor(rnd() * 72), a = (n / 72) * 2 * PI, q = span(1.27, n % 6 ? 1.3 : 1.36); return [q * cos(a), q * sin(a), jitter(0.01), n % 6 ? 0.2 : 0.9]; }],
];
function tickOn(R: number): P {
  const a = (Math.floor(rnd() * 48) / 48) * 2 * PI, q = R + span(-0.1, -0.05);
  return [q * cos(a), q * sin(a), jitter(0.02), 0.5];
}

const rows = [0.56, 0.42, 0.28, 0.1, -0.04, -0.18, -0.36, -0.5, -0.64];
const sheet: Part[] = [
  [16, frame(-0.68, -0.92, 0.68, 0.92)],
  [10, box(-0.68, -0.92, 0.68, 0.92, 0, 0.01)],
  [9, frame(-0.46, -0.78, 0.9, 1.06, -0.3)],
  [9, box(-0.52, 0.7, 0.12, 0.79, 0.02, 0.01, 0.4)],
  ...rows.map((y, i): Part => {
    const cited = i > 2 && i < 6;
    return [cited ? 11 : 4, box(-0.52, y - (cited ? 0.045 : 0.022), [0.5, 0.4, 0.2, 0.5, 0.52, 0.1, 0.5, 0.44, 0.0][i], y + (cited ? 0.045 : 0.022), cited ? 0.09 : 0.02, 0.012, cited ? 1 : 0)];
  }),
];

const half = (y: number) => (y > 0.25 ? 0.8 : 0.8 * sqrt(max(0, 1 - ((0.25 - y) / 1.27) ** 2)));
const top = (x: number) => 0.8 + 0.14 * (1 - (abs(x) / 0.8) ** 1.6);
const edge = (k: number, z: number) => (): P => {
  if (rnd() < 0.3) { const x = span(-0.8, 0.8); return [x * k, top(x) * k + jitter(0.02), z + jitter(0.03), 0]; }
  const y = -1.02 + 1.84 * rnd() ** 0.8, s = rnd() < 0.5 ? -1 : 1;
  return [s * half(y) * k + jitter(0.02), y * k, z + jitter(0.03), 0];
};
const shield: Part[] = [
  [24, edge(1, 0)],
  [12, edge(0.84, 0.1)],
  [24, () => { const y = span(-1, 0.84), x = span(-1, 1) * half(y) * 0.8; return [x, y * 0.82, 0.16 * (1 - (x * x + y * y)), 0]; }],
  [9, line([-0.34, -0.02, 0.26], [-0.08, -0.3, 0.26], 0.06, 1)],
  [16, line([-0.08, -0.3, 0.26], [0.42, 0.34, 0.26], 0.06, 1)],
];

const calendar: Part[] = [
  [18, frame(-0.92, -0.86, 0.92, 0.72)],
  [15, box(-0.92, 0.44, 0.92, 0.72, 0, 0.02, 0.25)],
  [4, line([-0.45, 0.58, 0], [-0.45, 0.96, 0], 0.045, 0.5)],
  [4, line([0.45, 0.58, 0], [0.45, 0.96, 0], 0.045, 0.5)],
  [44, () => {
    const c = Math.floor(rnd() * 6), r = Math.floor(rnd() * 4), x = -0.76 + c * 0.304, y = 0.25 - r * 0.29;
    return [x + jitter(0.105), y + jitter(0.095), 0.03 + jitter(0.01), 0];
  }],
  [13, () => [-0.76 + 4 * 0.304 + jitter(0.13), 0.25 - 2 * 0.29 + jitter(0.12), 0.2 + jitter(0.03), 1]],
];

const bell: Part[] = [
  [100, () => {
    // Points sit on a fine mesh, so the hill reads as a surface.
    const along = rnd() < 0.5, g = (n: number) => (Math.floor(rnd() * (n + 1)) / n) * 2 - 1;
    const x = (along ? span(-1, 1) : g(34)) * 1.25, z = (along ? g(26) : span(-1, 1)) * 0.95;
    const y = 1.3 * exp(-(x * x + z * z) / 0.24);
    return [x, y - 0.55, z, x < -0.62 ? 0.9 : y > 1.15 ? 0.5 : 0];
  }],
];

const pan = (x: number): Part[] => [
  [9, () => { const a = rnd() * 2 * PI, q = sqrt(rnd()) * 0.36; return [x + q * cos(a), -0.32 - 0.13 * (1 - (q / 0.36) ** 2), q * sin(a), 0]; }],
  [4, () => { const a = rnd() * 2 * PI; return [x + 0.37 * cos(a), -0.32 + jitter(0.02), 0.37 * sin(a), 0.4]; }],
  [2, line([x, 0.52, 0], [x - 0.36, -0.32, 0], 0.008)],
  [2, line([x, 0.52, 0], [x + 0.36, -0.32, 0], 0.008)],
  [2, line([x, 0.52, 0], [x, -0.32, 0.36], 0.008)],
  [10, () => { const a = rnd() * 2 * PI, q = 0.17 * (rnd() < 0.6 ? 1 : sqrt(rnd())); return [x + q * cos(a), -0.36 + Math.floor(rnd() * 5) * 0.066, q * sin(a), 1]; }],
];
const scale: Part[] = [
  [9, line([0, -0.86, 0], [0, 0.66, 0], 0.045)],
  [12, line([-0.86, 0.52, 0], [0.86, 0.52, 0], 0.036)],
  [5, () => { const p = ball(0.09, 0.3, 0.8)(); return [p[0], p[1] + 0.74, p[2], 0.8]; }],
  [12, () => { const a = rnd() * 2 * PI, q = 0.44 * sqrt(rnd()); return [q * cos(a), -0.9 + jitter(0.03), q * sin(a), 0]; }],
  ...pan(-0.86), ...pan(0.86),
];

const spoke = (i: number): Part[] => {
  const a = (i / 7) * 2 * PI + PI / 2, c = cos(a), s = sin(a);
  return [[4, line([c * 0.18, s * 0.18, 0], [c * 0.86, s * 0.86, 0], 0.028)], [4, line([c * 0.86, s * 0.86, 0], [c * 1.1, s * 1.1, 0], 0.075, 0.7)]];
};
const helm: Part[] = [
  [34, torus(0.76, 0.07)],
  [10, torus(0.56, 0.018)],
  [11, torus(0.19, 0.055, 1)],
  ...[0, 1, 2, 3, 4, 5, 6].flatMap(spoke),
];

const nodes = Array.from({ length: 16 }, (_, i): P => {
  const y = 1 - (2 * (i + 0.5)) / 16, a = i * 2.39996, s = sqrt(1 - y * y);
  return [s * cos(a) * 0.92, y * 0.92, s * sin(a) * 0.92];
});
const globe: Part[] = [
  [26, ball(0.92, 0.01)],
  [18, () => { const y = (Math.floor(rnd() * 9) - 4) / 5, a = rnd() * 2 * PI, s = sqrt(max(0, 1 - y * y)); return [0.92 * s * cos(a), 0.92 * y, 0.92 * s * sin(a), 0]; }],
  [18, () => { const a = (Math.floor(rnd() * 12) / 12) * 2 * PI, t = rnd() * PI; return [0.92 * sin(t) * cos(a), 0.92 * cos(t), 0.92 * sin(t) * sin(a), 0]; }],
  [16, () => { const n = nodes[Math.floor(rnd() * 16)]; return [n[0] + jitter(0.055), n[1] + jitter(0.055), n[2] + jitter(0.055), 1]; }],
  [14, () => { const i = Math.floor(rnd() * 15), a = nodes[i], b = nodes[i + 1], t = rnd(), l = 1 + 0.22 * sin(PI * t); return [(a[0] + (b[0] - a[0]) * t) * l, (a[1] + (b[1] - a[1]) * t) * l, (a[2] + (b[2] - a[2]) * t) * l, 0.5]; }],
];

const A: P = [1.08, 0.78, 0], B: P = [-1.1, 0.12, 0.25], C: P = [-0.3, -0.16, 0], D: P = [0.24, -0.9, 0.25], E: P = [-0.34, -0.78, -0.15];
const plane: Part[] = [
  [24, triangle(A, B, C)],
  [24, triangle(A, C, D)],
  [16, triangle(A, C, E, 0.9)],
  [7, line(A, B, 0.014, 0.4)], [6, line(A, D, 0.014, 0.4)], [4, line(B, C, 0.014, 0.4)], [4, line(C, D, 0.014, 0.4)], [6, line(A, C, 0.014, 0.8)],
  [7, () => { const t = Math.floor(rnd() * 12) / 12 + rnd() * 0.035; return [-0.55 - t * 0.7, -0.62 - 0.32 * sin(t * PI * 0.9), jitter(0.03), 0.6]; }],
];

const SHAPES: Record<ShapeName, Part[]> = { gyroscope, document: sheet, shield, calendar, bell, scale, helm, globe, plane };

/** Samples a shape into count points, in random order so neighbours scatter when they fly. */
export function buildShape(name: ShapeName, count: number) {
  seed = name.length * 97 + name.charCodeAt(0);
  const parts = SHAPES[name], total = parts.reduce((s, p) => s + p[0], 0);
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const points = new Float32Array(count * 4), part = new Uint8Array(count);
  let k = 0, reach = 0;
  parts.forEach(([weight, sample], n) => {
    reach += (weight / total) * count;
    const end = n === parts.length - 1 ? count : Math.round(reach);
    for (; k < end; k++) {
      const p = sample(), at = order[k];
      points.set([p[0], p[1], p[2], p[3] ?? 0], at * 4);
      part[at] = n;
    }
  });
  return { points, part };
}
