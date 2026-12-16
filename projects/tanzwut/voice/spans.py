# Speech spans of voice.wav from its own energy (no ASR available offline): 20 ms RMS gate at -38 dB under the
# loudest frame, gaps < 0.14 s bridged, blips < 0.06 s dropped. Writes words.json [{w, s, e}] in video time.
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "audio"))
from dsp import read_wav
HERE = os.path.dirname(os.path.abspath(__file__))
x, sr = read_wav(os.path.join(HERE, "voice.wav"))
v = x.mean(0)
h = int(0.01 * sr)
rms = np.sqrt(np.convolve(v ** 2, np.ones(2 * h) / (2 * h), "same"))[::h]
db = 20 * np.log10(rms + 1e-9)
on = db > db.max() - 38
sp = []
for i, o in enumerate(on):
    t = i * 0.01
    if o:
        if sp and t - sp[-1][1] < 0.14:
            sp[-1][1] = t + 0.01
        else:
            sp.append([t, t + 0.01])
sp = [s for s in sp if s[1] - s[0] >= 0.06]
json.dump([dict(w=f"s{k}", s=round(a, 3), e=round(b, 3)) for k, (a, b) in enumerate(sp)], open(os.path.join(HERE, "words.json"), "w"), indent=0)
print(len(sp), "spans", sp[:5], sp[-3:])
