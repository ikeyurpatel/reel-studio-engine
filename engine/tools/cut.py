import sys, numpy as np
from PIL import Image
from rembg import remove, new_session
S = new_session("isnet-general-use")
def rb(src, out, crop=None):
    im = Image.open(src).convert("RGB")
    if crop: im = im.crop(crop)
    c = remove(im, session=S, post_process_mask=True); c = c.crop(c.getbbox()); c.save(out); print(out, c.size)
if __name__ == "__main__":
    src, out = sys.argv[1], sys.argv[2]
    crop = tuple(map(int, sys.argv[3].split(','))) if len(sys.argv) > 3 else None
    rb(src, out, crop)
