// Places and things, painted flat with a shadow side and a lit side. Ground is y = 0.
import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { clamp, frac, mix, noise, rnd, shade } from './core';
import { Glow, Grad } from './stage';

const LN = '#2a1230';
export const tintC = (c: string, tint?: string, k = 0) => (tint ? mix(c, tint, k) : c);

// ---- a Victorian island house, raised on piers. w x h = the body; roof on top. lit = windows glowing.
export const House: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string; roof?: string; stilts?: number; lit?: number; porch?: boolean; tint?: string; k?: number; people?: boolean; seed?: number; s?: number; rot?: number; windows?: number }> = ({ x, y, w = 300, h = 300, color = '#E98C6B', roof = '#5C3A63', stilts = 60, lit = 0, porch = true, tint, k = 0, people, seed = 1, s = 1, rot = 0, windows = 3 }) => {
  const f = useCurrentFrame();
  const c = tintC(color, tint, k), rf = tintC(roof, tint, k), tr = tintC('#FFF3DC', tint, k * 0.8), dk = shade(c, -0.22), ln = tintC(LN, tint, k * 0.5);
  const floors = h > 220 ? 2 : 1, fh = h / floors, ww = Math.min(56, w / (windows * 1.75)), wh = Math.min(92, fh * 0.58);
  const top = -stilts - h;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      {stilts > 0 && [-0.44, -0.15, 0.15, 0.44].map((u) => <rect key={u} x={u * w - 11} y={-stilts - 4} width={22} height={stilts + 6} fill={tintC('#6E4A38', tint, k)} stroke={ln} strokeWidth={3} />)}
      <rect x={-w / 2} y={top} width={w} height={h} fill={c} stroke={ln} strokeWidth={4} />
      <rect x={w * 0.2} y={top} width={w * 0.3} height={h} fill={dk} />
      {Array.from({ length: Math.floor(h / 26) }, (_, i) => <path key={i} d={`M${-w / 2},${top + 22 + i * 26} h${w}`} stroke={ln} strokeWidth={2} opacity={0.2} />)}
      {/* gable roof with trim */}
      <path d={`M${-w / 2 - 30},${top + 6} L0,${top - w * 0.4} L${w / 2 + 30},${top + 6} Z`} fill={rf} stroke={ln} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M0,${top - w * 0.4} L${w / 2 + 30},${top + 6} L${w * 0.14},${top + 6} Z`} fill={shade(rf, -0.2)} />
      <path d={`M${-w / 2 - 30},${top + 6} L0,${top - w * 0.4} L${w / 2 + 30},${top + 6}`} fill="none" stroke={tr} strokeWidth={9} strokeLinejoin="round" />
      <circle cx={0} cy={top - w * 0.15} r={w * 0.07} fill={lit > 0 ? mix('#35305A', '#FFD27A', lit) : tintC('#5B7FA6', tint, k)} stroke={tr} strokeWidth={7} />
      <rect x={w * 0.22} y={top - w * 0.36} width={34} height={w * 0.22} fill={tintC('#B5523F', tint, k)} stroke={ln} strokeWidth={3} />
      {Array.from({ length: floors }, (_, fl) => Array.from({ length: windows }, (_, i) => {
        if (fl === floors - 1 && i === Math.floor(windows / 2)) return null;
        const wx = (i - (windows - 1) / 2) * (w / windows) - ww / 2, wy = top + fl * fh + (fh - wh) * 0.45;
        const on = lit > 0 && rnd(seed + fl * 5 + i) < lit + 0.2;
        const flick = 0.9 + noise(f / 6, seed + i + fl * 7) * 0.1;
        return (
          <g key={`${fl}-${i}`}>
            {on && <Glow x={wx + ww / 2} y={wy + wh / 2} r={ww * 2.2} color="#FFB347" o={0.55 * flick} />}
            <rect x={wx - 14} y={wy} width={12} height={wh} fill={tintC('#2F6F6A', tint, k)} /><rect x={wx + ww + 2} y={wy} width={12} height={wh} fill={tintC('#2F6F6A', tint, k)} />
            <rect x={wx} y={wy} width={ww} height={wh} rx={ww / 2.2} fill={on ? '#FFD982' : tintC('#6FA8C8', tint, k)} stroke={tr} strokeWidth={6} />
            {on && people && rnd(seed + i * 3 + fl) > 0.3 && <g fill="#7A3A2E"><circle cx={wx + ww * 0.5 + noise(f / 20, i + fl) * 6} cy={wy + wh * 0.52} r={ww * 0.2} /><path d={`M${wx + ww * 0.14},${wy + wh} q${ww * 0.36},${-wh * 0.48} ${ww * 0.72},0`} /></g>}
            <path d={`M${wx + ww / 2},${wy + 4} V${wy + wh} M${wx},${wy + wh * 0.55} h${ww}`} stroke={tr} strokeWidth={3.5} />
          </g>
        );
      }))}
      <rect x={-ww * 0.6} y={-stilts - fh * 0.72} width={ww * 1.2} height={fh * 0.72} rx={ww * 0.55} fill={lit > 0.5 ? '#C77B3A' : tintC('#7A3F34', tint, k)} stroke={tr} strokeWidth={6} />
      {porch && <g>
        {floors > 1 && <rect x={-w / 2 - 16} y={top + fh - 8} width={w + 32} height={13} fill={tr} stroke={ln} strokeWidth={2.5} />}
        <rect x={-w / 2 - 22} y={-stilts - 10} width={w + 44} height={14} fill={tr} stroke={ln} strokeWidth={2.5} />
        {[-0.5, -0.17, 0.17, 0.5].map((u) => <rect key={u} x={u * (w + 22) - 6} y={floors > 1 ? top + fh : top + 20} width={12} height={floors > 1 ? fh - 8 : h - 28} fill={tr} stroke={ln} strokeWidth={2} />)}
        {Array.from({ length: Math.floor(w / 26) }, (_, i) => <rect key={i} x={-w / 2 - 8 + i * 26} y={-stilts - 46} width={7} height={36} fill={tr} />)}
        <rect x={-w / 2 - 18} y={-stilts - 52} width={w + 36} height={9} fill={tr} />
      </g>}
      {stilts > 0 && <path d={`M-34,${-stilts + 4} L-70,4 L70,4 L34,${-stilts + 4} Z`} fill={tintC('#B98A5C', tint, k)} stroke={ln} strokeWidth={3} />}
    </g>
  );
};

const PALETTE = ['#E98C6B', '#4FA89E', '#F2B65A', '#D96C84', '#8FB8D8', '#A5C77A', '#C98AD0', '#F3D9A4'];
// a street of houses; scale gives distance, tint+k gives atmosphere
export const Town: React.FC<{ y: number; x0?: number; x1?: number; s?: number; tint?: string; k?: number; lit?: number; seed?: number; gap?: number; stilts?: number; porch?: boolean }> = ({ y, x0 = -1300, x1 = 1300, s = 0.6, tint, k = 0, lit = 0, seed = 1, gap = 330, stilts = 40, porch = true }) => {
  const n = Math.ceil((x1 - x0) / (gap * s));
  return <g>{Array.from({ length: n }, (_, i) => <House key={i} x={x0 + i * gap * s + (rnd(seed + i) - 0.5) * 40 * s} y={y} s={s} w={230 + rnd(seed + i * 3) * 70} h={i % 3 === 1 ? 190 : 290 + rnd(i + seed) * 50} color={PALETTE[(i * 3 + seed) % PALETTE.length]} roof={['#5C3A63', '#8A3F46', '#2F5A74', '#6B4A3A'][(i + seed) % 4]} tint={tint} k={k} lit={lit} seed={seed + i * 11} stilts={stilts} porch={porch && i % 2 === 0} />)}</g>;
};

export const Ground: React.FC<{ y?: number; color?: string; lip?: string; h?: number }> = ({ y = 0, color = '#E7B877', lip = '#FFE0A0', h = 1600 }) => (
  <g>
    <rect x={-2400} y={y} width={4800} height={h} fill={color} />
    <Grad x={-2400} y={y} w={4800} h={h} stops={[[0, '#000000', 0], [Math.min(0.99, 500 / h), '#3a1040', 0.5], [1, '#3a1040', 0.5]]} />
    <rect x={-2400} y={y} width={4800} height={9} fill={lip} />
    {Array.from({ length: 60 }, (_, i) => <ellipse key={i} cx={(rnd(i) - 0.5) * 3200} cy={y + 30 + rnd(i + 5) * 420} rx={10 + rnd(i + 9) * 40} ry={3 + rnd(i + 2) * 5} fill="#7a3a50" opacity={0.18} />)}
  </g>
);
export const Boards: React.FC<{ y?: number; color?: string; h?: number }> = ({ y = 0, color = '#B9754A', h = 900 }) => (
  <g>
    <rect x={-2400} y={y} width={4800} height={h} fill={color} />
    {Array.from({ length: 44 }, (_, i) => <path key={i} d={`M${-2100 + i * 100},${y} L${(-2100 + i * 100) * 1.7},${y + h}`} stroke="#4a1f2a" strokeWidth={4} opacity={0.35} />)}
    {[40, 110, 220, 380].map((d) => <path key={d} d={`M-2400,${y + d} h4800`} stroke="#4a1f2a" strokeWidth={3} opacity={0.22} />)}
    <Grad x={-2400} y={y} w={4800} h={420} stops={[[0, '#000000', 0], [1, '#2a0c30', 0.55]]} />
    <rect x={-2400} y={y} width={4800} height={8} fill="#FFD9A0" opacity={0.7} />
  </g>
);

export const Lamppost: React.FC<{ x: number; y: number; s?: number; on?: boolean }> = ({ x, y, s = 1, on }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-8} y={-430} width={16} height={430} fill="#33233F" /><rect x={-20} y={-26} width={40} height={26} rx={5} fill="#33233F" />
    {on && <Glow x={0} y={-455} r={180} color="#FFC96B" o={0.8} />}
    <path d="M-30,-486 L30,-486 L20,-430 L-20,-430 Z" fill={on ? '#FFE29A' : '#BFE4E8'} stroke="#33233F" strokeWidth={6} /><path d="M-40,-486 L0,-514 L40,-486 Z" fill="#33233F" />
  </g>
);
export const Lantern: React.FC<{ x: number; y: number; s?: number; seed?: number; o?: number; swing?: number }> = ({ x, y, s = 1, seed = 1, o = 1, swing = 6 }) => {
  const f = useCurrentFrame(), a = Math.sin(f / 13 + seed) * swing, flick = 0.85 + noise(f / 4, seed) * 0.15;
  return (
    <g transform={`translate(${x},${y}) rotate(${a}) scale(${s})`} opacity={o}>
      <Glow x={0} y={38} r={170} color="#FFB347" o={0.75 * flick} />
      <path d="M-14,0 q14,-22 28,0" stroke="#2a1a28" strokeWidth={6} fill="none" />
      <rect x={-22} y={0} width={44} height={12} fill="#2a1a28" /><rect x={-18} y={12} width={36} height={50} rx={9} fill="#FFE6A0" stroke="#2a1a28" strokeWidth={5} /><rect x={-24} y={62} width={48} height={12} rx={4} fill="#2a1a28" />
      <path d="M0,24 C10,38 8,50 0,52 C-8,50 -10,38 0,24Z" fill="#FF8A2B" transform={`scale(1,${flick})`} />
    </g>
  );
};

export const Plank: React.FC<{ x: number; y: number; len?: number; w?: number; rot?: number; color?: string; nails?: boolean }> = ({ x, y, len = 260, w = 34, rot = 0, color = '#9C6B45', nails = true }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <path d={`M${-len / 2},${-w / 2} L${len / 2 - 14},${-w / 2} L${len / 2},${-w * 0.12} L${len / 2 - 20},${w * 0.18} L${len / 2 - 6},${w / 2} L${-len / 2 + 10},${w / 2} L${-len / 2},0 Z`} fill={color} stroke={LN} strokeWidth={3.5} strokeLinejoin="round" />
    <path d={`M${-len / 2 + 16},${-w * 0.12} h${len * 0.6} M${-len / 2 + 40},${w * 0.2} h${len * 0.4}`} stroke={shade(color, -0.3)} strokeWidth={3} strokeLinecap="round" />
    <path d={`M${-len / 2 + 6},${-w / 2 + 4} h${len - 30}`} stroke={shade(color, 0.3)} strokeWidth={4} opacity={0.7} />
    {nails && <><circle cx={-len / 2 + 22} cy={0} r={4} fill={LN} /><circle cx={len / 2 - 34} cy={0} r={4} fill={LN} /></>}
  </g>
);
// a length of broken railway trestle: rails, ties and broken legs
export const Trestle: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string }> = ({ x, y, s = 1, rot = 0, color = '#8A5636' }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {[-230, -80, 80, 230].map((px, i) => <g key={px}>
      <Plank x={px - 20} y={80 + (i % 2) * 30} len={190 + (i % 2) * 50} w={32} rot={74 + (i % 2) * 24} color={shade(color, -0.15)} />
      <Plank x={px + 28} y={74} len={170} w={26} rot={112 - (i % 3) * 12} color={color} />
    </g>)}
    <Plank x={0} y={70} len={520} w={24} rot={-12} color={shade(color, -0.05)} />
    {Array.from({ length: 11 }, (_, i) => <Plank key={i} x={-300 + i * 60} y={-14 + (i % 3) * 3} len={78} w={24} rot={90 + (rnd(i) - 0.5) * 18} color={shade(color, i % 2 ? 0.08 : -0.08)} nails={false} />)}
    <path d="M-340,-34 L120,-30 C200,-30 260,-60 330,-96" stroke="#3B2A38" strokeWidth={13} fill="none" strokeLinecap="round" />
    <path d="M-330,6 L150,10 C230,12 280,30 350,62" stroke="#3B2A38" strokeWidth={13} fill="none" strokeLinecap="round" />
    <path d="M-340,-39 L120,-35" stroke="#B7C4D8" strokeWidth={3.5} fill="none" opacity={0.8} />
  </g>
);

// ---- interiors
export const Wall: React.FC<{ color: string; stripe: string; floorY?: number; wain?: string }> = ({ color, stripe, floorY = 0, wain = '#6E3F32' }) => (
  <g>
    <rect x={-1800} y={floorY - 2200} width={3600} height={2200} fill={color} />
    {Array.from({ length: 34 }, (_, i) => <g key={i}><rect x={-1750 + i * 106} y={floorY - 2200} width={30} height={2200} fill={stripe} opacity={0.5} />{Array.from({ length: 9 }, (_, j) => <circle key={j} cx={-1682 + i * 106} cy={floorY - 260 - j * 120 - (i % 2) * 60} r={7} fill={stripe} opacity={0.7} />)}</g>)}
    <rect x={-1800} y={floorY - 190} width={3600} height={190} fill={wain} />
    {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-1760 + i * 164} y={floorY - 160} width={128} height={130} rx={6} fill="none" stroke={shade(wain, 0.18)} strokeWidth={7} />)}
    <rect x={-1800} y={floorY - 204} width={3600} height={20} fill={shade(wain, 0.28)} />
  </g>
);
export const Window: React.FC<{ x: number; y: number; w?: number; h?: number; children?: React.ReactNode; curtain?: string; frame?: string }> = ({ x, y, w = 300, h = 380, children, curtain = '#A83B4E', frame = '#F6E3C0' }) => {
  const id = 'w' + useId().replace(/:/g, '');
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y})`}>
      <defs><clipPath id={id}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.18} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>{children}</g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.18} fill="none" stroke={frame} strokeWidth={20} />
      <path d={`M0,${-h / 2} V${h / 2} M${-w / 2},0 H${w / 2}`} stroke={frame} strokeWidth={10} />
      <rect x={-w / 2 - 26} y={h / 2} width={w + 52} height={22} rx={6} fill={frame} stroke={LN} strokeWidth={3} />
      {curtain && [-1, 1].map((sd) => { const sw = Math.sin(f / 20 + sd) * 7; return <g key={sd}><path d={`M${sd * (w / 2 + 52)},${-h / 2 - 34} C${sd * (w / 2 - 24)},${-h / 2} ${sd * (w / 2 - 36) + sw},${-h * 0.1} ${sd * (w / 2 + 6)},${h * 0.1} C${sd * (w / 2 - 10) + sw},${h * 0.3} ${sd * (w / 2)},${h * 0.45} ${sd * (w / 2 - 26) + sw},${h / 2 + 40} L${sd * (w / 2 + 62)},${h / 2 + 40} Z`} fill={curtain} stroke={LN} strokeWidth={3} /><path d={`M${sd * (w / 2 + 2)},${h * 0.07} h${sd * 56}`} stroke="#F2C65A" strokeWidth={14} strokeLinecap="round" /></g>; })}
      {curtain && <rect x={-w / 2 - 70} y={-h / 2 - 48} width={w + 140} height={22} rx={11} fill="#5A3326" />}
    </g>
  );
};
export const Desk: React.FC<{ x: number; y: number; w?: number; color?: string }> = ({ x, y, w = 520, color = '#8A4B2E' }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2} y={-168} width={w} height={30} rx={7} fill={shade(color, 0.18)} stroke={LN} strokeWidth={4} />
    <rect x={-w / 2 + 22} y={-140} width={w - 44} height={140} fill={color} stroke={LN} strokeWidth={4} />
    {[-1, 1].map((s) => <g key={s}><rect x={s * w * 0.26 - 62} y={-118} width={124} height={92} rx={6} fill={shade(color, -0.12)} stroke={shade(color, 0.2)} strokeWidth={5} /><circle cx={s * w * 0.26} cy={-72} r={9} fill="#F2C65A" /></g>)}
    <rect x={-w / 2 + 22} y={-140} width={w - 44} height={22} fill="#2a0c20" opacity={0.3} />
  </g>
);
export const OilLamp: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame(), flick = 0.9 + noise(f / 5, 4) * 0.1;
  return <g transform={`translate(${x},${y}) scale(${s})`}><Glow x={0} y={-110} r={340} color="#FFB347" o={0.6 * flick} /><path d="M-34,0 L34,0 L18,-18 L-18,-18 Z" fill="#C9962F" stroke={LN} strokeWidth={3} /><ellipse cx={0} cy={-38} rx={30} ry={22} fill="#D9A441" stroke={LN} strokeWidth={3} /><path d="M-17,-58 C-32,-100 -18,-128 -10,-146 L10,-146 C18,-128 32,-100 17,-58 Z" fill="#FFF0C0" opacity={0.75} stroke={LN} strokeWidth={3} /><path d="M0,-108 C13,-90 10,-72 0,-70 C-10,-72 -13,-90 0,-108Z" fill="#FF8F2E" transform={`translate(0,${(1 - flick) * -40}) `} /></g>;
};
export const Barometer: React.FC<{ x: number; y: number; r?: number; needle?: number }> = ({ x, y, r = 62, needle = 20 }) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r + 14} fill="#8A4B2E" stroke={LN} strokeWidth={4} /><circle r={r} fill="#FFF4D8" stroke="#D9A441" strokeWidth={8} />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M0,${-r + 10} v10`} stroke={LN} strokeWidth={3} transform={`rotate(${i * 30})`} />)}
    <path d={`M-4,8 L0,${-r + 14} L4,8 Z`} fill="#B5303A" transform={`rotate(${needle})`} /><circle r={7} fill={LN} />
  </g>
);
export const Frame: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode }> = ({ x, y, w, h, children }) => (
  <g transform={`translate(${x},${y})`}><rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} fill="#C9962F" stroke={LN} strokeWidth={4} /><rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#F3E3BE" />{children}</g>
);
export const Chair: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`} fill="#5A2E24" stroke={LN} strokeWidth={3}><rect x={-52} y={-250} width={104} height={120} rx={28} /><rect x={-62} y={-132} width={124} height={24} rx={8} /><rect x={-54} y={-110} width={14} height={110} /><rect x={40} y={-110} width={14} height={110} /></g>;

// ---- the seawall: a curved concrete face with courses. top = height above ground, from xa to xb
export const Seawall: React.FC<{ x: number; y: number; w: number; h: number; face?: 1 | -1; color?: string; blocks?: number }> = ({ x, y, w, h, face = -1, color = '#CDB7A4', blocks = 1 }) => {
  const courses = 7, ch = h / courses;
  const shown = blocks * courses;
  return (
    <g transform={`translate(${x},${y}) scale(${-face},1)`}>
      {Array.from({ length: courses }, (_, i) => {
        const k = clamp(shown - i);
        if (k <= 0) return null;
        const u0 = i / courses, u1 = (i + 1) / courses;
        const front = (u: number) => -150 * Math.pow(1 - u, 2.2);
        return <g key={i} transform={`translate(0,${-(1 - k) * 50})`} opacity={clamp(k * 2)}>
          <path d={`M${front(u0)},${-i * ch} L${front(u1)},${-(i + 1) * ch} L${w},${-(i + 1) * ch} L${w},${-i * ch} Z`} fill={mix(color, '#7B5C7E', 0.28 - u0 * 0.28)} stroke={LN} strokeWidth={3} strokeLinejoin="round" />
          {Array.from({ length: Math.floor(w / 150) }, (_, j) => <path key={j} d={`M${40 + j * 150 + (i % 2) * 70},${-i * ch} v${-ch}`} stroke={LN} strokeWidth={2.5} opacity={0.45} />)}
        </g>;
      })}
      {blocks >= 1 && <><rect x={-14} y={-h - 26} width={w + 14} height={28} rx={8} fill={shade(color, 0.2)} stroke={LN} strokeWidth={4} /><path d={`M-150,0 C-80,${-h * 0.25} -20,${-h * 0.55} 0,${-h}`} stroke="#FFE6C0" strokeWidth={7} fill="none" opacity={0.7} /></>}
    </g>
  );
};
// a screw jack lifting a house
export const Jack: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-30} y={-22} width={60} height={22} fill="#5B4A6A" stroke={LN} strokeWidth={3} />
    <rect x={-11} y={-h} width={22} height={h - 20} fill="#C3CDE0" stroke={LN} strokeWidth={3} />
    {Array.from({ length: Math.floor((h - 20) / 15) }, (_, i) => <path key={i} d={`M-11,${-30 - i * 15} l22,-8`} stroke={LN} strokeWidth={2.5} />)}
    <rect x={-38} y={-h - 14} width={76} height={16} fill="#9C6B45" stroke={LN} strokeWidth={3} />
  </g>
);

// ---- the map: Gulf coast of Texas and a long sandbar island, drawn from scratch (a sketch, not survey data)
export const CoastMap: React.FC<{ glow?: number }> = ({ glow = 0 }) => {
  const f = useCurrentFrame();
  const coast = 'M-1400,-1500 L1400,-1500 L1400,-760 C1050,-720 900,-640 700,-640 C520,-640 470,-500 330,-480 C230,-465 260,-380 140,-340 C40,-305 -20,-390 -90,-340 C-150,-295 -60,-250 -170,-200 C-330,-130 -420,-40 -520,60 C-640,170 -720,330 -900,420 C-1050,500 -1200,620 -1400,700 Z';
  const island = 'M-430,150 C-300,40 -150,-70 60,-170 C190,-232 300,-262 345,-250 C380,-236 340,-195 280,-180 C240,-170 235,-130 170,-115 C40,-82 -100,10 -230,92 C-310,142 -380,190 -420,196 C-446,194 -448,168 -430,150 Z';
  return (
    <g>
      <rect x={-1500} y={-1600} width={3000} height={3000} fill="#1E8FA8" />
      {[260, 190, 128, 76, 34].map((w, i) => <path key={w} d={coast} fill="none" stroke={['#2A9DB2', '#38ADBB', '#52C0C2', '#7DD4C6', '#B5E9CF'][i]} strokeWidth={w} strokeLinejoin="round" />)}
      {Array.from({ length: 70 }, (_, i) => { const x = (rnd(i) - 0.35) * 1700, y = -60 + rnd(i + 31) * 1000; return <path key={i} d={`M${x + Math.sin(f / 14 + i) * 12},${y} q18,-12 36,0 t36,0`} stroke="#CFF6EE" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55} />; })}
      <path d={coast} fill="#E9C98A" stroke="#FFF3D0" strokeWidth={10} />
      {Array.from({ length: 90 }, (_, i) => <ellipse key={i} cx={(rnd(i + 3) - 0.5) * 2200} cy={-1300 + rnd(i + 8) * 720} rx={26 + rnd(i) * 50} ry={14 + rnd(i + 1) * 20} fill={i % 3 ? '#8DB368' : '#C99B5E'} opacity={0.7} />)}
      {glow > 0 && <Glow x={-40} y={0} r={620} color="#FFF2B0" o={glow * 0.7} />}
      <path d={island} fill="#7B3B5A" opacity={0.35} transform="translate(14,22)" />
      <path d={island} fill="#FFD27A" stroke="#7A2E3E" strokeWidth={7} strokeLinejoin="round" />
      <path d="M-380,160 C-240,70 -80,-60 130,-160" stroke="#7FB05A" strokeWidth={22} fill="none" strokeLinecap="round" />
      {[[40, -120], [80, -140], [60, -95], [110, -128], [10, -88], [140, -160], [-20, -64]].map(([x, y], i) => <path key={i} d={`M${x - 13},${y} v-14 l13,-12 l13,12 v14z`} fill={['#E4572E', '#2C8C99', '#C2506B'][i % 3]} stroke="#5A1E2A" strokeWidth={2.5} />)}
    </g>
  );
};
export const bob = (f: number, seed: number, amp = 10, per = 14) => Math.sin(f / per + seed) * amp;
export const drift = (f: number, speed: number, span: number, seed: number) => (frac((f / 30) * speed / span + rnd(seed)) - 0.5) * span;

// ---- foreground props: put them in <L p={1.2}> at the lower corners so no frame ends in bare floor
export const Barrel: React.FC<{ x: number; y: number; s?: number; tint?: string; k?: number }> = ({ x, y, s = 1, tint, k = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={80} ry={14} fill="#1b0730" opacity={0.3} />
    <path d="M-56,-170 C-82,-120 -82,-52 -56,0 H56 C82,-52 82,-120 56,-170 Z" fill={tintC('#B5714A', tint, k)} stroke={LN} strokeWidth={5} />
    <path d="M14,-170 H56 C82,-120 82,-52 56,0 H14 C38,-60 38,-110 14,-170Z" fill={tintC('#8A4B35', tint, k)} />
    {[-148, -30].map((yy) => <path key={yy} d={`M-68,${yy} Q0,${yy + 14} 68,${yy}`} stroke={tintC('#4B3A5A', tint, k)} strokeWidth={14} fill="none" />)}
    <ellipse cx={0} cy={-170} rx={56} ry={13} fill={tintC('#D99A66', tint, k)} stroke={LN} strokeWidth={5} />
  </g>
);
export const Crate: React.FC<{ x: number; y: number; s?: number; tint?: string; k?: number }> = ({ x, y, s = 1, tint, k = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={92} ry={14} fill="#1b0730" opacity={0.3} />
    <rect x={-80} y={-130} width={160} height={130} rx={6} fill={tintC('#D29A5C', tint, k)} stroke={LN} strokeWidth={5} />
    <path d="M-80,-108 H80 M-80,-24 H80 M-66,-108 L66,-24" stroke={tintC('#8A5636', tint, k)} strokeWidth={13} />
    <path d="M-72,-124 H72" stroke="#FFE0A0" strokeWidth={6} opacity={0.8} />
  </g>
);
export const Pot: React.FC<{ x: number; y: number; s?: number; seed?: number }> = ({ x, y, s = 1, seed = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {Array.from({ length: 11 }, (_, i) => { const a = -150 + i * 12 + Math.sin(f / 16 + i + seed) * 3; return <g key={i} transform={`translate(0,-84) rotate(${a + 90})`}><path d={`M0,0 C-22,-50 -12,-100 ${(i % 3) * 6},-${112 + (i % 4) * 16} C16,-92 22,-46 0,0Z`} fill={i % 2 ? '#2E8B62' : '#1F6B55'} />{i % 3 === 0 && <circle cx={4} cy={-112 - (i % 4) * 16} r={16} fill={['#FF7A8A', '#FFD34E', '#FFF2D0'][(i / 3) % 3]} />}</g>; })}
      <path d="M-62,-88 H62 L46,0 H-46 Z" fill="#C8603F" stroke={LN} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-70} y={-100} width={140} height={22} rx={7} fill="#E07A52" stroke={LN} strokeWidth={5} />
    </g>
  );
};
