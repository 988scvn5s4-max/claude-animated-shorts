// Sound design, synthesized with Web Audio (no sample files): voice + wind, ice creaks,
// the crack, splash, underwater rumble, bubbles, heartbeat tied to the BPM counter, kicks, hits.
// Works with both AudioContext (live) and OfflineAudioContext (MP4 render).
export const DUR = 27.0;

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function noiseBuffer(ctx, seconds, brown = false) {
  const r = rng(99), n = Math.ceil(ctx.sampleRate * seconds), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  let last = 0; for (let i = 0; i < n; i++) { const w = r() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
  return b;
}

export function buildAudio(ctx, dest, voiceBuf, t0) {
  const at = s => t0 + s;
  const master = ctx.createDynamicsCompressor();
  master.threshold.value = -14; master.ratio.value = 4; master.attack.value = 0.005; master.release.value = 0.2;
  const out = ctx.createGain(); out.gain.value = 0.9; master.connect(out); out.connect(dest);
  const sfx = ctx.createGain(); sfx.gain.value = 0.7; sfx.connect(master);
  // everything except the voice goes through a lowpass that closes underwater
  const muffle = ctx.createBiquadFilter(); muffle.type = 'lowpass'; muffle.frequency.value = 18000; muffle.connect(sfx);
  muffle.frequency.setValueAtTime(18000, at(2.85)); muffle.frequency.exponentialRampToValueAtTime(500, at(3.1));
  muffle.frequency.setValueAtTime(500, at(6.55)); muffle.frequency.exponentialRampToValueAtTime(18000, at(6.75));

  const white = noiseBuffer(ctx, 4), brown = noiseBuffer(ctx, 4, true);
  function noise(buf, start, stop, { type = 'lowpass', freq = 1000, q = 0.7, gain = 0.3, attack = 0.01, release = 0.2, to = muffle, sweepTo = null, rate = 1 } = {}) {
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = 0;
    g.gain.setValueAtTime(0, at(start)); g.gain.linearRampToValueAtTime(gain, at(start + attack));
    g.gain.setValueAtTime(gain, at(Math.max(start + attack, stop - release))); g.gain.linearRampToValueAtTime(0, at(stop));
    if (sweepTo) { f.frequency.setValueAtTime(freq, at(start)); f.frequency.exponentialRampToValueAtTime(sweepTo, at(stop)); }
    s.connect(f); f.connect(g); g.connect(to); s.start(at(start), (start * 0.37) % 3); s.stop(at(stop + 0.05)); return g;
  }
  function tone(start, dur, f0, f1, { type = 'sine', gain = 0.3, to = muffle, attack = 0.005 } = {}) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, at(start)); o.frequency.exponentialRampToValueAtTime(f1, at(start + dur));
    const g = ctx.createGain(); g.gain.setValueAtTime(0, at(start)); g.gain.linearRampToValueAtTime(gain, at(start + attack));
    g.gain.exponentialRampToValueAtTime(0.0001, at(start + dur)); o.connect(g); g.connect(to); o.start(at(start)); o.stop(at(start + dur + 0.05));
  }
  const hit = (s, g = 0.6) => { tone(s, 1.2, 90, 32, { gain: g }); noise(brown, s, s + 0.5, { freq: 300, gain: g * 0.6, attack: 0.003, release: 0.45 }); };

  // ambience: wind above water
  const wind = noise(white, 0, DUR, { type: 'bandpass', freq: 500, q: 0.5, gain: 0.16, attack: 0.3, release: 1.5 });
  wind.gain.setValueAtTime(0.16, at(2.8)); wind.gain.linearRampToValueAtTime(0.02, at(3.0));
  wind.gain.setValueAtTime(0.02, at(6.6)); wind.gain.linearRampToValueAtTime(0.14, at(6.9));
  // footsteps crunching on snow
  [0.15, 0.78, 1.42, 2.08].forEach(s => noise(white, s, s + 0.16, { type: 'bandpass', freq: 2600, q: 1.2, gain: 0.35, attack: 0.004, release: 0.14 }));
  // thin-ice "zing" creaks before the break (the real sound of ice under stress)
  [[0.55, 0.25], [1.25, 0.35], [1.95, 0.45]].forEach(([s, g]) => {
    tone(s, 0.5, 2400, 300, { type: 'triangle', gain: g * 0.35 }); noise(white, s, s + 0.06, { type: 'highpass', freq: 3000, gain: g, attack: 0.002, release: 0.05 }); });
  // the crack
  noise(white, 2.62, 2.9, { type: 'highpass', freq: 1500, gain: 0.9, attack: 0.002, release: 0.25 });
  tone(2.62, 0.7, 1800, 120, { type: 'sawtooth', gain: 0.18 });
  hit(2.62, 0.9);
  // splash + plunge
  noise(white, 2.92, 3.9, { freq: 6000, gain: 0.8, attack: 0.01, release: 0.9, sweepTo: 300, to: sfx });
  noise(brown, 2.92, 3.6, { freq: 200, gain: 0.6, attack: 0.01, release: 0.6, to: sfx });
  // underwater rumble + bubbles
  noise(brown, 2.95, 6.7, { freq: 260, gain: 0.55, attack: 0.15, release: 0.25, to: sfx });
  const r = rng(4);
  for (let i = 0; i < 46; i++) { const s = 3.0 + r() * 3.5; tone(s, 0.08 + r() * 0.06, 300 + r() * 300, 900 + r() * 800, { gain: 0.07, to: sfx }); }
  for (let i = 0; i < 40; i++) { const s = 5.55 + r() * 0.45; tone(s, 0.07, 250 + r() * 300, 800 + r() * 900, { gain: 0.09, to: sfx }); } // the gasp
  // surfacing: gasp + water
  noise(white, 6.62, 6.95, { type: 'bandpass', freq: 1400, q: 0.8, gain: 0.5, attack: 0.02, release: 0.25, to: sfx });
  noise(white, 6.6, 17.6, { freq: 700, gain: 0.12, attack: 0.3, release: 0.5, rate: 0.8 }); // lapping water
  // turn around: riser into a hit
  noise(white, 8.9, 10.2, { type: 'bandpass', freq: 400, q: 2, gain: 0.18, attack: 1.2, release: 0.05, sweepTo: 3000 });
  hit(10.2, 0.45);
  // arms slap onto the ice
  [13.75, 13.85].forEach(s => noise(white, s, s + 0.12, { freq: 2500, gain: 0.45, attack: 0.002, release: 0.1 }));
  // kicks
  for (let k = 0; k < 5; k++) { const s = 15.0 + k * 0.38; noise(white, s, s + 0.3, { type: 'bandpass', freq: 1100, q: 0.6, gain: 0.35, attack: 0.01, release: 0.25 }); }
  // pull: effort whoosh + hit, then scrape while rolling
  noise(white, 16.85, 17.4, { type: 'bandpass', freq: 600, q: 1, gain: 0.3, attack: 0.3, release: 0.1, sweepTo: 1800 });
  hit(17.2, 0.5);
  noise(white, 17.7, 19.1, { type: 'bandpass', freq: 3200, q: 1.5, gain: 0.15, attack: 0.1, release: 0.3 });
  // end card hit + pad
  hit(23.9, 0.55);
  [110, 164.8, 220].forEach(f => { const o = ctx.createOscillator(); o.frequency.value = f; const g = ctx.createGain(); g.gain.setValueAtTime(0, at(19.6));
    g.gain.linearRampToValueAtTime(0.035, at(21)); g.gain.setValueAtTime(0.035, at(25.5)); g.gain.linearRampToValueAtTime(0, at(DUR));
    o.connect(g); g.connect(sfx); o.start(at(19.6)); o.stop(at(DUR)); });

  // heartbeat following the on-screen BPM counter
  const keys = [[0, 96], [2.5, 114], [2.9, 150], [3.6, 176], [5.6, 186], [7, 178], [10.2, 150], [13.6, 146], [16.9, 172], [19.1, 162], [23.8, 124], [27, 118]];
  const bpm = t => { for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i];
    let k = (t - a) / (b - a); k = k * k * (3 - 2 * k); return va + (vb - va) * k; } return 118; };
  const hbGain = t => t < 2.6 ? 0.25 : t < 10.2 ? 0.6 : t < 19.1 ? 0.45 : 0.3;
  for (let t = 0.05; t < DUR - 0.5; t += 60 / bpm(t)) {
    tone(t, 0.16, 70, 38, { gain: hbGain(t), to: sfx, attack: 0.008 });
    tone(t + 0.15, 0.13, 60, 36, { gain: hbGain(t) * 0.65, to: sfx, attack: 0.008 });
  }

  // voice on top (not muffled)
  const v = ctx.createBufferSource(); v.buffer = voiceBuf; const vg = ctx.createGain(); vg.gain.value = 1.15;
  v.connect(vg); vg.connect(master); v.start(at(0));
}
