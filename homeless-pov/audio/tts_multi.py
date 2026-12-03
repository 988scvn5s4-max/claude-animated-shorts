import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
spec, out = sys.argv[1], sys.argv[2]
lines = json.load(open(spec)); sr = 24000
t = 0.15; chunks = [np.zeros(int(sr * t), np.float32)]; meta = []
for voice, text, pause, speed in lines:
    s, sr = k.create(text, voice=voice, speed=speed, lang="en-gb" if voice.startswith("b") else "en-us")
    a = np.abs(s); idx = np.where(a > 0.01)[0]; s = s[max(idx[0]-240, 0):idx[-1]+480]
    if voice.startswith("b"): s = s * 0.9
    meta.append({"voice": voice, "text": text, "start": round(t, 3), "end": round(t + len(s)/sr, 3)})
    chunks += [s, np.zeros(int(sr * pause), np.float32)]; t += len(s)/sr + pause
sf.write(out, np.concatenate(chunks), sr); json.dump(meta, open(out.replace(".wav", ".json"), "w"), indent=1)
for m in meta: print(f'{m["start"]:6.2f} {m["end"]:6.2f}  {m["voice"]:9s} {m["text"]}')
