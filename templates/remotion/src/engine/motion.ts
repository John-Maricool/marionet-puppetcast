// Walk and run cycles built from joint angles (hip, knee, ankle), so the body has weight: the planted foot carries it,
// the hips sink and rise, the heel lifts and the arms swing against the legs. For <Person>. Returns { pose, dx }.
import { P, frac } from './core';

type K = [number, number][];
// smooth periodic curve through [phase, value] keys (Catmull-Rom)
const loop = (keys: K, u0: number) => {
  const u = frac(u0), n = keys.length; let i = 0;
  while (i < n - 1 && keys[i + 1][0] <= u) i++;
  const k = (j: number): [number, number] => { const m = ((j % n) + n) % n, w = Math.floor(j / n); return [keys[m][0] + w, keys[m][1]]; };
  const [t0, v0] = k(i - 1), [t1, v1] = k(i), [t2, v2] = k(i + 1), [t3, v3] = k(i + 2);
  const t = (u - t1) / (t2 - t1), m1 = ((v2 - v0) / (t2 - t0)) * (t2 - t1), m2 = ((v3 - v1) / (t3 - t1)) * (t2 - t1), q = t * t, c = q * t;
  return (2 * c - 3 * q + 1) * v1 + (c - 2 * q + t) * m1 + (-2 * c + 3 * q) * v2 + (c - q) * m2;
};
const RAD = Math.PI / 180;
export const LEG = 126;           // thigh and shin length of an adult Person
export const HIP = 262;           // hip height when standing

type Gait = { thigh: K; knee: K; pitch: K; stance: number; lean: number; flight: number; arm: [number, number]; elbow: number };
const RUN: Gait = {
  thigh: [[0, 30], [0.15, 8], [0.32, -24], [0.45, -14], [0.6, 22], [0.75, 52], [0.9, 42]],
  knee: [[0, 18], [0.12, 36], [0.32, 14], [0.45, 72], [0.6, 108], [0.75, 84], [0.9, 30]],
  pitch: [[0, -8], [0.1, 0], [0.2, 12], [0.32, 52], [0.5, 62], [0.7, 22], [0.9, -10]],
  stance: 0.32, lean: 9, flight: 15, arm: [4, 44], elbow: 98,
};
const WALK: Gait = {
  thigh: [[0, 24], [0.15, 15], [0.3, 1], [0.5, -18], [0.62, -12], [0.75, 16], [0.88, 29]],
  knee: [[0, 5], [0.12, 17], [0.3, 7], [0.5, 12], [0.62, 42], [0.75, 62], [0.88, 24]],
  pitch: [[0, -18], [0.1, 0], [0.38, 4], [0.5, 24], [0.62, 48], [0.76, 20], [0.9, -12]],
  stance: 0.6, lean: 2, flight: 0, arm: [2, 24], elbow: 20,
};
const leg = (g: Gait, u: number) => {
  const a = loop(g.thigh, u) * RAD, b = a - loop(g.knee, u) * RAD, p = loop(g.pitch, u);
  return { x: LEG * (Math.sin(a) + Math.sin(b)), y: LEG * (Math.cos(a) + Math.cos(b)), p, heel: Math.max(0, Math.sin(p * RAD)) * 34 };
};
// how far each gait carries the body in one cycle: the planted foot's travel
const speed = (g: Gait) => (leg(g, 0.02).x - leg(g, g.stance - 0.02).x) / (g.stance - 0.04);

function gait(g: Gait, frame: number, cps: number, dir: number, phase: number, k: number) {
  const c = (frame / 30) * cps + phase, a = leg(g, c), b = leg(g, c + 0.5);
  const half = frac(c * 2) / 2;                                    // phase inside one step
  const st = (u: number) => { const l = leg(g, u); return l.y + l.heel; };
  let h: number;                                                   // hip height above the ankle line
  if (g.stance >= 0.5) h = Math.max(a.y + a.heel, b.y + b.heel);
  else if (half < g.stance) h = st(half);
  else { const t = (half - g.stance) / (0.5 - g.stance); h = st(g.stance) * (1 - t) + st(0) * t + Math.sin(Math.PI * t) * g.flight; }
  const sw = Math.cos((c + 0.04) * Math.PI * 2);                  // +1: left leg forward
  const foot = (l: { x: number; y: number }) => [l.x * dir, l.y - h];
  const [lx, ly] = foot(a), [rx, ry] = foot(b);
  const pose: P = {
    turn: 0.95 * dir, lean: g.lean * dir, hipY: HIP - 14 - h, lfx: lx, lfy: ly, rfx: rx, rfy: ry, lfr: a.p, rfr: b.p,
    headTilt: -g.lean * 0.5 * dir, headY: 0, fk: 1, twist: sw * 7 * dir, bounce: Math.sin(c * Math.PI * 4 - 0.9) * k,
    lArm: g.arm[0] - sw * g.arm[1], rArm: g.arm[0] + sw * g.arm[1], lElb: g.elbow - sw * 14, rElb: g.elbow + sw * 14,
  };
  return { pose, dx: (c - phase) * speed(g) * dir };
}
type Opt = { cps?: number; dir?: number; phase?: number };
export const runCycle = (f: number, { cps = 1.45, dir = 1, phase = 0 }: Opt = {}) => gait(RUN, f, cps, dir, phase, 1);
export const walkCycle = (f: number, { cps = 0.95, dir = 1, phase = 0 }: Opt = {}) => gait(WALK, f, cps, dir, phase, 0.35);
/** standing numbers to blend a cycle into: blend(cycle.pose, { ...STAND, ...EMO.happy, ...G.cheer }, t) */
export const STAND: P = { turn: 0, lean: 0, hipY: 0, lfx: -30, lfy: 0, rfx: 30, rfy: 0, lfr: 0, rfr: 0, headTilt: 0, headY: 0, fk: 0, twist: 0, bounce: 0 };
