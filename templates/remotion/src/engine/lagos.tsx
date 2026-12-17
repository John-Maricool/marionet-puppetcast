// A Lagos street: skyline in the haze, flats with balconies and water tanks, shops, compound walls, poles and cables,
// roadside stalls, painted kerb, gutter and asphalt. One <LagosStreet> takes a mood; parts off camera are not drawn.
import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { frac, mix, noise, rnd } from './core';
import { Glow, Grad, L, useStage } from './stage';
import theme from '../theme.json';
import { TITLE_FONT, TEXT_FONT } from './brand';

export type Mood = { tint: string; k: number; lit: number; haze: string; road: string; wet?: boolean; light: string };
export const MOOD: Record<'morning' | 'rain' | 'dawn' | 'day', Mood> = {
  morning: { tint: '#FFC078', k: 0.14, lit: 0.12, haze: '#FFD9A0', road: '#57525C', light: '#FFE7B0' },
  day: { tint: '#BFE4F2', k: 0.1, lit: 0, haze: '#D8F0F4', road: '#5C5A64', light: '#FFF6DA' },
  dawn: { tint: '#E58E86', k: 0.26, lit: 0.35, haze: '#FFC3A0', road: '#564A5C', light: '#FFD3A0' },
  rain: { tint: '#12304E', k: 0.56, lit: 1, haze: '#2C6478', road: '#232C3C', wet: true, light: '#8FD8E8' },
};
const INK = '#23131f', SH = '#1c0a2a', F = TEXT_FONT, FD = TITLE_FONT;
type C = { c: (h: string) => string; m: Mood; seed: number };
const Shade: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 0.28 }) => <rect x={x} y={y} width={w} height={h} fill={SH} opacity={o} />;

const Win: React.FC<{ x: number; y: number; w: number; h: number; on: boolean; bars?: boolean; ac?: boolean } & C> = ({ x, y, w, h, on, bars, ac, c, seed }) => (
  <g>
    {on && <Glow x={x + w / 2} y={y + h / 2} r={w * 1.5} color="#FFB950" o={0.5} />}
    <rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} fill={c('#F0E6D4')} stroke={INK} strokeWidth={1.6} />
    <rect x={x} y={y} width={w} height={h} fill={on ? '#FFD88A' : c('#39536A')} />
    {!on && <path d={`M${x + w * 0.1},${y + h} L${x + w * 0.55},${y} h${w * 0.2} L${x + w * 0.3},${y + h} Z`} fill="#ffffff" opacity={0.16} />}
    <path d={`M${x},${y} h${w * 0.24} q-4,${h * 0.5} ${-w * 0.1},${h} h${-w * 0.14} Z`} fill={on ? '#D98A3A' : c(['#B8604A', '#7FA08A', '#C9A05A'][seed % 3])} opacity={0.85} />
    <path d={`M${x + w / 2},${y} v${h}`} stroke={c('#F0E6D4')} strokeWidth={4} />
    {bars && <path d={Array.from({ length: 5 }, (_, i) => `M${x + (w * (i + 1)) / 6},${y} v${h}`).join(' ') + ` M${x},${y + h * 0.5} h${w}`} stroke={c('#4a3d46')} strokeWidth={2.2} />}
    <rect x={x - 9} y={y + h + 4} width={w + 18} height={7} fill={c('#E3D6C0')} stroke={INK} strokeWidth={1.4} />
    {ac && <g transform={`translate(${x + w + 14},${y + h - 20})`}><rect width={54} height={36} rx={3} fill={c('#E9E6DF')} stroke={INK} strokeWidth={1.8} /><circle cx={20} cy={18} r={12} fill={c('#8f939a')} stroke={INK} strokeWidth={1.2} /><path d="M38,8 h11 M38,14 h11 M38,20 h11" stroke={c('#8f939a')} strokeWidth={2} /><path d="M10,36 q2,40 -4,74" stroke={c('#5a525a')} strokeWidth={2} fill="none" /></g>}
  </g>
);
const Tank: React.FC<{ x: number; y: number; c: C['c'] }> = ({ x, y, c }) => <g transform={`translate(${x},${y})`}><path d="M-34,0 V-46 M34,0 V-46 M-34,-4 L34,-44 M34,-4 L-34,-44" stroke={c('#5a4a52')} strokeWidth={5} /><rect x={-42} y={-50} width={84} height={7} fill={c('#5a4a52')} /><path d="M-36,-50 V-108 Q0,-126 36,-108 V-50 Z" fill={c('#23262f')} stroke={INK} strokeWidth={2} /><path d="M-36,-92 H36 M-36,-76 H36 M-36,-62 H36" stroke={c('#4a4f5c')} strokeWidth={2.4} /><path d="M-26,-106 V-54" stroke={c('#7d8494')} strokeWidth={5} opacity={0.6} /></g>;

// three floors of flats with balconies
const Flats: React.FC<C & { w?: number; floors?: number }> = ({ c, m, seed, w = 470, floors = 3 }) => {
  const fh = 300, H = fh * floors, wall = c(['#E7C79B', '#D9B7A4', '#BFD0C4', '#E9D9B4'][seed % 4]), band = c(['#A8573C', '#5E7F8C', '#7E5A86', '#4E8068'][seed % 4]);
  return (
    <g>
      <rect x={0} y={-H} width={w} height={H} fill={wall} stroke={INK} strokeWidth={3} /><Shade x={w - 74} y={-H} w={74} h={H} o={0.2} />
      <path d={Array.from({ length: 7 }, (_, i) => `M${30 + rnd(seed + i) * (w - 60)},${-H + 12 + rnd(i) * H * 0.6} q${6 - i},40 ${-4 + i},${60 + rnd(seed * i) * 70}`).join(' ')} stroke={mix(wall, SH, 0.5)} strokeWidth={5} fill="none" opacity={0.14} />
      <rect x={-12} y={-H - 22} width={w + 24} height={26} fill={band} stroke={INK} strokeWidth={2.4} /><Tank x={w * 0.74} y={-H - 20} c={c} />
      <g transform={`translate(${w * 0.24},${-H - 22})`}><path d="M0,0 V-34" stroke={c('#4a424c')} strokeWidth={4} /><ellipse cx={-5} cy={-44} rx={25} ry={19} fill={c('#D8D6D2')} stroke={INK} strokeWidth={2} transform="rotate(-28 -5 -44)" /><path d="M-5,-44 l20,-15" stroke={c('#4a424c')} strokeWidth={2.4} /></g>
      {Array.from({ length: floors }, (_, i) => { const y = -H + i * fh; return (
        <g key={i}>
          <Win x={w - 138} y={y + 74} w={84} h={108} on={rnd(seed + i * 3) < m.lit * 0.7} bars={i === floors - 1} ac={rnd(seed + i * 7) > 0.35} c={c} m={m} seed={seed + i} />
          {i < floors - 1 ? <g>
            <rect x={34} y={y + 48} width={244} height={190} fill={mix(wall, SH, 0.46)} />{rnd(seed * 2 + i) < m.lit * 0.6 && <rect x={58} y={y + 70} width={66} height={168} fill="#FFCF80" />}
            <rect x={58} y={y + 70} width={66} height={168} fill={rnd(seed * 2 + i) < m.lit * 0.6 ? 'none' : c('#5A3A2E')} stroke={INK} strokeWidth={2} /><rect x={150} y={y + 84} width={96} height={84} fill={rnd(seed * 5 + i) < m.lit * 0.6 ? '#FFD88A' : c('#39536A')} stroke={INK} strokeWidth={2} />
            <path d={`M40,${y + 112} q116,16 232,0`} stroke={c('#d8d0c4')} strokeWidth={2} fill="none" />
            {[0, 1, 2, 3].map((j) => rnd(seed + i * 9 + j) > 0.3 && <path key={j} d={`M${84 + j * 44},${y + 118} h30 v${32 + (j % 2) * 16} h-30 Z`} fill={c(['#D8574A', '#F0EDE4', '#3E78A8', '#E9B440'][(j + seed) % 4])} stroke={INK} strokeWidth={1.4} />)}
            <rect x={20} y={y + 232} width={272} height={14} fill={band} stroke={INK} strokeWidth={2} /><rect x={22} y={y + 170} width={268} height={8} fill={c('#EFE4D0')} stroke={INK} strokeWidth={1.6} />
            {Array.from({ length: 13 }, (_, j) => <rect key={j} x={30 + j * 20} y={y + 178} width={6} height={54} fill={c('#EFE4D0')} stroke={INK} strokeWidth={0.8} />)}
          </g> : <g><rect x={54} y={y + 84} width={104} height={216} fill={c('#6B3E2E')} stroke={INK} strokeWidth={2.6} /><path d={`M66,${y + 98} h34 v80 h-34 Z M110,${y + 98} h34 v80 h-34 Z M66,${y + 192} h34 v90 h-34 Z M110,${y + 192} h34 v90 h-34 Z`} fill="none" stroke={c('#4a2a20')} strokeWidth={3} /><circle cx={104} cy={y + 196} r={4} fill={c('#E7B04B')} /><rect x={176} y={y + 100} width={92} height={84} fill={rnd(seed) < m.lit ? '#FFD88A' : c('#39536A')} stroke={c('#EFE4D0')} strokeWidth={6} /><path d={`M176,${y + 128} h92 M176,${y + 156} h92 M206,${y + 100} v84 M238,${y + 100} v84`} stroke={c('#4a3d46')} strokeWidth={2.4} /></g>}
          <rect x={0} y={y + fh - 16} width={w} height={14} fill={band} opacity={0.75} />
        </g>); })}
    </g>
  );
};
const T = theme as any;   // signs, stalls and wall text come from the brand
const SHOPS: string[][] = T.signs || [['CORNER SHOP', 'GROCERIES', '#B3262E', '#FFE9B0'], ['CITY CUTS', 'BARBER', '#1F4E79', '#FFFFFF'], ['GREEN CROSS', 'PHARMACY', '#1F7A4E', '#FFFFFF'], ['SUNNY CAFE', 'FOOD & DRINKS', '#D9822B', '#3A1420']];
const STALLS: string[] = T.stalls || ['FRUITS', 'FLOWERS', 'COLD DRINKS'];
const Shops: React.FC<C & { w?: number }> = ({ c, m, seed, w = 620 }) => (
  <g>
    <rect x={0} y={-390} width={w} height={390} fill={c('#D9C2A0')} stroke={INK} strokeWidth={3} /><path d={`M-18,-386 L10,-440 H${w - 10} L${w + 18},-386 Z`} fill={c('#8A4A38')} stroke={INK} strokeWidth={3} strokeLinejoin="round" /><path d={Array.from({ length: 24 }, (_, i) => `M${8 + i * (w / 24)},-438 L${-8 + i * ((w + 20) / 24)},-388`).join(' ')} stroke={c('#5e2c24')} strokeWidth={2} opacity={0.6} />
    {[0, 1].map((i) => { const sh = SHOPS[(seed + i) % SHOPS.length], x = 16 + i * (w / 2 - 6), sw = w / 2 - 28, on = m.lit > 0.5 || m.k < 0.2, aw = c(sh[2]); return (
      <g key={i} transform={`translate(${x},0)`}>
        <rect x={0} y={-372} width={sw} height={78} fill={aw} stroke={INK} strokeWidth={2.6} /><rect x={5} y={-367} width={sw - 10} height={68} fill="none" stroke={c(sh[3])} strokeWidth={2} opacity={0.6} />
        <text x={sw / 2} y={-331} textAnchor="middle" fontFamily={FD} fontSize={Math.min(30, (sw * 1.45) / sh[0].length)} fill={c(sh[3])}>{sh[0]}</text><text x={sw / 2} y={-307} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={19} letterSpacing={3} fill={c(sh[3])}>{sh[1]}</text>
        {i === 0 || m.lit > 0.5 ? <><rect x={14} y={-246} width={sw - 28} height={246} fill={on ? c(mix('#F2C889', '#5a3a2a', m.lit > 0.5 ? 0 : 0.45)) : c('#3a2a30')} stroke={INK} strokeWidth={2.4} />
          {[0, 1, 2].map((r) => <g key={r}><rect x={18} y={-196 + r * 48} width={sw - 36} height={5} fill={c('#6E4632')} />{Array.from({ length: 11 }, (_, j) => { const h = 16 + rnd(seed + r * 11 + j) * 20; return <rect key={j} x={22 + j * ((sw - 44) / 11)} y={-196 + r * 48 - h} width={(sw - 44) / 11 - 4} height={h} rx={2} fill={c(['#D8574A', '#3E78A8', '#E9B440', '#4E9C6A', '#F0EDE4', '#A85AA0'][Math.floor(rnd(seed * 3 + r * 7 + j) * 6)])} stroke={INK} strokeWidth={0.8} />; })}</g>)}
          <rect x={8} y={-54} width={sw - 16} height={54} fill={c('#A8714A')} stroke={INK} strokeWidth={2.4} /><path d={`M16,-40 H${sw - 16}`} stroke={c('#7a4c30')} strokeWidth={3} /></>
          : <><rect x={14} y={-246} width={sw - 28} height={246} fill={c('#8E959E')} stroke={INK} strokeWidth={2.4} /><path d={Array.from({ length: 15 }, (_, j) => `M16,${-232 + j * 16} H${sw - 16}`).join(' ')} stroke={c('#5d646e')} strokeWidth={3} /><rect x={sw / 2 - 16} y={-18} width={32} height={8} fill={c('#3c414a')} /></>}
        <path d={`M-4,-286 H${sw + 4} L${sw + 26},-232 H-26 Z`} fill={aw} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />{Array.from({ length: 5 }, (_, j) => <path key={j} d={`M${(j * 2 * (sw + 8)) / 10 - 4},-286 h${(sw + 8) / 10} l${4 - j * 0.6},54 h${-(sw + 52) / 10} Z`} fill={c('#F7EFE0')} opacity={0.9} />)}
        <Shade x={14} y={-232} w={sw - 28} h={24} o={0.35} />
      </g>); })}
  </g>
);
// compound wall with a gate, a tree and a duplex behind it
const Compound: React.FC<C & { w?: number }> = ({ c, m, seed, w = 640 }) => (
  <g>
    <g transform="translate(250,-120)"><rect x={0} y={-420} width={330} height={430} fill={c(['#F0EBE2', '#E6C9A8', '#D8E0D2', '#EBD9DC'][Math.floor(seed / 2) % 4])} stroke={INK} strokeWidth={3} /><Shade x={250} y={-420} w={80} h={430} o={0.16} /><path d="M-22,-416 L165,-520 L352,-416 Z" fill={c('#5A6E86')} stroke={INK} strokeWidth={3} strokeLinejoin="round" /><path d="M165,-520 L352,-416 H240 Z" fill={SH} opacity={0.2} />
      <Win x={36} y={-360} w={92} h={104} on={rnd(seed) < m.lit} c={c} m={m} seed={seed} /><Win x={196} y={-360} w={92} h={104} on={rnd(seed + 4) < m.lit} c={c} m={m} seed={seed + 1} /></g>
    <Tree x={120} y={-10} s={1.05} seed={seed} c={c} />
    <rect x={0} y={-196} width={w} height={196} fill={c('#DCCBB0')} stroke={INK} strokeWidth={3} /><rect x={-4} y={-206} width={w + 8} height={16} fill={c('#A89678')} stroke={INK} strokeWidth={2.4} />
    <path d={Array.from({ length: 5 }, (_, r) => `M0,${-160 + r * 34} H${w}`).join(' ')} stroke={mix(c('#DCCBB0'), SH, 0.3)} strokeWidth={1.6} opacity={0.4} /><path d={`M0,-26 q${w / 4},-22 ${w / 2},-6 t${w / 2},-4 V0 H0 Z`} fill={c('#A0603C')} opacity={0.22} />
    <text x={130} y={-98} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={24} fill={c('#A8323E')} opacity={0.85} transform="rotate(-2 130 -98)">{T.wall ?? ''}</text>
    <g transform={`translate(${w - 330},0)`}><rect x={-14} y={-226} width={18} height={226} fill={c('#A89678')} stroke={INK} strokeWidth={2.4} /><rect x={236} y={-226} width={18} height={226} fill={c('#A89678')} stroke={INK} strokeWidth={2.4} /><rect x={4} y={-212} width={232} height={206} fill={c(['#2F5A52', '#6B2F38', '#2E4468', '#4A4038'][Math.floor(seed / 2) % 4])} stroke={INK} strokeWidth={3} /><path d="M120,-212 V-6 M4,-110 H236" stroke={INK} strokeWidth={3} />{[0, 1].map((i) => <path key={i} d={`M${30 + i * 116},-190 h64 v60 h-64 Z M${30 + i * 116},-90 h64 v66 h-64 Z`} fill="none" stroke="#ffffff" strokeOpacity={0.3} strokeWidth={4} />)}<circle cx={108} cy={-106} r={5} fill={c('#E7B04B')} /></g>
  </g>
);
// an almond tree: flat layers of leaves
export const Tree: React.FC<{ x: number; y: number; s?: number; seed?: number; c?: (h: string) => string }> = ({ x, y, s = 1, seed = 1, c = (h) => h }) => {
  const f = useCurrentFrame(), sw = Math.sin(f / 34 + seed) * 5;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-18,0 C-10,-120 -16,-220 -8,-420 L10,-420 C8,-220 20,-120 24,0 Z" fill={c('#6B4A38')} stroke={INK} strokeWidth={2.6} /><path d="M0,-250 C-40,-290 -90,-300 -120,-320 M4,-300 C50,-330 90,-340 130,-356" stroke={c('#5a3c2e')} strokeWidth={10} fill="none" strokeLinecap="round" />
      {[[-250, 190, '#2C6B4A'], [-340, 215, '#357D52'], [-430, 170, '#48935A'], [-505, 105, '#62AA62']].map(([ty, w, col], i) => (
        <g key={i} transform={`translate(${sw * (i + 1) * 0.4},0)`}>
          <path d={Array.from({ length: 15 }, (_, j) => { const u = j / 14, a = Math.PI * (1 + u), r = 1 + (j % 2) * 0.1; return `${j ? 'Q' + (Math.cos(a - 0.11) * (w as number) * 1.12).toFixed(0) + ',' + ((ty as number) + Math.sin(a - 0.11) * 78).toFixed(0) + ' ' : 'M'}${(Math.cos(a) * (w as number) * r).toFixed(0)},${((ty as number) + Math.sin(a) * 64 * r).toFixed(0)}`; }).join(' ') + ` Q${(w as number) * 0.5},${(ty as number) + 40} 0,${(ty as number) + 26} Q${-(w as number) * 0.5},${(ty as number) + 40} ${-(w as number)},${ty} Z`} fill={c(col as string)} stroke={c('#1d3b2c')} strokeWidth={2.6} strokeLinejoin="round" />
          {Array.from({ length: 9 }, (_, j) => <path key={j} d={`M${(rnd(seed + i * 9 + j) - 0.5) * (w as number) * 1.5},${(ty as number) - 6 - rnd(j + i * 5) * 34} q10,-10 22,-2 q-10,9 -22,2`} fill={c(j % 2 ? '#8CC474' : '#1F5A3E')} opacity={0.6} />)}
        </g>))}
    </g>
  );
};
const Stall: React.FC<{ x: number; y: number; c: C['c']; seed: number }> = ({ x, y, c, seed }) => {
  const cols = [['#D8403A', '#FFFFFF'], ['#2F7FB8', '#FFE08A'], ['#2E8B57', '#FFFFFF']][seed % 3];
  return <g transform={`translate(${x},${y})`}>
    <rect x={-5} y={-330} width={10} height={330} fill={c('#6d6672')} stroke={INK} strokeWidth={1.8} />
    {Array.from({ length: 6 }, (_, i) => { const a = -170 + i * 56.700; return <path key={i} d={`M0,-400 L${a},-300 q28.300,14 56.700,0 Z`} fill={c(cols[i % 2])} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />; })}
    <path d="M-130,-108 H130 L118,0 H-118 Z" fill={c('#B5854E')} stroke={INK} strokeWidth={2.6} /><rect x={-142} y={-122} width={284} height={16} fill={c('#8a5f38')} stroke={INK} strokeWidth={2.4} />
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-120 + i * 21} cy={-133 - (i % 2) * 5} r={13} fill={c(['#E86A2C', '#F2B33A', '#C8303A', '#6BA847'][Math.floor(i / 3)])} stroke={INK} strokeWidth={1.4} />)}{[0, 1, 2].map((i) => <circle key={i} cx={-100 + i * 21} cy={-156} r={12} fill={c('#E86A2C')} stroke={INK} strokeWidth={1.4} />)}
    <text x={0} y={-44} textAnchor="middle" fontFamily={FD} fontSize={32} fill={c('#FFF4DC')} stroke={INK} strokeWidth={5} style={{ paintOrder: 'stroke' }}>{STALLS[seed % STALLS.length]}</text>
  </g>;
};
const Pole: React.FC<{ x: number; y: number; m: Mood; c: C['c']; gap: number }> = ({ x, y, m, c, gap }) => (
  <g transform={`translate(${x},${y})`}>
    <path d={[0, 14, 30, 62, 74].map((d, i) => `M${i % 2 ? 46 : -46},${-900 + d} Q${gap / 2},${-780 + d * 1.4 + (i % 3) * 22} ${gap + (i % 2 ? 46 : -46)},${-900 + d}`).join(' ')} stroke={c('#2a222e')} strokeWidth={3.6} fill="none" opacity={0.8} />
    <path d="M-9,0 L-6,-940 H6 L9,0 Z" fill={c('#8E8892')} stroke={INK} strokeWidth={2.4} /><path d="M-60,-900 H60 M-46,-860 H46" stroke={c('#5c5560')} strokeWidth={10} strokeLinecap="round" />
    {[-46, 0, 46].map((i) => <rect key={i} x={i - 5} y={-920} width={10} height={17} rx={3} fill={c('#D8CFC2')} stroke={INK} strokeWidth={1.4} />)}
    <path d="M4,-730 C40,-770 90,-776 130,-768" stroke={c('#5c5560')} strokeWidth={8} fill="none" /><path d="M118,-778 h56 l8,16 h-68 Z" fill={c('#4a444e')} stroke={INK} strokeWidth={2} />
    {m.lit > 0.5 && <><path d="M122,-760 L-40,0 H330 L176,-760 Z" fill="#FFD98A" opacity={0.1} /><Glow x={148} y={-756} r={200} color="#FFD07A" o={0.9} /></>}
  </g>
);

/** the far city, in the haze */
export const Skyline: React.FC<{ m: Mood; y?: number; shift?: number }> = ({ m, y = -60, shift = 0 }) => {
  const c = (h: string) => mix(h, m.haze, 0.55);
  return <g transform={`translate(${shift},${y})`}>
    {Array.from({ length: 24 }, (_, i) => { const w = 100 + rnd(i) * 110, h = 420 + rnd(i + 9) * 620, x = -1900 + i * 170, b = c(['#4E5C7E', '#6A5F86', '#5A7288'][i % 3]), glass = i % 4 === 0; return (
      <g key={i}><rect x={x} y={-h} width={w} height={h} fill={b} /><rect x={x + w * 0.7} y={-h} width={w * 0.3} height={h} fill={mix(b, '#1c1640', 0.16)} />
        {i % 5 === 1 && <path d={`M${x + w / 2},${-h} v-90`} stroke={b} strokeWidth={6} />}{i % 4 === 2 && <rect x={x + w * 0.2} y={-h - 34} width={w * 0.5} height={36} fill={b} />}
        {Array.from({ length: Math.floor(h / 46) - 1 }, (_, j) => <g key={j}>{glass ? <rect x={x + 6} y={-h + 18 + j * 46} width={w - 12} height={26} fill={mix(b, '#ffffff', 0.16)} /> : [0, 1, 2].map((k) => <rect key={k} x={x + 12 + k * ((w - 18) / 3)} y={-h + 18 + j * 46} width={(w - 18) / 3 - 8} height={22} fill={rnd(i * 31 + j * 5 + k) < m.lit * 0.55 ? '#FFD98A' : mix(b, '#1c1640', 0.14)} opacity={0.85} />)}</g>)}
      </g>); })}
    <path d={Array.from({ length: 34 }, (_, i) => `${i ? 'Q' + (-1950 + i * 120 - 60) + ',' + (-150 - rnd(i) * 70) + ' ' : 'M'}${-1950 + i * 120},-70`).join(' ') + ' V60 H-1950 Z'} fill={c('#3E6B58')} />
    <Grad x={-2400} y={-420} w={4800} h={480} stops={[[0, m.haze, 0], [1, m.haze, 0.75]]} />
  </g>;
};

/** the near edge of the road: a painted kerb and planted median. Put it AFTER the actors, it fills the foot of a vertical frame. */
export const Median: React.FC<{ m: Mood; y?: number }> = ({ m, y = 520 }) => {
  const st = useStage(), f = useCurrentFrame(), c = (h: string) => mix(h, m.tint, m.k), h = st.W / 2 / st.z, n0 = Math.floor((st.cx - h) / 120) - 1, n1 = Math.ceil((st.cx + h) / 120) + 1;
  return <L>
    <rect x={st.cx - 2600} y={y - 16} width={5200} height={18} fill="#08040e" opacity={0.25} />
    {Array.from({ length: n1 - n0 }, (_, j) => { const i = n0 + j; return <g key={i}><rect x={i * 120} y={y} width={120} height={46} fill={c(((i % 2) + 2) % 2 ? '#EFE6D4' : '#2E2A34')} /></g>; })}
    <rect x={st.cx - 2600} y={y - 2} width={5200} height={7} fill={m.light} opacity={0.6} /><rect x={st.cx - 2600} y={y + 44} width={5200} height={1200} fill={c('#3F7A48')} /><Grad x={st.cx - 2600} y={y + 44} w={5200} h={500} stops={[[0, SH, 0], [1, SH, 0.5]]} />
    {Array.from({ length: (n1 - n0) * 4 }, (_, j) => { const i = n0 * 4 + j, x = i * 30, gy = y + 60 + rnd(i) * 190, a = Math.sin(f / 18 + i) * 4; return <path key={i} d={`M${x},${gy} q${-8 + a},-22 ${-14 + a},-34 M${x},${gy} q${2 + a},-26 ${3 + a},-44 M${x},${gy} q${10 + a},-20 ${18 + a},-32`} stroke={c(i % 3 ? '#5E9E56' : '#2C5E3A')} strokeWidth={5} fill="none" strokeLinecap="round" />; })}
    {Array.from({ length: n1 - n0 }, (_, j) => { const i = n0 + j; if (((i % 4) + 4) % 4) return null; const x = i * 120 + 40; return <g key={i} transform={`translate(${x},${y + 150})`}>{Array.from({ length: 13 }, (_, q) => { const a = -165 + q * 12.500 + Math.sin(f / 20 + q + i) * 2.500; return <path key={q} transform={`rotate(${a + 90})`} d={`M0,0 C-20,-50 -15,-${100 + (q % 3) * 22} 0,-${128 + (q % 4) * 16} C15,-${100 + (q % 3) * 22} 20,-50 0,0 Z`} fill={c(q % 2 ? '#3C8A52' : '#2A6A44')} stroke={c('#1d3b2c')} strokeWidth={2} />; })}{[-44, -8, 30].map((q, w) => <circle key={q} cx={q} cy={-104 - w * 12} r={15} fill={c(['#E8486A', '#F2B33A', '#E8486A'][w])} stroke={INK} strokeWidth={2} />)}</g>; })}
  </L>;
};

/** the whole street. Place the actors after it, at ground y = 0 to 60 (near pavement) or on the road. */
export const LagosStreet: React.FC<{ m: Mood; seed?: number; stalls?: boolean; roadY?: number; traffic?: React.ReactNode }> = ({ m, seed = 1, stalls = true, roadY = 96, traffic }) => {
  const st = useStage(), f = useCurrentFrame(), id = 'ls' + useId().replace(/:/g, ''), c = (h: string) => mix(h, m.tint, m.k);
  const P = 0.8, half = (st.W / 2) / (Math.pow(st.z, P) * Math.pow(st.R, 1 - P)), mid = st.cx * P, i0 = Math.floor((mid - half) / 700) - 1, i1 = Math.ceil((mid + half) / 700) + 1;
  const nearHalf = st.W / 2 / st.z, n0 = Math.floor((st.cx - nearHalf) / 160) - 1, n1 = Math.ceil((st.cx + nearHalf) / 160) + 1, pave = c('#B9A68F'), slab = c('#8F8378');
  return (
    <>
      <L p={0.35}><Skyline m={m} y={-110} shift={st.cx * 0.12} /></L>
      <L p={P}>
        <rect x={mid - 2400} y={-92} width={4800} height={400} fill={c('#A88C70')} />
        {Array.from({ length: i1 - i0 }, (_, j) => { const i = i0 + j, sd = ((i + seed) % 40 + 40) % 40, k = sd % 4; return (
          <g key={i} transform={`translate(${i * 700},-90)`}>{k === 0 ? <Shops c={c} m={m} seed={sd} /> : k === 1 ? <Compound c={c} m={m} seed={sd} /> : k === 2 ? <g transform="translate(60,0)"><Flats c={c} m={m} seed={sd} floors={sd % 8 === 2 ? 3 : 2} /></g> : <Compound c={c} m={m} seed={sd + 2} />}</g>); })}
        {Array.from({ length: i1 - i0 }, (_, j) => { const i = i0 + j; return i % 2 === 0 ? <Pole key={i} x={i * 700 + 660} y={-70} m={m} c={c} gap={1400} /> : stalls ? <Stall key={i} x={i * 700 + 560} y={-58} c={c} seed={((i + seed) % 9 + 9) % 9} /> : null; })}
        <Grad x={mid - 2400} y={-520} w={4800} h={470} stops={[[0, m.haze, 0], [1, m.haze, m.wet ? 0.22 : 0.2]]} />
      </L>
      <L>
        {/* pavement, gutter, kerb, road */}
        <rect x={st.cx - 2600} y={-40} width={5200} height={roadY + 44} fill={pave} /><Grad x={st.cx - 2600} y={-40} w={5200} h={60} stops={[[0, SH, 0.28], [1, SH, 0]]} />
        {Array.from({ length: n1 - n0 }, (_, j) => { const i = n0 + j, x = i * 160; return <g key={i}><path d={`M${x},-40 L${x - 26},${roadY - 24} M${x},${12} h160`} stroke={mix(pave, SH, 0.34)} strokeWidth={2.6} opacity={0.55} /><ellipse cx={x + rnd(i) * 140} cy={-14 + rnd(i + 5) * 76} rx={18 + rnd(i + 2) * 20} ry={4} fill={SH} opacity={0.08} />
          <rect x={x} y={roadY - 26} width={80} height={30} fill={c('#EFE6D4')} /><rect x={x + 80} y={roadY - 26} width={80} height={30} fill={c('#2E2A34')} /></g>; })}
        <rect x={st.cx - 2600} y={roadY - 27} width={5200} height={4} fill={m.light} opacity={0.55} /><rect x={st.cx - 2600} y={roadY + 4} width={5200} height={14} fill={slab} /><rect x={st.cx - 2600} y={roadY + 16} width={5200} height={1500} fill={m.road} />
        <Grad x={st.cx - 2600} y={roadY + 14} w={5200} h={70} stops={[[0, '#08040e', 0.5], [1, '#08040e', 0]]} />
        {Array.from({ length: (n1 - n0) * 7 }, (_, j) => { const i = n0 * 7 + j; return <ellipse key={i} cx={i * 22.860 + rnd(i) * 20} cy={roadY + 30 + rnd(i + 70) * 560} rx={2 + rnd(i + 3) * 5} ry={1.4} fill={rnd(i + 8) > 0.5 ? '#ffffff' : '#000000'} opacity={0.14} />; })}
        {Array.from({ length: n1 - n0 }, (_, j) => { const i = n0 + j; return i % 3 === 0 ? <path key={i} d={`M${i * 160},${roadY + 160} h250 l-10,17 h-250 Z`} fill={c('#F1E7C8')} opacity={0.85} /> : i % 5 === 0 ? <path key={i} d={`M${i * 160},${roadY + 120 + rnd(i) * 300} l40,14 l26,-8 l34,18 l30,-6`} stroke="#0c0812" strokeWidth={3} fill="none" opacity={0.35} /> : null; })}
        {m.wet && Array.from({ length: n1 - n0 }, (_, j) => { const i = n0 + j, k = rnd(i + 3); if (k < 0.45) return null; const px = i * 160, py = roadY + 70 + rnd(i + 11) * 380, rw = 70 + k * 90; return <g key={i}><ellipse cx={px} cy={py} rx={rw} ry={rw * 0.13} fill="#4F8CA4" opacity={0.5} /><ellipse cx={px + 8} cy={py - 2} rx={rw * 0.7} ry={rw * 0.06} fill="#BFEFF6" opacity={0.3} />{[0, 1].map((q) => { const u = frac(f / 22 + rnd(i * 3 + q)); return <ellipse key={q} cx={px + (rnd(i + q * 7) - 0.5) * rw} cy={py} rx={u * 34} ry={u * 5} fill="none" stroke="#DDF8FF" strokeWidth={2} opacity={(1 - u) * 0.7} />; })}</g>; })}
        {m.wet && Array.from({ length: 7 }, (_, j) => { const i = Math.floor(st.cx / 420) - 3 + j; return <rect key={i} x={i * 420 + noise(f / 5, i) * 5} y={roadY + 18} width={70} height={330} rx={35} fill={`url(#${id})`} opacity={0.26} />; })}
        <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFD07A" stopOpacity="0.6" /><stop offset="1" stopColor="#FFD07A" stopOpacity="0" /></linearGradient></defs>
        {traffic}
      </L>
    </>
  );
};

/** the same street under a neutral name */
export { LagosStreet as CityStreet };
