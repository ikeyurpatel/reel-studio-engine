import json, re, difflib, sys
S = open("assets/vo_text.txt").read().split(); SR_ = open("assets/script_roman.txt").read().split(); assert len(S)==len(SR_), (len(S),len(SR_))
norm = lambda w: re.sub(r"[\s\u0964\u0965,.?!\-\u2013'\"\u2019:;]", "", w.lower().replace("\u093c",""))
W = json.load(open("assets/vo_words_hi.json"))
D = float(sys.argv[1]) if len(sys.argv) > 1 else 107.04
BAD = [(82.4, 86.6)]
A = json.load(open("assets/anchors.json")) if __import__("os").path.exists("assets/anchors.json") else []
G = [w for w in W if not any(a <= w[0] < b for a, b in BAD) and norm(w[2])]
T = [None] * len(S); E = [None] * len(S)
sm = difflib.SequenceMatcher(None, [norm(x) for x in S], [norm(w[2]) for w in G], autojunk=False)
for blk in sm.get_matching_blocks():
    for k in range(blk.size): T[blk.a + k] = G[blk.b + k][0]; E[blk.a + k] = G[blk.b + k][1]
J = " ".join(S)
for pre, n, a, b in A:  # anchor: phrase prefix, word count, start, end
    i = len(J[:J.index(pre)].split())
    L = [len(norm(x)) + 2 for x in S[i:i + n]]; tot = sum(L); acc = 0
    for k, l in zip(range(i, i + n), L): T[k] = round(a + (b - a) * acc / tot, 2); acc += l; E[k] = round(a + (b - a) * acc / tot - .04, 2)
for k in range(len(S)):
    if T[k] is None:
        p = k - 1; q = k
        while q < len(S) and T[q] is None: q += 1
        t0 = E[p] if p >= 0 and E[p] else 0.0; t1 = T[q] if q < len(S) else D
        L = [len(norm(x)) + 2 for x in S[k:q]]; tot = sum(L); acc = 0
        for kk, l in zip(range(k, q), L): T[kk] = round(t0 + (t1 - t0) * acc / tot, 2); acc += l; E[kk] = round(t0 + (t1 - t0) * acc / tot, 2)
for k in range(1, len(S)):
    if T[k] < T[k - 1]: T[k] = round(T[k - 1] + .05, 2)
    if E[k] < T[k]: E[k] = round(T[k] + .1, 2)
out = [[T[k], E[k], SR_[k]] for k in range(len(S))]
json.dump(out, open("assets/vo_words_fixed.json", "w"), ensure_ascii=False)
print(" ".join(f"{w[2]}@{w[0]}" for w in out))
print("matched", sum(b.size for b in sm.get_matching_blocks()), "of", len(S))
