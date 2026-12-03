// Sound design, synthesized with Web Audio (no sample files). Works live (AudioContext) and offline (MP4 render).
// SLOW stretches every scene time (seconds below are written at the original pace)
export const SLOW = 1.2;
export const DUR = 46.0 * SLOW;

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function noiseBuffer(ctx, seconds, brown = false) {
  const r = rng(99), n = Math.ceil(ctx.sampleRate * seconds), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  let last = 0; for (let i = 0; i < n; i++) { const w = r() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
  return b;
}

export function buildAudio(ctx, dest, voiceBuf, t0) {
  const at = s => t0 + s * SLOW;
  const master = ctx.createDynamicsCompressor();
  master.threshold.value = -14; master.ratio.value = 4; master.attack.value = 0.005; master.release.value = 0.2;
  master.connect(dest);
  // world sounds go through "ears": muffled while your eyes are closed, cut dead on the freeze frame
  const ears = ctx.createBiquadFilter(); ears.type = 'lowpass'; ears.frequency.value = 16000;
  ears.frequency.setValueAtTime(16000, at(19.7)); ears.frequency.exponentialRampToValueAtTime(700, at(20.2));
  ears.frequency.setValueAtTime(700, at(20.9)); ears.frequency.exponentialRampToValueAtTime(16000, at(21.4));
  const world = ctx.createGain(); world.gain.value = 0.75; ears.connect(world); world.connect(master);
  world.gain.setValueAtTime(0.75, at(43.55)); world.gain.linearRampToValueAtTime(0, at(43.58)); // silence on the freeze
  const fx = ctx.createGain(); fx.gain.value = 0.75; fx.connect(master); // stingers, not muffled

  const white = noiseBuffer(ctx, 4), brown = noiseBuffer(ctx, 4, true);
  function noise(buf, start, stop, { type = 'lowpass', freq = 1000, q = 0.7, gain = 0.3, attack = 0.01, release = 0.2, to = ears, sweepTo = null, rate = 1 } = {}) {
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = 0;
    g.gain.setValueAtTime(0, at(start)); g.gain.linearRampToValueAtTime(gain, at(start + attack));
    g.gain.setValueAtTime(gain, at(Math.max(start + attack, stop - release))); g.gain.linearRampToValueAtTime(0, at(stop));
    if (sweepTo) { f.frequency.setValueAtTime(freq, at(start)); f.frequency.exponentialRampToValueAtTime(sweepTo, at(stop)); }
    s.connect(f); f.connect(g); g.connect(to); s.start(at(start), (start * 0.37) % 3); s.stop(at(stop + 0.05)); return g;
  }
  function tone(start, dur, f0, f1, { type = 'sine', gain = 0.3, to = ears, attack = 0.005 } = {}) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, at(start)); o.frequency.exponentialRampToValueAtTime(f1, at(start + dur));
    const g = ctx.createGain(); g.gain.setValueAtTime(0, at(start)); g.gain.linearRampToValueAtTime(gain, at(start + attack));
    g.gain.exponentialRampToValueAtTime(0.0001, at(start + dur)); o.connect(g); g.connect(to); o.start(at(start)); o.stop(at(start + dur + 0.05));
  }
  function pad(freqs, start, stop, gain, to = fx, type = 'sine') {
    freqs.forEach((f, i) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = (i % 2 ? 6 : -6);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, at(start)); g.gain.linearRampToValueAtTime(gain, at(start + 1.5));
      g.gain.setValueAtTime(gain, at(Math.max(start + 1.5, stop - 0.8))); g.gain.linearRampToValueAtTime(0, at(stop));
      o.connect(lp); lp.connect(g); g.connect(to); o.start(at(start)); o.stop(at(stop + 0.05)); });
  }
  const hit = (s, g = 0.6, to = fx) => { tone(s, 1.3, 95, 30, { gain: g, to }); noise(brown, s, s + 0.5, { freq: 300, gain: g * 0.6, attack: 0.003, release: 0.45, to }); };
  const r = rng(4);

  // city at night: traffic rumble, wind, a distant siren
  noise(brown, 0, 43.6, { freq: 220, gain: 0.35, attack: 0.5, release: 0.3 });
  noise(white, 0, 43.6, { type: 'bandpass', freq: 520, q: 0.5, gain: 0.12, attack: 0.5, release: 0.3 });
  [[1.2, 2.6], [6.0, 2.2], [14.8, 2.4], [24.5, 2.8]].forEach(([s, d]) => noise(white, s, s + d, { type: 'bandpass', freq: 300, q: 0.8, gain: 0.22, attack: d * 0.5, release: d * 0.5, sweepTo: 900 }));
  { const o = ctx.createOscillator(); o.type = 'triangle'; const lfo = ctx.createOscillator(); lfo.frequency.value = 0.6; const lg = ctx.createGain(); lg.gain.value = 90;
    lfo.connect(lg); lg.connect(o.frequency); o.frequency.value = 760; const g = ctx.createGain(); g.gain.setValueAtTime(0, at(3)); g.gain.linearRampToValueAtTime(0.02, at(5));
    g.gain.linearRampToValueAtTime(0, at(12)); o.connect(g); g.connect(ears); o.start(at(3)); lfo.start(at(3)); o.stop(at(12.1)); lfo.stop(at(12.1)); }
  // crowd footsteps (3x faster in the time-lapse); the street empties while your eyes are closed
  for (let t = 0.05; t < 19.7;) { const fast = t > 7.5 && t < 9.7; const n = 1 + Math.floor(r() * 2);
    for (let k = 0; k < n; k++) { const s = t + r() * 0.1; noise(white, s, s + 0.07, { type: 'bandpass', freq: 1500 + r() * 1500, q: 1.5, gain: 0.12 + r() * 0.15, attack: 0.003, release: 0.06 }); }
    t += (fast ? 0.07 : 0.2) + r() * (fast ? 0.05 : 0.15); }
  // sad pad under the misery
  pad([110, 130.8, 164.8], 0.2, 19.8, 0.035);
  // cold: teeth chatter
  for (let s = 4.6; s < 7.1; s += 0.06 + r() * 0.03) noise(white, s, s + 0.015, { type: 'highpass', freq: 3500, gain: 0.08, attack: 0.002, release: 0.012 });
  // the woman: heels stop... hope chime... phone tap
  for (let s = 9.9; s < 10.7; s += 0.3) noise(white, s, s + 0.05, { type: 'bandpass', freq: 3200, q: 2, gain: 0.35, attack: 0.002, release: 0.04 });
  [523, 659, 784].forEach((f, i) => tone(11.9 + i * 0.09, 1.4, f, f, { gain: 0.06, to: fx, attack: 0.02 }));
  tone(12.8, 0.05, 1800, 1800, { gain: 0.08 }); tone(13.3, 0.05, 1800, 1800, { gain: 0.08 });
  tone(12.85, 0.9, 400, 160, { gain: 0.12, type: 'triangle', to: fx }); // "wah" letdown
  for (let s = 13.9; s < 15.6; s += 0.3) noise(white, s, s + 0.05, { type: 'bandpass', freq: 3200, q: 2, gain: 0.25 * (1 - (s - 13.9) / 2), attack: 0.002, release: 0.04 });
  // hunger: stomach growl
  { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, at(14.5)); o.frequency.linearRampToValueAtTime(55, at(15.6));
    const lfo = ctx.createOscillator(); lfo.frequency.value = 9; const lg = ctx.createGain(); lg.gain.value = 0.5; const g = ctx.createGain(); g.gain.value = 0;
    lfo.connect(lg); lg.connect(g.gain); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
    o.connect(lp); lp.connect(g); g.connect(ears); o.start(at(14.5)); lfo.start(at(14.5)); o.stop(at(15.7)); lfo.stop(at(15.7)); }
  // kick, cup, coin clink, coin rolling, drop into the drain
  noise(brown, 16.1, 16.3, { freq: 500, gain: 0.6, attack: 0.003, release: 0.15 });
  noise(white, 16.12, 16.22, { type: 'bandpass', freq: 1200, q: 2, gain: 0.4, attack: 0.002, release: 0.08 });
  [3100, 4250, 5600].forEach(f => tone(16.18, 0.6, f, f * 0.995, { gain: 0.07 }));
  { const o = ctx.createOscillator(); o.frequency.value = 2400; const am = ctx.createOscillator(); am.frequency.setValueAtTime(6, at(16.3)); am.frequency.linearRampToValueAtTime(22, at(18.85));
    const ag = ctx.createGain(); ag.gain.value = 0.5; const g = ctx.createGain(); g.gain.setValueAtTime(0, at(16.3)); g.gain.linearRampToValueAtTime(0.05, at(16.5));
    g.gain.setValueAtTime(0.05, at(18.7)); g.gain.linearRampToValueAtTime(0, at(18.88)); am.connect(ag); ag.connect(g.gain); o.connect(g); g.connect(ears);
    o.start(at(16.3)); am.start(at(16.3)); o.stop(at(18.95)); am.stop(at(18.95)); }
  [2900, 3900].forEach((f, i) => { tone(18.9 + i * 0.12, 0.5, f, f, { gain: 0.08 }); tone(19.25 + i * 0.1, 0.4, f * 0.9, f * 0.9, { gain: 0.03 }); });
  hit(18.9, 0.55);
  // eyes closed: heartbeat + breathing, then hard heel clicks walking in and stopping
  for (let s = 19.9; s < 21.0; s += 0.85) { tone(s, 0.16, 70, 38, { gain: 0.35, to: fx, attack: 0.008 }); tone(s + 0.15, 0.13, 60, 36, { gain: 0.22, to: fx, attack: 0.008 }); }
  [20.25, 20.62, 21.0, 21.4, 21.72].forEach((s, i) => { noise(white, s, s + 0.06, { type: 'bandpass', freq: 2600, q: 1.2, gain: 0.5 + i * 0.08, attack: 0.002, release: 0.05, to: fx });
    tone(s, 0.12, 120, 60, { gain: 0.25, to: fx }); });
  // mystery drone from the moment he stops, rising to the end
  { [55, 55.6, 82.4].forEach((f, i) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(180, at(21.7)); lp.frequency.linearRampToValueAtTime(700, at(43.5));
      const g = ctx.createGain(); g.gain.setValueAtTime(0, at(21.7)); g.gain.linearRampToValueAtTime(i === 2 ? 0.02 : 0.045, at(24)); g.gain.setValueAtTime(i === 2 ? 0.02 : 0.045, at(43.5));
      g.gain.linearRampToValueAtTime(0, at(43.57)); o.connect(lp); lp.connect(g); g.connect(fx); o.start(at(21.7)); o.stop(at(43.6)); }); }
  hit(24.34, 0.45); // "he says your name"
  for (let s = 24.5; s < 27.4; s += 0.6) { tone(s, 0.16, 70, 38, { gain: 0.3, to: fx, attack: 0.008 }); tone(s + 0.14, 0.13, 60, 36, { gain: 0.2, to: fx, attack: 0.008 }); }
  // wallet leather creak, the golden key
  { const g = noise(white, 27.6, 28.1, { type: 'bandpass', freq: 800, q: 3, gain: 0.25, attack: 0.05, release: 0.15 });
    const lfo = ctx.createOscillator(); lfo.frequency.value = 35; const lg = ctx.createGain(); lg.gain.value = 0.2; lfo.connect(lg); lg.connect(g.gain); lfo.start(at(27.6)); lfo.stop(at(28.1)); }
  [1318.5, 1568, 1975.5, 2637].forEach((f, i) => tone(28.9 + i * 0.08, 2.2, f, f, { gain: 0.07, to: fx, attack: 0.01 }));
  noise(white, 28.9, 30.4, { type: 'highpass', freq: 6000, gain: 0.05, attack: 0.1, release: 1.2, to: fx });
  hit(28.9, 0.4);
  // low pulses under his offer
  for (let s = 30.9; s < 40.6; s += 1.25) tone(s, 0.7, 62, 40, { gain: 0.3, to: fx, attack: 0.01 });
  // 11:59: a single clock tick per second, then the riser into the freeze
  for (let s = 40.8; s < 43.5; s += 1.0) { noise(white, s, s + 0.03, { type: 'bandpass', freq: 2500, q: 4, gain: 0.5, attack: 0.001, release: 0.025, to: fx }); }
  hit(40.8, 0.5);
  noise(white, 41.6, 43.56, { type: 'bandpass', freq: 300, q: 2, gain: 0.25, attack: 1.8, release: 0.02, sweepTo: 4000, to: fx });
  tone(41.6, 1.96, 110, 440, { gain: 0.08, to: fx, type: 'triangle', attack: 1.5 });
  // freeze: silence, then the end-card hit
  hit(43.6, 0.75);

  // voice on top
  const v = ctx.createBufferSource(); v.buffer = voiceBuf; const vg = ctx.createGain(); vg.gain.value = 1.15;
  v.connect(vg); vg.connect(master); v.start(at(0));
}
