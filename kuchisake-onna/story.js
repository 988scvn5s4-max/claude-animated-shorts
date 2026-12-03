// Japanese urban legend: Kuchisake-onna, the slit-mouthed woman. POV, night street.
import { boot, THREE, clamp, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, std, box as _box, person, walkPose, textPlane } from '../shorts-lib/engine.js';
import { addFace, setFace } from '../shorts-lib/faces.js';

boot({
  title: 'She asks: am I <span class="red">pretty</span>?',
  endHTML: `<div class="tag">JAPANESE LEGEND</div>
    <div class="q">What would <span class="red">you</span> answer?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>SO-SO</div><div><b>&#128172;</b>RUN</div></div>
    <div class="fact">In 1979 the rumor of Kuchisake-onna spread so fast across Japan that some schools had children walk home in groups.</div>
    <div class="follow">Follow for more legends</div>`,
  exposure: 1.25,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    scene.background = new THREE.Color('#04050a'); scene.fog = new THREE.Fog('#070912', 8, 34);
    const hemi = new THREE.HemisphereLight('#7080a8', '#1a1a20', 0.6); scene.add(hemi);
    const fill = new THREE.PointLight('#c8d0e8', 0.7, 5, 1.4); camera.add(fill); scene.add(camera);
    const r = rng(14);

    // street along -z (x from -3 to 3), block walls, houses, poles and wires
    const asphalt = canvasTex(512, 512, (g, w) => { g.fillStyle = '#2a2a2e'; g.fillRect(0, 0, w, w); for (let i = 0; i < 5000; i++) { const c = 30 + r() * 30; g.fillStyle = `rgb(${c},${c},${c + 4})`; g.fillRect(r() * w, r() * w, 2, 2); } }, [3, 20]);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 120), new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.6 })); road.rotation.x = -Math.PI / 2; road.position.z = -30; scene.add(road);
    [-2.6, 2.6].forEach(x => { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 80), new THREE.MeshBasicMaterial({ color: '#b8b8b0' })); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.005, -30); l.scale.y = 1.5; scene.add(l); });
    const blockT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#7a7a74'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a5a56'; g.lineWidth = 3;
      for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 32) % 2 * 32; x < w; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } }, [30, 1]);
    [-3.1, 3.1].forEach(x => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 120), new THREE.MeshStandardMaterial({ map: blockT, roughness: 0.9 })); m.position.set(x, 0.7, -30); scene.add(m); });
    for (let z = 31; z > -70; z -= 9) [-1, 1].forEach(sx => { const g = new THREE.Group(); const c = ['#5a5248', '#6a6a62', '#4a4a50'][Math.floor(r() * 3)];
      box(6, 4.5, 7, c, 0, 2.25, 0, g); const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 1.8, 4), std('#2a3038')); roof.rotation.y = Math.PI / 4; roof.position.y = 5.4; g.add(roof);
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.8), new THREE.MeshBasicMaterial({ color: r() < 0.3 ? '#e8c890' : '#101218' })); w.position.set(-sx * 3.01, 3.2, 0); w.rotation.y = -sx * Math.PI / 2; g.add(w);
      g.position.set(sx * 6.6, 0, z); scene.add(g); });
    // utility poles with wires
    const poles = []; for (let z = 36; z > -64; z -= 12) { const x = 2.7; box(0.24, 8, 0.24, '#8a8a84', x, 4, z); box(1.6, 0.1, 0.1, '#6a6a64', x - 0.5, 7.4, z); poles.push(z); }
    for (let i = 0; i < poles.length - 1; i++) [7.35, 7.0].forEach((h, k) => { const a = new THREE.Vector3(2.0 - k * 0.4, h, poles[i]), b = new THREE.Vector3(2.0 - k * 0.4, h, poles[i + 1]);
      const curve = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -0.5, 0)), b);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.012, 4), new THREE.MeshBasicMaterial({ color: '#0a0a0a' })); scene.add(tube); });
    // streetlights
    const lamps = [-2, -14, -26, -38, 9, 20, 31].map((z, i) => { box(0.1, 4.2, 0.1, '#5a5a5a', -2.8, 2.1, z); box(0.9, 0.06, 0.1, '#5a5a5a', -2.4, 4.2, z);
      const head = box(0.4, 0.08, 0.18, new THREE.MeshBasicMaterial({ color: '#f0f0e0' }), -2.0, 4.15, z);
      const l = new THREE.SpotLight('#e8ecd8', 50, 12, 0.75, 0.6, 1.3); l.position.set(-2.0, 4.1, z); l.target.position.set(-1.2, 0, z); scene.add(l, l.target);
      const gl = glow('#e8ecd8', 1.4, 0.8, 0.5); gl.position.set(-2.0, 4.0, z); scene.add(gl); return { l, gl, head, i }; });
    // vending machine
    const vm = new THREE.Group(); box(0.9, 1.8, 0.7, '#d8dce0', 0, 0.9, 0, vm);
    const vmFront = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.0), new THREE.MeshBasicMaterial({ map: canvasTex(150, 200, (g) => { g.fillStyle = '#dff0ff'; g.fillRect(0, 0, 150, 200);
      for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { g.fillStyle = ['#c03030', '#3060c0', '#30a050', '#e0a020', '#8a3aa0'][(x + y) % 5]; g.fillRect(10 + x * 27, 20 + y * 60, 20, 40); } }) }));
    vmFront.position.set(0, 1.15, 0.36); vm.add(vmFront); vm.position.set(2.5, 0, -9); vm.rotation.y = -Math.PI / 2; scene.add(vm);
    const vmL = new THREE.PointLight('#c8e0ff', 5, 6, 1.5); vmL.position.set(1.8, 1.2, -9); scene.add(vmL);

    // ---------- the woman ----------
    const her = person({ face: false, shirt: '#7a1e1e', pants: '#2a1a1a', skin: '#e8d4c4', hair: '#050505', longHair: true, coat: true, h: 1.04, shoes: '#111' });
    addFace(her, 'slit', '#e8d4c4'); scene.add(her);
    const hh = her.userData.head; box(0.06, 0.55, 0.3, '#050505', -0.16, -0.05, -0.02, hh); box(0.06, 0.55, 0.3, '#050505', 0.16, -0.05, -0.02, hh); box(0.3, 0.06, 0.06, '#050505', 0, 0.27, 0.13, hh);
    const mask = new THREE.Group(); hh.add(mask); box(0.25, 0.13, 0.025, '#f2f4f4', 0, 0, 0, mask);
    [-1, 1].forEach(sx => box(0.04, 0.01, 0.01, '#e8eaea', sx * 0.135, 0.02, -0.01, mask));
    // children walking home in a group (1979)
    const kids = []; for (let i = 0; i < 6; i++) { const k = person({ shirt: ['#2a3a6a', '#6a2a2a', '#2a5a3a'][i % 3], pants: '#222', skin: '#e0c0a0', hair: '#111', h: 0.62, hat: false });
      box(0.32, 0.08, 0.32, '#f0d020', 0, 0.33, 0, k.userData.head); box(0.3, 0.32, 0.12, '#a01818', 0, 1.2, -0.2, k); kids.push(k); scene.add(k); }

    // where she is, by time
    const herPos = (t) => {
      if (t < s(1)) return [0.2, -3.0, 0];
      if (t < s(3)) return [99, 0, 0];
      if (t < s(4)) return [-1.0, -27.5, 0];
      if (t < s(10)) return [0.2, lerp(-9.5, -9.2, ss(s(4), s(4) + 0.3, t)), 0];
      if (t < s(11)) { const k = Math.floor((t - s(10)) / 1.3); return [k % 2 ? 0.6 : -0.6, 4 + (t - s(10)) * 3.2 + 1.6, Math.PI]; }
      if (t < s(12)) return [99, 0, 0];
      return [0.2, -9.2, 0];
    };
    const ME = (t) => t < s(2) ? -6 : t < s(4) ? lerp(-2, -6, ss(s(2), s(4), t)) : -7.2;
    const CAM = lookKeys([
      [0, 0.25, 1.68, -1.3, 0.2, 1.72, -3.0, 32], [e(0), 0.22, 1.69, -1.75, 0.2, 1.72, -3.0, 28],              // hook: masked face
      [s(1), 0, 3.0, 6, 0, 1.4, -20, 56], [e(1), 0, 2.6, 3, 0, 1.4, -20, 50],                                   // the street
      [s(2), 0.3, 1.6, 2, 0.3, 1.5, -20, 58], [e(2), 0.3, 1.6, -2.5, 0.3, 1.5, -24, 56],                        // walking home
      [s(3), 0.3, 1.6, -3, -0.8, 1.3, -27.5, 40], [e(3), 0.3, 1.6, -5.5, -0.9, 1.35, -27.5, 24],                // far away, under the lamp
      [s(4) + 0.05, 0.25, 1.6, -7.2, 0.2, 1.55, -9.3, 58], [e(4), 0.25, 1.6, -7.3, 0.2, 1.6, -9.3, 50],         // suddenly in front of you
      [s(5), 0.25, 1.68, -7.7, 0.2, 1.72, -9.3, 34], [e(5) + 0.5, 0.24, 1.69, -7.95, 0.2, 1.72, -9.3, 30],       // am I pretty?
      [s(6), 0.6, 1.6, -7.0, 0.2, 1.5, -9.3, 50], [e(6), 0.6, 1.6, -7.2, 0.2, 1.5, -9.3, 46],
      [s(7), 0.24, 1.68, -7.8, 0.2, 1.72, -9.3, 32], [e(7), 0.24, 1.69, -7.95, 0.2, 1.72, -9.3, 30],            // the mask comes down
      [s(8), 0.24, 1.69, -7.95, 0.2, 1.72, -9.3, 30], [e(8), 0.22, 1.7, -8.2, 0.2, 1.72, -9.3, 28],
      [s(9), 0.24, 1.68, -7.9, 0.2, 1.72, -9.3, 32], [e(9) + 0.4, 0.24, 1.69, -8.1, 0.2, 1.72, -9.3, 28],        // how about now?
      [s(10), 0, 1.55, 2, 0, 1.4, 16, 66], [e(10), 0, 1.55, 11, 0, 1.4, 25, 66],                                // running
      [s(11), 3.0, 2.4, 0.5, -1.0, 0.8, -10, 52], [e(11), 2.6, 2.2, -2.5, -1.0, 0.8, -12, 48],                 // 1979: kids in groups
      [s(12), 0.3, 1.6, -7.6, 0.2, 1.5, -9.3, 48], [e(12), 0.3, 1.6, -6.6, 0.2, 1.5, -9.3, 52],                // so-so
      [s(13), 0.25, 1.68, -7.6, 0.2, 1.72, -9.3, 34], [END, 0.24, 1.69, -8.05, 0.2, 1.72, -9.3, 28],           // what would you answer?
    ]);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const walking = t > s(2) && t < s(4) ? 1 : 0, running = t > s(10) && t < e(10) ? 1 : 0;
      y += walking * 0.025 * Math.abs(Math.sin(t * 5)) + running * 0.07 * Math.abs(Math.sin(t * 10));
      yaw += 0.004 * Math.sin(t * 0.9) + running * 0.03 * Math.sin(t * 5);
      // while running, glance back every 1.3 s: she's there
      const glance = running && ((t - s(10)) % 1.3) > 0.85 ? 1 : 0; if (glance) yaw += Math.PI;
      pitch += 0.004 * Math.sin(t * 1.3);
      const roll = kick(t, s(4) + 0.05, 0.035) + kick(t, s(8), 0.025) + kick(t, s(6) + 0.5, 0.03);
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();

      let [hx, hz, hry] = herPos(t); if (running) { hx = Math.floor((t - s(10)) / 1.3) % 2 ? 0.5 : -0.4; hz = camera.position.z - 1.7 + 0.25 * Math.sin(t * 2); hry = 0; }
      her.position.set(hx, 0, hz); her.rotation.y = hry; her.visible = hx < 50;
      walkPose(her, t * 7, t > s(10) && t < s(11) ? 1 : 0);
      hh.rotation.z = t > s(9) && t < s(10) ? 0.3 * ss(s(9), s(9) + 0.8, t) : t > s(12) && t < s(13) ? 0.18 : 0.04 * Math.sin(t * 0.7);
      hh.rotation.x = t < s(1) ? 0.08 : 0;
      // mask: on, then pulled down (stays down afterwards except at the hook and the end question)
      const down = (t > s(7) + 0.6 && t < s(10) + 0.5) ? ss(s(7) + 0.6, s(7) + 2.4, t) : (t > s(10) + 0.5 && t < s(12)) ? 1 : 0;
      mask.position.set(0, 0.075 - 0.2 * down, 0.15 + 0.03 * down); mask.rotation.x = 0.6 * down;
      kids.forEach((k, i) => { const vis = t > s(11) - 0.2 && t < s(12); k.visible = vis; const zz = -6 - (t - s(11)) * 0.9 - Math.floor(i / 2) * 0.8;
        k.position.set(-0.4 + (i % 2) * 0.55, 0, zz); k.rotation.y = Math.PI; walkPose(k, t * 6 + i, 1); });

      // lights: the lamp above her flickers
      lamps.forEach(L => { let on = 1; if ((L.i === 2 && t < s(4)) || (L.i === 0 && t > s(3))) on = Math.sin(t * 23 + L.i) > 0.55 || Math.sin(t * 2.7) > 0.3 ? 1 : 0.08;
        L.l.intensity = 50 * on; L.gl.material.opacity = 0.5 * on; L.head.material.color.setScalar(0.15 + 0.85 * on); });
      vmL.intensity = 5 * (0.9 + 0.1 * Math.sin(t * 40));

      // HUD
      if (t < s(2)) { ui.label('URBAN LEGEND'); ui.counter('JAPAN', 'red'); }
      else if (t < s(4)) { ui.label('WALKING HOME'); ui.counter(`11:${String(47 + Math.floor((t - s(2)) / 3)).padStart(2, '0')} PM`); }
      else if (t < s(11)) { ui.label('YOUR ANSWER'); ui.counter(t < s(6) ? '?' : t < s(7) ? 'NO' : 'YES', t >= s(6) ? 'red' : ''); }
      else if (t < s(12)) { ui.label('JAPAN'); ui.counter('1979', 'red'); }
      else { ui.label('THE ONLY WAY OUT'); ui.counter('"SO-SO"', 'green'); }
      ui.pop(1 + 0.35 * [s(4), s(6), s(7), s(11), s(12)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(t >= e(0) - 0.5 ? 0.35 * Math.exp(-(t - (e(0) - 0.5)) * 4) : 0, t >= s(6) + 0.5 ? 0.55 * Math.exp(-(t - (s(6) + 0.5)) * 3) : 0, t >= s(8) ? 0.35 * Math.exp(-(t - s(8)) * 3) : 0));
      ui.set('black', t > s(6) + 0.6 && t < e(6) + 0.2 ? 0.85 : 0);
      ui.set('flash', Math.max(...[s(1), s(11)].map(c => t >= c && t < c + 0.25 ? 0.5 * (1 - (t - c) / 0.25) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, END, { brown: true, freq: 380, gain: 0.22, attack: 1, release: 0.5 });
    // night: crickets + vending machine hum + far train
    for (let t = 0.5; t < END; t += 0.9 + S.r() * 0.8) S.tone(t, 0.18, 4200, 4100, { gain: 0.012 });
    S.tone(0, END, 100, 100, { type: 'sawtooth', gain: 0.008, attack: 2 });
    S.whisper(0.3, 2.8, 0.12); S.hit(e(0) - 0.5, 0.55);
    S.bells(s(1), [587.3, 659.3, 880, 0, 784, 659.3], 0.35, 0.05);
    for (let t = s(2); t < s(4); t += 0.55) S.step(t, 'hard', 0.18);
    S.pad([55, 58.3], s(3), END, 0.04, { type: 'sawtooth', lp: 320 });
    S.hit(s(4) + 0.05, 0.65); S.heart(s(4) + 0.3, s(10), t => t < s(8) ? 100 : 130, 0.32);
    S.whisper(s(5) - 0.1, 1.2, 0.2);
    S.hit(s(6) + 0.5, 0.55); S.noise(s(6) + 0.5, s(6) + 0.9, { type: 'bandpass', freq: 1400, q: 2, gain: 0.2, attack: 0.01, release: 0.3, sweepTo: 300 });
    S.noise(s(7) + 0.6, s(7) + 2.4, { type: 'bandpass', freq: 3000, q: 4, gain: 0.05, attack: 0.3, release: 0.4 });   // mask cloth
    S.cut(s(8) - 0.05, s(8) + 0.3); S.hit(s(8) + 0.3, 0.75); S.tone(s(8) + 0.3, 2.2, 1900, 1850, { type: 'sawtooth', gain: 0.02, to: S.fx, send: 0.6 });
    S.whisper(s(9), 1.4, 0.2);
    for (let t = s(10); t < e(10); t += 0.27) S.step(t, 'hard', 0.4);
    for (let t = s(10) + 0.85; t < e(10); t += 1.3) S.hit(t, 0.3);
    S.bells(s(11) + 0.3, [523.3, 587.3, 659.3, 523.3], 0.3, 0.04);
    S.riser(s(13), END, 0.15); S.hit(END, 0.75);
  },
});
