# word timings without ASR: per line, find in-line pauses (silence runs), map them to punctuation phrase breaks,
# then spread each phrase's words over its voiced span by syllable count.
import json, re, numpy as np, soundfile as sf
a, sr = sf.read("voice.wav"); L = json.load(open("voice_lines.json"))
hop = int(0.01 * sr); env = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)])
def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower()) or "a"
    n = len(re.findall(r"[aeiouy]+", w)) - (1 if w.endswith("e") and not w.endswith("le") and len(w) > 2 else 0)
    return max(1, n)
words = []
for ln in L:
    s0, s1 = int(ln["start"] * 100), int(ln["end"] * 100)
    e = env[s0:s1]; voiced = e > 0.012
    # silence runs >= 9 frames (90 ms) inside the line
    gaps = []; i = 0
    while i < len(voiced):
        if not voiced[i]:
            j = i
            while j < len(voiced) and not voiced[j]: j += 1
            if j - i >= 9 and i > 0 and j < len(voiced): gaps.append((i, j))
            i = j
        else: i += 1
    phrases = [p.strip() for p in re.split(r"(?<=[,.?!])\s+|\.\.\.\s*", ln["text"]) if p.strip()]
    nb = len(phrases) - 1
    gaps = sorted(sorted(gaps, key=lambda g: g[0] - g[1])[:nb])  # longest nb gaps, in time order
    if len(gaps) < nb:  # fewer pauses than breaks: merge phrases by syllables
        spans = [(0, len(e))]; phrases = [" ".join(phrases)]
    else:
        b = [0] + [x for g in gaps for x in g] + [len(e)]
        spans = [(b[2 * k], b[2 * k + 1]) for k in range(len(phrases))]
    for ph, (p0, p1) in zip(phrases, spans):
        ws = ph.split(); sy = [syl(w) for w in ws]; tot = sum(sy); acc = 0
        for w, s in zip(ws, sy):
            st = ln["start"] + (p0 + (p1 - p0) * acc / tot) / 100; acc += s
            en = ln["start"] + (p0 + (p1 - p0) * acc / tot) / 100
            words.append({"w": re.sub(r"[^A-Za-z'-]", "", w), "s": round(st, 3), "e": round(en, 3)})
json.dump(words, open("words.json", "w"), indent=0)
for ln in L: print(f'{ln["start"]:6.2f} {ln["end"]:6.2f}  {ln["text"]}')
print(len(words), "words")
