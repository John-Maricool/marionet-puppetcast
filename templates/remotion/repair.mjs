// node repair.mjs [scale] [Short|Long] : draws the scrambled frames of out/master-<id>-<scale>x.mp4 again and puts them back.
// The browser sometimes scrambles a frame under load. Each flagged frame is drawn alone until two drawings agree, so a
// bad drawing is never used, and a frame that really looks like that (a fast cut) comes back unchanged. Runs after render.mjs.
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync } from 'fs';
import path from 'path';
const cfg = JSON.parse(readFileSync('../project.json', 'utf8'));
const scale = +(process.argv[2] || 1), id = process.argv[3] || (cfg.format === 'long' ? 'Long' : 'Short'), master = `out/master-${id}-${scale}x.mp4`, dir = `out/fix-${id}-${scale}x`;
if (!existsSync(master)) { console.log('no', master, '- run render.mjs first'); process.exit(1); }
const PY = process.env.PY || path.resolve('../py');
const flagged = (f) => execFileSync(PY, ['../flicker.py', f]).toString().trim().split('\n').slice(1).map((l) => +l.slice(1).split(',')[0]);
const thumb = (f) => execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-vf', 'scale=240:240,format=gray', '-f', 'rawvideo', '-']);
const apart = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
// one tile repeated over the whole picture: never accept such a drawing, however often it comes
const tiled = (a) => { const N = 240, m = a.reduce((x, y) => x + y, 0) / a.length, sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); if (sd < 6) return false;
  for (let k = 10; k < N / 2; k++) { let s = 0; for (let i = 0; i < a.length - k * N; i++) s += Math.abs(a[i + k * N] - a[i]); if (s / (a.length - k * N) < 0.07 * sd) return true; } return false; };
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') }), bx = process.env.BROWSER ? { browserExecutable: process.env.BROWSER } : {};
const composition = await selectComposition({ serveUrl, id, ...bx });
const settled = new Set();   // drawn twice the same: the film really looks like that
for (let round = 1; round <= 3; round++) {
  const bad = flagged(master).filter((n) => !settled.has(n));
  if (!bad.length) break;
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const fixed = [];
  for (const n of bad) {
    const seen = [];
    for (let t = 0; t < 8 && !fixed.includes(n); t++) {
      const f = `${dir}/${n}-${t}.png`; await renderStill({ composition, serveUrl, frame: n, output: f, imageFormat: 'png', scale, ...bx });
      const a = thumb(f); if (tiled(a)) continue; if (seen.some((b) => apart(a, b) < 0.5)) { renameSync(f, `${dir}/${n}.png`); fixed.push(n); settled.add(n); } else seen.push(a);
    }
  }
  if (!fixed.length) break;
  const inn = fixed.flatMap((n) => ['-i', `${dir}/${n}.png`]);
  const chain = fixed.map((n, i) => `${i ? `[v${i}]` : '[0:v]'}[${i + 1}:v]overlay=enable='eq(n,${n})':format=yuv420${i === fixed.length - 1 ? ',format=yuv420p[v]' : `[v${i + 1}]`}`).join(';');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', master, ...inn, '-filter_complex', chain, '-map', '[v]', '-c:v', 'libx264', '-crf', scale === 1 ? '12' : '15', '-preset', 'medium', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', `${dir}/new.mp4`], { stdio: 'inherit' });
  renameSync(`${dir}/new.mp4`, master); console.log(`round ${round}: drew ${fixed.length} of ${bad.length} frames again: ${fixed.join(', ')}`);
}
const left = flagged(master).filter((n) => !settled.has(n));
console.log(left.length ? `still to look at: ${left.join(', ')}` : 'clean');
