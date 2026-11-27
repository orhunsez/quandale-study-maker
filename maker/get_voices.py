"""Downloads the free Kokoro voice model (about 340 MB) into the models folder. Runs once during setup."""
import sys, urllib.request
from pathlib import Path

MODELS = Path(__file__).resolve().parent.parent / "models"
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = {"kokoro-v1.0.onnx": 100_000_000, "voices-v1.0.bin": 10_000_000}


def fetch(name, min_size):
    dest = MODELS / name
    if dest.exists() and dest.stat().st_size >= min_size:
        print(f"  {name}: already here")
        return True
    tmp = dest.with_suffix(dest.suffix + ".part")
    print(f"  downloading {name} ...")
    try:
        with urllib.request.urlopen(BASE + name, timeout=60) as r, open(tmp, "wb") as f:
            total, got = int(r.headers.get("Content-Length") or 0), 0
            while True:
                chunk = r.read(1 << 20)
                if not chunk:
                    break
                f.write(chunk)
                got += len(chunk)
                if total:
                    print(f"\r    {got / 1e6:6.0f} / {total / 1e6:.0f} MB", end="", flush=True)
        print()
        if tmp.stat().st_size < min_size:
            raise IOError("file is too small, the download was cut off")
        tmp.replace(dest)
        return True
    except Exception as e:
        print(f"\n  Could not download {name}: {e}")
        if tmp.exists():
            tmp.unlink()
        return False


if __name__ == "__main__":
    MODELS.mkdir(exist_ok=True)
    print("Getting the Kokoro voice (free, runs offline after this):")
    ok = all([fetch(n, s) for n, s in FILES.items()])
    if not ok:
        print("\nThe voice download failed. The maker still works with the built-in Windows voice.")
        print("To add Kokoro later, download these two files by hand and put them in the 'models' folder:")
        for n in FILES:
            print("   " + BASE + n)
        sys.exit(0)
    print("Voice ready.")
