# Generate occasion props (A, transparent) and scene photos (B) via ArgoLink gpt-image-2.5-sunburst.
import json, subprocess, base64, sys, urllib.request, concurrent.futures as cf
from pathlib import Path
OUT = Path(__file__).resolve().parent.parent / "gen"; OUT.mkdir(exist_ok=True)
KEY = subprocess.check_output(["security", "find-generic-password", "-s", "argolink-api-key", "-w"]).decode().strip()
def gen(prompt, path, transparent):
    if path.exists(): return path.name + " cached"
    body = {"model": "gpt-image-2.5-sunburst", "prompt": prompt, "n": 1, "size": "1024x1024"}
    if transparent: body.update(background="transparent", output_format="png")
    req = urllib.request.Request("https://argolink.io/v1/images/generations", data=json.dumps(body).encode(),
        headers={"Authorization": f"Bearer {KEY}", "Content-Type": "application/json"})
    d = json.load(urllib.request.urlopen(req, timeout=300))["data"][0]
    raw = base64.b64decode(d["b64_json"]) if d.get("b64_json") else urllib.request.urlopen(d["url"], timeout=120).read()
    path.write_bytes(raw); return path.name + " ok"
VD = {
 "cool_clean": "a crystal-clear ice cube with frost and fresh water droplets, a small splash of clear water around it",
 "value": "a small neat stack of shiny gold coins with a tiny blank cream paper tag tied with twine",
 "sea": "a pearly white seashell with a small curling clear blue water wave splash and a tiny starfish",
 "famous": "a glossy gold trophy cup with a small gold star on top",
 "strong_open": "a glossy amber-orange lightning bolt with a few tiny sparks",
 "fresh": "a fresh sprig of bright green mint leaves with clear water droplets and a small water splash",
 "royal_sweet": "an ornate small gold royal crown with pearls resting on a deep purple velvet cushion beside two sugar cubes",
 "sweet_fresh": "a glossy fresh mandarin orange slice with a ribbon of golden caramel drizzle",
 "ambroxan": "a cluster of translucent pale amber and white mineral crystals glowing softly",
}
jobs = []
for k, v in VD.items():
    jobs.append((f"Premium photorealistic 3D render of {v}, one compact object group, isolated cut-out on a fully transparent background, soft premium studio lighting, glossy realistic materials, crisp sharp detail, no text, no logos, no table, no floor, no shadow", OUT / f"vd_{k}.png", True))
import concurrent.futures as cf
with cf.ThreadPoolExecutor(6) as ex:
    for f in cf.as_completed([ex.submit(gen, *j) for j in jobs]):
        try: print(f.result(), flush=True)
        except Exception as e: print("ERR", e, flush=True)
