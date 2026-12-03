# Generate each line with a voice and place it at the existing start times (audio/lines.json).
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
voice, ref, out = sys.argv[1], sys.argv[2], sys.argv[3]
lines = json.load(open(ref)); sr = 24000
total = lines[-1]["end"] + 1.0
buf = np.zeros(int(sr * total), np.float32); meta = []
for i, l in enumerate(lines):
    slot = (lines[i+1]["start"] if i + 1 < len(lines) else total) - l["start"] - 0.05
    speed = 0.95
    while True:
        s, sr = k.create(l["text"], voice=voice, speed=speed, lang="en-us")
        a = np.abs(s); idx = np.where(a > 0.01)[0]; s = s[max(idx[0]-240, 0):idx[-1]+480]
        if len(s) / sr <= slot or speed >= 1.3: break
        speed += 0.05
    st = int(l["start"] * sr); buf[st:st+len(s)] += s[:len(buf)-st]
    meta.append({"text": l["text"], "start": l["start"], "end": round(l["start"] + len(s)/sr, 3), "speed": round(speed, 2)})
    print(f'{l["start"]:6.2f} {len(s)/sr:5.2f}s / slot {slot:5.2f}  speed {speed:.2f}  {l["text"]}')
sf.write(out, buf, sr); json.dump(meta, open(out.replace(".wav", ".json"), "w"), indent=1)
