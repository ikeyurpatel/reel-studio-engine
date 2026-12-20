import sys, subprocess
FPS, DUR, N = 30, 107.74, 8  # chunk bounds used for this render; video is trimmed to audio (-shortest)
F = round(DUR * FPS); b = [round(F * k / N) for k in range(N + 1)]
ks = [int(x) for x in sys.argv[1:]]
ps = [subprocess.Popen([sys.executable, "tools/render.py", "chunk", f"out/_part{k}.mp4", str(b[k] / FPS), str(b[k + 1] / FPS), str(FPS)], stdout=open(f"qa/render{k}.log", "w"), stderr=subprocess.STDOUT) for k in ks]
for k, p in zip(ks, ps): p.wait(); print(k, p.returncode, flush=True)
