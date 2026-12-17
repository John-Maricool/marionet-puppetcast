// The whole cast with every emotion, to check looks after changing the rig. npx remotion still CastTest
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Puppet } from '../engine/Puppet';
import { EMO, run, walk } from '../engine/acting';
import { CAST, crowd } from '../engine/cast';
import { L, Scene } from '../engine/stage';
import { Sky } from '../engine/nature';
import { Ground } from '../engine/sets';

export const CastTest: React.FC = () => {
  const f = useCurrentFrame();
  const emos = ['proud', 'scared', 'grieving', 'determined', 'happy', 'worried', 'shocked', 'tender'];
  return (
    <Scene cam={{ x: 0, y: -520, w: 1360, h: 1900 }}>
      <Sky k="morning" />
      <L><Ground y={0} />
        {emos.map((e, i) => <Puppet key={e} look={CAST[['isaac', 'cora', 'joseph', 'isaac'][i % 4]]} pose={EMO[e]} x={-495 + (i % 4) * 330} y={-1050 + Math.floor(i / 4) * 560} frame={f} rim="#FFE0A0" />)}
        {['girlA', 'girlB', 'girlC'].map((g, i) => <Puppet key={g} look={CAST[g]} pose={EMO.happy} x={-520 + i * 190} y={60} frame={f} rim="#FFE0A0" />)}
        <Puppet look={crowd(0)} pose={walk(f).pose} x={120} y={60} frame={f} rim="#FFE0A0" />
        <Puppet look={crowd(3)} pose={{ ...run(f).pose, ...EMO.scared }} x={440} y={60} frame={f} rim="#FFE0A0" />
        {[0, 1, 2, 3].map((i) => <Puppet key={i} look={crowd(i + 4)} pose={EMO.neutral} x={-460 + i * 310} y={640} frame={f} rim="#FFE0A0" />)}
      </L>
    </Scene>
  );
};
