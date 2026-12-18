# KFZ KRÜGER – Animated Reels (Berliner Autowerkstatt)

Vertical 1080×1920 comedy reels (1–2 min) in low-poly 3D, Berlin dialect, ElevenLabs voices,
karaoke captions. Figures and their looks are fixed in **`CAST.md`** + **`engine/cast.js`** – reuse them.

## Pipeline for a new episode
1. **Script** `episodes/epNN_name.json` – copy an existing one.
   - `setup`: car(s) (`golf`, `corsa`), positions of characters, `face` target, `at: "office"` for Gisela, `outfit`.
   - `lines[]`: `who`, `tts` (text with an optional ElevenLabs v4 tag like `[shouting]`), `cam` (shot preset),
     optional `smoke: [ids]` (running gag “Eene gegen die …” → those characters light a cigarette),
     `move` (`show`, `from/to` walk, `in_car`) and `fx` (`drive`, `foam`, `bang`, `lift_down`, `lift_jerk`,
     `sparks`, `ladder`, `honk`, `lift_crash`).
   - Cam presets: `cu`, `cu_punch`, `cu_slow`, `mcu`, `two`, `ots`, `group`, `est_hall`, `est_hall_front`,
     `ins_washer`, `ins_windshield`, `ins_panel`, `ins_exhaust`, `low_car`, `tilt_up_car`, `door_enter`,
     `car_side`, `car_window(_high|_low)`, `gate_wide`, `wide_crash`.
2. **Voices**: `python3 tools/tts_batches.py episodes/<ep>.json` → one prompt per speaker in `audio/batches/`.
   Generate each with ElevenLabs `eleven_v4` and the speaker's voice id from `CAST.md` (1 take), save to
   `audio/raw/<ep>__<who>.mp3`, then `python3 tools/split_batch.py audio/batches/<ep>__<who>.json audio/raw/<ep>__<who>.mp3`
   (Whisper word timings → per-line clips in `audio/lines/<ep>/`).
3. **Timeline**: `python3 tools/assemble.py <ep>` → `build/<ep>/timeline.json` + `voice.wav`.
4. **Stills check**: `cd engine && node render.mjs <ep> ../out/stills/x_ 720 1280 lines` (one frame per line).
5. **Render**: `node render.mjs <ep> ../out/<ep>_video.mp4 1080 1920` (~0.5 s/frame, CPU/SwiftShader).
6. **Sound**: `python3 tools/sfx_mix.py <ep>` → `build/<ep>/mix.wav` (all SFX synthesized from the events).
7. **Mux**: `ffmpeg -i out/<ep>_video.mp4 -i build/<ep>/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5:LRA=11 out/<ep>.mp4`

Setup once: `cd engine && npm install` (three.js); Python: `pip install faster-whisper numpy`
(set `HF_HUB_DISABLE_XET=1` if the Whisper model download is blocked).
