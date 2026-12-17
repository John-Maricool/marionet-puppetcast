# The kit (remotion/src/engine)

**Characters** `<Puppet look pose x y s frame light rim tint tintK handL handR holdL holdR legs shadow rot />`
- `look`: skin, hair (slick side short updo long braids curly bob bald), hairColor, outfit (suit vest dress girl
  coat), top, trim, vest, tie, bottom, shoe, hat (bowler flatcap boater bonnet), hatColor, mustache, goatee,
  beard, glasses, child, pregnant, suspenders, bow, eye, seed. Ready: `CAST` in cast.ts, `crowd(i)` for extras.
- `pose`: lean hipY headTilt headX headY turn eyeX eyeY blink lids wide pupil browUp browIn smile open round
  mouthW talk tear sweat blush tremble shrug, hands lhx lhy rhx rhy (rest -70,-204 / 70,-204), feet lfx lfy rfx rfy.
- `EMO`: neutral warm happy proud determined worried scared shocked grieving tender.
- `G` gestures: hips behind lapel chin chest dismiss point pointUp raise cheer protect face belly clasp brace reach
  paper. `walk(f, {cps, stride, dir, phase})` and `run(...)` give `{pose, dx}`. `nod(f, at)`, `kfPose(f, keys)`.

**Words on screen** (text.tsx) wear the brand: colours, fonts and the way titles arrive come from brand.json, never from the film. `Big`, `NameCard`
and `DateCard` are titles; `out` takes them away. `Stamp` = the verdict, a slanted ribbon. `Tag` = a label. `Captions`, `Mark` (logo) and
`Wipes` sit in Video.tsx; `WIPES` lists the cuts (seconds) that get the sweep: a change of time or place, 2 to 4 a minute, never every cut.
Do not write colours or fonts of the brand into a shot: import `ACCENT` from text, `TITLE_FONT` from brand. Subtitles sit at 74% of the height
in 9:16 and 83% in 16:9: keep faces and labels above.

**16:9 is its own picture.** The same shot renders in both, but compose each: `const pick = usePick(); cam={pick(tallCam, wideCam)}`, and the same
for the x and y of titles. In wide, put the person on one side and the title on the other, look 200 to 260 ahead of a runner, and come
closer (h 500 to 900). Always check stills of `Long` as well as `Short`. Sizes: `render.mjs 1` = 1080p, `1.5` = 1620p, `2` = 4K;
for YouTube use 1.5 or 2, it keeps more detail after upload.

**Modern people** `<Person look pose handL handR holdL holdR light rim tint tintK wet ... />` (Person.tsx): use this one for
any story set today. Takes the same pose numbers, `EMO` and `G` as Puppet. About 560 tall, true side view past turn 0.6.
- `look`: skin, hair (low fade afro locs braids puff wrap bald), hairColor, woman, build (0.88 slim to 1.25 heavy), top (tee hoodie
  shirt kaftan blazer), topColor, topTrim, hood, bottom (trousers shorts skirt), bottomColor, shoe, sole, beard (stubble
  full goatee), glasses, cap, earring, watch, seed. Ready: `PEOPLE` (tobi ada chief zainab emeka), `folk(i)` for passers-by.
- Hands: relaxed open fist point hold thumb.
- Moving (motion.ts): `runCycle(f, {cps, dir, phase})`, `walkCycle(...)` give `{pose, dx}`; move him by `dx` (times his `s`).
  To stop: `blend(cycle.pose, { ...STAND, ...EMO.happy }, t)`. Puppet keeps the older `walk` and `run`.
- People further away: smaller `s` (0.8 on the far pavement), or they look taller than the hero.

**Talking** (lipsync.ts): `pose={{ ...EMO.happy, ...speak(f, start, [2, 4]) }}` = he says script parts 2 and 4. `start` is the
shot's own start. Spread it after the emotion. It moves the lips to the real sounds and adds a small nod on stressed syllables;
the listener gets his own part numbers and stays quiet. Works front, three-quarter and side. Not for a narrator's voice: leave
it out. Film talkers close (cam w 290 to 350, y about -395 for someone at y 50), or nobody sees it. Puppet only takes the opening.

**Cars** `<Car kind x y dist dir f lights brake wet color tint tintK slogan />` (vehicles.tsx): sedan, suv, danfo (the minibus, coloured by the brand), at real size
beside a Person. `dist` = how far it has rolled, so the wheels match the ground. No real badges.

**A city street** `<CityStreet m={MOOD.morning} seed stalls />` (lagos.tsx, also exported as LagosStreet; signs, stalls and wall text come from the brand; moods morning day dawn rain), put it straight in the Scene
after Sky. Pavement people at y 40, cars at y 196, someone in the road in front of the cars at y 330. `<Median m />` after
the actors fills the foot of a 9:16 frame. `Tree`, `Skyline` also stand alone.

**Room** `<Bedroom up night ring days person />` and `<Sneaker />` (rooms.tsx): up 0 lying, 1 sitting; person = a Person with
`y={256} legs={false} shadow={false}`.

**Camera and layers** `Scene cam shake vignette`, `L p blur` (p: 0 sky, 0.5 middle, 1 actors, 1.3 foreground),
`Wash`, `Glow`, `Grad`.

**Nature** `Sky k` (morning noon peach gold clear dusk dawn storm night), `Clouds`, `Sea`, `Wave`, `Rain`, `Wind`,
`Lightning at={[frames]}`, `Palm`, `Grass`, `Gull`, `Motes`, `Splash`.

**Sets** `House`, `Town`, `Ground`, `Boards`, `Seawall`, `Trestle`, `Plank`, `Jack`, `CoastMap`, `Lamppost`,
`Lantern`, `Wall`, `Window`, `Desk`, `OilLamp`, `Barometer`, `Frame`, `Chair`, `Barrel`, `Crate`, `Pot`.
A story needs its own sets: draw them in the same manner (dark outline, flat fill, one darker side, one light edge)
in the shot file.

**Words** (`at` = shot frame) `NameCard name sub`, `Big text sub count={[from,to,frames]} suffix`, `Stamp`,
`DateCard month day year`, `Tag text x y`. Captions are automatic; The brand sets their style and line length.
