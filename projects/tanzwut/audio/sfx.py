# Every sound effect + ambience of "Die Tanzwut - Strasbourg 1518", synthesized here (numpy/scipy, own generators below
# plus the shared kit in sfx_gen.py / dsp.py) and placed on the picture's frames (timeline.py). Level rule (user standard):
# each EVENT is normalised so its max momentary loudness sits `naive` LU against the voice, then SFX_DB = -6 dB lower;
# ambience BEDS are normalised on integrated loudness and not reduced.
import numpy as np
from dsp import (SR, TAU, ns, tt, rng, dbg, lp, hp, bp, peq, pan, st, place, fades, widen, make_ir, convolve_st,
                 momentary_max, integrated, colored, smooth_noise, modal, resbank, phase)
import sfx_gen as G
import timeline as T
from music import bell

N = ns(T.DUR)
SFX_DB = -6.0
VT = T.VT
S = T.SHOT


# ================================================================ generators
def _mp(y, x, t):
    i = ns(t)
    a, b = max(0, i), min(len(y), i + len(x))
    if b > a:
        y[a:b] += x[a - i:b - i]


def thump(r, f=60, dur=0.5, wood=0.6):
    t = tt(dur)
    y = np.sin(phase(f * (1 + 0.6 * np.exp(-t / 0.02)))) * np.exp(-t / 0.12) * 1.5
    y += resbank(lp(r.standard_normal(len(t)), 1200) * np.exp(-t / 0.02), [(f * 3.2, 8, 1.0), (f * 7.1, 10, 0.6), (f * 12.5, 12, 0.35)]) * wood
    return fades(y, 0.0005, 0.06)


def cobble_step(r, hard=1.0, soft=0.0):
    """leather turnshoe on sandstone cobbles: low body thump + gritty stone tick + a little scuff"""
    d = 0.16
    t = tt(d)
    nz = r.standard_normal(len(t))
    body = np.sin(phase(r.uniform(70, 110) * (1 + 0.4 * np.exp(-t / 0.006)))) * np.exp(-t / 0.025)
    tick = bp(nz, 1800, 7000, 1) * np.exp(-t / 0.0025) * 0.55 * hard
    grit = bp(nz, 900, 5000, 1) * np.exp(-t / 0.02) * 0.18 * (1 + soft)
    stone = modal(d, [(r.uniform(900, 1400), 0.12, 0.006), (r.uniform(2100, 2900), 0.08, 0.004)], r) * hard
    return fades(body * (0.8 + 0.3 * soft) + tick + grit + stone, 0.0003, 0.03)


def swish(r, dur=0.3, f_lo=500, f_hi=3500):
    """skirt / gown cloth swish"""
    t = tt(dur)
    return bp(r.standard_normal(len(t)), f_lo, f_hi, 1) * np.sin(np.pi * t / dur) ** 2 * (0.7 + 0.3 * smooth_noise(len(t), r, 30))


def dance_taps(dur, r, rate=2.3, energy=1.0, wet=0.0, skirt=0.5, jitter=0.02, slow_to=None):
    """one dancer hopping: landing (ball then heel, 30 ms apart), every second hop a skirt swish"""
    y = np.zeros(ns(dur + 0.4))
    tm = 0.0
    k = 0
    while tm < dur:
        u = tm / dur
        rr = rate if slow_to is None else rate + (slow_to - rate) * u
        e = energy * r.uniform(0.75, 1.0)
        _mp(y, cobble_step(r, 0.6 * e, wet) * e * 0.7, tm)
        _mp(y, cobble_step(r, 0.9 * e, wet) * e, tm + r.uniform(0.022, 0.04))
        if k % 2 == 0 and skirt:
            _mp(y, swish(r, 0.28) * 0.25 * skirt * e, tm - 0.12)
        k += 1
        tm += 1 / rr + r.normal(0, jitter)
    return y[: ns(dur + 0.4)]


def walk(dur, r, rate=1.9, hard=0.8):
    y = np.zeros(ns(dur + 0.2))
    tm = 0.0
    while tm < dur:
        _mp(y, cobble_step(r, hard, 0.3) * r.uniform(0.8, 1.0), tm)
        tm += 1 / rate + r.normal(0, 0.015)
    return y


def crowd_feet(dur, r, people=40, rate=2.2, env=None, beat=None, beat_share=0.0, loud=24):
    """a dancing crowd on cobbles: `loud` near feet individually + a dense far texture; optional beat locking
    (beat = (t0, period)): that share of the people stamps on the beat (with human spread)"""
    n = ns(dur)
    out = np.zeros((2, n))
    tex = np.zeros(n)
    near = min(people, loud)
    for p in range(near):
        y = np.zeros(n + ns(0.3))
        pan_ = r.uniform(-0.9, 0.9)
        g = r.uniform(0.35, 1.0)
        tm = r.uniform(0, 0.5)
        locked = r.uniform() < beat_share and beat is not None
        while tm < dur:
            if locked:
                b0, per = beat
                k = np.round((tm - b0) / per)
                tm_ = b0 + k * per + abs(r.normal(0, 0.018))
            else:
                tm_ = tm
            if 0 <= tm_ < dur:
                e = 1.0 if env is None else env[min(n - 1, ns(tm_))]
                if e > 0.03:
                    _mp(y, cobble_step(r, r.uniform(0.5, 1.0), 0.2) * e * g, tm_)
            tm += (beat[1] if locked else 1 / (rate * r.uniform(0.8, 1.2))) + (0 if locked else r.normal(0, 0.03))
        out += pan(y[:n], pan_)
    # far texture: hundreds of feet = gritty rumble with ~rate-Hz flutter
    far = max(0, people - near)
    if far:
        k = np.arange(n) / SR
        flut = 0.6 + 0.4 * np.abs(np.sin(np.pi * rate * k + smooth_noise(n, r, 1.0)))
        tex = (bp(colored(n, r, 0.6), 250, 4000, 1) * 0.6 + lp(colored(n, r, 1.0), 300) * 0.9) * flut * min(1.0, far / 150) * 0.35
        if env is not None:
            tex *= env[:n]
        out += widen(tex, r, 13, 0.9)
    return out


def murmur(dur, r, people=6, level=1.0, excited=1.0, env=None):
    """crowd talk: several distant voices (formant babble), mixed men / women"""
    n = ns(dur)
    out = np.zeros((2, n))
    for k in range(people):
        fem = k % 2 == 1
        base = (r.uniform(185, 240) if fem else r.uniform(100, 140)) * (1 + 0.15 * (excited - 1))
        y = G.babble(dur, r, base, 1.15 if fem else 1.0, rate=r.uniform(3.6, 5.0) * excited, active=r.uniform(0.5, 0.8))
        out += pan(lp(y, 3200), r.uniform(-0.8, 0.8)) * r.uniform(0.5, 1.0)
    if env is not None:
        out *= env[None, :n]
    return out * level


def whisper(dur, r):
    """two neighbours whispering: unvoiced formant noise"""
    n = ns(dur)
    t = np.arange(n) / SR
    y = np.zeros(n)
    tm = 0.1
    while tm < dur - 0.2:
        L = r.uniform(0.08, 0.2)
        seg = resbank(bp(r.standard_normal(ns(L)), 500, 7000, 1), [(r.uniform(500, 900), 4, 1.0), (r.uniform(1200, 2200), 5, 0.7), (2800, 6, 0.4)])
        seg += hp(r.standard_normal(ns(L)), 4000) * 0.4 * (r.uniform() < 0.4)
        _mp(y, seg * np.sin(np.pi * tt(L) / L) ** 0.7, tm)
        tm += L + (r.uniform(0.02, 0.07) if r.uniform() < 0.8 else r.uniform(0.25, 0.5))
    return y


def swifts(dur, r, density=0.7):
    """common swifts screaming over the roofs: fast high trills (summer in a medieval town)"""
    n = ns(dur)
    y = np.zeros(n)
    tm = r.uniform(0.1, 1.0)
    while tm < dur - 0.8:
        L = r.uniform(0.35, 0.8)
        t = tt(L)
        f = r.uniform(5200, 7200) * (1 + 0.06 * np.sin(TAU * r.uniform(28, 40) * t)) * (1 - 0.1 * t / L)
        e = np.sin(np.pi * t / L) ** 1.2 * (0.5 + 0.5 * (np.sin(TAU * r.uniform(30, 45) * t) > 0))
        c = (np.sin(phase(f)) + 0.3 * hp(r.standard_normal(len(t)), 5000)) * e
        _mp(y, c * r.uniform(0.3, 1.0), tm)
        tm += r.exponential(1 / density) + 0.15
    return y


def quill(dur, r):
    """goose quill on paper: scratchy strokes with tiny stick-slip"""
    n = ns(dur)
    y = np.zeros(n)
    tm = 0.05
    while tm < dur - 0.1:
        L = r.uniform(0.06, 0.22)
        t = tt(L)
        x = G.stick_slip(L, r.uniform(250, 600), r, 0.4)
        x = np.pad(x, (0, max(0, len(t) - len(x))))[: len(t)]
        s = bp(x, 2000, 9000, 1) * 2 + bp(r.standard_normal(len(t)), 3000, 10000, 1) * 0.3
        _mp(y, s * np.sin(np.pi * t / L) ** 0.5, tm)
        tm += L + r.uniform(0.03, 0.15)
    return y


def page_turn(r):
    t = tt(0.5)
    return bp(r.standard_normal(len(t)), 1200, 8000, 1) * np.sin(np.pi * t / 0.5) ** 2 * (0.5 + 0.5 * smooth_noise(len(t), r, 20))


def glass_clink(r, f=2600):
    """glass urine flask (matula) lifted and tapped: two glassy pings"""
    y = np.zeros(ns(0.9))
    for k, (tm, ff) in enumerate([(0.0, f), (0.22, f * 1.04)]):
        g = modal(0.7, [(ff, 1.0, 0.25), (ff * 2.32, 0.5, 0.12), (ff * 3.9, 0.25, 0.06), (ff * 5.6, 0.1, 0.03)], r)
        g += hp(r.standard_normal(ns(0.7)), 3000) * np.exp(-tt(0.7) / 0.001) * 0.3
        _mp(y, g * (1.0 if k == 0 else 0.6), tm)
    return y


def slosh(r, dur=0.6):
    t = tt(dur)
    return G.bubbles(dur, r, 14, 400, 1800, (0.006, 0.02)) * np.sin(np.pi * t / dur) * 0.6


def book_thump(r):
    t = tt(0.35)
    y = thump(r, 120, 0.35, 0.4) * 0.7 + bp(r.standard_normal(len(t)), 600, 4000, 1) * np.exp(-t / 0.01) * 0.6
    return y


def door_open(r, dur=1.0):
    """heavy oak double door of the guild hall: lock clunk, long low hinge groan, door hits the stop"""
    y = np.zeros(ns(dur + 0.8))
    lock = modal(0.3, [(520, 1, 0.04), (1320, 0.6, 0.02), (2650, 0.35, 0.01)], r) + thump(r, 90, 0.3, 0.8)[: ns(0.3)] * 0.5
    _mp(y, lock, 0.0)
    cr = G.creak(dur, r, 55, 32, G.TIMBER, [(0, 0), (0.1, 0.9), (0.6, 1.0), (1.0, 0.0)], 0.18, 0.04, 1.0)
    cr2 = G.creak(dur * 0.8, r, 80, 60, G.WOOD, None, 0.15, 0.03, 0.8)
    _mp(y, cr, 0.15)
    _mp(y, cr2 * 0.6, 0.3)
    _mp(y, thump(r, 70, 0.6, 1.0) * 0.8, dur + 0.15)
    return y


def plank_drop(r, n=5, span=1.2):
    y = np.zeros(ns(span + 0.6))
    for k in range(n):
        tm = k * span / n + r.uniform(-0.05, 0.05)
        p = modal(0.5, [(r.uniform(160, 240), 1.0, 0.06), (r.uniform(400, 560), 0.7, 0.04), (r.uniform(900, 1300), 0.4, 0.02)], r)
        p += bp(r.standard_normal(ns(0.5)), 300, 3000, 1) * np.exp(-tt(0.5) / 0.008) * 0.6
        _mp(y, p * r.uniform(0.5, 1.0), max(0, tm))
    return y


def saw(dur, r, rate=4.5):
    """hand saw through a plank: back-and-forth rasp"""
    n = ns(dur)
    t = np.arange(n) / SR
    stroke = np.abs(np.sin(np.pi * rate * t))
    x = G.stick_slip(dur, 900 + 500 * np.abs(np.sin(np.pi * rate * np.linspace(0, dur, 64))), r, 0.3)
    x = np.pad(x, (0, max(0, n - len(x))))[:n]
    y = resbank(x, [(1800, 8, 1.0), (3400, 9, 0.6), (5200, 10, 0.3)]) + bp(r.standard_normal(n), 2500, 9000, 1) * 0.3
    return y * stroke ** 1.5


def coin_jingle(r, dur=0.6):
    """purse of silver pfennigs shaken then tipped into a hand"""
    env = np.interp(tt(dur), [0, 0.1, 0.35, dur], [0.2, 1.0, 0.7, 0.0])
    y = G.rattle(dur, r, 70, env, False) * 0.6
    for k in range(5):
        _mp(y, G.clink(r, r.uniform(3200, 5200), 0.15) * 0.8, 0.35 + k * 0.05 + r.uniform(0, 0.02))
    return y


def seal_slam(r):
    """the council's seal pressed into hot wax on the proclamation: hard wooden thud + wax squish + paper"""
    t = tt(0.9)
    y = thump(r, 70, 0.9, 1.2) * 1.2
    y += bp(r.standard_normal(len(t)), 200, 1500, 1) * np.exp(-((t - 0.06) / 0.05) ** 2) * 0.5
    y += bp(r.standard_normal(len(t)), 2000, 8000, 1) * np.exp(-t / 0.01) * 0.6
    return fades(y, 0.0003, 0.1)


def scroll_unroll(r, dur=0.7):
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 900, 7000, 1) * (0.5 + 0.5 * smooth_noise(len(t), r, 35)) * np.sin(np.pi * t / dur) ** 0.8
    _mp(y, thump(r, 300, 0.2, 0.3)[: ns(0.2)] * 0.3, dur - 0.15)
    return y


def handbell(r, n=6, rate=6.0):
    """the herald's handbell"""
    y = np.zeros(ns(n / rate + 1.2))
    for k in range(n):
        f = 1560 * r.uniform(0.998, 1.002)
        b = modal(1.0, [(f, 1.0, 0.5), (f * 2.4, 0.5, 0.25), (f * 3.9, 0.3, 0.12), (f * 0.5, 0.15, 0.4)], r)
        b += hp(r.standard_normal(ns(1.0)), 3000) * np.exp(-tt(1.0) / 0.001) * 0.4
        _mp(y, b * (0.8 + 0.2 * (k % 2)), k / rate)
    return y


def body_fall(r):
    """a dancer collapses on the cobbles: knees, then body, cloth + breath out"""
    y = np.zeros(ns(1.0))
    _mp(y, thump(r, 75, 0.5, 0.6) * 0.6, 0.0)
    _mp(y, thump(r, 55, 0.7, 0.8) * 1.0, 0.16)
    _mp(y, swish(r, 0.35, 300, 2500) * 0.4, 0.05)
    _mp(y, cobble_step(r, 0.7, 0.5) * 0.5, 0.2)
    return y


def dust_puff(r, dur=0.8):
    t = tt(dur)
    return lp(colored(len(t), r, 1.0), 1200) * np.exp(-t / 0.2) * np.minimum(1, t / 0.02)


def hooves(dur, r, rate=1.6, ground="dirt"):
    """a draught horse walking: 4-beat gait (LH, LF, RH, RF), dull dirt thuds + a stone click now and then"""
    y = np.zeros(ns(dur + 0.3))
    tm = 0.0
    while tm < dur:
        for k, off in enumerate([0.0, 0.27, 0.5, 0.77]):
            tt_ = tm + off / rate + r.normal(0, 0.008)
            if tt_ >= dur:
                break
            d = 0.12
            t = tt(d)
            h = np.sin(phase(r.uniform(120, 180) * (1 + 0.5 * np.exp(-t / 0.004)))) * np.exp(-t / 0.018)
            h += bp(r.standard_normal(len(t)), 400, 3000, 1) * np.exp(-t / 0.01) * 0.5
            if r.uniform() < 0.25:
                h += modal(d, [(r.uniform(1600, 2400), 0.5, 0.012)], r)
            _mp(y, h * r.uniform(0.6, 1.0), tt_)
        tm += 1 / rate
    return y


def wagon(dur, r, speed=1.0):
    """ox-cart style wooden wagon: wheel rumble on the stony road, axle squeal-creaks, load rattle"""
    n = ns(dur)
    t = np.arange(n) / SR
    rumble = lp(colored(n, r, 1.2), 400) * (0.7 + 0.3 * smooth_noise(n, r, 6)) * speed
    stones = np.zeros(n)
    for tm in np.sort(r.uniform(0, dur, int(dur * 9 * speed))):
        _mp(stones, thump(r, r.uniform(90, 160), 0.15, 0.8)[: ns(0.15)] * r.uniform(0.1, 0.4), tm)
    creaks = np.zeros(n)
    tm = 0.2
    while tm < dur - 0.6:
        c = G.creak(r.uniform(0.25, 0.5), r, r.uniform(140, 220), r.uniform(100, 180), G.WOOD, None, 0.14, 0.04)
        _mp(creaks, c * r.uniform(0.3, 0.7), tm)
        tm += r.uniform(0.5, 1.2) / speed
    rat = G.rattle(dur, r, 12, None, True)[:n] * 0.15
    return rumble + stones + creaks * 0.5 + np.pad(rat, (0, n - len(rat)))


def horse_snort(r):
    t = tt(0.6)
    y = bp(r.standard_normal(len(t)), 150, 1800, 1) * (0.6 + 0.4 * (np.sin(TAU * 32 * t) > 0)) * np.exp(-((t - 0.2) / 0.15) ** 2)
    return fades(resbank(y, [(300, 3, 1.0), (750, 4, 0.6)]) * 0.6 + y * 0.4, 0.01, 0.05)


def leaves(dur, r, level=1.0):
    """dry autumn leaves: gusty rustle + small crackles"""
    n = ns(dur)
    g = 0.5 + 0.5 * smooth_noise(n, r, 0.6)
    y = bp(colored(n, r, 0.3), 1500, 9000, 1) * g ** 2 * 0.4
    for tm in np.sort(r.uniform(0, dur, int(dur * 25))):
        _mp(y, hp(r.standard_normal(ns(0.01)), 2500) * np.exp(-tt(0.01) / 0.002) * r.uniform(0.1, 0.5) * g[min(n - 1, ns(tm))], tm)
    return y * level


def flies(dur, r, n=2):
    """house flies buzzing in the July heat"""
    m = ns(dur)
    t = np.arange(m) / SR
    y = np.zeros(m)
    for k in range(n):
        f = r.uniform(170, 230) * (1 + 0.08 * smooth_noise(m, r, 2.0))
        ph = phase(f)
        b = np.sign(np.sin(ph)) * 0.3 + np.sin(ph) + 0.4 * np.sin(2 * ph)
        a = np.clip(0.5 + 0.7 * smooth_noise(m, r, 0.7), 0, 1) ** 2
        y += lp(b, 2500) * a
    return y


def bread_break(r):
    """a rye loaf torn open: crust crackle + soft tear"""
    t = tt(0.8)
    y = np.zeros(len(t))
    for tm in np.sort(r.uniform(0, 0.35, 40)):
        _mp(y, bp(r.standard_normal(ns(0.012)), 1500, 8000, 1) * np.exp(-tt(0.012) / 0.003) * r.uniform(0.3, 1.0), tm)
    y += lp(r.standard_normal(len(t)), 1500) * np.exp(-((t - 0.35) / 0.15) ** 2) * 0.25
    return y


def sigh(r, dur=1.0, f=1.0):
    t = tt(dur)
    src = bp(r.standard_normal(len(t)), 300, 3000, 1)
    y = resbank(src, [(650 * f, 5, 1.0), (1100 * f, 6, 0.6), (2600, 8, 0.25)])
    return fades(y * np.exp(-((t - 0.25) / 0.35) ** 2), 0.05, 0.2)


def pant(dur, r, rate=1.6, f=1.0):
    """exhausted breathing (dancer who cannot stop)"""
    y = np.zeros(ns(dur + 0.5))
    tm = 0.0
    k = 0
    while tm < dur:
        L = 0.28 if k % 2 == 0 else 0.22
        _mp(y, sigh(r, L * 1.6, f * (1.1 if k % 2 == 0 else 0.95)) * (1.0 if k % 2 == 0 else 0.6), tm)
        tm += 1 / (rate * 2)
        k += 1
    return y


def crowd_gasp(r, people=8):
    y = np.zeros(ns(0.9))
    for k in range(people):
        fem = k % 2
        x = G.oof(r, "oh", r.uniform(190, 250) if fem else r.uniform(100, 150), 1.15 if fem else 1.0)
        _mp(y, x * r.uniform(0.4, 1.0), r.uniform(0, 0.12))
    return y


def seq(items, dur):
    """place several mono sounds [(t, x)] into one buffer of length dur"""
    y = np.zeros(ns(dur))
    for tm, x in items:
        _mp(y, x, tm)
    return y


def whoosh(r, dur=0.6, peak=0.3, lo=300, hi=3000):
    return G.whoosh(dur, r, peak, lo, hi, 0.8, 0.15, 0.2)


# ================================================================ cue list
class Cue:
    def __init__(self, t, name, desc, x, naive, kind="event", p=0.0, send=0.08):
        self.t, self.name, self.desc, self.x, self.naive, self.kind, self.p, self.send = t, name, desc, x, naive, kind, p, send
        self.applied = naive + (SFX_DB if kind == "event" else 0.0)
        self.measured = None


def cues():
    C = []
    R = rng(1518)
    rr = lambda: rng(int(R.integers(1 << 30)))

    def add(t, name, desc, x, naive, kind="event", p=0.0, send=0.08):
        C.append(Cue(t, name, desc, x, naive, kind, p, send))

    def bed(dur, fi, fo, layers):
        n = ns(dur)
        out = np.zeros((2, n))
        for x in layers:
            x = st(x) if np.ndim(x) == 1 else x
            m = min(n, x.shape[1])
            out[:, :m] += x[:, :m]
        return fades(out, fi, fo)

    def env_pts(dur, pts):
        return np.interp(np.arange(ns(dur)) / SR, [p[0] for p in pts], [p[1] for p in pts])

    # ================= ambience beds
    a, b = S[1]
    r = rr()
    add(0.0, "amb_aerial", "high above the town: wind, swifts screaming over the roofs, the town's distant murmur (shot 1)",
        bed(b + 0.3, 0.6, 0.3, [G.breeze(b + 0.3, r, 1.0, 0.25, 1300), pan(swifts(b + 0.3, r, 1.2) * 0.12, 0.3),
                                murmur(b + 0.3, r, 6, 0.08)]), -27, "bed")
    a, b = S[2][0], S[8][0]
    d = b - a
    r = rr()
    add(a, "amb_lane", "the narrow lane: still summer air, swifts, sparrows, distant hammer and cart from other streets (shots 2-7)",
        bed(d, 0.2, 0.3, [G.breeze(d, r, 0.5, 0.12, 700), pan(swifts(d, r, 0.5) * 0.06, -0.3), pan(G.bird_chirps(d, r, 0.4, "sparrow") * 0.05, 0.5),
                          murmur(d, r, 3, 0.03)]), -31, "bed")
    a = S[5][0]
    r = rr()
    add(a, "amb_night", "...become days: a cricket night falls for an instant (time lapse, shot 5)", bed(0.9, 0.1, 0.25, [G.crickets(0.9, r, 4) * 0.08]), -30, "bed")
    a, b = S[8][0], S[12][0]
    d = b - a
    r = rr()
    add(a, "amb_town", "town summer air: swifts, flag halyard, open square (shots 8-11)",
        bed(d, 0.2, 0.3, [G.breeze(d, r, 0.6, 0.15, 900), pan(swifts(d, r, 0.6) * 0.06, 0.4), pan(G.flag_flutter(d, r) * 0.03, -0.5)]), -31, "bed")

    # crowd dancing bed: grows from 30 (shot 8) to hundreds, carries on until the ban, comes back in the finale
    a, b = S[8][0], VT["banned"] + 0.05
    d = b - a
    r = rr()
    env = env_pts(d, [(0, 0.25), (S[10][0] - a, 0.6), (S[10][0] - a + 0.5, 1.0), (S[12][0] - a, 0.85), (S[14][0] - a, 0.55),
                      (S[16][0] - a, 0.6), (39.0 - a, 0.85), (S[23][0] - a, 1.0), (VT["music"] + 1.0 - a, 0.55), (d - 0.1, 0.35), (d, 0.0)])
    beat = (39.0 - a, 0.45)
    add(a, "crowd_feet", "the dancing crowd on the cobbles: 30 feet in the lane, then hundreds on the square; once the band plays "
        "a part of them stamps on the beat (shots 8-26, cut on 'banned')", crowd_feet(d, r, 300, 2.3, env, beat, 0.35, 28), -21, "bed", send=0.12)
    r = rr()
    menv = env_pts(d, [(0, 0.3), (S[10][0] - a, 0.8), (S[12][0] - a, 0.6), (S[14][0] - a, 0.35), (39.0 - a, 0.6), (VT["banned"] - a - 0.05, 0.6), (d, 0.0)])
    add(a, "crowd_voices", "onlookers talk, dancers moan and call out", murmur(d, r, 10, 1.0, 1.15, menv), -30, "bed", send=0.15)

    a, b = S[11][0] + 1.4, S[12][0]
    r = rr()
    add(a, "flies", "flies buzzing in the July heat ('in the heat')", flies(b - a, r), -24, p=0.2)

    a, b = VT["banned"], S[27][0]
    r = rr()
    add(a, "amb_after_ban", "silence on the square after the ban: only wind and a flag", bed(b - a + 0.3, 0.05, 0.3, [G.breeze(b - a + 0.3, r, 0.6, 0.2, 800), pan(G.flag_flutter(b - a + 0.3, r) * 0.08, 0.4)]), -30, "bed")

    a, b = S[27][0], S[30][0]
    d = b - a
    r = rr()
    add(a, "amb_mountains", "the Vosges: mountain wind in firs, larks and blackbirds (shots 27-29)",
        bed(d, 0.6, 0.4, [G.breeze(d, r, 1.2, 0.2, 1100), pan(G.bird_chirps(d, r, 0.3, "blackbird") * 0.05, -0.4), pan(G.bird_chirps(d, r, 0.5, "sparrow") * 0.04, 0.5)]), -27, "bed")
    a, b = S[30][0], S[31][0]
    d = b - a
    r = rr()
    add(a, "amb_sept", "September by the chapel: golden wind, falling leaves, crickets", bed(d, 0.6, 0.6, [G.breeze(d, r, 0.9, 0.18, 800), leaves(d, r, 0.25),
                                                                                                         G.crickets(d, r, 3) * 0.02]), -28, "bed")
    a, b = S[31][0], S[35][0]
    d = b - a
    r = rr()
    add(a, "amb_dusk", "the town at dusk: evening swifts, a distant dog, quiet (shots 31-34)",
        bed(d, 0.5, 0.3, [G.breeze(d, r, 0.6, 0.15, 800), pan(swifts(d, r, 0.9) * 0.07, 0.3), murmur(d, r, 4, 0.05)]), -30, "bed")
    a = S[35][0]
    d = T.DUR - a
    r = rr()
    add(a, "amb_final", "golden lane, then the whole town dancing again on 'Strasbourg'", bed(d, 0.4, 0.4, [G.breeze(d, r, 0.8, 0.2, 900), pan(swifts(d, r, 1.0) * 0.07, -0.3)]), -29, "bed")

    # ================= shot 1: aerial
    r = rr()
    big = bell(F_BIG, 0.9, r, 6.0, 1.6)
    add(0.15, "cathedral_bell", "the cathedral's great bell tolls over the town (distant)", big, -14, p=-0.15, send=0.3)
    add(2.35, "cathedral_bell2", "second toll", bell(F_BIG, 0.8, rr(), 5.0, 1.8), -17, p=-0.15, send=0.3)
    add(1.7, "crane_whoosh", "the camera sinks over the roofs", whoosh(rr(), 2.0, 1.3, 200, 1500), -22)

    # ================= shot 2: Troffea steps out and starts to dance
    add(3.92, "door_creak", "Frau Troffea opens her door (small wooden door creak + latch)",
        np.concatenate([modal(0.12, [(1900, 0.6, 0.01), (3400, 0.3, 0.006)], rr()), G.creak(0.6, rr(), 150, 110, G.WOOD)]), -16, p=-0.25)
    add(4.05, "troffea_walk", "her steps across the cobbles", walk(1.45, rr(), 1.9, 0.7), -15, p=-0.1)
    add(6.3, "first_taps", "the first hesitant hops, then dancing", dance_taps(1.53, rr(), 2.2, 0.9, 0.0, 0.7), -12)

    # ================= shots 3-7: alone, no music, she does not stop
    a = S[3][0]
    add(a, "troffea_dance3", "her dance steps (the only rhythm: 'No music')", dance_taps(S[4][0] - a, rr(), 2.6, 1.0, 0.0, 0.8), -10)
    add(a + 0.3, "neighbours_whisper", "the baker and a neighbour whisper", pan(whisper(2.8, rr()), 0.4), -20)
    add(VT["noReason"] + 0.1, "gasp", "the neighbour gasps", G.oof(rr(), "oh", 210, 1.15), -20, p=0.4)
    a = S[4][0]
    add(a, "troffea_dance4", "dancing, hours", dance_taps(S[6][0] - a, rr(), 2.6, 0.9, 0.0, 0.6), -12)
    add(S[5][0] - 0.15, "time_whoosh", "time-lapse whoosh into night", whoosh(rr(), 0.5, 0.3, 200, 2500), -20)
    a = S[6][0]
    add(a, "troffea_feet_blood", "close on her feet: heavier, wet steps", dance_taps(S[7][0] - a, rr(), 2.4, 1.0, 1.0, 0.3), -9)
    add(a + 0.2, "pain_breath", "she breathes through the pain", pant(1.1, rr(), 1.4, 1.3), -18)
    a = S[7][0]
    add(a, "troffea_dance7", "she keeps dancing, wiping her brow", dance_taps(S[8][0] - a, rr(), 2.2, 0.9, 0.4, 0.6), -12)
    add(a + 0.2, "pant7", "exhausted panting", pant(1.0, rr(), 1.6, 1.3), -19)
    add(S[8][0] + 0.2, "troffea_dance8", "Troffea at the head of the lane", dance_taps(3.0, rr(), 2.3, 0.8, 0.2, 0.6), -16, p=0.1)

    # ================= shot 9: the chronicler
    a = S[9][0]
    add(a + 0.15, "quill", "the chronicler's quill scratches across the page", quill(1.6, rr()), -14, p=-0.3)
    add(a + 1.4, "page", "he turns the page", page_turn(rr()), -20, p=-0.3)

    # ================= shot 10-11: hundreds, heat, begging
    add(S[10][0] - 0.3, "swell_whoosh", "camera rises over hundreds of dancers", whoosh(rr(), 1.0, 0.6, 200, 2000), -22)
    a = S[11][0]
    add(VT["begging"] + 0.1, "beg_voices", "a dancer begs: breathy 'oh... oh...'", seq([(0.45 * k, G.oof(rr(), "oh", 205, 1.15)) for k in range(3)], 1.6), -16, p=0.15)
    add(VT["heat"] + 0.1, "heat_pant", "heavy breathing in the heat", pant(1.2, rr(), 1.7, 1.1), -18, p=-0.1)

    # ================= shot 12-15: physicians
    a = S[12][0]
    for k in range(3):
        add(a + 0.05 + k * 0.08, f"phys_walk{k}", "the physicians' measured steps", walk(2.2, rr(), 1.5, 0.9), -17, p=-0.3 + 0.3 * k)
        add(a + 0.2 + k * 0.1, f"gown{k}", "heavy black gowns swish", swish(rr(), 2.0, 300, 2000) * 0.5, -24, p=-0.3 + 0.3 * k)
    a = S[13][0]
    add(a + 0.25, "flask", "the physician raises the urine flask (glass clink, liquid)", glass_clink(rr()), -14, p=0.1)
    add(a + 0.35, "slosh", "liquid swirls in the flask", slosh(rr(), 0.8), -20, p=0.1)
    add(VT["hotBlood"] - 0.35, "hmm", "a knowing 'hmm'", G.oof(rr(), "oof", 105, 0.95), -20, p=0.1)
    add(VT["more"] - 0.15, "finger", "finger raised (cloth flick)", whoosh(rr(), 0.3, 0.1, 800, 3000), -20)
    add(VT["dancing"] - 0.1, "laugh_whoosh", "...'Dancing.' (sleeve flourish)", whoosh(rr(), 0.4, 0.15, 500, 3000), -18)

    # ================= shot 16: guild hall doors
    add(35.1, "doors", "the councillor unlocks the guild hall: lock, groaning oak doors swing open, hit the stops", door_open(rr(), 1.0), -8, p=0.3, send=0.15)
    add(35.75, "keys", "keys jingle on the ring", G.rattle(0.35, rr(), 40, None, False), -20, p=0.3)

    # ================= shot 17: the stage is built
    a = S[17][0]
    add(a + 0.2, "planks", "planks dropped onto the trestles", plank_drop(rr(), 5, 1.2), -12, p=-0.2)
    add(a + 0.1, "saw", "a hand saw in the background", saw(1.2, rr()), -24, p=0.5)
    for k, (tm, p) in enumerate([(37.4, -0.35), (37.8, 0.35), (38.1, 0.0)]):
        add(tm, f"hammer{k}", "carpenter's hammer drives a nail into the stage", G.hammer_hit(rr(), 1.0), -6, p=p)
    for tm in [36.95, 37.15, 37.6, 38.0]:
        add(tm, "hammer_bg", "second carpenter's lighter blows", G.hammer_hit(rr(), 0.5), -15, p=0.4)

    # ================= shot 18: musicians hired
    add(VT["hired"] + 0.2, "coins", "the councillor pays the musicians from his purse (silver pfennigs)", coin_jingle(rr(), 0.6), -10, p=0.1)
    add(VT["hired"] + 0.5, "bag_fill", "the piper fills his bag (air hiss)", lp(hp(np.random.default_rng(3).standard_normal(ns(0.5)), 300), 3000) * np.sin(np.pi * tt(0.5) / 0.5), -24, p=0.2)

    # ================= shot 19-23: band plays; pros dance; more join
    add(VT["pro"] - 0.1, "pro_steps", "the professional dancers' crisp steps on the stage planks", seq([(k * 0.225, G.stroll_step(rr(), 0.2) * 0.8) for k in range(8)], 2.0), -14, p=0.0)
    add(VT["pro"] + 0.4, "hey", "a professional dancer shouts 'hei!'", G.hurrah(rr(), 180, 1.1), -18, p=0.2)
    add(VT["joined"] + 0.2, "joiners", "more people come running from the lane", crowd_feet(1.4, rr(), 20, 3.0, None, None, 0, 14), -14)

    # ================= shot 24: one collapses
    tc = VT["collapsed"] + 0.45
    add(tc - 0.05, "collapse", "a dancer collapses onto the cobbles", body_fall(rr()), -6, p=-0.15)
    add(tc + 0.05, "collapse_dust", "dust puff", dust_puff(rr(), 0.9), -18, p=-0.15)
    add(tc + 0.15, "gasp_crowd", "the onlookers gasp", crowd_gasp(rr(), 8), -14, p=0.1, send=0.15)

    # ================= shot 25-26: herald, ban
    a = S[25][0]
    add(a + 0.1, "handbell", "the herald rings his handbell", handbell(rr(), 6, 6.5), -12, p=0.35, send=0.2)
    add(a + 1.0, "scroll", "he unrolls the proclamation", scroll_unroll(rr()), -16, p=0.35)
    add(VT["banned"] - 0.04, "seal", "'BANNED.': the seal slams into the wax, music and dancing stop dead", seal_slam(rr()), -2, p=0.0, send=0.25)
    add(VT["banned"] + 0.15, "crowd_stops", "the crowd stops: shuffles and a murmur", crowd_gasp(rr(), 6) * 0.6, -20, send=0.2)

    # ================= shot 27-28: the wagon into the mountains
    a, b = S[27][0], 57.3
    d = b - a
    wenv = np.interp(tt(d), [0, 0.4, 56.0 - a, 57.0 - a, d], [0.6, 1.0, 1.0, 0.25, 0.0])
    add(a, "wagon", "the wagon rumbles up the stony mountain road: wheels, axle creaks, load rattle", wagon(d, rr(), 1.0) * wenv, -15, p=0.1)
    add(a, "horse", "the draught horse's hooves on the dirt road", hooves(d, rr(), 1.7)[: len(wenv)] * wenv, -15, p=-0.1)
    add(57.15, "snort", "the horse snorts as the wagon stops at the chapel", horse_snort(rr()), -18, p=-0.2)
    add(VT["shrine"] + 0.1, "chapel_bell", "the little bell of St. Vitus' chapel", bell(F_SMALL, 0.7, rr(), 3.5, 1.0), -10, p=0.25, send=0.25)
    add(VT["shrine"] + 1.15, "chapel_bell2", "second ring", bell(F_SMALL, 0.6, rr(), 3.0, 1.0), -13, p=0.25, send=0.25)

    # ================= shot 29: red shoes
    add(VT["shoes"] + 0.1, "shoes_cloth", "the priest holds out the little red shoes (cloth rustle)", swish(rr(), 0.5, 600, 4000), -22, p=0.1)
    add(58.6, "trof_relief", "Troffea's slow, relieved steps (soft grass)", lp(dance_taps(0.9, rr(), 1.4, 0.5, 1.0, 0.8), 2500), -18)
    add(58.5, "relief_sigh", "a relieved breath", sigh(rr(), 1.0, 1.25), -18)

    # ================= shot 30: September
    add(60.2, "slow_dance", "the last dancers slowing in the grass", lp(dance_taps(1.6, rr(), 2.0, 0.6, 1.0, 0.4, 0.03, 0.8), 2200), -20)
    add(61.85, "sit_down", "Troffea sits down in the grass", swish(rr(), 0.5, 300, 2500), -20)
    add(62.15, "final_sigh", "she exhales", sigh(rr(), 1.2, 1.25), -17)

    # ================= shot 31-34: mysteries
    add(S[31][0] + 0.4, "dusk_bell", "evening bell from the cathedral (far)", bell(F_BIG, 0.7, rr(), 4.5, 2.4), -18, p=-0.4, send=0.3)
    a = S[32][0]
    add(a, "hysteria", "a frantic knot of dancers: fast stamping, cries", crowd_feet(S[33][0] - a + 0.2, rr(), 12, 3.2, None, None, 0, 12), -12)
    add(a + 0.2, "hysteria_cries", "manic cries", seq([(0.3 * k, G.whoa(rr())) for k in range(3)], 1.6), -18)
    a = S[33][0]
    add(a + 0.25, "bread", "the baker breaks open the rye loaf", bread_break(rr()), -12, p=-0.2)
    a = S[34][0]
    add(a + 0.3, "tired_sighs", "worn-out people by the well sigh", seq([(0.0, sigh(rr(), 1.1, 1.0)), (0.7, sigh(rr(), 1.0, 1.25) * 0.7)], 1.8), -20, p=-0.2)
    add(a + 1.1, "well_drip", "a drip in the well bucket", modal(0.3, [(1300, 1, 0.04), (2600, 0.3, 0.02)], rr()), -24, p=0.3)

    # ================= shot 35: the end
    a = S[35][0]
    add(a + 0.4, "final_crane", "the camera cranes up the golden lane", whoosh(rr(), 2.2, 1.4, 200, 1400), -22)
    add(71.3, "one_tap", "the red shoe taps once on 'summer'", cobble_step(rr(), 1.0, 0.0), -8)
    tstr = VT["stras"] - 0.05
    d = T.DUR - tstr
    fenv = np.interp(tt(d), [0, 0.15, d - 0.6, d - 0.48, d], [0.0, 1.0, 1.0, 0.0, 0.0])
    add(tstr, "city_dances", "the whole town dances again, stamping on the beat (stops dead with the music)",
        crowd_feet(d, rr(), 250, 2.3, fenv, (70.5 - tstr, 0.45), 0.5, 26), -16, send=0.12)
    add(tstr + 0.1, "city_voices", "whoops and calls", murmur(d - 0.6, rr(), 8, 1.0, 1.3), -26, send=0.15)
    return C


F_BIG = 98.0       # cathedral bell, around G2
F_SMALL = 740.0    # chapel bell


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
    ir = make_ir(1.3, 11, pre=0.02, hf=1.5, early=[(0.04, 0.4, -0.5), (0.09, 0.35, 0.6), (0.15, 0.25, -0.2)])  # stone houses
    out += convolve_st(wet, ir)[:, :N]
    out = hp(out, 28, 2)
    # dead stop at the end with the music
    e0 = ns(75.05)
    out[:, e0:] *= np.linspace(1, 0, N - e0)[None, :]
    return out, C


if __name__ == "__main__":
    import time
    t = time.time()
    C = cues()
    print(len(C), "cues built in", round(time.time() - t, 1), "s")
