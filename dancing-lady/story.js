// Internet legend: the "Serbian Dancing Lady". POV on an empty road at night: every time you look back, she is closer.
import { boot, THREE, clamp, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, std, box as _box, person } from '../shorts-lib/engine.js';
import { addFace } from '../shorts-lib/faces.js';

boot({
  title: 'If you see her <span class="red">dancing</span>...',
  endHTML: `<div class="tag">INTERNET LEGEND</div>
    <div class="q">Would <span class="red">you</span> look back?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>YES</div><div><b>&#128172;</b>NEVER</div></div>
    <div class="fact">The "Serbian Dancing Lady" became a creepypasta in the 2010s. Where the first video really came from is still unclear.</div>
    <div class="follow">Follow for more legends</div>`,
  exposure: 1.3,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    scene.background = new THREE.Color('#05070d'); scene.fog = new THREE.FogExp2('#0a0e18', 0.035);
    const hemi = new THREE.HemisphereLight('#7a88b0', '#141810', 0.7); scene.add(hemi);
    const moon = new THREE.DirectionalLight('#a8b8ff', 1.0); moon.position.set(-10, 20, -30); scene.add(moon);
    const fill = new THREE.PointLight('#d0d8ff', 0.6, 6, 1.4); camera.add(fill); scene.add(camera);
    const r = rng(77);

    // field, dirt road along -z, grass, tree line, moon
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), std('#1a2014', { roughness: 1 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const dirt = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#4a4034'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { const c = 50 + r() * 40; g.fillStyle = `rgba(${c},${c * 0.85 | 0},${c * 0.7 | 0},.8)`; g.fillRect(r() * w, r() * h, 3, 3); }
      g.fillStyle = 'rgba(30,40,20,.7)'; g.fillRect(w / 2 - 12, 0, 24, h); }, [1, 12]);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 200), new THREE.MeshStandardMaterial({ map: dirt, roughness: 1 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -60); scene.add(road);
    const N = 5000, grass = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.06, 0.7), new THREE.MeshStandardMaterial({ color: '#3a4a2a', side: THREE.DoubleSide, roughness: 1 }), N);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler();
    for (let i = 0; i < N; i++) { let x = (r() - 0.5) * 40; if (Math.abs(x) < 1.8) x += Math.sign(x || 1) * 1.8; const z = 15 - r() * 110, h = 0.5 + r() * 0.9;
      eu.set((r() - 0.5) * 0.4, r() * Math.PI, (r() - 0.5) * 0.4); q.setFromEuler(eu); m4.compose(new THREE.Vector3(x, 0.35 * h, z), q, new THREE.Vector3(1, h, 1)); grass.setMatrixAt(i, m4); }
    scene.add(grass);
    for (let i = 0; i < 60; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.5 + r() * 1.5, 6 + r() * 6, 6), std('#0a100c')); tr.position.set((r() - 0.5) * 120, 3, -80 - r() * 20); scene.add(tr); }
    const moonS = glow('#dfe6ff', 8, 8, 0.9); moonS.position.set(-20, 30, -95); scene.add(moonS);
    const pole = box(0.12, 5, 0.12, '#2a2018', 2.4, 2.5, -30); box(0.12, 5, 0.12, '#2a2018', 2.4, 2.5, -60);

    // ---------- the lady ----------
    const lady = person({ face: false, shirt: '#e6e2da', pants: '#e6e2da', skin: '#d8d0cc', hair: '#060606', longHair: true, dress: true, h: 1.02, shoes: '#d8d0cc' });
    addFace(lady, 'void', '#d8d0cc'); scene.add(lady);
    const lh = lady.userData.head; box(0.06, 0.5, 0.3, '#060606', -0.16, -0.05, -0.02, lh); box(0.06, 0.5, 0.3, '#060606', 0.16, -0.05, -0.02, lh); box(0.3, 0.08, 0.05, '#060606', 0, 0.26, 0.13, lh);
    box(0.7, 0.5, 0.42, '#e6e2da', 0, 0.45, 0, lady);    // wide skirt
    const ladyLight = new THREE.PointLight('#c8d0ff', 1.5, 4, 1.5); ladyLight.position.set(0, 2.2, 0.8); lady.add(ladyLight);
    const jerk = t => { const k = Math.floor(t * 3.3); const a = Math.sin(k * 12.9898) * 43758.5453; return (a - Math.floor(a)) - 0.5; };
    function dance(t, amt = 1) {
      const u = lady.userData, j = jerk(t);
      u.armL.rotation.z = -0.6 - 0.9 * Math.abs(Math.sin(t * 1.7)) * amt; u.armR.rotation.z = 0.6 + 0.9 * Math.abs(Math.sin(t * 1.7 + 1.3)) * amt;
      u.armL.rotation.x = 0.5 * Math.sin(t * 2.1) * amt + j * 0.6; u.armR.rotation.x = -0.5 * Math.sin(t * 2.3) * amt - j * 0.5;
      u.legL.rotation.x = 0.35 * Math.sin(t * 3.4) * amt; u.legR.rotation.x = -0.35 * Math.sin(t * 3.4) * amt;
      u.head.rotation.z = 0.35 * Math.sin(t * 1.3) * amt + j * 0.5 * amt; u.head.rotation.x = 0.15 + 0.1 * Math.sin(t * 2.7);
      lady.rotation.z = 0.12 * Math.sin(t * 1.7) * amt; lady.position.y = 0.05 * Math.abs(Math.sin(t * 3.4)) * amt;
    }

    // ---------- phone-video overlay (camera-attached) ----------
    const ovT = [true, false].map(rec => canvasTex(540, 960, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6;
      [[30, 250, 1, 1], [w - 30, 250, -1, 1], [30, h - 140, 1, -1], [w - 30, h - 140, -1, -1]].forEach(([x, y, sx, sy]) => { g.beginPath(); g.moveTo(x, y + sy * 70); g.lineTo(x, y); g.lineTo(x + sx * 70, y); g.stroke(); });
      if (rec) { g.fillStyle = '#ff2020'; g.beginPath(); g.arc(70, 300, 14, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#fff'; g.font = 'bold 34px monospace'; g.fillText('REC', 96, 312); g.font = '26px monospace'; g.fillText('SD  240p', w - 190, 312); g.fillText('??-??-20??', 60, h - 170); }));
    const overlay = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ovT[0], transparent: true, depthTest: false, fog: false }));
    overlay.renderOrder = 10; overlay.position.z = -0.3; camera.add(overlay);

    // her distance (only changes while you are looking away)
    const lookBacks = [[0, 40], [s(7) - 0.3, 20], [s(8) - 0.2, 11], [s(8) + 2.6, 5.5], [s(9) + 0.7, 1.15]];
    const D = t => { let d = 40; lookBacks.forEach(([tt, dd]) => { if (t >= tt) d = dd; }); return d; };
    const face = d => 1.75;      // her face height
    const B = (t, d, fov) => [t, 0, 1.6, 0, 0.05, face(d) - 0.1 * (d < 3 ? 0 : 1), -d, fov];        // look back at her
    const A = (t, fov = 62) => [t, 0, 1.6, 0, 0.6, 0.4, 8, fov];                                      // look away (forward, down the road)
    const CAM = lookKeys([
      [0, 0, 1.7, 6, 0, 1.3, -28, 30], [e(0), 0, 1.65, 3, 0, 1.4, -28, 22],                                     // hook: she dances far away
      [s(1), 0.4, 1.4, 6, 0, 1.0, -16, 34], [e(1), 0.3, 1.4, 5.5, 0, 1.0, -16, 30],                             // the video
      [s(2), 0.3, 1.4, 5.0, 0, 1.2, -16, 16], [e(2), 0.3, 1.4, 4.8, 0, 1.3, -16, 12],
      [s(3), 0.3, 1.45, 4.6, 0, 1.75, -16, 5], [e(3), 0.3, 1.45, 4.6, 0, 1.75, -16, 3.2],                       // her face (zoomed)
      [s(4), 14, 6, 10, 0, 1, -16, 50], [e(4), 10, 5, 6, 0, 1, -16, 46],                                       // the legend
      [s(5), 0, 1.6, 0.5, 0, 1.2, -40, 40], [e(5), 0, 1.6, 0, 0, 1.3, -40, 26],                                 // night road, far away
      A(s(6) + 0.35), A(e(6), 58),                                                                             // look away
      B(s(7) + 0.1, 20, 40), B(e(7) - 0.3, 20, 30), A(e(7) + 0.05),                                             // she noticed you
      B(s(8) + 0.25, 11, 46), B(s(8) + 1.6, 11, 40), A(s(8) + 1.95), B(s(8) + 2.95, 5.5, 52), B(e(8), 5.5, 46), // closer... closer
      A(s(9) + 0.3, 58), B(s(9) + 0.75, 1.15, 60), B(e(9) + 0.3, 1.15, 52),                                    // ...reached you
      [s(10) + 0.3, 0, 1.6, 0, 0, 1.2, -40, 50], [e(10), 0, 1.6, -1.0, 0, 1.3, -40, 46],                         // empty road
      [s(11), 0.3, 1.4, 5.5, 0, 1.0, -16, 26], [e(11), 0.3, 1.4, 5.2, 0, 1.1, -16, 20],                          // the video again
      [s(12), 0.3, 1.4, 5.0, 0, 1.2, -16, 14], [e(12), 0.3, 1.4, 4.9, 0, 1.3, -16, 10],
      A(s(13), 60), A(END - 0.9, 56), [END - 0.2, 0, 1.6, 0, -0.9, 1.3, 2, 54],                                // ... starting to look back
    ]);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const video = (t > s(1) && t < s(4)) || (t > s(11) && t < s(13));
      const shake = video ? 1 : 0.3;
      yaw += shake * (0.006 * Math.sin(t * 2.3) + 0.003 * Math.sin(t * 7.1)) * (fov < 10 ? 0.25 : 1); pitch += shake * (0.005 * Math.sin(t * 1.9) + 0.003 * Math.sin(t * 6.3)) * (fov < 10 ? 0.25 : 1);
      const roll = kick(t, s(7) + 0.1, 0.02) + kick(t, s(9) + 0.75, 0.04) + kick(t, s(8) + 0.25, 0.015) + kick(t, s(8) + 2.95, 0.02);
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();
      overlay.visible = video; overlay.material.map = ovT[Math.floor(t * 2) % 2]; const hh = 2 * 0.3 * Math.tan(fov * Math.PI / 360); overlay.scale.set(hh * 9 / 16, hh, 1);

      // where she is
      const inVideo = t < s(5) || (t > s(11) && t < s(13));
      if (inVideo) { lady.position.set(0, 0, -16); lady.rotation.y = t < s(1) ? 0.4 * Math.sin(t * 0.5) : 0.3 * Math.sin(t * 0.6); if (t < s(1)) lady.position.z = -28; }
      else { lady.position.set(0.05, 0, -D(t)); lady.rotation.y = t < s(7) ? 1.2 * Math.sin(t * 0.8) : 0; }
      lady.visible = !(t > s(10) && t < s(11)) && !(t > s(13) - 0.1);
      dance(t, D(t) < 2 && !inVideo ? 0.3 : 1);
      if (!inVideo && D(t) < 2) lady.userData.head.rotation.z = 0.25;
      ladyLight.intensity = inVideo ? 2.5 : 1.5;

      // HUD
      if (t < s(1)) { ui.label('DISTANCE'); ui.counter('40 M'); }
      else if (t < s(5)) { ui.label('FILMED BY'); ui.counter('UNKNOWN', 'red'); }
      else if (t < s(10)) { const d = Math.round(D(t)); ui.label('DISTANCE'); ui.counter(`${d} M`, d < 15 ? 'red' : ''); }
      else if (t < s(13)) { ui.label('ORIGINAL VIDEO'); ui.counter('NOT FOUND', 'red'); }
      else { ui.label('DISTANCE'); ui.counter('?', 'red'); }
      ui.pop(1 + 0.4 * lookBacks.slice(1).map(([tt]) => tt).concat([s(7) + 0.1, s(8) + 0.25, s(8) + 2.95, s(9) + 0.75]).reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(t >= e(0) - 0.3 ? 0.35 * Math.exp(-(t - (e(0) - 0.3)) * 4) : 0, t >= s(9) + 0.75 ? 0.5 * Math.exp(-(t - (s(9) + 0.75)) * 2.5) : 0));
      ui.set('black', t > e(9) + 0.3 && t < s(10) + 0.3 ? 1 : 0);
      const glitch = (t > s(3) && t < e(3) && Math.sin(t * 37) > 0.85) || (t > s(12) && Math.sin(t * 41) > 0.8 && t < s(13));
      ui.set('flash', glitch ? 0.35 : Math.max(...[s(4), s(11)].map(c => t >= c && t < c + 0.25 ? 0.5 * (1 - (t - c) / 0.25) : 0)));
      ui.set('grain', video ? 0.5 : 0.2);
    };
  },
  sfx(S, { s, e, END }) {
    // wind over a field, crickets
    S.noise(0, END, { brown: true, freq: 500, gain: 0.25, attack: 1, release: 0.5 });
    S.noise(0, END, { type: 'bandpass', freq: 700, q: 0.4, gain: 0.07, attack: 2, sweepTo: 1100 });
    for (let t = 0.3; t < END; t += 0.7 + S.r() * 0.6) S.tone(t, 0.12, 4400, 4300, { gain: 0.01 });
    // her music: a thin, detuned, distant waltz (music box through a phone speaker)
    const waltz = [392, 0, 0, 466.2, 0, 0, 440, 0, 392, 349.2, 0, 0, 392, 0, 0, 311.1, 0, 0];
    const play = (a, b, g) => { for (let t = a, i = 0; t < b; t += 0.32, i++) { const f = waltz[i % waltz.length]; if (f) { S.tone(t, 0.9, f, f * 0.985, { type: 'triangle', gain: g, to: S.fx, send: 0.6 }); } } };
    play(0.2, s(1), 0.025); play(s(1), s(4), 0.045); play(s(11), s(13), 0.045);
    // phone-video hiss
    [[s(1), s(4)], [s(11), s(13)]].forEach(([a, b]) => S.noise(a, b, { type: 'highpass', freq: 3500, gain: 0.05, attack: 0.1 }));
    S.whisper(0.6, 2.4, 0.1); S.hit(e(0) - 0.3, 0.5);
    S.hit(s(3) + 0.2, 0.45); S.tone(s(3), e(3) - s(3), 2500, 2450, { gain: 0.02, to: S.fx });
    S.pad([55, 58.3, 82.4], s(5), END, 0.045, { type: 'sawtooth', lp: 330 });
    // look-away / look-back stingers; the waltz gets louder as she gets closer
    play(s(7), s(10), 0.03);
    [s(7) + 0.1, s(8) + 0.25, s(8) + 2.95].forEach((t, i) => S.hit(t, 0.35 + i * 0.1));
    S.heart(s(6), s(9) + 0.75, t => 80 + (t - s(6)) * 5, 0.32);
    S.cut(s(9) + 0.7, s(10) + 0.4); S.hit(s(9) + 0.75, 0.8); S.tone(s(9) + 0.75, 1.5, 1800, 1700, { type: 'sawtooth', gain: 0.03, to: S.ctx.destination });
    S.noise(s(12), s(13), { type: 'bandpass', freq: 2500, q: 0.5, gain: 0.06, attack: 0.05 });
    S.riser(s(13), END, 0.16); S.hit(END, 0.75);
  },
});
