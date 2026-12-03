# Kokoro narration (default voice: af_nicole) from a spec [[text_with_*keywords*, pause_after, (voice), (speed)], ...]
# optional per-line voice/speed = a different speaker for dialogue lines -> wav + lines.json (start/end/text/sub)
import json, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("/tmp/claude-0/kokoro/kokoro-v1.0.onnx", "/tmp/claude-0/kokoro/voices-v1.0.bin")
spec, out = json.load(open(sys.argv[1])), sys.argv[2]
voice, speed = (sys.argv[3] if len(sys.argv) > 3 else "af_nicole"), float(sys.argv[4] if len(sys.argv) > 4 else 1.0)
sr = 24000; t = 0.2; chunks = [np.zeros(int(sr * t), np.float32)]; meta = []
for item in spec:
    sub, pause = item[0], item[1]; v = item[2] if len(item) > 2 else voice; sp = item[3] if len(item) > 3 else speed
    text = sub.replace("*", "")
    s, sr = k.create(text, voice=v, speed=sp, lang="en-us")
    a = np.abs(s); idx = np.where(a > 0.01)[0]; s = s[max(idx[0]-240, 0):idx[-1]+600]
    meta.append({"text": text, "sub": sub, "voice": v, "start": round(t, 3), "end": round(t + len(s)/sr, 3)})
    chunks += [s, np.zeros(int(sr * pause), np.float32)]; t += len(s)/sr + pause
sf.write(out, np.concatenate(chunks), sr); json.dump(meta, open(out.replace(".wav", ".json"), "w"), indent=1)
print(sys.argv[1], "total", round(t, 2))
