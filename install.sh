#!/bin/bash
# Puts my-puppetcast where your AI looks for skills.
#   bash install.sh claude | codex | gemini | copilot | cursor     for one AI
#   bash install.sh all                                            for all of them on this computer (two copies cover the five)
#   bash install.sh zip                                            makes my-puppetcast.zip, to upload in an app like Claude
#   bash install.sh /some/folder/skills                            for any other AI that reads SKILL.md folders
# Add --project to install only in the project folder you are standing in. Run it again after a new version: it updates the files.
# It never deletes anything. Your brands and videos live elsewhere (~/.puppetcast/brands, ~/puppetcast-videos) and are not touched.
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"; NAME=my-puppetcast; BASE="$HOME"; WHO=""
for a in "$@"; do case "$a" in --project) BASE="$PWD" ;; *) WHO="$a" ;; esac; done
put() {
  TO="$1/$NAME"
  [ "$TO" = "$SRC" ] && { echo "already in place: $TO"; return; }
  [ -f "$TO/SKILL.md" ] && DID="updated" || DID="installed"
  mkdir -p "$TO"
  (cd "$SRC" && tar cf - --exclude=.git --exclude=node_modules --exclude=__pycache__ --exclude='*.zip' .) | (cd "$TO" && tar xf -)
  echo "$DID: $TO"
}
case "$WHO" in
  claude) put "$BASE/.claude/skills" ;;
  codex|agents) put "$BASE/.agents/skills" ;;
  gemini) put "$BASE/.gemini/skills" ;;
  copilot) if [ "$BASE" = "$HOME" ]; then put "$HOME/.copilot/skills"; else put "$BASE/.github/skills"; fi ;;
  cursor) put "$BASE/.cursor/skills" ;;
  all) put "$BASE/.claude/skills"; put "$BASE/.agents/skills" ;;
  zip) T="$(mktemp -d)"; put "$T" >/dev/null; (cd "$T" && python3 -m zipfile -c "$SRC/$NAME.zip" "$NAME/"); echo "made: $SRC/$NAME.zip"; exit 0 ;;
  /*|./*|../*) put "${WHO%/}" ;;
  *) sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
echo "Now start your AI again and say: set up my brand with my-puppetcast"
