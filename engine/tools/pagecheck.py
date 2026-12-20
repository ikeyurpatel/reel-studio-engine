from playwright.sync_api import sync_playwright
from pathlib import Path
URL=(Path(__file__).resolve().parent.parent/"film/index.html").as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(args=["--allow-file-access-from-files"]); pg=b.new_page(viewport={"width":1080,"height":1920})
    errs=[]; pg.on("console", lambda m: errs.append(m.text) if m.type=="error" else None); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_function("window.ready === true", timeout=60000)
    for t in [0,1,2,3,4,5,6,8,10,12,20,30,40,50,60,70,80,90,100,107,110,113,116,119,122]: pg.evaluate(f"window.seek({t})")
    print("MISSING", pg.evaluate("window.MISSING||[]")); print("DUR", pg.evaluate("window.DUR")); print("CUES", pg.evaluate("JSON.stringify(window.CUES)")); print("errors", errs[:6]); b.close()
