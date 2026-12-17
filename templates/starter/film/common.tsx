// Helpers shared by the shots of this film.
import React from 'react';
import { E, Key, kf } from '../engine/core';
import { Cam } from '../engine/stage';
export const F30 = 30;
/** camera move between boxes: [[frame, {x,y,w,h}, ease?], ...] */
export const camAt = (f: number, keys: [number, Cam, ((t: number) => number)?][]): Cam => {
  const g = (k: keyof Cam) => kf(f, keys.map(([t, c, e]) => [t, (c[k] ?? 0) as number, e] as Key), E.inOut);
  return { x: g('x'), y: g('y'), w: g('w'), h: g('h'), r: g('r') };
};
/** slow push from one box to another over the whole shot */
export const push = (f: number, len: number, a: Cam, b: Cam) => camAt(f, [[0, a], [len + 4, b, E.soft]]);
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <g>{children}</g>;
