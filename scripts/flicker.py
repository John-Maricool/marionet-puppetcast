"""flicker.py video.mp4 -> frames that differ from both neighbours while the neighbours match each other (a one-frame
flash, the typical browser-render glitch). Run it on every final file. A counting number can show up as a false hit:
look at those frames before re-rendering. It also finds frames where the browser repeated one tile over the whole picture,
even when several come in a row (the last number is then "tile")."""
import subprocess, sys, numpy as np
W, H = 320, 180
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
frames = []
while True:
    b = p.stdout.read(W * H)
    if len(b) < W * H: break
    frames.append(np.frombuffer(b, np.uint8).astype(np.int16))
hits = []
step = [np.abs(frames[i + 1] - frames[i]).mean() for i in range(len(frames) - 1)]
def spike(n, d1, d2):   # a scrambled frame inside fast motion: both its jumps tower over the steps around them
    near = step[max(0, n - 6):n - 1] + step[n + 1:n + 6]
    beside = max(step[n - 2] if n > 1 else 0, step[n + 1] if n + 1 < len(step) else 0)   # a real fast move lasts longer than one frame
    return len(near) > 3 and min(d1, d2) > 10 and min(d1, d2) > 1.8 * float(np.median(near)) and beside < 0.6 * min(d1, d2)
def tiled(c):   # the picture matches itself moved down by some step, and also moved sideways: no real scene does both
    spread = float(c.std())
    if spread < 6: return False
    def best(x): return min(float(np.abs(x[k:] - x[:-k]).mean()) for k in range(8, x.shape[0] // 2))
    x = c.reshape(H, W)
    return best(x) < 0.06 * spread and best(x.T) < 0.14 * spread
tiles = [n for n in range(len(frames)) if tiled(frames[n])]
for n in range(1, len(frames) - 1):
    a, c, z = frames[n - 1], frames[n], frames[n + 1]
    d1, d2, d0 = np.abs(c - a).mean(), np.abs(z - c).mean(), np.abs(z - a).mean()
    if min(d1, d2) > 1.5 and d0 < 0.5 * min(d1, d2) or spike(n, d1, d2):
        hits.append((n, round(n / 30, 2), round(float(d1), 2), round(float(d2), 2), round(float(d0), 2)))
hits = sorted([h for h in hits if h[0] not in tiles] + [(n, round(n / 30, 2), 'tile') for n in tiles])
print(len(frames), 'frames,', len(hits), 'flashes')
for h in hits: print(h)
