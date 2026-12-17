"""mouth.py -> adds lip sync to remotion/src/timeline.json: for every word its mouth shapes with times ("m"), and the
loudness of the voice for every video frame ("env"). voice.py and kokoro_voice.py run it by themselves.
How: each word is turned into sounds (espeak through phonemizer if it is installed, else spelling rules), each sound
belongs to one mouth shape, and the sounds are laid on the real audio by dynamic programming: vowels want loud voiced
sound, p b m want a dip, s sh want hiss. With "kokoro" timing only the sentence starts are known, so this also moves the
words to where they are really spoken. Shapes: A open, E mid, I wide, O round, U small round, R, M lips shut (m b p),
F teeth on lip (f v), T teeth (t d n s z), S round teeth (sh ch j), H tongue (th), L tongue up, K back of mouth, X rest."""
import json, re, subprocess, sys
import numpy as np

HOP = 160   # 10 ms at 16 kHz
#        loudness, hiss, shortest, usual, longest (in 10 ms steps)
KIND = {'A': (.95, .12, 5, 11, 34), 'E': (.85, .15, 3, 7, 28), 'I': (.75, .15, 4, 9, 30), 'O': (.9, .08, 5, 11, 34), 'U': (.7, .08, 3, 8, 28),
        'R': (.65, .12, 2, 6, 18), 'L': (.65, .1, 2, 6, 18), 'M': (.4, .08, 4, 7, 18), 'F': (.35, .55, 3, 8, 20), 'T': (.35, .45, 2, 6, 18),
        'Z': (.4, .95, 4, 10, 26), 'S': (.45, .85, 4, 9, 24), 'H': (.35, .4, 2, 5, 16), 'K': (.35, .3, 2, 6, 18), 'X': (.02, .2, 0, 4, 90)}
IPA = [('aɪ', 'AI'), ('aʊ', 'AU'), ('eɪ', 'EI'), ('oʊ', 'OU'), ('əʊ', 'OU'), ('ɔɪ', 'OI'), ('tʃ', 'S'), ('dʒ', 'S')]
ONE = dict(zip('ɑæaʌɐɛeəɜɚɪᵻiɔoɒuʊwɹrmbpfvtdnszʃʒθðlkgɡŋhjɾʔx', 'AAAAAEEEEEEEIOOOUUURRMMMFFTTTZZSSHHLKKKKKITKK'))
DIGRAPH = [('tch', 'S'), ('igh', 'AI'), ('ough', 'O'), ('tion', 'SET'), ('sh', 'S'), ('ch', 'S'), ('th', 'H'), ('ph', 'F'), ('wh', 'U'), ('ck', 'K'), ('ng', 'K'), ('oo', 'U'), ('ee', 'I'), ('ea', 'I'),
           ('ou', 'AU'), ('ow', 'OU'), ('ai', 'EI'), ('ay', 'EI'), ('oa', 'OU'), ('qu', 'KU'), ('er', 'R'), ('ar', 'AR'), ('or', 'OR')]
LETTER = dict(zip('abcdefghijklmnopqrstuvwxyz', 'AMKTEFKKESKLMTOMKRZTAFUKIZ'))

def by_spelling(w):
    w = re.sub(r'[^a-z]', '', w.lower()); out = ''; i = 0
    if len(w) > 3 and w.endswith('e') and w[-2] not in 'aeiou': w = w[:-1]
    while i < len(w):
        for g, v in DIGRAPH:
            if w.startswith(g, i): out += v; i += len(g); break
        else:
            if i and w[i] == w[i - 1]: i += 1; continue
            out += LETTER[w[i]]; i += 1
    return out or 'E', []

def by_ipa(p):
    stress, out, mark = [], '', False; i = 0
    while i < len(p):
        if p[i] in 'ˈ': mark = True; i += 1; continue
        for g, v in IPA:
            if p.startswith(g, i): step, sh = len(g), v; break
        else: step, sh = 1, ONE.get(p[i], '')
        for c in sh:
            if mark and c in 'AEIOU' : stress.append(len(out)); mark = False
            out += c
        i += step
    return out, stress

def phonemes(words, lang='en-us'):
    try:
        try:
            import espeakng_loader
            from phonemizer.backend.espeak.wrapper import EspeakWrapper
            EspeakWrapper.set_library(espeakng_loader.get_library_path())
            if hasattr(EspeakWrapper, 'set_data_path'): EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        except ImportError: pass
        from phonemizer import phonemize
        ph = phonemize([re.sub(r"[^\w' -]", '', w).strip('-') or 'a' for w in words], language=lang, backend='espeak', strip=True, with_stress=True)
        got = [by_ipa(x) for x in ph]
        return [g if g[0] else by_spelling(w) for g, w in zip(got, words)], 'espeak'
    except Exception as e:
        return [by_spelling(w) for w in words], f'spelling rules ({type(e).__name__})'

def features(a):
    n = len(a) // HOP; win = np.hanning(400); pad = np.pad(a, (120, 400))
    S = np.abs(np.fft.rfft(np.stack([pad[i * HOP:i * HOP + 400] * win for i in range(n)]), 512)) ** 2
    e = 10 * np.log10(S.sum(1) + 1e-9); top = np.percentile(e, 95)
    loud = np.clip((e - (top - 38)) / 36, 0, 1)
    hz = np.arange(S.shape[1]) * 16000 / 512; hiss = S[:, hz > 3200].sum(1) / (S.sum(1) + 1e-9)
    return loud, np.clip(hiss * 1.6, 0, 1)

def align(seq, loud, hiss):
    """lay the sounds (letters of KIND) on the 10 ms steps; returns the start of each, plus the end"""
    T, N = len(loud), len(seq); INF = 1e18
    usual = sum(KIND[c][3] for c in seq if c != 'X'); speech = max(1, (loud > .12).sum()); k = np.clip(speech / max(1, usual), .45, 2.2)
    best = np.full((N + 1, T + 1), INF); best[0, 0] = 0; back = np.zeros((N + 1, T + 1), int)
    for j, c in enumerate(seq):
        L, Hs, lo, mid, hi = KIND[c]
        cost = 5 * (loud - L) ** 2 + 2.5 * (hiss - Hs) ** 2 * np.clip(loud * 3, 0, 1)
        if c == 'X': cost = 14 * loud ** 2
        cum = np.concatenate([[0], np.cumsum(cost)]); m = max(1, mid * k)
        for d in range(lo if k > .7 else min(lo, 2), min(hi, T) + 1):
            p = 0 if c == 'X' else 1.1 * np.log((d + .5) / m) ** 2
            cand = best[j, :T + 1 - d] + cum[d:] - cum[:T + 1 - d] + p; tgt = best[j + 1, d:]; w = cand < tgt
            tgt[w] = cand[w]; back[j + 1, d:][w] = d
    if best[N, T] >= INF: return None
    t, cut = T, [T]
    for j in range(N, 0, -1): t -= back[j, t]; cut.append(t)
    return cut[::-1]

def run(tl_path='remotion/src/timeline.json', wav='voice/voice.wav', lang='en-us', move_words=None):
    TL = json.load(open(tl_path)); intro = TL.get('intro', .15)
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    loud, hiss = features(a); move = TL.get('words') == 'spread' if move_words is None else move_words
    words = [w for p in TL['parts'] for w in p['words']]; ph, how = phonemes([w['t'] for w in words], lang); sounds = dict(zip(map(id, words), ph)); lost = 0
    step = lambda s: int(np.clip(round((s - intro) * 100), 0, len(loud)))
    for p in TL['parts']:
        # one stretch per sentence when the words may move, else one per word
        groups = [[]]
        for w in p['words']:
            groups[-1].append(w)
            if not move or re.search(r'[.!?]$', w['t']): groups.append([])
        for g in [g for g in groups if g]:
            i0, i1 = step(g[0]['s']), step(g[-1]['e'] + (.1 if move else 0))
            seq, own = '', []
            for w in g:
                for q, c in enumerate(sounds[id(w)][0]): seq += c; own.append((w, q))
                seq += 'X' if move else ''; own += [(None, 0)] if move else []
            cut = align(seq, loud[i0:i1], hiss[i0:i1]) if i1 - i0 >= len(seq) else None
            if cut is None:
                lost += 1; m = np.cumsum([0] + [KIND[c][3] for c in seq]); cut = (m / m[-1] * (i1 - i0)).tolist()
            for w in g: w['m'] = []; w['b'] = []
            for (w, q), c, s, e in zip(own, seq, cut, cut[1:]):
                if w is None or e <= s: continue
                s, e = intro + (i0 + s) / 100, intro + (i0 + e) / 100
                w['m'].append(['T' if c == 'Z' else c, round(s, 3), round(e, 3)])
                if q in sounds[id(w)][1]: w['b'].append(round((s + e) / 2, 3))
            if move:
                for w in g:
                    if w['m']: w['s'], w['e'] = w['m'][0][1], w['m'][-1][2]
    TL['env'] = [round(float(loud[lo:hi].max()), 2) if hi > lo else 0 for f in range(int(TL['end'] * 30) + 1) for lo, hi in [(step(f / 30 - .015), step(f / 30 + .02))]]
    json.dump(TL, open(tl_path, 'w'), separators=(',', ':'), ensure_ascii=False)
    print(f'lip sync: {sum(len(w["m"]) for w in words)} mouth shapes for {len(words)} words, sounds from {how}' + (f'; {lost} stretches spread evenly' if lost else ''))

if __name__ == '__main__': run()
