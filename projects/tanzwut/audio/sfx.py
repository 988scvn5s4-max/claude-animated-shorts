# Every sound effect + ambience of "The Emu War" short, synthesized here (numpy/scipy, own generators below plus the
# shared kit in sfx_gen.py / dsp.py) and placed on the picture's frames (timeline.py). Level rule (user standard):
# each EVENT is normalised so its max momentary loudness sits `naive` LU against the voice, then SFX_DB = -6 dB lower;
# ambience BEDS are normalised on integrated loudness and not reduced.
import numpy as np
from dsp import (SR, TAU, ns, tt, rng, dbg, lp, hp, bp, peq, pan, st, place, fades, widen, make_ir, convolve_st,
                 momentary_max, integrated, colored, smooth_noise, modal, resbank, phase, shape)
import sfx_gen as G
import timeline as T

N = ns(T.DUR)
SFX_DB = -6.0


# ================================================================ generators
def _mono_place(y, x, t):
    i = ns(t)
    a, b = max(0, i), min(len(y), i + len(x))
    if b > a:
        y[a:b] += x[a - i:b - i]


def gunshot(r, dist=1.0):
    """.303 Lewis gun round outdoors: supersonic crack + muzzle boom + action clack, short field slap"""
    dur = 0.42
    t = tt(dur)
    n = len(t)
    nz = r.standard_normal(n)
    crack = hp(nz, 2500) * np.exp(-t / 0.0016) * 1.4
    boom = lp(nz, 900, 2) * np.exp(-t / 0.035) * 2.2 + np.sin(phase(70 * (1 + 1.5 * np.exp(-t / 0.01)))) * np.exp(-t / 0.06) * 1.4
    body = bp(nz, 500, 2600, 1) * np.exp(-t / 0.012) * 1.1
    clack = modal(0.08, [(r.uniform(1900, 2400), 0.5, 0.01), (r.uniform(3400, 4200), 0.35, 0.006)], r)
    y = crack + boom + body
    _mono_place(y, clack * 0.5, 0.035)
    tail = lp(nz, 1600) * np.exp(-np.maximum(t - 0.02, 0) / 0.16) * (t > 0.02) * 0.35
    y += tail
    if dist > 1:
        y = lp(y, 5000 / dist)
    return fades(y, 0.0002, 0.05)


def burst(r, times, dist=1.0, rattle=0.6):
    """a burst of rounds at given relative times + the drum's ratcheting clatter in between"""
    dur = times[-1] + 0.6
    y = np.zeros(ns(dur))
    for k, tm in enumerate(times):
        _mono_place(y, gunshot(r, dist) * r.uniform(0.85, 1.05), tm)
    y += np.pad(G.rattle(times[-1] + 0.15, r, 38, None, True) * rattle * 0.25, (0, max(0, len(y) - ns(times[-1] + 0.15))))[: len(y)]
    return y


def gun_jam(r):
    """jam: a half-fired dud click, a spring 'sproing', the bolt stuck clank, a dead click-click"""
    dur = 1.4
    y = np.zeros(ns(dur))
    click = lambda f: modal(0.09, [(f, 1.0, 0.008), (f * 2.7, 0.6, 0.004), (f * 4.1, 0.3, 0.002)], r) + hp(r.standard_normal(ns(0.09)), 3000) * np.exp(-tt(0.09) / 0.001) * 0.4
    _mono_place(y, click(1600) * 0.9, 0.0)
    t = tt(0.7)
    sp = np.sin(phase(520 * (1 + 0.9 * np.exp(-t / 0.08)) * (1 + 0.04 * np.sin(TAU * 28 * t)))) * np.exp(-t / 0.22) * 0.55
    _mono_place(y, sp, 0.05)
    clank = modal(0.5, [(310, 1.0, 0.09), (870, 0.6, 0.05), (1530, 0.45, 0.03), (2380, 0.3, 0.02)], r) + lp(r.standard_normal(ns(0.5)), 1500) * np.exp(-tt(0.5) / 0.02) * 0.6
    _mono_place(y, clank * 1.1, 0.12)
    _mono_place(y, click(2200) * 0.45, 0.72)
    _mono_place(y, click(2100) * 0.4, 0.98)
    return fades(y, 0.0005, 0.05)


def cock(r):
    """bolt pulled back and released: two metallic slides + clack"""
    y = np.zeros(ns(0.5))
    for k, (tm, f) in enumerate([(0.0, 1300), (0.16, 1700)]):
        sl = bp(r.standard_normal(ns(0.08)), 1500, 6000, 1) * np.sin(np.pi * tt(0.08) / 0.08) * 0.4
        _mono_place(y, sl, tm)
        _mono_place(y, modal(0.12, [(f, 1.0, 0.015), (f * 2.3, 0.6, 0.008), (f * 3.9, 0.35, 0.004)], r), tm + 0.08)
    return y


def engine(dur, r, rpm_pts, load_pts=None, idle_rattle=0.4):
    """1930s four-cylinder truck: firing pulses (2 per rev) through a muffler + body rattles; rpm automation"""
    n = ns(dur)
    t = np.arange(n) / SR
    rpm = np.interp(t, [p[0] for p in rpm_pts], [p[1] for p in rpm_pts]) * (1 + 0.02 * smooth_noise(n, r, 3))
    load = np.interp(t, [p[0] for p in load_pts], [p[1] for p in load_pts]) if load_pts else np.full(n, 0.6)
    fire = rpm / 60 * 2
    ph = phase(fire)
    pulses = np.maximum(0, np.sin(ph)) ** 6 * (1 + 0.25 * np.sin(ph / 2 + 0.7)) * (1 + 0.15 * r.standard_normal(n))
    y = resbank(pulses * (0.5 + load), [(95, 3, 1.0), (180, 4, 0.7), (330, 5, 0.45), (620, 6, 0.25)])
    y = lp(y, 1600) + 0.15 * bp(r.standard_normal(n), 800, 3500, 1) * (0.4 + load) * np.maximum(0, np.sin(ph)) ** 2
    rat = G.rattle(dur, r, 20 + 0 * rpm.mean() / 40, None, True)[:n]
    y += np.pad(rat, (0, n - len(rat))) * idle_rattle * 0.15 * (0.5 + load)
    return y / (np.std(y) + 1e-9)


def brake(r):
    dur = 0.9
    t = tt(dur)
    f = 2300 * (1 + 0.05 * np.sin(TAU * 9 * t)) * (1 - 0.15 * t / dur)
    sq = np.sin(phase(f)) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7 * 0.4
    gr = bp(r.standard_normal(len(t)), 200, 1500, 1) * np.exp(-t / 0.5) * 0.7
    return fades(sq + gr, 0.01, 0.1)


def thump(r, f=60, dur=0.5, wood=0.6):
    t = tt(dur)
    y = np.sin(phase(f * (1 + 0.6 * np.exp(-t / 0.02)))) * np.exp(-t / 0.12) * 1.5
    y += resbank(lp(r.standard_normal(len(t)), 1200) * np.exp(-t / 0.02), [(f * 3.2, 8, 1.0), (f * 7.1, 10, 0.6), (f * 12.5, 12, 0.35)]) * wood
    return fades(y, 0.0005, 0.06)


def emu_drum(dur, r, rate=2.2):
    """the emu's deep drumming / booming call: low 'oom-oom' pulses with throat resonance"""
    n = ns(dur)
    y = np.zeros(n)
    tm = r.uniform(0, 0.3)
    while tm < dur - 0.3:
        L = r.uniform(0.14, 0.24)
        t = tt(L)
        f = r.uniform(62, 78) * (1 - 0.12 * t / L)
        p = np.sin(phase(f)) + 0.45 * np.sin(2 * phase(f) + 0.4) + 0.2 * np.sin(3 * phase(f))
        p *= np.sin(np.pi * t / L) ** 1.3
        _mono_place(y, p, tm)
        tm += L + r.uniform(0.05, 0.14) + (r.exponential(1 / rate) if r.uniform() < 0.25 else 0)
    return lp(y, 500)


def emu_grunt(r, pitch=1.0, dur=0.35):
    """short guttural grunt (emus grunt and hiss; this is the comedic 'hmph')"""
    t = tt(dur)
    f0 = 110 * pitch * (1 + 0.25 * np.sin(np.pi * t / dur)) * (1 + 0.03 * r.standard_normal(len(t)))
    ph = phase(f0)
    src = np.sign(np.sin(ph)) * 0.5 + np.sin(ph)
    src += 0.6 * bp(r.standard_normal(len(t)), 300, 2500, 1)
    y = resbank(src, [(420 * pitch, 6, 1.0), (980 * pitch, 7, 0.6), (2300, 9, 0.25)])
    return fades(y * np.sin(np.pi * t / dur) ** 0.6, 0.01, 0.05)


def footfalls(dur, r, rate, n_birds=1, soft=1.0, dry=False):
    """emu feet on dry ground / through wheat: thud + crunch + straw swish, many birds = a rolling thunder"""
    n = ns(dur)
    y = np.zeros(n)
    k = 0
    tm = 0.0
    total = int(dur * rate * n_birds)
    for k in range(total):
        tm = r.uniform(0, dur)
        L = 0.12
        t = tt(L)
        th = np.sin(phase(r.uniform(55, 95) * (1 + 0.5 * np.exp(-t / 0.008)))) * np.exp(-t / 0.03)
        cr = bp(r.standard_normal(len(t)), 900, 5000, 1) * np.exp(-t / 0.018) * 0.5 * soft
        _mono_place(y, (th + cr) * r.uniform(0.5, 1.0), tm)
    if not dry:
        y += bp(colored(n, r, 0.5), 1500, 6000, 1) * 0.08 * soft * min(1, n_birds / 4) * (0.6 + 0.4 * smooth_noise(n, r, 2))
    return y


def wire_twang(r, f=180):
    t = tt(1.6)
    y = np.zeros(len(t))
    for k in range(1, 9):
        y += np.exp(-t / (0.5 / k ** 0.5)) * np.sin(phase(f * k * (1 + 0.0008 * k * k) * (1 + 0.08 * np.exp(-t / 0.05)))) / k ** 0.8
    y *= 1 + 0.3 * np.sin(TAU * 7 * t)
    return fades(y * 0.6, 0.001, 0.1)


def munch(dur, r, rate=7.0):
    n = ns(dur)
    y = np.zeros(n)
    tm = 0.0
    while tm < dur:
        L = r.uniform(0.05, 0.1)
        x = bp(r.standard_normal(ns(L)), 1200, 7000, 1) * np.exp(-tt(L) / 0.02)
        x += 0.5 * modal(L, [(r.uniform(1800, 3500), 0.6, 0.008)], r)
        _mono_place(y, x * r.uniform(0.4, 1.0), tm)
        tm += r.exponential(1 / rate)
    return y


def cartoon_stars(dur, r):
    """the dazed 'tweety birds' circling: high warbling glock-like chirps"""
    n = ns(dur)
    y = np.zeros(n)
    tm = 0.0
    k = 0
    while tm < dur - 0.2:
        L = 0.11
        t = tt(L)
        f = (2600 if k % 2 else 3100) * (1 + 0.15 * np.sin(TAU * 30 * t))
        _mono_place(y, np.sin(phase(f)) * np.sin(np.pi * t / L) * 0.6, tm)
        tm += 0.16
        k += 1
    return y


def zip_off(r):
    """cartoon zip (the emu takes off): rising whistle + whoosh + dust puff"""
    t = tt(0.6)
    f = 500 * 2 ** (3.5 * np.clip(t / 0.35, 0, 1))
    y = np.sin(phase(f)) * np.exp(-np.maximum(0, t - 0.3) / 0.1) * np.minimum(1, t / 0.02) * 0.35
    w = G.whoosh(0.6, r, 0.12, 400, 3000, 0.8, 0.18, 0.2)
    return y + w[: len(y)] * 1.2


def flap(r, n=6, rate=7.5):
    """small feathery wing flaps (emus have tiny useless wings)"""
    y = np.zeros(ns(n / rate + 0.3))
    for k in range(n):
        L = 0.09
        x = bp(r.standard_normal(ns(L)), 500, 3500, 1) * np.sin(np.pi * tt(L) / L) ** 2
        _mono_place(y, x * r.uniform(0.6, 1.0), k / rate)
    return y


def stamp(r):
    """rubber stamp slammed on a letter on a wooden desk: thump + paper slap"""
    t = tt(0.4)
    y = thump(r, 85, 0.4, 0.9)
    y += bp(r.standard_normal(len(t)), 1500, 7000, 1) * np.exp(-t / 0.01) * 0.8
    return y


def paper(r, dur=0.35):
    t = tt(dur)
    return bp(r.standard_normal(len(t)), 2000, 9000, 1) * np.sin(np.pi * t / dur) ** 2 * (0.6 + 0.4 * smooth_noise(len(t), r, 25))


def sigh(r, dur=1.0):
    t = tt(dur)
    src = bp(r.standard_normal(len(t)), 300, 3000, 1)
    y = resbank(src, [(650, 5, 1.0), (1100, 6, 0.6), (2600, 8, 0.25)])
    return fades(y * np.exp(-((t - 0.25) / 0.35) ** 2), 0.05, 0.2)


def kookaburra(r, dur=3.0):
    """laughing kookaburra (distant): rising chuckles into ha-ha-ha cascade"""
    n = ns(dur)
    y = np.zeros(n)
    tm = 0.0
    k = 0
    while tm < dur - 0.2:
        u = tm / dur
        L = 0.07 + 0.03 * np.sin(np.pi * u)
        t = tt(L)
        f = (900 + 700 * np.sin(np.pi * u)) * (1 + 0.3 * np.sin(np.pi * t / L))
        ph = phase(f)
        x = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * np.sin(np.pi * t / L) ** 1.5
        _mono_place(y, x * (0.4 + 0.6 * np.sin(np.pi * u)), tm)
        tm += L + 0.03 + (0.06 if k % 4 == 3 else 0)
        k += 1
    return y


def magpie(r, dur=2.2):
    """Australian magpie carol (distant): fluty, gargled notes"""
    n = ns(dur)
    y = np.zeros(n)
    tm = 0.1
    while tm < dur - 0.3:
        L = r.uniform(0.1, 0.25)
        t = tt(L)
        f0 = r.choice([1100, 1300, 1650, 1950, 2200]) * r.uniform(0.97, 1.03)
        f = f0 * (1 + r.uniform(-0.2, 0.2) * t / L) * (1 + 0.04 * np.sin(TAU * r.uniform(18, 40) * t))
        ph = phase(f)
        x = (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.sin(np.pi * t / L) ** 1.2
        _mono_place(y, x * r.uniform(0.5, 1), tm)
        tm += L + r.uniform(0.02, 0.1)
    return y


def windmill(dur, r):
    """windmill pump: slow squeak-clank cycle"""
    n = ns(dur)
    y = np.zeros(n)
    tm = 0.2
    while tm < dur - 0.5:
        _mono_place(y, G.creak(0.35, r, 300, 420, G.SMALLMETAL, scale=0.6, noise=0.02) * 0.5, tm)
        _mono_place(y, modal(0.3, [(420, 1, 0.05), (1130, 0.5, 0.03)], r) * 0.3, tm + 0.9)
        tm += 2.2
    return y


def fanfare_hit(r):
    """not music: the shimmering 'ding' of the coat of arms reveal (glock + triangle)"""
    import instruments as I
    y = I.glock(I.m2f(84), 0.8, r, 2.5) + 0.6 * I.glock(I.m2f(88), 0.6, r, 2.5)
    tr = I.triangle(0.6, r, 2.0)
    y[: len(tr)] += 0.4 * tr[: len(y)]
    return y


def ricochet(r):
    t = tt(0.5)
    f = 3800 * (1 - 0.55 * t / 0.5)
    y = np.sin(phase(f)) * np.exp(-t / 0.15) * 0.4 + hp(r.standard_normal(len(t)), 3000) * np.exp(-t / 0.004)
    return fades(y, 0.0005, 0.05)


def dust_puff(r, dur=0.8):
    t = tt(dur)
    return lp(colored(len(t), r, 1.0), 1200) * np.exp(-t / 0.2) * np.minimum(1, t / 0.02)


def whoosh_flash(r):
    return G.whoosh(0.7, r, 0.5, 300, 4000, 0.9, 0.12, 0.3)


# ================================================================ cue list
class Cue:
    def __init__(self, t, name, desc, x, naive, kind="event", p=0.0, send=0.08, mono=True):
        self.t, self.name, self.desc, self.x, self.naive, self.kind, self.p, self.send = t, name, desc, x, naive, kind, p, send
        self.applied = naive + (SFX_DB if kind == "event" else 0.0)
        self.measured = None


def cues():
    C = []
    R = rng(1932)
    rr = lambda: rng(int(R.integers(1 << 30)))
    def add(t, name, desc, x, naive, kind="event", p=0.0, send=0.08):
        C.append(Cue(t, name, desc, x, naive, kind, p, send))

    def bed(dur, fade_in, fade_out, layers):
        n = ns(dur)
        out = np.zeros((2, n))
        for x in layers:
            out += st(x)[:, :n] if st(x).shape[1] >= n else np.pad(st(x), ((0, 0), (0, n - st(x).shape[1])))
        return fades(out, fade_in, fade_out)

    # ---------------- ambience beds
    s1 = T.SHOT[3][0]
    r = rr()
    add(0.0, "amb_wheat", "hot wheat paddock: dry breeze, wheat rustle, distant magpie, emu drumming (shots 1-2)",
        bed(s1 + 0.3, 0.05, 0.3, [G.breeze(s1 + 0.3, r, 1.0, 0.2, 1100), pan(emu_drum(s1 + 0.3, r) * 0.35, 0.2),
                                   pan(magpie(2.2, r) if False else np.zeros(1), 0)]), -27, "bed")
    d = T.SHOT[8][0] - s1
    r = rr()
    farm = [G.breeze(d, r, 1.0, 0.15, 900), pan(np.pad(windmill(5.0, r) * 0.25, (0, ns(d))), -0.4),
            pan(np.pad(magpie(r, 2.4) * 0.07, (ns(0.8), ns(d))), 0.6), pan(np.pad(kookaburra(r, 2.8) * 0.05, (ns(3.2), ns(d))), -0.7),
            pan(G.bird_chirps(d, r, 0.25, "sparrow") * 0.04, 0.4)]
    add(s1, "amb_farm", "farm daytime: breeze, windmill pump, magpie carol, distant kookaburra laugh, small birds (shots 3-7)",
        bed(d, 0.2, 0.4, farm), -28, "bed")
    a, b = T.SHOT[8][0], T.SHOT[10][0]
    r = rr()
    dur = b - a
    add(a, "amb_dam", "dusk at the dam: crickets, still air, water lapping, a thousand emus drumming softly (shots 8-9)",
        bed(dur, 0.3, 0.2, [G.crickets(dur, r, 4) * 0.05, G.breeze(dur, r, 0.5, 0.1, 600), pan(emu_drum(dur, r, 3.0) * 0.3, 0.5),
                            pan(lp(colored(ns(dur), r, 1.2), 700) * 0.06 * (0.7 + 0.3 * smooth_noise(ns(dur), r, 0.8)), 0.3)]), -28, "bed")
    a, b = T.SHOT[10][0], T.SHOT[14][0]
    r = rr()
    dur = b - a
    add(a, "amb_road", "open road: wind, dry grass (shots 10-13)", bed(dur, 0.2, 0.3, [G.breeze(dur, r, 1.2, 0.3, 1400)]), -30, "bed")
    a = T.SHOT[14][0]
    r = rr()
    dur = T.DUR - a
    add(a, "amb_evening", "evening outback: crickets, light breeze, distant birds (shots 14-18)",
        bed(dur, 0.4, 0.8, [G.crickets(dur, r, 3) * 0.04, G.breeze(dur, r, 0.8, 0.12, 700), pan(G.bird_chirps(dur, r, 0.2, "blackbird") * 0.03, -0.5)]), -30, "bed")

    # ---------------- shot 1-2: hook
    add(0.35, "emu_steps_fg", "foreground emus pecking and stepping through the wheat", footfalls(5.2, rr(), 1.2, 3, 1.0), -18, p=-0.2)
    for tm, ph in [(0.9, 0.9), (2.6, 1.1), (4.4, 0.95)]:
        add(tm, "peck", "emu pecks wheat (crunch)", munch(0.35, rr(), 12), -20, p=-0.3)
    add(1.9, "cock", "gunner cocks the Lewis gun (crew mid shot)", cock(rr()), -12, p=0.15)
    add(4.15, "slide_in", "close-up emu slides into frame (whoosh)", G.whoosh(0.45, rr(), 0.25, 300, 1800, 0.8, 0.12, 0.1), -18, p=0.4)
    add(5.17, "blink_pop", "emu blinks on 'birds' (cartoon pop)", modal(0.2, [(1400, 1, 0.03), (2800, 0.3, 0.015)], rr()) * np.linspace(1, 1, ns(0.2)), -16)
    add(T.SHOT[2][0], "stars", "dazed crew: cartoon 'tweety' stars circling", cartoon_stars(1.3, rr()), -18, p=-0.1)
    add(5.62, "hat_emu_steps", "emu struts past in a stolen slouch hat", footfalls(1.3, rr(), 2.2, 1, 0.8, dry=True), -15, p=0.0)
    add(6.05, "smug_grunt", "the emu's smug grunt", emu_grunt(rr(), 1.0, 0.32), -12, p=0.2)
    add(T.FLASH - 0.55, "flash_whoosh", "whoosh into the white flash (title hit)", whoosh_flash(rr()), -10)

    # ---------------- shot 4: emus arrive, eat, fence falls
    s4 = T.SHOT[4][0]
    add(s4, "herd_rumble", "a long line of emus coming over the rise: rolling thunder of feet", footfalls(1.3, rr(), 2.0, 30, 0.8), -12)
    add(13.0, "munching", "emus eating the crop", munch(1.5, rr(), 18), -14, p=0.1)
    add(14.45, "fence_push", "emus press against the wire (strain creak)", G.creak(0.5, rr(), 120, 60, G.WOOD, noise=0.08), -14, p=-0.2)
    for k, (tm, f) in enumerate([(T.FENCE_T, 160), (T.FENCE_T + 0.07, 210), (T.FENCE_T + 0.13, 140)]):
        add(tm, "wire_twang", "fence wire snaps and twangs", wire_twang(rr(), f), -10, p=-0.4 + 0.4 * k)
    add(T.FENCE_T + 0.03, "posts_fall", "fence posts crack and slam down", G.wood_crack(rr()), -6)
    add(T.FENCE_T + 0.1, "fence_dust", "dust cloud", dust_puff(rr(), 1.0), -16)
    add(T.FENCE_T - 0.3, "emu_thunder", "emus barge through onto the road", footfalls(1.6, rr(), 2.4, 7, 1.0), -12)

    # ---------------- shot 5-6: farmers, army arrives
    add(18.0, "fist_shake", "farmer shakes his fist (cloth swish)", G.whoosh(0.5, rr(), 0.15, 600, 2500, 0.8, 0.15, 0.2), -20, p=-0.3)
    add(19.36, "mg_sting", "'Machine guns.': a single cocking clack", cock(rr()), -10)
    a = T.SHOT[6][0]
    eng = engine(5.0, rr(), [(0, 900), (1.0, 1100), (1.3, 700), (1.6, 500), (5, 480)], [(0, 0.8), (1.2, 0.6), (1.4, 0.2), (5, 0.2)])
    eng *= np.interp(tt(5.0), [0, 0.3, 1.4, 4.2, 5.0], [0.3, 1.0, 0.9, 0.5, 0.0])
    add(a, "truck_arrive", "army truck rolls up the dirt road and idles", pan(eng, 0.4) * np.array([[0.8], [1.0]]), -10)
    add(a + 1.05, "truck_brake", "brakes squeal, truck stops", brake(rr()), -14, p=0.2)
    add(21.6, "truck_stop", "truck settles on its springs (creak + clunk)", thump(rr(), 55, 0.5, 0.8), -14)
    add(21.65, "boots_down", "crew jumps down onto the road", G.boot(rr()) + np.pad(G.boot(rr()), (ns(0.14), 0))[: ns(0.22)], -16)
    add(22.9, "guns_set", "two Lewis guns set down on their tripods", np.pad(thump(rr(), 90, 0.4, 1.0), (0, ns(0.4))) + np.pad(thump(rr(), 95, 0.4, 1.0), (ns(0.4), 0)), -14, p=-0.1)
    for k in range(4):
        add(23.95 + k * 0.17, "crates", "ammunition crates stacked: 'ten thousand rounds'", thump(rr(), 70 + 8 * k, 0.4, 1.2), -13, p=0.15)

    # ---------------- shot 7: day one, the flock splits
    add(26.2, "burst_day1", "Lewis gun opens up: 7 rounds", burst(rr(), [0.0, 0.16, 0.32, 0.48, 0.64, 0.8, 0.96]), -2, p=0.05, send=0.18)
    add(26.3, "scatter", "130 emus explode in every direction: thunder of feet", footfalls(2.8, rr(), 2.6, 40, 1.0), -8)
    add(26.45, "squawks", "startled emu grunts", sum(np.pad(emu_grunt(rr(), 1.0 + 0.2 * k, 0.25), (ns(0.2 * k), ns(0.8 - 0.2 * k))) for k in range(4)), -14, p=0.3)
    add(26.5, "feathers", "feathers flutter", flap(rr(), 4, 10), -22, p=-0.3)
    add(27.75, "run_past", "emus run past the lens", footfalls(1.6, rr(), 3, 12, 1.0), -10)

    # ---------------- shot 8-9: dam ambush, jam
    add(29.6, "column", "a thousand emus walk in to drink", footfalls(3.6, rr(), 1.4, 40, 0.6), -16, p=0.3)
    add(31.3, "drinking", "emus drinking at the water", lp(munch(2.0, rr(), 10), 2500), -24, p=0.3)
    add(32.6, "cock_dam", "the gunner readies the gun", cock(rr()), -12)
    add(33.83, "burst_dam", "the gun fires 5 rounds", burst(rr(), [0.0, 0.1, 0.2, 0.3, 0.4]), -2, send=0.18)
    add(34.56, "jam", "...and jams: dud click, spring sproing, stuck bolt clank, dead clicks", gun_jam(rr()), -4)
    add(34.9, "emus_look", "emus at the water lift their heads (grunt)", emu_grunt(rr(), 0.9, 0.3), -18, p=0.5)

    # ---------------- shot 10-13: truck chase
    a = T.SHOT[10][0]
    add(a + 0.15, "clamp", "gun clamped onto the truck bed: wrench ratchet + clanks",
        np.concatenate([G.rattle(0.35, rr(), 25, None, False), modal(0.3, [(620, 1, 0.05), (1500, 0.6, 0.03)], rr())]), -12)
    add(36.35, "engine_start", "engine cranks and catches", engine(0.7, rr(), [(0, 180), (0.45, 260), (0.7, 900)], [(0, 0.3), (0.6, 1.0)]) * np.linspace(0.4, 1, ns(0.7)), -12)
    a, b = T.SHOT[11][0], T.SHOT[14][0]
    dur = b - a
    rpm = [(0, 1500), (2, 1900), (3.5, 2200), (5.7, 2100), (6.0, 1800), (9.2, 1700)]
    eng = engine(dur, rr(), rpm, [(0, 0.9), (5.6, 1.0), (5.8, 0.6), (9.2, 0.6)], 1.0)
    eng *= np.interp(tt(dur), [0, 0.2, 5.6, 5.75, dur], [0.6, 1.0, 1.0, 0.45, 0.4])
    add(a, "truck_chase", "the truck roars along the rutted road, body rattling", st(eng), -8)
    for tk in [40.62, 40.98, 41.3, 41.72, 42.1]:
        add(tk, "bump", "truck slams through a rut (suspension crash)", thump(rr(), 48, 0.5, 1.4), -8, p=0.0)
    add(37.2, "emus_run", "emus running beside the truck", footfalls(5.4, rr(), 3, 14, 0.9), -12, p=-0.3)
    add(40.2, "burst_truck", "gunner sprays wildly: 14 rounds", burst(rr(), [k * 0.15 + rng(k).uniform(-0.02, 0.02) for k in range(14)], 1.0, 0.8), -3, send=0.15)
    for k, tm in enumerate([40.55, 41.15, 41.6]):
        add(tm, "ricochet", "miss: bullet ricochet whine", ricochet(rr()), -14, p=[-0.6, 0.5, -0.2][k])
    add(41.45, "yelp", "the gunner yelps on a bump", G.oof(rr(), "oof"), -12, p=0.1)
    add(42.75, "flap", "emu flaps its tiny useless wings", flap(rr(), 12, 7.5), -16, p=0.1)
    add(45.22, "zip", "...it doesn't need to: the emu zips off (cartoon zip + whoosh)", zip_off(rr()), -8, p=0.3)
    add(45.25, "dust_kick", "dust kicked up", dust_puff(rr(), 0.8), -16, p=0.2)

    # ---------------- shot 14-16: retreat, verdict, refusals
    a = T.SHOT[14][0]
    eng = engine(4.0, rr(), [(0, 1300), (4, 1500)], [(0, 0.7), (4, 0.7)], 0.8)
    eng = lp(eng, 1400) * np.interp(tt(4.0), [0, 0.4, 4.0], [0.7, 1.0, 0.15])
    add(a, "truck_leave", "the truck drives away into the sunset", pan(eng, 0.0), -16)
    add(52.55, "salute", "the major snaps a salute (cloth snap)", G.whoosh(0.3, rr(), 0.08, 800, 3000, 0.7, 0.08, 0.3), -20, p=-0.2)
    add(53.65, "emu_nod", "the emu nods (proud grunt)", emu_grunt(rr(), 0.85, 0.4), -14, p=0.2)
    add(54.75, "puff", "chest puffs up", G.whoosh(0.35, rr(), 0.2, 200, 900, 0.7, 0.1, 0.0), -18, p=0.2)
    for k, t0 in enumerate([58.74, 59.95, 60.55]):
        add(t0 - 0.12, "letter", f"refusal letter {k + 1} pops up (paper)", paper(rr(), 0.25), -18, p=0.1)
        add(t0, "stamp", f"'NO' stamp {k + 1} slams down", stamp(rr()), -6)
    add(61.76, "sigh", "the farmer sighs, defeated", sigh(rr()), -14, p=-0.1)
    add(57.0, "pecks", "emu pecks beside the mailbox", munch(4.5, rr(), 2.5), -22, p=0.4)

    # ---------------- shot 17-18: coat of arms, undefeated
    add(T.SHOT[17][0] + 0.25, "arms_ding", "coat-of-arms reveal shimmer", fanfare_hit(rr()), -16)
    add(65.85, "undefeated_puff", "'Undefeated.': the emu puffs up, starburst", G.whoosh(0.4, rr(), 0.1, 300, 2000, 0.8, 0.15, 0.2) + np.pad(modal(0.3, [(900, 1, 0.08), (1800, 0.5, 0.04)], rr()), (0, ns(0.1))), -10)
    add(66.9, "crane_whoosh", "camera cranes up over the field", G.whoosh(2.0, rr(), 1.1, 200, 1200, 1.0, 0.6, 0.05), -20)
    return C


def render(v_ref):
    C = cues()
    out = np.zeros((2, N))
    wet = np.zeros(N)
    for c in C:
        x = st(c.x) if np.ndim(c.x) == 2 else pan(np.asarray(c.x, float), c.p)
        tgt = v_ref + c.applied
        cur = momentary_max(x) if c.kind == "event" else integrated(x)
        if not np.isfinite(cur):
            continue
        x = x * dbg(tgt - cur)
        place(out, x, c.t)
        if c.send:
            i = ns(c.t)
            a, b = max(0, i), min(N, i + x.shape[1])
            if b > a:
                wet[a:b] += c.send * x.mean(0)[a - i:b - i]
        c.measured = c.applied
    ir = make_ir(1.1, 11, pre=0.03, hf=1.6, early=[(0.09, 0.4, -0.5), (0.21, 0.3, 0.6)])  # open field: far tree-line slap
    out += convolve_st(wet, ir)[:, :N]
    out = hp(out, 28, 2)
    return out, C
