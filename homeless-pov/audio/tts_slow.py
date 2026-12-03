# Re-voice each line slower and place it at old_start * S (uniform time stretch).
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
old, S, out = json.load(open(sys.argv[1])), float(sys.argv[2]), sys.argv[3]
SPEED = {"am_adam": 0.92, "bm_george": 0.82}; sr = 24000
total = old[-1]["end"] * S + 1.0; buf = np.zeros(int(sr * total), np.float32); meta = []
for i, l in enumerate(old):
    start = l["start"] * S; slot = (old[i+1]["start"] * S if i + 1 < len(old) else total) - start - 0.12
    sp = SPEED[l["voice"]]
    while True:
        s, sr = k.create(l["text"], voice=l["voice"], speed=sp, lang="en-gb" if l["voice"].startswith("b") else "en-us")
        a = np.abs(s); idx = np.where(a > 0.01)[0]; s = s[max(idx[0]-240, 0):idx[-1]+480]
        if len(s) / sr <= slot or sp >= 1.2: break
        sp += 0.03
    if l["voice"].startswith("b"): s = s * 0.9
    st = int(start * sr); buf[st:st+len(s)] += s[:len(buf)-st]
    meta.append({**l, "start": round(start, 3), "end": round(start + len(s)/sr, 3), "speed": round(sp, 2)})
    print(f'{start:6.2f} {len(s)/sr:5.2f}s/{slot:5.2f} sp {sp:.2f} {l["text"]}')
sf.write(out, buf, sr); json.dump(meta, open(out.replace(".wav", ".json"), "w"), indent=1)
