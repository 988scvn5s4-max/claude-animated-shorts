#!/usr/bin/env python3
"""Aesthetic quote shorts: moonlit / sunset beach, silhouettes from behind, one quote line.

Everything is procedural (numpy + Pillow + ffmpeg), so there are no stock photos and no
copyright issues. Usage:
    python3 render.py                      # renders every preset in PRESETS
    python3 render.py moon_couple          # renders one preset
Output: out/<preset>.mp4 (1080x1920, 30 fps, AAC audio)
"""
import os, sys, math, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
FPS = 30
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
FONT = "/usr/share/fonts/opentype/inter/Inter-SemiBoldItalic.otf"

# ------------------------------------------------------------------ presets
PRESETS = {
    "moon_couple": dict(
        quote="Someone out there is still\nwaiting to love you right",
        tags="#love #fyp #quotes #moon #foryou",
        seconds=11, seed=3, light="moon", people="couple",
        moon=(0.50, 0.255), horizon=0.455, shore=0.60,
        music=dict(chords="Am F C G", bpm=68, seed=1)),
    "moon_alone": dict(
        quote="Some nights you just need\nthe ocean to understand you",
        tags="#sad #fyp #ocean #night #quotes",
        seconds=11, seed=8, light="moon", people="alone",
        moon=(0.36, 0.22), horizon=0.47, shore=0.62,
        music=dict(chords="Em C G D", bpm=62, seed=2)),
    "sunset_couple": dict(
        quote="Stay a little longer,\nthe sky isn't done yet",
        tags="#love #sunset #fyp #couple #aesthetic",
        seconds=11, seed=5, light="sunset", people="couple",
        moon=(0.58, 0.425), horizon=0.455, shore=0.60,
        music=dict(chords="F C Dm Bb", bpm=70, seed=3)),
}

LIGHTS = {
    # sky top, sky at horizon, water, sand, glow colour, cloud dark, cloud lit, disc
    "moon": dict(top=(4, 5, 9), hor=(20, 22, 28), water=(14, 16, 22), sand=(52, 42, 31),
                 glow=(255, 236, 200), cdark=(10, 11, 15), clit=(150, 140, 120),
                 disc=(255, 250, 235), disc_r=0.024, glow_k=1.0, city=True, stars=True,
                 people=(5, 5, 7), rim=(200, 190, 165), grade=(1.0, 0.98, 0.94)),
    "sunset": dict(top=(40, 48, 92), hor=(250, 150, 90), water=(90, 62, 82), sand=(92, 64, 54),
                   glow=(255, 190, 120), cdark=(95, 60, 85), clit=(255, 170, 110),
                   disc=(255, 225, 170), disc_r=0.035, glow_k=1.6, city=False, stars=False,
                   people=(16, 10, 16), rim=(255, 170, 110), grade=(1.03, 0.98, 0.95)),
}

# ------------------------------------------------------------------ helpers
def rng_noise(rng, h, w, scale):
    """Smooth value noise of size (h, w) from a coarse random grid upsampled bicubically."""
    gh, gw = max(2, int(h / scale)), max(2, int(w / scale))
    g = (rng.random((gh, gw)) * 255).astype(np.uint8)
    return np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC), np.float32) / 255.0

def fbm(rng, h, w, base, octaves=5, sx=1.0):
    acc, amp, tot = np.zeros((h, w), np.float32), 1.0, 0.0
    for o in range(octaves):
        s = base / (2 ** o)
        n = rng_noise(rng, h, int(w), max(1.5, s))
        if sx != 1.0:  # stretch horizontally
            n = np.asarray(Image.fromarray((n * 255).astype(np.uint8)).resize((w, h)), np.float32) / 255
        acc += n * amp; tot += amp; amp *= 0.5
    return acc / tot

def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

def col(c):
    return np.array(c, np.float32) / 255.0

def blur(a, r):
    """Gaussian-ish blur: three box blurs (separable, cumsum based)."""
    if a.ndim == 2:
        k = max(1, int(round(r * 1.1)))
        out = a.astype(np.float32)
        for _ in range(3):
            for ax in (0, 1):
                p = np.pad(out, [(k + 1, k) if i == ax else (0, 0) for i in range(2)], mode="edge")
                c = np.cumsum(p, axis=ax, dtype=np.float64)
                if ax == 0: out = ((c[2 * k + 1:] - c[:-2 * k - 1]) / (2 * k + 1)).astype(np.float32)
                else: out = ((c[:, 2 * k + 1:] - c[:, :-2 * k - 1]) / (2 * k + 1)).astype(np.float32)
        return out
    return np.stack([blur(a[..., i], r) for i in range(a.shape[-1])], -1)

# ------------------------------------------------------------------ silhouettes
def spline(pts, n=24):
    """Closed Catmull-Rom curve through pts."""
    out = []
    P = pts + pts[:3]
    for i in range(len(pts)):
        p0, p1, p2, p3 = [np.array(P[i + k], float) for k in range(4)]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(tuple(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                                    + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)))
    return out

def draw_people(kind, ss=2):
    """Returns (mask, hair mask) of figures seen from behind, sitting, cut by the bottom of frame."""
    w, h = W * ss, H * ss
    m = Image.new("L", (w, h), 0); hm = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(m); dh = ImageDraw.Draw(hm)
    S = lambda x, y: (x * w, y * h)
    def person_hood(cx, top, sc=1.0, lean=0.0):
        # rounded hood, slight neck, broad hoodie shoulders (x in W units, y in H units)
        k = sc; L = lean
        pts = [(cx - 0.45 * k, 1.05), (cx - 0.43 * k, 0.88), (cx - 0.36 * k, 0.795), (cx - 0.22 * k, 0.745),
               (cx - 0.125 * k, 0.715), (cx - 0.135 * k + L, top + 0.085), (cx - 0.105 * k + L, top + 0.03),
               (cx - 0.035 * k + L, top + 0.002), (cx + 0.04 * k + L, top + 0.004), (cx + 0.11 * k + L, top + 0.035),
               (cx + 0.135 * k + L, top + 0.09), (cx + 0.12 * k, 0.715), (cx + 0.22 * k, 0.745),
               (cx + 0.35 * k, 0.795), (cx + 0.42 * k, 0.88), (cx + 0.44 * k, 1.05)]
        d.polygon([S(*p) for p in spline(pts)], fill=255)
    def person_hair(cx, top, sc=1.0, tilt=-0.05):
        k = sc
        body = [(cx - 0.34 * k, 1.05), (cx - 0.32 * k, 0.88), (cx - 0.24 * k, 0.80), (cx - 0.10 * k, 0.765),
                (cx + 0.10 * k, 0.765), (cx + 0.24 * k, 0.80), (cx + 0.32 * k, 0.88), (cx + 0.34 * k, 1.05)]
        d.polygon([S(*p) for p in spline(body)], fill=255)
        hx = cx + tilt   # head leans onto the partner's shoulder
        hair = [(hx - 0.085 * k, top + 0.075), (hx - 0.06 * k, top + 0.018), (hx + 0.005 * k, top),
                (hx + 0.07 * k, top + 0.02), (hx + 0.095 * k, top + 0.08), (hx + 0.10 * k, top + 0.13),
                (cx + 0.15 * k, 0.80), (cx + 0.17 * k, 0.88), (cx + 0.14 * k, 0.96), (cx + 0.02 * k, 0.99),
                (cx - 0.12 * k, 0.95), (cx - 0.15 * k, 0.86), (cx - 0.13 * k, 0.79), (hx - 0.095 * k, top + 0.13)]
        poly = [S(*p) for p in spline(hair)]
        d.polygon(poly, fill=255); dh.polygon(poly, fill=255)
    if kind == "couple":
        person_hood(0.36, 0.585, 0.95)
        person_hair(0.76, 0.615, 0.85, tilt=-0.085)
    elif kind == "alone":
        person_hood(0.50, 0.590, 1.0)
    m = m.filter(ImageFilter.GaussianBlur(ss * 1.0)).resize((W, H), Image.LANCZOS)
    hm = hm.filter(ImageFilter.GaussianBlur(ss * 4)).resize((W, H), Image.LANCZOS)
    return np.asarray(m, np.float32) / 255, np.asarray(hm, np.float32) / 255

# ------------------------------------------------------------------ scene
class Scene:
    def __init__(self, p):
        self.p = p; L = self.L = LIGHTS[p["light"]]
        rng = self.rng = np.random.default_rng(p["seed"])
        self.N = int(p["seconds"] * FPS)
        yy = np.arange(H, dtype=np.float32)[:, None] / H
        xx = np.arange(W, dtype=np.float32)[None, :] / W
        self.yy, self.xx = yy, xx
        hy, sy = p["horizon"], p["shore"]; self.hy, self.sy = hy, sy
        mx, my = p["moon"]; self.mx, self.my = mx, my
        asp = H / W
        # distance to moon in width units
        dm = np.sqrt((xx - mx) ** 2 + ((yy - my) * asp) ** 2)
        self.dm = dm
        # --- sky
        t = np.clip(yy / hy, 0, 1) ** 1.6
        sky = col(L["top"]) * (1 - t)[..., None] + col(L["hor"]) * t[..., None]
        glow = (np.exp(-(dm / 0.06) ** 2) * 0.55 + np.exp(-dm / 0.20) * 0.30 * L["glow_k"])
        sky = sky + col(L["glow"]) * glow[..., None]
        if L["stars"]:
            st = rng.random((H, W)) > 0.9993
            self.star = st.astype(np.float32) * rng.random((H, W)).astype(np.float32) * (yy < hy * 0.9)
            self.star = blur(self.star, 0.7) * 4
            self.star_ph = rng.random((H, W)).astype(np.float32) * 6.28
        else:
            self.star = None
        self.sky = sky
        # --- clouds (wide texture scrolled each frame)
        cw = W + 400
        cn = blur(fbm(rng, H, cw, 260, 6), 4)
        band = smooth(hy * 0.05, hy * 0.35, yy) * (1 - smooth(hy * 0.80, hy * 0.98, yy))
        self.cloud = cn; self.cband = band
        # --- water base
        wt = np.clip((yy - hy) / (sy - hy), 0, 1)
        water = col(L["water"]) * (1.0 + 0.6 * (1 - wt))[..., None] + col(L["hor"]) * (0.35 * np.exp(-wt * 6))[..., None]
        self.water = water; self.wt = wt
        # glitter texture: strongly horizontal streaks
        g = rng_noise(rng, H * 2, W, 3)
        g = np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((W, H * 2)), np.float32) / 255
        gw = fbm(rng, H * 2, W // 8, 4, 3)
        gw = np.asarray(Image.fromarray((gw * 255).astype(np.uint8)).resize((W, H * 2), Image.BICUBIC), np.float32) / 255
        self.glit = 0.6 * g + 0.4 * gw
        # --- sand: fine grain stretched by perspective, lighter by the water, dark at the feet
        st_ = np.clip((yy - sy) / (1 - sy), 0, 1)
        sn = fbm(rng, H, W, 3, 2) * 0.4 + fbm(rng, H, W, 40, 3) * 0.3 + blur(fbm(rng, H, W, 160, 3), 8) * 0.3
        tone = (0.95 - 0.70 * st_ ** 0.7) * (0.75 + 0.45 * sn)
        sand = col(L["sand"]) * tone[..., None]
        sand = sand + col(L["glow"]) * (0.10 * np.exp(-((xx - mx) / 0.30) ** 2) * (1 - st_) ** 2)[..., None]
        self.sand = sand
        # --- city lights on the horizon
        self.city = np.zeros((H, W), np.float32)
        if L["city"]:
            hyp = int(hy * H)
            for _ in range(240):
                x = int(rng.random() * W); y = hyp - int(rng.random() ** 3 * 6) - 1
                if abs(x / W - mx) < 0.04: continue
                self.city[y, x] = 0.4 + rng.random() * 0.9
            self.city = blur(self.city, 1.2) * 6
        # --- people
        self.pm, self.hair = (np.zeros((H, W), np.float32),) * 2
        if p["people"] != "none":
            self.pm, self.hair = draw_people(p["people"])
        up = np.roll(self.pm, 6, axis=0)
        self.rim = np.clip(self.pm - up, 0, 1)
        self.rim = blur(self.rim, 2.0) * np.clip(1 - np.abs(xx - mx) * 1.2, 0.2, 1)
        self.ptex = fbm(rng, H, W, 30, 3)
        self.wavebreak = [fbm(rng, 2, W, 40, 4)[0] for _ in range(4)]
        # --- moon disc
        r = L["disc_r"]
        self.disc = smooth(r, r * 0.85, dm)
        mtex = fbm(rng, H, W, 12, 3)
        self.disc_col = col(L["disc"]) * (0.88 + 0.12 * mtex)[..., None]
        self.vig = (1 - 0.55 * np.clip(((xx - 0.5) ** 2 * 1.2 + (yy - 0.5) ** 2) * 1.8, 0, 1)) ** 1.2

    def frame(self, i):
        p, L = self.p, self.L
        t = i / FPS
        yy, xx, hy, sy = self.yy, self.xx, self.hy, self.sy
        img = self.sky.copy()
        if self.star is not None:
            tw = 0.6 + 0.4 * np.sin(self.star_ph + t * 2.3)
            img += (self.star * tw)[..., None] * 0.8
        # moon disc (behind clouds)
        # clouds drift right ~12 px/s
        off = int(t * 12)
        cn = self.cloud[:, 200 - off % 200: 200 - off % 200 + W] if off % 200 else self.cloud[:, 200:200 + W]
        dens = smooth(0.42, 0.62, cn) * self.cband
        lit = np.exp(-self.dm / 0.22) * 0.85 + 0.15
        ccol = col(L["cdark"]) * (1 - lit)[..., None] + col(L["clit"]) * lit[..., None]
        ccol = ccol * (0.8 + 0.4 * cn)[..., None]
        img = img * (1 - dens[..., None] * 0.92) + ccol * dens[..., None] * 0.92
        img = img + self.disc_col * (self.disc * (1 - 0.55 * dens))[..., None] * 1.6
        # light shafts through gaps next to the moon
        img += col(L["glow"]) * (np.exp(-(self.dm / 0.05) ** 2) * 0.35 * (1 - dens))[..., None]
        sky_mask = (yy < hy).astype(np.float32)
        out = img * sky_mask[..., None]
        # ---- water
        wt = self.wt
        scroll = int(t * 22) % H
        g = self.glit[scroll:scroll + H] if scroll else self.glit[:H]
        spread = 0.015 + 0.22 * wt ** 1.2
        col_w = np.exp(-((xx - self.mx) / spread) ** 2)
        thr = 0.78 - 0.18 * np.exp(-wt * 2)
        sparkle = smooth(thr, thr + 0.12, g) * col_w
        sparkle += 0.18 * col_w * np.exp(-wt * 3)
        sparkle += 0.15 * smooth(0.83, 0.95, g) * (1 - col_w) * (L["light"] if False else 1) * (p["light"] == "sunset")
        water = self.water + col(L["glow"]) * sparkle[..., None] * 1.1
        # waves: bands of foam travelling toward the shore
        wm = np.zeros((H, W), np.float32)
        for k in range(4):
            ph = ((t / 5.5) + k / 4) % 1.0                      # 0 far .. 1 at shore
            yb = hy + (sy - hy) * (0.35 + 0.65 * ph ** 1.4)
            wob = (self.ptex[int(k * 97) % H] - 0.5) * 0.010
            d = (yy - yb - wob[None, :]) / (0.0012 + 0.0035 * ph)
            fo = np.exp(-d * d) * (0.15 + 0.85 * ph) * (1 - smooth(0.85, 1.0, ph))
            wm += fo * smooth(0.40, 0.75, self.wavebreak[k][None, :])
        lightness = 0.25 + 0.75 * np.exp(-((xx - self.mx) / 0.35) ** 2)
        water += col(L["glow"]) * (wm * 0.30 * lightness)[..., None]
        wmask = ((yy >= hy) & (yy < sy)).astype(np.float32)
        out += water * wmask[..., None]
        # ---- sand, with wet reflective strip that breathes with the waves
        sand = self.sand.copy()
        swash = sy + 0.012 + 0.010 * math.sin(t * 2 * math.pi / 5.5)
        wet = (1 - smooth(sy, swash + 0.02, yy)) * (yy >= sy)
        sand = sand * (1 - 0.45 * wet[..., None]) + col(L["glow"]) * (wet * col_w * 0.35 * g)[..., None]
        foam = np.exp(-((yy - swash - (self.wavebreak[0][None, :] - 0.5) * 0.006) / 0.0022) ** 2)
        foam *= smooth(0.3, 0.7, self.wavebreak[1][None, :]) * (0.5 + 0.5 * math.sin(t * 2 * math.pi / 5.5 + 1.0))
        sand = sand + col(L["glow"]) * (foam * 0.35 * lightness)[..., None]
        out += sand * (yy >= sy)[..., None]
        # horizon line softening + city lights
        hl = np.exp(-((yy - hy) / 0.0015) ** 2)
        out = out * (1 - hl[..., None] * 0.3) + col(L["hor"]) * hl[..., None] * 0.3
        out += np.array([1.0, 0.85, 0.6], np.float32) * self.city[..., None]
        # ---- people (subtle breathing)
        br = 1 + 0.004 * math.sin(t * 2 * math.pi / 4.2)
        pm, hair, rim = self.pm, self.hair, self.rim
        if br != 1:
            sh = int((br - 1) * H * 0.4)
            pm = np.roll(pm, -sh, axis=0); hair = np.roll(hair, -sh, axis=0); rim = np.roll(rim, -sh, axis=0)
        pc = col(L["people"]) * (0.8 + 0.5 * self.ptex)[..., None]
        pc = pc + np.array([0.030, 0.010, 0.008], np.float32) * ((0.6 + 0.8 * self.ptex) * hair)[..., None]   # warm hair tone
        pc = pc + col(L["rim"]) * rim[..., None] * 0.55
        out = out * (1 - pm[..., None]) + pc * pm[..., None]
        # ---- grade: lift, vignette, grain
        out = out * np.array(L["grade"], np.float32)
        out = out * self.vig[..., None]
        out = 1 - np.exp(-out * 1.25)                     # soft highlight roll-off
        out += (self.rng.standard_normal((H, W, 1)).astype(np.float32)) * 0.018
        return np.clip(out, 0, 1)

# ------------------------------------------------------------------ text
def text_layer(quote):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    size = 64
    font = ImageFont.truetype(FONT, size)
    lines = quote.split("\n")
    while max(font.getlength(l) for l in lines) > W * 0.84:
        size -= 2; font = ImageFont.truetype(FONT, size)
    lh = int(size * 1.22)
    y0 = int(H * 0.42) - lh * len(lines) // 2
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ds = ImageDraw.Draw(shadow)
    d = ImageDraw.Draw(img)
    for k, l in enumerate(lines):
        x = (W - font.getlength(l)) / 2
        ds.text((x + 2, y0 + k * lh + 3), l, font=font, fill=(0, 0, 0, 200))
        d.text((x, y0 + k * lh), l, font=font, fill=(255, 255, 255, 255))
    shadow = shadow.filter(ImageFilter.GaussianBlur(5))
    return Image.alpha_composite(shadow, img)

# ------------------------------------------------------------------ music
SR = 44100
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}

def chord_notes(name):
    root = NOTE[name[0]] + (-1 if len(name) > 1 and name[1] == "b" else 0)
    minor = name.endswith("m")
    third = 3 if minor else 4
    return [root + 48, root + 48 + 7, root + 60, root + 60 + third, root + 60 + 7, root + 72]

def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)

def piano(f, dur, vel):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = np.zeros(n)
    for h, a in [(1, 1), (2, .45), (3, .2), (4, .1), (5, .05)]:
        s += a * np.sin(2 * np.pi * f * h * tt * (1 + 0.0004 * h * h)) * np.exp(-tt * (1.2 + h * 0.9))
    att = np.minimum(1, tt / 0.004)
    return s * att * vel

def fft_conv(x, ir):
    n = len(x) + len(ir)
    return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[:len(x)]

def lowpass(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / cutoff) ** 4), len(x))

def make_music(m, seconds, path):
    rng = np.random.default_rng(m["seed"])
    n = int((seconds + 0.5) * SR); mix = np.zeros(n)
    beat = 60 / m["bpm"]; bar = beat * 4
    chords = m["chords"].split()
    t, k = 0.0, 0
    while t < seconds:
        notes = chord_notes(chords[k % len(chords)])
        # soft pad chord on the downbeat
        for nn in notes[:4]:
            s = piano(hz(nn), bar + 1.5, 0.10)
            i0 = int(t * SR); mix[i0:i0 + len(s)] += s[:n - i0]
        # arpeggio, eighth notes with human timing
        pattern = [2, 3, 4, 5, 4, 3, 4, 5]
        for j, pi in enumerate(pattern):
            if rng.random() < 0.15: continue
            tj = t + j * beat / 2 + rng.normal(0, 0.008)
            s = piano(hz(notes[pi]), 2.5, 0.06 + 0.03 * rng.random())
            i0 = int(max(0, tj) * SR)
            if i0 < n: mix[i0:i0 + len(s)] += s[:n - i0]
        t += bar; k += 1
    # reverb: exponentially decaying noise impulse
    ir_n = int(2.8 * SR); irt = np.arange(ir_n) / SR
    ir = rng.standard_normal(ir_n) * np.exp(-irt * 2.2); ir[0] = 0
    ir = lowpass(ir, 4500)
    wet = fft_conv(mix, ir) * 0.06
    music = lowpass(mix * 0.7 + wet, 6000)
    # ocean: brown-ish noise with slow swells timed to the wave period (5.5 s)
    noise = np.cumsum(rng.standard_normal(n)); noise -= np.convolve(noise, np.ones(4000) / 4000, "same")
    noise = lowpass(noise / (np.abs(noise).max() + 1e-9), 900)
    tt = np.arange(n) / SR
    swell = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(2 * np.pi * tt / 5.5 - 1.2)) ** 2
    ocean = noise * swell
    out = music / (np.abs(music).max() + 1e-9) * 0.75 + ocean / (np.abs(ocean).max() + 1e-9) * 0.22
    fade = np.minimum(1, tt / 1.2) * np.minimum(1, (seconds + 0.5 - tt) / 1.5).clip(0, 1)
    out = out * fade
    out = out / (np.abs(out).max() + 1e-9) * 0.89
    st = np.stack([out, np.roll(out, 220) * 0.97], 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())

# ------------------------------------------------------------------ render
def render(name):
    p = PRESETS[name]
    os.makedirs(OUT, exist_ok=True)
    sc = Scene(p)
    txt = text_layer(p["quote"])
    wav = os.path.join(OUT, f"{name}.wav"); make_music(p["music"], p["seconds"], wav)
    mp4 = os.path.join(OUT, f"{name}.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", wav,
                           "-map", "0:v", "-map", "1:a", "-vf", "hqdn3d=2:2:4:4", "-c:v", "libx264", "-preset", "slow", "-crf", "21",
                           "-pix_fmt", "yuv420p", "-af", "volume=2dB,alimiter=limit=0.95", "-c:a", "aac", "-b:a", "192k", "-shortest",
                           "-movflags", "+faststart", mp4], stdin=subprocess.PIPE)
    for i in range(sc.N):
        f = sc.frame(i)
        im = Image.fromarray((f * 255).astype(np.uint8))
        # slow push-in 1.00 -> 1.06
        z = 1 + 0.06 * (i / sc.N)
        cw, ch = W / z, H / z
        x0, y0 = (W - cw) / 2, (H - ch) * 0.55
        im = im.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + cw, y0 + ch))
        a = min(1.0, max(0.0, (i / FPS - 0.3) / 0.6))
        if a > 0:
            t = txt if a >= 1 else Image.fromarray((np.asarray(txt) * np.array([1, 1, 1, a])).astype(np.uint8))
            im = Image.alpha_composite(im.convert("RGBA"), t).convert("RGB")
        ff.stdin.write(im.tobytes())
        if i % 60 == 0:
            print(f"  {name}: frame {i}/{sc.N}", flush=True)
            if i == 60: im.save(os.path.join(OUT, f"{name}_still.jpg"), quality=90)
    ff.stdin.close(); ff.wait()
    os.remove(wav)
    with open(os.path.join(OUT, f"{name}.txt"), "w") as fh:
        fh.write(p["quote"].replace("\n", " ") + "\n\n" + p["tags"] + "\n")
    print("done", mp4)

if __name__ == "__main__":
    names = sys.argv[1:] or list(PRESETS)
    for n in names:
        render(n)
