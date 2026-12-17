// The film: every shot in order. A shot runs from its start to the next shot's start.
// Starts come from the voice: ps(n) = where part n starts, cue(n, 'word') = where that word is spoken.
// Replace the placeholder shot with this story's own. The finished demo film is in the skill folder,
// templates/remotion/src/film/, as the worked example.
import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { END, Shot, ps } from '../engine/time';
import { Captions, Mark, Wipes } from '../engine/text';
import { Opening } from './shots';

const F = (s: number) => Math.round(s * 30);
export const LIST: [Shot, number][] = [
  [Opening, 0],
];

// cuts that get the slanted black and orange sweep (seconds): a change of time or place, 2 to 4 a minute
const WIPES: number[] = [];

export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: '#101226' }}>
    {LIST.map(([S, a], i) => { const b = i + 1 < LIST.length ? LIST[i + 1][1] : END; return <Sequence key={i} from={F(a)} durationInFrames={Math.max(1, F(b) - F(a))} name={(S as any).name}><S start={a} end={b} /></Sequence>; })}
    <Wipes at={WIPES} />
    <Mark />
    <Captions />
  </AbsoluteFill>
);
