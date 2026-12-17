"""my_voice.py: the free computer voice, spoken with your own voice, on this computer.
Only for your own voice, or with the clear permission of the person whose voice it is.

  my_voice.py setup                     once: downloads the converter (kNN-VC, MIT licence, about 1.3 GB) and PyTorch
  my_voice.py learn me rec1.ogg ...  once: learns the voice from clean speech (2 to 5 minutes is best)
  my_voice.py say me [--parts 2,4] [--mix 0.5]   in a video folder: gives voice/voice.wav that voice (all parts, or only some).
                                     --mix = how much of the real voice: 1 all of it, 0.5 half and half with the computer voice

Run "say" after kokoro_voice.py and before mix.py. The timing stays the same, so captions, cues and lip sync stay right.
The sound of the voice is copied; accent and rhythm stay those of the computer voice. voice/voice-ai.wav keeps the original.
Recordings and learned voices stay in $MYVOICE_DIR (default ~/.puppetcast/myvoice): keep them out of any repo that others can see."""
import glob
import json
import os
import shutil
import subprocess
import sys
import types
import urllib.request

HOME = os.environ.get('MYVOICE_DIR', os.path.expanduser('~/.puppetcast/myvoice'))
RELEASE = 'https://github.com/bshall/knn-vc/releases/download/v0.1/'
MODELS = ('WavLM-Large.pt', 'prematch_g_02500000.pt')
SR, HOP = 16000, 320


def setup():
    os.makedirs(HOME, exist_ok=True)
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'torch', 'numpy', 'soundfile'], check=True)
    if not os.path.isdir(f'{HOME}/knn-vc'):
        subprocess.run(['git', 'clone', '-q', '--depth', '1', 'https://github.com/bshall/knn-vc', f'{HOME}/knn-vc'], check=True)
    for name in MODELS:
        if not os.path.exists(f'{HOME}/{name}'):
            print('downloading', name)
            urllib.request.urlretrieve(RELEASE + name, f'{HOME}/{name}.part')
            os.replace(f'{HOME}/{name}.part', f'{HOME}/{name}')
    print('ready:', HOME)


def read(path, clean=False):
    """any audio file -> 16 kHz mono; clean = remove rumble, hiss and long pauses, even out the level"""
    import numpy as np
    af = 'anull'
    if clean:
        af = ('highpass=f=70,afftdn=nf=-30,silenceremove=stop_periods=-1:stop_duration=0.4:stop_threshold=-45dB:stop_silence=0.15,'
              'loudnorm=I=-18:TP=-2')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def load_listener():
    """WavLM: turns speech into one feature vector every 20 ms"""
    import numpy as np
    import torch
    sys.path.insert(0, f'{HOME}/knn-vc')
    from wavlm.WavLM import WavLM, WavLMConfig
    ck = torch.load(f'{HOME}/WavLM-Large.pt', map_location='cpu', weights_only=True)
    model = WavLM(WavLMConfig(ck['cfg']))
    model.load_state_dict(ck['model'])
    model.eval()

    def features(a, seconds=20):
        out, n = [], seconds * SR
        for i in range(0, len(a), n):
            s = max(0, i - SR)                                  # a second of overlap on both sides of each piece
            x = torch.from_numpy(np.pad(a[s:i + n + SR], (0, 400)))[None]
            with torch.inference_mode():
                f = model.extract_features(x, output_layer=6, ret_layer_results=False)[0][0]
            k = (i - s) // HOP
            out.append(f[k:k + -(-min(n, len(a) - i) // HOP)])
        return torch.cat(out)
    return features


def load_vocoder():
    """HiFi-GAN: turns those vectors back into sound"""
    import torch
    sys.path.insert(0, f'{HOME}/knn-vc')
    try:
        import matplotlib  # noqa: F401  (its helper file wants it, only to draw training plots)
    except ImportError:
        fake, lab = types.ModuleType('matplotlib'), types.ModuleType('matplotlib.pylab')
        fake.use, fake.pylab = (lambda *a: None), lab
        sys.modules.update({'matplotlib': fake, 'matplotlib.pylab': lab})
    from hifigan.models import Generator
    from hifigan.utils import AttrDict
    g = Generator(AttrDict(json.load(open(f'{HOME}/knn-vc/hifigan/config_v1_wavlm.json'))))
    g.load_state_dict(torch.load(f'{HOME}/prematch_g_02500000.pt', map_location='cpu', weights_only=True)['generator'])
    g.eval()
    g.remove_weight_norm()
    return g


def learn(name, files):
    import numpy as np
    import torch
    a = np.concatenate([read(f, True) for f in files])
    secs = len(a) / SR
    if secs < 5:
        raise SystemExit(f'only {secs:.0f} s of speech: record 2 to 5 minutes')
    torch.save({'feats': load_listener()(a).half(), 'secs': secs}, f'{HOME}/{name}.voice')
    print(f'learned "{name}" from {secs:.0f} s of speech' + ('' if secs >= 110 else ': a rough test only, 2 to 5 minutes sounds much better'))


def resample(y, sr):
    import numpy as np
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', str(sr), '-f', 'f32le', '-'],
                         input=y.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def say(name, parts=None, near=4, mix=1.0):
    import numpy as np
    import soundfile as sf
    import torch
    now, keep, mark = 'voice/voice.wav', 'voice/voice-ai.wav', 'voice/.mine'
    if not os.path.exists(mark):            # a fresh take: keep the computer voice
        shutil.copy2(now, keep)
    src = now if parts else keep            # some parts: build on what is there, so two people can each get a voice
    x, sr = sf.read(src)
    x = x if x.ndim == 1 else x.mean(1)
    pool = torch.load(f'{HOME}/{name}.voice', weights_only=True)['feats'].float()
    unit = pool / pool.norm(dim=1, keepdim=True)
    raw = load_listener()(read(src))
    q = raw / raw.norm(dim=1, keepdim=True)
    with torch.inference_mode():            # every 20 ms becomes the average of the closest moments of the real voice
        picked = torch.cat([pool[(q[i:i + 1000] @ unit.T).topk(near, dim=1).indices].mean(1) for i in range(0, len(q), 1000)])
        picked = picked * mix + raw * (1 - mix)      # blended as one voice, not two sounds on top of each other
        y = load_vocoder()(picked[None]).squeeze().numpy()
    y = resample(y, sr)
    y = np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)].astype(float)
    if mix < 1:                             # the converter stops at 8 kHz: take the crisp s and t sounds above it from the computer voice
        F, hz = np.fft.rfft(x), np.fft.rfftfreq(len(x), 1 / sr)
        air = np.fft.irfft(F * np.clip((hz - 6800) / 800, 0, 1), len(x))
        y = np.fft.irfft(np.fft.rfft(y) * np.clip((7600 - hz) / 800, 0, 1), len(y))
    win = np.ones(int(.03 * sr)) / int(.03 * sr)
    level = lambda v: np.sqrt(np.convolve(v ** 2, win, 'same'))
    y *= np.clip(level(x) / np.maximum(level(y), 1e-4), 0, 4)       # keep the pauses and the loudness of the take
    if mix < 1:
        y = y + air
    if parts:
        tl = json.load(open('remotion/src/timeline.json'))
        mask, intro = np.zeros(len(x)), tl.get('intro', .15)
        for p in tl['parts']:
            if p['n'] in parts:
                mask[int(max(0, p['start'] - intro - .05) * sr):int((p['start'] + p['dur'] - intro + .1) * sr)] = 1
        mask = np.convolve(mask, np.ones(int(.01 * sr)) / int(.01 * sr), 'same')
        y = y * mask + x * (1 - mask)
    sf.write(now, (y / max(1, np.abs(y).max() / .97)).astype(np.float32), sr)
    open(mark, 'w').write(name)             # kokoro_voice.py and voice.py remove this when they make a new take
    print(f'{now} now speaks as "{name}"' + (f' in parts {sorted(parts)}' if parts else '') + '. Listen to it, then run mix.py')


if __name__ == '__main__':
    v = sys.argv[1:]
    if v[:1] == ['setup']:
        setup()
    elif v[:1] == ['learn'] and len(v) > 2:
        learn(v[1], v[2:])
    elif v[:1] == ['say'] and len(v) > 1:
        say(v[1], {int(n) for n in v[v.index('--parts') + 1].split(',')} if '--parts' in v else None, mix=float(v[v.index('--mix') + 1]) if '--mix' in v else 1.0)
    else:
        print(__doc__)
        for f in glob.glob(f'{HOME}/*.voice'):
            print('known voice:', os.path.basename(f)[:-6])
