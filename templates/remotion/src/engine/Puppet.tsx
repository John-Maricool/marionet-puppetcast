// The period character rig. Origin = the ground between the feet, up is negative. An adult is about 520 units tall.
// Two-bone arms and legs (IK), a face that acts (lids, brows, iris, mouth shapes, tears, sweat), period costumes,
// cel shading with a coloured rim light, and a lighting tint so a character belongs to the scene he stands in.
import React, { useId } from 'react';
import { P, clamp, frac, lerp, mix, noise, rnd } from './core';

export type Outfit = 'suit' | 'vest' | 'dress' | 'girl' | 'coat';
export type Hair = 'slick' | 'side' | 'short' | 'updo' | 'long' | 'braids' | 'curly' | 'bob' | 'bald';
export type Look = {
  skin?: string; hair?: Hair; hairColor?: string; outfit?: Outfit; top?: string; trim?: string; vest?: string; tie?: string; bottom?: string; shoe?: string;
  hat?: 'bowler' | 'flatcap' | 'boater' | 'bonnet' | 'none'; hatColor?: string; mustache?: boolean; goatee?: boolean; beard?: boolean; glasses?: boolean;
  child?: boolean; pregnant?: boolean; suspenders?: string; bow?: string; eye?: string; seed?: number;
};
export type Hand = 'relaxed' | 'open' | 'fist' | 'point';

export const REST: P = {
  lean: 0, hipY: 0, headTilt: 0, headX: 0, headY: 0, turn: 0, eyeX: 0, eyeY: 0, blink: -1, lids: 0.12, wide: 1, pupil: 1,
  browUp: 0, browIn: 0, smile: 0.2, open: 0, round: 0, mouthW: 1, talk: 0, tear: 0, sweat: 0, blush: 0.35, tremble: 0, shrug: 0,
  lhx: -70, lhy: -204, rhx: 70, rhy: -204, lBend: 0, rBend: 0, lfx: -30, lfy: 0, rfx: 30, rfy: 0,
};

function ik(sx: number, sy: number, hx: number, hy: number, l1: number, l2: number, bend: number, side: number) {
  let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 0.001;
  const max = l1 + l2 - 0.5, min = Math.abs(l1 - l2) + 4;
  if (d > max || d < min) { const nd = clamp(d, min, max); dx *= nd / d; dy *= nd / d; d = nd; hx = sx + dx; hy = sy + dy; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const mx = sx + (dx * a) / d, my = sy + (dy * a) / d;
  const sol = (b: number) => ({ ex: mx - (b * h * dy) / d, ey: my + (b * h * dx) / d });
  let b = bend;
  if (!b) { const p1 = sol(1), p2 = sol(-1); b = side * p1.ex + 0.5 * p1.ey >= side * p2.ex + 0.5 * p2.ey ? 1 : -1; }
  return { ...sol(b), hx, hy };
}
// a tapered limb segment with round ends
const capsule = (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) => {
  const d = Math.hypot(x1 - x0, y1 - y0) || 0.001, nx = -(y1 - y0) / d, ny = (x1 - x0) / d, f = (v: number) => v.toFixed(1);
  return `M${f(x0 + nx * r0)},${f(y0 + ny * r0)} L${f(x1 + nx * r1)},${f(y1 + ny * r1)} A${r1},${r1} 0 0 0 ${f(x1 - nx * r1)},${f(y1 - ny * r1)} L${f(x0 - nx * r0)},${f(y0 - ny * r0)} A${r0},${r0} 0 0 0 ${f(x0 + nx * r0)},${f(y0 + ny * r0)} Z`;
};

type Paint = (c: string) => string;
const Limb: React.FC<{ segs: [string, string][]; line: string }> = ({ segs, line }) => (
  <>
    {segs.map(([d], i) => <path key={`o${i}`} d={d} fill={line} stroke={line} strokeWidth={5.5} strokeLinejoin="round" />)}
    {segs.map(([d, c], i) => <path key={i} d={d} fill={c} />)}
  </>
);

// cel shading: shadow base, the light colour offset toward the light, a thin rim of scene light on the lit edge
const Cel: React.FC<{ d: string; fill: string; light: number; rim?: string; line: string; k?: number; children?: React.ReactNode }> = ({ d, fill, light, rim, line, k = 18, children }) => {
  const id = 'c' + useId().replace(/:/g, '');
  return (
    <g>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={d} fill={mix(fill, '#24093f', 0.24)} />
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={fill} transform={`translate(${light * k},${-k * 0.35})`} />
        {children}
        {rim && <path d={d} fill="none" stroke={rim} strokeWidth={9} transform={`translate(${-light * 3},2)`} opacity={0.65} />}
      </g>
      <path d={d} fill="none" stroke={line} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

const HandShape: React.FC<{ kind: Hand; skin: string; line: string; ang: number; side: number }> = ({ kind, skin, line, ang, side }) => {
  // drawn pointing along +x from the wrist
  const thumb = side > 0 ? -1 : 1;
  const parts: string[] = kind === 'open'
    ? [capsule(2, 0, 13, 13, 0, 13), capsule(14, -9, 5.4, 31, -13, 4.6), capsule(16, -2, 5.6, 36, -3, 4.8), capsule(16, 5, 5.4, 34, 8, 4.6), capsule(13, 11, 5, 26, 17, 4.2), capsule(6, thumb * 9, 6, 15, thumb * 25, 4.8)]
    : kind === 'point' ? [capsule(2, 0, 13.5, 15, 0, 14), capsule(18, thumb * 6, 6, 44, thumb * 6, 5), capsule(6, thumb * 11, 6, 19, thumb * 14, 5)]
    : kind === 'fist' ? [capsule(3, 0, 14, 16, 0, 15), capsule(7, thumb * 9, 6.5, 22, thumb * 5, 5.5)]
    : [capsule(2, 0, 12, 20, 1, 11), capsule(5, thumb * 7, 6, 18, thumb * 14, 4.6)];
  return <g transform={`rotate(${ang})`}><Limb segs={parts.map((d) => [d, skin] as [string, string])} line={line} /></g>;
};

const HEAD = 'M-55,-8 C-57,-82 57,-82 55,-8 C55,30 32,62 0,65 C-32,62 -55,30 -55,-8 Z';
const HEAD_CHILD = 'M-58,-6 C-60,-84 60,-84 58,-6 C60,34 34,58 0,60 C-34,58 -60,34 -58,-6 Z';
const HAIR_BACK: Partial<Record<Hair, string>> = {
  long: 'M-60,-20 C-82,-96 82,-96 60,-20 C72,30 84,70 70,98 Q40,84 36,60 L-36,60 Q-40,84 -70,98 C-84,70 -72,30 -60,-20 Z',
  updo: 'M-66,-6 C-96,-52 -66,-92 -30,-86 C-34,-124 34,-124 30,-86 C66,-92 96,-52 66,-6 C74,18 58,38 46,36 L-46,36 C-58,38 -74,18 -66,-6 Z',
  braids: 'M-58,-20 C-78,-92 78,-92 58,-20 L56,30 L-56,30 Z',
  bob: 'M-62,-20 C-84,-96 84,-96 62,-20 L70,34 Q52,56 34,38 L-34,38 Q-52,56 -70,34 Z',
  curly: 'M-62,-8 C-90,-20 -80,-60 -62,-62 C-70,-90 -30,-98 -18,-84 C-6,-104 30,-98 36,-80 C62,-92 84,-62 66,-48 C88,-36 82,-6 62,-6 Z',
};
const HAIR_FRONT: Partial<Record<Hair, string>> = {
  slick: 'M-56,-6 C-66,-76 -20,-88 8,-84 C46,-82 66,-56 56,-4 C50,-24 46,-38 36,-44 C10,-38 -16,-46 -28,-58 C-36,-42 -48,-32 -56,-6 Z',
  side: 'M-57,0 C-68,-78 -16,-92 14,-86 C54,-82 68,-52 57,2 C52,-20 46,-36 34,-42 C0,-26 -28,-36 -40,-46 C-50,-32 -54,-20 -57,0 Z',
  short: 'M-55,-14 C-62,-78 62,-78 55,-14 C46,-44 28,-50 0,-50 C-28,-50 -46,-44 -55,-14 Z',
  updo: 'M-56,-2 C-70,-70 -30,-92 4,-84 C40,-92 72,-66 56,-2 C48,-36 28,-52 6,-50 C-8,-34 -36,-34 -56,-2 Z',
  long: 'M-57,0 C-68,-74 -24,-90 2,-84 C34,-92 70,-70 57,0 C50,-34 30,-54 4,-58 C-12,-38 -40,-32 -57,0 Z',
  braids: 'M-57,-4 C-66,-78 66,-78 57,-4 C46,-40 24,-52 0,-54 C-24,-52 -46,-40 -57,-4 Z',
  bob: 'M-57,0 C-68,-86 68,-86 57,0 C50,-34 40,-46 30,-48 L-34,-44 C-46,-36 -54,-20 -57,0 Z',
  curly: 'M-56,-14 C-66,-48 -46,-66 -30,-58 C-26,-80 6,-80 10,-62 C30,-78 62,-62 56,-14 C46,-40 30,-40 20,-38 C6,-52 -12,-46 -16,-38 C-32,-50 -52,-36 -56,-14 Z',
};

export type PuppetProps = {
  look?: Look; pose?: P; x?: number; y?: number; s?: number; frame?: number; light?: 1 | -1; rim?: string;
  tint?: string; tintK?: number; handL?: Hand; handR?: Hand; holdL?: React.ReactNode; holdR?: React.ReactNode;
  shadow?: boolean; opacity?: number; legs?: boolean; rot?: number;
};

export const Puppet: React.FC<PuppetProps> = ({ look = {}, pose = {}, x = 0, y = 0, s = 1, frame = 0, light = -1, rim, tint, tintK = 0, handL = 'relaxed', handR = 'relaxed', holdL, holdR, shadow = true, opacity = 1, legs = true, rot = 0 }) => {
  const p: P = { ...REST, ...pose };
  const seed = look.seed ?? 1, child = !!look.child;
  const col: Paint = (c) => (tint ? mix(c, tint, tintK) : c);
  const skin = col(look.skin || '#F4C29C'), hairC = col(look.hairColor || '#3B2418'), outfit = look.outfit || 'suit';
  const top = col(look.top || '#2F3A5F'), trim = col(look.trim || '#F3E7CF'), vest = col(look.vest || '#7C4A33'), tie = col(look.tie || '#A8323E');
  const bottom = col(look.bottom || '#2A2C44'), shoe = col(look.shoe || '#2B1B18'), eyeC = col(look.eye || '#4A2F22');
  const line = mix(col('#3a1c22'), '#000000', 0.15), skinLine = mix(skin, '#5a1f1a', 0.5);
  const rimC = rim ? mix(rim, tint || rim, tint ? tintK * 0.3 : 0) : undefined;

  const uid = 'p' + useId().replace(/:/g, '');
  const t = frame / 30;
  const breath = Math.sin(t * 1.9 + seed) * 2.2;
  const sway = noise(t * 0.4, seed) * 1.1;
  const tremble = p.tremble ? noise(frame * 0.9, seed + 5) * 3.2 * p.tremble : 0;
  let blink = p.blink;
  if (blink < 0) { const period = 70 + Math.floor(rnd(seed * 3.1) * 70), ph = (frame + Math.floor(rnd(seed) * period)) % period; blink = ph < 2 ? ph / 2 : ph < 3 ? 1 : ph < 5 ? 1 - (ph - 3) / 2 : 0; }
  const lids = clamp(p.lids + blink * (1 - p.lids));
  const talk = clamp(p.talk);
  const tf = Math.floor(frame / 2) * 2;
  const talkOpen = talk > 0.01 ? clamp(0.1 + 0.8 * Math.abs(Math.sin(tf * 0.44 + seed)) * (0.5 + 0.5 * Math.abs(Math.sin(tf * 0.15 + seed * 2)))) * talk : 0;
  const open = clamp(Math.max(p.open, talkOpen));
  const round = talk > 0.01 ? clamp(Math.max(p.round, Math.sin(tf * 0.21 + seed) * 0.9)) : p.round;

  const turn = clamp(p.turn, -1, 1), at = Math.abs(turn), face = turn >= 0 ? 1 : -1;
  const hipY = -214 + p.hipY + (child ? 34 : 0);
  const legLen = child ? 84 : 100;
  const tl = child ? 128 : 166; // torso length
  const lr = ((p.lean + sway) * Math.PI) / 180, cs = Math.cos(lr), sn = Math.sin(lr);
  const T = (px: number, py: number) => ({ x: px * cs - py * sn, y: hipY + px * sn + py * cs });
  const wk = (child ? 0.84 : 1) * (1 - at * 0.13); // torso width
  const shL = T(-50 * wk, -tl + 18 - breath - p.shrug * 16), shR = T(50 * wk, -tl + 18 - breath - p.shrug * 16);
  const neck = T(0, -tl - breath);
  const au = child ? 66 : 84, af = child ? 62 : 80;
  const hand = (hx: number, hy: number) => ({ x: hx + tremble, y: hy + (child ? 44 : 0) - breath * 0.6 });
  const hl = hand(p.lhx, p.lhy), hr = hand(p.rhx, p.rhy);
  const aL = ik(shL.x, shL.y, hl.x, hl.y, au, af, p.lBend, -1), aR = ik(shR.x, shR.y, hr.x, hr.y, au, af, p.rBend, 1);
  const hpL = T(-24 * wk, 0), hpR = T(24 * wk, 0);
  const knee = (side: number) => (at > 0.35 ? -face : side > 0 ? -1 : 1);
  const gL = ik(hpL.x, hpL.y, p.lfx, p.lfy - 14, legLen, legLen - 3, knee(-1), -1);
  const gR = ik(hpR.x, hpR.y, p.rfx, p.rfy - 14, legLen, legLen - 3, knee(1), 1);
  const ang = (a: any) => (Math.atan2(a.hy - a.ey, a.hx - a.ex) * 180) / Math.PI;

  const sleeveK = top;
  const upperR: [number, number] = outfit === 'dress' ? [27, 14] : outfit === 'girl' ? [22, 12] : [19, 15];
  const upperC = outfit === 'vest' ? top : top;
  const arm = (a: any, sh: any, side: number, kind: Hand, hold: React.ReactNode, k: number) => {
    const cuffX = lerp(a.ex, a.hx, 0.88), cuffY = lerp(a.ey, a.hy, 0.88);
    return (
      <g key={side}>
        <Limb line={line} segs={[
          [capsule(sh.x, sh.y, upperR[0] * k, a.ex, a.ey, upperR[1] * k), mix(upperC, '#24093f', side === light ? 0 : 0.16)],
          [capsule(a.ex, a.ey, 15.5 * k, cuffX, cuffY, 12 * k), mix(sleeveK, '#24093f', side === light ? 0.04 : 0.2)],
        ]} />
        {(outfit === 'suit' || outfit === 'coat') && <path d={capsule(lerp(a.ex, a.hx, 0.8), lerp(a.ey, a.hy, 0.8), 12.5 * k, cuffX, cuffY, 12.5 * k)} fill={trim} stroke={line} strokeWidth={2} />}
        {outfit === 'vest' && <path d={capsule(lerp(a.ex, a.hx, 0.76), lerp(a.ey, a.hy, 0.76), 13.5 * k, cuffX, cuffY, 13.5 * k)} fill={mix(top, '#24093f', 0.12)} stroke={line} strokeWidth={2} />}
        {rimC && side === light && <path d={`M${sh.x + light * 15},${sh.y} L${a.ex + light * 13},${a.ey} L${a.hx + light * 9},${a.hy}`} stroke={rimC} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.55} />}
        <g transform={`translate(${a.hx},${a.hy}) scale(${child ? 0.82 : 1})`}>{hold}<HandShape kind={kind} skin={skin} line={skinLine} ang={ang(a)} side={side} /></g>
      </g>
    );
  };
  const farSide = at > 0.3 ? -face : 0;
  const arms = [arm(aL, shL, -1, handL, holdL, 1), arm(aR, shR, 1, handR, holdR, 1)];

  // ---- legs and shoes
  const shoeAt = (g: any, side: number) => {
    const dir = at > 0.25 ? face : side;
    return <g transform={`translate(${g.hx},${g.hy + 14})`}>
      <path d={`M${-16 * dir},-26 C${-22 * dir},-8 ${-22 * dir},0 ${-14 * dir},0 L${30 * dir},0 C${38 * dir},-4 ${30 * dir},-18 ${14 * dir},-19 L${10 * dir},-28 Z`} fill={shoe} stroke={line} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M${-2 * dir},-15 Q${12 * dir},-17 ${24 * dir},-11`} stroke={rimC || mix(shoe, '#ffffff', 0.35)} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>;
  };
  const legColor = outfit === 'girl' ? col('#EFE3D3') : outfit === 'dress' ? top : bottom;
  const legSeg = (hp: any, g: any, side: number) => (
    <g key={side}>
      <Limb line={line} segs={[
        [capsule(hp.x, hp.y, outfit === 'girl' ? 17 : 25, g.ex, g.ey, outfit === 'girl' ? 12 : 17), mix(legColor, '#24093f', side === light ? 0 : 0.2)],
        [capsule(g.ex, g.ey, outfit === 'girl' ? 12 : 17, g.hx, g.hy, outfit === 'girl' ? 9 : 14), mix(legColor, '#24093f', side === light ? 0.04 : 0.24)],
      ]} />
      {shoeAt(g, side)}
    </g>
  );
  const skirtL = Math.min(p.lfx, p.rfx), skirtR = Math.max(p.lfx, p.rfx);
  const skirtSw = noise(t * 1.4, seed + 9) * 6 - p.lean * 1.2;
  const waist = T(0, -tl * 0.36);
  const hem = outfit === 'girl' ? -86 : -20;
  const skirtD = outfit === 'girl'
    ? `M${waist.x - 36},${waist.y} L${waist.x + 36},${waist.y} C${waist.x + 52},${waist.y + 40} ${skirtR + 40 + skirtSw},${hem - 20} ${skirtR + 40 + skirtSw},${hem} Q${(skirtL + skirtR) / 2},${hem + 18} ${skirtL - 40 + skirtSw},${hem} C${skirtL - 40},${hem - 20} ${waist.x - 52},${waist.y + 40} ${waist.x - 36},${waist.y} Z`
    : `M${waist.x - 40},${waist.y} L${waist.x + 40},${waist.y} C${waist.x + 62 + (look.pregnant && face > 0 ? 18 : 0)},${waist.y + 44} ${skirtR + 40 + skirtSw},${hem - 80} ${skirtR + 56 + skirtSw},${hem} Q${(skirtL + skirtR) / 2},${hem + 24} ${skirtL - 56 + skirtSw},${hem} C${skirtL - 40 + skirtSw},${hem - 80} ${waist.x - 62 - (look.pregnant && face < 0 ? 18 : 0)},${waist.y + 44} ${waist.x - 40},${waist.y} Z`;

  // ---- torso (local coordinates: origin = hip)
  const W2 = (v: number) => v * wk;
  const longCoat = outfit === 'coat' ? 66 : outfit === 'suit' ? 40 : outfit === 'vest' ? 6 : 0;
  const torsoD = outfit === 'dress' || outfit === 'girl'
    ? `M${W2(-26)},${-tl - 2} C${W2(-54)},${-tl} ${W2(-60)},${-tl + 22} ${W2(-50)},${-tl + 50} C${W2(-42)},${-tl * 0.55} ${W2(-34)},${-tl * 0.45} ${W2(-37)},${-tl * 0.3} L${W2(37)},${-tl * 0.3} C${W2(34)},${-tl * 0.45} ${W2(42)},${-tl * 0.55} ${W2(50)},${-tl + 50} C${W2(60)},${-tl + 22} ${W2(54)},${-tl} ${W2(26)},${-tl - 2} Z`
    : `M${W2(-28)},${-tl - 2} C${W2(-62)},${-tl + 2} ${W2(-66)},${-tl + 30} ${W2(-56)},${-tl + 62} C${W2(-46)},${-tl * 0.45} ${W2(-48)},${-tl * 0.2} ${W2(-54)},${longCoat} Q0,${longCoat + 12} ${W2(54)},${longCoat} C${W2(48)},${-tl * 0.2} ${W2(46)},${-tl * 0.45} ${W2(56)},${-tl + 62} C${W2(66)},${-tl + 30} ${W2(62)},${-tl + 2} ${W2(28)},${-tl - 2} Z`;
  const cxT = turn * 16;
  const torso = (
    <g transform={`translate(0,${hipY}) rotate(${p.lean + sway}) scale(1,${(tl + breath) / tl})`}>
      <Cel d={torsoD} fill={top} light={light} rim={rimC} line={line} k={24} />
      {(outfit === 'suit' || outfit === 'coat') && <g>
        <path d={`M${cxT - 22},${-tl} L${cxT},${-tl + 74} L${cxT + 22},${-tl} Z`} fill={trim} stroke={line} strokeWidth={2} />
        <path d={`M${cxT - 24},${-tl + 40} L${cxT},${-tl + 74} L${cxT + 24},${-tl + 40} L${cxT + 28},${-34} L${cxT},${-18} L${cxT - 28},${-34} Z`} fill={vest} stroke={line} strokeWidth={2.5} strokeLinejoin="round" />
        <path d={`M${cxT - 22},${-tl - 4} L${cxT - 44},${-tl + 40} L${cxT - 30},${-tl + 44} L${cxT - 38},${-tl + 60} L${cxT - 2},${-tl + 96} L${cxT - 12},${-tl + 56} Z`} fill={mix(top, '#ffffff', 0.1)} stroke={line} strokeWidth={2.5} strokeLinejoin="round" />
        <path d={`M${cxT + 22},${-tl - 4} L${cxT + 44},${-tl + 40} L${cxT + 30},${-tl + 44} L${cxT + 38},${-tl + 60} L${cxT + 2},${-tl + 96} L${cxT + 12},${-tl + 56} Z`} fill={mix(top, '#24093f', 0.18)} stroke={line} strokeWidth={2.5} strokeLinejoin="round" />
        <path d={`M${cxT - 7},${-tl + 12} L${cxT + 7},${-tl + 12} L${cxT + 10},${-tl + 58} L${cxT},${-tl + 70} L${cxT - 10},${-tl + 58} Z`} fill={tie} stroke={line} strokeWidth={2.5} />
        {[0, 1, 2].map((i) => <circle key={i} cx={cxT} cy={-tl + 88 + i * 20} r={4.2} fill="#F2C65A" stroke={line} strokeWidth={1.5} />)}
        <path d={`M${cxT},${-tl + 108} Q${cxT + 20},${-tl + 134} ${cxT + 28},${-tl + 112}`} stroke="#F2C65A" strokeWidth={3.5} fill="none" />
      </g>}
      {outfit === 'vest' && <g>
        <path d={`M${W2(-46)},${-tl + 6} L${cxT - 14},${-tl + 8} L${cxT},${-tl + 70} L${cxT + 14},${-tl + 8} L${W2(46)},${-tl + 6} L${W2(48)},${-8} L${cxT},${4} L${W2(-48)},${-8} Z`} fill={vest} stroke={line} strokeWidth={2.5} strokeLinejoin="round" />
        {look.suspenders && <path d={`M${W2(-30)},${-tl + 2} L${W2(-24)},0 M${W2(30)},${-tl + 2} L${W2(24)},0`} stroke={col(look.suspenders)} strokeWidth={10} />}
        {[0, 1, 2].map((i) => <circle key={i} cx={cxT} cy={-tl + 84 + i * 24} r={4} fill={mix(vest, '#ffffff', 0.4)} />)}
      </g>}
      {(outfit === 'dress' || outfit === 'girl') && <g>
        <rect x={W2(-40)} y={-tl * 0.37} width={W2(80)} height={16} rx={7} fill={col(look.bow || '#D9A441')} stroke={line} strokeWidth={2.5} />
        {outfit === 'dress' ? <>
          <path d={`M${cxT - 26},${-tl + 8} Q${cxT},${-tl + 62} ${cxT + 26},${-tl + 8}`} fill="none" stroke={trim} strokeWidth={11} strokeLinecap="round" />
          <ellipse cx={cxT} cy={-tl + 44} rx={9} ry={12} fill="#F2C65A" stroke={line} strokeWidth={2.5} />
        </> : <path d={`M${cxT - 36},${-tl} L${cxT},${-tl + 44} L${cxT + 36},${-tl} Z`} fill={trim} stroke={line} strokeWidth={2.5} strokeLinejoin="round" />}
      </g>}
    </g>
  );

  // ---- head
  const headD = child ? HEAD_CHILD : HEAD;
  const hsc = child ? 1.06 : 1;
  const hx = neck.x + p.headX + turn * 8 + tremble * 0.6, hy = neck.y - (child ? 50 : 54) + p.headY;
  const headRot = p.headTilt + sway * 0.7 + talk * Math.sin(frame * 0.22 + seed) * 2 + p.lean * 0.35;
  const hair: Hair = look.hair || 'short';
  const fx = turn * 19;
  const eyeY = child ? 4 : -4, eyeDX = child ? 24 : 22;
  const browC = mix(hairC, '#000000', 0.2);
  const eye = (side: number) => {
    const far = side === -face && at > 0.15;
    const w = (child ? 14.5 : 12.5) * p.wide * (far ? 1 - at * 0.3 : 1), h = (child ? 14 : 11) * p.wide;
    const ex = fx + side * eyeDX * (far ? 1 - at * 0.25 : 1);
    const ix = ex + p.eyeX * w * 0.36 + turn * 2, iy = eyeY + p.eyeY * h * 0.34;
    const lidY = eyeY - h + 2 * h * lids;
    const squint = clamp((p.smile - 0.45) * 1.4) * h * 0.55;
    const cid = `${uid}e${side + 1}`;
    const closed = lids > 0.9;
    return (
      <g key={side}>
        {closed ? <path d={`M${ex - w},${eyeY + 1} Q${ex},${eyeY + (p.smile > 0.4 ? -9 : 9)} ${ex + w},${eyeY + 1}`} stroke={line} strokeWidth={4.5} fill="none" strokeLinecap="round" /> : <g>
          <defs><clipPath id={cid}><ellipse cx={ex} cy={eyeY} rx={w} ry={h} /></clipPath></defs>
          <ellipse cx={ex} cy={eyeY} rx={w} ry={h} fill={col('#FFFBF4')} />
          <g clipPath={`url(#${cid})`}>
            <circle cx={ix} cy={iy} r={(child ? 10 : 8.2) * (0.72 + 0.28 * p.pupil)} fill={eyeC} />
            <circle cx={ix} cy={iy} r={(child ? 5.6 : 4.4) * p.pupil} fill="#14080a" />
            <circle cx={ix + 3} cy={iy - 3.4} r={2.8} fill="#fff" />
            {p.tear > 0.2 && <><circle cx={ix - 3.4} cy={iy + 3.2} r={1.8} fill="#fff" /><ellipse cx={ex} cy={eyeY + h - 1} rx={w} ry={3.5} fill="#BFE6FF" opacity={0.7 * p.tear} /></>}
            <rect x={ex - w - 2} y={eyeY - h - 4} width={2 * w + 4} height={Math.max(0, lidY - (eyeY - h) + 4)} fill={mix(skin, '#8a3b2a', 0.12)} />
            {squint > 0.5 && <ellipse cx={ex} cy={eyeY + h + (h - squint)} rx={w * 1.5} ry={h} fill={skin} />}
          </g>
          <path d={`M${ex - w},${Math.max(eyeY - 2, lidY)} Q${ex},${lidY - (1 - lids) * 5} ${ex + w},${Math.max(eyeY - 2, lidY)}`} stroke={line} strokeWidth={3.8} fill="none" strokeLinecap="round" />
        </g>}
        {/* brow */}
        <path d={`M${fx + side * (eyeDX - 13) * (far ? 0.8 : 1)},${eyeY - h - 10 - p.browUp - p.browIn} Q${ex},${eyeY - h - 17 - p.browUp - p.browIn * 0.3} ${ex + side * 14},${eyeY - h - 10 - p.browUp + p.browIn * 0.35}`} stroke={browC} strokeWidth={child ? 4.5 : 7} fill="none" strokeLinecap="round" />
        {p.tear > 0.05 && !far && (() => { const k = frac(frame / 46 + (side > 0 ? 0.45 : 0)); return <path d="M0,-8 C6,0 7,5 0,8 C-7,5 -6,0 0,-8 Z" transform={`translate(${ex + side * 4},${eyeY + h + 3 + k * 34}) scale(${(0.6 + 0.5 * Math.sin(k * Math.PI)) * p.tear})`} fill="#CDEEFF" stroke="#6FB4E0" strokeWidth={1.5} opacity={1 - k * 0.5} />; })()}
      </g>
    );
  };
  const mw = (child ? 14 : 18) * p.mouthW * (1 - 0.42 * round), my = child ? 32 : 34, sm = p.smile, mh = open * (child ? 24 : 30);
  const mid = `${uid}m`;
  const mouthD = `M${fx - mw},${my - sm * 5} Q${fx},${my - 4 - round * mh * 0.45 + sm * 3} ${fx + mw},${my - sm * 5} C${fx + mw * 0.95},${my + mh * 0.75} ${fx + mw * 0.55},${my + mh} ${fx},${my + mh} C${fx - mw * 0.55},${my + mh} ${fx - mw * 0.95},${my + mh * 0.75} ${fx - mw},${my - sm * 5} Z`;
  const mouth = open > 0.07 ? <g>
    <defs><clipPath id={mid}><path d={mouthD} /></clipPath></defs>
    <path d={mouthD} fill={col('#5E1B28')} />
    <g clipPath={`url(#${mid})`}>
      {sm > -0.6 && <rect x={fx - mw} y={my - 12} width={mw * 2} height={12 + Math.min(6.5, mh * 0.3) - sm * 3} fill={col('#FFF6EA')} />}
      <ellipse cx={fx} cy={my + mh} rx={mw * 0.7} ry={mh * 0.42} fill={col('#E0707D')} />
    </g>
    <path d={mouthD} fill="none" stroke={line} strokeWidth={3.2} strokeLinejoin="round" />
  </g> : <g>
    <path d={`M${fx - mw},${my - sm * 6} Q${fx},${my + sm * 12} ${fx + mw},${my - sm * 6}`} stroke={line} strokeWidth={4.2} strokeLinecap="round" fill="none" />
    {!look.mustache && <path d={`M${fx - 7},${my + 11 + sm * 4} Q${fx},${my + 14 + sm * 4} ${fx + 7},${my + 11 + sm * 4}`} stroke={skinLine} strokeWidth={2.5} fill="none" opacity={0.6} strokeLinecap="round" />}
  </g>;
  const earX = (side: number) => side * (child ? 57 : 54) - turn * 12;
  const head = (
    <g transform={`translate(${hx},${hy}) rotate(${headRot} 0 56) scale(${hsc})`}>
      {HAIR_BACK[hair] && <path d={HAIR_BACK[hair]} transform={`translate(${-fx * 0.35},0)`} fill={mix(hairC, '#24093f', 0.18)} stroke={line} strokeWidth={3} strokeLinejoin="round" />}
      {hair === 'braids' && [-1, 1].map((sd) => <g key={sd}>{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={sd * (56 + i * 3) - fx * 0.2 + noise(t * 2, seed + i) * 2} cy={24 + i * 19} rx={13 - i} ry={13} fill={hairC} stroke={line} strokeWidth={2.5} />)}<path d={`M${sd * 65 - fx * 0.2},96 l${sd * 14},-8 l0,18 Z M${sd * 65 - fx * 0.2},96 l${-sd * 14},-8 l0,18 Z`} fill={col(look.bow || '#E4572E')} stroke={line} strokeWidth={2} /></g>)}
      {[-1, 1].map((sd) => (turn * sd < 0.45 ? <g key={sd}><ellipse cx={earX(sd)} cy={6} rx={11} ry={15} fill={mix(skin, '#a0402a', 0.12)} stroke={skinLine} strokeWidth={3} /><path d={`M${earX(sd) - 3 * sd},0 Q${earX(sd) + 5 * sd},6 ${earX(sd) - 2 * sd},13`} stroke={skinLine} strokeWidth={2.5} fill="none" /></g> : null))}
      <Cel d={headD} fill={skin} light={light} rim={rimC} line={skinLine} k={13}>
        <g fill={col('#E8606B')} opacity={p.blush * 0.5}><ellipse cx={fx - 34} cy={20} rx={13} ry={8} /><ellipse cx={fx + 34} cy={20} rx={13} ry={8} /></g>
        {p.tremble > 0.4 && <rect x={-60} y={-80} width={120} height={50} fill="#6C7BD8" opacity={0.14} />}
      </Cel>
      {look.beard && <path d={`M${-52},6 C-50,60 -22,84 ${fx * 0.5},86 C22,84 50,60 52,6 C34,30 20,22 ${fx},22 C-20,22 -34,30 -52,6 Z`} fill={hairC} stroke={line} strokeWidth={3} strokeLinejoin="round" />}
      {[-1, 1].map(eye)}
      <path d={`M${fx + turn * 4 - 1},${eyeY + 6} Q${fx + turn * 20 + (turn >= 0 ? 7 : -7)},${eyeY + 22} ${fx + turn * 6},${eyeY + 24}`} stroke={skinLine} strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {mouth}
      {look.mustache && <path d={`M${fx},${my - 13} C${fx - 14},${my - 18} ${fx - 24},${my - 6} ${fx - 33},${my - 2} C${fx - 24},${my + 5} ${fx - 9},${my - 1} ${fx},${my - 5} C${fx + 9},${my - 1} ${fx + 24},${my + 5} ${fx + 33},${my - 2} C${fx + 24},${my - 6} ${fx + 14},${my - 18} ${fx},${my - 13} Z`} fill={hairC} stroke={line} strokeWidth={2} strokeLinejoin="round" />}
      {look.goatee && <path d={`M${fx - 13},${my + 14 + mh} Q${fx},${my + 40 + mh} ${fx + 13},${my + 14 + mh} Q${fx},${my + 19 + mh} ${fx - 13},${my + 14 + mh} Z`} fill={hairC} />}
      {look.glasses && <g fill="rgba(255,255,255,0.14)" stroke={line} strokeWidth={3.5}><circle cx={fx - eyeDX} cy={eyeY} r={18} /><circle cx={fx + eyeDX} cy={eyeY} r={18} /><path d={`M${fx - 4},${eyeY} Q${fx},${eyeY - 6} ${fx + 4},${eyeY}`} fill="none" /></g>}
      {HAIR_FRONT[hair] && <g transform={`translate(${-fx * 0.22},0)`}><path d={HAIR_FRONT[hair]} fill={hairC} stroke={line} strokeWidth={3} strokeLinejoin="round" /><path d="M-34,-62 Q-6,-80 28,-70" stroke={rimC || mix(hairC, '#ffffff', 0.28)} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} /></g>}
      {look.hat && look.hat !== 'none' && (() => { const c = col(look.hatColor || '#3A2A32'); return <g transform={`translate(${-fx * 0.15},0)`}>
        {look.hat === 'bowler' && <><path d="M-52,-48 C-56,-122 56,-122 52,-48 Z" fill={c} stroke={line} strokeWidth={3} /><path d="M-74,-50 Q0,-72 74,-50 Q0,-34 -74,-50 Z" fill={mix(c, '#000000', 0.15)} stroke={line} strokeWidth={3} /><path d="M-50,-60 Q0,-76 50,-60" stroke={col('#B5473C')} strokeWidth={9} fill="none" /></>}
        {look.hat === 'flatcap' && <><path d="M-60,-40 C-66,-94 40,-102 62,-54 L78,-44 Q40,-34 -60,-40 Z" fill={c} stroke={line} strokeWidth={3} strokeLinejoin="round" /></>}
        {look.hat === 'boater' && <><rect x={-44} y={-98} width={88} height={46} rx={6} fill={col('#EBCB86')} stroke={line} strokeWidth={3} /><rect x={-44} y={-68} width={88} height={13} fill={c} /><ellipse cx={0} cy={-52} rx={80} ry={13} fill={col('#EBCB86')} stroke={line} strokeWidth={3} /></>}
        {look.hat === 'bonnet' && <><path d="M-72,-26 C-96,-118 96,-118 72,-26 C44,-70 -44,-70 -72,-26 Z" fill={c} stroke={line} strokeWidth={3} /><path d="M-72,-28 C-40,-76 40,-76 72,-28" stroke={trim} strokeWidth={8} fill="none" strokeLinecap="round" /></>}
        {rimC && <path d="M-38,-92 Q-10,-104 24,-96" stroke={rimC} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />}
      </g>; })()}
      {p.sweat > 0.05 && (() => { const k = frac(frame / 34); return <path d="M0,-12 C9,0 10,9 0,12 C-10,9 -9,0 0,-12 Z" transform={`translate(${52 - turn * 10},${-34 + k * 26}) scale(${p.sweat})`} fill="#D4F0FF" stroke="#5FA8D8" strokeWidth={2.5} opacity={1 - k * 0.6} />; })()}
    </g>
  );

  const nk = T(0, -tl + 6);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
      {shadow && <ellipse cx={0} cy={3} rx={86} ry={14} fill="#1b0730" opacity={0.28} />}
      {farSide ? arms[farSide < 0 ? 0 : 1] : null}
      {legs && (outfit === 'dress' ? <>{shoeAt(gL, -1)}{shoeAt(gR, 1)}</> : <>{farSide > 0 ? [legSeg(hpR, gR, 1), legSeg(hpL, gL, -1)] : [legSeg(hpL, gL, -1), legSeg(hpR, gR, 1)]}</>)}
      {(outfit === 'dress' || outfit === 'girl') && <g>
        <Cel d={skirtD} fill={outfit === 'girl' ? top : bottom} light={light} rim={rimC} line={line} k={30}>
          <path d={`M${waist.x - 14},${waist.y} L${(skirtL + skirtR) / 2 - 36 + skirtSw},${hem + 30} M${waist.x + 16},${waist.y} L${(skirtL + skirtR) / 2 + 40 + skirtSw},${hem + 30}`} stroke="#24093f" strokeWidth={7} opacity={0.18} fill="none" />
          <path d={`M${skirtL - 80},${hem - 16} Q${(skirtL + skirtR) / 2},${hem + 6} ${skirtR + 80},${hem - 16}`} stroke={trim} strokeWidth={8} fill="none" opacity={0.85} />
        </Cel>
      </g>}
      <path d={capsule(nk.x, nk.y, child ? 17 : 20, hx, hy + 34, child ? 16 : 19)} fill={mix(skin, '#7a2d1e', 0.22)} stroke={skinLine} strokeWidth={3} />
      {torso}
      {(outfit === 'suit' || outfit === 'coat' || outfit === 'vest') && <g transform={`translate(${nk.x + cxT * 0.6},${nk.y - 6}) rotate(${p.lean})`}><path d="M-22,-12 L-2,10 L-18,14 Z M22,-12 L2,10 L18,14 Z" fill={trim} stroke={line} strokeWidth={2.5} strokeLinejoin="round" /></g>}
      {head}
      {farSide !== -1 && arms[0]}
      {farSide !== 1 && arms[1]}
    </g>
  );
};
