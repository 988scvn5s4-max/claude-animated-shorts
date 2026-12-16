# Original score for "The Emu War" (composed and synthesized here): a cocky little military march in G major
# ("The Emu March", own 4-bar theme) that keeps getting beaten by the birds. Sections follow the picture:
# hook fanfare -> sad slide on "And lost." | pastoral farm (pluck + whistle) | emu-arrival tension, crash on the fence |
# farmers' march builds to "Machine guns." | full comic army march | day one scatters | dam suspense -> gun -> jam bwomp |
# truck galop chase | music-box hope, cut on "Unluckily" | slow defeated march (minor) | noble chorale for the major |
# three flat stabs on the refusals + trombone fall | triumphant coat-of-arms anthem ending on "Undefeated."
import numpy as np
from dsp import SR, ns, rng, dbg, lp, hp, pan, st, place, make_ir, convolve_st, integrated, ramp
import instruments as I
import timeline as T

N = ns(T.DUR)
F = I.m2f
R = rng(1932)


def _r():
    return rng(int(R.integers(1 << 30)))


# theme: (beat offset in quarters, length in quarters, midi) - 4 bars of 4/4, G major
THEME = [(0, 1, 74), (1, 0.5, 71), (1.5, 0.5, 74), (2, 1, 79), (3, 1, 74),
         (4, 1, 76), (5, 0.5, 72), (5.5, 0.5, 76), (6, 2, 79),
         (8, 1, 78), (9, 1, 76), (10, 1, 74), (11, 1, 72),
         (12, 1, 71), (13, 1, 69), (14, 2, 67)]
PROG = ["G", "C", "D7", "G"]
CH = {  # oom (bass root, fifth), pah (after-beat chord tones), pad
    "G": dict(oom=[43, 38], pah=[59, 62, 67], pad=[55, 59, 62, 67]),
    "C": dict(oom=[36, 43], pah=[60, 64, 67], pad=[48, 55, 60, 64]),
    "D7": dict(oom=[38, 45], pah=[60, 62, 66], pad=[50, 54, 57, 60]),
    "Em": dict(oom=[40, 47], pah=[59, 64, 67], pad=[52, 55, 59, 64]),
    "Am": dict(oom=[45, 40], pah=[60, 64, 69], pad=[45, 52, 57, 60]),
    "Gm": dict(oom=[43, 38], pah=[58, 62, 67], pad=[55, 58, 62, 67]),
    "Cm": dict(oom=[36, 43], pah=[60, 63, 67], pad=[48, 55, 60, 63]),
    "D": dict(oom=[38, 45], pah=[57, 62, 66], pad=[50, 54, 57, 62]),
    "Eb": dict(oom=[39, 46], pah=[58, 63, 67], pad=[51, 55, 58, 63]),
}


class Band:
    def __init__(self):
        self.tr, self.send, self.cues = {}, {}, []

    def add(self, name, x, t, p=0.0, g=1.0, send=0.15):
        if name not in self.tr:
            self.tr[name] = np.zeros((2, N))
            self.send[name] = send
        place(self.tr[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)


def theme_notes(t0, q, bars=(1, 2, 3, 4), transpose=0, minor=False):
    out = []
    for (b, d, m) in THEME:
        bar = int(b // 4) + 1
        if bar not in bars:
            continue
        mm = m + transpose
        if minor and (mm % 12) in (11, 4):      # B -> Bb, E -> Eb : G minor colour
            mm -= 1
        out.append((t0 + b * q, d * q, mm))
    return out


def lead(b, name, notes, vel, fn="fife", p=0.0, gate=0.88):
    for (t, d, m) in notes:
        if fn == "fife":
            x = I.fife(F(m), d * gate, vel * R.uniform(0.94, 1.04), _r())
        elif fn == "glock":
            x = I.glock(F(m), vel * R.uniform(0.92, 1.05), _r())
        elif fn == "musicbox":
            x = I.musicbox(F(m), vel * R.uniform(0.92, 1.05), _r())
        elif fn == "horn":
            x = I.brass(F(m), d * gate, vel, _r(), "horn", scoop=-15)
        elif fn == "pluck":
            x = I.pluck(F(m), vel, _r(), dur=max(0.4, d + 0.3), bright=0.75, pos=0.12)
        b.add(name, x, t, p)


def oompah(b, t_bar, chord, q, vel=0.6, pah_vel=0.38, beats=4, tuba_kind="tuba"):
    c = CH[chord]
    for k in range(beats):
        t = t_bar + k * q
        b.add("tuba", I.brass(F(c["oom"][k % 2]), q * 0.6, vel * (1 if k % 2 == 0 else 0.85), _r(), tuba_kind), t, -0.1)
        for j, m in enumerate(c["pah"]):
            b.add("pah", I.brass(F(m), q * 0.3, pah_vel, _r(), "horn", scoop=-12), t + q / 2 + 0.004 * j, 0.3 - 0.12 * j)


SN = {"march": [3, 0, 1, 1, 2, 0, 1, 0, 3, 0, 1, 1, 2, 0, 1, 0], "light": [1, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 2, 0, 1, 1],
      "drive": [2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1]}


def snare_bar(b, t_bar, q, pat, vel, steps=16):
    for s in range(steps):
        v = SN[pat][s]
        if not v:
            continue
        t = t_bar + s * q / 4
        vv = vel * {1: 0.5, 2: 0.9, 3: 0.95}[v] * R.uniform(0.93, 1.05)
        if v == 3:
            b.add("snare", I.snare(vv * 0.4, _r()), t - 0.026, 0.05)
        b.add("snare", I.snare(vv, _r()), t + R.normal(0, 0.002), 0.05)


def roll(b, t0, t1, v0, v1, accent=None):
    for t, v in I.snare_roll(t0, t1, v0, v1, _r()):
        b.add("snare", I.snare(v, _r(), dur=0.14, buzz=True), t, 0.05)
    if accent:
        b.add("snare", I.snare(accent, _r()), t1, 0.05)


def stab(b, t, chord, vel=0.9, dur=0.35, fall=0.0, low=True):
    c = CH[chord]
    for j, m in enumerate(c["pad"]):
        b.add("stab", I.brass(F(m + 12 if m < 52 else m), dur, vel, _r(), "stab", scoop=-10, fall=fall), t + 0.003 * j, -0.3 + 0.2 * j)
    if low:
        b.add("tuba", I.brass(F(c["oom"][0]), dur + 0.1, vel, _r(), "tuba", fall=fall), t, -0.1)


def slide_down(b, t, m0, semis, dur, vel=0.8, name="stab"):
    """comic trombone 'wah-wah' fall"""
    x = I.brass(F(m0), dur, vel, _r(), "horn", scoop=-5, fall=semis)
    b.add(name, x, t, 0.0)


def pad(b, t, chord, dur, vel=0.4, att=0.5, rel=0.8, warm=1100):
    b.add("pad", I.pad([F(m) for m in CH[chord]["pad"]], dur, vel, _r(), att=att, rel=rel, warm=warm), t, 0.0)


SECTIONS = []


def sec(name, a, z):
    SECTIONS.append((name, a, z))


def build():
    SECTIONS.clear()
    b = Band()
    S = T.SHOT

    # ============ HOOK 0 - 5.6: snare roll under the narrator, proud fanfare on 'machine guns', deflates on 'birds'
    sec("hook", 0.0, 5.75)
    roll(b, 0.15, 2.9, 0.12, 0.45)
    q = 0.5
    for k, (tt_, m) in enumerate([(2.95, 67), (3.2, 71), (3.45, 74), (3.7, 79)]):
        b.add("horn", I.brass(F(m), 0.22 if k < 3 else 0.9, 0.75, _r(), "horn", scoop=-12), tt_, 0.15)
    b.add("timpani", I.timpani(F(43), 0.8, _r()), 3.7, 0.0)
    stab(b, 3.7, "G", 0.7, 0.6)
    pad(b, 3.7, "G", 1.3, 0.25)
    # 'a war against birds' (4.7-5.45): tuba questioning step-down, then the deflating slide on 'And lost.'
    for k, m in enumerate([43, 42, 41]):
        b.add("tuba", I.brass(F(m), 0.25, 0.7, _r(), "tuba"), 4.45 + k * 0.28, -0.1)
    slide_down(b, 5.85, 62, -5.0, 0.9, 0.75)
    b.add("timpani", I.timpani(F(38), 0.45, _r(), 1.2), 5.85, 0.0)
    b.cues += [(0.15, "snare roll pp->mf under the hook"), (3.7, "rising horn fanfare + timpani on G (soldiers + machine guns)"),
               (4.45, "tuba steps down on 'against birds'"), (5.85, "comic trombone fall on 'And lost.'")]

    # ============ FARM 6.9 - 12: pastoral: banjo-ish pluck arpeggios + whistled theme, warm pad (G major, q = 0.5)
    sec("farm", T.FLASH, S[4][0])
    t0 = T.FLASH + 0.1
    b.add("cymbal", I.cymbal(0.35, _r(), 2.0), T.FLASH, 0.0)
    for bar in range(5):
        tb = t0 + bar * 4 * q
        ch = ["G", "C", "G", "D7", "G"][bar]
        pad(b, tb, ch, 4 * q, 0.22, 0.3, 0.5, 900)
        arp = CH[ch]["pad"]
        for k in range(8):
            m = arp[[0, 2, 1, 3, 2, 1, 3, 2][k]] + 12
            b.add("pluck", I.pluck(F(m), 0.45 if k % 2 else 0.6, _r(), dur=0.5, bright=0.8, pos=0.12), tb + k * q / 2, 0.25)
        b.add("bass", I.pluck(F(CH[ch]["oom"][0]), 0.8, _r(), dur=0.9), tb, -0.1)
        b.add("bass", I.pluck(F(CH[ch]["oom"][1]), 0.6, _r(), dur=0.9), tb + 2 * q, -0.1)
    wn = [(t, d, m, 0.8) for (t, d, m) in theme_notes(t0 + 4 * q, q, (1, 2, 3, 4))]
    ts, y = I.whistle(wn, _r(), vib_depth=14)
    b.add("whistle", y, ts, 0.1, 1.0)
    b.cues += [(T.FLASH, "cymbal swell out of the flash; pastoral farm cue: plucked arpeggios + bass + warm pad"),
               (t0 + 2.0, "a farmer whistles the Emu March theme")]

    # ============ ARRIVAL 12 - 16: tension ostinato (low pluck, minor), timpani crescendo, crash on the fence
    sec("arrive", S[4][0], S[5][0])
    t0 = S[4][0]
    for k in range(int((T.FENCE_T - t0) / 0.25)):
        m = [43, 43, 46, 43, 48, 43, 46, 41][k % 8]
        b.add("bass", I.pluck(F(m), 0.55 + 0.25 * k / 12, _r(), dur=0.35), t0 + k * 0.25, -0.1)
    for k in range(6):
        b.add("timpani", I.timpani(F(43), 0.25 + 0.1 * k, _r(), 0.9), t0 + 0.25 + k * 0.5, 0.0)
    pad(b, t0, "Gm", T.FENCE_T - t0, 0.25, 1.0, 0.1, 700)
    roll(b, T.FENCE_T - 1.0, T.FENCE_T - 0.02, 0.15, 0.7)
    stab(b, T.FENCE_T, "Eb", 0.95, 0.4)
    b.add("cymbal", I.cymbal(0.8, _r(), 2.2), T.FENCE_T, 0.0)
    b.add("timpani", I.timpani(F(39), 0.9, _r()), T.FENCE_T, 0.0)
    b.cues += [(t0, "tension ostinato in G minor: low plucked bass, timpani pulses (emus arrive, eat)"),
               (T.FENCE_T, "Eb brass stab + cymbal + timpani: the fence goes down")]

    # ============ FARMERS 16 - 20.27: snare march builds, 'Machine guns.' stab
    sec("farmers", S[5][0], S[6][0])
    t0 = 16.0
    for bar in range(2):
        snare_bar(b, t0 + bar * 2.0, q, "light", 0.35 + 0.15 * bar)
        b.add("tuba", I.brass(F(43), 0.3, 0.45, _r(), "tuba"), t0 + bar * 2.0, -0.1)
        b.add("tuba", I.brass(F(38), 0.3, 0.4, _r(), "tuba"), t0 + bar * 2.0 + 1.0, -0.1)
    roll(b, 19.0, 19.4, 0.3, 0.75)
    stab(b, 19.42, "D7", 0.95, 0.5)
    b.add("timpani", I.timpani(F(38), 0.8, _r()), 19.42, 0.0)
    b.cues += [(16.0, "light snare + tuba: the farmers' grievance"), (19.42, "D7 brass stab on 'Machine guns.' (dominant: the march is coming)")]

    # ============ ARMY MARCH 20.27 - 25.33: full comic march (fife theme, oompah, snare), q = 0.5 from 20.4
    sec("march", S[6][0], S[7][0])
    t0 = 20.43
    for bar in range(5):
        tb = t0 + bar * 4 * q
        ch = (PROG + ["G"])[bar]
        oompah(b, tb, ch, q, 0.6, 0.36)
        snare_bar(b, tb, q, "march", 0.55)
    lead(b, "fife", theme_notes(t0, q, (1, 2, 3, 4)), 0.75, "fife", 0.15)
    lead(b, "glock", theme_notes(t0, q, (1, 2, 3, 4)), 0.35, "glock", -0.2)
    b.add("cymbal", I.cymbal(0.5, _r(), 1.6), t0, 0.0)
    b.add("cymbal", I.cymbal(0.45, _r(), 1.6), t0 + 16 * q, 0.0)
    b.cues += [(t0, "THE EMU MARCH, full band: fife + glock theme, tuba oompah, after-beat horns, field snare (army arrives)")]

    # ============ DAY ONE 25.33 - 29.5: march continues (bar 1-2), scatters at 26.2: descending pizz + whoops
    sec("dayone", S[7][0], S[8][0])
    t0 = t0 + 20 * q        # 25.43, continues the grid
    for bar in range(2):
        tb = t0 + bar * 4 * q
        if tb >= 26.2:
            break
        oompah(b, tb, PROG[bar], q, 0.55, 0.32, beats=int(min(4, (26.2 - tb) / q)))
        snare_bar(b, tb, q, "march", 0.5, int(min(16, (26.2 - tb) / (q / 4))))
    lead(b, "fife", [n for n in theme_notes(t0, q, (1,)) if n[0] < 26.15], 0.7, "fife", 0.15)
    # scatter: plucked notes run up and down in every direction, ending in a falling tuba
    rr = _r()
    for k in range(28):
        m = 55 + int(rr.integers(0, 24))
        b.add("pluck", I.pluck(F(m), 0.5, _r(), dur=0.3, bright=0.9), 26.45 + k * 0.07 + rr.uniform(-0.01, 0.01), rr.uniform(-0.7, 0.7))
    lead(b, "glock", [(26.45 + k * 0.06, 0.1, 91 - k * 2) for k in range(12)], 0.35, "glock", 0.4)
    slide_down(b, 28.6, 55, -7.0, 0.8, 0.6, "tuba")
    b.cues += [(25.43, "march carries on into day one"), (26.45, "the band scatters: pizzicato and glock runs in every direction"),
               (28.6, "tuba slides down: the emus are gone")]

    # ============ DAM 29.5 - 33.8: suspense: low pad, string-like tremolo, heartbeat timpani, silence for the shots
    sec("dam", S[8][0], 33.8)
    t0 = S[8][0]
    pad(b, t0, "Em", 4.2, 0.35, 1.2, 0.2, 650)
    for k in range(8):
        b.add("timpani", I.timpani(F(40), 0.35 + 0.05 * k, _r(), 0.7), t0 + 0.2 + k * 0.5, 0.0)
        b.add("timpani", I.timpani(F(40), 0.2 + 0.03 * k, _r(), 0.5), t0 + 0.42 + k * 0.5, 0.0)
    trem = np.arange(t0 + 1.0, 33.7, 0.06)
    for k, tm in enumerate(trem):
        b.add("pluck", I.pluck(F(71 + (1 if k % 2 else 0)), 0.12 + 0.25 * k / len(trem), _r(), dur=0.18, bright=0.6), tm, 0.3)
    b.cues += [(t0, "suspense at the dam: low E minor pad, heartbeat timpani, rising tremolo; cut to silence for the shots")]

    # ============ JAM 34.56: comic 'bwomp' (tuba fall) + timpani deflate
    sec("jam", 33.8, S[10][0])
    b.add("tuba", I.brass(F(41), 0.9, 0.85, _r(), "tuba", fall=-7.0), 34.62, -0.1)
    b.add("timpani", I.timpani(F(36), 0.5, _r(), 1.2), 34.62, 0.0)
    b.cues += [(34.62, "tuba 'bwomp' falls a fifth: the gun jams")]

    # ============ TRUCK + CHASE 35.33 - 42.7: pickup, then a fast galop (q = 0.375, 160 bpm)
    sec("chase", S[10][0], 42.75)
    roll(b, 36.0, 37.0, 0.2, 0.8, 0.9)
    qq = 0.375
    t0 = 37.0
    for bar in range(4):
        tb = t0 + bar * 4 * qq
        ch = PROG[bar % 4]
        oompah(b, tb, ch, qq, 0.65, 0.34)
        snare_bar(b, tb, qq, "drive", 0.55 + 0.05 * bar)
    lead(b, "fife", theme_notes(t0, qq, (1, 2, 3, 4)), 0.8, "fife", 0.15)
    lead(b, "glock", theme_notes(t0, qq, (1, 2, 3, 4), 12), 0.3, "glock", -0.25)
    b.add("cymbal", I.cymbal(0.55, _r(), 1.6), t0, 0.0)
    for tk in [40.62, 40.98, 41.3, 41.72, 42.1]:
        b.add("timpani", I.timpani(F(38), 0.5, _r(), 0.6), tk, 0.0)
    b.cues += [(36.0, "snare roll pickup: the gun goes on the truck"), (37.0, "galop: the Emu March at 160 bpm, driving snare, timpani on the bumps")]

    # ============ LUCKILY 42.7 - 44.6: hopeful music box rising; cut dead on 'Unluckily'
    sec("hope", 42.75, 44.64)
    lead(b, "musicbox", [(42.9 + k * 0.22, 0.2, m) for k, m in enumerate([67, 71, 74, 79, 83, 86, 91])], 0.55, "musicbox", 0.1)
    b.cues += [(42.9, "music box climbs hopefully on 'Luckily, emus can't fly.'"), (44.64, "dead stop on 'Unluckily'")]

    # ============ ZIP 45.22: brass 'bwaap' + snare rimshot as the emu zips off
    sec("zip", 44.64, S[14][0])
    stab(b, 45.25, "D7", 0.7, 0.25, low=False)
    b.add("snare", I.snare(0.8, _r()), 45.25, 0.05)
    b.cues += [(45.25, "brass hit + rimshot: it doesn't need to")]

    # ============ RETREAT 46.17 - 50.17: slow defeated march in G minor (horn melody, soft tuba, muffled snare)
    sec("retreat", S[14][0], S[15][0])
    q2 = 0.62
    t0 = S[14][0] + 0.1
    for bar in range(2):
        tb = t0 + bar * 4 * q2
        ch = ["Gm", "Cm"][bar]
        for k in range(4):
            b.add("tuba", I.brass(F(CH[ch]["oom"][k % 2]), q2 * 0.7, 0.4, _r(), "soft"), tb + k * q2, -0.1)
            if k % 2 == 1:
                b.add("snare", I.snare(0.18, _r(), snappy=0.3), tb + k * q2, 0.05)
        pad(b, tb, ch, 4 * q2, 0.18, 0.4, 0.5, 700)
    lead(b, "horn", theme_notes(t0, q2, (1, 2), 0, True), 0.45, "horn", 0.1, 0.95)
    b.cues += [(t0, "the theme in G minor, slow and soft (horn, muted tuba): the army pulls out")]

    # ============ VERDICT 50.17 - 56: noble chorale (horns + pad), swelling on 'face any army in the world'
    sec("verdict", S[15][0], S[16][0])
    t0 = S[15][0] + 0.2
    prog = [("C", 1.4), ("G", 1.4), ("Am", 1.4), ("D", 1.0), ("G", 1.6)]
    tm = t0
    for k, (ch, d) in enumerate(prog):
        v = 0.28 + 0.07 * k
        pad(b, tm, ch, d, v, 0.5, 0.6, 1000)
        for j, m in enumerate(CH[ch]["pad"][1:]):
            b.add("chorale", I.brass(F(m), d * 0.95, 0.35 + 0.06 * k, _r(), "soft", scoop=-6), tm + 0.01 * j, -0.3 + 0.3 * j)
        tm += d
    b.add("timpani", I.timpani(F(43), 0.45, _r(), 2.0), tm - 1.6, 0.0)
    b.cues += [(t0, "warm brass chorale (C-G-Am-D-G) under the major's verdict")]

    # ============ REFUSALS 56 - 62.67: plucky hopeful walk, three flat stabs, trombone fall on 'always no'
    sec("refusals", S[16][0], S[17][0])
    t0 = S[16][0] + 0.1
    for k in range(int((58.6 - t0) / q)):
        m = [55, 59, 62, 59][k % 4] - 12
        b.add("bass", I.pluck(F(m), 0.6, _r(), dur=0.5), t0 + k * q, -0.1)
        if k % 2:
            b.add("pluck", I.pluck(F([71, 74][k // 2 % 2]), 0.35, _r(), dur=0.4, bright=0.8), t0 + k * q, 0.3)
    for k, (t_, ch) in enumerate([(58.74, "C"), (59.95, "Cm"), (60.55, "Eb")]):
        stab(b, t_, ch, 0.85 - 0.05 * k, 0.3)
        b.add("timpani", I.timpani(F([36, 36, 39][k]), 0.6, _r(), 0.9), t_, 0.0)
    slide_down(b, 61.8, 58, -6.0, 1.2, 0.7)
    b.cues += [(t0, "hopeful plucked walk: the farmers write again"), (58.74, "brass stabs on 1934 (C), 1943 (Cm), 1948 (Eb)"),
               (61.8, "trombone fall on 'always no'")]

    # ============ ANTHEM 62.67 - 69: triumphant: theme in full brass, cymbals, final G chord on 'Undefeated.'
    sec("anthem", S[17][0], T.DUR)
    q3 = 0.42
    t0 = 62.75
    roll(b, 62.7, 63.2, 0.25, 0.7)
    notes = theme_notes(t0 + 0.45, q3, (1, 2))         # 2 bars = 3.36 s -> ends ~66.6; 'Undefeated.' at 65.89
    lead(b, "horn", [(t, d, m) for (t, d, m) in notes if t < 65.75], 0.7, "horn", 0.1, 0.9)
    lead(b, "fife", [(t, d, m + 12) for (t, d, m) in notes if t < 65.75], 0.45, "fife", 0.25)
    for bar in range(2):
        tb = t0 + 0.45 + bar * 4 * q3
        ch = ["G", "C"][bar]
        oompah(b, tb, ch, q3, 0.55, 0.32, beats=4 if bar == 0 else 3)
        snare_bar(b, tb, q3, "march", 0.5, 16 if bar == 0 else 12)
    roll(b, 65.35, 65.86, 0.4, 0.9)
    stab(b, 65.89, "G", 1.0, 2.2)
    pad(b, 65.89, "G", 2.4, 0.4, 0.05, 1.2, 1300)
    b.add("cymbal", I.cymbal(0.9, _r(), 3.0), 65.89, 0.0)
    b.add("timpani", I.timpani(F(43), 1.0, _r(), 3.0), 65.89, 0.0)
    for m in [79, 83, 86, 91]:
        b.add("glock", I.glock(F(m), 0.5, _r(), 2.8), 65.92, 0.2)
    b.cues += [(62.75, "anthem: the Emu March in full brass over the coat of arms"),
               (65.89, "final G major chord, cymbal + timpani + glock sparkle on 'Undefeated.', rings out to the end")]
    end = np.ones(N)
    a = ns(T.DUR - 1.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


TARGET = {"fife": -1.0, "whistle": 0.0, "glock": -7.0, "tuba": -2.5, "pah": -8.0, "snare": -5.0, "cymbal": -11.0,
          "stab": -2.5, "timpani": -5.0, "pad": -5.0, "pluck": -4.0, "bass": -4.0, "horn": -1.5, "musicbox": -2.0, "chorale": -3.0}


def render(b, ref=-20.0):
    hall = make_ir(1.4, 7, pre=0.018, hf=1.4)
    dry = np.zeros((2, N))
    wet = np.zeros((2, N))
    for k, x in b.tr.items():
        if not np.any(x):
            continue
        L = integrated(x)
        g = dbg(ref + TARGET.get(k, -6) - L)
        x = x * g
        dry += x
        wet += b.send[k] * x
    out = dry + 0.8 * convolve_st(wet.mean(0), hall)[:, :N]
    return hp(out, 30, 2), {}
