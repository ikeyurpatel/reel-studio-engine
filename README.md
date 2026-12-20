# Reel Studio engine (gallery-guide v2 + bottle-colour backgrounds)

The editing engine used for the **French Avenue Master Guide** reel (98.2 s, 1080x1920, Hinglish VO, @fragsniffer),
plus the `reel-studio` Claude Code skill that drives the pipeline.

The video is written in HTML/JS as a pure function of time (`window.seek(t)`): Playwright opens
`engine/film/index.html`, seeks every frame, screenshots it and pipes the PNGs to ffmpeg. Audio (VO, music, SFX) is mixed in Python.

## What is in here
| Path | What it is |
|---|---|
| `engine/film/index.html` | stage + all CSS (fonts, cards, podium, chips, props, outro) |
| `engine/film/engine.js` | the engine: data block (brand, hisse, 7 perfumes, 15-name wall, picks) + hook, cabinet, chapter stations, hissa dividers, outro, follow card, per-bottle pastel background |
| `engine/film/words.js` | word timings of the voice-over (generated) |
| `engine/film/cover.html` | Instagram cover |
| `engine/film/fonts/` | web fonts (all SIL Open Font License) |
| `engine/tools/` | pipeline scripts (below) |
| `engine/example-french-avenue/` | the French Avenue script, anchors, SFX cue list and project notes |
| `skills/reel-studio/` | Claude Code skill (copy to `~/.claude/skills/reel-studio`) |
| `docs/ASSETS.md` | list of images the engine expects in `engine/film/img/` |
| `docs/STYLE.md` | the approved look and rules |

Not in git (on purpose): bottle/note/prop photos, avatar, music, voice-over, renders. See `docs/ASSETS.md`.

## Pipeline (run from `engine/`, which is the project root)
```
assets/vo.mp3                 voice-over (ElevenLabs, sped 1.10x: ffmpeg -af atempo=1.10)
assets/vo_text.txt            Devanagari script, one line per sentence
assets/script_roman.txt       Roman script, SAME word count per line
python tools/transcribe_hi.py             # faster-whisper word timestamps -> assets/vo_words_hi.json
python tools/align_hi.py <vo seconds>     # script <-> whisper alignment -> assets/vo_words_fixed.json
                                          # bad stretches: BAD list + assets/anchors.json (Devanagari prefixes, times from silencedetect)
# write film/words.js:  const WORDS = <vo_words_fixed.json>;
python tools/check.py                     # DUR, missing phrases, JS errors
python tools/render.py stills qa/s.jpg 1 5 10 ...   # contact sheet to review
python tools/batch.py 0 1 2 3 ; python tools/batch.py 4 5 6 7   # 8 chunks, 4 Chromium at a time
# audio/cues.json = JSON.stringify(window.CUES) from the page; audio/music.mp3 = Mixkit track
python tools/mix.py                       # VO + music (16 dB under) + soft SFX, master -14 LUFS
python tools/cover.py                     # out/cover.jpg
zsh tools/deliver.sh                      # concat + mux -> *_INSTAGRAM.mp4 (30fps, ~8 Mbps, level 4.1)
```
Set `DUR` in `tools/render.py`, `tools/batch.py`, `tools/mix.py` and the paths in `tools/deliver.sh` per reel.

Cut-outs: `tools/floodcut.py` (white-bg flood fill, keeps clear glass), `tools/cutall.py` / `tools/cut.py` (rembg isnet),
`tools/symcut.py` (symmetric mask when a box touches the bottle).

## Make the next reel
Copy `engine/`, then edit only the data block at the top of `engine.js`:
`IMG` (image sizes), `BRAND`, `HIS` (3 hisse), `C` (7 perfumes: name, price, ml, notes + spoken phrase, insp, vd/mn verdict, best-for props, `bg` pastel),
`WALL` (15 intro names), `SEC` (hissa dividers), `PICK` (final verdict), `SLOT_XY` (cabinet split), then `cover.html`.
Phrases are looked up in the VO with `T('phrase')`, so no times are typed by hand.

## Third-party tools used (not copied here)
- SFX: https://github.com/wyzowl/sfx-kit (CC0) at `~/VideoTools/sfxlib/sfx-kit`
- Occasion props: own cut-out library `~/ReelStudio/assets/occasion-props`
- Reference skills installed next to reel-studio (optional for this engine):
  https://github.com/howseen-ai/claude-motion-design, https://github.com/Leonxlnx/earshot, https://github.com/Barty-Bart/motion-graphics,
  https://github.com/kajisho5/ffmpeg-skill, https://github.com/greensock/gsap-skills, https://github.com/heygen-com/hyperframes,
  https://github.com/remotion-dev/skills
