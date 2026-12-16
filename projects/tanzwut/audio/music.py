# Original score for "Die Tanzwut - Strasbourg 1518" (composed and synthesized here): an own 8-bar dance tune in
# D dorian ("Troffea's Reigen") for shawm/bagpipe chanter over a drone, tabor, Landsknecht drum and lute.
# Story arc: eerie drone + bell-like glass under the opening | "No music." -> almost nothing, only a heartbeat pulse |
# the pulse grows with the crowd | dry plucked "scholars" cue for the physicians | two hits on "More. / Dancing." |
# building groove (council, guild halls, stage) | full diegetic band on the square (pipers enter on "pipers", drums on
# "drummers") | dead stop on "banned" | hushed pilgrimage (recorder + lute) in the mountains, a fading September |
# three questions | the tune returns for the last line and stops dead on the final beat.
import numpy as np
from dsp import SR, TAU, ns, tt, rng, dbg, lp, hp, bp, peq, pan, st, place, make_ir, convolve_st, integrated, ramp, phase, \
    modal, smooth_noise, fades
import instruments as I
import timeline as T

N = ns(T.DUR)
F = I.m2f
R = rng(1518)
VT = T.VT


def _r():
    return rng(int(R.integers(1 << 30)))


# tune in eighths: (start, length, midi); A = bars 1-4, B = bars 5-8 (bar = 8 eighths)
TUNE = [(0, 1, 69), (1, 1, 69), (2, 1, 74), (3, 1, 72), (4, 1, 69), (5, 1, 67), (6, 2, 69),
        (8, 1, 65), (9, 1, 67), (10, 1, 69), (11, 1, 72), (12, 1, 71), (13, 1, 69), (14, 2, 67),
        (16, 1, 69), (17, 1, 69), (18, 1, 74), (19, 1, 76), (20, 1, 77), (21, 1, 76), (22, 1, 74), (23, 1, 72),
        (24, 1, 69), (25, 1, 67), (26, 1, 65), (27, 1, 64), (28, 4, 62),
        (32, 1, 74), (33, 1, 74), (34, 1, 76), (35, 1, 77), (36, 2, 76), (38, 2, 74),
        (40, 1, 72), (41, 1, 72), (42, 1, 74), (43, 1, 76), (44, 2, 74), (46, 2, 72),
        (48, 1, 69), (49, 1, 72), (50, 1, 74), (51, 1, 72), (52, 1, 69), (53, 1, 67), (54, 1, 65), (55, 1, 67),
        (56, 2, 69), (58, 1, 67), (59, 1, 64), (60, 4, 62)]
BASS = {0: (38, 45), 1: (36, 43), 2: (38, 45), 3: (38, 45), 4: (38, 45), 5: (36, 43), 6: (41, 36), 7: (38, 45)}


def tune(t0, e, bars, transpose=0, shift_to=None):
    """notes of the given bars (1-based) as (t, dur, midi); e = eighth length. shift_to: place the first chosen bar there"""
    out = []
    first = min(bars) - 1
    for (s, d, m) in TUNE:
        b = s // 8 + 1
        if b not in bars:
            continue
        ss = s - first * 8 if shift_to is None else s - (b - 1) * 8 + shift_to[b] * 8
        out.append((t0 + ss * e, d * e, m + transpose))
    return out


class Band:
    def __init__(self):
        self.tr, self.send, self.cues = {}, {}, []

    def add(self, name, x, t, p=0.0, g=1.0, send=0.15):
        if name not in self.tr:
            self.tr[name] = np.zeros((2, N))
            self.send[name] = send
        place(self.tr[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)


# ================================================================ instruments
def reed(f, dur, vel=0.7, r=None, rel=0.035, vib=9.0, bright=1.0, kind="shawm"):
    """double-reed chanter (shawm / bagpipe): buzzy additive spectrum, nasal formants, tongued scoop"""
    r = r or rng(0)
    n = ns(dur + rel)
    t = np.arange(n) / SR
    att = 0.012 if kind == "shawm" else 0.004          # bagpipe: no tonguing, notes change instantly
    env = I._env(n, att, ns(dur), rel, 1.0)
    cents = (-35 if kind == "shawm" else -12) * np.exp(-t / 0.018) + vib * np.clip((t - 0.15) / 0.2, 0, 1) * np.sin(TAU * 5.3 * t + r.uniform(0, TAU))
    cents += 5 * smooth_noise(n, r, 4.0)
    ph = phase(f * 2 ** (cents / 1200))
    K = max(1, int(min(40, 9000 / f)))
    y = np.zeros(n)
    for k in range(1, K + 1):
        ak = k ** -0.55 * (1.0 if k % 2 else 0.8) / (1 + (k * f / (3500 * bright)) ** 2)
        y += ak * np.sin(k * ph + r.uniform(0, TAU))
    y = peq(y, 1250, 7, 1.4)
    y = peq(y, 2900, 5, 1.8)
    y = hp(y, 220)
    nz = r.standard_normal(n)
    y += bp(nz, f, min(f * 6, 12000), 1) * 0.04 * env
    return y * env * vel * 0.25


def drone(freqs, dur, vel=0.5, r=None, att=0.6, rel=0.6, bag=0.04):
    """bagpipe drones: naive pulse waves (rich, reedy), lowpassed, slow bag-pressure wobble"""
    r = r or rng(0)
    n = ns(dur + rel)
    t = np.arange(n) / SR
    env = np.ones(n)
    a = ns(att)
    env[:a] = ramp(a)
    d = ns(dur)
    env[d:] *= ramp(n - d)[::-1]
    pres = 1 + bag * smooth_noise(n, r, 1.5)
    y = np.zeros(n)
    for f in freqs:
        ph = (np.cumsum(f * pres ** 0.2 / SR) + r.uniform(0, 1)) % 1.0
        y += np.where(ph < 0.32, 1.0, -0.47) + 0.3 * (2 * ph - 1)
    y = lp(y, 2600, 2)
    y = peq(y, 900, 5, 1.2)
    y = hp(y, 60)
    return y * env * pres * vel * 0.18


def tabor(vel=0.7, r=None, rim=False):
    """medieval tabor: small two-headed drum with a single snare gut (less sizzle than a field snare)"""
    r = r or rng(0)
    x = I.snare(vel, r, dur=0.26, tune=1.12 if rim else 0.82, snappy=0.42)
    return lp(x, 7500)


def bigdrum(vel=0.8, r=None, f=58):
    """Landsknecht drum: deep, loose head, felt beater"""
    r = r or rng(0)
    t = tt(0.9)
    y = modal(0.9, [(f, 1.0, 0.32), (f * 1.58, 0.45, 0.16), (f * 2.13, 0.25, 0.09), (f * 2.65, 0.12, 0.06)], r, 0.12, 0.03)
    y += lp(r.standard_normal(len(t)), 500) * np.exp(-t / 0.012) * 0.8
    return fades(y * vel, 0.0005, 0.08)


def bell(f, vel=0.6, r=None, dur=5.0, dist=1.0):
    """church bell: hum, prime, minor tierce, quint, nominal + upper partials, strike transient"""
    r = r or rng(0)
    t = tt(dur)
    parts = [(0.5, 0.6, 3.5), (1.0, 0.8, 2.2), (1.19, 0.55, 1.6), (1.5, 0.35, 1.1), (2.0, 0.7, 1.2), (2.5, 0.25, 0.6),
             (2.67, 0.3, 0.5), (3.0, 0.15, 0.4), (4.0, 0.12, 0.3), (5.33, 0.06, 0.2)]
    modes = [(f * k * r.uniform(0.998, 1.002), a, tau * dur / 5.0) for k, a, tau in parts]
    y = modal(dur, modes, r)
    y *= 1 + 0.08 * np.sin(TAU * 1.3 * t)  # beating
    y += bp(r.standard_normal(len(t)), 1500, 6000, 1) * np.exp(-t / 0.004) * 0.4
    if dist > 1:
        y = lp(y, 6000 / dist)
    return fades(y * vel, 0.001, 0.3)


def glass(f, dur, vel=0.4, r=None):
    """eerie sustained glassy sine pair with slow beating (opening, red shoes)"""
    r = r or rng(0)
    n = ns(dur)
    t = np.arange(n) / SR
    env = np.minimum(1, t / (dur * 0.35)) * np.minimum(1, (dur - t) / (dur * 0.45))
    y = np.sin(TAU * f * t) + 0.6 * np.sin(TAU * f * 1.004 * t + 1) + 0.15 * np.sin(TAU * 2 * f * t)
    return y * np.clip(env, 0, 1) ** 1.5 * vel


def lute(b, t, m, vel=0.6, p=-0.25, dur=0.8):
    b.add("lute", I.pluck(F(m), vel * R.uniform(0.92, 1.05), _r(), dur=dur, bright=0.55, pos=0.13), t + R.normal(0, 0.004), p)


def pad(b, t, notes, dur, vel=0.4, att=0.8, rel=1.0, warm=900):
    b.add("pad", I.pad([F(m) for m in notes], dur, vel, _r(), att=att, rel=rel, warm=warm), t, 0.0)


def melody(b, name, notes, vel, kind="shawm", p=0.1, gate=0.92, oct_=0):
    for (t, d, m) in notes:
        if kind == "recorder":
            x = I.fife(F(m + oct_), d * gate, vel * R.uniform(0.94, 1.04), _r())
        else:
            x = reed(F(m + oct_), d * gate if kind == "shawm" else d * 1.0, vel * R.uniform(0.95, 1.04), _r(), kind=kind)
        b.add(name, x, t, p)


TAB = {"walk": [2, 0, 1, 0, 2, 0, 1, 0], "dance": [3, 0, 1, 1, 2, 0, 1, 1], "fill": [2, 1, 1, 1, 2, 1, 2, 2], "heart": [2, 1, 0, 0, 0, 0, 0, 0]}


def tabor_bar(b, tb, e, pat, vel, steps=8):
    for s in range(steps):
        v = TAB[pat][s]
        if v:
            b.add("tabor", tabor(vel * {1: 0.45, 2: 0.8, 3: 1.0}[v] * R.uniform(0.92, 1.05), _r(), rim=(v == 1)), tb + s * e + R.normal(0, 0.003), 0.2)


def groove_bar(b, tb, e, bar, vel=0.7, lute_on=True, drum=True, pat="dance"):
    lo, hi = BASS[bar % 8]
    if drum:
        b.add("bigdrum", bigdrum(vel * 0.9, _r()), tb, -0.05)
        b.add("bigdrum", bigdrum(vel * 0.6, _r()), tb + 4 * e, -0.05)
    tabor_bar(b, tb, e, pat, vel)
    if lute_on:
        for k, m in enumerate([lo + 12, hi + 12, lo + 24, hi + 12]):
            lute(b, tb + k * 2 * e, m, 0.55 * vel + 0.1, -0.3)
            lute(b, tb + k * 2 * e + e, m + (7 if k % 2 == 0 else 5), 0.35 * vel, -0.3, 0.4)


SECTIONS = []


def sec(name, a, z):
    SECTIONS.append((name, a, z))


def build():
    SECTIONS.clear()
    b = Band()
    S = T.SHOT
    e = 0.225                      # eighth: 133 bpm in quarters, a hopping Reigen

    # ============ OPENING 0 - 6.95: Strasbourg from above. Low D drone + glass, a single soft bell-like toll
    sec("open", 0.0, VT["dance"])
    pad(b, 0.0, [38, 45, 50], 7.6, 0.35, 2.0, 1.2, 600)
    b.add("glass", glass(F(81), 6.8, 0.25, _r()), 0.4, 0.2)
    b.add("glass", glass(F(76), 5.0, 0.18, _r()), 2.2, -0.3)
    b.add("drone", drone([F(38), F(45)], 6.7, 0.35, _r(), att=2.5, rel=0.4), 0.0, 0.0)
    for k, (tm, m, v) in enumerate([(3.5, 69, 0.3), (4.0, 67, 0.28), (4.45, 65, 0.3), (5.2, 69, 0.32)]):
        b.add("recorder", I.fife(F(m + 12), 0.4 if k < 3 else 1.1, v, _r()), tm, 0.15)
    b.add("bigdrum", bigdrum(0.9, _r(), 50), VT["dance"], 0.0)
    b.cues += [(0.0, "low D drone + glassy fifths over the aerial of Strasbourg"),
               (3.5, "a lone recorder hints the first notes of the dance tune"),
               (VT["dance"], "one deep drum beat on '...started to dance'")]

    # ============ ALONE 6.95 - 15.84: "No music." The only rhythm is a faint heartbeat that won't stop
    sec("alone", VT["dance"], VT["week"])
    pad(b, 7.4, [38, 45], 8.6, 0.18, 1.5, 1.2, 500)
    hb = 0.85
    tm = VT["doesntStop"] - 0.1
    k = 0
    while tm < VT["week"] - 0.2:
        v = 0.35 + 0.35 * k / 14
        b.add("bigdrum", bigdrum(v, _r(), 46), tm, 0.0)
        b.add("bigdrum", bigdrum(v * 0.55, _r(), 46), tm + 0.22, 0.0)
        hb = max(0.6, hb * 0.975)
        tm += hb
        k += 1
    b.add("glass", glass(F(75), 2.6, 0.2, _r()), VT["feet"] - 0.2, 0.3)   # Eb against the D drone: the blood
    b.add("glass", glass(F(74), 1.8, 0.16, _r()), VT["feet"] + 0.6, -0.3)
    b.cues += [(7.4, "almost nothing: a whisper of drone under 'No music. No reason.'"),
               (VT["doesntStop"] - 0.1, "a slow heartbeat drum begins and slowly quickens (she doesn't stop)"),
               (VT["feet"] - 0.2, "a dissonant glass Eb against the D on 'her feet bled'")]

    # ============ SPREAD 15.84 - 27.44: the pulse becomes a beat as the crowd grows; drone; the tune in fragments
    sec("spread", VT["week"], VT["physicians"])
    t0 = VT["week"] - 0.05
    nb = int((VT["physicians"] - 0.2 - t0) / (8 * e))
    for bar in range(nb):
        tb = t0 + bar * 8 * e
        u = bar / max(1, nb - 1)
        b.add("bigdrum", bigdrum(0.45 + 0.35 * u, _r(), 50), tb, -0.05)
        b.add("bigdrum", bigdrum(0.3 + 0.3 * u, _r(), 50), tb + 4 * e, -0.05)
        if bar >= 2:
            tabor_bar(b, tb, e, "walk" if bar < 4 else "dance", 0.3 + 0.35 * u)
        if bar >= 3:
            lo, hi = BASS[bar % 8]
            lute(b, tb, lo + 12, 0.4 + 0.2 * u)
            lute(b, tb + 4 * e, hi + 12, 0.35 + 0.2 * u)
    b.add("drone", drone([F(38), F(45)], VT["physicians"] - VT["hundreds"] + 0.3, 0.45, _r(), att=1.5, rel=0.4), VT["hundreds"] - 0.4, 0.0)
    # minor fragments of the tune, slow and lonely, on the chanter (heat / begging)
    frag = [(23.6, 0.45, 69), (24.05, 0.45, 69), (24.5, 0.45, 74), (24.95, 0.9, 72), (25.9, 0.45, 69), (26.35, 0.45, 67), (26.8, 0.55, 65)]
    melody(b, "chanter", frag, 0.4, "shawm", 0.15)
    b.cues += [(t0, "the heartbeat becomes a dance beat: Landsknecht drum, then tabor, then lute as the dancers multiply"),
               (VT["hundreds"] - 0.4, "bagpipe drones come in under 'hundreds'"),
               (23.6, "a lonely shawm plays fragments of the tune (heat, begging to stop)")]

    # ============ PHYSICIANS 27.44 - 33.21: dry 'learned men' cue: staccato lute + tabor rim ticks, hangs on 'cure?'
    sec("physicians", VT["physicians"], VT["more"])
    t0 = VT["physicians"] - 0.1
    q = 0.45
    seq = [50, 57, 53, 57, 50, 57, 55, 57, 50, 57, 53, 57, 48, 55, 52, 55]
    for k in range(int((VT["cure"] - 0.1 - t0) / (q / 2))):
        m = seq[k % len(seq)]
        lute(b, t0 + k * q / 2, m + 12, 0.5 if k % 2 == 0 else 0.32, 0.2, 0.35)
        if k % 4 == 2:
            b.add("tabor", tabor(0.3, _r(), rim=True), t0 + k * q / 2, 0.3)
    b.add("bigdrum", bigdrum(0.7, _r(), 44), VT["hotBlood"] - 0.05, 0.0)
    pad(b, VT["cure"] - 0.2, [50, 57, 64], 1.3, 0.3, 0.3, 0.15, 900)
    b.add("glass", glass(F(81), 1.1, 0.18, _r()), VT["cure"], 0.2)
    b.cues += [(t0, "staccato lute + dry rim ticks: the physicians examine (urine flask, books)"),
               (VT["hotBlood"] - 0.05, "low drum on 'hot blood'"), (VT["cure"] - 0.2, "suspended chord hangs on 'Their cure?'")]

    # ============ MORE / DANCING 33.21 / 33.99: two hits, then the groove starts building
    sec("more", VT["more"], VT["council"])
    for tm, v in [(VT["more"], 0.95), (VT["dancing"], 1.0)]:
        b.add("bigdrum", bigdrum(v, _r(), 48), tm, 0.0)
        b.add("tabor", tabor(v * 0.8, _r()), tm, 0.2)
        pad(b, tm, [38, 50, 57, 62], 0.55, 0.45, 0.01, 0.4, 1400)
    b.add("drone", drone([F(38), F(45)], 2.0, 0.7, _r(), att=0.05, rel=1.0), VT["dancing"], 0.0)
    b.cues += [(VT["more"], "hit: 'More.'"), (VT["dancing"], "hit + drone blast: 'Dancing.'")]

    # ============ COUNCIL 34.83 - 39.0: preparation groove (halls opened, stage built), tabor + lute, rising
    sec("council", VT["council"], 39.0)
    t0 = 39.0 - 2 * 8 * e        # two bars before the band
    roll_t = t0 - 0.4
    for k in range(int((t0 - VT["council"]) / e)):
        b.add("tabor", tabor(0.25 + 0.03 * k, _r(), rim=True), VT["council"] + 0.15 + k * e * 2, 0.25)
    for bar in range(2):
        groove_bar(b, t0 + bar * 8 * e, e, bar, 0.5 + 0.15 * bar, True, bar == 1, "walk")
    b.add("drone", drone([F(38), F(45)], 39.0 - t0 + 0.2, 0.5, _r(), att=2.0, rel=0.2), t0, 0.0)
    b.cues += [(VT["council"], "rim ticks under the council"), (t0, "lute + tabor groove builds while the stage goes up")]

    # ============ BAND 39.0 - 53.01: full diegetic dance band; pipers on 'pipers', big drums on 'drummers'; cut on 'banned'
    sec("band", 39.0, VT["banned"])
    t0 = 39.0
    cut = VT["banned"] - 0.03
    bar_t = [t0 + k * 8 * e for k in range(9)]           # 39.0, 40.8, 42.6, 44.4, 46.2, 48.0, 49.8, 51.6
    b.add("drone", drone([F(38), F(45), F(50)], cut - t0, 0.8, _r(), att=0.15, rel=0.02), t0, 0.0)
    for k, tb in enumerate(bar_t[:-1]):
        if tb >= cut:
            break
        steps = int(min(8, (cut - tb) / e + 0.5))
        pat = "fill" if k in (0, 3, 6) else "dance"
        groove_bar(b, tb, e, k, 0.8 if k >= 1 else 0.6, True, k >= 1, pat)
    # melody: bars 1-8 from 40.8 (pipers), the B part doubled an octave up on a second shawm
    mel = [n for n in tune(bar_t[1], e, range(1, 9)) if n[0] < cut - 0.05]
    melody(b, "chanter", mel, 0.8, "bagpipe", 0.12, 0.98)
    melody(b, "shawm2", [n for n in mel if n[0] >= bar_t[5]], 0.45, "shawm", -0.3, 0.85, 12)
    # drummers: a fill right on the word, then the Landsknecht drum doubles
    for k in range(6):
        b.add("tabor", tabor(0.6 + 0.07 * k, _r()), VT["drummers"] - 0.05 + k * e / 2, 0.25)
    for k in range(int((cut - 42.6) / (2 * e))):
        b.add("bigdrum", bigdrum(0.55, _r(), 64), 42.6 + k * 2 * e + e, 0.35)
    b.cues += [(t0, "THE BAND: bagpipe drones, Landsknecht drum, tabor, lute ('musicians were hired')"),
               (bar_t[1], "the chanter takes the tune exactly on 'pipers'"), (VT["drummers"] - 0.05, "tabor fill on 'drummers', second drum joins"),
               (bar_t[5], "B part, a second shawm doubles an octave up"), (cut, "dead stop on 'banned' (seal slams down)")]

    # ============ MOUNTAINS 53.6 - 60.25: pilgrimage: soft recorder (the tune, slow), lute arpeggios, warm pad
    sec("mountains", VT["banned"] + 0.4, VT["sept"])
    t0 = 54.35
    ee = 0.4
    for k in range(int((VT["sept"] - t0) / (4 * ee))):
        tb = t0 + k * 4 * ee
        ch = [[38, 45, 50, 53], [36, 43, 48, 52], [41, 48, 53, 57], [38, 45, 50, 53]][k % 4]
        for j, m in enumerate(ch):
            lute(b, tb + j * ee, m + 12, 0.4, -0.2, 1.4)
        pad(b, tb, [m + 12 for m in ch[1:]], 4 * ee, 0.22, 0.6, 0.8, 700)
    rec = tune(55.95, ee, (1, 2))
    melody(b, "recorder", [(t, d * 0.95, m) for (t, d, m) in rec if t < 60.3], 0.4, "recorder", 0.2, 0.95)
    b.add("glass", glass(F(86), 2.4, 0.18, _r()), VT["red"] - 0.3, 0.3)
    b.cues += [(t0, "pilgrimage: lute arpeggios + warm pad as the wagons climb into the Vosges"),
               (55.95, "the dance tune, slow and tender, on a recorder (shrine of St. Vitus)"),
               (VT["red"] - 0.3, "a high glass tone on the red shoes")]

    # ============ SEPTEMBER 60.25 - 62.9: the tune slowly fades away (last phrase, ritardando, dying)
    sec("sept", VT["sept"], VT["today"])
    last = [(60.5, 0.55, 74), (61.1, 0.6, 72), (61.75, 0.7, 69), (62.5, 1.3, 67)]
    melody(b, "recorder", last, 0.3, "recorder", 0.2, 0.9)
    pad(b, 60.3, [50, 57, 62], 3.4, 0.2, 0.4, 1.5, 600)
    b.cues += [(60.5, "the recorder slows and fades with the dancing (September)")]

    # ============ QUESTIONS 62.9 - 69.85: low pulse + one plucked question figure per theory
    sec("questions", VT["today"], VT["allWe"])
    b.add("drone", drone([F(38)], VT["allWe"] - 63.2, 0.3, _r(), att=1.5, rel=0.3), 63.2, 0.0)
    pad(b, 63.0, [38, 45, 53], 6.6, 0.22, 1.2, 0.6, 600)
    for tm in np.arange(63.2, VT["allWe"] - 0.3, 0.9):
        b.add("bigdrum", bigdrum(0.28, _r(), 44), tm, 0.0)
    for tq in [VT["hysteria"], VT["bread"], VT["breaking"]]:
        for j, m in enumerate([62, 65, 69, 70]):
            lute(b, tq + 0.05 + j * 0.12, m, 0.45 - 0.05 * j, 0.3, 1.0)
    b.cues += [(63.2, "low drone + slow pulse: 'To this day, no one knows why.'"),
               (VT["hysteria"], "a rising plucked question figure on each theory (hysteria, bread, breaking point)")]

    # ============ FINALE 69.85 - 75.5: the tune returns for the last line and stops dead on the final note
    sec("finale", VT["allWe"], T.DUR)
    t0 = 70.5
    for k in range(int((t0 - VT["allWe"] - 0.1) / (e / 2))):
        b.add("tabor", tabor(0.25 + 0.05 * k, _r(), rim=True), VT["allWe"] + 0.1 + k * e / 2, 0.25)
    bars = [t0, t0 + 8 * e, t0 + 16 * e]     # 70.5, 72.3, 74.1
    end_t = bars[2] + 4 * e                  # 75.0
    b.add("drone", drone([F(38), F(45), F(50)], end_t - t0 + 0.05, 0.8, _r(), att=0.2, rel=0.02), t0, 0.0)
    for k, tb in enumerate(bars):
        groove_bar(b, tb, e, [0, 1, 7][k], 0.85, True, True, "dance" if k < 2 else "fill")
    mel = tune(t0, e, (1, 2, 4), shift_to={1: 0, 2: 1, 4: 2})
    mel = [(t, (0.15 if m == 62 and t > 74.5 else d), m) for (t, d, m) in mel]
    melody(b, "chanter", mel, 0.85, "bagpipe", 0.12, 0.98)
    melody(b, "shawm2", mel, 0.4, "shawm", -0.3, 0.85, 12)
    b.add("bigdrum", bigdrum(1.0, _r(), 46), end_t, 0.0)
    b.add("tabor", tabor(1.0, _r()), end_t, 0.2)
    pad(b, end_t, [38, 45, 50, 57], 0.1, 0.5, 0.005, 0.35, 1600)
    b.cues += [(VT["allWe"], "rim-tick pickup: 'All we know...'"),
               (t0, "the full band returns with the tune ('for one summer, Strasbourg couldn't stop dancing')"),
               (end_t, "...and stops dead on the last beat, one final drum")]
    return b


TARGET = {"chanter": -1.0, "shawm2": -6.0, "recorder": -1.5, "drone": -6.0, "lute": -5.0, "tabor": -6.0, "bigdrum": -3.0,
          "pad": -7.0, "glass": -9.0}


def render(b, ref=-20.0):
    square = make_ir(1.2, 9, pre=0.02, hf=1.5, early=[(0.05, 0.35, -0.4), (0.11, 0.3, 0.5), (0.19, 0.2, -0.2)])
    dry = np.zeros((2, N))
    wet = np.zeros((2, N))
    for k, x in b.tr.items():
        if not np.any(x):
            continue
        L = integrated(x)
        g = dbg(ref + TARGET.get(k, -6) - L)
        x = x * g
        dry += x
        wet += {"glass": 0.4, "recorder": 0.3, "pad": 0.25}.get(k, 0.18) * x
    out = dry + 0.8 * convolve_st(wet.mean(0), square)[:, :N]
    # hard cut of the band on 'banned': kill everything (incl. reverb tails) except a 0.25 s natural decay
    c = ns(VT["banned"] - 0.03)
    tail = ns(0.25)
    g = np.ones(N)
    g[c:c + tail] = np.linspace(1, 0, tail) ** 2
    m0 = ns(53.6)
    g[c + tail:m0] = 0.0
    # the mountain section starts fresh: let it fade in over its own attacks
    out *= g[None, :]
    # final stop: everything dies 0.35 s after the last hit, leaving silence-free ring
    e0 = ns(75.0 + 0.05)
    out[:, e0:] *= np.linspace(1, 0.0, N - e0)[None, :] ** 1.5
    return hp(out, 30, 2), {}


if __name__ == "__main__":
    import time
    from dsp import write_wav
    t = time.time()
    b = build()
    out, _ = render(b)
    write_wav("music_preview.wav", out / (np.abs(out).max() + 1e-9) * 0.8)
    print("done", time.time() - t, {k: round(integrated(v), 1) for k, v in b.tr.items()})
