// POV: Strasbourg 1518, the dancing plague.
import { boot, THREE, clamp, lerp, ss, sss, rng, kick, track, sortKeys, canvasTex, glow, std, box, person, particles } from '../shorts-lib/engine.js';

const DANCER_COLORS = ['#7a3b2a', '#4a5a3a', '#6a5a3a', '#3a4a6a', '#5a2a3a', '#7a6a4a', '#4a3a2a', '#6a3a4a', '#3a5a5a'];

boot({
  title: 'POV: <span class="red">Strasbourg</span>, 1518',
  endHTML: `<div class="tag">TRUE STORY</div>
    <div class="q">Would you be able to <span class="red">stop</span>?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>YES</div><div><b>&#128172;</b>NO</div></div>
    <div class="fact">In 1518 the city really hired musicians and built a stage to "cure" the dancers. To this day, nobody knows for sure what caused it.</div>
    <div class="follow">Follow for more true stories</div>`,
  exposure: 1.35,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    scene.background = new THREE.Color('#1a1426'); scene.fog = new THREE.Fog('#2a1d2a', 10, 70);
    scene.add(new THREE.HemisphereLight('#8a7aaa', '#3a2a1a', 1.5));
    const fill = new THREE.PointLight('#ffb070', 6, 9, 1.2); scene.add(fill);
    const moon = new THREE.DirectionalLight('#9aa6ff', 0.35); moon.position.set(-10, 20, -5); scene.add(moon);

    // cobblestones
    const r = rng(2);
    const cobble = canvasTex(512, 512, (g, w) => { g.fillStyle = '#3a332e'; g.fillRect(0, 0, w, w);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const c = 70 + r() * 40; g.fillStyle = `rgb(${c},${c * 0.9},${c * 0.8})`;
        g.beginPath(); g.ellipse(x * 32 + 16 + (y % 2) * 16, y * 32 + 16, 13 + r() * 2, 12 + r() * 2, r(), 0, 7); g.fill(); } }, [30, 30]);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: cobble, roughness: 0.9 }));
    ground.rotation.x = -Math.PI / 2; scene.add(ground);

    // timber-frame houses around the square
    const frameTex = (wall) => canvasTex(256, 512, (g, w, h) => { g.fillStyle = wall; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2416'; g.lineWidth = 14;
      for (let y = 0; y <= h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      for (let x = 0; x <= w; x += 85) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      g.beginPath(); g.moveTo(0, 128); g.lineTo(85, 256); g.moveTo(170, 256); g.lineTo(256, 128); g.stroke();
      for (let y = 30; y < h; y += 128) for (const x of [20, 105, 190]) { g.fillStyle = r() < 0.45 ? '#ffb85a' : '#1a1410'; g.fillRect(x, y + 20, 45, 55); } });
    const walls = ['#d9c8a0', '#cdb68a', '#e0d2b0', '#c9a97f'];
    function house(x, z, rotY, w = 6, h = 9) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), new THREE.MeshStandardMaterial({ map: frameTex(walls[Math.floor(r() * 4)]), roughness: 0.9, emissive: '#2a1500', emissiveIntensity: 0.25 }));
      body.material.map.repeat.set(w / 6, h / 9); body.position.y = h / 2; g.add(body);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 5, 4), std('#5a2a1e', { flatShading: true })); roof.position.y = h + 2.5; roof.rotation.y = Math.PI / 4; roof.scale.z = 0.75; g.add(roof);
      g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g); return g;
    }
    for (let i = -4; i <= 4; i++) { house(i * 6.4, -22, 0, 6, 8 + r() * 4); house(i * 6.4, 18, Math.PI, 6, 8 + r() * 4); }
    for (let i = -2; i <= 2; i++) { house(-24, i * 6.4 - 2, Math.PI / 2, 6, 8 + r() * 3); house(24, i * 6.4 - 2, -Math.PI / 2, 6, 8 + r() * 3); }
    // cathedral spire behind the houses
    { const g = new THREE.Group(); const m = std('#7a5a5a', { flatShading: true });
      box(10, 30, 10, m, 0, 15, 0, g); box(5, 14, 5, m, 0, 37, 0, g); const sp = new THREE.Mesh(new THREE.ConeGeometry(3, 18, 8), m); sp.position.y = 53; g.add(sp);
      g.position.set(8, 0, -45); scene.add(g); }
    // town hall balcony with the council
    const council = [];
    { const g = new THREE.Group(); box(7, 0.3, 1.5, '#3a2a1e', 0, 4.2, 1, g); box(7, 0.8, 0.1, '#3a2a1e', 0, 4.7, 1.7, g);
      for (let i = 0; i < 3; i++) { const p = person({ shirt: ['#2a1a3a', '#4a1010', '#1a2a1a'][i], pants: '#111', hair: '#bbb', skin: '#e0b394', h: 1.0, dress: true });
        p.position.set(-2 + i * 2, 4.35, 0.8); g.add(p); council.push(p); }
      g.position.set(-14, 0, -18.9); scene.add(g); }
    // torches
    const torches = [[-6, -8], [6, -8], [-9, 2], [9, 2], [0, -14], [-4, 10], [4, 10]].map(([x, z], i) => {
      const g = new THREE.Group(); box(0.12, 2.4, 0.12, '#2a1a10', 0, 1.2, 0, g); const f = glow('#ff9a3a', 1.4, 1.8, 0.9); f.position.y = 2.6; g.add(f);
      const core = glow('#fff0b0', 0.4, 0.6, 1); core.position.y = 2.5; g.add(core);
      const l = new THREE.PointLight('#ff8a30', 9, 14, 1.6); l.position.y = 2.6; g.add(l); g.position.set(x, 0, z); g.userData = { f, l, ph: i * 1.7 }; scene.add(g); return g; });
    // stage with drummers
    const stage = new THREE.Group(); box(7, 1, 4, '#5a3a22', 0, 0.5, 0, stage);
    const drummers = [];
    for (let i = 0; i < 3; i++) { const p = person({ shirt: ['#8a2a1a', '#2a4a8a', '#6a6a2a'][i], pants: '#2a2a2a', skin: '#e0b394', hair: '#3a2a1a' });
      p.position.set(-2 + i * 2, 1, 0.2); stage.add(p); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.5, 16), std('#b08a5a')); d.position.set(-2 + i * 2, 1.85, 0.75); stage.add(d); drummers.push(p); }
    stage.position.set(0, 0, -14.5); scene.add(stage);

    // dancers: index 0 = Frau Troffea, 1 = your neighbour, then the crowd
    const N = 95, dancers = [];
    for (let i = 0; i < N; i++) {
      const p = person({ shirt: i === 0 ? '#7a1f2a' : DANCER_COLORS[i % DANCER_COLORS.length], pants: ['#3a2a1a', '#2a2a2a', '#4a3a2a'][i % 3], dress: i === 0 || r() < 0.5,
        skin: ['#e8c0a0', '#d9a787', '#c48a62'][Math.floor(r() * 3)], hair: ['#3a2410', '#1a120a', '#7a5a2a', '#aaa'][Math.floor(r() * 4)], longHair: i === 0 || r() < 0.4, h: 0.9 + r() * 0.15, shoes: '#2a1a10' });
      let x, z; if (i === 0) { x = 0; z = -3.2; } else if (i === 1) { x = 1.6; z = -3.8; }
      else if (i < 8) { x = 2.2 + (i % 3) * 0.9; z = -1.9 - Math.floor((i - 2) / 3) * 1.0; }  // the ones that collapse
      else { const ring = i < 30 ? 1 : 2, a = r() * Math.PI * 2, d = ring === 1 ? 2.5 + r() * 4 : 5 + r() * 8; x = Math.cos(a) * d; z = -5 + Math.sin(a) * d * 0.8; if (z > 1.5) z = 1.5 - r() * 2; }
      p.position.set(x, 0, z); p.userData.home = new THREE.Vector3(x, 0, z); p.userData.seed = r() * 10; p.userData.order = i;
      p.rotation.y = Math.atan2(-x, 4 - z) + (r() - 0.5);
      scene.add(p); dancers.push(p);
    }
    // blood stains on the cobbles near the first dancers (shown from "feet are bleeding")
    const stains = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.08 + r() * 0.1, 10), new THREE.MeshBasicMaterial({ color: '#5a0505', transparent: true, opacity: 0.85 }));
      m.rotation.x = -Math.PI / 2; m.position.set((r() - 0.5) * 3, 0.005, -3.2 + (r() - 0.5) * 2); scene.add(m); stains.push(m); }
    // your own feet (camera-relative, on the ground)
    const feet = new THREE.Group(); const fL = box(0.13, 0.09, 0.3, '#2a1a10', -0.13, 0.045, 0, feet), fR = box(0.13, 0.09, 0.3, '#2a1a10', 0.13, 0.045, 0, feet);
    box(0.14, 0.5, 0.15, '#3a3024', -0.13, 0.3, 0.08, feet); const legR = box(0.14, 0.5, 0.15, '#3a3024', 0.13, 0.3, 0.08, feet); scene.add(feet);
    const dust = particles(scene, { n: 500, size: 0.05, color: '#ffcf90', box: 14, height: 5, fall: 0.15, drift: 0.05, opacity: 0.5 });

    // how many dance
    const count = t => Math.round(t < s(5) ? 1 : t < s(6) ? 2 : t < s(11) ? lerp(30, 34, ss(s(6), s(11), t)) : lerp(34, N, ss(s(11), s(11) + 1.5, t)));
    const day = t => t < s(4) ? 1 : t < s(6) ? 6 : t < s(8) ? 9 : t < s(11) ? 14 : Math.round(lerp(30, 38, ss(s(11), END, t)));
    const fallen = t => t < s(12) ? 0 : Math.min(6, Math.floor((t - s(12)) * 3));
    // cut points (white blink) when time jumps
    const CUTS = [s(4) - 0.1, s(6) - 0.1, s(11) - 0.1];

    // camera keys: [time, x, y, z, yaw, pitch, fov]
    const P0 = [0, 1.65, 3.2];
    const CAM = sortKeys([
      [0, 0.4, 1.65, 2.2, 0.08, -0.05, 60], [s(1) - 0.2, 0.2, 1.65, 2.6, 0.02, -0.02, 58],
      [s(1) + 0.4, 0.2, 1.65, 2.8, 0.45, 0.25, 64], [e(1), 0.2, 1.65, 2.8, -0.15, 0.22, 66],                       // look around: cathedral, houses
      [s(2) + 0.3, 0, 1.65, 1.8, 0.0, -0.08, 56], [s(3), 0, 1.65, 0.2, 0.0, 0.02, 42], [e(3), 0, 1.65, -0.6, 0.0, 0.05, 36],      // push into her face
      [s(4) + 0.1, 0.3, 1.65, 1.2, 0.05, -0.06, 54], [s(5), 0.5, 1.65, 1.0, -0.2, -0.05, 54], [e(5), 0.5, 1.65, 1.0, -0.35, -0.05, 52], // neighbour
      [s(6) + 0.1, 0, 2.3, 5.5, 0, -0.12, 66], [e(6), 0, 2.4, 6.2, 0, -0.14, 68],                                   // thirty people
      [s(7) + 0.2, 0.0, 0.9, -0.6, 0, -0.3, 54], [e(7), 0.0, 0.85, -0.9, 0.05, -0.32, 50],                            // bleeding feet
      [s(8) + 0.3, 0.5, 1.65, 0.5, 0.75, 0.32, 50], [e(8), 0.5, 1.65, 0.5, 0.72, 0.3, 44],                         // council balcony
      [s(9) + 0.3, 0, 1.75, -4, 0, 0.05, 56], [e(9), 0, 1.75, -6.5, 0, 0.06, 52], [e(10), 0, 1.8, -5.5, 0.25, 0.0, 62], // stage, drummers
      [s(11) + 0.2, 0, 4.2, 9, 0, -0.32, 70], [e(11), 0, 4.8, 11, 0, -0.34, 72],                                    // hundreds
      [s(12) + 0.3, 1.2, 1.4, 0.4, -0.59, -0.4, 56], [e(12), 1.2, 1.3, 0.1, -0.6, -0.45, 50],                    // collapse
      [s(13) + 0.2, 0, 1.65, 3.2, 0, -1.0, 62], [e(13), 0, 1.65, 3.2, 0, -1.05, 58],                                // your foot
      [s(14), 0, 1.65, 3.2, 0, -0.1, 60], [END, 0, 1.65, 3.0, 0, -0.05, 56],
    ]);

    return (t) => {
      // camera
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const youDance = ss(s(14) - 0.2, END, t);
      y += youDance * 0.06 * Math.abs(Math.sin(t * 7)); const roll = youDance * 0.05 * Math.sin(t * 3.5) + kick(t, s(9) + 0.3, 0.01);
      x += 0.03 * Math.sin(t * 0.7); pitch += 0.01 * Math.sin(t * 1.1);
      for (const c of CUTS) pitch += kick(t, c + 0.1, 0.012);
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ');
      fill.position.set(x + 0.6, y + 0.8, z + 0.4); camera.fov = fov; camera.updateProjectionMatrix();

      // dancers
      const n = count(t), drumOn = t > s(9) + 0.3, tempo = drumOn ? 2.6 : 1.6, fl = fallen(t);
      dancers.forEach((p, i) => {
        p.visible = i < n && Math.hypot(p.userData.home.x - camera.position.x, p.userData.home.z - camera.position.z) > 1.3; if (!p.visible) return;
        const u = p.userData, sd = u.seed, tired = i === 0 ? ss(s(4), s(5), t) : 0;
        const ph = t * tempo * Math.PI + sd;
        const down = i >= 2 && i < 2 + fl ? 1 : 0;           // the ones whose hearts give out
        if (down) { p.rotation.set(-Math.PI / 2, p.rotation.y, 0); p.position.set(u.home.x, 0.15, u.home.z); return; }
        p.rotation.x = 0; p.rotation.z = 0.25 * Math.sin(ph * 0.5) * (1 - tired * 0.5);
        p.position.set(u.home.x + 0.25 * Math.sin(ph * 0.25 + sd), 0.08 * Math.abs(Math.sin(ph)) * (1 - tired * 0.6), u.home.z + 0.2 * Math.cos(ph * 0.21 + sd));
        if (i > 1) p.rotation.y = sd + t * 0.4 * (sd > 5 ? 1 : -1);
        else p.rotation.y = Math.atan2(camera.position.x - p.position.x, camera.position.z - p.position.z) * 0.3 + 0.4 * Math.sin(ph * 0.3);
        u.armL.rotation.x = -2.2 + 0.9 * Math.sin(ph + 1) * (1 - tired * 0.5); u.armR.rotation.x = -2.0 + 0.9 * Math.sin(ph * 1.3) * (1 - tired * 0.5);
        u.armL.rotation.z = -0.4 + 0.3 * Math.sin(ph * 0.7); u.armR.rotation.z = 0.4 - 0.3 * Math.sin(ph * 0.9);
        u.legL.rotation.x = 0.5 * Math.sin(ph); u.legR.rotation.x = -0.5 * Math.sin(ph);
        u.head.rotation.x = 0.3 * Math.sin(ph * 0.5) + (i === 0 ? 0.15 : 0); u.head.rotation.z = 0.35 * Math.sin(ph * 0.33 + sd);
      });
      // the neighbour walks in before joining
      if (t >= s(5) && t < s(5) + 0.8) { const k = (t - s(5)) / 0.8; dancers[1].position.x = lerp(4.5, 1.6, k); }
      stains.forEach((m, i) => m.visible = t > s(7) - 0.1 && i < 4 + Math.floor((t - s(7)) * 6));
      council.forEach((p, i) => { p.userData.armR.rotation.x = t > s(8) && t < s(9) ? -1.2 - 0.4 * Math.sin(t * 3 + i) : 0; });
      stage.visible = t > s(9) - 0.2;
      drummers.forEach((p, i) => { const b = Math.abs(Math.sin((t * 2.6 + i * 0.3) * Math.PI)); p.userData.armL.rotation.x = -1.2 - 0.6 * b; p.userData.armR.rotation.x = -1.2 - 0.6 * (1 - b); });
      torches.forEach(tc => { const fl2 = 0.85 + 0.15 * Math.sin(t * 13 + tc.userData.ph) * Math.sin(t * 7.3 + tc.userData.ph); tc.userData.l.intensity = 9 * fl2; tc.userData.f.scale.set(1.4 * fl2, 1.8 * (2 - fl2), 1); });
      // your feet: tapping at "your own foot is tapping", dancing at the end
      const fx = camera.position.x, fz = camera.position.z - 0.5;
      feet.visible = t > s(13) - 0.3; feet.position.set(fx, 0, fz); feet.rotation.y = camera.rotation.y;
      const tap = Math.max(0, Math.sin(t * 2.6 * Math.PI)); fR.position.y = 0.045 + 0.05 * tap * ss(s(13) + 0.6, s(13) + 1, t); fR.rotation.x = -0.35 * tap * ss(s(13) + 0.6, s(13) + 1, t);
      legR.rotation.x = fR.rotation.x * 0.3;
      fL.position.y = 0.045 + 0.06 * youDance * Math.max(0, Math.sin(t * 2.6 * Math.PI + Math.PI));
      dust.userData.update(t, camera.position.x, camera.position.z - 3);

      // HUD
      ui.label(`DAY ${day(t)}`);
      ui.counter(`${n} DANCING`, n > 30 ? 'red' : '');
      ui.pop(1 + 0.3 * Math.max(...[s(5), s(6), s(11)].map(c => t >= c ? Math.exp(-(t - c) * 6) : 0)));
      ui.set('flash', Math.max(...CUTS.map(c => t >= c ? 0.85 * Math.exp(-(t - c) * 9) : 0)));
      ui.set('redflash', t > s(7) && t < e(7) + 0.5 ? 0.12 : 0);
    };
  },
  sfx(S, { s, e, END }) {
    // night square: crowd murmur, torch crackle, a church bell
    S.noise(0, END, { type: 'bandpass', freq: 450, q: 0.6, gain: 0.08, attack: 1, release: 0.5 });
    for (let t = 0; t < END; t += 0.05 + S.r() * 0.15) S.noise(t, t + 0.02, { type: 'highpass', freq: 3000, gain: 0.03 + S.r() * 0.04, attack: 0.002, release: 0.015 });
    [s(1), s(1) + 1.6].forEach(b => [1, 2.76, 5.4].forEach((m, i) => S.tone(b, 4 - i, 110 * m, 110 * m, { gain: 0.12 / (i + 1), to: S.fx, send: 0.8 })));
    // shuffling feet: one dancer, then many
    for (let t = 0.2; t < END; t += 0.31) { const many = t > s(6) ? (t > s(11) ? 5 : 3) : 1;
      for (let k = 0; k < many; k++) S.step(t + S.r() * 0.15, 'soft', 0.12 + 0.05 * many); }
    // eerie drone that grows with the crowd
    S.pad([55, 82.4], 0, END, 0.05, { type: 'sawtooth', lp: 400 });
    S.pad([110, 130.8, 164.8], s(6), END, 0.03, { type: 'triangle', lp: 1200 });
    // drums + a sick fiddle once the council "prescribes" music
    for (let t = s(9) + 0.3, i = 0; t < s(12) + 1; t += 60 / 156, i++) { S.tone(t, 0.25, 140, 55, { gain: i % 4 === 0 ? 0.45 : 0.25, to: S.fx, send: 0.2 });
      if (i % 2) S.noise(t, t + 0.05, { type: 'bandpass', freq: 2000, gain: 0.12, attack: 0.002, release: 0.04 }); }
    { const notes = [293.7, 311.1, 370, 293.7, 440, 415.3, 370, 311.1]; const ctx = S.ctx;
      notes.concat(notes, notes).forEach((f, i) => { const st = s(9) + 0.6 + i * 0.385; if (st > s(12) + 0.8) return; const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
        const vib = ctx.createOscillator(); vib.frequency.value = 6; const vg = ctx.createGain(); vg.gain.value = 6; vib.connect(vg); vg.connect(o.frequency);
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; const g = ctx.createGain();
        g.gain.setValueAtTime(0, S.at(st)); g.gain.linearRampToValueAtTime(0.04, S.at(st + 0.05)); g.gain.linearRampToValueAtTime(0, S.at(st + 0.38));
        o.connect(lp); lp.connect(g); g.connect(S.fx); const sg = ctx.createGain(); sg.gain.value = 0.3; g.connect(sg); sg.connect(S.verb);
        o.start(S.at(st)); vib.start(S.at(st)); o.stop(S.at(st + 0.4)); vib.stop(S.at(st + 0.4)); }); }
    // time jumps, the crowd, the collapse
    [s(4), s(6), s(11)].forEach(c => { S.hit(c - 0.1, 0.4); S.noise(c - 0.6, c - 0.1, { type: 'bandpass', freq: 400, gain: 0.15, attack: 0.45, release: 0.02, sweepTo: 3000, to: S.fx }); });
    S.heart(s(12), e(12) + 0.4, 150, 0.4); S.hit(e(12) + 0.4, 0.5); S.cut(e(12) + 0.45, s(13) - 0.1);
    // your foot tapping in the silence, then you start dancing
    for (let t = s(13) + 0.6; t < END; t += 1 / 1.3) S.noise(t, t + 0.05, { type: 'bandpass', freq: 900, q: 2, gain: 0.35, attack: 0.002, release: 0.04, to: S.fx, send: 0.4 });
    S.riser(s(14) - 0.6, END, 0.15); S.hit(END, 0.6);
  },
});
