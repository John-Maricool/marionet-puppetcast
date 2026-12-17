// Word timing: every action is placed on a spoken word of the voice (timeline.json, built by voice.py).
import type React from 'react';
import { useCurrentFrame } from 'remotion';
import TL from '../timeline.json';

export type Word = { w: string; t: string; s: number; e: number };
export type Part = { n: number; start: number; dur: number; words: Word[] };
export const PARTS = (TL as any).parts as Part[];
const part = (n: number) => { const p = PARTS.find((x) => x.n === n); if (!p) throw new Error(`no part ${n} in timeline.json`); return p; };
export const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');

/** absolute time (s) of a spoken word: part number, word as written in the script, which occurrence (from 0) */
export const cue = (n: number, w: string, k = 0): number => {
  const hits = part(n).words.filter((x) => x.w === norm(w));
  if (!hits[k]) throw new Error(`cue not found: part ${n} "${w}" #${k}`);
  return hits[k].s;
};
export const ps = (n: number) => part(n).start;
export const pe = (n: number) => part(n).start + part(n).dur;
export const END = (TL as any).end as number;
export type Shot = React.FC<{ start: number; end: number }>;
/** inside a shot: f = frame since the shot started; at(sec) = that absolute time as a frame of this shot; len = shot length */
export const useShot = (start: number, end?: number) => {
  const f = useCurrentFrame();
  return { f, at: (sec: number) => Math.round((sec - start) * 30), len: Math.round(((end ?? start + 3) - start) * 30), t: (f / 30) + start };
};
