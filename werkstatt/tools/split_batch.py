"""Split one per-speaker TTS take into per-line clips.
Uses Whisper word timestamps and aligns them to the expected lines in order.
Output: audio/lines/<ep>/<idx>.wav + <idx>.words.json (word times relative to clip start)."""
import json, sys, re, os, subprocess, difflib, numpy as np
from faster_whisper import WhisperModel

def norm(w):
    w = w.lower().replace("ß", "ss")
    return re.sub(r"[^a-zäöü0-9]", "", w)

NUM = {"zwee": "2", "zwei": "2", "vierzig": "40", "hundertneunzig": "190", "sieben": "7", "drei": "3", "v12": "v12"}

def sim(a, b):
    a = NUM.get(a, a); b = NUM.get(b, b)
    if a == b: return 1.0
    return difflib.SequenceMatcher(a=a, b=b).ratio()

def align(A, B):
    """Needleman-Wunsch with fuzzy similarity; returns {i_in_A: j_in_B}."""
    n, m = len(A), len(B)
    GAP = -0.45
    S = np.full((n + 1, m + 1), -1e9); S[0, :] = np.arange(m + 1) * GAP; S[:, 0] = np.arange(n + 1) * GAP
    P = np.zeros((n + 1, m + 1), np.int8)
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            sc = sim(A[i - 1], B[j - 1]); sc = sc * 2 - 0.9
            c = [S[i - 1, j - 1] + sc, S[i - 1, j] + GAP, S[i, j - 1] + GAP]
            k = int(np.argmax(c)); S[i, j] = c[k]; P[i, j] = k
    i, j, out = n, m, {}
    while i > 0 and j > 0:
        k = P[i, j]
        if k == 0:
            if sim(A[i - 1], B[j - 1]) >= 0.5: out[i - 1] = j - 1
            i -= 1; j -= 1
        elif k == 1: i -= 1
        else: j -= 1
    return out

def strip_tags(t):
    return re.sub(r"\[[^\]]*\]", " ", t)

def load(path, sr=16000):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

_model = None
def model():
    global _model
    if _model is None:
        _model = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=4)
    return _model

def main(batch_json, raw_audio):
    b = json.load(open(batch_json))
    ep = json.load(open(f"episodes/{b['ep']}.json"))
    exp = []  # (line_idx, display word, norm)
    for li in b["lines"]:
        for w in strip_tags(ep["lines"][li]["tts"]).split():
            if norm(w):
                exp.append((li, w, norm(w)))
    a = load(raw_audio)
    hint = " ".join(w for _, w, _ in exp)
    segs, _ = model().transcribe(a, language="de", beam_size=5, word_timestamps=True,
                                 vad_filter=False)
    got = [(w.start, w.end, w.word.strip()) for s in segs for w in s.words]
    gn = [norm(w) for _, _, w in got]
    match = align([e[2] for e in exp], gn)
    # fuzzy fill for unmatched expected words: interpolate between neighbours later
    out_dir = f"audio/lines/{b['ep']}"; os.makedirs(out_dir, exist_ok=True)
    full = load(raw_audio, 48000)
    report = []
    for li in b["lines"]:
        idxs = [k for k, e in enumerate(exp) if e[0] == li]
        ms = [match[k] for k in idxs if k in match]
        if not ms:
            report.append(f"line {li}: NO MATCH"); continue
        t0 = got[min(ms)][0]; t1 = got[max(ms)][1]
        # extend to cover unmatched first/last words using neighbouring silence (energy based)
        words = []
        for k in idxs:
            if k in match:
                s, e, _ = got[match[k]]
                words.append({"w": exp[k][1], "s": s, "e": e})
            else:
                words.append({"w": exp[k][1], "s": None, "e": None})
        # fill unknown times by interpolation
        for i, w in enumerate(words):
            if w["s"] is None:
                prev = next((words[j]["e"] for j in range(i - 1, -1, -1) if words[j]["e"] is not None), t0)
                nxt = next((words[j]["s"] for j in range(i + 1, len(words)) if words[j]["s"] is not None), None)
                if nxt is None: nxt = prev + 0.35
                w["s"], w["e"] = prev, max(prev + 0.1, nxt)
        t0 = min(w["s"] for w in words); t1 = max(w["e"] for w in words)
        # refine edges with energy: walk outwards while loud
        env = np.abs(full).reshape(-1, 480).max(1)  # 10 ms frames
        f0, f1 = int(t0 * 100), int(t1 * 100)
        while f0 > 0 and env[f0 - 1] > 0.02 and t0 * 100 - f0 < 40: f0 -= 1
        while f1 < len(env) - 1 and env[f1] > 0.02 and f1 - t1 * 100 < 60: f1 += 1
        s0, s1 = max(0, f0 * 480 - 2400), min(len(full), f1 * 480 + 4800)
        clip = full[s0:s1].copy()
        fade = 480
        clip[:fade] *= np.linspace(0, 1, fade); clip[-fade * 4:] *= np.linspace(1, 0, fade * 4)
        off = s0 / 48000
        for w in words:
            w["s"] = round(w["s"] - off, 3); w["e"] = round(w["e"] - off, 3)
        import wave
        with wave.open(f"{out_dir}/{li:02d}.wav", "wb") as wf:
            wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(48000)
            wf.writeframes((np.clip(clip, -1, 1) * 32767).astype(np.int16).tobytes())
        json.dump(words, open(f"{out_dir}/{li:02d}.words.json", "w"), ensure_ascii=False)
        heard = " ".join(got[m][2] for m in range(min(ms), max(ms) + 1))
        report.append(f"line {li:02d} {len(clip)/48000:5.2f}s matched {len(ms)}/{len(idxs)} | {heard}")
    print("\n".join(report))

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
