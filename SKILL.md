---
name: my-puppetcast
description: Make 2D cartoon story videos in the user's own brand, as 9:16 Shorts or 16:9 videos, with people who act and talk in sync with the voice. Use for story, history, biography or dialogue videos, character animation, or to set up or change a channel's brand.
---

# my-puppetcast

Story videos from a script and a voice: people walk, run, act and talk in drawn places, with a new shot every few seconds on the spoken
word. Every frame is drawn in code. The user decides, you do the work: at each gate show the result, ask one clear question, wait. If they say
"do it all", merge the gates, but always ask before something costs money. Plain, friendly language; no talk about the machinery.

`SKILL` = the folder of this file. Videos live in `$PUPPETCAST_HOME` (default `~/puppetcast-videos`), one folder each; run commands inside the
video's folder unless they say `remotion/`. `./py` is the skill's own Python. In a cloud workspace set `BROWSER=$(which google-chrome)` in
every command, because Remotion's own browser download may be blocked.

## First time
1. `bash SKILL/scripts/setup.sh check`. Say what is missing and why (Node and Remotion draw the video, ffmpeg joins it, Python times the words),
   ask, then `setup.sh install`. If its last step, the browser download, hangs, stop that step and run `check` again.
2. **The brand.** `python3 SKILL/scripts/brand.py list`. With no brand of their own yet, ask in one go: channel name; two or three colours, or a
   logo to take them from; the feeling (playful, serious, bold, calm); city or country of the stories; the closing line. Choose the rest yourself
   from `references/channel.md`: playful = pop and box with Nunito; serious = slide and clean with Playfair Display; bold = drop and box with
   Archivo Black; techy = strings and thread with Oxanium. Put signs and stalls in their language and city. Then
   `brand.py new NAME key=value ...`, `setup.sh preview NAME`, show the picture, change what they dislike, `brand.py use NAME`.
3. `setup.sh demo` if they want to see a whole film first.

## 1. Topic (gate)
Read `references/research.md`. `setup.sh new 001-short-name` makes the folder. Fill `brief.md`, show why this story, 3 titles, the first spoken
sentence and the length. Set `format` (short or long) and `target_seconds` in project.json.

## 2. Script (gate)
Read `references/script.md`. Check every fact at a good source and log it in brief.md. `script.md` = `### NN Title` and one fenced block per part.
Dialogue: one speaker per part, with the voice in the title: `### 02 Sam {am_michael}`. End with the brand's closing line.

## 3. Voice (gate)
| Route | How | Good to know |
|---|---|---|
| Their own recording | into `voice/orig/`, then `./py voice.py` (`--fit 50` tightens it) | best for a personal channel |
| Free computer voice | `./py kokoro_voice.py` | set up once, see the top of the file; af_heart, af_bella, am_michael, am_adam, bm_george |
| Computer voice in their voice | after the line above: `my_voice.py say NAME` | once: `my_voice.py setup`, then `learn NAME recording` with 2 to 5 clean minutes. The accent stays the computer's |
| ElevenLabs | `./py script2tts.py && ./py tts.py --estimate`, then `./py tts.py` | costs credits: give the number, get a yes. The key goes in the terminal, never in chat or a file |

Only the user's own voice may be copied, or one whose owner has clearly agreed. Never a public figure's. Every route ends with word times and lip
sync; then `./py checkcues.py`. Without a voice yet: `./py est-timeline.py`.

## 4. Look (gate), then film
Read `references/kit.md`, `shots.md` and `lessons.md` before drawing. Study `templates/examples/discipline` (action, weather, close details) and
`dialogue` (people talking), then draw this story's own shots in `remotion/src/film/shots.tsx` and list them in `Video.tsx`. Never ship an
example's scenes.
- A shot every 2 to 4 seconds, starting on a word: `ps(n)`, `cue(n, 'word')`. Inside it something new lands on its word.
- Show the idea, do not only say it. Vary the size: wide, close, a hand or an object.
- Today: `Person`, `Car`, `CityStreet`, `Bedroom`. The past, sea and storms: `Puppet` and the older sets.
- Compose 16:9 separately with `usePick`; look at stills of both formats they need.
- Historical people as simple, respectful cartoon figures; living real people are not drawn or voiced. No real logos. Deaths without bodies or gore.
- Gate: `./py stills.py first 15`, show the sheet. Then `./py stills.py shots`, read every sheet at full size, fix, two passes.

## 5. Sound (gate)
Read `references/sound.md`. `./py lofi.py SECONDS music/lofi.wav` makes free music; or use a track they have the rights to. Place `beds` and `sfx` on
words in project.json, `./py mix.py`, and ask them to listen: you cannot hear it.

## 6. Render
```
cd remotion && node render.mjs 1 Short        # 1 = 1080p, 1.5 = 1620p, 2 = 4K; Short or Long. About 10 s per second of film; run long ones in the background
node repair.mjs 1 Short                       # only if frames are still flagged
cd .. && bash finish.sh Short && ./py srt.py  # out/<name>.mp4, must say 0 flashes; captions.srt
```
A stopped render goes on with `RESUME=1`. For YouTube use 1.5 or 2. Look at frames of the final file, fill `upload.md`, show it. They watch and
upload it themselves; with a computer or copied voice, tell them to check the platform's rule on synthetic content.

## Files
`scripts/`: setup.sh, brand.py; kokoro_voice, my_voice, voice, tts, mouth (lip sync); checkcues, stills, flicker; sfx, lofi, mix; finish.sh, srt.
`templates/`: the engine, the starter, two example films, fonts. `brands/default`: what every brand starts from. `references/`: how to do it well.
Licences: `LICENSE`, `THIRD-PARTY.md`. An organisation of more than 3 people needs its own Remotion licence; say so once if it applies.
