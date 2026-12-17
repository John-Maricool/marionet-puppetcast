// A modern person. Same idea and same pose numbers as Puppet (EMO, G, kfPose, nod all work), drawn closer to life:
// about 5.5 heads tall, a jaw, nose and full lips, three-quarter AND true side view, fingers, muscles, everyday clothes.
// Origin = the ground between the feet, up is negative, an adult is about 560 tall. Use motion.ts to walk and run.
import React, { useId } from 'react';
import { P, clamp, frac, lerp, mix, noise, rnd } from './core';
import { HIP, LEG } from './motion';
import theme from '../theme.json';

export type PHair = 'low' | 'fade' | 'afro' | 'locs' | 'braids' | 'puff' | 'wrap' | 'bald';
export type PTop = 'tee' | 'hoodie' | 'shirt' | 'kaftan' | 'blazer';
export type PBottom = 'trousers' | 'shorts' | 'skirt';
export type PHand = 'relaxed' | 'open' | 'fist' | 'point' | 'hold' | 'thumb';
export type PLook = {
  skin?: string; hair?: PHair; hairColor?: string; woman?: boolean; build?: number;      // build: 0.88 slim .. 1 .. 1.25 heavy
  top?: PTop; topColor?: string; topTrim?: string; hood?: boolean; bottom?: PBottom; bottomColor?: string; shoe?: string; sole?: string;
  beard?: 'none' | 'stubble' | 'full' | 'goatee'; glasses?: boolean; cap?: string; earring?: string; watch?: string; seed?: number;
};
export type PersonProps = {
  look?: PLook; pose?: P; x?: number; y?: number; s?: number; frame?: number; light?: 1 | -1; rim?: string; tint?: string; tintK?: number;
  handL?: PHand; handR?: PHand; holdL?: React.ReactNode; holdR?: React.ReactNode; shadow?: boolean; opacity?: number; legs?: boolean; rot?: number; wet?: number;
};
export const PREST: P = {
  lean: 0, hipY: 0, headTilt: 0, headX: 0, headY: 0, turn: 0, eyeX: 0, eyeY: 0, blink: -1, lids: 0.12, wide: 1, pupil: 1, browUp: 0, browIn: 0,
  smile: 0.2, open: 0, round: 0, mouthW: 1, talk: 0, press: 0, bite: 0, teeth: 0.3, tongue: 0, beat: 0, tear: 0, sweat: 0, blush: 0.2, tremble: 0, shrug: 0, twist: 0, bounce: 0,
  lhx: -66, lhy: -206, rhx: 66, rhy: -206, lBend: 0, rBend: 0, lfx: -30, lfy: 0, rfx: 30, rfy: 0, lfr: 0, rfr: 0, fk: 0, lArm: 0, rArm: 0, lElb: 20, rElb: 20,
};
const INK = '#20101c', SH = '#1c0a2a', RAD = Math.PI / 180, UA = 80, FA = 74, TL = 158, HS = 0.76;
const n1 = (v: number) => v.toFixed(1);

function ik(sx: number, sy: number, hx: number, hy: number, a: number, b: number, bend: number, side: number) {
  let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 0.001;
  const nd = clamp(d, Math.abs(a - b) + 8, a + b - 0.6); dx *= nd / d; dy *= nd / d; d = nd;
  const p = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - p * p)), mx = sx + (dx * p) / d, my = sy + (dy * p) / d;
  const at = (k: number) => ({ ex: mx - (k * h * dy) / d, ey: my + (k * h * dx) / d });
  let k = bend;
  if (!k) { const u = at(1), v = at(-1); const up = (e: { ey: number }) => (hy > sy - 40 && e.ey < sy - 2 ? 90 : 0); k = side * u.ex + 0.5 * u.ey - up(u) >= side * v.ex + 0.5 * v.ey - up(v) ? 1 : -1; }   // elbows hang: never above the shoulder unless the hand is
  return { ...at(k), hx: sx + dx, hy: sy + dy };
}
const cap = (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) => {
  const d = Math.hypot(x1 - x0, y1 - y0) || 0.001, nx = -(y1 - y0) / d, ny = (x1 - x0) / d;
  return `M${n1(x0 + nx * r0)},${n1(y0 + ny * r0)} L${n1(x1 + nx * r1)},${n1(y1 + ny * r1)} A${r1},${r1} 0 0 0 ${n1(x1 - nx * r1)},${n1(y1 - ny * r1)} L${n1(x0 - nx * r0)},${n1(y0 - ny * r0)} A${r0},${r0} 0 0 0 ${n1(x0 + nx * r0)},${n1(y0 + ny * r0)} Z`;
};
// a sleeve or a trouser leg: round at the joint, cut straight at the hem
const tube = (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) => {
  const d = Math.hypot(x1 - x0, y1 - y0) || 0.001, ux = (x1 - x0) / d, uy = (y1 - y0) / d, nx = -uy, ny = ux;
  return `M${n1(x0 + nx * r0)},${n1(y0 + ny * r0)} L${n1(x1 + nx * r1)},${n1(y1 + ny * r1)} Q${n1(x1 + ux * 7)},${n1(y1 + uy * 7)} ${n1(x1 - nx * r1)},${n1(y1 - ny * r1)} L${n1(x0 - nx * r0)},${n1(y0 - ny * r0)} A${r0},${r0} 0 0 0 ${n1(x0 + nx * r0)},${n1(y0 + ny * r0)} Z`;
};
// a limb with a belly: half widths at the start, the muscle (at u) and the end
const limb = (x0: number, y0: number, x1: number, y1: number, r0: number, rm: number, r1: number, u = 0.35, bias = 0) => {
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 0.001, nx = -dy / d, ny = dx / d;
  const q = (t: number, r: number) => `${n1(x0 + dx * t + nx * r)},${n1(y0 + dy * t + ny * r)}`;
  const A = rm * (1 + bias), B = rm * (1 - bias);
  return `M${q(0, r0)} C${q(u * 0.4, r0 + (A - r0) * 0.9)} ${q(u * 0.75, A)} ${q(u, A)} C${q(u + (1 - u) * 0.4, A)} ${q(0.85, r1)} ${q(1, r1)} A${r1},${r1} 0 0 0 ${q(1, -r1)} C${q(0.85, -r1)} ${q(u + (1 - u) * 0.4, -B)} ${q(u, -B)} C${q(u * 0.75, -B)} ${q(u * 0.4, -r0 - (B - r0) * 0.9)} ${q(0, -r0)} A${r0},${r0} 0 0 0 ${q(0, r0)} Z`;
};

// a solid with a shadow side, a soft turn into light and a thin lit edge (only on the side the light comes from)
const Solid: React.FC<{ d: string; fill: string; light: number; rim?: string; k?: number; line?: string; lw?: number; sh?: number; children?: React.ReactNode }> = ({ d, fill, light, rim, k = 12, line, lw = 2.6, sh = 0.3, children }) => {
  const id = 's' + useId().replace(/:/g, '');
  return (
    <g>
      <defs>
        <clipPath id={id}><path d={d} /></clipPath>
        <linearGradient id={id + 'g'} x1={light > 0 ? 0 : 1} x2={light > 0 ? 1 : 0} y1="0.2" y2="0"><stop offset="0" stopColor={mix(fill, SH, sh * 0.6)} /><stop offset="0.5" stopColor={fill} /><stop offset="1" stopColor={mix(fill, '#fff0d0', 0.1)} /></linearGradient>
        {rim && <linearGradient id={id + 'r'} x1={light > 0 ? 0 : 1} x2={light > 0 ? 1 : 0} y1="0" y2="0"><stop offset="0.62" stopColor={rim} stopOpacity="0" /><stop offset="1" stopColor={rim} stopOpacity="0.85" /></linearGradient>}
      </defs>
      <path d={d} fill={mix(fill, SH, sh)} />
      <g clipPath={`url(#${id})`}><path d={d} fill={`url(#${id}g)`} transform={`translate(${light * k},${-k * 0.25})`} />{children}{rim && <path d={d} fill="none" stroke={`url(#${id}r)`} strokeWidth={7} />}</g>
      <path d={d} fill="none" stroke={line || mix(fill, INK, 0.72)} strokeWidth={lw} strokeLinejoin="round" />
    </g>
  );
};

// hands point along +x from the wrist; v = which side the thumb is on
export const Hand: React.FC<{ kind: PHand; skin: string; line: string; ang: number; v: number }> = ({ kind, skin, line, ang, v }) => {
  const dk = mix(skin, SH, 0.22), fin = (d: string, i: number, c = skin) => <path key={i} d={d} fill={c} stroke={line} strokeWidth={2} strokeLinejoin="round" />;
  const palm = 'M-4,-8 C4,-12 14,-13 20,-11 C24,-6 24,6 20,11 C14,13 4,12 -4,8 Z';
  let art: React.ReactNode;
  if (kind === 'open') art = <>{[[-9, -22, 15], [-3.5, -7, 19], [2.5, 6, 18], [8, 20, 14]].map(([y, a, l], i) => fin(cap(17, y, 3.9, 17 + l * Math.cos(a * RAD), y + l * Math.sin(a * RAD), 3.1), i))}{fin(cap(4, 8, 4.6, 14, 21, 3.6), 5)}{fin(palm, 6)}<path d="M8,-4 Q13,0 9,6" stroke={dk} strokeWidth={1.8} fill="none" /></>;
  else if (kind === 'fist' || kind === 'hold' || kind === 'thumb') art = <>{kind === 'thumb' && fin(cap(10, 8, 5, 8, 27, 4), 9)}{fin('M-4,-8 C4,-13 16,-15 23,-11 C28,-7 28,7 23,11 C16,14 4,12 -4,8 Z', 0)}{[-5.5, 0, 5.5].map((y, i) => <path key={i} d={`M14,${y} Q21,${y - 1} 26,${y}`} stroke={dk} strokeWidth={1.9} fill="none" strokeLinecap="round" />)}{kind !== 'thumb' && fin(cap(5, 8, 4.6, 18, 8.5, 4), 4)}</>;
  else if (kind === 'point') art = <>{fin(cap(16, -6, 4.2, 38, -7, 3.3), 1)}{fin('M-4,-8 C4,-12 14,-12 20,-9 C25,-4 25,8 20,11 C14,13 4,12 -4,8 Z', 0)}{[2, 6.5].map((y, i) => <path key={i} d={`M14,${y} Q19,${y - 1} 22,${y}`} stroke={dk} strokeWidth={1.9} fill="none" />)}{fin(cap(5, 8, 4.4, 17, 4, 3.7), 4)}</>;
  else art = <>{fin('M-4,-8 C6,-12 16,-12 23,-9 C31,-6 36,0 34,5 C32,10 26,10 20,11 C12,13 4,12 -4,8 Z', 0)}<path d="M20,-4 Q28,-2 33,2 M19,2 Q26,4 30,7" stroke={dk} strokeWidth={1.8} fill="none" strokeLinecap="round" />{fin(cap(5, 7, 4.5, 18, 13, 3.6), 4)}</>;
  return <g transform={`rotate(${ang}) scale(1,${v})`}>{art}</g>;
};

const Shoe: React.FC<{ x: number; y: number; dir: number; pitch: number; side: number; c: string; sole: string; trim: string; light: number; rim?: string }> = ({ x, y, dir, pitch, side, c, sole, trim, light, rim }) => {
  const sx = dir * lerp(0.74, 1, side);   // seen from the front a foot is shorter
  return (
    <g transform={`translate(${x},${y}) scale(${sx},1) rotate(${pitch})`}>
      <Solid d="M-19,-9 C-21,4 -20,8 -19,11 L44,11 C51,9 49,1 40,-2 C29,-5 22,-10 15,-17 C6,-19 -10,-18 -17,-16 Z" fill={c} light={light * dir} k={6} rim={rim} lw={2.4} />
      <path d="M-21,7 L47,6 C51,10 49,16 42,16 L-15,16 C-22,16 -23,11 -21,7 Z" fill={sole} stroke={mix(sole, INK, 0.72)} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M-4,4 L3,-11 M6,4 L13,-8" stroke={trim} strokeWidth={4.4} fill="none" strokeLinecap="round" />
      <path d="M14,-12 l9,-3 M20,-8 l9,-3 M27,-5 l8,-3" stroke={mix(trim, INK, 0.35)} strokeWidth={2.2} strokeLinecap="round" />
    </g>
  );
};

// ---- hair. F = front and three-quarter view, S = side view facing right. Head units: skull top about -66, chin 66.
const HF: Partial<Record<PHair, string>> = {
  low: 'M-51,-8 C-58,-84 58,-84 51,-8 C49,-20 47,-30 43,-35 L34,-40 C14,-45 -14,-45 -34,-40 L-43,-35 C-47,-30 -49,-20 -51,-8 Z',
  fade: 'M-47,-32 C-54,-66 -48,-104 -22,-106 C0,-112 30,-110 42,-98 C54,-84 50,-52 47,-32 L36,-41 C14,-46 -14,-46 -36,-41 Z',
  afro: 'M-50,0 C-86,4 -98,-44 -76,-72 C-70,-112 -24,-128 2,-118 C36,-130 76,-104 78,-70 C98,-40 84,4 50,0 C50,-18 46,-32 38,-39 C14,-46 -14,-46 -38,-39 C-46,-32 -50,-18 -50,0 Z',
  locs: 'M-52,-2 C-62,-88 62,-88 52,-2 C50,-18 46,-32 38,-40 C20,-38 0,-44 -14,-52 C-22,-40 -44,-34 -52,-2 Z',
  braids: 'M-52,-2 C-60,-84 60,-84 52,-2 C48,-28 30,-42 0,-52 C-30,-42 -48,-28 -52,-2 Z',
  puff: 'M-52,-6 C-58,-82 58,-82 52,-6 C48,-30 30,-46 0,-49 C-30,-46 -48,-30 -52,-6 Z',
};
const HS_: Partial<Record<PHair, string>> = {
  low: 'M38,-44 C26,-39 14,-37 7,-31 L3,-8 L-4,-7 C-8,-18 -24,-16 -25,0 C-26,12 -30,22 -38,28 C-64,14 -72,-22 -59,-50 C-44,-82 22,-84 38,-44 Z',
  fade: 'M41,-40 C28,-37 14,-36 6,-30 L-20,-28 L-58,-34 C-68,-66 -60,-102 -32,-108 C-6,-114 34,-112 44,-92 C50,-76 48,-54 41,-40 Z',
  afro: 'M44,-40 C28,-37 14,-36 6,-26 L3,-4 C-10,-14 -26,-12 -26,8 C-28,20 -34,28 -42,30 C-86,34 -110,-20 -86,-62 C-80,-108 -34,-130 0,-118 C44,-124 78,-78 44,-40 Z',
  locs: 'M42,-42 C28,-36 14,-34 5,-24 L2,-2 C-10,-12 -26,-10 -26,8 L-40,30 C-68,14 -76,-24 -60,-52 C-44,-86 26,-86 42,-42 Z',
  braids: 'M40,-44 C24,-36 12,-28 4,-4 C-10,-12 -26,-10 -26,8 L-40,30 C-68,14 -74,-24 -60,-52 C-44,-84 24,-84 40,-44 Z',
  puff: 'M40,-44 C24,-34 12,-26 4,-4 C-10,-12 -26,-10 -26,8 L-38,28 C-64,14 -72,-22 -59,-50 C-44,-82 24,-82 40,-44 Z',
};

export const Person: React.FC<PersonProps> = ({ look = {}, pose = {}, x = 0, y = 0, s = 1, frame = 0, light = -1, rim, tint, tintK = 0, handL = 'relaxed', handR = 'relaxed', holdL, holdR, shadow = true, opacity = 1, legs = true, rot = 0, wet = 0 }) => {
  const p: P = { ...PREST, ...pose }, seed = look.seed ?? 1, t = frame / 30, uid = 'q' + useId().replace(/:/g, '');
  const col = (c: string) => (tint ? mix(c, tint, tintK) : c);
  const skin = col(look.skin || '#7A4B34'), skinL = mix(skin, '#2a0d14', 0.62), skinD = mix(skin, '#2a0a24', 0.3), skinH = mix(skin, '#ffd2a0', 0.3);
  const hairC = col(look.hairColor || '#1A1214'), topK = look.top || 'tee', botK = look.bottom || 'trousers', woman = !!look.woman, B = look.build ?? 1;
  const topC = col(look.topColor || '#E0662F'), trim = col(look.topTrim || '#FFF1DC'), botC = col(look.bottomColor || '#27304E'), shoeC = col(look.shoe || '#F4F1EA'), soleC = col(look.sole || '#FFFFFF');
  const rimC = rim ? col(rim) : undefined;

  p.browUp += p.beat * 4;
  const turn = clamp(p.turn, -1, 1), at = Math.abs(turn), face = turn >= 0 ? 1 : -1, prof = at > 0.6, sideK = clamp((at - 0.25) / 0.5);
  const breath = Math.sin(t * 1.9 + seed) * 1.8, sway = noise(t * 0.4, seed) * 0.8, shake = p.tremble ? noise(frame * 0.9, seed + 5) * 3 * p.tremble : 0;
  let blink = p.blink;
  if (blink < 0) { const per = 74 + Math.floor(rnd(seed * 3.1) * 60), ph = (frame + Math.floor(rnd(seed) * per)) % per; blink = ph < 2 ? ph / 2 : ph < 3 ? 1 : ph < 5 ? 1 - (ph - 3) / 2 : 0; }
  const lids = clamp(p.lids + blink * (1 - p.lids)), tf = Math.floor(frame / 2) * 2;
  const open = clamp(Math.max(p.open, p.talk > 0.01 ? (0.08 + 0.7 * Math.abs(Math.sin(tf * 0.44 + seed)) * (0.5 + 0.5 * Math.abs(Math.sin(tf * 0.15 + seed * 2)))) * p.talk : 0));

  // ---- skeleton
  const hipY = -HIP + p.hipY, lr = (p.lean + sway) * RAD, cs = Math.cos(lr), sn = Math.sin(lr);
  const T = (px: number, py: number) => ({ x: px * cs - py * sn, y: hipY + px * sn + py * cs });
  const wS = (woman ? 44 : 51) * (0.75 + B * 0.25), wk = 1 - sideK * 0.8, tw = p.twist;
  const shY = -TL + 19 - breath * 0.8 - p.shrug * 14;
  const shL = T(-wS * wk + tw + 4, shY), shR = T(wS * wk - tw - 4, shY), neck = T(0, -TL - breath * 0.6);
  const hipW = (woman ? 25 : 22) * B * (1 - sideK * 0.75), hpL = T(-hipW, 2), hpR = T(hipW, 2);
  const armFK = (sh: { x: number; y: number }, a: number, e: number) => { const u = (a * RAD) * face, w = u + e * RAD * face, ex = sh.x + Math.sin(u) * UA, ey = sh.y + Math.cos(u) * UA; return { x: ex + Math.sin(w) * FA, y: ey + Math.cos(w) * FA }; };
  const armOf = (sh: { x: number; y: number }, hx: number, hy: number, a: number, e: number, bend: number, side: number) => {
    const g = { x: hx * (1 + 0.5 * clamp((-hy - 340) / 60) * (Math.abs(hx) < 40 ? 1 : 0)) + shake, y: hy - lerp(50, 60, clamp((-hy - 240) / 160)) - breath * 0.5 }, q = armFK(sh, a, e), k = clamp(p.fk);
    return ik(sh.x, sh.y, lerp(g.x, q.x, k), lerp(g.y, q.y, k), UA, FA, k > 0.5 ? face : bend, side);
  };
  const aL = armOf(shL, p.lhx, p.lhy, p.lArm, p.lElb, p.lBend, -1), aR = armOf(shR, p.rhx, p.rhy, p.rArm, p.rElb, p.rBend, 1);
  const knee = (side: number) => (at > 0.35 ? -face : side > 0 ? -1 : 1);
  // standing: a nearly straight leg is straight (no bow legs); in a cycle the bones keep their length
  const legIK = (h: { x: number; y: number }, fx: number, fy: number, side: number) => { const d = Math.hypot(fx - h.x, fy - h.y), l = p.fk < 0.5 && d > 2 * LEG - 14 && d < 2 * LEG ? d / 2 + 0.25 : LEG; return ik(h.x, h.y, fx, fy, l, l, knee(side), side); };
  const gL = legIK(hpL, p.lfx, p.lfy - 14, -1), gR = legIK(hpR, p.rfx, p.rfy - 14, 1);
  const ang = (a: typeof aL) => Math.atan2(a.hy - a.ey, a.hx - a.ex) / RAD;
  const far = at > 0.3 ? -face : 0;         // the limb away from the viewer
  // turned right we see the right... the near side is the one the figure turns away from: keep the left limbs far when facing right
  const farSide = far;

  // ---- arms
  const long = topK !== 'tee', sl = long ? 1 : 0.6;
  const arm = (a: typeof aL, sh: { x: number; y: number }, side: number, kind: PHand, hold: React.ReactNode) => {
    const isFar = side === farSide, dim = isFar ? 0.26 : 0, sk = mix(skin, SH, dim), tc = mix(topC, SH, dim), g = B * (woman ? 0.86 : 1), lt = light;
    const wx = lerp(a.ex, a.hx, 0.93), wy = lerp(a.ey, a.hy, 0.93), hx = lerp(sh.x, a.ex, sl), hy = lerp(sh.y, a.ey, sl);
    const ua = limb(sh.x, sh.y, a.ex, a.ey, 14 * g, 17 * g, 11.5 * g, 0.45), fa = limb(a.ex, a.ey, wx, wy, 11.5 * g, 14 * g, 7.8 * g, 0.28, side * 0.1);
    const puff = topK === 'hoodie' ? 1.3 : topK === 'kaftan' ? 1.35 : 1.12, rr = isFar ? undefined : rimC;
    return (
      <g key={side}>
        {long ? <>
          <g transform={`translate(${a.hx},${a.hy})`}><Hand kind={kind} skin={sk} line={skinL} ang={ang(a)} v={side > 0 ? (face > 0 || at < 0.3 ? -1 : 1) : 1} /></g>
          <Solid d={limb(a.ex, a.ey, wx, wy, 13.5 * g * puff, 14.5 * g * puff, 10 * g * puff, 0.3)} fill={tc} light={lt} rim={rr} k={7} />
          <Solid d={limb(sh.x, sh.y, a.ex, a.ey, 17 * g * puff, 18.5 * g * puff, 13.5 * g * puff, 0.4)} fill={tc} light={lt} rim={rr} k={8} />
          <path d={cap(lerp(a.ex, a.hx, 0.82), lerp(a.ey, a.hy, 0.82), 10.6 * g * puff, wx, wy, 10 * g * puff)} fill={topK === 'blazer' ? trim : mix(tc, SH, 0.14)} stroke={mix(tc, INK, 0.7)} strokeWidth={2} />
          <path d={`M${a.ex - 8},${a.ey - 9} q8,6 15,2 M${a.ex - 7},${a.ey + 4} q7,4 13,0`} stroke={mix(tc, SH, 0.4)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.7} />
        </> : <>
          <Solid d={fa} fill={sk} light={lt} rim={rr} line={skinL} k={6} />
          <Solid d={ua} fill={sk} light={lt} rim={rr} line={skinL} k={7} />
          <path d={cap(a.ex, a.ey, 9.5 * g, lerp(a.ex, wx, 0.12), lerp(a.ey, wy, 0.12), 10 * g)} fill={sk} opacity={0.9} />
          <g transform={`translate(${a.hx},${a.hy})`}><Hand kind={kind} skin={sk} line={skinL} ang={ang(a)} v={side > 0 ? (face > 0 || at < 0.3 ? -1 : 1) : 1} /></g>
          <Solid d={tube(sh.x, sh.y, 18 * g, hx, hy, 21 * g)} fill={tc} light={lt} rim={rr} k={8} />
          <path d={(() => { const dx = hx - sh.x, dy = hy - sh.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, r = 19 * g, cx = hx - ux * 3, cy = hy - uy * 3; return `M${cx - uy * r},${cy + ux * r} Q${cx + ux * 7},${cy + uy * 7} ${cx + uy * r},${cy - ux * r}`; })()} stroke={mix(trim, SH, dim)} strokeWidth={4} fill="none" strokeLinecap="round" />
        </>}
        {!isFar && at <= 0.5 && <><defs><linearGradient id={`${uid}j${side + 1}`} gradientUnits="userSpaceOnUse" x1={sh.x} x2={sh.x - side * 36 * g} y1="0" y2="0"><stop offset="0.58" stopColor={side === light ? mix(tc, '#fff0d0', 0.04) : mix(tc, SH, 0.13)} /><stop offset="1" stopColor={tc} stopOpacity="0" /></linearGradient></defs><path d={cap(sh.x - side * 1, sh.y + 1, 14.5 * g, sh.x - side * 20 * g, sh.y + 8, 17 * g)} fill={`url(#${uid}j${side + 1})`} /></>}
        {look.watch && side === -1 && <path d={cap(lerp(a.ex, a.hx, 0.82), lerp(a.ey, a.hy, 0.82), 9.5, lerp(a.ex, a.hx, 0.9), lerp(a.ey, a.hy, 0.9), 9.5)} fill={col(look.watch)} stroke={INK} strokeWidth={2} />}
        {hold && <g transform={`translate(${a.hx},${a.hy})`}>{hold}</g>}
      </g>
    );
  };

  // ---- legs
  const legArt = (hp: { x: number; y: number }, g: typeof aL, side: number) => {
    const isFar = side === farSide, dim = isFar ? 0.3 : 0.02, sk = mix(skin, SH, dim), bc = mix(botC, SH, dim), m = B * (woman ? 0.94 : 1), rr = isFar ? undefined : rimC;
    const dir = at > 0.25 ? face : side, pitch = side < 0 ? p.lfr : p.rfr, bare = botK !== 'trousers', tx = lerp(hp.x, g.ex, 0.66), ty = lerp(hp.y, g.ey, 0.66);
    const calf = -(at > 0.25 ? face : side) * 0.28;
    return (
      <g key={side}>
        {bare ? <>
          <Solid d={limb(g.ex, g.ey, g.hx, g.hy, 13.5 * m, 16.5 * m, 8.5, 0.3, calf)} fill={sk} light={light} rim={rr} line={skinL} k={7} />
          <path d={cap(lerp(g.ex, g.hx, 0.84), lerp(g.ey, g.hy, 0.84), 10, g.hx, g.hy, 9.5)} fill={mix(col('#F7F3EA'), SH, dim)} stroke={INK} strokeWidth={2} />
          <Solid d={limb(hp.x, hp.y, g.ex, g.ey, 24 * m, 23 * m, 14 * m, 0.4)} fill={sk} light={light} rim={rr} line={skinL} k={9} />
          <path d={`M${g.ex - 6},${g.ey + 3} q6,5 12,0`} stroke={skinL} strokeWidth={2} fill="none" opacity={0.6} strokeLinecap="round" />
        </> : <>
          <Solid d={limb(g.ex, g.ey, g.hx, g.hy, 17 * m, 18 * m, 13, 0.3, calf * 0.5)} fill={bc} light={light} rim={rr} k={8} />
          <Solid d={limb(hp.x, hp.y, g.ex, g.ey, 27 * m, 26 * m, 17 * m, 0.35)} fill={bc} light={light} rim={rr} k={10} />
          <path d={`M${g.ex - 12},${g.ey - 8} q11,7 21,1 M${g.ex - 10},${g.ey + 7} q9,5 18,0`} stroke={mix(bc, SH, 0.5)} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.7} />
          <path d={`M${lerp(g.ex, g.hx, 0.86) - 11},${lerp(g.ey, g.hy, 0.86)} q10,5 20,0`} stroke={mix(bc, SH, 0.5)} strokeWidth={2.4} fill="none" opacity={0.7} />
        </>}
        <Shoe x={g.hx} y={g.hy} dir={dir} pitch={pitch} side={sideK} c={mix(shoeC, SH, dim)} sole={mix(soleC, SH, dim)} trim={mix(topC, SH, dim)} light={light} rim={rr} />
        {botK === 'shorts' && <g><Solid d={tube(hp.x, hp.y, 28 * m, lerp(hp.x, g.ex, 0.8), lerp(hp.y, g.ey, 0.8), 30 * m)} fill={bc} light={light} rim={rr} k={10} />
          <path d={`M${hp.x + side * 12},${hp.y} L${lerp(hp.x, g.ex, 0.8) + side * 13},${lerp(hp.y, g.ey, 0.8) + 3}`} stroke={mix(topC, SH, dim)} strokeWidth={5} opacity={0.9} /></g>}
      </g>
    );
  };

  // ---- torso, in hip space. Front and side outlines are mixed by how far the body is turned
  const tb = topK === 'kaftan' ? 110 : topK === 'hoodie' ? 22 : topK === 'blazer' ? 44 : topK === 'shirt' ? 6 : 26;
  const bo = p.bounce * 4, hemX = -p.lean * 0.5 + noise(t * 2.2, seed + 9) * (at > 0.5 ? 5 : 1.5);
  const W = (f: number, b: number, fr: number) => (sd: number) => { const sideV = (sd === face ? f : b) * B; return sd * lerp(fr * (0.6 + B * 0.4), sideV, sideK); };   // f front edge, b back edge in profile
  const nk = W(13, 17, 21), so = W(27, 33, wS), pit = W(33, 35, wS - 6), wa = W(27 + (B - 1) * 60, 26, (woman ? 34 : 41) + (B - 1) * 60), he = W(31, 33, woman ? 46 : 45);
  const torsoD = `M${nk(-1)},${-TL - 3} C${so(-1) * 0.8},${-TL} ${so(-1)},${-TL + 4} ${so(-1)},${-TL + 22} C${pit(-1)},${-TL + 46} ${wa(-1) * 1.04},${-TL * 0.5} ${wa(-1)},${-TL * 0.34} C${wa(-1)},${-20} ${he(-1) + hemX * 0.4},${-4} ${he(-1) + hemX},${tb + bo} Q${hemX},${tb + 7 + bo} ${he(1) + hemX},${tb + bo} C${he(1) + hemX * 0.4},${-4} ${wa(1)},${-20} ${wa(1)},${-TL * 0.34} C${wa(1) * 1.04},${-TL * 0.5} ${pit(1)},${-TL + 46} ${so(1)},${-TL + 22} C${so(1)},${-TL + 4} ${so(1) * 0.8},${-TL} ${nk(1)},${-TL - 3} Z`;
  const cx = turn * 15, tdk = mix(topC, SH, 0.36), ln = mix(topC, INK, 0.72);
  const torso = (
    <g transform={`translate(0,${hipY}) rotate(${p.lean + sway}) scale(1,${(TL + breath * 0.6) / TL})`}>
      {botK !== 'skirt' && legs && <Solid d={`M${he(-1) * 0.86},-34 L${he(1) * 0.86},-34 L${he(1) * 0.96},14 Q0,34 ${he(-1) * 0.96},14 Z`} fill={botC} light={light} k={10} />}
      <Solid d={torsoD} fill={topC} light={light} rim={rimC} k={14}>
        <g stroke={tdk} fill="none" strokeWidth={3} strokeLinecap="round" opacity={0.5}>
          <path d={`M${pit(-1) + 4},${-TL + 52} q14,8 22,24 M${pit(1) - 4},${-TL + 52} q-14,8 -22,24 M${wa(-1) + 2},-50 q18,10 32,8 M${wa(1) - 2},-40 q-16,10 -30,7 M${wa(-1) + 4},-18 q14,9 26,6`} />
        </g>
        {topK === 'tee' && <><path d={`M${he(-1) * 1.3},${tb - 7 + bo} Q0,${tb + bo} ${he(1) * 1.3},${tb - 7 + bo}`} stroke={tdk} strokeWidth={2} strokeDasharray="5 4" fill="none" opacity={0.7} /><path d={`M${pit(-1) * 1.2},${-TL + 66} L${cx},${-TL + 92} L${pit(1) * 1.2},${-TL + 66} l0,17 L${cx},${-TL + 109} L${pit(-1) * 1.2},${-TL + 83} Z`} fill={trim} opacity={0.92} /></>}
        {topK === 'hoodie' && <><path d={`M${cx - 30 * wk - 6},-16 L${cx - 22 * wk - 4},-52 H${cx + 22 * wk + 4} L${cx + 30 * wk + 6},-16 Z`} fill={mix(topC, SH, 0.1)} stroke={tdk} strokeWidth={2.5} /><path d={`M${he(-1) * 1.4},${tb - 13} H${he(1) * 1.4}`} stroke={tdk} strokeWidth={2.5} opacity={0.8} /></>}
        {(topK === 'shirt' || topK === 'kaftan') && <><path d={`M${cx - 6},${-TL} V${topK === 'kaftan' ? -50 : 20} M${cx + 6},${-TL} V${topK === 'kaftan' ? -50 : 20}`} stroke={tdk} strokeWidth={2} opacity={0.7} />{[0, 1, 2, 3].map((i) => <circle key={i} cx={cx} cy={-TL + 34 + i * 26} r={2.8} fill={trim} stroke={tdk} strokeWidth={1} />)}{!prof && <path d={`M${cx + 16},${-TL + 52} h20 v20 q-10,7 -20,0 Z`} fill="none" stroke={tdk} strokeWidth={2} opacity={0.8} />}</>}
        {topK === 'kaftan' && <path d={`M${cx - 15},${-TL + 2} V-44 L${cx},-32 L${cx + 15},-44 V${-TL + 2}`} fill="none" stroke={trim} strokeWidth={3} opacity={0.9} />}
        {topK === 'blazer' && <><path d={`M${cx - 20},${-TL - 4} L${cx},${-TL + 92} L${cx + 20},${-TL - 4} Z`} fill={trim} stroke={ln} strokeWidth={2} /><path d={`M${cx - 22},${-TL - 4} L${cx - 34},${-TL + 34} L${cx - 22},${-TL + 40} L${cx},${-TL + 94} Z M${cx + 22},${-TL - 4} L${cx + 34},${-TL + 34} L${cx + 22},${-TL + 40} L${cx},${-TL + 94} Z`} fill={mix(topC, '#ffffff', 0.08)} stroke={ln} strokeWidth={2} /><circle cx={cx} cy={-TL + 104} r={3.4} fill={tdk} /></>}
        {wet > 0 && <rect x={-90} y={-TL - 10} width={180} height={70} fill={SH} opacity={0.2 * wet} />}
      </Solid>
    </g>
  );
  const skC = (p.lfx + p.rfx) * 0.3, skD = Math.min(26, Math.abs(p.rfx - p.lfx) * 0.3), skirtL = skC - 8 - skD, skirtR = skC + 8 + skD, wp = T(0, -30);
  const skirt = botK === 'skirt' && legs && <Solid d={`M${wp.x - 36},${wp.y} L${wp.x + 36},${wp.y} C${wp.x + 58},${wp.y + 40} ${skirtR + 32},${-160} ${skirtR + 34},-96 Q${(skirtL + skirtR) / 2},-84 ${skirtL - 34},-96 C${skirtL - 32},-160 ${wp.x - 58},${wp.y + 40} ${wp.x - 36},${wp.y} Z`} fill={botC} light={light} rim={rimC} k={14}><path d={`M${wp.x - 10},${wp.y + 30} L${(skirtL + skirtR) / 2 - 24},-90 M${wp.x + 14},${wp.y + 30} L${(skirtL + skirtR) / 2 + 26},-90`} stroke={SH} strokeWidth={5} opacity={0.2} /></Solid>;

  // ---- head
  const hx = neck.x + p.headX + turn * 9 + shake * 0.5, hy = neck.y - 62 + p.headY + p.beat * 4.5, hr = p.headTilt + sway * 0.6 + p.lean * 0.4 + p.talk * Math.sin(frame * 0.22 + seed) * 2;
  const browC = mix(hairC, '#000000', 0.1), white = col('#F8F1E8'), iris = col('#3A1F14'), lipC = mix(skin, woman ? '#A02438' : '#7a2a2e', woman ? 0.5 : 0.34), sm = p.smile;
  const drop = (dx: number, dy: number, k: number, sc: number) => <path d="M0,-8 C6,0 7,5 0,8 C-7,5 -6,0 0,-8 Z" transform={`translate(${dx},${dy + k * 34}) scale(${sc})`} fill="#D4F0FF" stroke="#5F9CC8" strokeWidth={1.5} opacity={1 - k * 0.6} />;
  const hairTex = (d: string) => { const h = look.hair || 'low'; return <><Solid d={d} fill={hairC} light={light * (prof ? face : 1)} rim={rimC} k={7} sh={0.4} line={mix(hairC, '#000000', 0.5)}>
    {(h === 'afro' || h === 'puff' || h === 'fade') && Array.from({ length: 46 }, (_, i) => <path key={i} d={`M${(rnd(i) - 0.5) * 190},${-130 + rnd(i + 50) * 130} q5,-6 9,0 q-2,7 -8,4`} stroke={mix(hairC, '#ffffff', 0.16)} strokeWidth={2} fill="none" />)}
    {h === 'low' && Array.from({ length: 70 }, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 124} cy={-74 + rnd(i + 50) * 56} r={1.2} fill={mix(hairC, '#ffffff', 0.2)} />)}
    {h === 'braids' && [-36, -22, -8, 8, 22, 36].map((v) => <path key={v} d={`M${v},-84 Q${v * 1.3},-50 ${v * 1.5},-10`} stroke={mix(hairC, '#ffffff', 0.2)} strokeWidth={2.4} fill="none" />)}
  </Solid></>; };
  const hair = look.hair || 'low';
  const strands = (x0: number, x1: number, y0: number, len: number, n: number) => Array.from({ length: n }, (_, i) => { const u = n > 1 ? i / (n - 1) : 0, sx = lerp(x0, x1, u), sw = noise(t * 1.6, seed + i) * 4 - p.bounce * 4, l = len * (0.85 + rnd(i + seed) * 0.25); return <path key={i} d={`M${sx},${y0} Q${sx * 1.1 + sw * 0.5},${y0 + l * 0.5} ${sx * 1.12 + sw},${y0 + l}`} stroke={i % 2 ? hairC : mix(hairC, '#ffffff', 0.09)} strokeWidth={hair === 'locs' ? 11 : 8} strokeLinecap="round" fill="none" />; });
  const ear = (ex: number, sc = 1) => <g transform={`translate(${ex},6) scale(${sc},1)`}><path d="M-6,-14 C6,-20 14,-8 10,4 C8,14 0,20 -5,15 Z" fill={mix(skin, '#7a2418', 0.14)} stroke={skinL} strokeWidth={2.4} /><path d="M-1,-8 Q7,-8 4,2 Q2,8 -2,8" stroke={skinL} strokeWidth={2} fill="none" opacity={0.7} />{look.earring && <circle cx={0} cy={20} r={4} fill={look.earring} stroke={INK} strokeWidth={1.2} />}</g>;

  const headSide = () => {
    const o = open * 14, pk = p.round * 5.5 - p.press * 1.5, sideM = `M${50 + pk * 0.6},41 Q40,${40 - sm * 4} ${30 + p.round * 6},${43 - sm * 7} Q${37 + p.round * 3},${46 + o} ${49 - o * 0.2 + pk * 0.6},${43 + o} Z`, ms = `M49,41 Q40,${42 - sm * 2} 30,${42 - sm * 9}`;
    const skull = `M36,-50 C46,-42 49,-28 46,-15 C45,-9 44,-6 46,-2 C50,7 59,14 61,20 C62,27 55,29 49,29 C48,31 ${55 + pk},34 ${55 + pk},38 C${55 + pk},41 ${51 + pk * 0.6},42 ${49 + pk * 0.5},42 L${49 - o * 0.15 + pk * 0.5},${42 + o} C${54 - o * 0.2 + pk},${43 + o} ${54 - o * 0.2 + pk},${50 + o} ${46 - o * 0.2},${52 + o} C${50 - o * 0.2},${60 + o} ${44 - o * 0.2},${70 + o} ${30 - o * 0.2},${70 + o * 0.9} C14,${70 + o * 0.7} 0,${58 + o * 0.4} -12,44 C-18,36 -20,28 -22,18 C-54,22 -66,-18 -56,-44 C-42,-78 18,-76 36,-50 Z`;
    const ew = 9.5 * p.wide, eh = 7.4 * p.wide, ex = 33, ey = -6, lidY = ey - eh + 2 * eh * lids;
    return <>
      {(hair === 'locs' || hair === 'braids') && strands(-62, -22, -20, hair === 'locs' ? 100 : 130, 6)}
      {hair === 'puff' && <circle cx={-52} cy={-76} r={40} fill={hairC} stroke={INK} strokeWidth={2.4} />}
      <Solid d={skull} fill={skin} light={light * face} rim={rimC} line={skinL} k={9} sh={0.26}>
        <ellipse cx={26} cy={18} rx={15} ry={9} fill={skinH} opacity={0.35} /><ellipse cx={30} cy={-36} rx={14} ry={8} fill={skinH} opacity={0.3} /><path d="M50,2 Q57,12 58,17" stroke={skinH} strokeWidth={4} opacity={0.6} strokeLinecap="round" fill="none" />
        <path d={`M-14,44 C0,${60 + o * 0.5} 16,${74 + o} 36,${74 + o}`} stroke={skinD} strokeWidth={12} fill="none" opacity={0.45} />
        {look.beard && look.beard !== 'none' && <path d={`M-12,6 C-8,30 2,44 22,44 L30,34 L54,34 L52,42 L34,44 L48,${52 + o} C52,${64 + o} 46,${76 + o} 28,${76 + o} C4,76 -16,50 -20,20 Z`} fill={hairC} opacity={look.beard === 'stubble' ? 0.35 : 0.95} />}
        {hair === 'fade' && <path d="M42,-38 C10,-34 -6,-30 -6,-4 C-30,-10 -22,20 -38,28 C-70,10 -66,-30 -58,-40 Z" fill={hairC} opacity={0.45} />}
      </Solid>
      <path d="M50,27 Q53,22 57,24" stroke={skinL} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      {open > 0.06 ? <g>
        <defs><clipPath id={uid + 'sm'}><path d={sideM} /></clipPath></defs><path d={sideM} fill="#4A1018" />
        <g clipPath={`url(#${uid}sm)`}>
          <path d={`M52,36 H24 V${43 - sm * 4 + (p.teeth > 0.6 ? o * 0.55 : 2)} H52 Z`} fill={white} />{p.teeth > 0.6 && <path d={`M52,${44 + o * 0.62} H24 V${60 + o} H52 Z`} fill={mix(white, '#8a6a70', 0.16)} />}
          {p.tongue > 0.3 ? <ellipse cx={44 + p.tongue * 5} cy={43 + o * 0.5 - (p.tongue < 0.85 ? o * 0.2 : 0)} rx={13} ry={3.6} fill="#D0707A" /> : <ellipse cx={38} cy={46 + o} rx={11} ry={o * 0.36} fill="#C4606A" />}
        </g><path d={sideM} fill="none" stroke={skinL} strokeWidth={2} strokeLinejoin="round" />
      </g> : <path d={ms} stroke={mix(skinL, '#000', 0.2)} strokeWidth={3} fill="none" strokeLinecap="round" />}
      <path d={`M48,33 Q${54 + pk},34 ${54 + pk},${38 - p.press * 0.5} Q${52 + pk},41 48,41 Q44,40 43,37 Z`} fill={lipC} opacity={0.75} /><path d={`M${48 - o * 0.15},${43 + o} Q${53 - o * 0.2 + pk},${44 + o} ${52 - o * 0.2 + pk},${48 + o - p.press * 1.5} Q${47},${51 + o - p.press * 2} 42,${47 + o} Z`} fill={mix(lipC, skinH, 0.25)} opacity={0.8} />
      {p.bite > 0.3 && <path d={`M51.5,40 L41,${40.5 - sm * 2} Q43,${44 - sm * 2} 51,43.6 Z`} fill={white} opacity={clamp(p.bite * 1.6)} />}
      {lids > 0.88 ? <path d={`M22,${ey + 1} Q33,${ey + 7} 43,${ey}`} stroke={INK} strokeWidth={3.4} fill="none" strokeLinecap="round" /> : <g>
        <defs><clipPath id={uid + 's'}><path d={`M${ex - ew - 1},${ey + 1} Q${ex + 1},${ey - eh * 1.5} ${ex + ew},${ey - eh * 0.55} L${ex + ew - 1},${ey + eh * 0.6} Q${ex},${ey + eh * 1.1} ${ex - ew - 1},${ey + 1} Z`} /></clipPath></defs>
        <g clipPath={`url(#${uid}s)`}><rect x={ex - 16} y={ey - 16} width={32} height={32} fill={white} /><ellipse cx={ex + 4.5 + p.eyeX * face * 2.5} cy={ey - 0.5 + p.eyeY * 2.5} rx={4.6} ry={6.2} fill={iris} /><ellipse cx={ex + 5.5 + p.eyeX * face * 2.5} cy={ey - 0.5 + p.eyeY * 2.5} rx={2.5} ry={3.6 * p.pupil} fill="#0c0406" /><circle cx={ex + 6} cy={ey - 3} r={1.6} fill="#fff" /><rect x={ex - 16} y={ey - 18} width={34} height={Math.max(0, lidY - ey + 18)} fill={mix(skin, '#3a0f14', 0.2)} /></g>
        <path d={`M${ex - ew - 2},${ey + 1} Q${ex},${Math.min(ey + 4, lidY - 4)} ${ex + ew + 1},${Math.max(ey - eh * 0.6, lidY - 1)}`} stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />
      </g>}
      <path d={`M19,${-23 - p.browUp * 0.8 + p.browIn * 0.15} Q32,${-31 - p.browUp * 0.8} 47,${-22 - p.browUp * 0.8 - p.browIn * 0.8}`} stroke={browC} strokeWidth={woman ? 4.6 : 6.4} fill="none" strokeLinecap="round" />
      {ear(-14)}
      {p.sweat > 0.05 && drop(14, -30, frac(frame / 30), 0.9 * p.sweat)}{p.tear > 0.05 && drop(34, 6, frac(frame / 44), 0.8 * p.tear)}
      {look.glasses && <g fill="rgba(255,255,255,0.14)" stroke={INK} strokeWidth={3}><ellipse cx={35} cy={-5} rx={12} ry={14} /><path d="M23,-6 L-12,-4" /></g>}
      {HS_[hair] && hairTex(HS_[hair]!)}
      {hair === 'wrap' && <Solid d="M44,-32 C20,-28 -8,-18 -28,6 C-60,8 -84,-30 -78,-70 C-64,-118 10,-122 40,-88 C54,-70 54,-44 44,-32 Z" fill={topC} light={light * face} rim={rimC} k={10}><path d="M40,-60 C0,-58 -40,-40 -70,-10 M30,-92 C-10,-92 -50,-70 -78,-50" stroke={trim} strokeWidth={5} fill="none" /></Solid>}
      {look.cap && <>{topK !== 'kaftan' && <path d="M46,-36 C64,-38 84,-32 88,-25 C70,-24 56,-26 44,-27 Z" fill={mix(col(look.cap), SH, 0.2)} stroke={INK} strokeWidth={2.4} />}<Solid d="M46,-28 C10,-34 -30,-30 -60,-22 C-70,-92 40,-100 46,-28 Z" fill={col(look.cap)} light={light * face} rim={rimC} k={9} /></>}
      {topK === 'hoodie' && look.hood && <Solid d="M38,-58 C20,-54 8,-36 6,0 C6,30 8,52 4,78 C-30,84 -58,66 -70,34 C-90,-30 -62,-96 -8,-96 C18,-96 34,-80 38,-58 Z" fill={topC} light={light * face} rim={rimC} k={10}><path d="M36,-56 C14,-50 2,-30 0,2 C0,30 2,54 -2,78" stroke={tdk} strokeWidth={5} fill="none" opacity={0.6} /></Solid>}
    </>;
  };

  const headFront = () => {
    const fx = turn * 17, q = turn * 8, ch = fx * 0.55, jw = open * 6, jn = 1 - open * 0.03;
    const skull = `M-50,-16 C-53,-80 53,-80 50,-16 C51,6 ${48 + q * 0.4},24 ${42 + q * 0.6},37 C${(33 + q) * jn},${55 + jw} ${17 + ch},${68 + jw} ${ch},${68 + jw} C${-17 + ch},${68 + jw} ${(-33 + q) * jn},${55 + jw} ${-42 + q * 0.6},37 C${-48 + q * 0.4},24 -51,6 -50,-16 Z`;
    const ey = -5, eyeA = (sd: number) => {
      const isF = sd === -face && at > 0.15 ? 0 : sd === face && at > 0.15 ? 1 : 0, sq = 1 - isF * at * 0.35;
      const ex = fx + sd * 21 * (1 - isF * at * 0.22), w = 11.8 * p.wide * sq, h = 7.6 * p.wide * (1 + 0.15 * (p.wide - 1)), id = `${uid}${sd + 1}`, lidY = ey - h * 1.1 + 2.1 * h * lids;
      const al = `M${ex - w},${ey + (sd < 0 ? -1 : 1.5)} Q${ex - w * 0.2},${ey - h * 1.75} ${ex + w},${ey + (sd < 0 ? 1.5 : -1)} Q${ex},${ey + h * 1.5} ${ex - w},${ey + (sd < 0 ? -1 : 1.5)} Z`;
      const squint = clamp((sm - 0.5) * 1.6) * h * 0.5;
      return <g key={sd}>
        <ellipse cx={ex} cy={ey - 2} rx={w * 1.35} ry={h * 1.7} fill={skinD} opacity={0.28} />
        {lids > 0.88 ? <path d={`M${ex - w},${ey} Q${ex},${ey + (sm > 0.4 ? -8 : 8)} ${ex + w},${ey}`} stroke={INK} strokeWidth={3.4} fill="none" strokeLinecap="round" /> : <>
          <defs><clipPath id={id}><path d={al} /></clipPath></defs>
          <path d={al} fill={white} />
          <g clipPath={`url(#${id})`}>
            <ellipse cx={ex} cy={ey - h} rx={w} ry={4} fill="#8a6a70" opacity={0.35} />
            <circle cx={ex + p.eyeX * w * 0.4 + turn * 2.5} cy={ey + p.eyeY * h * 0.4} r={6.6} fill={iris} /><circle cx={ex + p.eyeX * w * 0.4 + turn * 2.5} cy={ey + p.eyeY * h * 0.4} r={3.6 * p.pupil} fill="#0c0406" />
            <circle cx={ex + p.eyeX * w * 0.4 + turn * 2.5 + 2.4} cy={ey + p.eyeY * h * 0.4 - 2.8} r={2} fill="#fff" />
            <rect x={ex - w - 2} y={ey - h * 2.2} width={2 * w + 4} height={Math.max(0, lidY - ey + h * 2.2)} fill={mix(skin, '#3a0f14', 0.2)} />
            {squint > 0.4 && <ellipse cx={ex} cy={ey + h * 2.1 - squint} rx={w * 1.5} ry={h} fill={skin} />}
            {p.tear > 0.2 && <ellipse cx={ex} cy={ey + h} rx={w} ry={3} fill="#BFE6FF" opacity={0.7 * p.tear} />}
          </g>
          <path d={`M${ex - w - (woman && sd < 0 ? 3 : 0)},${Math.max(ey - 1, lidY)} Q${ex - sd * -1},${lidY - (1 - lids) * 7} ${ex + w + (woman && sd > 0 ? 3 : 0)},${Math.max(ey - 1, lidY)}`} stroke={INK} strokeWidth={woman ? 4.2 : 3.2} fill="none" strokeLinecap="round" />
        </>}
        <path d={`M${fx + sd * 10 * sq},${ey - 16 - p.browUp * 0.8 - p.browIn * 0.8} Q${ex + sd * 2},${ey - 24 - p.browUp * 0.8 - p.browIn * 0.2} ${ex + sd * 14 * sq},${ey - 15 - p.browUp * 0.8 + p.browIn * 0.3}`} stroke={browC} strokeWidth={woman ? 4.4 : 6.2} fill="none" strokeLinecap="round" />
        {p.tear > 0.05 && drop(ex + sd * 4, ey + 12, frac(frame / 46 + (sd > 0 ? 0.45 : 0)), 0.8 * p.tear)}
      </g>;
    };
    const mw = 17 * p.mouthW * (1 - 0.42 * p.round) * (1 + sm * 0.12), my = 39, mh = open * 22, mx = fx * 0.92, lh = 1 - p.press * 0.5;
    const mD = `M${mx - mw},${my - sm * 5} Q${mx},${my - 2 + sm * 3} ${mx + mw},${my - sm * 5} C${mx + mw * 0.9},${my + mh * 0.8} ${mx + mw * 0.5},${my + mh + 2} ${mx},${my + mh + 2} C${mx - mw * 0.5},${my + mh + 2} ${mx - mw * 0.9},${my + mh * 0.8} ${mx - mw},${my - sm * 5} Z`;
    return <>
      {hair === 'puff' && <circle cx={-fx * 0.3} cy={-92} r={42} fill={hairC} stroke={INK} strokeWidth={2.4} />}
      {(hair === 'locs' || hair === 'braids') && <>{strands(-53, -33, -30, hair === 'locs' ? 110 : 150, 4)}{strands(33, 53, -30, hair === 'locs' ? 110 : 150, 4)}</>}
      {[-1, 1].map((sd) => (turn * sd < 0.4 ? <g key={sd} transform={`scale(${sd},1)`}>{ear(49 - turn * sd * 9)}</g> : null))}
      <Solid d={skull} fill={skin} light={light} rim={rimC} line={skinL} k={9} sh={0.24}>
        <ellipse cx={fx * 0.6} cy={-40} rx={22} ry={8} fill={skinH} opacity={0.28} />
        {[-1, 1].map((sd) => <ellipse key={sd} cx={fx + sd * 29} cy={17} rx={11} ry={6.5} fill={skinH} opacity={sd === light ? 0.42 : 0.2} transform={`rotate(${sd * -18} ${fx + sd * 29} 17)`} />)}
        <path d={`M-46,28 C-34,${62 + jw} ${-16 + ch},${78 + jw} ${ch},${78 + jw} C${16 + ch},${78 + jw} 34,${62 + jw} 46,28`} stroke={skinD} strokeWidth={15} fill="none" opacity={0.34} />
        {p.blush > 0.4 && [-1, 1].map((sd) => <ellipse key={sd} cx={fx + sd * 30} cy={22} rx={11} ry={7} fill="#C8404A" opacity={(p.blush - 0.3) * 0.35} />)}
        {look.beard && look.beard !== 'none' && look.beard !== 'goatee' && <path d={`M-52,2 C-46,24 -38,32 ${mx - 22},27 Q${mx},21 ${mx + 22},27 C38,32 46,24 52,2 C54,50 ${24 + ch},82 ${ch},82 C${-24 + ch},82 -54,50 -52,2 Z`} fill={hairC} opacity={look.beard === 'stubble' ? 0.32 : 0.94} />}
        {look.beard === 'goatee' && <path d={`M${mx - 23},30 Q${mx},22 ${mx + 23},30 L${mx + 18},58 Q${mx},74 ${mx - 18},58 Z`} fill={hairC} opacity={0.9} />}
        {hair === 'fade' && <path d="M-56,14 V-40 C-40,-36 -46,-8 -46,14 Z M56,14 V-40 C40,-36 46,-8 46,14 Z" fill={hairC} opacity={0.45} />}
      </Solid>
      {look.beard && look.beard !== 'none' && <ellipse cx={mx} cy={my + mh * 0.5} rx={mw + 5} ry={8 + mh * 0.5} fill={skin} opacity={0.55} />}
      {[-1, 1].map(eyeA)}
      {/* nose: bridge light, wings, nostrils */}
      <path d={`M${fx + turn * 3},-6 Q${fx + turn * 8},8 ${fx + turn * 7},15`} stroke={skinH} strokeWidth={6} opacity={0.4} strokeLinecap="round" fill="none" />
      <path d={`M${fx - 13 + turn * 5},18 C${fx - 14 + turn * 5},25 ${fx - 6 + turn * 5},25 ${fx - 4 + turn * 6},23 Q${fx + turn * 7},27 ${fx + 4 + turn * 6},23 C${fx + 6 + turn * 5},25 ${fx + 14 + turn * 5},25 ${fx + 13 + turn * 5},18`} stroke={skinL} strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${fx - 13 + turn * 5},17 q-1,-4 2,-6 M${fx + 13 + turn * 5},17 q1,-4 -2,-6`} stroke={skinL} strokeWidth={2} fill="none" opacity={0.5} strokeLinecap="round" />
      {open > 0.07 ? <g>
        <defs><clipPath id={uid + 'm'}><path d={mD} /></clipPath></defs>
        <path d={mD} fill="#4A1018" stroke={lipC} strokeWidth={8 + p.round * 3} strokeLinejoin="round" /><path d={`M${mx - mw * 0.55},${my + mh + 5.5} Q${mx},${my + mh + 8} ${mx + mw * 0.55},${my + mh + 5.5}`} stroke={mix(lipC, skinH, 0.5)} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
        <g clipPath={`url(#${uid}m)`}><path d={mD} fill="#4A1018" />
          <rect x={mx - mw} y={my - 14} width={mw * 2} height={13 + (p.teeth > 0.6 ? mh * 0.55 : Math.min(6, mh * 0.34) * (1 - p.round * 0.8)) + 1 - sm * 2} fill={white} />
          {p.teeth > 0.6 && <><rect x={mx - mw} y={my + mh * 0.58} width={mw * 2} height={mh} fill={mix(white, '#8a6a70', 0.16)} /><path d={`M${mx - mw},${my + mh * 0.56} H${mx + mw}`} stroke={mix(white, '#5a3038', 0.5)} strokeWidth={1.4} /></>}
          {p.tongue > 0.3 ? <ellipse cx={mx} cy={my + mh * (p.tongue > 0.85 ? 0.62 : 0.5)} rx={mw * 0.62} ry={Math.max(3, mh * 0.34)} fill="#D0707A" /> : p.teeth < 0.6 && <ellipse cx={mx} cy={my + mh + 3} rx={mw * 0.6} ry={mh * 0.36} fill="#C4606A" />}
        </g>
      </g> : <g>
        <path d={`M${mx - mw},${my - sm * 6} Q${mx - 6},${my - 7 * lh + sm * 3} ${mx},${my - 4 * lh + sm * 4} Q${mx + 6},${my - 7 * lh + sm * 3} ${mx + mw},${my - sm * 6} Q${mx},${my + 4 + sm * 9} ${mx - mw},${my - sm * 6} Z`} fill={lipC} />
        <path d={`M${mx - mw * 0.86},${my + 1 - sm * 5} Q${mx},${my + 3 + sm * 9} ${mx + mw * 0.86},${my + 1 - sm * 5} Q${mx},${my + 3 + 10 * lh + sm * 9} ${mx - mw * 0.86},${my + 1 - sm * 5} Z`} fill={mix(lipC, skinH, 0.35)} />
        <path d={`M${mx - mw},${my - sm * 6} Q${mx},${my + 2 + sm * 10} ${mx + mw},${my - sm * 6}`} stroke={mix(skinL, '#000000', 0.25)} strokeWidth={2.8 + p.press * 0.8} strokeLinecap="round" fill="none" />
        {p.bite > 0.3 && <path d={`M${mx - 12},${my - 1.5 + sm * 3} Q${mx},${my + 0.5 + sm * 5} ${mx + 12},${my - 1.5 + sm * 3} Q${mx + 11},${my + 3 + sm * 4} ${mx + 7},${my + 3.4 + sm * 4} Q${mx},${my + 4.6 + sm * 5} ${mx - 7},${my + 3.4 + sm * 4} Q${mx - 11},${my + 3 + sm * 4} ${mx - 12},${my - 1.5 + sm * 3} Z`} fill={white} opacity={clamp(p.bite * 1.6)} />}
      </g>}
      {sm > 0.45 && [-1, 1].map((sd) => <path key={sd} d={`M${mx + sd * 19},26 Q${mx + sd * 27},33 ${mx + sd * 24},42`} stroke={skinL} strokeWidth={2.2} fill="none" opacity={0.45} strokeLinecap="round" />)}
      {look.glasses && <g fill="rgba(255,255,255,0.14)" stroke={INK} strokeWidth={3}><rect x={fx - 37} y={-19} width={31} height={27} rx={9} /><rect x={fx + 6} y={-19} width={31} height={27} rx={9} /><path d={`M${fx - 6},-8 Q${fx},-12 ${fx + 6},-8 M${fx - 37},-8 L-50,-6 M${fx + 37},-8 L50,-6`} fill="none" /></g>}
      {HF[hair] && <g transform={`translate(${-fx * 0.12},0)`}>{hairTex(HF[hair]!)}</g>}
      {hair === 'wrap' && <Solid d="M-53,-20 C-84,-60 -74,-124 -14,-120 C10,-140 64,-126 68,-84 C72,-56 62,-34 53,-20 C30,-44 -30,-44 -53,-20 Z" fill={topC} light={light} rim={rimC} k={12}><path d="M-64,-50 C-30,-84 30,-84 62,-54 M-60,-86 C-20,-112 30,-110 60,-92 M0,-120 C20,-100 10,-70 -8,-44" stroke={trim} strokeWidth={5} fill="none" opacity={0.9} /></Solid>}
      {look.cap && <><Solid d="M-53,-26 C-60,-98 60,-98 53,-26 C30,-38 -30,-38 -53,-26 Z" fill={col(look.cap)} light={light} rim={rimC} k={10} />{topK !== 'kaftan' && <path d={`M${-44 + fx},-34 Q${fx},-50 ${44 + fx},-34 Q${fx * 1.4},-14 ${-44 + fx},-34 Z`} fill={mix(col(look.cap), SH, 0.25)} stroke={INK} strokeWidth={2.4} />}</>}
      {topK === 'hoodie' && look.hood && <Solid d="M0,-96 C70,-96 84,-30 72,30 C66,62 44,80 26,84 C50,60 56,20 52,-20 C46,-62 -46,-62 -52,-20 C-56,20 -50,60 -26,84 C-44,80 -66,62 -72,30 C-84,-30 -70,-96 0,-96 Z" fill={topC} light={light} rim={rimC} k={10} />}
      {p.sweat > 0.05 && drop(40 - turn * 8, -34, frac(frame / 34), p.sweat)}
    </>;
  };

  const nkT = T(0, -TL + 10), jaw = { x: hx - (prof ? face * 9 : -turn * 2), y: hy + 24 };
  const hoodBack = topK === 'hoodie' && !look.hood;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
      {shadow && <><ellipse cx={(p.lfx + p.rfx) / 2} cy={4} rx={76 * (1 + Math.min(0, p.hipY) * 0.004)} ry={11} fill="#12041f" opacity={0.22} /><ellipse cx={(p.lfx + p.rfx) / 2} cy={4} rx={46} ry={7} fill="#12041f" opacity={0.25} /></>}
      {farSide ? (farSide < 0 ? arm(aL, shL, -1, handL, holdL) : arm(aR, shR, 1, handR, holdR)) : null}
      {legs && (farSide > 0 ? [legArt(hpR, gR, 1), legArt(hpL, gL, -1)] : [legArt(hpL, gL, -1), legArt(hpR, gR, 1)])}
      {skirt}
      {hoodBack && <ellipse cx={nkT.x - face * sideK * 16} cy={nkT.y - 8} rx={40 - sideK * 8} ry={22} fill={mix(topC, SH, 0.22)} stroke={ln} strokeWidth={2.6} />}
      <Solid d={cap(nkT.x, nkT.y, woman ? 15 : 18 * B, jaw.x, jaw.y, woman ? 14 : 17 * B)} fill={mix(skin, SH, 0.16)} light={light} line={skinL} k={5} />
      <ellipse cx={jaw.x + face * sideK * 4} cy={jaw.y + 16} rx={17} ry={11} fill={skinD} opacity={0.55} />
      {torso}
      <g transform={`translate(${neck.x + cx * 0.3},${neck.y + 2}) rotate(${p.lean})`}>
        {topK === 'tee' && <path d={`M${nk(-1)},-4 Q${cx * 0.4},${18 - sideK * 6} ${nk(1)},-4`} stroke={trim} strokeWidth={6} fill={mix(skin, SH, 0.14)} strokeLinecap="round" />}
        {topK === 'hoodie' && <><path d={`M${nk(-1) - 5},-6 Q${cx},${30 - sideK * 10} ${nk(1) + 5},-6`} stroke={mix(topC, SH, 0.1)} strokeWidth={14} fill="none" strokeLinecap="round" />{!prof && <path d={`M${cx - 9},16 q-3,18 0,32 M${cx + 9},16 q3,18 -1,30`} stroke={trim} strokeWidth={3.4} fill="none" strokeLinecap="round" />}</>}
        {(topK === 'shirt' || topK === 'blazer') && <path d={`M${nk(-1) - 3},-8 L${cx * 0.6},16 L${cx * 0.6 - 17},21 Z M${nk(1) + 3},-8 L${cx * 0.6},16 L${cx * 0.6 + 17},21 Z`} fill={topK === 'blazer' ? trim : mix(topC, '#ffffff', 0.1)} stroke={ln} strokeWidth={2.2} strokeLinejoin="round" />}
        {topK === 'kaftan' && <path d={`M${nk(-1)},-5 Q${cx * 0.4},10 ${nk(1)},-5`} stroke={trim} strokeWidth={9} fill="none" strokeLinecap="round" />}
      </g>
      <g transform={`translate(${hx},${hy}) rotate(${hr} 0 50) scale(${HS})`}>{prof ? <g transform={`scale(${face},1)`}>{headSide()}</g> : headFront()}</g>
      {farSide !== -1 && arm(aL, shL, -1, handL, holdL)}
      {farSide !== 1 && arm(aR, shR, 1, handR, holdR)}
    </g>
  );
};

// ---- ready people. folk(i) makes a different passer-by for every number
export const PEOPLE: Record<string, PLook> = {
  tobi: { skin: '#7A4B34', hair: 'low', top: 'tee', topColor: '#E8642C', topTrim: '#FFF1DC', bottom: 'shorts', bottomColor: '#232B48', shoe: '#F6F3EC', sole: '#FFFFFF', seed: 41 },
  ada: { skin: '#8A5638', hair: 'braids', woman: true, top: 'hoodie', topColor: '#2F8F83', bottom: 'trousers', bottomColor: '#2A2440', earring: '#F2C65A', seed: 12 },
  chief: { skin: '#5E3A28', hair: 'low', hairColor: '#4a4448', beard: 'full', build: 1.22, top: 'kaftan', topColor: '#EDE6D6', topTrim: '#B5892F', bottom: 'trousers', bottomColor: '#EDE6D6', shoe: '#4A2A1E', sole: '#2a1812', cap: '#7A1F2E', seed: 23 },
  zainab: { skin: '#9A6444', hair: 'wrap', woman: true, top: 'shirt', topColor: '#C2407A', topTrim: '#FFD34E', bottom: 'skirt', bottomColor: '#5A2A78', shoe: '#2a1420', sole: '#2a1420', earring: '#F2C65A', seed: 31 },
  emeka: { skin: '#6B4130', hair: 'fade', beard: 'stubble', glasses: true, top: 'shirt', topColor: '#BFD4EA', topTrim: '#FFFFFF', bottom: 'trousers', bottomColor: '#2B3149', shoe: '#3A2418', sole: '#1c100c', watch: '#2a2a33', seed: 47 },
};
// the brand's own cast (brand.json "cast") joins them, or replaces one of the same name
Object.assign(PEOPLE, (theme as any).cast || {});
export function folk(i: number): PLook {
  const r = (k: number) => rnd(i * 11.3 + k), pick = <T,>(a: readonly T[], k: number) => a[Math.floor(r(k) * a.length) % a.length], woman = i % 2 === 1;
  return {
    woman, skin: pick(['#5E3A28', '#7A4B34', '#8A5638', '#9A6444', '#6B4130', '#B07A56'], 1), hair: woman ? pick(['braids', 'puff', 'wrap', 'locs', 'afro'] as const, 2) : pick(['low', 'fade', 'afro', 'locs', 'low'] as const, 2),
    build: pick([0.92, 1, 1.08, 1.2], 3), top: pick(['tee', 'hoodie', 'shirt', woman ? 'shirt' : 'kaftan'] as const, 4), topColor: pick(['#D1556A', '#2C8C99', '#D9892F', '#6A55A8', '#4E8C57', '#3E6FB0', '#E9DFCB', '#C2407A'], 5),
    bottom: woman && r(6) > 0.5 ? 'skirt' : 'trousers', bottomColor: pick(['#2B3149', '#3B3350', '#4A362C', '#30465A'], 7), beard: woman ? 'none' : pick(['none', 'stubble', 'full', 'goatee'] as const, 8), shoe: pick(['#F4F1EA', '#2a1a1c', '#8C3B3B'], 9), seed: i + 70,
  };
}
