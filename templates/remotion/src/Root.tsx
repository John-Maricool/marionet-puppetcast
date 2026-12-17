import React from 'react';
import { Composition } from 'remotion';
import { BrandCard } from './film/BrandCard';
import { CastTest } from './film/CastTest';
import { Video } from './film/Video';
import TL from './timeline.json';

// Short = 1080x1920, Long = 1920x1080: the same film, the camera adapts. BrandTall and BrandWide = the brand on one page, CastTest = the cast sheet.
export const Root = () => <>
  <Composition id="Short" component={Video} durationInFrames={Math.ceil((TL as any).end * 30)} fps={30} width={1080} height={1920} />
  <Composition id="Long" component={Video} durationInFrames={Math.ceil((TL as any).end * 30)} fps={30} width={1920} height={1080} />
  <Composition id="BrandTall" component={BrandCard} durationInFrames={90} fps={30} width={1080} height={1920} />
  <Composition id="BrandWide" component={BrandCard} durationInFrames={90} fps={30} width={1920} height={1080} />
  <Composition id="CastTest" component={CastTest} durationInFrames={90} fps={30} width={1080} height={1920} />
</>;
