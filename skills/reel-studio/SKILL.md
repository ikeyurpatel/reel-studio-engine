---
name: reel-studio
description: Master Instagram Reel skill. Analyze any reel (URL or file) into frames, scene changes, Hindi/English voice-over transcript with word times, music tempo, loudness and SFX events, then plan and make original 9:16 reels in that style or better, with voice-over, word-synced kinetic text, morph transitions, music, SFX and QA. Use for "analyze this reel", "how was this video edited", "make a reel like this", "Instagram video editing", "reel for my product", "remake this reel style for my brand", or any short vertical video for Instagram, Shorts or TikTok.
---

# Reel Studio (master skill)

Routes the installed video skills into one pipeline: ANALYZE -> PLAN -> MAKE -> SOUND -> QA.
Load sub-skills only when their step runs (each costs 2k-12k tokens).

## 0. Toolbox (installed 2026-12-04)

| Need | Tool | Where |
|---|---|---|
| Python for everything below | venv (py3.12) | `~/VideoTools/venv/bin/python` |
| ffmpeg / ffprobe 9.1 | static arm64 | `~/VideoTools/bin` (linked in `~/.local/bin`) |
| Download reels | yt-dlp | `~/.local/bin/yt-dlp` (login wall: `--cookies-from-browser chrome`) |
| Speech to text | faster-whisper (small/medium) in venv, openai-whisper CLI `whisper` | pass numpy audio to faster-whisper (PyAV 17+ breaks file input) |
| Hear music/SFX | earshot `timeline`, `describe`, `critique` | `~/VideoTools/venv/bin/earshot` (CLAP + AST models cached) |
| Watch a video | `watch` skill | Gemini engine uploads video to Google: ask first |
| Render engine | `motion-design` skill (seek(t) HTML -> Playwright -> ffmpeg), remake mode | `~/VideoTools/repos/claude-motion-design/skill/motion-design` |
| Explainer recipes | `explainer-engaging` / `explainer-high-energy` / `explainer-default` | Barty-Bart repo |
| Cut-outs from video | `object-separation` (SAM 2) | |
| SFX make / pick / mix | `earshot`, `sound-effects`, `real-sound` | |
| Narrated story films | `cinematic-film` (skia) | |
| Talking-head effects | `effects` (56 effects, face tracking) | only when there is a person on camera |
| Agent video editor app | Diffusion Studio: source in `~/VideoTools/repos/editor`, app NOT installed (download from diffusion.studio adds an MCP server; ask Keyur first) | |
| Voice-over | Gemini TTS (see memory ai-api-providers); never clone a real creator's voice | |

## 1. ANALYZE (always first when a reference reel is given)

```bash
~/VideoTools/venv/bin/python ~/.claude/skills/reel-studio/scripts/analyze_reel.py "<url or file>" [--model medium] [--no-listen]
```
Runs ~5-8 min for a 60 s reel (earshot listening is most of it; `--no-listen` for ~1 min).
Output in `~/ReelStudio/analysis/<id>/`. Read `REPORT.md`, then `sheet.jpg` and `sheet_changes.jpg`.
For a transition, sample densely: `ffmpeg -ss <t> -t 2 -i reel.mp4 -vf "fps=5,scale=216:384,tile=10x1" -frames:v 1 strip.jpg`.
Whisper on Hindi: script output is Devanagari with spelling noise; use `--model medium` for anything you will quote, and fix brand names by hand.

## 2. Style breakdown (fill this for every reference)

Hook (first 1.5 s) | story arc + beat list with times | words per second | text system (font, weight, sizes, colours, highlight, how words appear) | background | objects (cut-outs, photos, 3D, UI) | transitions (hard cut / morph / wipe / zoom, count from changes.json) | camera moves | music genre + BPM + loudness | SFX per event | VO voice, pace, language | CTA | length.

### Reference pattern: "kinetic object explainer" (scentsbyvipul oud reel, analysed 2026-12-04)
- 56 s, 1080x1920 60 fps, Hindi VO ~3.2 words/s, music bed + VO at -14 LUFS, LRA 2.4 (very compressed).
- Only 5 hard changes in 56 s: everything else is morphs/dissolves. Moving almost every frame.
- Off-white canvas with 2 big blurred colour blobs that drift and change hue to match the subject (amber for perfume/resin, sage for tree/wood).
- One centred cut-out object per beat, soft contact shadow. Next object blurs in behind/through the old one (depth-of-field cross-fade) or slides in from the side.
- Text top-centre: small grey lowercase lead-in ("but the", "almost") + huge black heavy caps keyword. Keywords appear word by word on the VO word, grey -> black, then a pastel highlighter swipes behind them.
- Story: myth hook -> truth reveal -> process (healthy wood, wound, fungus, resin) -> origin (map of India, Assam pin) -> cultural link (agarbatti) -> naming (Arabic name vs source) -> advice -> product -> CTA "try a decant first".
- Sound: soft "bubble pop" on most keyword landings, one whoosh at 33.9 s, music ends on a funk/bass tail.
- Weak spots to beat: cuts are not on accents (earshot: 0% within 1 frame), long text-only stretches, product only in the last 8 s, no on-screen captions for the full VO.

## 3. PLAN (write `~/ReelStudio/projects/<name>/PLAN.md` before building)
1. Goal + audience + CTA, language (Hindi / Hinglish / English / Gujarati), length 20-60 s.
2. Script in VO lines, 2.3-3 words/s. Hook line <= 1.5 s and on screen at frame 0.
3. Beat table: `t_start | VO line | keyword(s) on screen | object/visual | transition in | SFX`.
4. Asset list: owner product photos (never change proportions, see memory), cut-outs, maps/icons drawn in code, AI stills only where no real photo exists (run the image reality check).
5. Music: royalty-free only (Mixkit / licensed). Never reuse the reference's music, voice, footage or brand.

## 4. MAKE
- Default engine: `motion-design` skill seek(t) HTML at 1080x1920. Load that skill and follow its render rules (draft at 30 fps first, master 60 fps with subframes, render > 25 s in 3 parallel chunks).
- Word sync: generate VO -> transcribe with faster-whisper word timestamps -> `cues.json` -> each keyword's reveal time = its word start - 0.05 s.
- Kinetic object explainer kit: blob background (2-3 radial gradients, 200 px blur, hue keyed per beat), cut-out object layer with contact shadow, morph = scale 0.92->1 + blur 18px->0 + opacity crossfade 0.45 s, text block (lead-in 34 px grey, keyword 110-140 px weight 900, highlighter rect scaleX 0->1 over 0.25 s after the word lands).
- Better-than-reference upgrades (use by default): cut/morph on music accents, product visible by 40% of runtime, burned captions for the full VO in safe zone, a micro camera push on every beat, first frame works as a cover.
- Instagram safe zones (1080x1920): keep text inside y 250-1450 and x 60-1020 (top bar, bottom caption and right-side buttons cover the rest).

## 5. SOUND
- VO first, then music ducked ~9 dB under VO, then SFX from `earshot make` / `sound-effects` bank on keyword landings (pop) and big transitions (whoosh), placed by measured peak.
- Master: two-pass loudnorm to -14 LUFS, true peak <= -1 dBTP.
- Check with `earshot timeline out.mp4` and `earshot critique` before showing.

## 6. QA (before giving the file)
- Re-run `analyze_reel.py` on the output: check duration, fps, loudness, hard changes vs beat table, transcript matches script.
- Read `sheet.jpg`: text inside safe zone, nothing still > 1.5 s, product correct (labels, proportions).
- Encode: H.264 high, yuv420p bt709, crf 16-18, AAC 256k, `+faststart`, 1080x1920, 30 or 60 fps.
- Deliver path + 3 stills. Never post to Instagram without Keyur's OK on the final click.
