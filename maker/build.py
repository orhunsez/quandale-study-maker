"""Quandale Maker - turns an episode script (.txt) into a narrated vertical video.

Usage:  python maker/build.py episodes/ep01.txt [--preview] [--voice kokoro|sapi|festival|silent]
                                            [--still 12.5] [--from 10 --to 40] [--workers 2] [--no-music]
Everything runs on this computer. While rendering, the browser is blocked from the internet.
"""
import argparse, hashlib, json, math, os, re, shlex, shutil, subprocess, sys, tempfile, time, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
ENGINE = ROOT / "maker" / "engine" / "index.html"
CACHE, OUT, MODELS = ROOT / "cache", ROOT / "output", ROOT / "models"
SR, W, H = 24000, 1080, 1920
DEFAULT_COLORS = ["#ffbe46", "#5ad6c8", "#ff8fa3", "#a78bfa", "#7cf0b0", "#6bd3ff", "#ff9f68", "#f5f5f5"]


def die(msg):
    print("\nERROR: " + msg)
    sys.exit(1)


def ffmpeg_exe():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        if shutil.which("ffmpeg"):
            return "ffmpeg"
    die("ffmpeg not found. Run setup.bat again (it installs imageio-ffmpeg).")


def conv(v):
    try:
        return float(v) if re.fullmatch(r"-?\d+(\.\d+)?", v) else v
    except Exception:
        return v


def kv_and_rest(tokens):
    kv, rest = {}, []
    for tk in tokens:
        if "=" in tk and re.match(r"^[A-Za-z_]\w*=", tk):
            k, v = tk.split("=", 1)
            kv[k] = conv(v)
        else:
            rest.append(tk)
    return kv, rest


# ---------------------------------------------------------------- parsing
def parse(path):
    meta = {"title": "", "episode": "", "voices": {"narrator": ("af_heart", 1.0)}, "colors": {}, "looks": {}, "gap": 0.28, "names": {}}
    items = []
    for no, raw in enumerate(Path(path).read_text(encoding="utf-8").splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        head, _, rest = line.partition(" ")
        rest = rest.strip()
        try:
            if head in ("title", "episode"):
                meta[head] = rest
            elif head == "gap":
                meta["gap"] = float(rest)
            elif head == "voice":
                p = rest.split()
                meta["voices"][p[0]] = (p[1], float(p[2]) if len(p) > 2 else 1.0)
            elif head == "color":
                p = rest.split()
                meta["colors"][p[0]] = p[1]
            elif head == "name":
                spk, _, nm = rest.partition(" ")
                meta["names"][spk] = nm.strip()
            elif head == "look":
                toks = shlex.split(rest)
                meta["looks"][toks[0]] = kv_and_rest(toks[1:])[0]
            elif head == "scene":
                kv, r = kv_and_rest(shlex.split(rest))
                items.append(("scene", no, r[0], r[1] if len(r) > 1 else "", kv))
            elif head in ("cast", "prop"):
                kv, r = kv_and_rest(shlex.split(rest))
                ident, r = r[0], r[1:]
                typ = None
                if r and not re.fullmatch(r"-?\d+(\.\d+)?", r[0]) and r[0] != "at":
                    typ, r = r[0], r[1:]
                r = [x for x in r if x != "at"]
                items.append((head, no, ident, typ, float(r[0]), float(r[1]), kv))
            elif head.startswith("@"):
                toks = shlex.split(rest)
                off = 0.0
                if toks and re.fullmatch(r"\+\d+(\.\d+)?", toks[-1]):
                    off = float(toks.pop()[1:])
                kv, r = kv_and_rest(toks)
                items.append(("act", no, head[1:], r[0] if r else "", r[1:], kv, off))
            elif head == "pop":
                off = 0.0
                m = re.search(r"\s\+(\d+(\.\d+)?)\s*$", rest)
                if m:
                    off, rest = float(m.group(1)), rest[: m.start()]
                parts = [x.strip() for x in rest.split("|")]
                items.append(("pop", no, parts[0], parts[1] if len(parts) > 1 else "", len(parts) > 2 and parts[2].lower().startswith("star"), off))
            elif head == "wait":
                items.append(("wait", no, float(rest)))
            else:
                m = re.match(r"^([A-Za-z_][\w-]*)\s*:\s*(.+)$", line)
                if not m:
                    die(f"line {no}: I don't understand: {line}")
                spk, text = m.group(1), m.group(2)
                if spk not in meta["voices"]:
                    die(f"line {no}: speaker '{spk}' has no 'voice {spk} ...' line at the top")
                shown, _, spoken = text.partition("||")
                items.append(("line", no, spk, shown.strip(), (spoken or shown).strip()))
        except (IndexError, ValueError) as e:
            die(f"line {no}: {e}: {line}")
    return meta, items


# ---------------------------------------------------------------- voices
class Voice:
    def __init__(self, engine):
        self.engine = engine
        if engine == "auto":
            if (MODELS / "kokoro-v1.0.onnx").exists() and (MODELS / "voices-v1.0.bin").exists():
                self.engine = "kokoro"
            elif os.name == "nt":
                self.engine = "sapi"
            elif shutil.which("text2wave"):
                self.engine = "festival"
            else:
                self.engine = "silent"
        self.k = None
        print(f"Voice engine: {self.engine}")

    def synth(self, text, voice, speed):
        key = hashlib.sha1(f"{self.engine}|{voice}|{speed}|{text}".encode()).hexdigest()[:20]
        CACHE.mkdir(exist_ok=True)
        f = CACHE / f"{key}.wav"
        if f.exists():
            return read_wav(f)
        if self.engine == "kokoro":
            if self.k is None:
                from kokoro_onnx import Kokoro
                self.k = Kokoro(str(MODELS / "kokoro-v1.0.onnx"), str(MODELS / "voices-v1.0.bin"))
            lang = "en-gb" if voice[:1] == "b" else "en-us"
            try:
                samples, sr = self.k.create(text, voice=voice, speed=speed, lang=lang)
            except Exception as e:
                fb = "af_heart" if voice[1:2] == "f" else "am_michael"
                print(f"    (voice '{voice}' failed: {e}; using {fb})")
                samples, sr = self.k.create(text, voice=fb, speed=speed, lang="en-us")
            a = resample(np.asarray(samples, dtype=np.float32), sr)
        elif self.engine == "sapi":
            a = self._sapi(text, voice, speed)
        elif self.engine == "festival":
            a = self._festival(text, voice)
        else:
            a = np.zeros(int(SR * max(1.2, len(text.split()) * 0.36)), dtype=np.float32)
        a = trim(a)
        write_wav(f, a)
        return a

    def _sapi(self, text, voice, speed):
        female = voice[1:2] == "f"
        with tempfile.TemporaryDirectory() as d:
            tf, wf = Path(d) / "t.txt", Path(d) / "o.wav"
            tf.write_text(text, encoding="utf-8")
            rate = int(max(-10, min(10, round((speed - 1) * 10))))
            ps = ("Add-Type -AssemblyName System.Speech;$s=New-Object System.Speech.Synthesis.SpeechSynthesizer;"
                  f"try{{$s.SelectVoiceByHints([System.Speech.Synthesis.VoiceGender]::{'Female' if female else 'Male'})}}catch{{}};"
                  f"$s.Rate={rate};$s.SetOutputToWaveFile($env:QM_WAV);$s.Speak((Get-Content -Raw -Encoding UTF8 -LiteralPath $env:QM_TXT));$s.Dispose()")
            env = dict(os.environ, QM_WAV=str(wf), QM_TXT=str(tf))
            subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True, capture_output=True, env=env)
            return read_wav(wf)

    def _festival(self, text, voice):
        with tempfile.TemporaryDirectory() as d:
            tf, wf, sc = Path(d) / "t.txt", Path(d) / "o.wav", Path(d) / "v.scm"
            tf.write_text(text, encoding="utf-8")
            sc.write_text("(voice_cmu_us_slt_arctic_hts)" if voice[1:2] == "f" else "(voice_kal_diphone)")
            subprocess.run(["text2wave", "-eval", str(sc), str(tf), "-o", str(wf)], check=True, capture_output=True)
            return read_wav(wf)


def read_wav(path):
    with wave.open(str(path), "rb") as w:
        sr, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth()
        raw = w.readframes(n)
    a = np.frombuffer(raw, dtype=np.int16 if sw == 2 else np.uint8).astype(np.float32)
    a = a / 32768.0 if sw == 2 else (a - 128) / 128.0
    if ch > 1:
        a = a.reshape(-1, ch).mean(axis=1)
    return resample(a, sr)


def write_wav(path, a, sr=SR):
    a = np.clip(a, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((a * 32767).astype(np.int16).tobytes())


def resample(a, sr):
    if sr == SR or len(a) == 0:
        return a.astype(np.float32)
    n = int(len(a) * SR / sr)
    return np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype(np.float32)


def trim(a, thr=0.012):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0:
        return a
    pad = int(0.05 * SR)
    return a[max(0, idx[0] - pad): idx[-1] + pad]


# ---------------------------------------------------------------- timeline
def build_timeline(meta, items, voice):
    t, scenes, cur, lines, pops, clips = 0.0, [], None, [], [], []
    spk_colors, palette = dict(meta["colors"]), iter(DEFAULT_COLORS)
    n_lines = sum(1 for it in items if it[0] == "line")
    done = 0
    for it in items:
        kind = it[0]
        if kind == "scene":
            _, no, bg, variant, kv = it
            if cur is not None:
                t += 0.35
                cur["end"] = t
            cam = [float(x) for x in str(kv.get("cam", "540,960,1")).split(",")]
            cur = {"start": t, "end": None, "bg": bg, "variant": variant, "elements": [], "cam": [], "cam0": {"x": cam[0], "y": cam[1], "z": cam[2]}}
            scenes.append(cur)
            t += 0.4
            continue
        if cur is None:
            die(f"line {it[1]}: put a 'scene ...' line before anything else")
        if kind in ("cast", "prop"):
            _, no, ident, typ, x, y, kv = it
            params = dict(meta["looks"].get(ident, {}))
            params.update(kv)
            typ = typ or params.pop("type", None) or ("person" if kind == "cast" else "label")
            params.pop("type", None)
            z = float(params.pop("z", 2 if kind == "cast" else 1))
            cur["elements"].append({"id": ident, "kind": kind, "type": typ, "x": x, "y": y, "z": z, "params": params,
                                    "t0": round(t, 3), "instant": (t - cur["start"]) < 0.5, "actions": []})
        elif kind == "act":
            _, no, target, verb, args, kv, off = it
            at = round(t + off, 3)
            if target == "cam":
                a = [float(v) for v in ([verb] + args)]
                cur["cam"].append({"t": at, "x": a[0], "y": a[1], "z": a[2], "dur": a[3] if len(a) > 3 else 1.0})
                continue
            el = next((e for e in reversed(cur["elements"]) if e["id"] == target), None)
            if el is None:
                die(f"line {no}: '@{target}' - nothing called '{target}' in this scene")
            el["actions"].append({"t": at, "verb": verb, "args": [conv(a) for a in args], "kv": kv})
        elif kind == "pop":
            _, no, term, meaning, star, off = it
            pops.append({"t": round(t + off, 3), "term": term, "meaning": meaning, "star": star})
        elif kind == "wait":
            t += it[2]
        elif kind == "line":
            _, no, spk, shown, spoken = it
            v, speed = meta["voices"][spk]
            done += 1
            print(f"  voice {done}/{n_lines}: {spk}: {shown[:60]}", flush=True)
            audio = voice.synth(spoken, v, speed)
            dur = len(audio) / SR
            if spk != "narrator" and spk not in spk_colors:
                spk_colors[spk] = next(palette, "#ffffff")
            name = "" if spk == "narrator" else meta["names"].get(spk, spk.upper())
            lines.append({"start": round(t, 3), "end": round(t + dur, 3), "speaker": spk, "text": shown, "name": name, "color": spk_colors.get(spk, "#fff")})
            clips.append((t, audio))
            t += dur + meta["gap"]
    t += 1.2
    if cur is not None:
        cur["end"] = t
    tl = {"title": meta["title"], "episode": meta["episode"], "duration": round(t, 3), "scenes": scenes, "lines": lines, "pops": pops}
    return tl, clips


# ---------------------------------------------------------------- audio
def mix_audio(tl, clips, music=True):
    n = int((tl["duration"] + 0.5) * SR)
    voice = np.zeros(n, np.float32)
    for start, a in clips:
        i = int(start * SR)
        voice[i:i + len(a)] += a[: max(0, n - i)]
    pk = np.max(np.abs(voice)) or 1
    voice *= 0.9 / pk
    out = voice.copy()
    tt = np.arange(n) / SR
    if music:
        chords = [[110, 138.6, 164.8], [98, 123.5, 146.8], [87.3, 110, 130.8], [98, 123.5, 164.8]]
        bed = np.zeros(n, np.float32)
        seg = 6.0
        for k in range(int(tl["duration"] / seg) + 2):
            a, b = int(k * seg * SR), int((k * seg + seg + 2.5) * SR)
            a, b = min(a, n), min(b, n)
            if a >= b:
                continue
            x = tt[a:b] - k * seg
            env = np.minimum(1, x / 2.5) * np.minimum(1, np.maximum(0, (seg + 2.5 - x) / 2.5))
            for f in chords[k % 4]:
                bed[a:b] += env * (0.55 * np.sin(2 * np.pi * f * x) + 0.2 * np.sin(2 * np.pi * f * 2.003 * x + 1) + 0.1 * np.sin(2 * np.pi * f * 3 * x))
        bed *= 0.85 + 0.15 * np.sin(2 * np.pi * 0.07 * tt)
        bed = np.convolve(bed, np.ones(24) / 24, mode="same")
        bed /= (np.max(np.abs(bed)) or 1)
        speech = np.zeros(n, np.float32)
        for ln in tl["lines"]:
            speech[int(ln["start"] * SR): int(ln["end"] * SR)] = 1
        duck = np.convolve(speech, np.ones(int(0.4 * SR)) / int(0.4 * SR), mode="same")
        out += bed * (0.11 - 0.06 * duck)
        rng = np.random.default_rng(3)
        for sc in tl["scenes"][1:]:                       # soft whoosh at scene changes
            i, L = int((sc["start"] - 0.35) * SR), int(0.7 * SR)
            if 0 <= i < n - L:
                nz = np.convolve(rng.standard_normal(L), np.ones(30) / 30, mode="same")
                out[i:i + L] += nz * np.sin(np.linspace(0, np.pi, L)) ** 2 * 0.12
        for p in tl["pops"]:                                # little chime for each term card
            i, L = int(p["t"] * SR), int(0.18 * SR)
            if 0 <= i < n - L:
                x = np.arange(L) / SR
                out[i:i + L] += 0.08 * np.sin(2 * np.pi * (880 + 900 * x) * x) * np.exp(-x * 18)
    out *= 0.95 / (np.max(np.abs(out)) or 1)
    return out


# ---------------------------------------------------------------- rendering
def render_chunk(job):
    idx, f0, f1, fps, scale, tl_file, seg = job
    from playwright.sync_api import sync_playwright
    ff = ffmpeg_exe()
    tmp = str(seg) + ".part.mp4"
    cmd = [ff, "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(fps), "-c:v", "mjpeg", "-i", "-",
           "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(fps), tmp]
    tl = json.loads(Path(tl_file).read_text(encoding="utf-8"))
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        ctx = br.new_context(viewport={"width": W, "height": H}, device_scale_factor=scale)
        ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())  # no internet
        page = ctx.new_page()
        page.goto(ENGINE.as_uri())
        page.evaluate("tl => load(tl)", tl)
        page.evaluate("document.fonts.ready.then(() => true)")
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        t0 = time.time()
        for f in range(f0, f1):
            page.evaluate("t => renderAt(t)", f / fps)
            proc.stdin.write(page.screenshot(type="jpeg", quality=92))
            if idx == 0 and (f - f0) % 60 == 0 and f > f0:
                done = f - f0
                eta = (time.time() - t0) / done * (f1 - f)
                print(f"  rendering... {100 * done / (f1 - f0):4.0f}%  (about {eta / 60:.1f} min left)", flush=True)
        proc.stdin.close()
        rc = proc.wait()
        br.close()
    if rc != 0:
        raise RuntimeError("ffmpeg failed on a chunk")
    os.replace(tmp, seg)
    return str(seg)


def still(tl_file, t, out_png):
    from playwright.sync_api import sync_playwright
    tl = json.loads(Path(tl_file).read_text(encoding="utf-8"))
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        ctx = br.new_context(viewport={"width": W, "height": H})
        ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())
        page = ctx.new_page()
        page.goto(ENGINE.as_uri())
        page.evaluate("tl => load(tl)", tl)
        page.evaluate("document.fonts.ready.then(() => true)")
        page.evaluate("t => renderAt(t)", t)
        page.screenshot(path=str(out_png))
        br.close()


def main():
    try:
        sys.stdout.reconfigure(errors="replace")
    except Exception:
        pass
    ap = argparse.ArgumentParser(description="Render an episode script into a video.")
    ap.add_argument("script")
    ap.add_argument("--voice", default="auto", choices=["auto", "kokoro", "sapi", "festival", "silent"])
    ap.add_argument("--preview", action="store_true", help="half size, 15 fps: fast check")
    ap.add_argument("--still", type=float, help="save one picture at this second and stop")
    ap.add_argument("--from", dest="t_from", type=float, default=0)
    ap.add_argument("--to", dest="t_to", type=float)
    ap.add_argument("--workers", type=int, default=max(1, min(4, (os.cpu_count() or 2) // 2)))
    ap.add_argument("--no-music", action="store_true")
    a = ap.parse_args()

    src = Path(a.script).resolve()
    if not src.exists():
        die(f"script not found: {a.script}")
    OUT.mkdir(exist_ok=True)
    work = ROOT / "cache" / ("work_" + src.stem)
    work.mkdir(parents=True, exist_ok=True)

    print(f"Reading {src.name}")
    meta, items = parse(src)
    voice = Voice(a.voice)
    tl, clips = build_timeline(meta, items, voice)
    tl_file = work / "timeline.json"
    tl_file.write_text(json.dumps(tl), encoding="utf-8")
    print(f"Length: {tl['duration']:.1f} s, {len(tl['scenes'])} scenes, {len(tl['lines'])} lines, {len(tl['pops'])} term cards")

    if a.still is not None:
        png = OUT / f"{src.stem}_{a.still:.1f}s.png"
        still(tl_file, a.still, png)
        print(f"Saved {png}")
        return

    fps, scale = (15, 0.5) if a.preview else (30, 1)
    t1 = min(a.t_to if a.t_to else tl["duration"], tl["duration"])
    f0, f1 = int(a.t_from * fps), int(t1 * fps)
    nw = max(1, min(a.workers, (f1 - f0) // 60 or 1))
    step = math.ceil((f1 - f0) / nw)
    jobs = [(i, f0 + i * step, min(f1, f0 + (i + 1) * step), fps, scale, str(tl_file), work / f"seg{i:02d}.mp4") for i in range(nw)]
    jobs = [j for j in jobs if j[1] < j[2]]
    print(f"Rendering {f1 - f0} frames with {len(jobs)} worker(s)...")
    if len(jobs) == 1:
        segs = [render_chunk(jobs[0])]
    else:
        import multiprocessing as mp
        with mp.get_context("spawn").Pool(len(jobs)) as pool:
            segs = pool.map(render_chunk, jobs)

    ff = ffmpeg_exe()
    lst = work / "list.txt"
    lst.write_text("".join(f"file '{Path(s).as_posix()}'\n" for s in segs), encoding="utf-8")
    vid = work / "video.mp4"
    subprocess.run([ff, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(vid)], check=True)
    audio = mix_audio(tl, clips, music=not a.no_music)
    s0, s1 = int(a.t_from * SR), int(t1 * SR)
    wav = work / "mix.wav"
    write_wav(wav, audio[s0:s1])
    name = src.stem + ("_preview" if a.preview else "") + ("_part" if (a.t_from or a.t_to) else "") + ".mp4"
    final = OUT / name
    tmp = OUT / (name + ".part.mp4")
    subprocess.run([ff, "-y", "-loglevel", "error", "-i", str(vid), "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", "-map_metadata", "-1", "-fflags", "+bitexact", "-movflags", "+faststart", str(tmp)], check=True)
    os.replace(tmp, final)
    print(f"\nDone: {final}")


if __name__ == "__main__":
    main()
