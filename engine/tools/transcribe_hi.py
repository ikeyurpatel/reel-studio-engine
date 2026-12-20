import json, subprocess, re, numpy as np
from faster_whisper import WhisperModel
raw = subprocess.run(["ffmpeg","-v","error","-i","assets/vo.mp3","-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout
a = np.frombuffer(raw, np.float32); SR=16000; D=len(a)/SR
sd = subprocess.run(["ffmpeg","-i","assets/vo.mp3","-af","silencedetect=n=-38dB:d=0.18","-f","null","-"],capture_output=True,text=True).stderr
S = [float(x) for x in re.findall(r"silence_start: ([\d.]+)",sd)]; E=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",sd)]
mids = [(s+e)/2 for s,e in zip(S,E)]
B=[0.0]
for m_ in mids:
    if m_-B[-1] >= 3.0: B.append(m_)
if D-B[-1] < 2.5: B[-1]=D
else: B.append(D)
print("windows", [round(b,2) for b in B], flush=True)
m = WhisperModel("medium", compute_type="int8")
txt = open("assets/vo_text.txt").read()
full = " ".join(txt.split())
W=[]
for i in range(len(B)-1):
    s0, s1 = max(0,B[i]-.05), B[i+1]
    c = int(len(full) * s0 / D); pr = full[max(0, c-40): c+120]
    segs,_ = m.transcribe(a[int(s0*SR):int(s1*SR)], language="hi", word_timestamps=True, condition_on_previous_text=False, initial_prompt=pr)
    out=[]
    for s in segs:
        for w in s.words: out.append([round(w.start+s0,2), round(w.end+s0,2), w.word.strip()])
    print(f"[{s0:6.2f}-{s1:6.2f}] " + " ".join(x[2] for x in out), flush=True)
    W += out
json.dump(W, open("assets/vo_words_hi.json","w"), ensure_ascii=False)
