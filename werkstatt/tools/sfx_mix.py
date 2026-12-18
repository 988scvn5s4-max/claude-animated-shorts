"""Synthesize all sound effects from timeline events and mix them with the voice track.

python3 tools/sfx_mix.py <ep>   -> build/<ep>/mix.wav (48 kHz stereo)
Every effect is generated procedurally (no samples), timed from build/<ep>/timeline.json.
"""
import json, sys, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def t2s(t): return int(round(t * SR))


def env_adsr(n, a=0.005, d=0.1, s=0.6, r=0.2):
    e = np.ones(n)
    A, D, R = int(a * SR), int(d * SR), int(r * SR)
    A = min(A, n); e[:A] = np.linspace(0, 1, A)
    D2 = min(D, n - A); e[A:A + D2] = np.linspace(1, s, D2)
    e[A + D2:] = s
    if R > 0 and R < n: e[-R:] *= np.linspace(1, 0, R)
    return e


def lowpass(x, fc):
    # one-pole, applied twice
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x); z = 0.0
    for _ in range(2):
        for i in range(len(x)):
            z = (1 - a) * x[i] + a * z; y[i] = z
        x = y.copy()
    return y


def lp_fast(x, fc):
    # FFT brickwall-ish low-pass (fast for long signals)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))


def bp_fast(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= (1 / (1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / hi) ** 4))
    return np.fft.irfft(X, len(x))


def noise(dur): return rng.standard_normal(t2s(dur))


def tone(freqs, dur, decays, amps=None):
    t = np.arange(t2s(dur)) / SR
    out = np.zeros_like(t)
    amps = amps or [1] * len(freqs)
    for f, d, a in zip(freqs, decays, amps):
        out += a * np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t / d)
    return out


# ------------------------------------------------------------------ effects
def lighter():
    click = bp_fast(noise(0.03), 2000, 9000) * np.exp(-np.arange(t2s(0.03)) / (0.004 * SR)) * 0.9
    flint = bp_fast(noise(0.12), 3000, 12000) * np.exp(-np.arange(t2s(0.12)) / (0.02 * SR)) * 0.5
    flame = bp_fast(noise(0.7), 150, 1500) * env_adsr(t2s(0.7), 0.03, 0.1, 0.7, 0.25) * 0.35
    out = np.zeros(t2s(0.9)); out[:len(click)] += click; out[t2s(0.02):t2s(0.02) + len(flint)] += flint
    out[t2s(0.08):t2s(0.08) + len(flame)] += flame
    return out


def inhale(dur=0.55):
    n = bp_fast(noise(dur), 700, 3500)
    e = np.linspace(0, 1, len(n)) ** 1.5 * np.linspace(1, 0.2, len(n)) ** 0.3
    crackle = np.zeros(len(n))
    for _ in range(12):
        k = rng.integers(0, len(n) - 200); crackle[k:k + 60] += rng.standard_normal(60) * 0.6
    return (n * e * 0.18) + bp_fast(crackle, 2000, 9000) * 0.12


def exhale(dur=1.0):
    n = bp_fast(noise(dur), 250, 2200)
    e = env_adsr(len(n), 0.06, 0.2, 0.6, 0.6)
    return n * e * 0.22


def engine(dur, start=True):
    t = np.arange(t2s(dur)) / SR
    f = 32 + 6 * np.sin(t * 0.7)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.2 * np.sign(np.sin(ph * 0.5)))
    body *= 0.7 + 0.3 * np.sin(ph * 0.25) ** 2
    body = lp_fast(body + 0.3 * noise(dur), 900) * 0.28
    if start:
        st = np.zeros(t2s(0.9)); ts = np.arange(len(st)) / SR
        st = lp_fast(np.sign(np.sin(2 * np.pi * 11 * ts)) * np.sin(2 * np.pi * 140 * ts) + 0.3 * rng.standard_normal(len(st)), 1500) * 0.25
        body[:len(st)] = body[:len(st)] * np.linspace(0, 1, len(st)) + st
    fade = min(len(body), t2s(0.4)); body[-fade:] *= np.linspace(1, 0, fade)
    return body


def bubbles(dur, density=28):
    out = np.zeros(t2s(dur))
    n = int(dur * density)
    for _ in range(n):
        k = rng.integers(0, len(out) - t2s(0.08))
        f0 = rng.uniform(500, 1800); d = rng.uniform(0.015, 0.05)
        t = np.arange(t2s(0.08)) / SR
        blip = np.sin(2 * np.pi * (f0 * t + f0 * 3 * t * t)) * np.exp(-t / d) * rng.uniform(0.08, 0.22)
        out[k:k + len(blip)] += blip
    out += lp_fast(noise(dur), 400) * 0.04   # foamy hiss
    fade = t2s(0.5); out[-fade:] *= np.linspace(1, 0, fade)
    return out


def clang(dur=1.6, base=1.0, amp=0.6):
    fr = np.array([310, 487, 812, 1290, 1760, 2400]) * base
    return tone(fr, dur, [0.5, 0.4, 0.3, 0.22, 0.15, 0.1], [1, .8, .7, .5, .35, .25]) * amp / 3


def thump(dur=0.6, f=55, amp=0.9):
    t = np.arange(t2s(dur)) / SR
    return np.sin(2 * np.pi * f * t * (1 - 0.3 * t)) * np.exp(-t / 0.12) * amp


def bang():
    out = np.zeros(t2s(2.0))
    out[:t2s(0.6)] += thump(0.6, 60, 0.9)
    nb = noise(0.4) * np.exp(-np.arange(t2s(0.4)) / (0.05 * SR)) * 0.6; out[:len(nb)] += lp_fast(nb, 4000)
    c = clang(1.8, 0.9, 0.9); out[:len(c)] += c[:len(out)]
    # gate rattle
    for k in range(8):
        s = t2s(0.08 + k * 0.07); cc = clang(0.25, 1.6 + rng.random(), 0.25 * (1 - k / 8)); out[s:s + len(cc)] += cc[:len(out) - s]
    return out


def hiss(dur):
    n = bp_fast(noise(dur), 2500, 12000) * env_adsr(t2s(dur), 0.02, 0.3, 0.5, dur * 0.6) * 0.18
    return n


def hydraulic(dur, f0, f1, amp=0.25):
    t = np.arange(t2s(dur)) / SR
    f = np.linspace(f0, f1, len(t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3.01 * ph)) * 0.5
    s = s + bp_fast(noise(dur), 300, 3000) * 0.4
    return s * env_adsr(len(t), 0.08, 0.1, 0.9, 0.2) * amp


def sparks(dur=0.9):
    out = np.zeros(t2s(dur))
    for _ in range(90):
        k = rng.integers(0, len(out) - 300)
        out[k:k + 120] += rng.standard_normal(120) * rng.uniform(0.1, 0.5) * np.exp(-np.arange(120) / 25)
    out = bp_fast(out, 2500, 14000)
    out[:t2s(0.25)] += bp_fast(noise(0.25), 1500, 8000) * np.linspace(0.5, 0, t2s(0.25)) * 0.4  # zap
    return out * np.linspace(1, 0.2, len(out))


def honk(dur):
    t = np.arange(t2s(dur)) / SR
    s = np.sign(np.sin(2 * np.pi * 415 * t)) + 0.8 * np.sign(np.sin(2 * np.pi * 523 * t))
    s = lp_fast(s, 2200) * 0.17
    return s * env_adsr(len(t), 0.01, 0.05, 0.95, 0.04)


def click(): return bp_fast(noise(0.04), 1500, 8000) * np.exp(-np.arange(t2s(0.04)) / (0.006 * SR)) * 0.5


def step(): return lp_fast(noise(0.12), 600) * np.exp(-np.arange(t2s(0.12)) / (0.03 * SR)) * 0.5


def crash():
    out = np.zeros(t2s(4.0))
    # hydraulic groan + snap
    g = hydraulic(0.35, 180, 70, 0.4); out[:len(g)] += g
    s = clang(0.3, 2.2, 0.5); out[t2s(0.05):t2s(0.05) + len(s)] += s
    # impact at fall end (~0.72 s)
    k = t2s(0.72)
    out[k:k + t2s(0.9)] += thump(0.9, 45, 1.2)
    nb = lp_fast(noise(0.8), 5000) * np.exp(-np.arange(t2s(0.8)) / (0.12 * SR)) * 0.8; out[k:k + len(nb)] += nb
    c = clang(2.2, 0.7, 1.2); out[k:k + len(c)] += c[:len(out) - k]
    # glass
    gl = np.zeros(t2s(1.2))
    for _ in range(140):
        j = rng.integers(0, len(gl) - 400); f0 = rng.uniform(3000, 9000)
        tt = np.arange(400) / SR; gl[j:j + 400] += np.sin(2 * np.pi * f0 * tt) * np.exp(-tt / 0.006) * rng.uniform(0.05, 0.25)
    out[k:k + len(gl)] += gl * np.linspace(1, 0.1, len(gl))
    # roof lands ~ 1.9 s, clatters
    for j, (dt, a) in enumerate([(1.9, 0.9), (2.15, 0.5), (2.32, 0.3), (2.45, 0.15)]):
        cc = clang(0.9, 1.25 + 0.1 * j, a); kk = t2s(dt); out[kk:kk + len(cc)] += cc[:len(out) - kk]
        th = thump(0.3, 80, a * 0.5); out[kk:kk + len(th)] += th
    return out


def ambience(dur):
    n = lp_fast(noise(dur), 220) * 0.05
    traffic = lp_fast(noise(dur), 500) * (0.5 + 0.5 * np.sin(np.arange(t2s(dur)) / SR * 0.21) ** 2) * 0.03
    out = n + traffic
    # sparse birds
    for _ in range(int(dur / 6)):
        k = rng.integers(0, len(out) - t2s(0.4)); f0 = rng.uniform(2800, 4200)
        for c in range(rng.integers(2, 5)):
            tt = np.arange(t2s(0.07)) / SR
            ch = np.sin(2 * np.pi * (f0 * tt + 9000 * tt * tt)) * np.sin(np.pi * tt / 0.07) * 0.025
            s = k + c * t2s(0.11); out[s:s + len(ch)] += ch
    return out


# ------------------------------------------------------------------ mix
def place(buf, sig, t, gain=1.0, pan=0.0):
    s = t2s(t)
    if s >= buf.shape[1]: return
    sig = sig[:buf.shape[1] - s] * gain
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[0, s:s + len(sig)] += sig * l * 1.41
    buf[1, s:s + len(sig)] += sig * r * 1.41


def main(ep):
    tl = json.load(open(f"build/{ep}/timeline.json"))
    dur = tl["duration"]
    N = t2s(dur)
    with wave.open(f"build/{ep}/voice.wav") as w:
        voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
    # level voice lines to a common loudness (each line separately)
    for l in tl["lines"]:
        a, b = t2s(l["start"]) - 2000, t2s(l["end"]) + 4000
        seg = voice[max(0, a):b]
        rms = np.sqrt(np.mean(seg ** 2)) + 1e-6
        voice[max(0, a):b] = seg * min(3.0, 0.11 / rms)
    sfx = np.zeros((2, N))
    events = tl["events"]
    drive_end = {}
    for e in events:
        if e["type"] == "drive": drive_end[e["car"]] = max(drive_end.get(e["car"], 0), e["t1"])
    for e in events:
        ty = e["type"]
        if ty == "smoke":
            place(sfx, lighter(), e["t"] + 0.22, 0.8)
            place(sfx, inhale(), e["t"] + 0.75, 0.9)
            place(sfx, exhale(), e["t"] + 1.45, 0.9)
        elif ty == "engine":
            end = max(drive_end.get(e["car"], e["t"] + 6), e["t"] + 3)
            bang_t = next((x["t"] for x in events if x["type"] == "bang"), dur)
            place(sfx, engine(min(bang_t, dur) - e["t"]), e["t"], 0.9)
        elif ty == "foam":
            bang_t = next((x["t"] for x in events if x["type"] == "bang"), dur)
            place(sfx, bubbles(max(1.5, min(dur, bang_t + 2.5) - e["t"]), 26), e["t"], 0.55)
        elif ty == "bang":
            place(sfx, bang(), e["t"], 1.0)
            place(sfx, hiss(3.0), e["t"] + 0.2, 0.8)
        elif ty == "lift":
            place(sfx, hydraulic(e["t1"] - e["t0"], 140, 110, 0.18), e["t0"], 1.0)
            place(sfx, thump(0.4, 70, 0.4), e["t1"], 1.0)
        elif ty == "lift_rel":
            place(sfx, hydraulic(e["t1"] - e["t0"] + 0.2, 150, 210, 0.3), e["t0"], 1.0)
            place(sfx, clang(0.6, 1.4, 0.5), e["t1"], 1.0)
        elif ty == "sparks":
            place(sfx, sparks(), e["t"], 0.9)
        elif ty == "button":
            place(sfx, click(), e["t"], 1.0)
        elif ty == "honk":
            place(sfx, honk(e.get("dur", 0.6)), e["t"], 0.9)
        elif ty == "crash":
            place(sfx, crash(), e["t"], 1.0)
        elif ty == "ladder":
            place(sfx, clang(0.5, 1.9, 0.35), e["t"] + 0.1, 1.0)
        elif ty == "walk":
            k = e["t0"]
            while k < e["t1"] - 0.1:
                place(sfx, step(), k, 0.5, pan=0.2); k += 0.42
        elif ty == "in_car":
            place(sfx, thump(0.25, 90, 0.35), e["t"] + 0.05, 1.0); place(sfx, clang(0.2, 2.5, 0.1), e["t"] + 0.05, 1.0)  # door
    amb = ambience(dur)
    mix = np.zeros((2, N))
    mix += voice[None, :] * 1.0
    mix += sfx * 0.5
    mix[0] += amb * 0.8; mix[1] += amb * 0.8
    # soft clip only the loud peaks (crash/bang); loudness is normalised later with ffmpeg loudnorm
    mix = np.where(np.abs(mix) > 0.5, np.sign(mix) * (0.5 + 0.5 * np.tanh((np.abs(mix) - 0.5) / 0.5)), mix)
    out = (np.clip(mix.T, -1, 1) * 32767).astype(np.int16)
    with wave.open(f"build/{ep}/mix.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
    print(f"{ep}: mix.wav {dur:.1f}s")


if __name__ == "__main__":
    main(sys.argv[1])
