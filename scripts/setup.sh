#!/bin/bash
# my-puppetcast setup.
#   setup.sh check             what is installed and what is missing (changes nothing)
#   setup.sh install           installs what is missing: Node, ffmpeg, Python packages, Remotion and its browser
#   setup.sh preview [BRAND]   one picture of a brand, tall and wide
#   setup.sh new 001-my-story  a new video folder in the current brand (one placeholder shot)
#   setup.sh demo [EXAMPLE]    an example film (discipline, dialogue) as contact sheets; proves that the install works
# Brands: see brand.py. Shared installs live in ~/.puppetcast (Python venv and Remotion node_modules, installed once).
# Video folders live in $PUPPETCAST_HOME (default ~/puppetcast-videos). Nothing here ever deletes a folder.
set -e
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
HOME_DIR="${PUPPETCAST_HOME:-$HOME/puppetcast-videos}"
SHARED="${PUPPETCAST_SHARED:-$HOME/.puppetcast}"
VENV="$SHARED/venv"; KIT="$SHARED/kit"
ok() { printf "  \033[32mOK\033[0m       %s\n" "$1"; }
no() { printf "  \033[31mMISSING\033[0m  %s\n" "$1"; MISSING=1; }
have() { command -v "$1" >/dev/null 2>&1; }
node_ok() { have node && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 20 ]; }
OS="$(uname -s)"
pybin() {   # a Python the packages have wheels for
  for p in python3.12 python3.11 python3.10 python3.13 python3; do
    if have $p && $p -c 'import sys; exit(0 if (3,9) <= sys.version_info[:2] <= (3,13) else 1)' 2>/dev/null; then echo $p; return; fi
  done
}

check() {
  MISSING=0
  echo "my-puppetcast check ($OS)"
  node_ok && ok "node $(node -v)" || no "node 20 or newer"
  have npm && ok "npm $(npm -v)" || no "npm"
  have ffmpeg && ok "ffmpeg" || no "ffmpeg"
  have ffprobe && ok "ffprobe" || no "ffprobe (comes with ffmpeg)"
  if [ -x "$VENV/bin/python" ] && "$VENV/bin/python" -c "import numpy, faster_whisper, phonemizer, espeakng_loader" 2>/dev/null; then ok "python packages (numpy, faster-whisper, phonemizer)"
  else PY=$(pybin); [ -n "$PY" ] && ok "python $($PY -V 2>&1 | cut -d' ' -f2)" || no "python 3.9 to 3.13"; no "python packages in $VENV"; fi
  [ -d "$KIT/node_modules/remotion" ] && ok "remotion $(node -p "require('$KIT/node_modules/remotion/package.json').version")" || no "remotion in $KIT"
  echo "  workspace: $HOME_DIR"
  [ "$MISSING" = 0 ] && echo "Everything is ready." || echo "Run: setup.sh install"
}

install() {
  mkdir -p "$SHARED"
  if [ "$OS" = Darwin ]; then
    if ! node_ok || ! have ffmpeg || [ -z "$(pybin)" ]; then
      if ! have brew; then
        echo "Homebrew is needed to install Node, ffmpeg and Python on a Mac. It asks for your Mac password, so run it yourself:"
        echo '  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'
        echo "then run setup.sh install again."; exit 1
      fi
      node_ok || brew install node
      have ffmpeg || brew install ffmpeg
      [ -n "$(pybin)" ] || [ -x "$VENV/bin/python" ] || brew install python@3.12
    fi
  else
    NEED=""
    node_ok || NEED="$NEED nodejs npm"
    have ffmpeg || NEED="$NEED ffmpeg"
    [ -n "$(pybin)" ] || NEED="$NEED python3 python3-venv"
    if [ -n "$NEED" ]; then
      echo "Install these with your package manager (needs your password), then run setup.sh install again:"
      echo "  sudo apt-get update && sudo apt-get install -y$NEED   (Node must be 20 or newer: https://nodejs.org)"; exit 1
    fi
  fi
  if ! [ -x "$VENV/bin/python" ]; then echo "creating the Python environment in $VENV"; $(pybin) -m venv "$VENV"; fi
  "$VENV/bin/python" -m pip install -q --upgrade pip
  "$VENV/bin/python" -m pip install -q numpy faster-whisper phonemizer-fork espeakng-loader
  mkdir -p "$KIT"; cp "$SKILL/templates/remotion/package.json" "$KIT/package.json"
  echo "installing Remotion (a few minutes the first time)"
  (cd "$KIT" && npm install --no-fund --no-audit --loglevel=error)
  (cd "$KIT" && npx --yes remotion browser ensure >/dev/null 2>&1 || true)
  check
}

new() {
  NAME="$1"; [ -n "$NAME" ] || { echo "usage: setup.sh new 001-short-story"; exit 1; }
  D="$HOME_DIR/$NAME"; [ -e "$D" ] && { echo "$D already exists"; exit 1; }
  [ -d "$KIT/node_modules/remotion" ] || { echo "Remotion is not installed yet: run setup.sh install"; exit 1; }
  mkdir -p "$D"/{voice/orig,music,sfx,out,remotion/public}
  cp -R "$SKILL/templates/project/." "$D/"
  cp "$SKILL"/scripts/*.py "$SKILL"/scripts/finish.sh "$SKILL"/scripts/sheet.sh "$D/"
  cp "$SKILL"/templates/remotion/{package.json,render.mjs,repair.mjs,stills.mjs,tsconfig.json} "$D/remotion/"
  SRC="$SKILL/templates/remotion/src"
  mkdir -p "$D/remotion/src/film"
  cp "$SRC"/{index.ts,Root.tsx,theme.json,timeline.json} "$D/remotion/src/"
  cp -R "$SRC/engine" "$D/remotion/src/engine"
  cp "$SRC/film/CastTest.tsx" "$SKILL"/templates/starter/film/*.tsx "$D/remotion/src/film/"
  ln -s "$KIT/node_modules" "$D/remotion/node_modules"
  printf '#!/bin/sh\nexec "%s" "$@"\n' "$VENV/bin/python" > "$D/py"; chmod +x "$D/py" "$D"/*.sh
  "$VENV/bin/python" -c "import json,sys; p=sys.argv[1]+'/project.json'; c=json.load(open(p)); c['slug']=sys.argv[2]; json.dump(c,open(p,'w'),indent=1)" "$D" "$NAME"
  "$VENV/bin/python" "$SKILL/scripts/brand.py" apply "$("$VENV/bin/python" "$SKILL/scripts/brand.py" current)" "$D" >&2
  (cd "$D" && ./py grain.py >/dev/null)
  (cd "$D" && ./py est-timeline.py >/dev/null)
  echo "$D"
}

# an example film (templates/examples) as a new project, drawn as contact sheets on an estimated timeline
demo() {
  EX="${1:-discipline}"; [ -d "$SKILL/templates/examples/$EX" ] || { echo "examples: $(ls "$SKILL/templates/examples" | tr '\n' ' ')"; exit 1; }
  D=$(new "000-demo-$(date +%m%d-%H%M%S)" | tail -1); cd "$D"
  cp "$SKILL/templates/examples/$EX/script.md" .; cp "$SKILL/templates/examples/$EX"/*.tsx remotion/src/film/
  ./py est-timeline.py && ./py checkcues.py && ./py stills.py shots
  echo "demo ready: $D"
}

# the brand on one picture, tall and wide
preview() {
  [ -z "$1" ] || export BRAND="$1"
  D=$(new "000-brand-$(date +%m%d-%H%M%S)" | tail -1); cd "$D/remotion"
  node stills.mjs BrandTall 0.6 out/tall 1.5 >/dev/null; node stills.mjs BrandWide 0.6 out/wide 1.5 >/dev/null
  ffmpeg -v error -y -pattern_type glob -i 'out/tall/t*.jpg' -pattern_type glob -i 'out/wide/t*.jpg' -filter_complex "[0:v]scale=-2:900,setsar=1[a];[1:v]scale=-2:900,setsar=1[b];[a][b]hstack" -frames:v 1 ../out/brand.jpg
  echo "$D/out/brand.jpg"
}

case "$1" in
  check) check ;; install) install ;; new) new "$2" ;; demo) demo "$2" ;; preview) preview "$2" ;;
  *) echo "usage: setup.sh check | install | preview [brand] | new 001-story | demo [example]"; exit 1 ;;
esac
