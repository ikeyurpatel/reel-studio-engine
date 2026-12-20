import sys
from playwright.sync_api import sync_playwright
from pathlib import Path
URL=(Path(__file__).resolve().parent.parent/"film/index.html").as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(args=["--allow-file-access-from-files","--force-color-profile=srgb"]); pg=b.new_page(viewport={"width":1080,"height":1920})
    pg.goto(URL); pg.wait_for_function("window.ready === true", timeout=60000)
    for t in sys.argv[2:]:
        pg.evaluate(f"window.seek({t})"); pg.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
        pg.screenshot(path=f"{sys.argv[1]}_{t}.jpg", type="jpeg", quality=90)
    b.close()
