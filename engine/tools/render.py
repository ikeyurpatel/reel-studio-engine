"""Render the seek(t) film.
  python render.py stills OUT.jpg t1 t2 ...       -> contact sheet of frames
  python render.py chunk OUT.mp4 start end [fps] -> frames [start,end) as video (no audio)
  python render.py full OUT.mp4 [fps] [workers]   -> parallel chunks + concat
"""
import sys, subprocess, math, os, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = (ROOT / "film/index.html").as_uri()
FFMPEG = shutil.which("ffmpeg") or str(Path.home() / "VideoTools/bin/ffmpeg")
DUR = 98.21


def open_page(p):
    b = p.chromium.launch(args=["--force-color-profile=srgb", "--font-render-hinting=none", "--allow-file-access-from-files"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
    pg.goto(URL)
    pg.wait_for_function("window.ready === true", timeout=60000)
    return b, pg


def shot(pg, t, fmt="jpeg"):
    pg.evaluate(f"window.seek({t})")
    pg.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
    for k in range(4):
        try:
            return pg.screenshot(type=fmt, quality=97, timeout=90000) if fmt == "jpeg" else pg.screenshot(type="png", timeout=90000)
        except Exception as e:
            print("retry shot", t, e.__class__.__name__, flush=True)
    raise RuntimeError(f"screenshot failed at {t}")


def stills(out, times):
    from PIL import Image, ImageDraw
    import io
    with sync_playwright() as p:
        b, pg = open_page(p)
        ims = []
        for t in times:
            im = Image.open(io.BytesIO(shot(pg, float(t)))).convert("RGB").resize((270, 480))
            ImageDraw.Draw(im).text((6, 6), f"{float(t):.2f}s", fill="red")
            ims.append(im)
        b.close()
    cols = min(6, len(ims)); rows = math.ceil(len(ims) / cols)
    sh = Image.new("RGB", (270 * cols, 480 * rows), "white")
    for i, im in enumerate(ims):
        sh.paste(im, ((i % cols) * 270, (i // cols) * 480))
    sh.save(out, quality=88)


def chunk(out, start, end, fps=30):
    f0, f1 = round(start * fps), round(end * fps)
    ff = subprocess.Popen([FFMPEG, "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(fps), "-c:v", "png", "-i", "-",
                           "-c:v", "libx264", "-preset", "slower", "-crf", "10", "-profile:v", "high", "-tune", "film", "-pix_fmt", "yuv420p",
                           "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", str(out)],
                          stdin=subprocess.PIPE)
    with sync_playwright() as p:
        b, pg = open_page(p)
        for f in range(f0, f1):
            ff.stdin.write(shot(pg, f / fps, "png"))
            if (f - f0) % 150 == 0:
                print(f"{out.name}: frame {f - f0}/{f1 - f0}", flush=True)
        b.close()
    ff.stdin.close(); ff.wait()


def full(out, fps=30, workers=4):
    parts, procs = [], []
    step = DUR / workers
    for k in range(workers):
        part = out.parent / f"_part{k}.mp4"; parts.append(part)
        a, z = k * step, (k + 1) * step if k < workers - 1 else DUR
        a, z = round(a * fps) / fps, round(z * fps) / fps
        procs.append(subprocess.Popen([sys.executable, __file__, "chunk", str(part), str(a), str(z), str(fps)]))
    for pr in procs:
        pr.wait(); print('worker exit', pr.returncode, flush=True)
    lst = out.parent / "_parts.txt"
    lst.write_text("".join(f"file '{p.name}'\n" for p in parts))
    subprocess.run([FFMPEG, "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(out)], check=True)


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "stills":
        stills(sys.argv[2], sys.argv[3:])
    elif mode == "chunk":
        chunk(Path(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5]) if len(sys.argv) > 5 else 30)
    elif mode == "full":
        full(Path(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 30, int(sys.argv[4]) if len(sys.argv) > 4 else 4)
