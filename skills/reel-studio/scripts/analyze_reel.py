#!/usr/bin/env python3
"""Reel Studio analyzer: one command turns a reel (URL or file) into evidence.

Usage (run with the VideoTools venv):
  ~/VideoTools/venv/bin/python analyze_reel.py <url-or-file> [--out DIR] [--model small|medium]
         [--no-listen] [--no-transcript] [--step 2.0]

Writes into DIR (default ~/ReelStudio/analysis/<slug>):
  reel.mp4            the video (downloaded with yt-dlp when given a URL)
  probe.json          streams, size, fps, duration
  changes.json        per-frame visual change curve + hard-change peaks
  sheet.jpg           contact sheet, one frame every --step seconds, timestamped
  sheet_changes.jpg   frames just before/after each hard change
  transcript.json     voice-over segments + word timestamps (faster-whisper)
  audio.json          loudness (EBU R128), tempo, beats, onsets
  earshot.txt/.json   earshot timeline: music/voice/SFX sections and events
  REPORT.md           summary to read first
"""
import argparse, json, os, re, subprocess, sys, shutil
from pathlib import Path

HOME = Path.home()
FFMPEG = shutil.which("ffmpeg") or str(HOME / "VideoTools/bin/ffmpeg")
FFPROBE = shutil.which("ffprobe") or str(HOME / "VideoTools/bin/ffprobe")
VENV_BIN = HOME / "VideoTools/venv/bin"


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def slug_for(src):
    m = re.search(r"/(reel|p|shorts|video)/([A-Za-z0-9_-]+)", src)
    if m:
        return m.group(2)
    return re.sub(r"[^A-Za-z0-9_-]+", "-", Path(src).stem)[:40] or "reel"


def fetch(src, out):
    dst = out / "reel.mp4"
    if dst.exists():
        return dst
    if re.match(r"https?://", src):
        ytdlp = shutil.which("yt-dlp") or str(VENV_BIN / "yt-dlp")
        r = run([ytdlp, "-q", "--no-warnings", "-f", "bv*+ba/b", "--merge-output-format", "mp4",
                 "-o", str(out / "reel.%(ext)s"), src])
        if not dst.exists():
            cands = list(out.glob("reel.*"))
            if cands:
                run([FFMPEG, "-v", "error", "-y", "-i", str(cands[0]), "-c", "copy", str(dst)])
        if not dst.exists():
            sys.exit("download failed (login wall? try: yt-dlp --cookies-from-browser chrome ...)\n" + r.stderr[-800:])
    else:
        shutil.copy(src, dst)
    return dst


def probe(video, out):
    r = run([FFPROBE, "-v", "error", "-print_format", "json", "-show_streams", "-show_format", str(video)])
    info = json.loads(r.stdout)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), {})
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    num, den = (v.get("r_frame_rate", "30/1").split("/") + ["1"])[:2]
    p = {"width": v.get("width"), "height": v.get("height"), "fps": round(float(num) / float(den or 1), 3),
         "vcodec": v.get("codec_name"), "duration": float(info["format"]["duration"]),
         "has_audio": a is not None, "acodec": a and a.get("codec_name"),
         "size_mb": round(int(info["format"]["size"]) / 1e6, 2)}
    (out / "probe.json").write_text(json.dumps(p, indent=2))
    return p


def changes(video, out, fps):
    import cv2, numpy as np
    cap = cv2.VideoCapture(str(video))
    prev, rows, i = None, [], 0
    while True:
        ok, f = cap.read()
        if not ok:
            break
        g = cv2.cvtColor(cv2.resize(f, (135, 240)), cv2.COLOR_BGR2GRAY).astype(np.float32)
        if prev is not None:
            rows.append((i / fps, float(np.abs(g - prev).mean())))
        prev, i = g, i + 1
    d = np.array(rows) if rows else np.zeros((0, 2))
    peaks, motion = [], []
    if len(d):
        win = max(3, int(fps / 4))
        thr = max(np.percentile(d[:, 1], 97), 3 * np.median(d[:, 1]) + 0.5)
        for k, (t, v) in enumerate(d):
            if v > thr and v == d[max(0, k - win):k + win, 1].max():
                peaks.append(round(float(t), 3))
        # share of time something is moving (still frames ~0)
        motion = float((d[:, 1] > 0.15).mean())
    res = {"frames": i, "hard_changes": peaks, "moving_share": round(motion, 3) if peaks or len(d) else 0,
           "curve_per_0.5s": [round(float(d[(d[:, 0] >= s) & (d[:, 0] < s + .5), 1].mean()), 2)
                               for s in np.arange(0, d[-1, 0] if len(d) else 0, .5)]}
    (out / "changes.json").write_text(json.dumps(res, indent=1))
    return res


def sheet(video, out, dur, step):
    n = max(1, int(dur // step) + 1)
    cols = 10
    rows = (n + cols - 1) // cols
    vf = (f"fps=1/{step},scale=216:384,"
          f"drawtext=text='%{{pts\\:hms}}':x=6:y=6:fontsize=16:fontcolor=red:box=1:boxcolor=white@0.7,"
          f"tile={cols}x{rows}")
    env = dict(os.environ, FONTCONFIG_FILE="/dev/null")
    r = run([FFMPEG, "-v", "error", "-y", "-i", str(video), "-vf", vf, "-frames:v", "1", str(out / "sheet.jpg")], env=env)
    if r.returncode:  # drawtext needs a font; fall back without labels
        vf = f"fps=1/{step},scale=216:384,tile={cols}x{rows}"
        run([FFMPEG, "-v", "error", "-y", "-i", str(video), "-vf", vf, "-frames:v", "1", str(out / "sheet.jpg")])


def change_sheet(video, out, peaks):
    if not peaks:
        return
    import cv2, numpy as np
    cap = cv2.VideoCapture(str(video))
    tiles = []
    for t in peaks[:12]:
        pair = []
        for tt in (max(0, t - 0.15), t + 0.15):
            cap.set(cv2.CAP_PROP_POS_MSEC, tt * 1000)
            ok, f = cap.read()
            if ok:
                f = cv2.resize(f, (180, 320))
                cv2.putText(f, f"{tt:.2f}s", (5, 20), cv2.FONT_HERSHEY_SIMPLEX, .55, (0, 0, 255), 2)
                pair.append(f)
        if len(pair) == 2:
            tiles.append(np.hstack(pair + [np.full((320, 12, 3), 255, np.uint8)]))
    if tiles:
        rows = [np.hstack(tiles[i:i + 4]) for i in range(0, len(tiles), 4)]
        w = max(r.shape[1] for r in rows)
        rows = [np.pad(r, ((0, 0), (0, w - r.shape[1]), (0, 0)), constant_values=255) for r in rows]
        cv2.imwrite(str(out / "sheet_changes.jpg"), np.vstack(rows))


def extract_audio(video, out):
    run([FFMPEG, "-v", "error", "-y", "-i", str(video), "-vn", "-ac", "1", "-ar", "16000", str(out / "a16k.wav")])
    run([FFMPEG, "-v", "error", "-y", "-i", str(video), "-vn", "-ac", "2", "-ar", "48000", str(out / "a48k.wav")])


def transcript(out, model_name):
    import soundfile as sf
    from faster_whisper import WhisperModel
    a, _ = sf.read(str(out / "a16k.wav"), dtype="float32")  # numpy input avoids the PyAV decode path
    m = WhisperModel(model_name, device="cpu", compute_type="int8")
    segs, info = m.transcribe(a, word_timestamps=True, vad_filter=True)
    data = {"language": info.language, "prob": round(info.language_probability, 2), "segments": []}
    for s in segs:
        data["segments"].append({"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip(),
                                 "words": [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)}
                                           for w in (s.words or [])]})
    (out / "transcript.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
    return data


def audio_stats(video, out):
    import librosa, numpy as np
    r = run([FFMPEG, "-i", str(video), "-af", "ebur128=peak=true", "-f", "null", "-"])
    tail = r.stderr[r.stderr.rfind("Summary:"):]
    g = lambda k: (re.search(k + r":\s+(-?[\d.]+)", tail) or [None, None])[1]
    y, sr = librosa.load(str(out / "a48k.wav"), sr=22050)
    tempo, beats = librosa.beat.beat_track(y=y, sr=sr)
    onsets = librosa.onset.onset_detect(y=y, sr=sr, units="time")
    res = {"integrated_lufs": g("I"), "lra": g("LRA"), "true_peak_dbfs": g("Peak"),
           "tempo_bpm": round(float(np.atleast_1d(tempo)[0]), 1),
           "beats": [round(float(t), 2) for t in librosa.frames_to_time(beats, sr=sr)],
           "onsets_per_s": round(len(onsets) / max(1e-3, len(y) / sr), 2)}
    (out / "audio.json").write_text(json.dumps(res, indent=1))
    return res


def listen(video, out):
    earshot = shutil.which("earshot") or str(VENV_BIN / "earshot")
    r = run([earshot, "timeline", str(video)])
    txt = "\n".join(l for l in r.stdout.splitlines() if not l.startswith("objc"))
    (out / "earshot.txt").write_text(txt)  # one listening pass (~3-5 min on CPU); add --json by hand if needed
    return txt.split("\n\n")[0] if txt else "(earshot gave no output: " + r.stderr[-300:] + ")"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("--out")
    ap.add_argument("--model", default="small")
    ap.add_argument("--step", type=float, default=2.0)
    ap.add_argument("--no-listen", action="store_true")
    ap.add_argument("--no-transcript", action="store_true")
    a = ap.parse_args()
    out = Path(a.out).expanduser() if a.out else HOME / "ReelStudio/analysis" / slug_for(a.src)
    out.mkdir(parents=True, exist_ok=True)
    video = fetch(a.src, out)
    p = probe(video, out); print("probe", p, flush=True)
    c = changes(video, out, p["fps"]); print("hard changes", c["hard_changes"], flush=True)
    sheet(video, out, p["duration"], a.step); change_sheet(video, out, c["hard_changes"])
    tr, au, ear = None, None, None
    if p["has_audio"]:
        extract_audio(video, out)
        au = audio_stats(video, out); print("audio", {k: v for k, v in au.items() if k != "beats"}, flush=True)
        if not a.no_transcript:
            tr = transcript(out, a.model); print("language", tr["language"], len(tr["segments"]), "segments", flush=True)
        if not a.no_listen:
            ear = listen(video, out)
    words = sum(len(s["words"]) for s in tr["segments"]) if tr else 0
    md = [f"# Reel analysis: {slug_for(a.src)}", "", f"Source: {a.src}", "",
          "## Technical",
          f"- {p['width']}x{p['height']} @ {p['fps']} fps, {p['duration']:.1f}s, {p['vcodec']}/{p['acodec']}, {p['size_mb']} MB",
          f"- Hard visual changes ({len(c['hard_changes'])}): {', '.join(f'{t:.2f}s' for t in c['hard_changes']) or 'none'}",
          f"- Average shot/beat length: {p['duration'] / (len(c['hard_changes']) + 1):.1f}s between hard changes "
          "(few hard changes + constant motion = morph/continuous style)", ""]
    if au:
        md += ["## Audio", f"- Loudness {au['integrated_lufs']} LUFS integrated, LRA {au['lra']}, peak {au['true_peak_dbfs']}",
               f"- Tempo estimate {au['tempo_bpm']} BPM, {len(au['beats'])} beats, {au['onsets_per_s']} onsets/s", ""]
    if tr:
        md += ["## Voice-over", f"- Language {tr['language']} ({tr['prob']}), {len(tr['segments'])} segments, "
               f"{words} words, ~{words / max(1, p['duration']):.1f} words/s", ""]
        md += [f"- {s['start']:.2f}-{s['end']:.2f} {s['text']}" for s in tr["segments"]] + [""]
    if ear:
        md += ["## Listening (earshot)", ear, "", "Full event list: earshot.txt", ""]
    md += ["## Read next", "- sheet.jpg (whole reel), sheet_changes.jpg (before/after each hard change)",
           "- Then fill the STYLE BREAKDOWN in SKILL.md section 2 from what you see."]
    (out / "REPORT.md").write_text("\n".join(md))
    print("REPORT", out / "REPORT.md")


if __name__ == "__main__":
    main()
