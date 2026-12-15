import sys, numpy as np, soundfile as sf, json
from kokoro_onnx import Kokoro
k = Kokoro("/home/user/tts/kokoro-v1.0.onnx", "/home/user/tts/voices-v1.0.bin")
voice = sys.argv[1]; speed = float(sys.argv[2]); out = sys.argv[3]
lines = [l.rstrip("\n").split("|", 1) for l in open("lines.txt") if l.strip()]
sr = 24000; parts = [np.zeros(int(0.25 * sr), np.float32)]; t = 0.25; meta = []
for pause, text in lines:
    a, sr = k.create(text, voice=voice, speed=speed, lang="en-us")
    # trim leading/trailing silence
    e = np.abs(a) > 0.01; i0 = max(0, np.argmax(e) - 240); i1 = len(a) - max(0, np.argmax(e[::-1]) - 480)
    a = a[i0:i1].astype(np.float32)
    meta.append({"text": text, "start": round(t, 3), "end": round(t + len(a) / sr, 3)})
    parts.append(a); t += len(a) / sr
    parts.append(np.zeros(int(float(pause) * sr), np.float32)); t += float(pause)
sf.write(out, np.concatenate(parts), sr)
json.dump(meta, open(out.replace(".wav", "_lines.json"), "w"), indent=1)
print(out, round(t, 2), "s")
