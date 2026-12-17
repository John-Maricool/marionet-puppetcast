// Lip sync. The mouth shapes and their times come from the real voice (scripts/mouth.py writes them into timeline.json).
//   <Person pose={{ ...EMO.happy, ...speak(f, start, [1, 3]) }} />     he says parts 1 and 3, and is silent in the others
// Spread it AFTER the emotion: it only sets the mouth, a small nod and a brow lift on the stressed syllables.
import TL from '../timeline.json';
import { P, clamp, lerp } from './core';
import { PARTS } from './time';

type Seg = { c: string; s: number; e: number };
//            open  round width teeth tongue
const SHAPE: Record<string, [number, number, number, number, number]> = {
  A: [0.8, 0, 1.05, 0.3, 0], E: [0.46, 0, 1.1, 0.4, 0], I: [0.26, 0, 1.28, 0.8, 0], O: [0.62, 0.62, 0.95, 0.1, 0], U: [0.26, 1, 0.85, 0, 0], R: [0.26, 0.5, 0.95, 0.4, 0],
  M: [0, 0.08, 0.98, 0, 0], F: [0.1, 0, 1, 0, 0], T: [0.2, 0, 1.08, 0.9, 0.2], S: [0.24, 0.6, 0.95, 1, 0], H: [0.24, 0, 1.02, 0.4, 1], L: [0.36, 0, 1, 0.4, 0.75], K: [0.32, 0.05, 1, 0.35, 0], X: [0, 0, 1, 0, 0],
};
const ENV: number[] = (TL as any).env || [];
const cache = new Map<string, { segs: Seg[]; beats: number[]; words: [number, number][] }>();
const track = (parts?: number[]) => {
  const key = parts ? parts.join() : '*'; let t = cache.get(key);
  if (!t) {
    const ws = PARTS.filter((p) => !parts || parts.includes(p.n)).flatMap((p) => p.words) as any[];
    t = { segs: ws.flatMap((w) => (w.m || []).map(([c, s, e]: [string, number, number]) => ({ c, s, e }))), beats: ws.flatMap((w) => w.b || []), words: ws.map((w) => [w.s, w.e]) };
    cache.set(key, t);
  }
  return t;
};
const REACH = 0.075, SIG = 0.03;   // sounds blend into their neighbours, like real lips do

/** f = frame of the shot, start = the shot's start in seconds, parts = the script parts this person speaks (none = all), gain = how big */
export function speak(f: number, start: number, parts?: number[], gain = 1): P {
  const t = f / 30 + start + 0.02, { segs, beats, words } = track(parts);          // lips lead the sound a little
  const rest: P = { talk: 0, press: 0, bite: 0, teeth: 0, tongue: 0, beat: 0 };
  if (!segs.length) return words.some(([s, e]) => t >= s && t <= e) ? { talk: 1 } : { talk: 0 };   // estimated timeline: just flap
  const acc = [0, 0, 0, 0, 0]; let sum = 0, voiced = 0, press = 0, bite = 0;
  for (const g of segs) {
    if (g.e < t - REACH || g.s > t + REACH) {
      continue;
    }
    // how much of the bell around t lies inside this sound
    const bell = (x: number) => 1 / (1 + Math.exp(-(x - t) / (SIG * 0.6))), w = Math.max(0, bell(g.e) - bell(g.s)), sh = SHAPE[g.c] || SHAPE.X;
    for (let i = 0; i < 5; i++) acc[i] += sh[i] * w;
    sum += w; voiced += w;
    const mid = (g.s + g.e) / 2, half = Math.max(0.036, (g.e - g.s) / 2), hit = clamp((half + 0.02 - Math.abs(t - mid)) / 0.024);   // m b p and f v must be seen
    if (g.c === 'M') press = Math.max(press, hit); if (g.c === 'F') bite = Math.max(bite, hit);
  }
  let beat = 0; for (const b of beats) beat = Math.max(beat, Math.exp(-(((t - b) / 0.11) ** 2)));
  if (voiced < 0.04) return { ...rest, beat: beat * 0.5 };
  const [o, r, wd, te, to] = acc.map((v) => v / Math.max(sum, 1e-6)), on = clamp(voiced * 1.15);
  const i = Math.max(0, Math.min(ENV.length - 1, Math.round((f / 30 + start) * 30))), loud = ENV.length ? lerp(0.62, 1.12, clamp(ENV[i])) : 1;
  const open = o * loud * gain * on * (1 - press) * (1 - bite * 0.85);
  return { talk: 0, open, round: r * on, mouthW: lerp(1, wd, on), press: press * on, bite: bite * on, teeth: te * on, tongue: to * on, beat };
}
