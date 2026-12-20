import sys, numpy as np
from PIL import Image
from rembg import remove, new_session
S = new_session("isnet-general-use")
for line in open(sys.argv[1]):
    k, src = line.split(maxsplit=1); src = src.strip()
    im = Image.open(src).convert("RGB")
    c = remove(im, session=S, post_process_mask=True); c = c.crop(c.getbbox()); c.save(f"src/rb/{k}.png"); print(k, c.size, flush=True)
