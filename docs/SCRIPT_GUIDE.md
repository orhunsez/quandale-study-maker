# Script Guide

Everything you need to write or edit an episode script. Every command, option and default value on this page comes straight from the code (`maker/build.py`, `maker/engine/engine.js`, `maker/engine/art.js`).

- [1. The idea in 30 seconds](#1-the-idea-in-30-seconds)
- [2. Your first episode (tutorial)](#2-your-first-episode-tutorial)
- [3. The screen](#3-the-screen)
- [4. Header commands](#4-header-commands)
- [5. Body commands](#5-body-commands)
- [6. Actions (`@name ...`)](#6-actions-name-)
- [7. Characters](#7-characters)
- [8. Props](#8-props)
- [9. Backgrounds and camera](#9-backgrounds-and-camera)
- [10. Text, quotes and formatting](#10-text-quotes-and-formatting)
- [11. How timing works](#11-how-timing-works)
- [12. Scene recipes](#12-scene-recipes)
- [13. The series cast (copy-paste)](#13-the-series-cast-copy-paste)
- [14. Voices](#14-voices)
- [15. Workflow tips](#15-workflow-tips)
- [Common errors](#common-errors)

---

## 1. The idea in 30 seconds

A script is a `.txt` file (UTF-8) that is read **top to bottom**, one command per line.

```text
scene office day                        ← start a scene
cast quandale at 540 1600               ← put a character on stage
quandale: Hello!                        ← he says it (voice + subtitles), the clock moves
@quandale mood happy                    ← change something, right now
pop Greeting | A friendly hello. | star ← show a term card
wait 1                                  ← pause for 1 second
```

(The `←` notes above are for this page only. In a real script, comments go on their own line starting with `#`.)

**The one rule:** only **spoken lines**, **`wait`** and **`scene`** move the clock forward. Everything else happens at the moment it appears between them. So to make something happen *while* a line is spoken, put it right *before* the line.

---

## 2. Your first episode (tutorial)

This script was rendered and checked while writing this guide. Copy it into `episodes\nonce.txt`:

```text
# My first episode. Lines that START with # are notes.
title What Is a Nonce?
episode 10

voice narrator af_heart
voice quandale am_puck
voice deniz am_fenrir 1.05
name deniz DENIZ (SENIOR DEV)

look quandale type=person hair=puffs skin=#8a5a3b shirt=#f5b83d pants=#2b2d52 glasses=1
look deniz type=person hair=short haircol=#2a1d14 skin=#d9a066 shirt=#3d7ea6 beard=1

scene office day
cast quandale at 260 1660 scale=1.05 mood=happy
cast deniz at 1300 1660 scale=1.05 face=l
@deniz walk 820 1660 1.5
narrator: Quandale has one question today.
quandale: What is a nonce?
@deniz pose point
deniz: A number you use once. Old messages carry old numbers, so they get rejected.
pop Nonce | A fresh one-time value that makes recorded messages useless. | star
@quandale mood shock
wait 0.5

scene void teal
prop n text at 540 900 text="nonce = 4821" size=110 col=#ffbe46
narrator: Every session gets a new one. That's all. || Every session gets a new one. That is all.
@n set text="nonce = 7390" +0.8
wait 1.0
```

Then:

1. **Drag `nonce.txt` onto `preview.bat`.** You get `output\nonce_preview.mp4` in a minute or two.
2. **Check one frame** with `.venv\Scripts\python.exe maker\build.py episodes\nonce.txt --still 6`. You get `output\nonce_6.0s.png`.
3. **Make the real thing:** drag it onto `make.bat`.

What each part does:

| Line | Effect |
|---|---|
| `title` / `episode` | The badge and title at the top of the video ("EP 10 · What Is a Nonce?"). |
| `voice deniz am_fenrir 1.05` | Lines by `deniz` use the Kokoro voice `am_fenrir`, 5% faster. |
| `name deniz DENIZ (SENIOR DEV)` | The colored label above Deniz's subtitles. Without it, the label is `DENIZ`. |
| `look ...` | How a character looks, in every scene where they appear. |
| `cast deniz at 1300 1660 ... face=l` | Deniz starts off-screen on the right, facing left. |
| `@deniz walk 820 1660 1.5` | He walks in over 1.5 s, starting at the same moment as the narrator's line. |
| `pop Nonce \| ... \| star` | A term card with the ★ EXAM badge. |
| `\|\|` in the last line | Left side is shown as subtitles, right side is what the voice says. |
| `@n set text=... +0.8` | 0.8 s after the line starts, the text changes. |

---

## 3. The screen

The video is **1080 wide × 1920 tall**. `x` goes right and `y` goes **down**. The centre is `540 960`.

```text
 x=0                     x=540                    x=1080
 ┌──────────────────────────────────────────────────┐ y=0
 │ ▓ progress bar · EP badge · title · TERMS n/N     │
 │ ┌──────────────────────────────────────────────┐ │ y≈120
 │ │  term cards appear here (up to two stacked)  │ │
 │ └──────────────────────────────────────────────┘ │ y≈600
 │                                                  │
 │        main area: panels, tables, props          │ y≈700–1300
 │                                                  │
 │        characters' heads around y≈1000–1150      │
 │                                                  │
 │   speaker label + subtitles                      │ y≈1550–1770
 │   characters' feet at y≈1600–1700                │
 └──────────────────────────────────────────────────┘ y=1920
```

- **Characters** (people and robots) are placed by their **feet**. At `scale=1` a person is about **660 px tall**.
- **Props** are placed by their **centre**. The exception is `desk`, which is placed by its floor centre.
- Anything placed outside 0–1080 is off-screen. That's how characters walk in and out.
- Keep important props **below y≈650**. Term cards cover the top area while they are showing.

**Layering:** a higher `z` is in front. With the same `z`, whatever is lower on screen (bigger `y`) is in front. The defaults are `z=2` for characters and `z=1` for props. That's why the "desk shot" uses `desk z=3` and `laptop z=4`, so they sit in front of the character.

---

## 4. Header commands

Put these at the top of the file. A `voice` line must come before that speaker's first line.

| Command | Example | Meaning |
|---|---|---|
| `title` | `title The Glovebox` | Title shown at the top of the video. |
| `episode` | `episode 3` | Shown in the badge as "EP 3". Any text works. |
| `voice` | `voice quandale am_puck 1.05` | `voice <speaker> <kokoro-voice> [speed]`. Every speaker needs one. `narrator` defaults to `af_heart`. |
| `name` | `name doctor DR. AYDIN (EGE HEALTH)` | The label above a speaker's subtitles. Default: the speaker's name in capitals. The narrator never gets a label. |
| `color` | `color vex #ff5d6c` | Label colour for a speaker. Default: colours are handed out in order of first appearance: gold, teal, pink, purple, green, blue, orange, white. |
| `look` | `look deniz type=person hair=short beard=1` | Default appearance for anything with that name, in every scene. Options you give on a `cast` / `prop` line override it. |
| `gap` | `gap 0.4` | Pause after every spoken line, in seconds. Default `0.28`. |

---

## 5. Body commands

| Command | Example | Meaning |
|---|---|---|
| `scene` | `scene office night` | New scene: the screen fades and **the stage is cleared**. See [backgrounds](#9-backgrounds-and-camera). |
| `cast` | `cast quandale at 540 1600 pose=type scale=1.3` | Put a character on stage. `cast <name> [type] at <x> <y> [options]`. The type defaults to `person` (or the `look` type). |
| `prop` | `prop lap laptop at 520 1270 z=4 scale=0.85` | Put an object on stage. `prop <name> <type> at <x> <y> [options]`. The type defaults to `label`. |
| *spoken line* | `quandale: Easy. Give me ten minutes.` | `<speaker>: <text>`. Plays the voice, shows subtitles, moves the clock. |
| *spoken line with pronunciation* | `narrator: AES is fast. \|\| A E S is fast.` | Left of `\|\|` is shown, right of `\|\|` is spoken. |
| `pop` | `pop PII \| Data that identifies a person. \| star +1.5` | A term card: `pop <term> \| <meaning> [\| star] [+delay]`. `star` adds the ★ EXAM badge. `+1.5` shows it 1.5 s later. |
| `wait` | `wait 1.2` | Pause, in seconds. |
| `@name` | `@quandale mood shock +0.5` | Change something on stage. See [actions](#6-actions-name-). |
| `#` | `# ---- scene 2 ----` | A note. Only at the **start** of a line. |

Things to know:

- **The name you give in `cast` / `prop` is how you refer to it later** with `@name`. For characters, use the same name as the speaker. That's how the engine knows whose mouth to move.
- **`cast` and `prop` are the same command** with different defaults (characters: `z=2`, type `person`; props: `z=1`, type `label`). You can `cast` a robot (`cast mdl robot at ...`) or `prop` a person.
- **Every scene starts empty.** Characters and props do not carry over, so cast them again in each scene.
- **The word `at` is optional.** `cast quandale 540 1600` works too.
- **Common options on any cast/prop:** `scale=1.2`, `z=3`, and for characters `mood=`, `pose=`, `face=l`.

---

## 6. Actions (`@name ...`)

`@<name> <verb> [arguments] [key=value ...] [+delay]`

The action happens at the current moment. Add `+0.5` at the end to make it happen 0.5 s later. Durations are in seconds, and movement eases in and out smoothly.

| Action | Example | Default duration | Effect |
|---|---|---|---|
| `move x y [sec]` | `@p1 move 470 1080 0.8` | 1 | Slide to a new position. |
| `walk x y [sec]` | `@deniz walk 760 1640 1.8` | 1 | Like `move`, but legs walk and the character turns to face the direction. |
| `show [sec]` | `@k2 show 0.3` | 0.4 | Fade in. |
| `hide [sec]` | `@csv hide 0.5` | 0.4 | Fade out. `hide 0` hides instantly, so `show` can reveal it later. |
| `scale s [sec]` | `@patch scale 0.62 1.0` | 0.6 | Grow or shrink. |
| `rotate deg [sec]` | `@lk rotate 15 0.3` | 0.6 | Rotate (degrees). |
| `mood m` | `@quandale mood shock` | instant | Change facial expression. See [moods](#moods). |
| `pose p` | `@leyla pose point` | 0.35 blend | Change arm pose. See [poses](#poses). |
| `face l\|r` | `@vex face l` | instant | Face left or right. Characters only. |
| `shake [sec]` | `@phone shake 0.8` | 0.6 | Shake sideways. |
| `bounce` | `@a2 bounce` | 0.45 | A quick hop. |
| `set k=v ... [in=sec]` | `@row set spread=1 in=1.4` | 0.8 | Change any option of a character or prop. **Numbers animate** over `in=` seconds. **Text and colours switch instantly.** |

Some props only react to `set` (for example `cheer=1`, `boom=1`, `drop=...`, `msg=...`). These are listed under [Props](#8-props).

**Camera:** `@cam <x> <y> <zoom> [sec]`, for example `@cam 540 1050 1.25 4`, centres the view on (540, 1050) at 1.25× zoom over 4 s.

---

## 7. Characters

### `person`

| Option | Values | Default |
|---|---|---|
| `hair` | `puffs`, `short`, `long`, `bun`, `curly`, `hood`, `bald` | a short default cut |
| `haircol` | colour | `#1c1416` |
| `skin` | colour | `#c68642` |
| `shirt` | colour (also the hood colour) | `#4a90e2` |
| `pants` | colour | `#2b2d42` |
| `glasses` | `1` | off |
| `beard` | `1` | off |
| `style` | `suit` (white collar and tie) | hoodie |
| `tie` | colour, with `style=suit` | `#c0392b` |
| `jersey` | text, e.g. `10` (big number on the shirt) | none |
| `badge` | short text on a chest badge, e.g. `MD` | none |
| `tag` | text on a name tag above the head | none |
| `tagmask` | `0`–`1`: how much of the tag is blacked out (animatable) | `0` |

### `robot`

| Option | Values | Default |
|---|---|---|
| `col` | colour | `#7c8cff` |
| `label` | text on the body | none |
| `meter` | `0`–`1`: shows a gauge with a percentage, red above 0.7 (animatable) | no gauge |
| `meterlabel` | text under the gauge | `CONFIDENCE` |

Robot faces react to the moods `happy`, `shock` and `angry` (red eyes). While a robot speaks, its mouth shows a sound wave.

### Moods

`neutral` · `happy` (smile, blush) · `worried` (sweat drop) · `shock` (big eyes, open mouth, sweat) · `think` (looks up) · `angry` (red marks) · `smug` · `sad`

### Poses

| Pose | Looks like | Pose | Looks like |
|---|---|---|---|
| `idle` | arms down | `hold` | holding something in front |
| `type` | typing (fingers move) | `phone` | phone to the ear |
| `point` | pointing to the side | `hips` | hands on hips |
| `pointup` | pointing up | `cross` | arms crossed |
| `shrug` | shrugging | `present` | presenting, palm out |
| `wave` | waving (animated) | `stop` | "stop" hand |
| `cheer` | both arms up | `panic` | arms up, flailing |
| `think` | hand to chin | `clip` | holding a clipboard |
| `facepalm` | hand on face | | |

Characters breathe and blink on their own. While someone speaks, the other characters look towards them.

---

## 8. Props

**Rich text** (marked *rich*) supports `\n` for a new line, `*text*` for a yellow highlight, and `~text~` for bold red. All sizes are in pixels at `scale=1`.

| Type | What it is | Options (default) |
|---|---|---|
| `panel` | A white card with a coloured top edge. The workhorse for code, notes and screens. | `title` *rich*, `text` *rich*, `mono=1` (code font, keeps spaces), `w` (860), `h` (420), `acc` accent colour (`#5ad6c8`) |
| `table` | A table card. The first row is bold. | `rows="a\|b;c\|d"` (`;` = new row, `\|` = new cell, cells are *rich*), `title` *rich*, `w` (860), `h` (auto), `acc` (`#ffbe46`) |
| `label` | A rounded pill with text. | `text`, `col` background (`#ffffff`), `tc` text colour (`#1d2140`), `size` (40) |
| `text` | Big outlined text, no background. | `text` (`\n` allowed), `size` (70), `col` (`#fff`), `w` font weight (800) |
| `title` | Title card text that fades in. | `kicker` small gold line on top, `text` (`\n` allowed) |
| `burst` | A comic "BAM!" starburst. | `text` (`!`), `col` (`#ffbe46`), `size` (110) |
| `phone` | A phone. `set msg=...` makes a message bubble fade in. | `msg` *rich*, `from` (`Message`), `mx` / `my` bubble offset (`-300` / `-360`), `mw` / `mh` bubble size (600 / 190) |
| `clipboard` | A checklist. `set checked=2 in=0.6` ticks items one by one. A fractional value highlights the item in progress. | `title` (`GDPR`), `items="a;b;c"`, `checked` (0) |
| `cubes` | A row of labelled 3D cubes, for the fields of a data record. | `labels="a,b,c"`, `spread` 0–1 (row → grid), `cols` (3), `glow` 0–1 (above 0.5: `red` cubes turn red, others blue), `red="a,b"`, `mask="a,b"` (black bar), `drop="a,b"` (set it to make them fall away) |
| `group` | A row of simple people silhouettes. | `n` (5), `hl` 0–1 (above 0.5 the middle one turns gold), `label`, `col` (`#7f8cc7`) |
| `crowd` | A stadium crowd. `set cheer=1` makes them jump. | `n` per row (12), `rows` (3), `w` (1000) |
| `cv` | A CV that peels into labelled layers. | `peel` 0–1, `layers="a,b,c,d"` (default: the four HR data layers) |
| `db` | A database cylinder. `set boom=1` blows it up. | `label`, `col` (`#5ad6c8`), `w` (240) |
| `lock` | A padlock. | `open` 0–1 (animatable), `col` (`#ffbe46`) |
| `key` | A key. | `col` (`#ffbe46`) |
| `arrow` | An arrow that draws itself in 0.5 s. | `dx` (200), `dy` (0), `col` (`#fff`) |
| `island` | An island with a sign. | `label`, `col` grass (`#4caf6e`), `w` (380) |
| `bridge` | A rope bridge. | `len` (420), `gap=yes` (broken middle), `planks` 0–1 (1), `ropes=no` |
| `glow` | A soft blurred light. | `r` radius (200), `col` (`#ffbe46`), `a` opacity (0.35) |
| `desk`, `laptop`, `trash`, `coffee` | Office furniture (`coffee` is a machine with steam). | none |

If you mistype a prop type, nothing is drawn and there's no error. If a prop is missing from the video, check its type first.

---

## 9. Backgrounds and camera

`scene <background> [variant] [cam=x,y,zoom]`

| Background | Variants | Looks like |
|---|---|---|
| `office` | `night` (default), `day` | ThreadVault office: big window with city skyline, plant, floor. |
| `void` | `purple`, `teal`, `gold`, `red` (no variant: deep blue) | Glowing gradient with drifting particles. Used for explanations and title cards. |
| `cafe` | — | Cosy cafe with warm lamps. |
| `server` | — | Server room with blinking racks. |
| `stadium` | — | Floodlit football stadium. |
| `sea` | — | Sunset sea. Used with `island` and `bridge`. |
| `black` | — | Plain black. Used for end cards. |

Every scene slowly zooms in by 3% on its own, so still shots never look frozen. `cam=540,1050,1.25` starts the scene already zoomed in. `@cam` moves the camera during the scene.

---

## 10. Text, quotes and formatting

Option values are split on spaces, like a command line. So:

- **Values with spaces need double quotes:** `text="Number 10"`, `title="Free AI Chat"`.
- **Apostrophes are fine inside double quotes** (`text="Vex's account"`), but an unquoted value with an apostrophe (`text=Vex's`) breaks the line.
- **Lists:** cubes, cv and arrows use `,`. Clipboard items and table rows use `;`. Table cells use `|`.
- **`\n`** makes a new line in `panel`, `table`, `phone`, `text` and `title`.
- **`*highlight*`** and **`~red~`** work in `panel`, `table` and `phone` text.
- **Comments start a line.** `voice narrator af_heart  # note` breaks the build, because `#` is only a comment at the start of a line.
- **Term card text is plain.** No `*` or `~` formatting, and the meaning can't contain `|`.

**Subtitles** are cut automatically into chunks of about 50 characters, splitting after sentences, and the words light up karaoke-style. Short sentences read best.

**Pronunciation tricks with `||`** (all from the series):

| Shown | Spoken | Why |
|---|---|---|
| `AES` | `A E S` | Acronyms are spelled out. |
| `In 1998` | `In nineteen ninety-eight` | Years read naturally. |
| `Ayşe` | `Aysha` | Non-English names. |
| `213 → 34` | `two hundred thirteen dropped to thirty-four` | Symbols and numbers. |
| `METR` | `Meter` | Names that are pronounced as a word. |

---

## 11. How timing works

The clock starts at 0 and only these move it:

| Command | Adds |
|---|---|
| `scene` (not the first) | 0.35 s fade out of the old scene, then 0.4 s before the new scene's content |
| first `scene` | 0.4 s |
| spoken line | the voice clip's length + `gap` (0.28 s) |
| `wait x` | `x` seconds |
| end of the script | 1.2 s |

Everything else is placed at the current time (plus any `+delay`). Some consequences:

- **To act during a line, write the action just before the line.** `@deniz walk ...` followed by `narrator: ...` means he walks while the narrator talks.
- **To act after a line, write the action after it.** It happens once the 0.28 s gap is over, exactly when the next line starts. Add a `wait` first if it needs room of its own.
- **Things cast in the first 0.5 s of a scene are simply there.** Later ones pop in with a small bounce.
- **A term card stays on screen 5.5 s.** At most two show at once, with the newest on top. If you `pop` three in a row, use `+3.5` on the later ones (as the series does) so each gets read.
- **Timing depends on the voice.** `--voice silent` estimates clip lengths (about 0.36 s per word), so judge timing with the real voice.

---

## 12. Scene recipes

These are patterns used throughout the series. Copy them and change the names.

**The desk shot** (one character working at night):

```text
scene office night
cast quandale at 540 1600 pose=type scale=1.3
prop desk desk at 540 1580 z=3
prop lap laptop at 520 1270 z=4 scale=0.85
```

**A conversation** (two characters facing each other):

```text
scene office day
cast quandale at 220 1660 scale=1.05
cast leyla at 880 1660 scale=1.05 face=l
```

**Someone walks in from off-screen:**

```text
cast deniz at 1300 1640 scale=1.15 face=l
@deniz walk 760 1640 1.8
narrator: Next morning, Deniz walks over.
```

**A phone message arrives:**

```text
prop phone phone at 830 1215 z=5 scale=0.9
@phone shake 0.8
@phone set from="Ms. Kaya" msg="Data by 9 am. *Make it anonymous.*" mx=-600 my=-760 +0.3
@quandale pose phone +0.4
```

**Title card** (after the cold open):

```text
scene void purple
prop ttl title at 540 900 kicker="EPISODE 3" text="The\nGlovebox"
wait 2.6
```

**A list that builds up, point by point:**

```text
prop c1 label at 540 760 text=Confidentiality col=#ff8fa3 size=40
narrator: Nobody else can read it.
prop c2 label at 540 870 text=Integrity col=#7cf0b0 size=40
narrator: Nobody can change it unnoticed.
```

**A checklist ticked during narration:**

```text
prop clip clipboard at 540 1040 title="Good habits" items="Least privilege;Human approval;Audit logs" checked=0
narrator: First, give it only what it needs.
@clip set checked=1 in=0.6
narrator: Then let a human approve.
@clip set checked=2 in=0.6
```

**Something changes on screen** (a panel updates mid-scene):

```text
prop scr panel at 540 760 w=920 h=300 title="Filter: age = 43" mono=1 text="1,184 rows"
deniz: Age forty-three.
@scr set title="Filter: age = 43 · Bornova" text="*1 row*"
deniz: Lives in Bornova.
```

**End card with a teaser:**

```text
scene black
prop end title at 540 900 kicker="NEXT · EPISODE 4" text="The FitWear\nDeal"
narrator: Next time, the hospital opens the whole toolbox.
wait 1.5
```

**Ready-made colours** used across the series: gold `#ffbe46`, teal `#5ad6c8`, pink `#ff8fa3`, purple `#a78bfa`, green `#7cf0b0`, blue `#6bd3ff`, red `#ff5d6c`, orange `#ff9f68`.

---

## 13. The series cast (copy-paste)

To keep characters consistent with the series, paste the ones you need into your header. Unused `voice` and `look` lines are harmless.

```text
voice narrator af_heart
voice quandale am_puck
voice kaya af_bella
voice deniz am_fenrir
voice selin af_nicole
voice leyla bf_emma
voice vex am_onyx
voice doctor bf_isabella
voice ayse af_sarah
voice prof bm_daniel
name kaya MS. KAYA
name vex VEX
name doctor DR. AYDIN (EGE HEALTH)
name ayse AYŞE K.
name prof PROFESSOR

look quandale type=person hair=puffs skin=#8a5a3b shirt=#f5b83d pants=#2b2d52 glasses=1
look kaya type=person hair=short haircol=#9aa0ad skin=#e0b08a shirt=#7a2e4a style=suit tie=#ffbe46
look deniz type=person hair=short haircol=#2a1d14 skin=#d9a066 shirt=#3d7ea6 beard=1
look selin type=person hair=long haircol=#5a2e1a skin=#e8b994 shirt=#a78bfa
look leyla type=person hair=bun haircol=#2b1b12 skin=#c99572 shirt=#2f3b66 style=suit
look vex type=person hair=hood shirt=#2a2f4f skin=#b07a55
look doctor type=person hair=long haircol=#3a2418 skin=#d8a47f shirt=#f2f5fb pants=#4a6b8a badge=MD
look ayse type=person hair=curly haircol=#3b2314 skin=#e2b08a shirt=#ff8fa3
look prof type=person hair=short haircol=#55565e skin=#d9a57c shirt=#4a5568 glasses=1 beard=1
```

AI characters from the series: `look patch type=robot col=#5ad6c8 label=Patch` (voice `am_echo 1.05`), `look vaulte type=robot col=#ffbe46 label=Vault-E` (voice `af_nova 1.05`), and `look model type=robot col=#7c8cff label="ThreadVault AI"` (voice `am_echo`). Who everyone is: see [EPISODES.md → The cast](EPISODES.md#the-cast).

---

## 14. Voices

Kokoro voices (the `voice` line). Names starting with `b` speak British English.

| Group | Voices |
|---|---|
| American female | `af_heart`, `af_bella`, `af_nicole`, `af_sarah`, `af_sky`, `af_nova` |
| American male | `am_adam`, `am_michael`, `am_puck`, `am_fenrir`, `am_echo`, `am_eric`, `am_onyx`, `am_liam` |
| British female | `bf_emma`, `bf_isabella`, `bf_alice`, `bf_lily` |
| British male | `bm_george`, `bm_lewis`, `bm_daniel`, `bm_fable` |

- **Speed:** `voice x am_puck 1.1` is 10% faster. `0.9` is slower.
- **If a voice name fails,** the maker falls back to `af_heart` or `am_michael` and prints a note.
- **With the Windows voice** (`--voice sapi`), the second letter (`f`/`m`) picks a female or male system voice, and speed maps to the speaking rate.

---

## 15. Workflow tips

1. **Write one scene at a time and check it.** `--still 42` renders the frame at second 42 in seconds, which is good for layout. `preview.bat` is good for timing.
2. **Render just the part you changed:** `--from 60 --to 95`.
3. **Voices are cached** by voice + speed + spoken text. Editing *shown* text (left of `||`) or anything visual costs no new voice clip.
4. **`episodes\test.txt`** is a 12-second script for checking that your setup works.
5. **When a frame looks wrong,** the timeline for the last render is in `cache\work_<name>\timeline.json`. It lists exact start times for every line, scene and term card.

---

## Common errors

The build stops and names the line:

| Message | Cause | Fix |
|---|---|---|
| `I don't understand: ...` | The first word is not a command, and the line isn't `speaker: text`. | Check spelling (`scene`, `cast`, `prop`, `pop`, `wait`, `@...`) or add the missing `:`. |
| `speaker 'x' has no 'voice x ...' line at the top` | Someone speaks without a voice. | Add `voice x <kokoro-voice>` above their first line. |
| `put a 'scene ...' line before anything else` | A cast, prop, line or pop came before the first `scene`. | Start the body with `scene ...`. |
| `'@x' - nothing called 'x' in this scene` | `@x` refers to something not cast in *this* scene. | Scenes start empty. Cast it again, or fix the name. |
| `could not convert string to float: '#'` | A `# comment` at the end of a line. | Move the comment to its own line. |
| `could not convert string to float: ...` | A number was expected (coordinates, `wait`, `voice` speed). | Check the numbers. An unquoted value with spaces can also shift things around. |
| `No closing quotation` | An apostrophe in an unquoted value, or a missing `"`. | Wrap the value in double quotes. |
| `list index out of range` | A command is missing a part, e.g. `cast quandale` without coordinates. | Complete the line. |

These fail **silently** (no error, just the wrong result):

- An unknown **mood** or **pose** falls back to `neutral` / `idle`.
- An unknown **prop type** draws nothing. An unknown **background** becomes `void`.
- A misspelled **option** (`colour=` instead of `col=`) is ignored.
- A **character's mouth doesn't move** when its cast name differs from the speaker name.
- **`star` misspelled** in a `pop` means no ★ EXAM badge.
