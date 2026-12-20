"""Mix VO + music + SFX -> audio/mix_raw.wav, master to -14 LUFS -> audio/mix_final.wav.
SFX times come from audio/cues.json (window.CUES in film.js)."""
import subprocess, shutil, json, re, numpy as np, soundfile as sf, pyloudnorm as pyln
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent; A = ROOT / "audio"
FF = shutil.which("ffmpeg") or str(Path.home() / "VideoTools/bin/ffmpeg"); SR = 48000; DUR = 98.21
C = json.load(open(A / "cues.json"))
MUSIC_UNDER_VO = 16.0  # dB, Keyur-approved level

def load(p):
    raw = subprocess.run([FF, "-v", "error", "-i", str(p), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def db(x): return 10 ** (x / 20)
N = int(DUR * SR); bus = {k: np.zeros((N, 2), np.float32) for k in ("vo", "music", "sfx")}
def put(name, clip, t, g, pan=0.0):
    i = int(round(t * SR)); j = max(0, i); c = clip[j - i:]; c = c[:max(0, N - j)].copy()
    if pan: c[:, 0] *= min(1, 1 - pan); c[:, 1] *= min(1, 1 + pan)
    bus[name][j:j + len(c)] += c * g

vo = load(ROOT / "assets/vo.mp3"); put("vo", vo, 0.0, 1.0)
meter = pyln.Meter(SR)
mu = load(A / "music.mp3")[:N]; mu = np.pad(mu, ((0, N - len(mu)), (0, 0)))
env = np.ones(N, np.float32); fi = int(.3 * SR); env[:fi] = np.linspace(0, 1, fi)
fo0 = int((DUR - 2.2) * SR); env[fo0:] = np.linspace(1, 0, N - fo0)
# short music dips under the chapter wipes so the glitch hits read, then swell back
tt = np.arange(N) / SR
v = np.abs(vo[:, 0]); k = int(.3 * SR); vs = np.convolve(v, np.ones(k) / k, mode="same")
vs = np.pad(vs, (0, max(0, N - len(vs))))[:N]
duck = 1 - .6 * np.clip(vs / (np.percentile(vs, 90) + 1e-6), 0, 1)
L_vo = meter.integrated_loudness(bus["vo"]); L_mu = meter.integrated_loudness(mu * env[:, None])
gain = L_vo - MUSIC_UNDER_VO - L_mu
put("music", mu * (env * duck)[:, None], 0.0, db(gain))
print(f"VO {L_vo:.1f} LUFS, music raw {L_mu:.1f} -> gain {gain:.1f} dB")

# v2 SFX: CC0 library github.com/wyzowl/sfx-kit (~/VideoTools/sfxlib/sfx-kit), every cue normalised to peak 0 dB then set by gain.
KIT = Path.home() / "VideoTools/sfxlib/sfx-kit/sounds"
_cache = {}
def kit(name):
    if name not in _cache:
        f = next(KIT.rglob(name + ".wav")); x = load(f); x /= np.abs(x).max() + 1e-9
        e = np.abs(x).mean(1); k = max(1, int(.01 * SR)); e = np.convolve(e, np.ones(k) / k, "same")
        _cache[name] = (x, int(np.argmax(e)), int(np.argmax(e > .15 * e.max())))
    return _cache[name]
def sfx(name, t, g, at="onset", pan=0.0):
    x, pk, on = kit(name); off = pk if at == "peak" else (len(x) if at == "end" else on)
    put("sfx", x, t - off / SR, db(g), pan)
# hook
sfx("whoosh-slow-soft", .45, -25, "peak")                       # bottles cascade up
sfx("swipe-medium-soft", .62, -27)                              # highlighter sweep under ARMAF
sfx("notification-attention-soft", C["ruk"], -26)               # "ruk jao" knock
sfx("data-countup-medium", C["wall"] - .1, -31)                 # 0 -> 15
sfx("shimmer-short-soft", C["wall"] + .1, -28)                  # 15-name wall appears
sfx("notification-failure-knock", C["galat"] + .05, -26)        # galat wala? nope
sfx("money-coins-pour", C["paisa"] + .05, -25)                  # paisa barbad coins fall
sfx("whoosh-medium-soft", C["aaj"] - .1, -26, "peak")           # fan -> cabinet
for k, t in enumerate(C["hissa"]): sfx(f"tone-step-{k + 1}", t, -27)   # 3 hisse labels
# chapters / hissa cards / outro
sc = C["scenes"]; ch, secs, rest = sc[:7], sc[7:9], sc[9:]
for t in ch: sfx("whoosh-medium-soft", t - .16, -25, "peak")
for t in secs: sfx("reverse-whoosh-short-soft", t + .1, -25, "end"); sfx("tone-ding-low", t + .15, -30)
for t in rest: sfx("whoosh-medium-soft", t - .1, -26, "peak")
for t in C["prices"]: sfx("data-countup-short", t + .05, -34, pan=.05)
for t in C["insp"]: sfx("swipe-medium-soft", t + .05, -27, pan=-.3)          # smells-like rises on its plinth
# notes: marimba steps rising inside each chapter
k = 0; prev = -9
for t in C["notes"]:
    k = k + 1 if t - prev < 2.5 else 0; prev = t
    sfx(f"tone-step-{min(k, 4) + 1}", t + .08, -27, pan=(-.15 + .1 * k))
for t in C["occ"]: sfx("pop-medium-in", t + .1, -28, pan=.3)                 # BEST FOR props land
mn = set(round(x, 2) for x in C["mn"])
for t in C["vd"]:
    if round(t, 2) in mn: sfx("notification-error-soft", t + .1, -27, pan=.3)
    else: sfx("shimmer-short-soft", t + .1, -26, pan=-.25)                 # 3D verdict element
for k, t in enumerate(C["picks"]): sfx(f"tone-step-{k + 1}", t + .1, -27)
sfx("keyboard-typing-quick-short", C["link"], -30)
sfx("notification-message-out-soft", C["dm"], -27)
# follow card: ring + tap + followed
sfx("whoosh-medium-soft", C["pf"] - .05, -27, "peak")
sfx("click-tap-medium", C["pf"] + 2.0, -24)
sfx("notification-success-soft", C["pf"] + 2.08, -25)
mix = bus["vo"] + bus["music"] + bus["sfx"]
sf.write(A / "mix_raw.wav", mix, SR, subtype="FLOAT")
for kk, b in bus.items(): sf.write(A / f"stem_{kk}.wav", b, SR, subtype="FLOAT")
print("peak", float(np.abs(mix).max()), "sfx LUFS", round(meter.integrated_loudness(bus["sfx"]), 1))
r = subprocess.run([FF, "-hide_banner", "-i", str(A / "mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=7:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
m = json.loads(re.search(r"\{[^{}]+\}", r[r.rfind("Parsed_loudnorm"):]).group(0))
af = (f"loudnorm=I=-14:TP=-1.0:LRA=7:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000")
subprocess.run([FF, "-v", "error", "-y", "-i", str(A / "mix_raw.wav"), "-af", af, "-c:a", "pcm_s24le", str(A / "mix_final.wav")], check=True)
print("mastered", m["input_i"], "->", "-14")
