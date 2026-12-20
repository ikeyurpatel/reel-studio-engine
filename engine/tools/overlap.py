"""Scan the film for overlapping visible text boxes."""
import sys
from playwright.sync_api import sync_playwright
from pathlib import Path
URL=(Path(__file__).resolve().parent.parent/"film/index.html").as_uri()
JS = r"""(t) => { window.seek(t);
 const SEL = '.prl,.prn,.ctag,.insp,.pkick,.prop,.si,.plate,.brand,.name,.desc,.tape,.chip,.spec,.meter,.badge,.htitle,.hw,.blab,.bval,.mlab,.ntag,#credit,.cbar,.plabel,.tick';
 const vis = el => { let e = el, o = 1; while (e && e !== document.body) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; e = e.parentElement; } return o; };
 const els = [...document.querySelectorAll(SEL)].filter(e => (e.textContent || '').trim() && vis(e) > .35);
 const box = e => { if (e.matches('.htitle,.hw,.brand,.name,.desc,.plabel')) { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); } return e.getBoundingClientRect(); };
 const B = els.map(e => [e, box(e)]).filter(([e, r]) => r.width > 2 && r.height > 2 && r.right > 0 && r.left < 1080 && r.bottom > 0 && r.top < 1920);
 const out = [];
 for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
   const [a, ra] = B[i], [b, rb] = B[j]; if (a.contains(b) || b.contains(a)) continue;
   const ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
   if (ix > 4 && iy > 4) out.push((a.className || a.id) + ':' + a.textContent.trim().slice(0, 18) + ' X ' + (b.className || b.id) + ':' + b.textContent.trim().slice(0, 18));
 }
 // out of frame text
 B.forEach(([e, r]) => { if (r.left < 30 || r.right > 1050) out.push('EDGE ' + (e.className || e.id) + ':' + e.textContent.trim().slice(0, 18) + ' ' + Math.round(r.left) + '-' + Math.round(r.right)); });
 return out; }"""
with sync_playwright() as p:
    b=p.chromium.launch(args=["--allow-file-access-from-files"]); pg=b.new_page(viewport={"width":1080,"height":1920})
    pg.goto(URL); pg.wait_for_function("window.ready === true", timeout=60000)
    dur=pg.evaluate("window.DUR"); t=0.0; seen={}
    while t < dur:
        for o in pg.evaluate(JS, t): seen.setdefault(o, []).append(round(t,2))
        t += .25
    for k, v in sorted(seen.items(), key=lambda kv: kv[1][0]): print(f"{v[0]:6.2f}-{v[-1]:6.2f} ({len(v)}) {k}")
    b.close()
