from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
    b=p.chromium.launch(args=["--allow-file-access-from-files"]); pg=b.new_page(viewport={"width":1080,"height":1920})
    errs=[]; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
    pg.goto((Path(__file__).resolve().parent.parent/"film/index.html").as_uri()); pg.wait_for_function("window.ready===true", timeout=60000)
    print("DUR", pg.evaluate("window.DUR"), "MISSING", pg.evaluate("window.MISSING"), "CUES", pg.evaluate("JSON.stringify(window.CUES)"), "ERR", errs); b.close()
