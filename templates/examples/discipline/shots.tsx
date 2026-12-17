// What is discipline? The same nine shots and timings as the first version, drawn with the new engine parts.
import React from 'react';
import { E, P, clamp, kf, kfPose, mix, ramp } from '../engine/core';
import { Shot, cue, ps, useShot } from '../engine/time';
import { Glow, Grad, L, Scene, usePick } from '../engine/stage';
import { Clouds, Motes, Rain, Sky, Splash } from '../engine/nature';
import { Hand, PEOPLE, PLook, Person } from '../engine/Person';
import { STAND, runCycle, walkCycle } from '../engine/motion';
import { Car } from '../engine/vehicles';
import { LagosStreet, MOOD, Median } from '../engine/lagos';
import { Bedroom, Sneaker } from '../engine/rooms';
import { EMO, G, blend } from '../engine/acting';
import { Big, Stamp, Tag } from '../engine/text';
import { camAt, push } from './common';
import { TITLE_FONT } from '../engine/brand';

const INK = '#23131f', TOBI = PEOPLE.tobi;
const RAINY: PLook = { ...TOBI, top: 'hoodie', hood: true };
const Sleeper: React.FC<{ pose: P; f: number; night?: boolean }> = ({ pose, f, night }) => <Person look={TOBI} pose={pose} y={256} frame={f} legs={false} shadow={false} light={1} rim={night ? '#8FB8FF' : '#FFE0A0'} tint={night ? '#24408A' : undefined} tintK={night ? 0.08 : 0} handL="relaxed" handR="relaxed" />;

// 1. day one: the alarm, and he shoots up
export const Wake: Shot = ({ start, end }) => {
  const { f, at, len } = useShot(start, end);
  const w = at(cue(1, 'wakes')), up = ramp(f, w - 2, w + 10, E.back);
  const pose = kfPose(f, [[0, { ...EMO.neutral, lids: 1, lhx: -44, lhy: -300, rhx: 60, rhy: -230 }], [w - 4, { lids: 1 }], [w + 2, { ...EMO.shocked }], [w + 14, { ...EMO.happy, ...G.cheer }, E.back], [w + 26, { headTilt: 5 }], [w + 36, { headTilt: -3 }]]);
  const pick = usePick(), cam = pick(push(f, len, { x: 40, y: -430, w: 1140, h: 1300 }, { x: 0, y: -450, w: 960, h: 1120 }), push(f, len, { x: 270, y: -420, w: 900, h: 900 }, { x: 250, y: -400, w: 900, h: 800 }));
  return <Scene cam={cam} shake={f > w && f < w + 6 ? 5 : 0} vignette={0.3}><Bedroom up={up} days={0} ring={f > 6 && f < w + 12} person={<Sleeper pose={pose} f={f} />} /><Big text="DAY 1" at={2} x={pick(0.5, 0.74)} y={pick(0.055, 0.1)} size={190} /></Scene>;
};
// 2. the first run
export const RunOne: Shot = ({ start, end }) => {
  const { f, len } = useShot(start, end);
  const r = runCycle(f, { phase: 0.1 }), nb = walkCycle(f, { dir: -1, phase: 0.3 });
  const cam = camAt(f, [[0, { x: 40, y: -100, w: 940, h: 1100 }], [len, { x: 30, y: -50, w: 790, h: 930 }]]), off = usePick()(0, 260);
  return (
    <Scene cam={{ ...cam, x: cam.x + r.dx + off }} vignette={0.3}>
      <Sky k="gold" horizon={-130} sun={[250, -800, 66]} /><Clouds k="gold" y={-980} n={5} />
      <LagosStreet m={MOOD.morning} seed={1} />
      <L>
        <Person look={PEOPLE.zainab} pose={{ ...nb.pose, ...EMO.warm }} x={1050 + nb.dx * 0.8} y={14} s={0.8} frame={f + 9} rim="#FFE0A0" light={1} tint="#FFC078" tintK={0.1} />
        <Car kind="danfo" x={1500 - f * 17} y={196} dir={-1} dist={f * 17} f={f} tint="#FFC078" tintK={0.08} />
        <Person look={TOBI} pose={{ ...r.pose, ...EMO.happy, open: 0.2 }} handL="fist" handR="fist" x={r.dx} y={330} frame={f} rim="#FFE7B0" light={1} />
      </L>
      <Median m={MOOD.morning} />
    </Scene>
  );
};
// 3. day ten: rain on the window, warm bed
export const DayTen: Shot = ({ start, end }) => {
  const { f, at, len } = useShot(start, end), warm = at(cue(2, 'warm'));
  const pose = kfPose(f, [[0, { ...EMO.neutral, lids: 0.6, smile: -0.3, lhx: -40, lhy: -290, rhx: 50, rhy: -250 }], [at(cue(2, 'raining')), { ...EMO.worried, eyeX: 0.9, eyeY: -0.5 }], [warm, { ...EMO.tender, lids: 0.95, lhx: -28, lhy: -300, rhx: 30, rhy: -296, shrug: 0.5 }]]);
  const cam = camAt(f, [[0, { x: 20, y: -520, w: 1080, h: 1260 }], [at(cue(2, 'his')), { x: 10, y: -500, w: 1040, h: 1210 }], [warm, { x: -90, y: -400, w: 900, h: 1060 }], [len, { x: -110, y: -390, w: 860, h: 1010 }]]);
  const pick = usePick(), wide = camAt(f, [[0, { x: 270, y: -430, w: 900, h: 880 }], [at(cue(2, 'his')), { x: 260, y: -420, w: 900, h: 850 }], [warm, { x: 60, y: -330, w: 700, h: 560 }], [len, { x: 40, y: -330, w: 700, h: 530 }]]);
  return <Scene cam={pick(cam, wide)} vignette={0.3}><Bedroom up={0.04} night days={9} ring={f < 30} person={<Sleeper pose={pose} f={f} night />} /><Big text="DAY 10" at={2} out={pick(1e9, warm - 12)} x={pick(0.5, 0.74)} y={pick(0.055, 0.1)} size={190} color="#9FD8FF" /></Scene>;
};
// 4. nobody is watching
export const Nobody: Shot = ({ start, end }) => {
  const { f, at, len } = useShot(start, end), a = at(cue(2, 'is', 1));
  const eye = kf(f, [[0, 0], [6, -1], [a, -1], [a + 6, 1], [len, 0.7]]);
  const pick = usePick(), cam = pick(push(f, len, { x: -250, y: -410, w: 600, h: 720 }, { x: -240, y: -420, w: 480, h: 580 }), push(f, len, { x: -90, y: -440, w: 500, h: 480 }, { x: -110, y: -440, w: 400, h: 390 }));
  return <Scene cam={cam} vignette={0.3}><Bedroom up={0.4} night days={9} person={<Sleeper f={f} night pose={{ ...EMO.worried, open: 0, eyeX: eye, headTilt: 14 + eye * 5, turn: eye * 0.3, lhx: -50, lhy: -220, rhx: 60, rhy: -240 }} />} /></Scene>;
};
// 5. motivation is a balloon, and it goes down
export const Balloon: Shot = ({ start, end }) => {
  const { f, at, len } = useShot(start, end), b = at(cue(3, 'stay'));
  const gone = ramp(f, b, len + 6, E.inOut), lie = ramp(f, b, b + 18, E.inOut), id = 'bln';
  const cam = usePick()(push(f, len, { x: 20, y: -470, w: 1060, h: 1260 }, { x: 0, y: -450, w: 960, h: 1140 }), push(f, len, { x: 90, y: -440, w: 900, h: 860 }, { x: 70, y: -420, w: 900, h: 780 }));
  const col = mix('#FFC12E', '#9A8460', gone * 0.6);
  return (
    <Scene cam={cam} vignette={0.3}>
      <Bedroom up={0.85 - lie * 0.8} night days={9} person={<Sleeper f={f} night pose={blend({ ...EMO.worried, open: 0, eyeX: 0.9, eyeY: -0.6, turn: 0.45, lhx: -40, lhy: -220, rhx: 50, rhy: -220 }, { ...EMO.tender, lids: 0.97, smile: 0.1, turn: 0, rhx: 30, rhy: -290 }, lie)} />}>
        <g transform={`translate(${230 + Math.sin(f / 9) * 12},${-600 + gone * 250}) rotate(${Math.sin(f / 13) * 3 + gone * 24}) scale(${1 - gone * 0.28},${1 - gone * 0.46})`}>
          <defs><radialGradient id={id} cx="36%" cy="28%" r="75%"><stop offset="0" stopColor={mix(col, '#ffffff', 0.55)} /><stop offset="0.35" stopColor={col} /><stop offset="1" stopColor={mix(col, '#7a2a10', 0.5)} /></radialGradient></defs>
          <path d={`M0,176 q${26 + Math.sin(f / 7) * 12},90 -8,180 q-28,80 8,150`} stroke="#FFF4DC" strokeWidth={4} fill="none" opacity={0.85} />
          <path d="M0,170 C-118,112 -186,30 -180,-62 C-172,-170 -84,-214 0,-214 C84,-214 172,-170 180,-62 C186,30 118,112 0,170 Z" fill={`url(#${id})`} stroke={INK} strokeWidth={4} /><path d="M-126,-84 C-118,-140 -84,-170 -48,-180" stroke="#fff" strokeWidth={17} strokeLinecap="round" fill="none" opacity={0.75} /><ellipse cx={-130} cy={-46} rx={8} ry={14} fill="#fff" opacity={0.6} />
          <path d="M-13,168 h26 l11,20 q-24,9 -48,0 Z" fill={mix(col, '#7a2a10', 0.3)} stroke={INK} strokeWidth={3.4} />{gone > 0.2 && [-70, -20, 40, 90].map((x) => <path key={x} d={`M${x},120 q${-x * 0.2},-40 ${-x * 0.1},-84`} stroke="#7a4a20" strokeWidth={4} fill="none" opacity={gone * 0.5} />)}
          <text y={-6} textAnchor="middle" fontFamily={TITLE_FONT} fontSize={43} fill="#4A1E10">MOTIVATION</text>
        </g>
      </Bedroom>
    </Scene>
  );
};
// 6. insert: the laces
export const Shoes: Shot = ({ start, end }) => {
  const { f, at, len } = useShot(start, end);
  const k = ramp(f, at(cue(4, 'ties')), at(cue(4, 'shoes')) + 4, E.back), pick = usePick(), cam = pick(push(f, len, { x: 40, y: -270, w: 900, h: 1080 }, { x: 40, y: -270, w: 760, h: 920 }), push(f, len, { x: -300, y: -250, w: 900, h: 820 }, { x: -270, y: -240, w: 900, h: 720 }));
  const skin = TOBI.skin!, dk = mix(skin, '#2a0d14', 0.6);
  const hand = (s: number) => { const gx = -12 + s * (74 + k * 64) + s * 62, gy = -262 - k * 4 - 74, sx = -12 + s * 470, sy = -960, a = s > 0 ? 130 : 50, d = `M${sx},${sy} C${sx - s * 10},-740 ${gx + s * 130},${gy - 170} ${gx + s * 8},${gy - 10}`; return (
    <g key={s}>
      <path d={d} stroke={INK} strokeWidth={128} fill="none" strokeLinecap="butt" /><path d={d} stroke={s > 0 ? '#E8642C' : '#B84A24'} strokeWidth={120} fill="none" /><path d={d} stroke={s > 0 ? '#F58A50' : '#D05A2C'} strokeWidth={34} fill="none" transform="translate(-22,0)" opacity={0.7} />
      <g transform={`translate(${gx},${gy}) rotate(${a})`}><rect x={-34} y={-62} width={44} height={124} rx={16} fill={s > 0 ? '#C8521F' : '#9A3D1C'} stroke={INK} strokeWidth={4} /><g transform="translate(22,0) scale(3.5)"><Hand kind="hold" skin={s > 0 ? skin : mix(skin, '#1c0a2a', 0.2)} line={dk} ang={0} v={s > 0 ? 1 : -1} /></g></g>
    </g>); };
  return (
    <Scene cam={cam} vignette={0.3}>
      <L p={0.5}><Grad x={-2400} y={-2400} w={4800} h={2400} stops={[[0, '#1C2550'], [1, '#3D4F8A']]} /><Glow x={-260} y={-560} r={820} color="#7FA8FF" o={0.45} /><rect x={-2400} y={-84} width={4800} height={84} fill="#A9A6BC" stroke={INK} strokeWidth={4} /></L>
      <L>
        <rect x={-2400} y={0} width={4800} height={1600} fill="#4A4264" />{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${-1400 + i * 210},0 L${(-1400 + i * 210) * 1.9},800`} stroke="#1a0a2a" strokeWidth={4} opacity={0.3} />)}<Grad x={-2400} y={0} w={4800} h={120} stops={[[0, '#1a0a2a', 0.5], [1, '#1a0a2a', 0]]} />
        <Sneaker x={-40} y={40} foot bow={k}>
          <path d="M-176,-200 C-186,-420 -196,-620 -206,-1300 L60,-1300 C50,-640 30,-440 26,-210 Z" fill={skin} stroke={dk} strokeWidth={6} /><path d="M-60,-1300 C-60,-640 -70,-440 -70,-300" stroke={mix(skin, '#ffd2a0', 0.4)} strokeWidth={34} fill="none" opacity={0.35} /><path d="M-176,-200 C-186,-420 -196,-620 -206,-1300 L-150,-1300 C-140,-620 -134,-420 -124,-200 Z" fill="#1c0a2a" opacity={0.3} />
          <path d="M-182,-196 L-186,-352 Q-80,-322 32,-352 L28,-190 Z" fill="#F7F3EA" stroke={INK} strokeWidth={5} /><path d="M-180,-326 Q-80,-296 30,-326 M-180,-306 Q-80,-276 30,-306" stroke="#E8642C" strokeWidth={8} fill="none" />
        </Sneaker>
        {[-1, 1].map(hand)}
      </L>
      <Tag text="Discipline" at={2} x={pick(0.5, 0.2)} y={pick(0.1, 0.42)} size={76} />
    </Scene>
  );
};
// 7. out in the rain, a danfo goes by
export const RunRain: Shot = ({ start, end }) => {
  const { f, len } = useShot(start, end), r = runCycle(f + 4, { cps: 1.55 }), m = MOOD.rain;
  const cam = camAt(f, [[0, { x: 60, y: -120, w: 1000, h: 1170 }], [len, { x: 50, y: -50, w: 800, h: 940 }]]), off = usePick()(0, 260), cx = r.dx - 1900 + f * 92;
  return (
    <Scene cam={{ ...cam, x: cam.x + r.dx + off }} vignette={0.3}>
      <Sky k="storm" horizon={-130} /><Clouds k="storm" y={-900} n={7} />
      <LagosStreet m={m} seed={3} stalls={false} />
      <L>
        <Car kind="danfo" x={cx} y={196} dist={cx} f={f} lights wet tint={m.tint} tintK={0.3} sky="#5C8CA8" />
        <Person look={RAINY} pose={{ ...r.pose, ...EMO.determined, open: 0.16 }} handL="fist" handR="fist" x={r.dx} y={330} frame={f} rim="#A6ECF4" light={1} tint="#173E66" tintK={0.2} wet={1} />
        {[3, 13, 23, 33].map((a) => <Splash key={a} x={r.dx + 20 - (f - a) * 16} y={334} at={a} s={0.34} n={18} />)}
      </L>
      <Median m={m} />
      <Rain amount={1.1} />
    </Scene>
  );
};
// 8. the meaning: a promise to yourself
export const Promise_: Shot = ({ start, end }) => {
  const { f, at, len } = useShot(start, end), pr = at(cue(5, 'promise')), y = at(cue(5, 'yourself'));
  const pose = kfPose(f, [[0, { ...EMO.warm, turn: 0.2 }], [pr - 6, { ...EMO.warm }], [pr + 5, { ...EMO.proud, ...G.chest, turn: 0 }, E.back], [y + 6, { ...EMO.warm, lids: 1, headY: 5 }], [y + 20, { lids: 0.14, headY: 0 }]]);
  const pick = usePick(), cam = pick(push(f, len, { x: 0, y: -430, w: 900, h: 1080 }, { x: 0, y: -450, w: 680, h: 820 }), push(f, len, { x: -250, y: -370, w: 700, h: 720 }, { x: -190, y: -390, w: 600, h: 560 }));
  return (
    <Scene cam={cam} vignette={0.3}>
      <Sky k="dawn" horizon={-130} sun={[0, -560, 90]} /><Clouds k="dawn" y={-980} n={5} /><LagosStreet m={MOOD.dawn} seed={1} />
      <L><Person look={TOBI} pose={pose} x={0} y={50} s={1.04} frame={f} rim="#FFD9A8" light={1} tint="#E58E86" tintK={0.06} /></L>
      <Big text="DISCIPLINE" at={2} x={pick(0.5, 0.3)} y={pick(0.06, 0.3)} size={pick(230, 165)} /><Tag text="A promise to yourself" at={pr} x={pick(0.5, 0.3)} y={pick(0.205, 0.55)} size={pick(58, 46)} />
    </Scene>
  );
};
// 9. tired, and he still does it
export const Anyway: Shot = ({ start, end }) => {
  const { f, at, len } = useShot(start, end), stop = at(cue(5, 'it')) - 2, g = Math.min(f, stop), r = runCycle(g, { cps: 1.2 }), k = ramp(f, stop, stop + 12, E.soft);
  const tired: P = { ...r.pose, ...EMO.worried, sweat: 1, lids: 0.4, headTilt: 6, lean: 13, open: 0.3 }, win: P = { ...STAND, ...EMO.happy, ...G.cheer, sweat: 0, hipY: -Math.abs(Math.sin(Math.max(0, f - stop - 12) / 5)) * 8 };
  const cam = camAt(f, [[0, { x: 40, y: -90, w: 900, h: 1060 }], [stop, { x: 20, y: -40, w: 760, h: 900 }], [len, { x: 0, y: -90, w: 880, h: 1030 }]]), dx = r.dx + k * 46, cr = 1300 - f * 33, pick = usePick(), off = pick(0, 200);
  return (
    <Scene cam={{ ...cam, x: cam.x + dx + off }} vignette={0.3}>
      <Sky k="clear" horizon={-130} sun={[130, -760, 80]} /><Clouds k="clear" y={-980} n={5} /><LagosStreet m={{ ...MOOD.morning, tint: '#F59A72', k: 0.16 }} seed={2} />
      <L>
        {[{ l: PEOPLE.ada, x: -120, p: 0.1 }, { l: PEOPLE.emeka, x: 980, p: 0.55 }].map(({ l, x, p }) => { const w = walkCycle(f, { cps: 0.9, phase: p }); return <Person key={x} look={l} pose={{ ...w.pose, ...EMO.warm }} x={x + w.dx * 0.8} y={14} s={0.8} frame={f + x + 200} rim="#FFE0A0" light={1} tint="#F59A72" tintK={0.1} />; })}
        <Car kind="sedan" x={cr} y={196} dir={-1} dist={f * 33} f={f} color="#1F7F86" tint="#F59A72" tintK={0.08} />
        <Person look={TOBI} pose={blend(tired, win, k)} handL="fist" handR="fist" x={dx} y={330} frame={f} rim="#FFE7B0" light={1} />
      </L>
      <Median m={{ ...MOOD.morning, tint: '#F59A72', k: 0.16 }} />
      <Motes n={24} color="#FFF3B0" o={k} /><Stamp text="DO IT ANYWAY" at={stop + 6} x={pick(0.5, 0.72)} y={pick(0.16, 0.34)} />
    </Scene>
  );
};
