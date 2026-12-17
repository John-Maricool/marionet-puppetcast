#!/bin/bash
# finish.sh [Short|Long] : put out/mix.wav on the render -> out/<slug>-<format>.mp4, then check it for one-frame flashes.
set -e
cd "$(dirname "$0")"
SLUG=$(./py -c "import json;print(json.load(open('project.json'))['slug'])")
ID=${1:-$(./py -c "import json;print('Long' if json.load(open('project.json')).get('format')=='long' else 'Short')")}
LOW=$(echo "$ID" | tr 'A-Z' 'a-z')
for s in 2 1.5 1; do
  M="remotion/out/master-$ID-${s}x.mp4"
  [ -f "$M" ] || continue
  O="out/$SLUG-$LOW.mp4"; [ $s = 2 ] && O="out/$SLUG-$LOW-4k.mp4"; [ $s = 1.5 ] && O="out/$SLUG-$LOW-1620p.mp4"
  ffmpeg -v error -y -i "$M" -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$O"
  echo "$O: $(./py flicker.py "$O" | head -1)"
done
ls -la out/*.mp4
