from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
R=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b=p.chromium.launch(args=["--allow-file-access-from-files","--force-color-profile=srgb"]); pg=b.new_page(viewport={"width":1080,"height":1920})
    pg.goto((R/"film/cover.html").as_uri()); pg.wait_for_function("window.ready===true"); pg.wait_for_timeout(300)
    pg.screenshot(path=str(R/"out/cover.png")); b.close()
Image.open(R/"out/cover.png").convert("RGB").save(R/"out/cover.jpg",quality=95)
