# Brand file

`brands/<name>/brand.json`; made with `scripts/brand.py new`, seen with `scripts/setup.sh preview`. Anything left out comes from
`brands/default/brand.json`. Your own brands live in `~/.puppetcast/brands`, so a new version of the skill never overwrites them.

| Key | What it does | Choices |
|---|---|---|
| channel, ending | the channel's name; the closing line of every script | text |
| accent, ink, paper | the spoken word and ribbons; cards; letters | #RRGGBB |
| titles | how titles arrive | strings, drop, slide, pop |
| subtitles | thread = words light up over a running line; box = words in a card; clean = plain white | thread, box, clean |
| fonts.title, fonts.text | from the pack, English and most European letters | Sora, Oxanium, Poppins, Space Grotesk, Nunito, Bebas Neue, Playfair Display, Archivo Black |
| logo, logoAt | a PNG with a transparent background; its corner | file; left, right |
| grain | paper texture | 0 (sharp) to 0.5 |
| captions | most words and letters on one line | { "tall": [4, 21], "wide": [8, 42] } |
| voice, wpm | the narrator new videos start with | kokoro, elevenlabs, own |
| signs, stalls, wall, poster | the words in the street and the bedroom, in the audience's language and city | lists and text |
| bus | the minibus | color, stripes, slogan |
| cast | the channel's own people, by name; same keys as `look` of `Person` | { "maya": { "woman": true, "hair": "puff" } } |

No real company names, logos or badges in signs, buses or posters.
