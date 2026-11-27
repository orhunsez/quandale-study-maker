# Quandale Maker

**Turn a plain-text script into a narrated, animated study video, all on your own PC.**

Quandale Maker reads a short script, like a screenplay, and renders a vertical 1080×1920 video. It includes cartoon characters, natural-sounding voices, karaoke subtitles, background music and pop-up "term cards" that define each key concept.

It comes with a finished **9-episode series** that teaches the key terms of a university course on **data privacy and security in AI**. The episodes are built from the course slides and turned into one continuous story.

![Four frames from the series: quasi-identifiers, AES vs RSA, the Replit incident, the forget–remember trade-off](docs/preview.png)

> **The story:** Quandale is nine days into his first developer job at *ThreadVault*, an online clothing shop. Over nine episodes he "anonymizes" data that isn't anonymous, sends secrets over cafe wifi, lets an AI agent wipe the production database, and gets asked to make an AI forget a customer. Each mistake teaches a term from the course. Terms marked **★ EXAM** were flagged as exam-relevant.

---

## Contents

- [The episodes](#the-episodes)
- [Quick start (Windows)](#quick-start-windows)
- [Everyday use](#everyday-use)
- [Write your own episode](#write-your-own-episode)
- [How it works](#how-it-works)
- [Project layout](#project-layout)
- [Privacy](#privacy)
- [Troubleshooting](#troubleshooting)
- [Mac and Linux](#mac-and-linux)
- [Credits](#credits)

**More docs:**
- [docs/EPISODES.md](docs/EPISODES.md): what each episode covers, the cast, and a **glossary of all 195 terms**. Read this if you're here to study.
- [docs/SCRIPT_GUIDE.md](docs/SCRIPT_GUIDE.md): the complete script language, with a tested tutorial. Read this if you want to make or edit videos.

---

## The episodes

| # | Title | Topic | Length | Terms (★ exam) |
|---|---|---|---|---|
| 1 | The Name That Wasn't There | Privacy basics: PII, de-identification vs anonymization, GDPR | 4:08 | 18 (9★) |
| 2 | The Man at Table 4 | Cryptography: AES vs RSA, TLS, protocol attacks | 4:31 | 22 (9★) |
| 3 | The Glovebox | Homomorphic encryption | 3:17 | 13 (7★) |
| 4 | The FitWear Deal | Privacy-enhancing technologies, medical and HR data | 4:54 | 28 (4★) |
| 5 | The Bot That Knew Too Much | RAG leakage and defenses | 4:36 | 18 (1★) |
| 6 | Code Freeze | AI coding agents: risks, real incidents, sandboxing | 7:07 | 31 (11★) |
| 7 | Breakout | The 2026 agent breakout (ExploitGym → Hugging Face) | 4:44 | 22 (6★) |
| 8 | Agents vs Agents | Multi-agent attacks and defenses, plus the course project | 3:45 | 20 (6★) |
| 9 | Forget Me | Machine unlearning | 4:12 | 23 (5★) |

About 41 minutes in total. The scripts are in [`episodes/`](episodes). If finished videos are attached to this repository's [Releases](../../releases) page, you can just download and watch them, with no install needed.

---

## Quick start (Windows)

About 10 minutes, once. Everything installs **inside this folder** except Python itself.

**1. Install Python 3.12 or 3.13.** Open PowerShell and run:

```powershell
winget install -e --id Python.Python.3.12
```

Or download it from [python.org](https://www.python.org/downloads/) and tick **"Add python.exe to PATH"**. Avoid 3.14 for now, because some packages don't support it yet.

**2. Download this project.** Click the green **Code** button → **Download ZIP**, and unzip it somewhere simple like `C:\QuandaleMaker`. Or use git:

```powershell
git clone <this repository's URL> C:\QuandaleMaker
```

**3. Double-click `setup.bat`.** It creates a private Python environment in `.venv\`, installs the packages, downloads a headless Chromium browser, and downloads the Kokoro voice model (about 340 MB) into `models\`.

**4. Double-click `make_ep01.bat`.** When it finishes, the video is in `output\ep01.mp4`.

A 4-minute episode takes about **5–15 minutes** to render, depending on your PC. To uninstall, delete the folder.

---

## Everyday use

| To do this | Do this |
|---|---|
| Render episode 1 | Double-click `make_ep01.bat` |
| Render any script | Drag the `.txt` file onto `make.bat` |
| Quick low-quality check (half size, 15 fps, ~4× faster) | Drag the `.txt` file onto `preview.bat` |
| Render episodes 2–9 in one go | Double-click `make_all.bat`. It renders the most exam-relevant ones first and skips episode 1. |

For more control, open a terminal in this folder:

```powershell
.venv\Scripts\python.exe maker\build.py episodes\ep01.txt [options]
```

| Option | What it does |
|---|---|
| `--preview` | Half size, 15 fps. Fast check of timing and layout. |
| `--still 85` | Save one picture at second 85 instead of a video. The fastest way to check a layout. |
| `--from 60 --to 95` | Render only that part of the video. |
| `--voice kokoro` / `sapi` / `festival` / `silent` | Pick the voice engine. Default `auto`: Kokoro if downloaded, else the built-in Windows voice. `silent` makes no sound (timing is estimated). |
| `--no-music` | Leave out the background music, scene whooshes and term-card chimes. |
| `--workers 2` | Number of parallel render browsers. Default: half your CPU cores, max 4. Use `1` on a PC with little memory. |

**Output names:** `output\ep01.mp4` (full), `ep01_preview.mp4` (with `--preview`), `ep01_part.mp4` (with `--from` / `--to`), `ep01_85.0s.png` (with `--still`).

**Re-rendering is fast for voices.** Every voice clip is cached in `cache\`. After you edit a script, only the lines you changed get new voice clips. The picture is always re-rendered.

---

## Write your own episode

A script is a `.txt` file read top to bottom. Here is a complete one (tested):

```text
title What Is a Nonce?
episode 10

voice narrator af_heart
voice quandale am_puck
voice deniz am_fenrir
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
```

Save it as `episodes\nonce.txt` and drag it onto `preview.bat`. That's the whole workflow.

**The one rule that explains everything:** only spoken lines, `wait` and `scene` move the clock forward. Every other command (`cast`, `prop`, `pop`, `@...`) happens at the moment it appears between lines.

The full language, with every character, pose, mood, prop, background and action, is in **[docs/SCRIPT_GUIDE.md](docs/SCRIPT_GUIDE.md)**.

---

## How it works

```mermaid
flowchart LR
    S["episodes/ep01.txt"] --> P["build.py<br/>parse script"]
    P --> V["voice clips<br/>Kokoro or Windows voice<br/>(cached in cache/)"]
    V --> T["timeline.json<br/>every line, scene, card<br/>with exact times"]
    T --> R["headless Chromium<br/>engine draws each frame<br/>as SVG"]
    R --> F["ffmpeg<br/>H.264 video"]
    V --> A["audio mix<br/>voices + music + chimes"]
    F --> O["output/ep01.mp4"]
    A --> O
```

1. **Parse.** `maker/build.py` reads the script line by line. Errors name the line number.
2. **Voice.** Each spoken line becomes a voice clip. The clip's length sets the timing, so the video follows the voices.
3. **Timeline.** Everything is placed on one timeline and saved as `cache/work_<name>/timeline.json`.
4. **Draw.** `maker/engine/` is a small web page (`index.html` + `engine.js` + `art.js`). It can draw the frame for *any* time `t` from the timeline alone. Chromium screenshots it 30 times per second, and several browsers render different parts in parallel.
5. **Encode.** ffmpeg joins the frames, the voice track and a generated music bed into an MP4 with all metadata stripped.

All characters and backgrounds are flat vector art drawn in code (`art.js`). There are no image files to manage.

---

## Project layout

```text
QuandaleMaker/
├── episodes/            The scripts. ep01–ep09 = the series, test.txt = a 12-second look test
├── maker/
│   ├── build.py         The whole pipeline: parse → voices → timeline → render → mix
│   ├── get_voices.py    Downloads the Kokoro voice model (run by setup.bat)
│   └── engine/          The frame renderer (runs inside headless Chromium)
│       ├── index.html   Page layout and styles for subtitles, term cards and panels
│       ├── engine.js    Timeline → frame: movement, camera, subtitles, term cards
│       ├── art.js       All drawings: backgrounds, people, robots, props
│       └── fonts/       Inter font (SIL Open Font License)
├── docs/                EPISODES.md, SCRIPT_GUIDE.md, preview image
├── setup.bat            One-time setup
├── make.bat             Render a script (drag and drop)
├── preview.bat          Fast low-quality render (drag and drop)
├── make_ep01.bat        Render episode 1
├── make_all.bat         Render episodes 2–9
├── requirements.txt     numpy, playwright, imageio-ffmpeg, kokoro-onnx
│
│   Created on your PC, not in the repository:
├── .venv/               Private Python environment   (setup.bat)
├── models/              Kokoro voice model, ~340 MB   (setup.bat)
├── cache/               Voice clips + render work files, can grow past 1 GB (safe to delete)
└── output/              Finished videos and stills
```

---

## Privacy

- **The internet is only used during setup:** Python packages (pypi.org), the render browser (Playwright's download server) and the Kokoro voice (github.com).
- **While rendering, the browser is blocked from the internet.** Only local files can load, so nothing about your scripts leaves your PC.
- **The voice runs offline** after setup. No text is sent to any speech service.
- **No accounts, no API keys, no telemetry.**
- **Videos are stripped of metadata.** No user name or file paths are written into them.
- **To remove everything,** delete the folder. `cache\` only holds generated files and can be deleted any time.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| "Python is not installed" | Install Python (quick start step 1), close the window, run `setup.bat` again. |
| "Package install failed" | You probably only have Python 3.14. Install 3.12 and run `setup.bat` again. |
| The voice download failed | The maker still works with the Windows voice. To add Kokoro later, put `kokoro-v1.0.onnx` and `voices-v1.0.bin` into `models\` by hand. `setup.bat` prints the download links. |
| `ERROR: line 12: ...` | That line of your script has a typo. The common causes are listed in [SCRIPT_GUIDE.md → Common errors](docs/SCRIPT_GUIDE.md#common-errors). |
| `could not convert string to float: '#'` | You put a `# comment` at the end of a line. Comments must be on their own line. |
| Something looks wrong at second 85 | Run with `--still 85`, fix the script, check again. |
| Rendering is very slow or the PC freezes | Use `preview.bat` while editing, and `--workers 1` on low-memory PCs. |
| Disk is filling up | Delete `cache\`. The worst you lose is re-generating voice clips. |

---

## Mac and Linux

The `.bat` files are Windows-only, but `build.py` itself is cross-platform. This setup is untested. Run these in the project folder:

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m playwright install chromium      # on Linux, add --with-deps if Chromium won't start
.venv/bin/python maker/get_voices.py
.venv/bin/python maker/build.py episodes/ep01.txt
```

Without the Kokoro model, Linux falls back to Festival's `text2wave` if it's installed, otherwise to `--voice silent`.

---

## Credits

- **Voices:** [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) text-to-speech, run offline through `kokoro-onnx`.
- **Rendering:** [Playwright](https://playwright.dev/python/) + Chromium, video encoding with ffmpeg via `imageio-ffmpeg`.
- **Font:** [Inter](https://rsms.me/inter/), SIL Open Font License (`maker/engine/fonts/LICENSE-Inter.txt`).
- **Content:** The episodes are a student's study notes, based on the course slides and turned into a story. They are not official course material. ThreadVault and its staff are invented. Check facts and numbers against your own sources before citing them, and note that a few cards are marked *unconfirmed* on purpose.
