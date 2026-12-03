# shorts-lib

Shared engine for the 9:16 POV horror/true-story shorts.

- `engine.js` – `boot(story)`: renderer, camera, subtitles from `audio/lines.json` (`*word*` = red), HUD (`ui.label/counter/pop`), end card, deterministic `renderAt(t)` and offline audio mix. Helpers: `box`, `person`, `walkPose`, `glow`, `textPlane`, `particles`, `track`/`sortKeys` camera keys.
- `sfx.js` – synthesized sound design (noise, tones, pads, hits, risers, heartbeat, steps, creaks, whispers, bells, muffle, cut).
- `style.css` – 1080x1920 stage with TikTok safe zones.
- `render.mjs` – `node shorts-lib/render.mjs <folder> [--stills t1,t2]` → `<folder>/out/<folder>.mp4` (Playwright + ffmpeg).
- `tts/` – Kokoro TTS helper (`tts_spec.py`), spec files for each video. A spec line can carry its own voice (and speed) for dialogue: `["\"Line\"", 0.8, "bm_lewis", 0.9]`; `story.speakers = { voiceId: { name, color } }` labels those lines in the subtitles.

Note: `box()` only adds to a parent if one is passed; stories wrap it so it defaults to the scene.

## Voice

Default narrator from now on: Kokoro **af_nicole** (speed 1.0, +0.3 s extra pause per line -> calm, story-telling pace). Old Adam tracks are kept as `audio/voice_adam.mp3` / `lines_adam.json`.
