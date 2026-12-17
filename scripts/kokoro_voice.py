"""kokoro_voice.py [voice] -> voice/voice.wav + remotion/src/timeline.json. A free computer voice that runs on this machine,
and a timeline that needs no Whisper download. Every sentence is its own take, so sentence starts are exact; mouth.py then
finds the words inside it and adds the lip sync. A part can have its own speaker: "### 02 Tobi answers {am_michael}".
Once: pip install kokoro-onnx soundfile, then put kokoro-v1.0.onnx and voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx,
release model-files-v1.0) in $KOKORO_DIR (default ~/.puppetcast/kokoro). Voices: am_michael, af_heart, bm_george ..."""
import json, os, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.environ.get('KOKORO_DIR', os.path.expanduser('~/.puppetcast/kokoro'))
K = Kokoro(f'{D}/kokoro-v1.0.onnx', f'{D}/voices-v1.0.bin')
cfg = json.load(open('project.json')); V = cfg.get('voice', {})
VOICE = sys.argv[1] if len(sys.argv) > 1 else V.get('voice_id') if V.get('provider') == 'kokoro' and V.get('voice_id') else 'am_michael'
INTRO, TAIL, SGAP, GAP, SR = cfg.get('intro', 0.15), cfg.get('tail', 1.4), 0.2, 0.34, 24000
parts = [(int(n), re.sub(r'\[[a-z ]+\]\s*', '', b).strip(), (re.findall(r'\{(\w+)\}', h) or [VOICE])[0]) for n, h, b in re.findall(r'### (\d+) ([^\n]*)\n```\n(.*?)\n```', open('script.md').read(), re.S)]
if not parts: raise SystemExit('script.md: every part needs "### NN Title" and a fenced block under it')
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
t, tl, audio = INTRO, [], []
for n, txt, who in parts:
    start, words = t, []
    sents = [x.strip() for x in re.split(r'(?<=[.!?])\s+(?![a-z])', txt) if x.strip()]
    for i, sn in enumerate(sents):                            # "A.I. writes" stays one sentence: a small letter follows
        a, sr = K.create(sn, voice=who, speed=1.0, lang='en-us')
        assert sr == SR
        nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 200): nz[-1] + 600]
        dur, ws, x = len(a) / SR, sn.split(), 0
        per = [max(.16, len(norm(w)) * .055) + (.14 if w[-1] in ',;:' else 0) for w in ws]; k = dur / sum(per)
        for w, d in zip(ws, per):
            words.append({'w': norm(w), 't': w, 's': round(t + x, 3), 'e': round(t + x + d * k * .9, 3)}); x += d * k
        g = SGAP if i + 1 < len(sents) else 0
        audio += [a, np.zeros(int(g * SR))]; t += dur + g
    tl.append({'n': n, 'start': round(start, 3), 'dur': round(t - start, 3), 'words': words})
    audio.append(np.zeros(int(GAP * SR))); t += GAP
os.makedirs('voice', exist_ok=True)
sf.write('voice/voice.wav', np.concatenate(audio).astype(np.float32), SR)   # no silence at the start: mix.py adds INTRO
json.dump({'fps': 30, 'intro': INTRO, 'end': round(t + TAIL, 3), 'estimated': False, 'words': 'spread', 'parts': tl}, open('remotion/src/timeline.json', 'w'), indent=1)
print(f'voice {t + TAIL:.1f} s, {len(tl)} parts, {", ".join(sorted({w for *_, w in parts}))}')
if os.path.exists('voice/.mine'): os.remove('voice/.mine')   # a new take: my_voice.py has to run again
import mouth
mouth.run()
