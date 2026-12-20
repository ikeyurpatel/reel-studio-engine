"""flood-fill cut-out that also clears enclosed pure-white holes (bottle rings): ringcut.py src out tol"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
src, out, tol = sys.argv[1], sys.argv[2], float(sys.argv[3])
a = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
d = 255 - a.min(axis=2); bgish = d < tol
lab, n = ndimage.label(bgish)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))
for i in range(1, n + 1):
    if i in edge: continue
    m = lab == i
    if m.sum() > 1500 and d[m].mean() < 2.5: bg |= m          # enclosed, flat pure white => hole
fg = ndimage.binary_opening(~bg, iterations=1)
l2, n2 = ndimage.label(fg); sz = ndimage.sum(fg, l2, range(1, n2 + 1)); fg = np.isin(l2, [i + 1 for i, v in enumerate(sz) if v >= 1500])
al = np.asarray(Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32)
o = Image.fromarray(np.dstack([a, al]).astype(np.uint8), "RGBA"); o = o.crop(o.getbbox()); o.save(out); print(out, o.size)
