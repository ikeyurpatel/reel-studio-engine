"""white-bg flood-fill cut-out (keeps clear glass / white petals): floodcut.py src out [tol]"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
src, out = sys.argv[1], sys.argv[2]; tol = float(sys.argv[3]) if len(sys.argv) > 3 else 14
im = Image.open(src).convert("RGB"); a = np.asarray(im).astype(np.float32)
d = 255 - a.min(axis=2)                       # distance from white
bgish = d < tol
lab, _ = ndimage.label(bgish)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))
fg = ~bg
fg = ndimage.binary_fill_holes(ndimage.binary_opening(fg, iterations=1))
l2, n2 = ndimage.label(fg); sz = ndimage.sum(fg, l2, range(1, n2 + 1)); fg = np.isin(l2, [i + 1 for i, v in enumerate(sz) if v >= 1500])
m = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
# soften: near-white edge pixels partially transparent
alpha = np.minimum(np.asarray(m).astype(np.float32), np.clip(d * 255 / (tol * 2.2), 0, 255) + (ndimage.binary_erosion(fg, iterations=4) * 255))
rgba = np.dstack([a, np.clip(alpha, 0, 255)]).astype(np.uint8)
o = Image.fromarray(rgba, "RGBA"); o = o.crop(o.getbbox()); o.save(out); print(out, o.size)
