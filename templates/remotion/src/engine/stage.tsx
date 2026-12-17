// The stage: one SVG the size of the video (1080x1920 or 1920x1080) with a camera over a world, and parallax layers.
// World units: the ground is y = 0, up is negative. A shot names WHAT it looks at (a box: centre x, y, width, height);
// the camera fits that box into whatever frame is being rendered, so the same shot works vertical and horizontal.
import React, { createContext, useContext, useId } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { noise } from './core';
import theme from '../theme.json';

export type Cam = { x: number; y: number; w: number; h: number; r?: number };
type Ctx = { W: number; H: number; portrait: boolean; cx: number; cy: number; z: number; r: number; R: number; ax: number; ay: number };
const CamCtx = createContext<Ctx>(null as any);
export const useStage = () => useContext(CamCtx);
const REF = { x: 0, y: -380 };

export const useAspect = () => { const { width: W, height: H } = useVideoConfig(); return { W, H, portrait: H > W }; };

/** one value for the vertical film, another for 16:9: const pick = usePick(); cam={pick({x:0,...}, {x:200,...})} */
export const usePick = () => { const { portrait } = useAspect(); return <T,>(tall: T, wide: T): T => (portrait ? tall : wide); };

export const Scene: React.FC<{ cam: Cam; shake?: number; children: React.ReactNode; vignette?: number; ay?: number; grade?: React.ReactNode }> = ({ cam, shake = 0, children, vignette = 0.3, ay, grade }) => {
  const f = useCurrentFrame();
  const { W, H, portrait } = useAspect();
  // 16:9 has no spare height under the box, so it gets a little more room and looks a little lower: feet stay in frame
  const bh = portrait ? cam.h : cam.h * 1.14;
  const z = Math.min(W / cam.w, H / bh);
  const R = Math.min(W / 900, H / 1100);
  const cx = cam.x + (shake ? noise(f * 0.85, 3) * shake : 0), cy = cam.y + (portrait ? 0 : cam.h * 0.065) + (shake ? noise(f * 0.85, 9) * shake : 0);
  const r = (cam.r || 0) + (shake ? noise(f * 0.7, 21) * shake * 0.05 : 0);
  const v: Ctx = { W, H, portrait, cx, cy, z, r, R, ax: W / 2, ay: H * (ay ?? (portrait ? 0.44 : 0.47)) };
  const id = useId().replace(/:/g, '');
  const kids = React.Children.toArray(children) as any[];
  const isHud = (c: any) => !!c?.type?.hud;
  return (
    <AbsoluteFill style={{ background: '#101226' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <CamCtx.Provider value={v}>{kids.filter((c) => !isHud(c))}{grade}</CamCtx.Provider>
        {vignette > 0 && <>
          <defs><radialGradient id={`${id}v`} cx="50%" cy="46%" r="75%"><stop offset="0.55" stopColor="#08080c" stopOpacity="0" /><stop offset="1" stopColor="#08080c" stopOpacity="1" /></radialGradient></defs>
          <rect width={W} height={H} fill={`url(#${id}v)`} opacity={vignette} />
        </>}
      </svg>
      {/* paper grain: off by default, the picture stays clean and sharp at every size. theme.json "grain": 0.34 brings it back */}
      {(theme as any).grain > 0 && <Img src={staticFile('grain.png')} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'soft-light', opacity: (theme as any).grain }} />}
      {kids.filter(isHud)}
    </AbsoluteFill>
  );
};

// A depth layer. p = how much it follows the camera: 0 sky, 0.2 far hills, 0.5 middle, 1 the actors, 1.35 foreground.
export const L: React.FC<{ p?: number; blur?: number; o?: number; children: React.ReactNode }> = ({ p = 1, blur = 0, o = 1, children }) => {
  const s = useStage();
  const zk = Math.pow(s.z, p) * Math.pow(s.R, 1 - p);
  const ex = REF.x + (s.cx - REF.x) * p, ey = REF.y + (s.cy - REF.y) * p;
  return (
    <g transform={`rotate(${(s.r * p).toFixed(3)} ${s.W / 2} ${s.H / 2}) translate(${(s.ax - ex * zk).toFixed(2)},${(s.ay - ey * zk).toFixed(2)}) scale(${zk.toFixed(4)})`} opacity={o} style={blur ? { filter: `blur(${blur}px)` } : undefined}>
      {children}
    </g>
  );
};

// a flat colour wash over the whole picture: lighting (night, dusk, memory)
export const Wash: React.FC<{ color: string; o?: number; mode?: 'multiply' | 'screen' | 'soft-light' | 'overlay' | 'normal' }> = ({ color, o = 0.3, mode = 'multiply' }) => {
  const { W, H } = useStage();
  return <rect width={W} height={H} fill={color} opacity={o} style={{ mixBlendMode: mode }} />;
};
// soft glow anywhere (world or screen)
export const Glow: React.FC<{ x: number; y: number; r: number; ry?: number; color: string; o?: number; blend?: 'screen' | 'normal' | 'soft-light' }> = ({ x, y, r, ry, color, o = 0.6, blend = 'screen' }) => {
  const id = useId().replace(/:/g, '');
  return (
    <g style={{ mixBlendMode: blend }}>
      <defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity="1" /><stop offset="0.45" stopColor={color} stopOpacity="0.45" /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient></defs>
      <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#${id})`} opacity={o} />
    </g>
  );
};
// vertical gradient rectangle in the current coordinate space
export const Grad: React.FC<{ x: number; y: number; w: number; h: number; stops: [number, string, number?][]; o?: number; rx?: number }> = ({ x, y, w, h, stops, o = 1, rx = 0 }) => {
  const id = useId().replace(/:/g, '');
  return (
    <g>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">{stops.map(([k, c, a], i) => <stop key={i} offset={k} stopColor={c} stopOpacity={a ?? 1} />)}</linearGradient></defs>
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={`url(#${id})`} opacity={o} />
    </g>
  );
};
