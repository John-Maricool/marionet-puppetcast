// This story's shots. One placeholder so a new video renders straight away.
import React from 'react';
import { Shot, useShot } from '../engine/time';
import { L, Scene } from '../engine/stage';
import { Clouds, Sky } from '../engine/nature';
import { Ground } from '../engine/sets';
import { Puppet } from '../engine/Puppet';
import { EMO } from '../engine/acting';
import { CAST } from '../engine/cast';
import { push } from './common';

export const Opening: Shot = ({ start, end }) => {
  const { f, len } = useShot(start, end);
  const cam = push(f, len, { x: 0, y: -400, w: 900, h: 1100 }, { x: 0, y: -360, w: 760, h: 940 });
  return (
    <Scene cam={cam}>
      <Sky k="morning" horizon={-250} />
      <Clouds k="morning" y={-860} n={5} />
      <L><Ground y={0} /><Puppet look={CAST.isaac} pose={EMO.warm} x={0} y={40} frame={f} rim="#FFE0A0" /></L>
    </Scene>
  );
};
