# French Avenue master guide (15 famous, 7 explained, 3 hisse 2/3/2), Hinglish, @fragsniffer
Engine: gallery-guide v2 (from projects/lattafa7) + NEW per-bottle pastel background. Project ~/ReelStudio/projects/famg.
Kit ~/Downloads/french-avenue-master-guide-kit; VO = kit root ElevenLabs_..._v4.mp3 at 1.10x (95.8 s). Video 98.2 s.

New in this reel (Keyur 2026-12-20: "bg color change according to the bottle color, light versions only, no dark screen")
- C[].bg = light pastel picked from each bottle (Aether mint, Vulcan aqua, Liquid Brun peach, Spectre warm grey, Naughty Dates caramel cream,
  Royal Blend honey, Amber Empire soft rose). bgAt()/paintBg() in engine.js blend the colour with the camera between chapters;
  hook/cabinet/outro stay cream (BG0). Dividers keep their own light hissa wash.
- Long brand names: hook headline splits into two lines (FRENCH / AVENUE with the highlighter).
- Cabinet SLOT_XY for 2/3/2 hisse; 3-bottle divider spacing/labels tightened.
- insp optional (null): Naughty Dates and Amber Empire have no smells-like in the VO.
Look otherwise as lattafa7: living hook, 15-name wall, clock ring + needle, podium verdict, props, DHYAN DE (Amber Empire garmi me bhaari),
FINAL VERDICT 2x2 (din Aether / garmi Vulcan Feu / date Liquid Brun / sabse shahi Royal Blend), LINK + DM + follow card. No lasting claims, no similarity %.
Assets: kit cut-outs (floodcut/rembg; Vulcan Feu + Amber Empire cropped away from their boxes; Vulcan Feu final = projects/frenchave cut).
Cashmere wood has no honest photo (synthetic note): chip uses a soft wood (cedar) visual labelled "cashmere wood".
Pipeline: tools/transcribe_hi.py -> tools/align_hi.py 95.755 (BAD 82.4-86.6 + assets/anchors.json, Devanagari prefixes) -> film/words.js; tools/check.py; tools/render.py stills; tools/batch.py 0-3 / 4-7; tools/mix.py; tools/cover.py; tools/deliver.sh
