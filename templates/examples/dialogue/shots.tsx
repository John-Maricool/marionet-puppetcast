// A conversation, to see people talk: Ada and Tobi, the morning after the rain.
import React from 'react';
import { E, P, kfPose } from '../engine/core';
import { Shot, cue, pe, useShot } from '../engine/time';
import { L, Scene } from '../engine/stage';
import { Clouds, Sky } from '../engine/nature';
import { PEOPLE, PLook, Person } from '../engine/Person';
import { walkCycle } from '../engine/motion';
import { speak } from '../engine/lipsync';
import { LagosStreet, MOOD, Median } from '../engine/lagos';
import { EMO } from '../engine/acting';
import { Stamp } from '../engine/text';
import { push } from './common';

const M = MOOD.morning, TOBI = PEOPLE.tobi, ADA: PLook = PEOPLE.ada;
const ADA_SAYS = [1, 3, 5], TOBI_SAYS = [2, 4];
const Street: React.FC<{ children: React.ReactNode; f: number; seed?: number }> = ({ children, f, seed = 1}) => (
  <><Sky k="gold" horizon={-130} sun={[250, -800, 66]} /><Clouds k="gold" y={-980} n={5} /><LagosStreet m={M} seed={seed} />
    <L>{children}</L></>
);
const common = (f: number) => ({ frame: f, rim: '#FFE7B0', light: 1 as const, s: 1 });

// 1. two of them
export const Meet: Shot = ({ start, end }) => {
  const { f, at, len } = useShot(start, end), ran = at(cue(1, 'ran')), hv = at(cue(1, 'heavy'));
  const ada = kfPose(f, [[0, { ...EMO.shocked, open: 0, turn: 0.45, rhx: 60, rhy: -220, lhx: -60, lhy: -210 }], [ran, { rhx: 110, rhy: -300 }, E.back], [hv, { rhx: 96, rhy: -380, lhx: -96, lhy: -370 }, E.back], [len, { rhx: 100, rhy: -350, lhx: -100, lhy: -340 }]]);
  return <Scene cam={push(f, len, { x: 0, y: 20, w: 660, h: 760 }, { x: 0, y: 10, w: 580, h: 660 })} vignette={0.36}><Street f={f}>
    <Person {...common(f)} look={ADA} x={-135} y={330} pose={{ ...ada, ...speak(f, start, ADA_SAYS) }} handR="open" handL="open" />
    <Person {...common(f + 40)} look={TOBI} x={135} y={330} pose={{ ...EMO.warm, turn: -0.45, eyeX: -0.5, ...speak(f, start, TOBI_SAYS) }} /></Street><Median m={M} /></Scene>;
};
// 2. Tobi, close
export const TobiBed: Shot = ({ start, end }) => {
  const { f, at, len } = useShot(start, end), b = at(cue(2, 'begging')), s = at(cue(2, 'stay'));
  const pose = kfPose(f, [[0, { ...EMO.warm, turn: -0.35, eyeX: -0.4 }], [at(cue(2, 'my')), { turn: -0.15, eyeX: 0.3, eyeY: -0.4 }], [b, { ...EMO.happy, open: 0, smile: 0.45, rhx: 122, rhy: -318, lhx: -122, lhy: -318, shrug: 0.5, turn: -0.3, eyeX: -0.4, eyeY: 0 }, E.back], [s + 8, { shrug: 0 }]]);
  return <Scene cam={push(f, len, { x: 10, y: -392, w: 350, h: 400 }, { x: 0, y: -396, w: 300, h: 350 })} vignette={0.4}><Street f={f} seed={2}><Person {...common(f)} look={TOBI} x={0} y={50} handL="open" handR="open" pose={{ ...pose, ...speak(f, start, TOBI_SAYS) }} /></Street></Scene>;
};
// 3. Ada asks
export const AdaAsks: Shot = ({ start, end }) => {
  const { f, at, len } = useShot(start, end), m = at(cue(3, 'motivation'));
  const pose = kfPose(f, [[0, { ...EMO.neutral, turn: 0.35, eyeX: 0.4, browUp: 4 }], [m - 2, { headTilt: 7, browUp: 9, browIn: 0, rhx: 120, rhy: -340, smile: 0.2 }, E.back], [len, { headTilt: 9 }]]);
  return <Scene cam={push(f, len, { x: 14, y: -392, w: 340, h: 400 }, { x: 14, y: -398, w: 290, h: 340 })} vignette={0.4}><Street f={f} seed={3}><Person {...common(f)} look={ADA} x={0} y={50} handR="open" pose={{ ...pose, ...speak(f, start, ADA_SAYS) }} /></Street></Scene>;
};
// 4. Tobi from the side, face to face
export const TobiNo: Shot = ({ start, end }) => {
  const { f, len } = useShot(start, end);
  return <Scene cam={push(f, len, { x: 0, y: -404, w: 340, h: 400 }, { x: 0, y: -408, w: 310, h: 360 })} vignette={0.4}><Street f={f} seed={1}>
    <Person {...common(f)} look={ADA} x={-92} y={50} pose={{ ...EMO.neutral, browUp: 4, turn: 0.9, ...speak(f, start, ADA_SAYS) }} />
    <Person {...common(f + 30)} look={TOBI} x={92} y={50} pose={{ ...EMO.warm, smile: 0.1, turn: -0.9, ...speak(f, start, TOBI_SAYS) }} /></Street></Scene>;
};
// 5. the line that matters
export const TobiLine: Shot = ({ start, end }) => {
  const { f, at, len } = useShot(start, end), w = at(cue(4, 'woke'));
  const pose = kfPose(f, [[0, { ...EMO.proud, open: 0, turn: -0.1, smile: 0.15, rhx: 92, rhy: -350 }], [w, { rhx: 88, rhy: -385, smile: 0.35, headY: -3 }, E.back], [len, { smile: 0.6 }]]);
  return <Scene cam={push(f, len, { x: 0, y: -404, w: 300, h: 350 }, { x: 0, y: -416, w: 236, h: 280 })} vignette={0.46}><Street f={f} seed={2}><Person {...common(f)} look={TOBI} x={0} y={50} handR="point" pose={{ ...pose, ...speak(f, start, TOBI_SAYS) }} /></Street></Scene>;
};
// 6. Ada decides, then they walk on
export const Wow: Shot = ({ start, end }) => {
  const { f, at, len } = useShot(start, end), o = at(cue(5, 'okay')), five = at(cue(5, 'five'));
  const pose = kfPose(f, [[0, { ...EMO.warm, turn: 0.3, eyeX: 0.4, browUp: 8 }], [o, { ...EMO.happy, open: 0, smile: 0.5, turn: 0.3, eyeX: 0.4 }], [five, { ...EMO.determined, smile: 0.4, browIn: 2, rhx: 130, rhy: -350 }, E.back], [len, {}]]);
  return <Scene cam={push(f, len, { x: 14, y: -392, w: 330, h: 400 }, { x: 14, y: -398, w: 290, h: 340 })} vignette={0.4}><Street f={f} seed={3}><Person {...common(f)} look={ADA} x={0} y={50} handR="open" pose={{ ...pose, ...speak(f, start, ADA_SAYS) }} /></Street></Scene>;
};
export const WaitForMe: Shot = ({ start, end }) => {
  const { f, at, len } = useShot(start, end), w = walkCycle(f, { cps: 1.05 }), v = walkCycle(f, { cps: 1.05, phase: 0.45 });
  const a: P = { ...w.pose, ...EMO.happy, open: 0, ...speak(f, start, ADA_SAYS) }, b: P = { ...v.pose, ...EMO.happy, open: 0, ...speak(f, start, TOBI_SAYS) };
  return <Scene cam={{ ...push(f, len, { x: 0, y: 30, w: 640, h: 740 }, { x: 0, y: 24, w: 590, h: 680 }), x: w.dx }} vignette={0.36}><Street f={f} seed={1}>
    <Person {...common(f)} look={ADA} x={-125 + w.dx} y={330} pose={a} /><Person {...common(f)} look={TOBI} x={125 + w.dx} y={330} pose={b} /></Street><Median m={M} /><Stamp text="5:00 AM" at={at(pe(5)) + 3} y={0.17} color="#1F7A4B" /></Scene>;
};
