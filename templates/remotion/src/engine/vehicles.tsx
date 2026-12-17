// Cars seen from the side, drawn at real size next to a Person (1 unit inside = 1 cm, then scaled).
// Origin: on the ground under the middle of the car. They face right; dir={-1} turns them round.
// Pass dist = how far the car has rolled (world units): the wheels turn by exactly that much. brake dips the nose.
import React, { useId } from 'react';
import { mix, noise } from './core';
import { Glow } from './stage';
import theme from '../theme.json';
import { TITLE_FONT } from './brand';
const T = theme as any, BUS = { color: '#F2B61C', stripes: true, slogan: '', ...(T.bus || {}) };   // the minibus in the brand's city

const INK = '#170c18', SH = '#1a0a2a';
export const CM = 3.2;                              // world units in a centimetre (a Person is 175 cm)
type Kind = 'sedan' | 'suv' | 'danfo';   // danfo = the minibus
export type CarProps = { kind?: Kind; x: number; y: number; s?: number; dist?: number; f?: number; color?: string; dir?: 1 | -1; lights?: boolean; brake?: number; tint?: string; tintK?: number; wet?: boolean; sky?: string; driver?: boolean; slogan?: string };

const Wheel: React.FC<{ x: number; r: number; turn: number; fast: boolean; steel?: boolean; c: (h: string) => string }> = ({ x, r, turn, fast, steel, c }) => (
  <g transform={`translate(${x},${-r})`}>
    <circle r={r} fill={c('#17151c')} stroke={INK} strokeWidth={1} /><circle r={r * 0.86} fill="none" stroke={c('#34303c')} strokeWidth={1.4} /><circle r={r * 0.7} fill={c('#2a2730')} />
    <circle r={r * 0.67} fill={c(steel ? '#B9B4AE' : '#8d93a0')} />
    <g transform={`rotate(${turn})`}>
      {steel ? <>{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={Math.cos(i * 0.785) * r * 0.47} cy={Math.sin(i * 0.785) * r * 0.47} r={r * 0.09} fill={c('#2a2730')} />)}</>
        : <><circle r={r * 0.6} fill={c('#3a3842')} /><circle r={r * 0.4} fill={c('#54525c')} />{Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${-r * 0.1},0 L${-r * 0.15},${-r * 0.62} Q0,${-r * 0.68} ${r * 0.15},${-r * 0.62} L${r * 0.1},0 Z`} transform={`rotate(${i * 72})`} fill={c('#D9DDE4')} stroke={c('#6d7180')} strokeWidth={0.7} />)}</>}
      <path d={`M${-r * 0.5},${-r * 0.55} A${r * 0.75},${r * 0.75} 0 0 1 ${r * 0.2},${-r * 0.72}`} stroke="#ffffff" strokeWidth={1.4} fill="none" opacity={fast ? 0 : 0.35} />
    </g>
    {fast && <circle r={r * 0.6} fill={c('#B9BEC8')} opacity={0.45} />}
    <circle r={r * 0.15} fill={c('#EDEFF3')} stroke={c('#6d7180')} strokeWidth={0.7} />
  </g>
);

const SHAPE: Record<Kind, { wheels: [number, number]; r: number; body: string; roof: string; glass: string[]; pillar: string; doors: string; handles: [number, number][]; crease: string; head: string; tail: string; lamp: [number, number]; mirror: [number, number]; seat: [number, number]; under: number }> = {
  sedan: {
    wheels: [-132, 138], r: 32, under: 22,
    body: 'M-221,-30 L-228,-60 C-230,-78 -228,-90 -218,-94 C-196,-100 -170,-101 -150,-99 L66,-95 C112,-93 172,-86 206,-73 C222,-66 229,-54 228,-42 L225,-26 L179,-24 C178,-84 98,-84 97,-24 L-91,-24 C-92,-84 -172,-84 -173,-24 Z',
    roof: 'M-156,-97 C-130,-122 -106,-140 -66,-143 C-30,-146 8,-145 28,-140 C54,-129 78,-112 100,-91 L60,-88 L-150,-90 Z',
    glass: ['M-130,-99 C-112,-119 -94,-132 -68,-135 L-40,-136.500 L-38,-98 Z', 'M-30,-98 L-32,-136.500 C0,-138 12,-136 24,-131 C42,-121 58,-108 70,-95 Z'],
    pillar: 'M34,-133 C58,-120 76,-106 92,-92 L82,-92.500 C66,-108 50,-121 31,-131 Z',
    doors: 'M-34,-98 V-30 M60,-95 C66,-70 62,-50 58,-30 M-116,-99 C-110,-84 -96,-70 -88,-52', handles: [[-58, -82], [34, -80]],
    crease: 'M-224,-80 C-120,-88 60,-84 200,-66', head: 'M190,-77 C208,-72 222,-64 226,-54 C214,-54 200,-58 190,-66 Z', tail: 'M-228,-88 C-216,-92 -206,-90 -200,-84 C-206,-76 -218,-72 -229,-72 Z', lamp: [222, -62], mirror: [66, -98], seat: [4, -98],
  },
  suv: {
    wheels: [-136, 136], r: 37, under: 30,
    body: 'M-218,-38 L-224,-70 C-226,-100 -222,-112 -214,-116 L70,-114 C120,-113 172,-108 204,-96 C220,-90 226,-74 225,-58 L222,-34 L183,-32 C180,-98 92,-98 89,-32 L-89,-32 C-92,-98 -180,-98 -183,-32 Z',
    roof: 'M-216,-112 C-214,-140 -204,-166 -184,-171 C-130,-178 -10,-178 18,-172 C46,-164 78,-138 104,-110 L60,-106 L-214,-106 Z',
    glass: ['M-200,-117 C-198,-142 -190,-160 -176,-163 L-126,-165 L-126,-116 Z', 'M-118,-116 L-118,-165 L-40,-166 L-40,-115 Z', 'M-31,-115 L-31,-166 C0,-167 10,-165 18,-162 C40,-152 60,-134 78,-113 Z'],
    pillar: 'M30,-163 C56,-150 78,-130 96,-111 L86,-111 C68,-131 48,-150 26,-160 Z',
    doors: 'M-35,-115 V-40 M66,-112 C72,-84 68,-60 62,-40 M-122,-116 C-114,-100 -100,-84 -92,-64', handles: [[-60, -98], [38, -96]],
    crease: 'M-220,-92 C-120,-98 60,-96 206,-84', head: 'M186,-102 C206,-97 220,-88 224,-76 C210,-76 196,-80 186,-88 Z', tail: 'M-225,-112 L-208,-112 L-204,-82 L-226,-80 Z', lamp: [220, -84], mirror: [76, -116], seat: [6, -116],
  },
  danfo: {
    wheels: [-126, 142], r: 33, under: 26,
    body: 'M-216,-32 L-222,-60 L-222,-156 C-222,-184 -210,-196 -184,-198 L132,-199 C160,-198 176,-188 188,-158 L206,-108 C220,-100 226,-84 226,-64 L224,-32 L184,-28 C182,-88 102,-88 100,-28 L-84,-28 C-86,-88 -166,-88 -168,-28 Z',
    roof: 'M-206,-188 C-160,-206 100,-207 150,-192 L150,-186 L-206,-182 Z',
    glass: ['M-204,-176 H-134 V-122 H-204 Z', 'M-126,-176 H-50 V-122 H-126 Z', 'M-42,-176 H34 V-122 H-42 Z', 'M46,-177 H128 C144,-176 152,-168 158,-152 L168,-122 H46 Z'],
    pillar: 'M160,-178 C170,-172 176,-164 182,-148 L194,-112 L180,-112 L166,-152 Z',
    doors: 'M40,-182 V-40 M-46,-182 V-40 M-130,-106 H36 M112,-110 V-84', handles: [[30, -92], [62, -92]],
    crease: 'M-220,-64 C-100,-66 100,-66 222,-60', head: 'M204,-92 a12,13 0 1 0 0.100,0 Z', tail: 'M-223,-96 L-212,-96 L-212,-70 L-223,-70 Z', lamp: [212, -80], mirror: [168, -134], seat: [98, -122],
  },
};

export const Car: React.FC<CarProps> = ({ kind = 'sedan', x, y, s = 1, dist = 0, f = 0, color, dir = 1, lights, brake = 0, tint, tintK = 0, wet, sky = '#CFE6F2', driver = true, slogan = BUS.slogan }) => {
  const S = SHAPE[kind], id = 'v' + useId().replace(/:/g, ''), c = (h: string) => (tint ? mix(h, tint, tintK) : h);
  const paint = c(color || (kind === 'danfo' ? BUS.color : kind === 'suv' ? '#2E4A6B' : '#B3262E')), dark = mix(paint, SH, 0.5), hi = mix(paint, '#ffffff', 0.38), ln = mix(paint, INK, 0.75);
  const turn = (dist / (CM * s) / S.r) * (180 / Math.PI), moving = Math.abs(dist) > 0, fast = moving;
  const bob = moving ? noise(f * 0.5, 3) * 0.9 : 0, pitch = brake * 1.1 + (moving ? noise(f * 0.4, 8) * 0.16 : 0), k = CM * s;
  return (
    <g transform={`translate(${x},${y}) scale(${k * dir},${k})`}>
      <ellipse cx={0} cy={1} rx={236} ry={9} fill="#0c0416" opacity={0.42} /><ellipse cx={0} cy={0} rx={190} ry={5} fill="#0c0416" opacity={0.4} />
      <defs>
        <linearGradient id={id + 'p'} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={hi} /><stop offset="0.16" stopColor={mix(paint, '#ffffff', 0.12)} /><stop offset="0.42" stopColor={paint} /><stop offset="0.5" stopColor={mix(paint, SH, 0.22)} /><stop offset="0.62" stopColor={paint} /><stop offset="1" stopColor={dark} /></linearGradient>
        <linearGradient id={id + 'g'} x1="0" x2="0.25" y1="0" y2="1"><stop offset="0" stopColor={c(mix(sky, '#ffffff', 0.15))} /><stop offset="0.45" stopColor={c(mix(sky, '#23303f', 0.55))} /><stop offset="1" stopColor={c('#1d2631')} /></linearGradient>
        <clipPath id={id + 'b'}><path d={S.body} /></clipPath>
        {S.glass.map((g, i) => <clipPath key={i} id={id + 'w' + i}><path d={g} /></clipPath>)}
      </defs>
      <path d={`M-206,-${S.under} H208 L196,-58 H-196 Z`} fill={c('#0d0a12')} />
      {S.wheels.map((w) => <path key={w} d={`M${w - S.r - 8},-16 C${w - S.r - 7},${-S.r * 2.75} ${w + S.r + 7},${-S.r * 2.75} ${w + S.r + 8},-16 Z`} fill={c('#0d0a12')} />)}
      <g transform={`translate(0,${bob}) rotate(${pitch} 0 -60)`}>
        <path d={S.roof} fill={`url(#${id}p)`} stroke={ln} strokeWidth={1.5} strokeLinejoin="round" />
        <path d={S.body} fill={`url(#${id}p)`} stroke={ln} strokeWidth={1.6} strokeLinejoin="round" />
        <g clipPath={`url(#${id}b)`}>
          {kind === 'danfo' && BUS.stripes && <><rect x={-240} y={-114} width={480} height={9} fill={c('#17131a')} /><rect x={-240} y={-100} width={480} height={9} fill={c('#17131a')} /></>}
          <path d={S.crease} stroke={hi} strokeWidth={1.6} fill="none" opacity={0.75} /><path d={S.crease} transform="translate(0,2.4)" stroke={dark} strokeWidth={1.6} fill="none" opacity={0.6} />
          <rect x={-240} y={-S.under - 14} width={480} height={20} fill={c('#1b1820')} opacity={0.9} />
          {S.wheels.map((w) => <path key={w} d={`M${w - S.r - 9},-20 C${w - S.r - 8},${-S.r * 2.75} ${w + S.r + 8},${-S.r * 2.75} ${w + S.r + 9},-20`} stroke={ln} strokeWidth={5} fill="none" opacity={0.55} />)}
          {kind === 'danfo' && <path d="M-200,-58 l14,3 l-9,6 l12,4 M120,-96 l18,2" stroke={c('#9a5a1a')} strokeWidth={2} fill="none" opacity={0.6} />}
        </g>
        <path d={S.doors} stroke={ln} strokeWidth={1.3} fill="none" />
        {S.glass.map((g, i) => (
          <g key={i}>
            <path d={g} fill={`url(#${id}g)`} stroke={c('#14121a')} strokeWidth={2.4} strokeLinejoin="round" />
            <g clipPath={`url(#${id}w${i})`}>
              {driver && i === S.glass.length - 1 && <g fill={c('#141019')} opacity={0.85}><circle cx={S.seat[0]} cy={S.seat[1] - 20} r={9.5} /><path d={`M${S.seat[0] - 19},${S.seat[1] + 4} C${S.seat[0] - 17},${S.seat[1] - 13} ${S.seat[0] + 15},${S.seat[1] - 13} ${S.seat[0] + 18},${S.seat[1] + 4} Z`} /><path d={`M${S.seat[0] + 34},${S.seat[1] + 3} a12,15 0 0 1 6,-16`} stroke={c('#141019')} strokeWidth={2.6} fill="none" /></g>}
              {kind === 'danfo' && i < 3 && [0, 1].map((j) => <g key={j} fill={c('#141019')} opacity={0.75}><circle cx={-186 + i * 80 + j * 36} cy={-142 + (i + j) % 2 * 4} r={9} /><path d={`M${-204 + i * 80 + j * 36},-120 q18,-24 36,0 Z`} /></g>)}
              <path d={`M${-260 + i * 90},-90 l46,-110 h15 l-46,110 Z M${-225 + i * 90},-90 l46,-110 h6 l-46,110 Z`} fill="#ffffff" opacity={0.22} />
            </g>
          </g>
        ))}
        <path d={S.pillar} fill={c('#27323f')} stroke={c('#14121a')} strokeWidth={1} />
        {S.handles.map(([hx, hy], i) => <g key={i}><rect x={hx - 9} y={hy - 2.4} width={18} height={4.6} rx={2.3} fill={hi} stroke={ln} strokeWidth={0.9} /></g>)}
        <path d={`M${S.mirror[0] - 4},${S.mirror[1] + 3} c-1,-12 4,-15 14,-14 c5,1 5,12 1,15 Z`} fill={mix(paint, SH, 0.12)} stroke={ln} strokeWidth={1.2} />
        <path d={S.head} fill={lights ? '#FFF7D0' : c('#E8F1F6')} stroke={ln} strokeWidth={1.4} /><path d={S.tail} fill={brake > 0.1 || lights ? '#FF3A36' : c('#A8202A')} stroke={ln} strokeWidth={1.4} />
        <rect x={200} y={-S.under - 16} width={26} height={7} rx={3} fill={c('#2a2832')} /><rect x={-227} y={-S.under - 24} width={14} height={10} rx={1.5} fill={c('#F4F1E6')} stroke={ln} strokeWidth={0.8} />
        {kind === 'danfo' && <text x={-112} y={-72} fontFamily={TITLE_FONT} fontSize={15} fill={c('#17131a')} letterSpacing={1} transform={dir < 0 ? 'translate(-96,0) scale(-1,1) translate(96,0)' : undefined}>{slogan}</text>}
        {kind === 'danfo' && <><path d="M-170,-199 V-209 H90 V-200" stroke={c('#3a3640')} strokeWidth={3} fill="none" /><path d="M-150,-209 c6,-22 60,-24 74,-4 c12,-14 52,-12 56,4 Z" fill={c('#4E7A8C')} stroke={INK} strokeWidth={1.4} /></>}
      </g>
      {S.wheels.map((w) => <Wheel key={w} x={w} r={S.r} turn={turn} fast={fast} steel={kind === 'danfo'} c={c} />)}
      {lights && <><defs><linearGradient id={id + 'l'} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#FFF1B8" stopOpacity="0.6" /><stop offset="1" stopColor="#FFF1B8" stopOpacity="0" /></linearGradient></defs>
        <path d={`M${S.lamp[0]},${S.lamp[1] - 4} L${S.lamp[0] + 330},${S.lamp[1] - 34} L${S.lamp[0] + 330},6 L${S.lamp[0]},${S.lamp[1] + 6} Z`} fill={`url(#${id}l)`} style={{ mixBlendMode: 'screen' }} /><Glow x={S.lamp[0]} y={S.lamp[1]} r={44} color="#FFF1B8" o={0.95} /><Glow x={-224} y={S.lamp[1] - 14} r={30} color="#FF3A36" o={0.7} /></>}
      {wet && moving && S.wheels.map((w, j) => <g key={w}>{Array.from({ length: 9 }, (_, i) => { const u = ((f * 0.11 + i / 9 + j * 0.3) % 1); return <circle key={i} cx={w - 28 - u * (58 + i * 5)} cy={-5 - Math.sin(u * Math.PI) * (12 + (i % 4) * 7)} r={2.6 * (1 - u) + 0.6} fill="#CFEFFF" opacity={0.7 * (1 - u)} />; })}</g>)}
    </g>
  );
};
