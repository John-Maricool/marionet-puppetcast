// Acting: emotions, walk and run cycles, gestures. All return pose numbers; spread them into a pose.
import { E, P, clamp, frac, lerp } from './core';

export const EMO: Record<string, P> = {
  neutral: { smile: 0.15, browUp: 0, browIn: 0, lids: 0.14, wide: 1, pupil: 1, open: 0, round: 0, tear: 0, sweat: 0, tremble: 0, blush: 0.35 },
  warm: { smile: 0.55, browUp: 2, browIn: 0, lids: 0.18, wide: 1, pupil: 1.05, open: 0, round: 0, tear: 0, sweat: 0, tremble: 0, blush: 0.55 },
  happy: { smile: 0.95, browUp: 6, browIn: 0, lids: 0.06, wide: 1.02, pupil: 1.05, open: 0.4, round: 0, tear: 0, sweat: 0, tremble: 0, blush: 0.7 },
  proud: { smile: 0.62, browUp: 5, browIn: -2, lids: 0.4, wide: 1, pupil: 1, open: 0, round: 0, tear: 0, sweat: 0, tremble: 0, blush: 0.5 },
  determined: { smile: -0.25, browUp: -2, browIn: -10, lids: 0.2, wide: 1.02, pupil: 0.95, open: 0, round: 0, tear: 0, sweat: 0, tremble: 0, blush: 0.4 },
  worried: { smile: -0.45, browUp: 4, browIn: 10, lids: 0.06, wide: 1.1, pupil: 0.9, open: 0.08, round: 0.2, tear: 0, sweat: 0, tremble: 0, blush: 0.2 },
  scared: { smile: -0.55, browUp: 10, browIn: 12, lids: 0, wide: 1.28, pupil: 0.6, open: 0.5, round: 0.35, tear: 0, sweat: 1, tremble: 1, blush: 0 },
  shocked: { smile: -0.3, browUp: 15, browIn: 6, lids: 0, wide: 1.34, pupil: 0.55, open: 0.8, round: 0.8, tear: 0, sweat: 0, tremble: 0.2, blush: 0 },
  grieving: { smile: -0.8, browUp: 3, browIn: 13, lids: 0.55, wide: 1, pupil: 1.1, open: 0.06, round: 0, tear: 1, sweat: 0, tremble: 0.15, blush: 0.5 },
  tender: { smile: 0.5, browUp: 4, browIn: 5, lids: 0.4, wide: 1, pupil: 1.15, open: 0, round: 0, tear: 0, sweat: 0, tremble: 0, blush: 0.65 },
};

/** Walk cycle at `frame`. cps = full cycles (two steps) a second, stride in units, dir 1 = to the right.
 *  Move the figure by `dx` and the planted foot does not slide. */
export function walk(frame: number, { cps = 1.15, stride = 92, dir = 1, phase = 0, arms = true }: { cps?: number; stride?: number; dir?: number; phase?: number; arms?: boolean } = {}) {
  const c = (frame / 30) * cps + phase, ST = 0.6;
  const foot = (o: number) => { const u = frac(c + o); if (u < ST) return { x: stride * (0.5 - u / ST), y: 0 }; const v = (u - ST) / (1 - ST); return { x: stride * (-0.5 + E.soft(v)), y: -Math.sin(Math.PI * v) * 30 }; };
  const a = foot(0), b = foot(0.5), sw = Math.cos(c * Math.PI * 2);
  const pose: P = { turn: 0.75 * dir, lean: 3 * dir, hipY: 6 - Math.abs(Math.sin(c * Math.PI * 2)) * 9, lfx: -10 + a.x * dir, lfy: a.y, rfx: 10 + b.x * dir, rfy: b.y, headY: Math.abs(Math.cos(c * Math.PI * 2)) * 3 };
  if (arms) Object.assign(pose, { lhx: -48 - sw * 62 * dir, lhy: -222 - Math.max(0, -sw) * 18, rhx: 48 + sw * 62 * dir, rhy: -222 - Math.max(0, sw) * 18 });
  return { pose, dx: (c - phase) * (stride / ST) * dir };
}

/** Run cycle: long flight, high knees, bent pumping arms, hard lean. */
export function run(frame: number, { cps = 1.7, stride = 160, dir = 1, phase = 0, arms = true }: { cps?: number; stride?: number; dir?: number; phase?: number; arms?: boolean } = {}) {
  const c = (frame / 30) * cps + phase, ST = 0.38;
  const foot = (o: number) => { const u = frac(c + o); if (u < ST) return { x: stride * (0.5 - u / ST), y: 0 }; const v = (u - ST) / (1 - ST); return { x: stride * (-0.5 + E.soft(v)), y: -Math.pow(Math.sin(Math.PI * v), 0.7) * (v < 0.5 ? 96 : 58) }; };
  const a = foot(0), b = foot(0.5), sw = Math.cos(c * Math.PI * 2);
  const pose: P = { turn: 0.9 * dir, lean: 15 * dir, hipY: 12 - Math.abs(Math.sin(c * Math.PI * 2)) * 26, lfx: a.x * dir, lfy: a.y, rfx: b.x * dir, rfy: b.y };
  if (arms) Object.assign(pose, { lhx: 8 * dir - sw * 92 * dir - 20, lhy: -286 + sw * 30 * dir, rhx: 8 * dir + sw * 92 * dir + 20, rhy: -286 - sw * 30 * dir, lBend: dir > 0 ? 1 : -1, rBend: dir > 0 ? 1 : -1 });
  return { pose, dx: (c - phase) * (stride / ST) * 0.62 * dir };
}

// Gestures: named arm positions (side: 'r' or 'l' arm).
export const G = {
  hips: { lhx: -52, lhy: -236, rhx: 52, rhy: -236 },
  behind: { lhx: -20, lhy: -214, rhx: 20, rhy: -214 },
  lapel: { rhx: 22, rhy: -316 },
  chin: { rhx: 24, rhy: -388 },
  chest: { rhx: 6, rhy: -318 },
  dismiss: { rhx: 146, rhy: -330 },
  point: { rhx: 178, rhy: -388 },
  pointUp: { rhx: 96, rhy: -500 },
  raise: { rhx: 108, rhy: -468 },
  cheer: { lhx: -116, lhy: -486, rhx: 116, rhy: -486 },
  protect: { lhx: -30, lhy: -306, rhx: 34, rhy: -292 },
  face: { lhx: -26, lhy: -404, rhx: 26, rhy: -404 },
  belly: { lhx: -24, lhy: -252, rhx: 26, rhy: -270 },
  clasp: { lhx: -8, lhy: -272, rhx: 8, rhy: -272 },
  brace: { lhx: -140, lhy: -330, rhx: 140, rhy: -330 },
  reach: { rhx: 170, rhy: -300 },
  paper: { lhx: -52, lhy: -310, rhx: 52, rhy: -310 },
};

/** a nod: head dips and returns, `n` times, starting at frame a */
export const nod = (f: number, a: number, n = 2, amp = 9): P => { const k = clamp((f - a) / (n * 11), 0, 1); return { headY: f < a || k >= 1 ? 0 : Math.abs(Math.sin(k * Math.PI * n)) * amp }; };
export const blend = (a: P, b: P, t: number): P => { const o: P = { ...a }; for (const k of Object.keys(b)) o[k] = lerp(a[k] ?? b[k], b[k], t); return o; };
