// The brand on one page: setup.sh preview NAME draws it, so a channel owner can say yes before any film is made.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { L, Scene, usePick } from '../engine/stage';
import { Clouds, Sky } from '../engine/nature';
import { LagosStreet, MOOD, Median } from '../engine/lagos';
import { Car } from '../engine/vehicles';
import { PEOPLE, Person } from '../engine/Person';
import { EMO, G } from '../engine/acting';
import { Big, Captions, Mark, NameCard, Stamp, Tag } from '../engine/text';
export const BrandCard: React.FC = () => {
  const f = useCurrentFrame(), pick = usePick(), m = MOOD.morning;
  return <><Scene cam={pick({ x: 30, y: -100, w: 900, h: 1060 }, { x: 0, y: -100, w: 1100, h: 900 })} vignette={0.3}>
    <Sky k="gold" horizon={-130} sun={[250, -800, 66]} /><Clouds k="gold" y={-980} n={5} /><LagosStreet m={m} seed={1} />
    <L><Car kind="danfo" x={pick(620, 760)} y={196} f={f} tint={m.tint} tintK={0.08} /><Person look={PEOPLE.tobi} pose={{ ...EMO.happy, ...G.raise }} handR="open" x={-70} y={330} frame={f} rim="#FFE7B0" light={1} /></L><Median m={m} />
    <Big text="TITLE" at={0} x={pick(0.5, 0.24)} y={0.1} size={pick(190, 150)} /><Tag text="A label" at={0} x={pick(0.5, 0.24)} y={pick(0.245, 0.34)} /><NameCard name="Name" sub="who this is" at={0} x={pick(0.76, 0.8)} y={pick(0.29, 0.1)} /><Stamp text="THE POINT" at={0} x={pick(0.5, 0.76)} y={pick(0.64, 0.6)} size={pick(96, 90)} />
  </Scene><Mark /><Captions /></>;
};
