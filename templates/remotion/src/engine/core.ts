// Core: math, easing, keyframes, seeded noise, colour. Everything is frame based (30 fps).
export const FPS = 30;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const frac = (x: number) => x - Math.floor(x);

export type Ease = (t: number) => number;
export const E = {
  lin: (t: number) => t,
  in: (t: number) => t * t * t,
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  out5: (t: number) => 1 - Math.pow(1 - t, 5),
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  soft: (t: number) => t * t * (3 - 2 * t),
  back: (t: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  backBig: (t: number) => { const c1 = 2.6, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  antic: (t: number) => { const c1 = 1.70158, c3 = c1 + 1; return c3 * t * t * t - c1 * t * t; },
};

// [[frame, value, ease?], ...]; the ease on a key shapes the move that ARRIVES at it.
export type Key = [number, number, Ease?];
export function kf(f: number, keys: Key[], def: Ease = E.inOut): number {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const [f0, v0] = keys[i - 1], [f1, v1, e] = keys[i];
      return lerp(v0, v1, (e || def)(clamp((f - f0) / Math.max(1e-6, f1 - f0))));
    }
  }
  return keys[keys.length - 1][1];
}
export const ramp = (f: number, a: number, b: number, e: Ease = E.inOut) => e(clamp((f - a) / Math.max(1e-6, b - a)));
export const pop = (f: number, a: number, d = 10) => (f < a ? 0 : E.back(clamp((f - a) / d)));

// Pose keyframes: numbers interpolate, missing fields carry over from the earlier key.
export type P = Record<string, number>;
export type PKey = [number, P, Ease?];
export function kfPose(f: number, keys: PKey[], def: Ease = E.inOut): P {
  const filled: PKey[] = []; let acc: P = {};
  for (const [t, p, e] of keys) { acc = { ...acc, ...p }; filled.push([t, acc, e]); }
  // a field that first appears later starts at its first value
  const first: P = {};
  for (const [, p] of filled) for (const k of Object.keys(p)) if (!(k in first)) first[k] = p[k];
  const full = (p: P) => ({ ...first, ...p });
  if (f <= filled[0][0]) return full(filled[0][1]);
  for (let i = 1; i < filled.length; i++) {
    if (f <= filled[i][0]) {
      const p0 = full(filled[i - 1][1]), p1 = full(filled[i][1]), f0 = filled[i - 1][0], [f1, , e] = filled[i];
      const t = (e || def)(clamp((f - f0) / Math.max(1e-6, f1 - f0)));
      const out: P = {};
      for (const k of Object.keys(p1)) out[k] = lerp(p0[k], p1[k], t);
      return out;
    }
  }
  return full(filled[filled.length - 1][1]);
}

export const rnd = (seed: number) => frac(Math.sin(seed * 127.1 + 311.7) * 43758.5453);
export const noise = (t: number, seed = 0) => {
  const i = Math.floor(t), fr = t - i, u = fr * fr * (3 - 2 * fr);
  return lerp(rnd(i + seed * 57.3), rnd(i + 1 + seed * 57.3), u) * 2 - 1;
};

const hex2 = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toHex = (v: number[]) => '#' + v.map((x) => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number) => { const x = hex2(a), y = hex2(b); return toHex(x.map((v, i) => lerp(v, y[i], t))); };
export const shade = (hex: string, k: number) => (k < 0 ? mix(hex, '#1a0f2e', -k) : mix(hex, '#fff8ea', k)); // shadows lean violet, lights lean warm
