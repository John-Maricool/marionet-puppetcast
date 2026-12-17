// Sky, light, clouds, sea, weather, trees. All world-space unless noted; animate with the frame you pass in.
import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { clamp, frac, mix, noise, rnd } from './core';
import { Glow, Grad, L, useStage } from './stage';

// ---- colour script: one entry per mood of the film
export type SkyKey = 'morning' | 'noon' | 'peach' | 'dusk' | 'storm' | 'night' | 'dawn' | 'gold' | 'clear';
export const SKY: Record<SkyKey, { sky: [number, string][]; far: string; sea: [string, string, string]; cloud: [string, string]; rim: string; haze: string }> = {
  morning: { sky: [[0, '#1F5FA8'], [0.45, '#4FA6D8'], [0.75, '#A8E0E0'], [1, '#FFE3A8']], far: '#6FA6BE', sea: ['#2FB6B2', '#147E96', '#0B4E73'], cloud: ['#FFF7E2', '#F2B9A0'], rim: '#FFE0A0', haze: '#FFD9A0' },
  noon: { sky: [[0, '#1670C4'], [0.6, '#52B5E8'], [1, '#CFF2EC']], far: '#5C9FB8', sea: ['#27B9BE', '#0F83A3', '#0A5279'], cloud: ['#FFFFFF', '#B9D8F0'], rim: '#FFF3C4', haze: '#E8FBFF' },
  peach: { sky: [[0, '#4A3F8C'], [0.4, '#B35C8A'], [0.72, '#F58E6B'], [1, '#FFD27A']], far: '#9A6486', sea: ['#C8707A', '#7A4A7E', '#3F2D63'], cloud: ['#FFD9A0', '#C25E7E'], rim: '#FFC06A', haze: '#FFB070' },
  dusk: { sky: [[0, '#1C1F55'], [0.45, '#4B3A7E'], [0.78, '#A4527A'], [1, '#EE8A5C']], far: '#4F4576', sea: ['#4E5C8E', '#2F356B', '#1A1C45'], cloud: ['#E98A76', '#4E3B74'], rim: '#FF9E6A', haze: '#D96F6A' },
  storm: { sky: [[0, '#0B1030'], [0.45, '#1B2A55'], [0.75, '#1E5468'], [1, '#2F8078']], far: '#1F4256', sea: ['#1F7A82', '#124D66', '#0A2440'], cloud: ['#47618A', '#141B3D'], rim: '#8FE8E0', haze: '#4FB5A8' },
  night: { sky: [[0, '#070A24'], [0.5, '#131C4A'], [1, '#2B4A7A']], far: '#1A2A56', sea: ['#1E4A78', '#112E5A', '#081737'], cloud: ['#34477A', '#10183C'], rim: '#7FC4FF', haze: '#3A6AA8' },
  dawn: { sky: [[0, '#38417A'], [0.4, '#8A6C9E'], [0.68, '#E79A8E'], [0.88, '#FFC995'], [1, '#FFE9BC']], far: '#8E7094', sea: ['#B9868F', '#6C628C', '#363C6A'], cloud: ['#FFD5B0', '#A9708F'], rim: '#FFD09A', haze: '#FFC9A0' },
  gold: { sky: [[0, '#2B5F9E'], [0.45, '#79ADC4'], [0.75, '#FFC470'], [1, '#FFE6A6']], far: '#8D8A9A', sea: ['#2A9AA0', '#15677F', '#0C3E60'], cloud: ['#FFE2A8', '#E58E6A'], rim: '#FFD070', haze: '#FFC46A' },
  clear: { sky: [[0, '#233E86'], [0.35, '#5D6FB4'], [0.62, '#F2907A'], [0.84, '#FFC066'], [1, '#FFEBA8']], far: '#9A6E8C', sea: ['#1FA3AE', '#12668A', '#0B3563'], cloud: ['#FFD28A', '#D7647A'], rim: '#FFC864', haze: '#FFB45E' },
};

export const Sky: React.FC<{ k: SkyKey; horizon?: number; sun?: [number, number, number] | null; moon?: [number, number] | null; stars?: boolean }> = ({ k, horizon = -150, sun, moon, stars }) => {
  const s = SKY[k], { W, H } = useStage(), f = useCurrentFrame();
  return (
    <>
      <rect width={W} height={H} fill={s.sky[0][1]} />
      <L p={0.1}>
        <Grad x={-3200} y={horizon - 1500} w={6400} h={1500} stops={s.sky} />
        <rect x={-3200} y={horizon - 1} width={6400} height={2200} fill={s.sky[s.sky.length - 1][1]} />
        {stars && Array.from({ length: 90 }, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 2600} cy={horizon - 200 - rnd(i + 99) * 1300} r={1.2 + rnd(i + 7) * 2} fill="#EAF2FF" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 22 + i))} />)}
        {sun && <><Glow x={sun[0]} y={sun[1]} r={sun[2] * 7} color={s.haze} o={0.75} /><Glow x={sun[0]} y={sun[1]} r={sun[2] * 2.4} color="#FFF3C0" o={0.9} /><circle cx={sun[0]} cy={sun[1]} r={sun[2]} fill="#FFF6D2" /></>}
        {moon && <><Glow x={moon[0]} y={moon[1]} r={260} color="#9CC4FF" o={0.5} /><circle cx={moon[0]} cy={moon[1]} r={54} fill="#EAF3FF" /><circle cx={moon[0] - 14} cy={moon[1] - 8} r={11} fill="#C9DAF2" /><circle cx={moon[0] + 18} cy={moon[1] + 14} r={7} fill="#C9DAF2" /></>}
      </L>
    </>
  );
};

// puffy painted cloud: lit on top, shadowed below
export const Cloud: React.FC<{ x: number; y: number; s?: number; k: SkyKey; seed?: number; o?: number }> = ({ x, y, s = 1, k, seed = 1, o = 1 }) => {
  const id = useId().replace(/:/g, '');
  const [a, b] = SKY[k].cloud;
  const puffs = Array.from({ length: 7 }, (_, i) => { const u = i / 6 - 0.5; return { cx: u * 330 + (rnd(seed + i) - 0.5) * 30, cy: -Math.cos(u * Math.PI) * 52 + (rnd(seed + i * 3) - 0.5) * 26, r: 44 + Math.cos(u * Math.PI) * 38 + rnd(seed + i * 5) * 14 }; });
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="-150" x2="0" y2="46"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <g fill={`url(#${id})`}>{puffs.map((p, i) => <circle key={i} cx={p.cx} cy={p.cy} r={p.r} />)}<rect x={-190} y={-34} width={380} height={72} rx={36} /></g>
    </g>
  );
};
export const Clouds: React.FC<{ k: SkyKey; y?: number; n?: number; speed?: number; p?: number; s?: number; spread?: number; seed?: number; o?: number }> = ({ k, y = -900, n = 6, speed = 6, p = 0.18, s = 1, spread = 2600, seed = 3, o = 0.95 }) => {
  const f = useCurrentFrame();
  return <L p={p}>{Array.from({ length: n }, (_, i) => { const x = (((i / n) * spread + rnd(seed + i) * 260 + (f / 30) * speed * (0.6 + rnd(i + 2))) % spread) - spread / 2; return <Cloud key={i} k={k} x={x} y={y + (rnd(seed + i * 7) - 0.5) * 520} s={s * (0.65 + rnd(seed + i * 11) * 0.8)} seed={seed + i} o={o} />; })}</L>;
};

// a wavy band: used for water, hills and ground
export const band = (x0: number, x1: number, y: number, amp: number, len: number, ph: number, bottom: number, step = 40, amp2 = 0.45) => {
  let d = `M${x0},${bottom} L${x0},${y}`;
  for (let x = x0; x <= x1 + step; x += step) d += ` L${x},${(y + Math.sin(x / len + ph) * amp + Math.sin(x / (len * 0.43) - ph * 1.7) * amp * amp2).toFixed(1)}`;
  return d + ` L${x1 + step},${bottom} Z`;
};

// layered sea: `rows` bands with foam crests, rolling sideways. y = the water line of the first (farthest) row.
export const Sea: React.FC<{ k: SkyKey; y: number; rows?: number; gap?: number; amp?: number; speed?: number; foam?: number; bottom?: number; o?: number; w?: number }> = ({ k, y, rows = 4, gap = 70, amp = 10, speed = 1, foam = 0.6, bottom = 1400, o = 1, w = 2200 }) => {
  const f = useCurrentFrame(), s = SKY[k];
  return (
    <g opacity={o}>
      {Array.from({ length: rows }, (_, i) => {
        const u = rows > 1 ? i / (rows - 1) : 0;
        const c = u < 0.5 ? mix(s.sea[0], s.sea[1], u * 2) : mix(s.sea[1], s.sea[2], u * 2 - 1);
        const yy = y + i * gap * (1 + u * 0.5), a = amp * (0.7 + u * 1.2), ph = (f / 30) * speed * (1.5 + u) * (i % 2 ? -1 : 1) + i * 2.1, len = 90 + u * 120;
        const d = band(-w, w, yy, a, len, ph, bottom);
        return (
          <g key={i}>
            <path d={d} fill={c} />
            <path d={d} fill="none" stroke="#E9FFFB" strokeWidth={3 + u * 4} strokeDasharray={`${30 + u * 50} ${60 + u * 90}`} strokeDashoffset={-(f * speed * (2 + u * 3)) * (i % 2 ? -1 : 1) + i * 57} opacity={foam * (0.5 + u * 0.4)} strokeLinecap="round" />
            {Array.from({ length: 14 }, (_, j) => <rect key={j} x={-w * 0.55 + rnd(i * 31 + j) * w * 1.1 + Math.sin(f / 18 + j) * 18} y={yy + 22 + rnd(j * 7 + i) * gap * 0.8} width={26 + rnd(j) * 60} height={4 + u * 3} rx={3} fill={s.haze} opacity={0.22 * Math.abs(Math.sin(f / 16 + j * 1.7 + i))} />)}
          </g>
        );
      })}
    </g>
  );
};

// a big curling wave. (x, y) = foot of the front face; it travels toward -x when dir = -1. h = height.
export const Wave: React.FC<{ x: number; y: number; h: number; k: SkyKey; dir?: 1 | -1; len?: number; curl?: number }> = ({ x, y, h, k, dir = -1, len = 1500, curl = 1 }) => {
  const f = useCurrentFrame(), s = SKY[k], id = useId().replace(/:/g, '');
  const d = `M0,0 C${h * 0.5},${-h * 0.1} ${h * 0.6},${-h * 0.72} ${h * 0.42},${-h * 0.86} C${h * 0.34},${-h * 0.92} ${h * 0.14},${-h * 0.86 + (1 - curl) * h * 0.3} ${h * 0.1},${-h * 0.7} C${h * 0.02},${-h * 0.98} ${h * 0.42},${-h * 1.18} ${h * 0.78},${-h * 1.04} C${h * 1.2},${-h * 0.88} ${h * 1.5},${-h * 0.7} ${len},${-h * 0.62} L${len},600 L0,600 Z`;
  return (
    <g transform={`translate(${x},${y}) scale(${-dir},1)`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor={mix(s.sea[0], '#B8FFF0', 0.45)} /><stop offset="0.3" stopColor={mix(s.sea[0], '#3FE0C8', 0.3)} /><stop offset="1" stopColor={s.sea[2]} /></linearGradient></defs>
      <path d={d} fill={`url(#${id})`} stroke="#08213C" strokeWidth={9} strokeLinejoin="round" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${h * (0.18 + i * 0.12)},${-h * 0.04 + i * 10} C${h * (0.62 + i * 0.12)},${-h * 0.2} ${h * (0.66 + i * 0.1)},${-h * 0.62} ${h * (0.46 + i * 0.12)},${-h * (0.8 - i * 0.03)}`} stroke={mix(s.sea[0], '#ffffff', 0.5)} strokeWidth={9 - i} fill="none" strokeLinecap="round" opacity={0.5} strokeDasharray="120 60" strokeDashoffset={-f * 14 - i * 40} />)}
      <path d={`M${h * 0.1},${-h * 0.7} C${h * 0.02},${-h * 0.98} ${h * 0.42},${-h * 1.18} ${h * 0.78},${-h * 1.04} C${h * 1.2},${-h * 0.88} ${h * 1.5},${-h * 0.7} ${len},${-h * 0.62}`} stroke="#F3FFFC" strokeWidth={h * 0.055} fill="none" strokeLinecap="round" />
      {Array.from({ length: 40 }, (_, i) => { const u = frac(f / 26 + rnd(i)), r = (4 + rnd(i + 3) * 13) * (h / 500); return <circle key={i} cx={h * (0.12 + rnd(i + 5) * 0.75) - u * h * 0.22} cy={-h * (0.74 + rnd(i + 9) * 0.34) + u * u * h * 0.34} r={r * (1 - u * 0.6)} fill="#F3FFFC" opacity={1 - u} />; })}
    </g>
  );
};

// rain in screen space: three depths of slanted streaks
export const Rain: React.FC<{ amount?: number; slant?: number; o?: number }> = ({ amount = 1, slant = 0.32, o = 1 }) => {
  const f = useCurrentFrame(), { W, H } = useStage();
  return (
    <g opacity={o}>
      {[[130, 46, 34, 2, 0.35], [80, 90, 52, 3.2, 0.45], [22, 170, 84, 6, 0.3]].map(([n, len, sp, w, a], j) => (
        <g key={j} stroke="#CFEBFF" strokeWidth={w} opacity={a} strokeLinecap="round">
          {Array.from({ length: Math.round(n * amount * (W * H) / (1080 * 1920)) }, (_, i) => {
            const y = ((rnd(i * 3 + j) * (H + 300) + f * sp * (0.85 + rnd(i + j * 5) * 0.3)) % (H + 300)) - 150;
            const x = ((rnd(i * 7 + j * 11) * (W + 700) - y * slant + 700) % (W + 700)) - 200;
            return <line key={i} x1={x} y1={y} x2={x - len * slant} y2={y + len} />;
          })}
        </g>
      ))}
    </g>
  );
};
// wind: long curling streaks and blown leaves/paper, screen space
export const Wind: React.FC<{ amount?: number; o?: number; leaves?: boolean }> = ({ amount = 1, o = 1, leaves = true }) => {
  const f = useCurrentFrame(), { W, H } = useStage();
  return (
    <g opacity={o}>
      {Array.from({ length: Math.round(9 * amount) }, (_, i) => { const u = frac(f / (34 + rnd(i) * 20) + rnd(i + 4)), y = H * (0.12 + rnd(i + 8) * 0.62), x = W * 1.3 - u * W * 1.8; return <path key={i} d={`M${x},${y} c60,-26 150,22 250,0`} stroke="#F4FBFF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.55 * Math.sin(u * Math.PI)} />; })}
      {leaves && Array.from({ length: Math.round(16 * amount) }, (_, i) => { const u = frac(f / (46 + rnd(i) * 26) + rnd(i + 14)), x = W * 1.15 - u * W * 1.35, y = H * (0.2 + rnd(i + 18) * 0.6) + Math.sin(u * 14 + i) * 60; return <path key={i} d="M-14,0 Q0,-11 14,0 Q0,11 -14,0Z" transform={`translate(${x},${y}) rotate(${f * 17 + i * 40}) scale(${0.7 + rnd(i + 2) * 0.9})`} fill={['#7FB05A', '#C8943A', '#F4E7C6', '#5E8C52'][i % 4]} />; })}
    </g>
  );
};
// lightning: ramps up over 2 frames and dies over 10, so it never reads as a one-frame flicker
export const Lightning: React.FC<{ at: number[]; x?: number; bolt?: boolean }> = ({ at, x = 0.7, bolt = true }) => {
  const f = useCurrentFrame(), { W, H } = useStage();
  const a = at.map((t) => f - t).find((d) => d >= 0 && d < 13);
  if (a === undefined) return null;
  const k = a < 2 ? (a + 1) / 2 : Math.max(0, 1 - (a - 1) / 11);
  const bx = W * x;
  return (
    <g>
      <rect width={W} height={H} fill="#CFE8FF" opacity={k * 0.22} style={{ mixBlendMode: 'screen' }} />
      {bolt && <path d={`M${bx},-20 L${bx - 70},${H * 0.12} L${bx + 6},${H * 0.15} L${bx - 90},${H * 0.3} L${bx - 24},${H * 0.31} L${bx - 100},${H * 0.43}`} stroke="#F4FAFF" strokeWidth={9} fill="none" strokeLinejoin="round" opacity={k} style={{ filter: 'drop-shadow(0 0 18px #9CD0FF)' }} />}
    </g>
  );
};

export const Palm: React.FC<{ x: number; y: number; s?: number; wind?: number; dir?: number; seed?: number; dark?: string }> = ({ x, y, s = 1, wind = 0.15, dir = -1, seed = 1, dark }) => {
  const f = useCurrentFrame();
  const sway = (noise(f / 14, seed) * (0.3 + wind) + wind * 1.6 * dir) * 34;
  const topx = sway * 1.5, topy = -520;
  const trunk = dark || '#8A5A3A', leaf = dark || '#1F7A5C', leaf2 = dark || '#2FA06A';
  const fronds = [-168, -132, -96, -58, -22, 12, 168];
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d={`M-30,0 C-12,-180 ${topx * 0.2 - 20},-360 ${topx - 12},${topy} L${topx + 14},${topy} C${topx * 0.3 + 18},-340 22,-170 28,0 Z`} fill={trunk} />
      {!dark && Array.from({ length: 11 }, (_, i) => { const u = i / 11; return <path key={i} d={`M${-24 + topx * u * u + u * 12},${-u * 500 - 20} q${24 - u * 8},12 ${48 - u * 22},0`} stroke="#5E3A26" strokeWidth={5} fill="none" />; })}
      <g transform={`translate(${topx},${topy})`}>
        {fronds.map((a, i) => {
          const flap = noise(f / (5 - wind * 2) + i, seed + i) * (4 + wind * 14);
          const aa = a + (dir < 0 ? (a > -90 ? -wind * 90 : -wind * 20) : (a < -90 ? wind * 90 : wind * 20)) + flap;
          return <g key={i} transform={`rotate(${aa})`}>
            <path d="M0,0 C70,-52 180,-40 250,38 C222,26 214,36 192,26 C186,46 160,26 142,36 C134,56 108,30 88,34 C70,40 40,14 0,10 Z" fill={i % 2 ? leaf2 : leaf} />
            <path d="M0,2 C80,-26 170,-18 244,34" stroke={dark || '#9BD07A'} strokeWidth={4} fill="none" opacity={0.7} />
          </g>;
        })}
        <circle cx={-14} cy={14} r={20} fill={dark || '#6B3F24'} /><circle cx={18} cy={18} r={19} fill={dark || '#7E4C2B'} />
      </g>
    </g>
  );
};

// foreground grass and dune tufts
export const Grass: React.FC<{ x: number; y: number; n?: number; h?: number; w?: number; color?: string; wind?: number; seed?: number }> = ({ x, y, n = 26, h = 130, w = 600, color = '#1E4A3E', wind = 0.2, seed = 5 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y})`} fill={color}>
      {Array.from({ length: n }, (_, i) => { const bx = (rnd(seed + i) - 0.5) * w, bh = h * (0.5 + rnd(seed + i * 3) * 0.7), lean = (rnd(i * 5) - 0.5) * 60 - wind * 80 + noise(f / 9 + i * 0.2, seed) * (8 + wind * 20); return <path key={i} d={`M${bx - 8},30 Q${bx + lean * 0.3},${-bh * 0.6} ${bx + lean},${-bh} Q${bx + lean * 0.4 + 6},${-bh * 0.5} ${bx + 9},30 Z`} />; })}
    </g>
  );
};
export const Gull: React.FC<{ x: number; y: number; s?: number; seed?: number; speed?: number; color?: string }> = ({ x, y, s = 1, seed = 1, speed = 40, color = '#FFF8EC' }) => {
  const f = useCurrentFrame(), flap = Math.sin(f / 5 + seed) * 18;
  return <path d={`M-34,${-flap} Q-16,${-14 - flap * 0.2} 0,0 Q16,${-14 - flap * 0.2} 34,${-flap}`} transform={`translate(${x - (f / 30) * speed},${y + Math.sin(f / 20 + seed) * 10}) scale(${s})`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" />;
};
// soft drifting motes of light (warm interiors, memory)
export const Motes: React.FC<{ n?: number; color?: string; o?: number; up?: boolean }> = ({ n = 26, color = '#FFE3A6', o = 0.8, up = true }) => {
  const f = useCurrentFrame(), { W, H } = useStage();
  return <g style={{ mixBlendMode: 'screen' }}>{Array.from({ length: n }, (_, i) => { const u = frac(rnd(i) + (f / 30) * (0.02 + rnd(i + 3) * 0.03) * (up ? 1 : -1)); return <circle key={i} cx={rnd(i + 11) * W + Math.sin(f / 30 + i) * 26} cy={H * (1 - u)} r={2.5 + rnd(i + 5) * 6} fill={color} opacity={o * Math.sin(u * Math.PI) * (0.35 + rnd(i + 7) * 0.65)} />; })}</g>;
};
export const splash = (f: number, at: number) => clamp((f - at) / 22);
export const Splash: React.FC<{ x: number; y: number; at: number; s?: number; n?: number; color?: string }> = ({ x, y, at, s = 1, n = 44, color = '#F0FFFB' }) => {
  const f = useCurrentFrame(), t = (f - at) / 30;
  if (t < 0 || t > 1.1) return null;
  return <g fill={color}>{Array.from({ length: n }, (_, i) => { const vx = (rnd(i + at) - 0.5) * 900 * s, vy = -(380 + rnd(i + 5 + at) * 900) * s; return <circle key={i} cx={x + vx * t} cy={y + vy * t + 1500 * s * t * t} r={(3 + rnd(i + 9) * 11) * s * (1 - t * 0.5)} opacity={clamp(1.1 - t)} />; })}</g>;
};
