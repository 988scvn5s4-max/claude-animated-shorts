// Shared synthesized sound design (Web Audio, no sample files). Times are seconds from the video start.
// S.world: ambience/foley (goes through S.ears lowpass), S.fx: stingers, S.verb: big dark reverb.
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function makeSfx(ctx, out, t0) {
  const at = s => t0 + Math.max(0, s);
  const noiseBuf = (sec, brown) => { const r = rng(brown ? 98 : 99), n = Math.ceil(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    let last = 0; for (let i = 0; i < n; i++) { const w = r() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; } return b; };
  const white = noiseBuf(4, false), brown = noiseBuf(4, true);
  // reverb impulse
  const ir = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate); { const r = rng(5);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / d.length, 3); } }
  const verbIn = ctx.createConvolver(); verbIn.buffer = ir; const verbG = ctx.createGain(); verbG.gain.value = 0.5; verbIn.connect(verbG); verbG.connect(out);
  const ears = ctx.createBiquadFilter(); ears.type = 'lowpass'; ears.frequency.value = 16000;
  const world = ctx.createGain(); world.gain.value = 0.75; ears.connect(world); world.connect(out);
  const fx = ctx.createGain(); fx.gain.value = 0.75; fx.connect(out);
  const S = { ctx, at, white, brown, ears, world, fx, verb: verbIn, r: rng(4) };

  S.noise = (start, stop, { brown: br = false, type = 'lowpass', freq = 1000, q = 0.7, gain = 0.3, attack = 0.01, release = 0.2, to = ears, sweepTo = null, rate = 1, send = 0 } = {}) => {
    const s = ctx.createBufferSource(); s.buffer = br ? brown : white; s.loop = true; s.playbackRate.value = rate;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = 0;
    g.gain.setValueAtTime(0, at(start)); g.gain.linearRampToValueAtTime(gain, at(start + attack));
    g.gain.setValueAtTime(gain, at(Math.max(start + attack, stop - release))); g.gain.linearRampToValueAtTime(0, at(stop));
    if (sweepTo) { f.frequency.setValueAtTime(freq, at(start)); f.frequency.exponentialRampToValueAtTime(sweepTo, at(stop)); }
    s.connect(f); f.connect(g); g.connect(to); if (send) { const sg = ctx.createGain(); sg.gain.value = send; g.connect(sg); sg.connect(verbIn); }
    s.start(at(start), (start * 0.37) % 3); s.stop(at(stop + 0.05)); return g;
  };
  S.tone = (start, dur, f0, f1 = f0, { type = 'sine', gain = 0.3, to = ears, attack = 0.005, send = 0 } = {}) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, at(start)); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), at(start + dur));
    const g = ctx.createGain(); g.gain.setValueAtTime(0, at(start)); g.gain.linearRampToValueAtTime(gain, at(start + attack));
    g.gain.exponentialRampToValueAtTime(0.0001, at(start + dur)); o.connect(g); g.connect(to);
    if (send) { const sg = ctx.createGain(); sg.gain.value = send; g.connect(sg); sg.connect(verbIn); }
    o.start(at(start)); o.stop(at(start + dur + 0.05)); return g;
  };
  /** sustained chord / drone */
  S.pad = (freqs, start, stop, gain, { type = 'sine', lp = 900, to = fx, fade = 1.5, send = 0.3 } = {}) => {
    freqs.forEach((f, i) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = (i % 2 ? 7 : -7);
      const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = lp;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, at(start)); g.gain.linearRampToValueAtTime(gain, at(start + fade));
      g.gain.setValueAtTime(gain, at(Math.max(start + fade, stop - fade * 0.6))); g.gain.linearRampToValueAtTime(0, at(stop));
      o.connect(l); l.connect(g); g.connect(to); if (send) { const sg = ctx.createGain(); sg.gain.value = send; g.connect(sg); sg.connect(verbIn); }
      o.start(at(start)); o.stop(at(stop + 0.05)); });
  };
  /** low cinematic impact */
  S.hit = (s, g = 0.6) => { S.tone(s, 1.4, 95, 30, { gain: g, to: fx, send: 0.4 }); S.noise(s, s + 0.5, { brown: true, freq: 300, gain: g * 0.6, attack: 0.003, release: 0.45, to: fx }); };
  /** rising noise + tone into time `end` */
  S.riser = (start, end, g = 0.2) => { S.noise(start, end, { type: 'bandpass', freq: 300, q: 2, gain: g, attack: (end - start) * 0.9, release: 0.02, sweepTo: 4000, to: fx });
    S.tone(start, end - start, 110, 440, { gain: g * 0.4, to: fx, type: 'triangle', attack: (end - start) * 0.8 }); };
  /** heartbeat between start and stop; bpm can be a number or function of time */
  S.heart = (start, stop, bpm = 80, g = 0.35) => { for (let t = start; t < stop;) { const b = typeof bpm === 'function' ? bpm(t) : bpm;
    S.tone(t, 0.16, 70, 38, { gain: g, to: fx, attack: 0.008 }); S.tone(t + 0.15, 0.13, 60, 36, { gain: g * 0.65, to: fx, attack: 0.008 }); t += 60 / b; } };
  /** footstep: hard (heels/concrete), soft (street), wood (creaky floor) */
  S.step = (s, kind = 'hard', g = 0.4) => {
    if (kind === 'hard') { S.noise(s, s + 0.06, { type: 'bandpass', freq: 2600, q: 1.2, gain: g, attack: 0.002, release: 0.05, send: 0.3 }); S.tone(s, 0.12, 120, 60, { gain: g * 0.5, send: 0.2 }); }
    else if (kind === 'wood') { S.noise(s, s + 0.1, { type: 'bandpass', freq: 700, q: 2, gain: g, attack: 0.004, release: 0.08, send: 0.3 }); }
    else S.noise(s, s + 0.08, { type: 'bandpass', freq: 1500 + S.r() * 800, q: 1.5, gain: g, attack: 0.003, release: 0.06 });
  };
  /** creak (door, floorboard) */
  S.creak = (s, dur = 0.8, g = 0.25, f = 380) => { const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f, at(s)); o.frequency.linearRampToValueAtTime(f * 0.7, at(s + dur));
    const am = ctx.createOscillator(); am.frequency.value = 28; const ag = ctx.createGain(); ag.gain.value = 0.5;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 3;
    const g2 = ctx.createGain(); g2.gain.setValueAtTime(0, at(s)); g2.gain.linearRampToValueAtTime(g, at(s + 0.05)); g2.gain.setValueAtTime(g, at(s + dur - 0.1)); g2.gain.linearRampToValueAtTime(0, at(s + dur));
    am.connect(ag); ag.connect(g2.gain); o.connect(bp); bp.connect(g2); g2.connect(ears); const sg = ctx.createGain(); sg.gain.value = 0.4; g2.connect(sg); sg.connect(verbIn);
    o.start(at(s)); am.start(at(s)); o.stop(at(s + dur + 0.05)); am.stop(at(s + dur + 0.05)); };
  /** whispery breath / voice-like noise (creepy) */
  S.whisper = (s, dur, g = 0.12) => { S.noise(s, s + dur, { type: 'bandpass', freq: 2200, q: 4, gain: g, attack: dur * 0.3, release: dur * 0.5, send: 0.8, rate: 0.9 });
    S.noise(s, s + dur, { type: 'bandpass', freq: 900, q: 6, gain: g * 0.7, attack: dur * 0.4, release: dur * 0.4, send: 0.8 }); };
  /** music box / glockenspiel note sequence */
  S.bells = (s, notes, step = 0.35, g = 0.08) => notes.forEach((f, i) => { if (f) { S.tone(s + i * step, 1.6, f, f, { gain: g, to: fx, attack: 0.004, send: 0.5 });
    S.tone(s + i * step, 0.8, f * 3.01, f * 3.01, { gain: g * 0.25, to: fx, attack: 0.002 }); } });
  /** muffle the world (e.g. eyes closed, hiding) between a and b */
  S.muffle = (a, b, f = 600) => { ears.frequency.setValueAtTime(16000, at(a)); ears.frequency.exponentialRampToValueAtTime(f, at(a + 0.3));
    ears.frequency.setValueAtTime(f, at(b)); ears.frequency.exponentialRampToValueAtTime(16000, at(b + 0.3)); };
  /** silence everything except the voice at time s (freeze moments) */
  S.cut = (s, back = null) => { [world, fx, verbG].forEach(g => { g.gain.setValueAtTime(g.gain.value, at(s - 0.01)); g.gain.linearRampToValueAtTime(0, at(s + 0.02));
    if (back) { g.gain.setValueAtTime(0, at(back)); g.gain.linearRampToValueAtTime(g === verbG ? 0.5 : 0.75, at(back + 0.05)); } }); };
  return S;
}
