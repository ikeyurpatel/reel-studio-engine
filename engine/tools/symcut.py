"""symmetric cut: flood-fill silhouette ∩ its mirror about the rembg axis, cut below rembg base.
symcut.py src rb.png out [tol] [base_adj]"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
src, rbp, out = sys.argv[1:4]; tol = float(sys.argv[4]) if len(sys.argv) > 4 else 10; badj = int(sys.argv[5]) if len(sys.argv) > 5 else 0
im = Image.open(src).convert("RGB"); a = np.asarray(im).astype(np.float32); H, W = a.shape[:2]
d = 255 - a.min(axis=2)
lab, _ = ndimage.label(d < tol)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
fg = ~np.isin(lab, list(edge)); fg = ndimage.binary_fill_holes(ndimage.binary_opening(fg, iterations=1))
# locate rembg cut inside the source: rembg crops to bbox, so find bbox by template on alpha from a fresh run is costly; instead use fg rows/cols weighted
rb = np.asarray(Image.open(rbp))[..., 3] > 128
# rembg output was cropped to bbox of its alpha; recover offset by matching widths: search best offset with fg
ys, xs = np.nonzero(fg)
best = None
for oy in range(0, H - rb.shape[0] + 1, 2):
    for ox in range(max(0, xs.min() - 40), min(W - rb.shape[1], xs.max()) + 1, 2):
        pass
    break
# cheaper: rerun rembg-free estimate: axis = median of (left+right)/2 over rows in rembg-height band
rows = [y for y in range(H) if fg[y].any()]
L = np.array([np.argmax(fg[y]) for y in rows]); R = np.array([W - 1 - np.argmax(fg[y][::-1]) for y in rows])
# axis from upper bottle part (cap region, no shadow on both sides usually): use rows where width is smallest 20%
wd = R - L; k = np.argsort(wd)[:max(5, len(wd) // 5)]
cx = float(np.median((L[k] + R[k]) / 2))
xi = np.arange(W); mx = np.clip(np.round(2 * cx - xi).astype(int), 0, W - 1)
sym = fg & fg[:, mx]
base = int(sys.argv[6]) if len(sys.argv) > 6 else None
if base is None:
    # base = bottom of rembg silhouette height measured from top of sym
    top = np.argmax(sym.any(axis=1)); base = top + rb.shape[0] + badj
sym[base:] = False
l2, n2 = ndimage.label(sym); sz = ndimage.sum(sym, l2, range(1, n2 + 1)); sym = l2 == (np.argmax(sz) + 1)
m = Image.fromarray((sym * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
alpha = np.minimum(np.asarray(m).astype(np.float32), np.clip(d * 255 / (tol * 2.2), 0, 255) + ndimage.binary_erosion(sym, iterations=4) * 255)
o = Image.fromarray(np.dstack([a, np.clip(alpha, 0, 255)]).astype(np.uint8), "RGBA"); o = o.crop(o.getbbox()); o.save(out)
print(out, o.size, 'axis', round(cx, 1), 'base', base)
