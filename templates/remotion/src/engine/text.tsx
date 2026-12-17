// Everything written on screen, drawn in the brand of this video (src/theme.json, made from brands/<name>/brand.json).
//   titles:    strings (come down like a marionette) | drop | slide | pop        subtitles: thread | box | clean
// All sizes assume the short side of the frame is 1080 px, which is true for 1080x1920 and 1920x1080.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/fonts';
import { E, clamp } from './core';
import { PARTS, Word } from './time';
import theme from '../theme.json';

const T = theme as any;
// Fonts come from public/brand (scripts/brand.py puts them there), so a render never needs the network.
const EXT = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0';
for (const f of (T.fontFiles || []) as { family: string; file: string; weight: string; ext?: boolean }[]) loadFont({ family: f.family, url: staticFile('brand/' + f.file), weight: f.weight, ...(f.ext ? { unicodeRange: EXT } : {}) });
export const CAP = `'${T.fonts?.text || 'Sora'}', sans-serif`, DISP = `'${T.fonts?.title || 'Oxanium'}', sans-serif`, SERIF = CAP;
export const ACCENT: string = T.accent || '#FF6A1A', INK: string = T.ink || '#0E0E13', PAPER: string = T.paper || '#FFFFFF';
const dark = (h: string) => { const n = parseInt(h.slice(1, 7), 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 < 120; };
const useBox = () => { const f = useCurrentFrame(), { width: W, height: H } = useVideoConfig(); return { f, W, H, portrait: H > W }; };

// ---------- subtitles
export type Chunk = { words: Word[]; s: number; e: number };
/** short phrases that fit on one line, never across a full stop; a comma ends one only when the line is already half full */
export const chunks = (maxWords: number, maxLen: number): Chunk[] => {
  const out: Chunk[] = [], all = PARTS.flatMap((p) => p.words.map((w, i) => ({ ...w, t: w.t.replace(/^(?:[A-Z]\.){2,}$/, (a) => a + (/^[a-z]/.test(p.words[i + 1]?.t || '') ? ' ' : '.')).replace(/^(?:[A-Z]\.){2,}/, (a) => a.replace(/\./g, '')).trim() })));   // spoken "A.I." reads "AI", and still ends a sentence
  let cur: Word[] = [];
  all.forEach((w, i) => {
    cur.push(w);
    const next = all[i + 1], len = cur.map((x) => x.t).join(' ').length;
    const stop = /[.!?]$/.test(w.t) || (/[,;:]$/.test(w.t) && len > maxLen * 0.45);
    const over = next && (len + 1 + next.t.length > maxLen || cur.length >= maxWords), gap = next && next.s - w.e > 0.45;
    if (!next || stop || over || gap) { out.push({ words: cur, s: cur[0].s, e: w.e }); cur = []; }
  });
  // no lonely last word: a short single word goes back to the line it belongs to
  for (let i = out.length - 1; i > 0; i--) { const c = out[i], p = out[i - 1], l = p.words[p.words.length - 1]; if (c.words.length === 1 && c.words[0].t.length < 6 && !/[.!?]$/.test(l.t) && c.s - l.e < 0.45 && p.words.map((x) => x.t).join(' ').length + c.words[0].t.length + 1 <= maxLen + 4) { p.words.push(c.words[0]); p.e = c.e; out.splice(i, 1); } }
  out.forEach((c, i) => { c.e = i + 1 < out.length ? Math.min(out[i + 1].s - 0.04, c.e + 0.6) : c.e + 0.6; });
  return out;
};
const TALL = chunks(...((T.captions?.tall || [4, 21]) as [number, number])), WIDE = chunks(...((T.captions?.wide || [8, 42]) as [number, number]));

export const Captions: React.FC = () => {
  const { f, H, portrait } = useBox(), t = f / 30, style: 'thread' | 'box' | 'clean' = T.subtitles || 'thread';
  const c = (portrait ? TALL : WIDE).find((x) => t >= x.s - 0.06 && t < x.e);
  const size = (portrait ? 74 : 58) * (style === 'clean' ? 0.86 : 1), inn = c ? clamp((t - c.s + 0.06) / 0.12) : 0, last = c ? c.words[c.words.length - 1].e : 1, onAccent = dark(ACCENT) ? PAPER : INK;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {style !== 'box' && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: portrait ? '40%' : '34%', background: 'linear-gradient(to bottom, rgba(8,8,12,0), rgba(8,8,12,0.5) 45%, rgba(8,8,12,0.62))' }} />}
      {c && <div style={{ position: 'absolute', left: 36, right: 36, top: H * (portrait ? 0.742 : 0.83), textAlign: 'center', opacity: inn }}>
        <div style={{ display: 'inline-block', position: 'relative', paddingBottom: style === 'thread' ? size * 0.2 : 0, ...(style === 'box' ? { background: INK, borderRadius: size * 0.28, padding: `${size * 0.14}px ${size * 0.24}px` } : {}) }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: size * (style === 'box' ? 0.04 : 0.27), fontFamily: CAP, fontWeight: style === 'clean' ? 600 : 800, fontSize: size, lineHeight: 1.2, letterSpacing: -size * 0.02, whiteSpace: 'nowrap' }}>
            {c.words.map((w, i) => {
              const said = clamp((t - w.s + 0.05) / 0.1), on = said > 0 && (i === c.words.length - 1 ? t < w.e + 0.25 : t < c.words[i + 1].s - 0.05), word = w.t.replace(/[.,;:]+$/, '');
              if (style === 'clean') return <span key={i} style={{ color: PAPER, textShadow: '0 3px 14px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.8)' }}>{w.t}</span>;
              if (style === 'box') return <span key={i} style={{ display: 'inline-block', padding: `0 ${size * 0.14}px`, borderRadius: size * 0.18, color: on ? onAccent : PAPER, background: on ? ACCENT : 'transparent' }}>{word}</span>;
              return <span key={i} style={{ display: 'inline-block', color: on ? ACCENT : PAPER, opacity: 0.42 + 0.58 * said, transform: `translateY(${(1 - E.out(said)) * size * 0.14}px)`, WebkitTextStroke: `${size * 0.11}px ${INK}`, paintOrder: 'stroke fill', textShadow: '0 4px 22px rgba(0,0,0,0.55)' }}>{word}</span>;
            })}
          </div>
          {/* the thread that runs under the line as it is spoken */}
          {style === 'thread' && <div style={{ position: 'absolute', left: 0, bottom: 0, height: size * 0.075, width: `${clamp((t - c.s) / Math.max(0.2, last - c.s)) * 100}%`, background: ACCENT, borderRadius: size }} />}
        </div>
      </div>}
    </AbsoluteFill>
  );
};

// ---------- things that hang on strings
const TITLES: 'strings' | 'drop' | 'slide' | 'pop' = T.titles || 'strings';
/** how every title arrives and leaves. strings: comes down on two strings, swings and settles; pulled back up at `out` */
const Hang: React.FC<{ at: number; out: number; left: number; top: number; gap?: number; children: React.ReactNode }> = ({ at, out, left, top, gap = 0.3, children }) => {
  const { f, H } = useBox(), d = f - at;
  if (d < 0 || f > out + 9) return null;
  if (TITLES === 'slide' || TITLES === 'pop') {
    const k = E.out(clamp(d / 10)), o = clamp((f - out) / 7);
    return <div style={{ position: 'absolute', left, top, transform: TITLES === 'slide' ? `translate(-50%,0) translateX(${-(1 - k) * (left + 900) - o * (left + 900)}px)` : `translate(-50%,0) scale(${(d < 6 ? (d / 6) * 1.08 : 1.08 - 0.08 * clamp((d - 6) / 4)) * (1 - o)})` }}>{children}</div>;
  }
  const down = d < 12 ? 1 - Math.pow(1 - d / 12, 3) * (1 - 0.1 * Math.sin((d / 12) * Math.PI)) : 1, drop = (1 - down) * -(top + H * 0.3) + Math.exp(-d / 7) * Math.sin(d / 2.6) * 16 * (d > 8 ? 1 : 0);
  const up = f > out ? Math.pow((f - out) / 9, 2) * -(top + H * 0.4) : 0, swing = Math.exp(-d / 20) * Math.sin(d / 5.2) * 3.4 + Math.sin(f / 26) * 0.35;
  const line = (x: string): React.CSSProperties => ({ position: 'absolute', left: x, bottom: '100%', width: 3.5, height: H * 1.4, marginLeft: -2, background: 'linear-gradient(to top, #ffffff, rgba(255,255,255,0.75))', boxShadow: '0 0 5px rgba(0,0,0,0.5)' });
  return (
    <div style={{ position: 'absolute', left, top, transform: `translate(-50%,0) translateY(${drop + up}px) rotate(${swing}deg)`, transformOrigin: `50% ${-top - 260}px` }}>
      <div style={{ position: 'relative' }}>
        {TITLES === 'strings' && <><div style={line(`${(0.5 - gap) * 100}%`)} /><div style={line(`${(0.5 + gap) * 100}%`)} /></>}
        {children}
        {TITLES === 'strings' && [0.5 - gap, 0.5 + gap].map((x) => <div key={x} style={{ position: 'absolute', left: `${x * 100}%`, top: -8, width: 20, height: 20, marginLeft: -10, borderRadius: 10, background: ACCENT, border: `4px solid ${INK}` }} />)}
      </div>
    </div>
  );
};
const slab: React.CSSProperties = { background: INK, borderRadius: 14, boxShadow: '0 18px 44px rgba(0,0,0,0.42)', textAlign: 'center', whiteSpace: 'nowrap', position: 'relative', overflow: 'hidden' };

/** a name card: who this is. at / out in shot frames */
export const NameCard: React.FC<{ name: string; sub?: string; at: number; out?: number; x?: number; y?: number; color?: string }> = ({ name, sub, at, out = 1e9, x, y, color = ACCENT }) => {
  const { W, H, portrait } = useBox();
  return (
    <Hang at={at} out={out} left={W * (x ?? 0.5)} top={H * (y ?? (portrait ? 0.105 : 0.08))}>
      <div style={{ ...slab, padding: `${portrait ? 24 : 18}px 46px ${portrait ? 26 : 20}px`, borderBottom: `10px solid ${color}` }}>
        <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: portrait ? 70 : 56, lineHeight: 1.1, color: PAPER }}>{name}</div>
        {sub && <div style={{ fontFamily: CAP, fontWeight: 600, fontSize: portrait ? 33 : 27, color: '#C9C9D2', marginTop: 4 }}>{sub}</div>}
      </div>
    </Hang>
  );
};

/** a huge number or word with a small line under it */
export const Big: React.FC<{ text: string; sub?: string; at: number; out?: number; y?: number; x?: number; color?: string; size?: number; count?: [number, number, number?]; suffix?: string; prefix?: string }> = ({ text, sub, at, out = 1e9, x, y, color = PAPER, size, count, suffix = '', prefix = '' }) => {
  const { f, W, H, portrait } = useBox();
  // never wider or lower than the frame: shrink long text, then pull the centre in
  const longest = count ? (prefix + Math.round(count[1]).toLocaleString('en-US') + suffix) : text, em = longest.length * 0.66 + 0.7;
  const sz = Math.min((size ?? (portrait ? 230 : 190)) * 0.86, (W * 0.9) / em), half = em * sz / 2;
  const cx = Math.min(W - half - 24, Math.max(half + 24, W * (x ?? 0.5))), top = Math.min(H * (y ?? 0.08), H - sz * 1.9);
  const shown = count ? prefix + Math.round(count[0] + (count[1] - count[0]) * (1 - Math.pow(1 - clamp((f - at) / (count[2] ?? 22)), 3))).toLocaleString('en-US') + suffix : text;
  return (
    <Hang at={at} out={out} left={cx} top={top}>
      <div style={{ ...slab, padding: `${sz * 0.16}px ${sz * 0.3}px ${sz * 0.12}px` }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: sz * 0.1, background: ACCENT }} />
        <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: sz, lineHeight: 1, color }}>{shown}</div>
        {sub && <div style={{ fontFamily: CAP, fontWeight: 600, fontSize: portrait ? 42 : 34, color: '#D6D6DE', marginTop: sz * 0.06, paddingBottom: sz * 0.06 }}>{sub}</div>}
      </div>
    </Hang>
  );
};

/** a date on a hanging board */
export const DateCard: React.FC<{ month: string; day: string; year: string; at: number; out?: number; x?: number; y?: number }> = ({ month, day, year, at, out = 1e9, x = 0.5, y }) => {
  const { W, H, portrait } = useBox(), k = portrait ? 1 : 0.84;
  return (
    <Hang at={at} out={out} left={W * x} top={H * (y ?? (portrait ? 0.1 : 0.08))} gap={0.36}>
      <div style={{ ...slab, display: 'flex', alignItems: 'stretch' }}>
        <div style={{ background: ACCENT, color: INK, fontFamily: DISP, fontWeight: 800, fontSize: 178 * k, lineHeight: 1, padding: `${26 * k}px ${34 * k}px ${18 * k}px` }}>{day}</div>
        <div style={{ textAlign: 'left', padding: `${30 * k}px ${44 * k}px`, alignSelf: 'center' }}>
          <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 58 * k, lineHeight: 1.1, color: PAPER }}>{month}</div><div style={{ fontFamily: DISP, fontWeight: 700, fontSize: 66 * k, lineHeight: 1.1, color: '#C9C9D2' }}>{year}</div>
        </div>
      </div>
    </Hang>
  );
};

/** the verdict: a slanted ribbon that shoots across and stops */
export const Stamp: React.FC<{ text: string; at: number; out?: number; x?: number; y?: number; color?: string; rot?: number; size?: number }> = ({ text, at, out = 1e9, x = 0.5, y = 0.3, color = ACCENT, rot = -4, size }) => {
  const { f, W, H, portrait } = useBox(), d = f - at;
  if (d < 0 || f >= out) return null;
  const wide = text.length * 0.66 + 1.5, sz = Math.min(size ?? (portrait ? 132 : 112), (W * 0.9) / wide), half = (wide * sz) / 2, tall = sz * 0.95 + half * Math.abs(Math.sin((rot * Math.PI) / 180));
  const cx = Math.min(W - half - 10, Math.max(half + 10, W * x)), cy = Math.min(H - tall, Math.max(tall, H * y));
  const open = E.out(clamp(d / 7)), word = E.out(clamp((d - 3) / 7)), kick = Math.exp(-Math.max(0, d - 6) / 4) * Math.sin(Math.max(0, d - 6) / 1.6) * 0.035;
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1 + kick})`, whiteSpace: 'nowrap' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${sz * 0.12}px,${sz * 0.13}px) skewX(-12deg) scaleX(${open})`, transformOrigin: 'left', background: INK }} />
      <div style={{ position: 'absolute', inset: 0, transform: `skewX(-12deg) scaleX(${open})`, transformOrigin: 'left', background: color }} />
      <div style={{ position: 'relative', overflow: 'hidden', padding: `${sz * 0.2}px ${sz * 0.6}px ${sz * 0.12}px` }}><div style={{ fontFamily: DISP, fontWeight: 800, fontSize: sz, lineHeight: 1.05, color: dark(color) ? PAPER : INK, transform: `translateY(${(1 - word) * 130}%)` }}>{text}</div></div>
    </div>
  );
};

/** a label pinned to a point of the screen. bg colours its square */
export const Tag: React.FC<{ text: string; at: number; out?: number; x: number; y: number; bg?: string; color?: string; size?: number }> = ({ text, at, out = 1e9, x, y, bg = ACCENT, color = PAPER, size }) => {
  const { f, W, H, portrait } = useBox(), k = E.out(clamp((f - at) / 8)) * (1 - clamp((f - out) / 6)), sz = size ?? (portrait ? 48 : 38);
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: W * x, top: H * y, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', clipPath: `inset(-30% ${(1 - k) * 100}% -60% 0)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: sz * 0.42, background: INK, borderRadius: 12, padding: `${sz * 0.3}px ${sz * 0.62}px ${sz * 0.3}px ${sz * 0.42}px`, boxShadow: '0 12px 30px rgba(0,0,0,0.36)', fontFamily: CAP, fontWeight: 800, fontSize: sz, lineHeight: 1.2, color }}>
        <div style={{ width: sz * 0.36, height: sz * 0.92, borderRadius: 5, background: bg, transform: 'skewX(-12deg)' }} />{text}
      </div>
    </div>
  );
};

// ---------- over the whole film
/** a slanted black and orange panel sweeps across a change of scene. at = the cut times in seconds; use it 2 to 4 times a minute */
export const Wipes: React.FC<{ at: number[] }> = ({ at }) => {
  const { f, W, H } = useBox(), c = at.map((s) => Math.round(s * 30)).find((x) => f >= x - 6 && f <= x + 6);
  if (c === undefined) return null;
  const u = (f - c + 6.5) / 13, sl = H * 0.21, span = W + 2 * sl, x = -span * 1.25 + u * span * 2.5;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(${x + W / 2},0)`}>{([[-1.16, ACCENT], [-1.06, INK]] as [number, string][]).map(([k, col]) => <path key={col} d={`M${(k * span) / 2 + sl},0 H${(-k * span) / 2 + sl} L${(-k * span) / 2 - sl},${H} H${(k * span) / 2 - sl} Z`} fill={col} />)}</g>
    </svg>
  );
};
/** the small logo in the corner (the brand's logo; none when the brand has none */
export const Mark: React.FC = () => {
  const { portrait } = useBox();
  return !T.logo ? null : <Img src={staticFile('brand/' + T.logo)} style={{ position: 'absolute', height: portrait ? 74 : 62, ...((T.logoAt || (portrait ? 'left' : 'right')) === 'left' ? { left: portrait ? 44 : 40 } : { right: portrait ? 44 : 40 }), top: portrait ? 56 : 36, opacity: 0.92, filter: 'drop-shadow(0 2px 7px rgba(0,0,0,0.6))' }} />;
};

// drawn over the picture, not inside the SVG (see Scene)
for (const c of [NameCard, Big, Stamp, DateCard, Tag]) (c as any).hud = true;
