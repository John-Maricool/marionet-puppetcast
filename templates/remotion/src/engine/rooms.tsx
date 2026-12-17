// A young man's bedroom: window with burglar bars and curtains, bed with a real duvet, side table, fan, a wall calendar
// that counts the days, and his running shoes on the floor. night = rain outside and cold light.
import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { lerp, mix, rnd } from './core';
import { Glow, Grad, L, Wash } from './stage';
import theme from '../theme.json';
import { TITLE_FONT } from './brand';

const INK = '#23131f', SH = '#1a0a2a';
export const Sneaker: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string; trim?: string; bow?: number; foot?: boolean; children?: React.ReactNode }> = ({ x, y, s = 1, rot = 0, color = '#F6F3EC', trim = '#E8642C', bow, foot, children }) => {
  const id = 'k' + useId().replace(/:/g, ''), ln = '#3a2c34';
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <defs><linearGradient id={id} x1="0" x2="0.3" y1="0" y2="1"><stop offset="0" stopColor={mix(color, '#ffffff', 0.4)} /><stop offset="0.55" stopColor={color} /><stop offset="1" stopColor={mix(color, SH, 0.28)} /></linearGradient></defs>
      <ellipse cx={50} cy={6} rx={330} ry={20} fill="#0c0416" opacity={0.4} />
      {!foot && <path d="M-186,-236 C-120,-262 -30,-250 20,-222 L14,-190 L-180,-190 Z" fill="#4a3a46" stroke={ln} strokeWidth={5} />}
      {children}
      <path d="M-40,-262 C-10,-286 44,-280 62,-246 L92,-188 L-10,-184 Z" fill={mix(color, SH, 0.12)} stroke={ln} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-226,-46 C-240,-110 -236,-170 -214,-214 C-204,-238 -180,-246 -166,-232 C-140,-206 -80,-196 -38,-216 C-16,-226 0,-224 14,-212 C70,-166 150,-132 236,-118 C300,-106 330,-84 332,-46 Z" fill={`url(#${id})`} stroke={ln} strokeWidth={6} strokeLinejoin="round" />
      <path d="M190,-124 C206,-100 208,-70 200,-46 L332,-46 C330,-84 300,-106 236,-118 Z" fill={mix(color, SH, 0.1)} stroke={ln} strokeWidth={3.5} /><path d="M184,-120 C198,-98 200,-72 192,-50" stroke={ln} strokeWidth={2} strokeDasharray="8 6" fill="none" opacity={0.6} />
      <path d="M-226,-46 C-240,-110 -236,-170 -214,-214 C-196,-190 -176,-130 -166,-46 Z" fill={trim} stroke={ln} strokeWidth={3.5} /><path d="M-60,-52 L-18,-160 M-10,-52 L34,-150" stroke={trim} strokeWidth={24} strokeLinecap="round" />
      <path d="M-28,-214 C20,-176 90,-128 168,-106" stroke={mix(color, SH, 0.22)} strokeWidth={20} fill="none" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => <g key={i}><circle cx={-18 + i * 40} cy={-202 + i * 22} r={5} fill="#5a4a54" /><path d={`M${-18 + i * 40},${-202 + i * 22} q22,-30 58,-28`} stroke="#2C8C99" strokeWidth={12} strokeLinecap="round" fill="none" /><path d={`M${-12 + i * 40},${-206 + i * 22} q22,-26 50,-25`} stroke="#8AD4DC" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.7} /></g>)}
      {bow !== undefined && (() => { const k = bow, p = (w: number, c: string) => <g stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={`M28,-244 C${-20 - k * 56},${-330 - k * 10} ${-90 - k * 66},${-282 + k * 10} 28,-240 C${80 + k * 56},${-340 - k * 10} ${150 + k * 66},${-286 + k * 10} 28,-240`} /><path d={`M28,-240 C0,-220 ${-30 - k * 30},-214 ${-46 - k * 34},${-176} M28,-240 C60,-224 ${92 + k * 30},-214 ${108 + k * 30},-170`} /></g>; return <>{p(17, ln)}{p(11, '#2C8C99')}<ellipse cx={28} cy={-242} rx={15} ry={12} fill="#2C8C99" stroke={ln} strokeWidth={4} /></>; })()}
      <path d="M-240,-52 C-120,-40 120,-40 340,-54 C352,-30 344,0 316,2 L-212,4 C-240,2 -250,-26 -240,-52 Z" fill="#FFFFFF" stroke={ln} strokeWidth={6} strokeLinejoin="round" /><path d="M-244,-20 C-120,-8 120,-8 342,-22 C340,-4 330,2 316,2 L-212,4 C-232,2 -244,-8 -244,-20 Z" fill={trim} /><path d="M-236,-34 C-120,-24 120,-24 338,-38" stroke="#c9c2c4" strokeWidth={3} fill="none" />
    </g>
  );
};

const Fan: React.FC<{ x: number; y: number; f: number; c: (h: string) => string }> = ({ x, y, f, c }) => (
  <g transform={`translate(${x},${y})`}>
    <ellipse cx={0} cy={0} rx={74} ry={14} fill={c('#3A4456')} stroke={INK} strokeWidth={3} /><rect x={-7} y={-430} width={14} height={430} fill={c('#C9CED6')} stroke={INK} strokeWidth={2.4} /><rect x={-16} y={-450} width={32} height={50} rx={8} fill={c('#3A4456')} stroke={INK} strokeWidth={3} />
    <circle cy={-470} r={118} fill={c('#9FB2C4')} opacity={0.25} /><g transform={`translate(0,-470) rotate(${f * 41})`}>{[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M0,0 C-30,-30 -44,-84 -8,-104 C34,-98 34,-34 0,0 Z" fill={c('#5E8FB0')} opacity={0.75} />)}</g>
    <g fill="none" stroke={c('#E3E7EC')}><circle cy={-470} r={118} strokeWidth={6} /><circle cy={-470} r={80} strokeWidth={2} /><circle cy={-470} r={42} strokeWidth={2} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M0,-470 l${(Math.cos(i * 0.5236) * 118).toFixed(1)},${(Math.sin(i * 0.5236) * 118).toFixed(1)}`} strokeWidth={1.8} />)}</g><circle cy={-470} r={17} fill={c('#3A4456')} stroke={INK} strokeWidth={2.4} />
  </g>
);

/** up: 0 lying .. 1 sitting. person = the sleeper, drawn with his hip at the origin (<Person y={256} legs={false} shadow={false}/>). */
export const Bedroom: React.FC<{ up: number; person: React.ReactNode; night?: boolean; ring?: boolean; days?: number; clock?: string; calendar?: string; children?: React.ReactNode }> = ({ up, person, night, ring, days = 0, clock = '5:00', calendar = 'RUN DAYS', children }) => {
  const f = useCurrentFrame(), id = 'b' + useId().replace(/:/g, ''), c = (h: string) => (night ? mix(h, '#1E2F66', 0.42) : mix(h, '#FFB066', 0.1)), duv = c('#2F8C9C'), dd = mix(duv, SH, 0.3), dl = mix(duv, '#ffffff', 0.2), wood = c('#8A5638');
  const k = 1 - up, flick = ring ? Math.sin(f * 1.7) * 4 : 0;
  return (
    <>
      <L p={0.8}>
        <Grad x={-2200} y={-2400} w={4400} h={2400} stops={night ? [[0, '#1C2550'], [0.6, '#33437A'], [1, '#2A3565']] : [[0, '#E39B6B'], [0.6, '#F6C795'], [1, '#EDB27E']]} />
        {!night && <Glow x={120} y={-700} r={1000} color="#FFE2A8" o={0.55} />}{night && <Glow x={120} y={-720} r={760} color="#5C86D8" o={0.35} />}
        <rect x={-2200} y={-96} width={4400} height={96} fill={c('#F4E6D2')} stroke={INK} strokeWidth={3} /><path d="M-2200,-74 h4400" stroke={c('#C9B298')} strokeWidth={4} />
        {/* window */}
        <g transform="translate(130,-760)">
          <defs><clipPath id={id + 'w'}><rect x={-190} y={-220} width={380} height={440} /></clipPath></defs>
          <g clipPath={`url(#${id}w)`}>
            <Grad x={-200} y={-230} w={400} h={460} stops={night ? [[0, '#0B1030'], [1, '#22506A']] : [[0, '#5A4A9A'], [0.5, '#F0876A'], [1, '#FFD98A']]} />
            {!night && <><Glow x={50} y={96} r={240} color="#FFE7A0" o={0.9} /><circle cx={50} cy={96} r={46} fill="#FFF6D2" /></>}
            {[[-190, 96, 90], [-96, 150, 76], [-16, 74, 96], [84, 130, 60], [146, 100, 70]].map(([x, h, w], i) => <g key={i}><rect x={x} y={220 - h * 1.5} width={w} height={h * 1.5} fill={night ? '#16244A' : '#9A5E7C'} />{[0, 1, 2].map((j) => <rect key={j} x={x + 12} y={236 - h * 1.5 + j * 30} width={14} height={12} fill={night && rnd(i * 4 + j) > 0.45 ? '#FFD98A' : '#ffffff'} opacity={night && rnd(i * 4 + j) > 0.45 ? 0.9 : 0.12} />)}</g>)}
            {night && Array.from({ length: 60 }, (_, i) => { const y = ((rnd(i) * 560 + f * (24 + rnd(i + 4) * 10)) % 560) - 280; return <path key={i} d={`M${(rnd(i + 9) - 0.5) * 480 - y * 0.18},${y} l-9,48`} stroke="#CFEBFF" strokeWidth={2.6} opacity={0.5} strokeLinecap="round" />; })}
            {night && Array.from({ length: 16 }, (_, i) => { const u = (rnd(i + 40) + f * 0.004 * (0.4 + rnd(i))) % 1; return <path key={i} d={`M${-180 + rnd(i + 20) * 360},${-210 + u * 420} v-26`} stroke="#E6F7FF" strokeWidth={3.4} opacity={0.4} strokeLinecap="round" />; })}
          </g>
          <path d="M-114,-220 V220 M-38,-220 V220 M38,-220 V220 M114,-220 V220 M-190,-74 H190 M-190,74 H190" stroke={c('#4a3b48')} strokeWidth={6} /><rect x={-190} y={-220} width={380} height={440} fill="none" stroke={c('#F6EBDA')} strokeWidth={18} /><path d="M0,-220 V220" stroke={c('#F6EBDA')} strokeWidth={12} /><rect x={-200} y={-230} width={400} height={460} fill="none" stroke={INK} strokeWidth={3} /><rect x={-222} y={226} width={444} height={22} fill={c('#F6EBDA')} stroke={INK} strokeWidth={3} />
          {[-1, 1].map((sd) => { const w = Math.sin(f / 24 + sd) * 6, col = c('#B8503E'); return <g key={sd}><path d={`M${sd * 120},-262 C${sd * 130},-100 ${sd * 150 + w},60 ${sd * 140 + w},292 L${sd * 286},296 C${sd * 276},60 ${sd * 280},-100 ${sd * 284},-262 Z`} fill={col} stroke={INK} strokeWidth={3} strokeLinejoin="round" />{[158, 196, 236, 264].map((q, i) => <path key={i} d={`M${sd * q},-256 C${sd * (q + 4)},-80 ${sd * (q + 8) + w},100 ${sd * (q + 2) + w},290`} stroke={mix(col, i % 2 ? '#ffffff' : SH, i % 2 ? 0.14 : 0.34)} strokeWidth={i % 2 ? 7 : 10} fill="none" opacity={0.7} />)}</g>; })}
          <path d="M-310,-268 H310" stroke={c('#5A3326')} strokeWidth={15} strokeLinecap="round" />{[-1, 1].map((sd) => <circle key={sd} cx={sd * 316} cy={-268} r={14} fill={c('#5A3326')} stroke={INK} strokeWidth={2.4} />)}
        </g>
        {/* what only a wide frame sees: a wardrobe on the left; a shelf, a poster and a desk on the right */}
        <g transform="translate(-1010,-60)"><rect x={-190} y={-800} width={380} height={812} rx={6} fill={c('#7A4A32')} stroke={INK} strokeWidth={4} /><rect x={-206} y={-824} width={412} height={30} rx={4} fill={c('#5E3726')} stroke={INK} strokeWidth={4} />{[-1, 1].map((sd) => <g key={sd}><rect x={sd < 0 ? -178 : 6} y={-782} width={172} height={770} rx={4} fill={c('#8F5A3C')} stroke={INK} strokeWidth={3} /><rect x={sd < 0 ? -156 : 28} y={-756} width={128} height={330} fill="none" stroke={c('#6B4029')} strokeWidth={5} /><rect x={sd < 0 ? -156 : 28} y={-398} width={128} height={350} fill="none" stroke={c('#6B4029')} strokeWidth={5} /><rect x={sd * 20 - 5} y={-430} width={10} height={60} rx={5} fill={c('#E7B04B')} stroke={INK} strokeWidth={2} /></g>)}<path d="M-120,-824 v-70 h210 v70 Z" fill={c('#3E6FB0')} stroke={INK} strokeWidth={3.6} /><path d="M-40,-894 v-16 h50 v16" stroke={INK} strokeWidth={6} fill="none" /></g>
        <g transform="translate(1060,-60)"><g transform="translate(-20,-620)"><rect x={-120} y={-160} width={240} height={300} rx={4} fill={c('#1F2A44')} stroke={INK} strokeWidth={4} /><circle cx={0} cy={-40} r={62} fill={c('#F2B33A')} /><path d="M-120,40 L-50,-40 L-4,20 L52,-64 L120,40 V136 H-120 Z" fill={c('#E8642C')} /><text y={106} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={42} fill={c('#FFF8E8')}>{(theme as any).poster ?? 'KEEP GOING'}</text></g>
          <path d="M-210,-330 H190" stroke={c('#5E3726')} strokeWidth={18} />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={-196 + i * 31} y={-340 - 84 - (i * 37) % 34} width={27} height={84 + (i * 37) % 34} fill={c(['#D8574A', '#3E78A8', '#E9B440', '#4E9C6A', '#F0EDE4', '#7A5AA0', '#E8642C', '#2F8C9C'][i])} stroke={INK} strokeWidth={2.4} />)}<g transform="translate(130,-339)"><path d="M-30,0 l-8,-52 h76 l-8,52 Z" fill={c('#C9784A')} stroke={INK} strokeWidth={3} />{[-50, -22, 4, 30].map((a) => <path key={a} transform={`translate(0,-50) rotate(${a})`} d="M0,0 C-20,-30 -12,-76 0,-96 C12,-76 20,-30 0,0 Z" fill={c('#3C8A52')} stroke={INK} strokeWidth={2.4} />)}</g>
          <path d="M-250,-190 H240 V-166 H-250 Z M-236,-166 v180 h22 v-180 M204,-166 v180 h22 v-180" fill={c('#8F5A3C')} stroke={INK} strokeWidth={4} /><path d="M-120,-194 l-22,-118 h190 l-22,118 Z" fill={c('#2A2C3C')} stroke={INK} strokeWidth={4} /><path d="M-128,-204 l-5,-94 h168 l-12,94 Z" fill={night ? '#16223A' : c('#4A6A8C')} /><rect x={-150} y={-198} width={210} height={10} rx={4} fill={c('#B9BEC8')} stroke={INK} strokeWidth={2.4} /></g>
        {/* calendar that counts the days */}
        <g transform="translate(-330,-640) rotate(-1.5)"><path d="M0,-118 L-40,-92 M0,-118 L40,-92" stroke={INK} strokeWidth={2.4} /><rect x={-104} y={-94} width={208} height={230} rx={4} fill={c('#FBF6EA')} stroke={INK} strokeWidth={3} /><rect x={-104} y={-94} width={208} height={46} fill={c('#E8642C')} stroke={INK} strokeWidth={3} /><text y={-60} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={29} fill={c('#FFF8E8')}>{calendar}</text>
          {Array.from({ length: 20 }, (_, i) => { const cx = -78 + (i % 5) * 39, cy = -22 + Math.floor(i / 5) * 40; return <g key={i}><rect x={cx - 16} y={cy - 16} width={32} height={32} rx={3} fill="none" stroke={c('#B9A68F')} strokeWidth={2} />{i < days && <path d={`M${cx - 10},${cy - 10} l20,20 M${cx + 10},${cy - 10} l-20,20`} stroke={c('#C8303A')} strokeWidth={5} strokeLinecap="round" />}</g>; })}</g>
      </L>
      <L>
        <rect x={-2600} y={0} width={5200} height={1700} fill={c(night ? '#6A5568' : '#B8714C')} />{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${-2200 + i * 210},0 L${(-2200 + i * 210) * 1.9},900`} stroke={SH} strokeWidth={3} opacity={0.2} />)}{[70, 170, 320, 540].map((d) => <path key={d} d={`M-2600,${d} h5200`} stroke={SH} strokeWidth={3} opacity={0.18} />)}
        <Grad x={-2600} y={0} w={5200} h={90} stops={[[0, SH, 0.4], [1, SH, 0]]} />
        {!night && <path d="M-60,40 L330,40 L120,620 L-420,620 Z" fill="#FFE2A0" opacity={0.26} />}
        <path d="M-560,150 C-560,96 560,96 560,150 C560,236 -560,236 -560,150 Z" fill={c('#7A3E5C')} stroke={INK} strokeWidth={3} /><path d="M-500,150 C-500,114 500,114 500,150 C500,210 -500,210 -500,150 Z" fill="none" stroke={c('#E9B872')} strokeWidth={6} strokeDasharray="26 14" opacity={0.8} />
        <Fan x={640} y={20} f={f} c={c} />
        {/* bed */}
        <ellipse cx={-50} cy={26} rx={480} ry={22} fill="#0c0416" opacity={0.4} />
        <path d="M-498,20 V-400 C-498,-430 -440,-430 -440,-400 V20 Z" fill={wood} stroke={INK} strokeWidth={4} /><path d="M-486,-390 V10" stroke={mix(wood, '#ffffff', 0.25)} strokeWidth={5} opacity={0.6} />
        <path d="M-452,-128 H372 V-44 H-452 Z" fill={wood} stroke={INK} strokeWidth={4} /><path d="M-440,-114 H360 M-440,-80 q200,10 420,-2 t380,4" stroke={mix(wood, SH, 0.3)} strokeWidth={3} fill="none" opacity={0.6} /><path d="M-452,-124 H372" stroke={mix(wood, '#ffffff', 0.3)} strokeWidth={4} opacity={0.5} /><path d="M356,24 V-196 C356,-214 400,-214 400,-196 V24 Z" fill={wood} stroke={INK} strokeWidth={4} />
        <path d="M-444,-214 C-440,-226 340,-226 352,-212 C360,-190 360,-140 350,-124 H-442 C-452,-140 -450,-196 -444,-214 Z" fill={c('#F6F0E4')} stroke={INK} strokeWidth={4} /><path d="M-444,-146 H354" stroke={c('#C9BBAA')} strokeWidth={4} opacity={0.8} />
        <path d={`M-436,-222 C-450,-262 -440,-302 -410,-304 C-360,-${312 + up * 8} -290,-312 -246,-300 C-222,-290 -222,-240 -236,-222 C-300,-212 -380,-212 -436,-222 Z`} fill={c('#FFFFFF')} stroke={INK} strokeWidth={4} /><path d="M-420,-236 q30,-8 46,-26 M-250,-238 q-24,-6 -34,-22" stroke={c('#B9B0BC')} strokeWidth={4} fill="none" strokeLinecap="round" />
        <g transform={`translate(${-96 + up * 24},${-222 + up * 4}) rotate(${lerp(-80, -2, up)})`}>{person}</g>
        {/* duvet */}
        <path d={`M${-160 + up * 8},-150 C-176,${-230 - k * 46} -120,${-262 - k * 30} -40,${-264 - k * 22} C60,-262 70,-296 140,-292 C210,-290 230,-252 286,-254 C340,-256 366,-226 372,-180 C378,-130 380,-84 366,-62 C300,-78 250,-50 190,-64 C120,-80 60,-46 -20,-62 C-80,-74 -120,-54 -158,-70 C-172,-96 -158,-120 ${-160 + up * 8},-150 Z`} fill={duv} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d={`M${-160 + up * 8},-150 C-176,${-230 - k * 46} -120,${-262 - k * 30} -60,${-265 - k * 22} C-84,-200 -92,-130 -88,-62 C-116,-58 -136,-60 -158,-70 C-172,-96 -158,-120 ${-160 + up * 8},-150 Z`} fill={dl} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <g fill="none" strokeLinecap="round"><path d="M-30,-240 C-10,-190 -20,-130 4,-76 M130,-280 C150,-220 120,-150 150,-80 M240,-246 C262,-200 250,-140 282,-76 M60,-236 q16,40 4,80" stroke={dd} strokeWidth={9} opacity={0.6} /><path d="M100,-270 q36,-14 70,2 M-20,-252 q40,-6 70,2" stroke={dl} strokeWidth={8} opacity={0.6} /></g>
        {/* side table, clock, bottle, phone */}
        <ellipse cx={512} cy={24} rx={120} ry={13} fill="#0c0416" opacity={0.4} /><rect x={416} y={-186} width={190} height={206} rx={5} fill={wood} stroke={INK} strokeWidth={4} /><rect x={406} y={-200} width={210} height={18} rx={4} fill={mix(wood, '#ffffff', 0.16)} stroke={INK} strokeWidth={3.4} />{[-166, -78].map((y) => <g key={y}><rect x={430} y={y} width={162} height={74} rx={4} fill={mix(wood, SH, 0.14)} stroke={INK} strokeWidth={2.6} /><circle cx={511} cy={y + 36} r={7} fill={c('#E7B04B')} stroke={INK} strokeWidth={2} /></g>)}
        <g transform={`translate(484,-200) rotate(${flick})`}><path d="M-72,0 L-62,-84 H62 L72,0 Z" fill={c('#2A2C3C')} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" /><rect x={-52} y={-74} width={104} height={52} rx={5} fill="#0A0F1A" /><text y={-33} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={41} fill="#FF5A3C">{clock}</text><rect x={-18} y={-95} width={36} height={12} rx={5} fill={c('#E8642C')} stroke={INK} strokeWidth={2.4} />{ring && [-1, 1].map((sd) => <path key={sd} d={`M${sd * 90},-74 q${sd * 18},24 0,48 M${sd * 110},-90 q${sd * 28},40 0,80`} stroke="#FFD34E" strokeWidth={6} fill="none" strokeLinecap="round" />)}</g><Glow x={484} y={-248} r={night ? 130 : 60} color="#FF5A3C" o={night ? 0.5 : 0.3} />
        <g transform="translate(588,-200)"><rect x={-15} y={-78} width={30} height={78} rx={8} fill={c('#7FC4DC')} opacity={0.85} stroke={INK} strokeWidth={2.6} /><rect x={-10} y={-92} width={20} height={15} rx={3} fill={c('#E8642C')} stroke={INK} strokeWidth={2.4} /><path d="M-8,-66 v54" stroke="#fff" strokeWidth={4} opacity={0.5} /></g>
        <Sneaker x={-70} y={318} s={0.34} rot={-2} color={c('#F6F3EC')} trim={c('#E8642C')} /><Sneaker x={70} y={352} s={0.36} rot={3} color={c('#F6F3EC')} trim={c('#E8642C')} />
        {children}
      </L>
      {night && <Wash color="#24408A" o={0.1} />}
    </>
  );
};
