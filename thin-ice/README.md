# Thin ice — Three.js short (16:9)

- `index.html` + `main.js` + `audio.js`: the scene, overlays and synthesized sound effects, with `audio/voice.mp3` as narration.
- Play: `python3 -m http.server` in this folder, open http://localhost:8000, click to play (R restarts).
  (It needs a local server; opening the file directly won't load the modules.)
- Render MP4: `node render.mjs` -> `out/thin-ice.mp4` (Playwright + ffmpeg). Stills: `node render.mjs --stills 1,5,10`.
