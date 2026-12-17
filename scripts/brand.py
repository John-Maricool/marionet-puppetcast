"""brand.py: the look of a channel in one file, brands/<name>/brand.json. Everything else in the engine is the same for everybody.

  brand.py list                          the brands here, and which one new videos get
  brand.py new NAME [key=value ...]      a new brand from the default one, for example:
                                         brand.py new kitchen-tales channel="Kitchen Tales" accent=#E23E57 titles=pop logo=~/logo.png
  brand.py use NAME                      new videos get this brand
  brand.py check NAME                    reads the file and says what is wrong or hard to read
  brand.py apply NAME FOLDER             puts the brand on a video folder (setup.sh new does this by itself)

Keys: channel, ending (the closing line), accent, ink, paper (#RRGGBB), titles (strings drop slide pop), subtitles (thread box clean),
fonts.title, fonts.text (see FONTS), logo (a PNG with a transparent background), logoAt (left right), grain (0 to 0.5), voice, wpm, signs,
stalls, wall, poster, bus, cast. Brands of your own live in $BRANDS_DIR (default ~/.puppetcast/brands), so an update never touches them."""
import glob
import json
import os
import re
import shutil
import sys

SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHARED = os.environ.get('PUPPETCAST_SHARED', os.path.expanduser('~/.puppetcast'))
OWN = os.environ.get('BRANDS_DIR', os.path.join(SHARED, 'brands'))
FONTS = {'Sora': 'sora', 'Oxanium': 'oxanium', 'Poppins': 'poppins', 'Space Grotesk': 'space-grotesk', 'Nunito': 'nunito',
         'Bebas Neue': 'bebas-neue', 'Playfair Display': 'playfair-display', 'Archivo Black': 'archivo-black'}
CHOICES = {'titles': ('strings', 'drop', 'slide', 'pop'), 'subtitles': ('thread', 'box', 'clean'), 'logoAt': ('', 'left', 'right')}
VIDEO = ('channel', 'accent', 'ink', 'paper', 'titles', 'subtitles', 'fonts', 'logoAt', 'grain', 'captions', 'signs', 'stalls', 'wall',
         'poster', 'bus', 'cast')


def folder(name):
    for base in (OWN, f'{SKILL}/brands'):
        if os.path.exists(f'{base}/{name}/brand.json'):
            return f'{base}/{name}'
    raise SystemExit(f'no brand called "{name}". There are: {", ".join(names())}')


def names():
    return sorted({os.path.basename(os.path.dirname(p)) for b in (OWN, f'{SKILL}/brands') for p in glob.glob(f'{b}/*/brand.json')})


def load(name):
    base = json.load(open(f'{SKILL}/brands/default/brand.json'))
    try:
        mine = json.load(open(f'{folder(name)}/brand.json'))
    except json.JSONDecodeError as e:
        raise SystemExit(f'{folder(name)}/brand.json is not valid JSON: {e}')
    for k, v in mine.items():
        base[k] = {**base[k], **v} if isinstance(v, dict) and isinstance(base.get(k), dict) else v
    return base


def current():
    if os.environ.get('BRAND'):
        return os.environ['BRAND']
    p = f'{OWN}/.current'
    if os.path.exists(p):
        return open(p).read().strip()
    others = [n for n in names() if n != 'default']      # nothing chosen yet: the only brand there is, else the default
    return others[0] if len(others) == 1 else 'default'


def light(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in c]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]


def contrast(a, b):
    x, y = sorted((light(a), light(b)), reverse=True)
    return (x + .05) / (y + .05)


def check(name, quiet=False):
    b, bad, warn = load(name), [], []
    for k in ('accent', 'ink', 'paper'):
        if not re.fullmatch(r'#[0-9a-fA-F]{6}', str(b[k])):
            bad.append(f'{k} must look like #1A2B3C, it is "{b[k]}"')
    for k, ok in CHOICES.items():
        if b.get(k, '') not in ok:
            bad.append(f'{k} must be one of {", ".join(x for x in ok if x)}, it is "{b[k]}"')
    for k in ('title', 'text'):
        if b['fonts'][k] not in FONTS:
            bad.append(f'fonts.{k} "{b["fonts"][k]}" is not in the pack: {", ".join(FONTS)}')
    if b.get('logo') and not os.path.exists(f'{folder(name)}/{b["logo"]}'):
        bad.append(f'the logo {b["logo"]} is not in {folder(name)}')
    if not bad:
        if contrast(b['paper'], b['ink']) < 7:
            warn.append('paper on ink is hard to read: one should be near white, the other near black')
        if contrast(b['accent'], b['ink']) < 3:
            warn.append('the accent is too dark on the ink colour: the spoken word will be hard to see')
    if not quiet or bad:
        for x in bad:
            print('WRONG ', x)
        for x in warn:
            print('LOOK  ', x)
        if not bad and not warn:
            print(f'{name}: good')
    if bad:
        sys.exit(1)
    return b


def apply(name, d):
    b, pub = check(name, True), f'{d}/remotion/public/brand'
    os.makedirs(pub, exist_ok=True)
    theme, files = {k: b[k] for k in VIDEO if b.get(k) not in (None, '')}, []
    for fam in dict.fromkeys((b['fonts']['title'], b['fonts']['text'])):
        key = f'{SKILL}/templates/fonts/{FONTS[fam]}'
        faces = sorted(glob.glob(f'{key}-latin-[0-9]*.woff2') + glob.glob(f'{key}-latin-ext-*.woff2'))
        weight = lambda f: int(re.search(r'-(\d+)-normal', f)[1])
        weights = sorted({weight(f) for f in faces})
        for f in faces:                     # the lighter file serves 100 to 650, the heavier one the rest
            span = '100 900' if len(weights) == 1 else '100 650' if weight(f) == weights[0] else '651 900'
            shutil.copy(f, pub)
            files.append({'family': fam, 'file': os.path.basename(f), 'weight': span, **({'ext': True} if '-latin-ext-' in f else {})})
    theme['fontFiles'] = files
    if b.get('logo'):
        theme['logo'] = os.path.basename(b['logo'])
        shutil.copy(f'{folder(name)}/{b["logo"]}', f'{pub}/{theme["logo"]}')
    json.dump(theme, open(f'{d}/remotion/src/theme.json', 'w'), indent=1, ensure_ascii=False)
    cfg = json.load(open(f'{d}/project.json'))
    cfg['brand'] = name
    if b.get('voice'):
        cfg['voice'] = {**cfg.get('voice', {}), **b['voice']}
    if b.get('wpm'):
        cfg['wpm'] = b['wpm']
    json.dump(cfg, open(f'{d}/project.json', 'w'), indent=1, ensure_ascii=False)
    print(f'brand: {name}')


def new(name, pairs):
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]*', name):
        raise SystemExit('a brand name is small letters, numbers and dashes: kitchen-tales')
    d, logo = f'{OWN}/{name}', None
    if os.path.exists(f'{d}/brand.json'):
        raise SystemExit(f'{d} already exists: edit {d}/brand.json')
    b = json.load(open(f'{SKILL}/brands/default/brand.json'))
    b['channel'] = name.replace('-', ' ').title()
    for pair in pairs:
        k, _, v = pair.partition('=')
        if k == 'logo':
            logo = os.path.expanduser(v)
            continue
        top, _, sub = k.partition('.')
        if top not in b:
            raise SystemExit(f'unknown key "{k}". Keys: {", ".join(b)}')
        if v[:1] in ('[', '{') or re.fullmatch(r'-?\d+(\.\d+)?', v):
            v = json.loads(v)
        if sub:
            b[top][sub] = v
        else:
            b[top] = v
    if logo and not os.path.exists(logo):
        raise SystemExit(f'no file {logo}')
    os.makedirs(d, exist_ok=True)
    if logo:
        b['logo'] = 'logo' + os.path.splitext(logo)[1].lower()
        shutil.copy(logo, f'{d}/{b["logo"]}')
    json.dump(b, open(f'{d}/brand.json', 'w'), indent=1, ensure_ascii=False)
    print(f'{d}/brand.json')
    check(name)


if __name__ == '__main__':
    v = sys.argv[1:]
    if v[:1] == ['list']:
        for n in names():
            print(('* ' if n == current() else '  ') + n)
    elif v[:1] == ['new'] and len(v) > 1:
        new(v[1], v[2:])
    elif v[:1] == ['use'] and len(v) == 2:
        folder(v[1])
        os.makedirs(OWN, exist_ok=True)
        open(f'{OWN}/.current', 'w').write(v[1])
        print(f'new videos get the brand "{v[1]}"')
    elif v[:1] == ['check']:
        check(v[1] if len(v) > 1 else current())
    elif v[:1] == ['apply'] and len(v) == 3:
        apply(v[1], v[2])
    elif v[:1] == ['current']:
        print(current())
    else:
        print(__doc__)
