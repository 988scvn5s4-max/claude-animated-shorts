"""Assemble an episode timeline from the per-line clips.

Writes build/<ep>/timeline.json (read by the renderer AND the sound mixer) and build/<ep>/voice.wav.
Single source of truth for every timing in the video.
"""
import json, sys, os, wave, re
import numpy as np

FPS = 30
SR = 48000
GAP = 0.12          # silence between lines (snappy like the reference)
HEAD = 0.30         # silence before first line
TAIL = 1.6          # after last line
SMOKE_BEAT = 1.7    # extra time after an "Eene gegen die ..." line for lighting up


def read_wav(p):
    with wave.open(p) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def mood(tts):
    m = re.match(r"\s*\[([^\]]+)\]", tts)
    return m.group(1) if m else "casual"


def main(ep_id):
    ep = json.load(open(f"episodes/{ep_id}.json"))
    out = f"build/{ep_id}"; os.makedirs(out, exist_ok=True)
    t = HEAD
    lines, events, clips = [], [], []
    for i, l in enumerate(ep["lines"]):
        a = read_wav(f"audio/lines/{ep_id}/{i:02d}.wav")
        words = json.load(open(f"audio/lines/{ep_id}/{i:02d}.words.json"))
        dur = len(a) / SR
        start = t
        fx = l.get("fx", {})
        pre = 0.0
        # lines that need action before speech
        if "drive" in fx and fx["drive"].get("bang"):
            pre = 1.4            # car rolls to the gate and crashes, THEN "Hat jehalten!"
        if fx.get("lift_crash"):
            pass
        start += pre
        end = start + dur
        # mouth envelope, 30 fps
        hop = SR // FPS
        n = int(np.ceil(len(a) / hop))
        env = []
        for k in range(n):
            seg = a[k * hop:(k + 1) * hop]
            env.append(float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0)
        env = np.array(env)
        ref = np.percentile(env[env > 0.005], 90) if np.any(env > 0.005) else 1
        env = np.clip(env / (ref + 1e-6), 0, 1.3)
        lines.append({
            "i": i, "who": l["who"], "cam": l.get("cam", "cu"), "mood": mood(l["tts"]),
            "shot_start": round(t, 3), "start": round(start, 3), "end": round(end, 3),
            "words": [{"w": w["w"], "s": round(w["s"] + start, 3), "e": round(w["e"] + start, 3)} for w in words],
            "env": [round(float(x), 3) for x in env],
        })
        clips.append((start, a))
        after = GAP
        # ---- events --------------------------------------------------------------
        for who, mv in l.get("move", {}).items():
            if mv.get("show"):
                events.append({"type": "show", "who": who, "t": t})
            if "from" in mv:
                events.append({"type": "walk", "who": who, "t0": t, "t1": end + 0.2, "from": mv["from"], "to": mv["to"]})
            if "in_car" in mv:
                events.append({"type": "in_car", "who": who, "car": mv["in_car"], "t": t})
        if "lift_down" in fx:
            events.append({"type": "lift", "t0": end + 0.3, "t1": end + 2.6, "to": 0.0, "ease": "inout"})
            after += 0.4
        if "drive" in fx:
            d = fx["drive"]
            if d.get("bang"):
                events.append({"type": "drive", "car": d["car"], "t0": t, "t1": t + 1.25, "to": d["to"], "ease": "in"})
                events.append({"type": "bang", "car": d["car"], "t": t + 1.25})
            else:
                events.append({"type": "engine", "car": d["car"], "t": start})
                events.append({"type": "drive", "car": d["car"], "t0": end + 0.1, "t1": end + 4.5, "to": d["to"], "ease": "inout"})
            if d.get("foam"):
                events.append({"type": "foam", "car": d["car"], "t": start + 0.3})
        if "lift_jerk" in fx:
            events.append({"type": "lift_rel", "t0": start + 0.2, "t1": start + 0.45, "by": fx["lift_jerk"], "ease": "out"})
            events.append({"type": "sparks", "t": start + 0.25})
            events.append({"type": "button", "t": start + 0.1})
        if fx.get("ladder"):
            events.append({"type": "ladder", "t": t})
        if fx.get("honk"):
            events.append({"type": "honk", "t": t + 0.05, "dur": 1.0})
            events.append({"type": "honk", "t": end + 0.05, "dur": 0.45})
        if fx.get("lift_crash"):
            events.append({"type": "crash", "t": end + 0.35})
            after += 1.6
        if l.get("smoke"):
            # the sentence is said -> everyone named lights up, staggered a little
            for k, who in enumerate(l["smoke"]):
                events.append({"type": "smoke", "who": who, "t": end + 0.05 + 0.25 * k})
            after += SMOKE_BEAT
        t = end + after
    total = t + TAIL - GAP
    nframes = int(np.ceil(total * FPS))
    # voice track
    v = np.zeros(int(total * SR) + SR, np.float32)
    for s, a in clips:
        k = int(s * SR); v[k:k + len(a)] += a
    v = v[:int(total * SR)]
    with wave.open(f"{out}/voice.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(v, -1, 1) * 32767).astype(np.int16).tobytes())
    tl = {"ep": ep_id, "fps": FPS, "duration": round(total, 3), "frames": nframes,
          "setup": ep["setup"], "cast": ep["cast"], "lines": lines,
          "events": sorted(events, key=lambda e: e.get("t", e.get("t0", 0)))}
    json.dump(tl, open(f"{out}/timeline.json", "w"), ensure_ascii=False)
    print(f"{ep_id}: {len(lines)} lines, {total:.1f}s, {nframes} frames, {len(events)} events")


if __name__ == "__main__":
    main(sys.argv[1])
