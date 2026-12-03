// True story: Anneliese Michel (Germany, 1968-1976). Told factually: she died of starvation, the court convicted parents and priests.
import { boot, THREE, clamp, lerp, ss, sss, rng, kick, track, sortKeys, canvasTex, glow, std, box as _box, person, textPlane } from '../shorts-lib/engine.js';

boot({
  title: 'The <span class="red">exorcism</span> that ended in court',
  endHTML: `<div class="tag">TRUE STORY</div>
    <div class="q">Was it a <span class="red">demon</span>... or an <span class="red">illness</span>?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>DEMON</div><div><b>&#128172;</b>ILLNESS</div></div>
    <div class="fact">Anneliese Michel (1952&ndash;1976). In 1978 her parents and both priests were convicted of negligent homicide. Her story inspired the film "The Exorcism of Emily Rose".</div>
    <div class="follow">Follow for more true stories</div>`,
  exposure: 1.15,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    scene.background = new THREE.Color('#06050a'); scene.fog = new THREE.Fog('#0a080c', 4, 14);
    const hemi = new THREE.HemisphereLight('#9a8a9a', '#2a2018', 0.9); scene.add(hemi);
    const fill = new THREE.PointLight('#ffd0a0', 1.2, 5, 1.2); camera.add(fill); scene.add(camera);
    const r = rng(11);

    // --- 1970s bedroom: wallpaper, wooden floor ---
    const paper = canvasTex(512, 512, (g, w) => { g.fillStyle = '#3a2a1c'; g.fillRect(0, 0, w, w);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 128 + (y % 2) * 64 + 32, cy = y * 128 + 64;
        [52, 38, 24].forEach((rad, i) => { g.fillStyle = ['#4a3220', '#5e4024', '#2e2016'][i]; g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill(); }); } }, [3, 2]);
    const wallM = new THREE.MeshStandardMaterial({ map: paper, roughness: 0.95 });
    const wood = canvasTex(512, 512, (g, w) => { for (let i = 0; i < 16; i++) { const c = 70 + r() * 30; g.fillStyle = `rgb(${c},${c * 0.65 | 0},${c * 0.4 | 0})`; g.fillRect(0, i * 32, w, 31);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, i * 32 + 31, w, 1); } }, [2, 2]);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.2), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
    box(4.6, 0.05, 4.2, '#2a2420', 0, 2.62, 0);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), wallM); back.position.set(0, 1.3, -2.1); scene.add(back);
    const left = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), wallM); left.rotation.y = Math.PI / 2; left.position.set(-2.3, 1.3, 0); scene.add(left);
    const right = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), wallM); right.rotation.y = -Math.PI / 2; right.position.set(2.3, 1.3, 0); scene.add(right);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), wallM); front.rotation.y = Math.PI; front.position.set(0, 1.3, 2.1); scene.add(front);

    // window (left wall) with night sky and the faces that appear in it
    box(0.06, 1.1, 0.9, '#3a2a1a', -2.27, 1.55, -0.6);
    const night = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), new THREE.MeshBasicMaterial({ color: '#141a30' })); night.rotation.y = Math.PI / 2; night.position.set(-2.23, 1.55, -0.6); scene.add(night);
    box(0.04, 0.04, 0.82, '#3a2a1a', -2.22, 1.55, -0.6); box(0.04, 1.0, 0.04, '#3a2a1a', -2.22, 1.55, -0.6);
    const moon = new THREE.SpotLight('#8aa0ff', 6, 7, 0.6, 0.6, 1.2); moon.position.set(-2.6, 2.0, -0.6); moon.target.position.set(0, 0.5, -1.0); scene.add(moon, moon.target);
    const faceTex = canvasTex(256, 320, (g) => { g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, 256, 320);
      const gr = g.createRadialGradient(128, 150, 10, 128, 160, 130); gr.addColorStop(0, 'rgba(210,200,190,.9)'); gr.addColorStop(1, 'rgba(210,200,190,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(128, 160, 95, 130, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#000';
      [[88, 130], [168, 130]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 20, 26, 0, 0, Math.PI * 2); g.fill(); });
      g.beginPath(); g.ellipse(128, 225, 22, 34, 0, 0, Math.PI * 2); g.fill(); });
    const faces = [[-0.75, 1.75, 0.3], [-0.45, 1.4, 0.24], [-0.85, 1.3, 0.2]].map(([z, y, sc]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sc, sc * 1.25), new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, opacity: 0, depthWrite: false }));
      m.rotation.y = Math.PI / 2; m.position.set(-2.21, y, z); scene.add(m); return m; });

    // bed (head against the back wall), crucifix above it
    box(1.05, 0.35, 2.0, '#4a3020', 0, 0.2, -1.05); box(1.0, 0.18, 1.95, '#d8d0c0', 0, 0.46, -1.05);
    box(1.1, 0.9, 0.08, '#4a3020', 0, 0.45, -2.05); box(1.1, 0.55, 0.08, '#4a3020', 0, 0.3, -0.03);
    box(0.5, 0.1, 0.32, '#eee8dc', 0, 0.6, -1.78);
    const blanket = box(1.02, 0.08, 1.2, '#7a6a8a', 0, 0.58, -0.6);
    const cross = new THREE.Group(); cross.position.set(0, 1.9, -2.07); scene.add(cross);
    box(0.06, 0.5, 0.03, '#3a2210', 0, 0, 0, cross); box(0.3, 0.06, 0.03, '#3a2210', 0, 0.1, 0, cross);
    box(0.03, 0.2, 0.02, '#c8b890', 0, 0.02, 0.025, cross);
    // holy picture
    const pic = textPlane(['✝'], { w: 0.34, h: 0.44, bg: '#2a2a3a', fg: '#d8c890', font: 'bold 160px serif' }); pic.position.set(-1.2, 1.7, -2.08); scene.add(pic);

    // Anneliese, lying on her back (head toward the wall)
    const her = person({ shirt: '#e6e0d4', pants: '#e6e0d4', skin: '#e2c2a8', hair: '#5a3a1e', dress: true, longHair: true, h: 0.95, shoes: '#e2c2a8' });
    her.rotation.x = -Math.PI / 2; her.position.set(0, 0.6, -0.15); scene.add(her);
    const sheet = box(0.7, 0.2, 1.75, '#e8e4dc', 0, 0.66, -1.0); sheet.visible = false;

    // nightstand: candle, pills, the plate she doesn't touch
    box(0.5, 0.55, 0.45, '#5a3a22', -0.9, 0.275, -1.75);
    const pills = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 12), std('#c07a20', { roughness: 0.3 })); pills.position.set(-1.0, 0.6, -1.6); scene.add(pills);
    box(0.075, 0.02, 0.075, '#fff', -1.0, 0.66, -1.6);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.02, 24), std('#eeeeea', { roughness: 0.3 })); plate.position.set(-0.8, 0.56, -1.8); scene.add(plate);
    box(0.12, 0.03, 0.08, '#c89a5a', -0.82, 0.58, -1.8); box(0.06, 0.06, 0.06, '#9a2020', -0.73, 0.6, -1.76);

    // table with the reel-to-reel tape recorder
    box(0.9, 0.05, 0.6, '#5a3a22', 1.65, 0.72, 0.6); [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]].forEach(([dx, dz]) => box(0.04, 0.72, 0.04, '#4a2a18', 1.65 + dx, 0.36, 0.6 + dz));
    box(0.5, 0.14, 0.34, '#2a2a2a', 1.65, 0.82, 0.6); box(0.46, 0.01, 0.1, '#888', 1.65, 0.895, 0.72);
    const reels = [-0.12, 0.12].map(dx => { const g = new THREE.Group(); g.position.set(1.65 + dx, 0.905, 0.55); scene.add(g);
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 32), std('#b8b8b8', { metalness: 0.7, roughness: 0.3 })); g.add(d);
      const tape = new THREE.Mesh(new THREE.CylinderGeometry(dx < 0 ? 0.08 : 0.05, dx < 0 ? 0.08 : 0.05, 0.014, 24), std('#3a2a1a')); g.add(tape);
      for (let k = 0; k < 3; k++) { const h = box(0.025, 0.016, 0.06, '#222', 0, 0, 0, g); h.position.set(Math.cos(k * 2.09) * 0.06, 0.001, Math.sin(k * 2.09) * 0.06); h.rotation.y = -k * 2.09; }
      return g; });
    const rec = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff2020' })); rec.position.set(1.84, 0.895, 0.75); scene.add(rec);
    const recGlow = glow('#ff2020', 0.12, 0.12, 0.8); recGlow.position.copy(rec.position); scene.add(recGlow);

    // newspapers that land on the floor (verdict)
    const paper1 = textPlane(['ASCHAFFENBURG, 1978', 'NOT A DEMON:', 'STARVATION'], { w: 0.75, h: 0.95, px: 600, bg: '#e6e0d0', fg: '#111', font: 'bold 62px Georgia' });
    paper1.rotation.set(-Math.PI / 2, 0, 0.12); paper1.position.set(-0.45, 0.005, 0.9); scene.add(paper1);
    const paper2 = textPlane(['PARENTS AND', 'BOTH PRIESTS', 'GUILTY'], { w: 0.75, h: 0.95, px: 600, bg: '#ddd6c4', fg: '#111', font: 'bold 70px Georgia' });
    paper2.rotation.set(-Math.PI / 2, 0, -0.1); paper2.position.set(0.5, 0.006, 0.95); scene.add(paper2);

    // two priests (no faces in focus), each with a book
    const priests = [[-0.85, -0.7, Math.PI / 2], [0.85, -0.9, -Math.PI / 2]].map(([x, z, ry]) => {
      const p = person({ shirt: '#121214', pants: '#121214', skin: '#d0a888', hair: '#3a3a3a', coat: true, h: 1.02 });
      box(0.12, 0.05, 0.02, '#fff', 0, 1.47, 0.135, p);
      const book = box(0.16, 0.2, 0.04, '#3a0a0a', 0, -0.6, 0.12, p.userData.armR); p.userData.armR.rotation.x = -0.9;
      p.position.set(x, 0, z); p.rotation.y = ry; scene.add(p); return p; });

    // candles: one on the nightstand, more appear for the exorcism
    const candles = [[-1.08, 0.55, -1.88, 0], [1.4, 0.75, 0.45, 1], [1.95, 0.75, 0.75, 1], [-1.6, 0, -1.4, 1], [1.5, 0, -1.6, 1], [-1.4, 0, 0.3, 1], [0.0, 0.92, -2.0, 1], [-0.5, 0, 1.4, 1]].map(([x, y, z, isEx], i) => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 10), std('#eee6d0')); c.position.set(x, y + 0.08, z); scene.add(c);
      const f = glow('#ffb050', 0.09, 0.16, 1); f.position.set(x, y + 0.2, z); scene.add(f);
      const halo = glow('#ff9a40', 0.6, 0.6, 0.25); halo.position.copy(f.position); scene.add(halo);
      const l = new THREE.PointLight('#ff9a50', 0, 4, 1.6); l.position.set(x, y + 0.25, z); scene.add(l); return { c, f, halo, l, isEx, i }; });

    // --- camera ---
    const TOP = [0, 2.5, -0.95, 0, -1.5];
    const CAM = sortKeys([
      [0, 0, 1.55, 1.9, 0, -0.25, 64], [e(0), 0, 1.45, 0.8, 0, -0.3, 56],                                         // hook: the room, priests, candles
      [s(1), 0.9, 1.5, 1.6, 0.35, -0.25, 62], [e(1), 0.6, 1.4, 0.9, 0.3, -0.3, 58],                              // 1968
      [s(2), ...TOP.slice(0, 3), TOP[3], TOP[4], 70], [e(2), TOP[0], TOP[1] - 0.25, TOP[2], 0.05, TOP[4], 62],     // freeze, top-down
      [s(3), -0.4, 1.0, -0.9, 0.5, -0.45, 52], [e(3), -0.55, 0.95, -1.15, 0.6, -0.5, 44],                         // pills
      [s(4), -0.6, 1.45, -0.2, Math.PI / 2 - 0.15, 0.03, 52], [s(4) + 1.4, -0.8, 1.5, -0.4, Math.PI / 2 - 0.05, 0.05, 42], // faces in the window
      [s(4) + 1.6, 0, 1.75, -1.0, 0, 0.15, 48], [e(4), 0, 1.85, -1.4, 0, 0.05, 38],                                // the cross
      [s(5), 0, 1.6, 1.8, 0, -0.22, 66], [e(5), 0, 1.5, 1.1, 0, -0.28, 58],                                       // exorcism approved
      [s(6), 1.15, 1.3, 1.45, -0.55, -0.5, 54], [e(6), 1.3, 1.2, 1.2, -0.5, -0.6, 46],                           // tape recorder
      [s(7), 1.65, 1.4, 1.2, 0.0, -0.85, 48], [e(7), 1.65, 1.3, 1.05, 0.0, -0.9, 38],                          // the voices
      [s(8), -0.55, 0.95, -1.35, 0.6, -0.6, 48], [e(8), -0.65, 0.9, -1.45, 0.62, -0.65, 42],                       // the plate
      [s(9), 0, 1.7, 1.6, 0, -0.35, 60], [e(9), 0, 1.6, 0.9, 0, -0.4, 54],                                         // she dies
      [s(10), -0.45, 1.1, 1.35, 0, -1.2, 58], [e(10), -0.45, 0.95, 1.25, 0, -1.3, 52],                             // verdict
      [s(11), 0.5, 1.1, 1.4, 0, -1.2, 58], [e(11), 0.5, 0.95, 1.3, 0, -1.3, 52],
      [s(12), 1.2, 1.3, 1.4, -0.5, -0.5, 52], [e(12), 1.4, 1.2, 1.15, -0.35, -0.65, 44],                        // tapes still exist
      [s(13), 0, 1.5, 1.8, 0, -0.18, 60], [END, 0, 1.45, 0.9, 0, -0.12, 44],                                       // empty room
    ]);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const shake = (t > s(2) && t < e(2)) || (t > s(4) + 1.6 && t < e(4)) || (t > s(7) && t < e(7)) ? 1 : 0;
      pitch += 0.006 * Math.sin(t * 1.3) + shake * 0.006 * Math.sin(t * 37); yaw += 0.006 * Math.sin(t * 0.9) + shake * 0.005 * Math.sin(t * 29);
      const roll = kick(t, s(5), 0.02) + kick(t, s(9), 0.02) + kick(t, s(10), 0.015) + kick(t, s(11), 0.015);
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();

      const exo = t < s(1) - 0.1 || (t > s(5) && t < s(9) + 1.5);   // the exorcism period (and the flash-forward hook)
      const dead = t > s(9) + 1.2;
      priests.forEach((p, i) => { p.visible = exo && !(t > s(6) && t < e(8)) ; p.userData.head.rotation.x = 0.35; });
      her.visible = !dead; sheet.visible = dead && t < END + 5; blanket.visible = !dead;
      // her: frozen rigid in s2, turns away from the cross in s4, restless during the exorcism
      const u = her.userData; const rest = exo && !dead ? 1 : 0;
      u.armL.rotation.z = t > s(2) && t < e(2) ? -0.3 : 0.05 * Math.sin(t * 0.5); u.armR.rotation.z = -u.armL.rotation.z;
      u.armL.rotation.x = rest * 0.25 * Math.sin(t * 7) * (t > s(7) && t < e(7) ? 1 : 0.2);
      u.head.rotation.y = t > s(4) + 1.4 && t < s(5) ? 1.1 : rest * 0.5 * Math.sin(t * 2.3) * (t > s(7) ? 1 : 0.3);
      her.position.y = 0.6 + (t > s(2) && t < e(2) ? 0.004 * Math.sin(t * 50) : 0);
      // thinner over time (scale x of torso is enough as a quiet hint)
      her.scale.set(0.95 * (1 - 0.18 * ss(s(8), s(9), t)), 0.95, 0.95);

      // faces in the window, cross trembling
      faces.forEach((f, i) => { f.material.opacity = (ss(s(4) + 0.2 * i, s(4) + 0.8 + 0.2 * i, t) * (1 - ss(s(4) + 1.5, s(4) + 1.7, t)) + 0.35 * ss(END - 1.5, END - 0.3, t)) * (0.75 + 0.25 * Math.sin(t * 9 + i)); });
      cross.rotation.z = t > s(4) + 1.6 && t < e(4) ? 0.04 * Math.sin(t * 31) : 0;

      // candles
      candles.forEach(c => { const lit = c.isEx ? (exo && t < s(9) + 0.3 + c.i * 0.18) || (t > s(12)) && c.i < 3 : t < s(9) + 0.3 || t > s(12);
        const fl = 0.8 + 0.2 * Math.sin(t * 13 + c.i * 3) * Math.sin(t * 7.3 + c.i) + (t > s(7) && t < e(7) ? 0.3 * Math.sin(t * 41 + c.i) : 0);
        c.f.visible = c.halo.visible = lit; c.l.intensity = lit ? 2.2 * fl : 0; c.f.scale.set(0.09, 0.16 * fl, 1); });
      moon.intensity = 6 * (1 - 0.5 * ss(s(9), s(9) + 1, t));
      hemi.intensity = 0.9 * (exo ? 0.65 : 1);

      // tape recorder
      const running = (t > s(6) && t < e(7) + 0.3) || t > s(12);
      reels.forEach((g, i) => g.rotation.y = running ? -t * (i ? 3.2 : 2.2) : 0);
      rec.visible = recGlow.visible = running && Math.sin(t * 6) > -0.3;
      paper1.visible = t > s(10) - 0.2; paper2.visible = t > s(11) - 0.2;

      // HUD
      if (t < s(1)) { ui.label('GERMANY'); ui.counter('1976', 'red'); }
      else if (t < s(5)) { ui.label('ANNELIESE'); ui.counter(t < s(3) ? 'AGE 16' : t < s(4) ? 'AGE 17' : 'AGE 20'); }
      else if (t < s(8)) { const n = t < s(6) ? 1 : Math.round(lerp(1, 67, ss(s(6), e(6) + 0.5, t))); ui.label('EXORCISM SESSION'); ui.counter(String(n), n >= 67 ? 'red' : ''); }
      else if (t < s(10)) { const kg = Math.round(lerp(45, 30, ss(s(8), s(9) + 2.5, t))); ui.label('WEIGHT'); ui.counter(`${kg} KG`, kg <= 31 ? 'red' : ''); }
      else { ui.label('VERDICT'); ui.counter(t < s(11) ? '1978' : 'GUILTY', 'red'); }
      ui.pop(1 + 0.35 * [s(1), s(5), e(6) + 0.5, s(9) + 2.5, s(11)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));

      ui.set('redflash', Math.max(t >= e(0) - 0.6 ? 0.4 * Math.exp(-(t - (e(0) - 0.6)) * 4) : 0, t > s(7) && t < e(7) ? 0.12 + 0.08 * Math.sin(t * 17) : 0));
      ui.set('tint', t > s(2) && t < e(2) ? 0.35 : 0);
      ui.set('flash', Math.max(...[s(1), s(5), s(10)].map(c => t >= c && t < c + 0.3 ? 0.6 * (1 - (t - c) / 0.3) : 0)));
      ui.set('black', Math.max(t > s(9) + 0.9 && t < s(9) + 1.5 ? 1 - Math.abs(t - (s(9) + 1.2)) / 0.3 : 0, 0));
    };
  },
  sfx(S, { s, e, END }) {
    // room: wind outside, clock ticking
    S.noise(0, END, { brown: true, freq: 380, gain: 0.22, attack: 1, release: 0.5 });
    S.noise(0, END, { type: 'bandpass', freq: 600, q: 0.6, gain: 0.05, attack: 2, sweepTo: 900 });
    for (let t = 0.3; t < END; t += 1) { if (t > s(9) + 1 && t < s(10)) continue; S.noise(t, t + 0.03, { type: 'highpass', freq: 3000, gain: 0.06, attack: 0.001, release: 0.02 }); }
    // hook: whisper, drone, hit on "killed"
    S.pad([46.2, 49, 69.3], 0, s(1), 0.06, { type: 'sawtooth', lp: 260 }); S.whisper(0.4, 2.6, 0.12); S.hit(e(0) - 0.6, 0.6);
    S.hit(s(1), 0.35);
    // freeze: heartbeat, high tone
    S.muffle(s(2), e(2), 700); S.heart(s(2), e(2) + 0.3, 130, 0.5); S.tone(s(2), e(2) - s(2), 3200, 3150, { gain: 0.025, attack: 0.5 });
    // pills rattle
    [0, 0.08, 0.13, 0.22].forEach(d => S.noise(s(3) + 0.3 + d, s(3) + 0.34 + d, { type: 'bandpass', freq: 3500, q: 3, gain: 0.25, attack: 0.002, release: 0.03 }));
    // faces / cross
    S.whisper(s(4), 1.6, 0.16); S.whisper(s(4) + 0.5, 1.3, 0.1); S.hit(s(4) + 1.6, 0.5); S.creak(s(4) + 1.7, 1.0, 0.15, 300);
    S.pad([55, 58.3, 82.4], s(4) + 1.6, s(5) + 0.5, 0.05, { type: 'sawtooth', lp: 400 });
    // exorcism approved: church bells
    S.bells(s(5), [392, 0, 392, 0, 311], 0.4, 0.1); S.hit(s(5), 0.45); S.pad([65.4, 98, 130.8], s(5), s(9) + 1, 0.04, { type: 'triangle', lp: 700 });
    // tape: click, hiss, the deep voice
    const tape = (a, b) => { S.tone(a, 0.05, 900, 600, { type: 'square', gain: 0.12 }); S.noise(a, b, { type: 'highpass', freq: 4000, gain: 0.05, attack: 0.1 }); S.tone(b, 0.05, 700, 500, { type: 'square', gain: 0.1 }); };
    tape(s(6) + 0.2, e(7) + 0.3); tape(s(12), END);
    for (let i = 0; i < 67; i++) { const t = s(6) + 0.3 + (e(6) - s(6)) * (i / 67); S.noise(t, t + 0.02, { type: 'bandpass', freq: 2200, q: 4, gain: 0.05, attack: 0.001, release: 0.015, to: S.fx }); }
    const voice = (a, b, f, g) => { const c = S.ctx, o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, S.at(a)); o.frequency.linearRampToValueAtTime(f * 0.8, S.at(b));
      const lfo = c.createOscillator(); lfo.frequency.value = 4.5; const lg = c.createGain(); lg.gain.value = f * 0.12; lfo.connect(lg); lg.connect(o.frequency);
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 5; bp.frequency.setValueAtTime(500, S.at(a)); bp.frequency.linearRampToValueAtTime(320, S.at(b));
      const am = c.createOscillator(); am.frequency.value = 3.1; const ag = c.createGain(); ag.gain.value = g * 0.5; const gg = c.createGain(); gg.gain.setValueAtTime(0, S.at(a));
      gg.gain.linearRampToValueAtTime(g, S.at(a + 0.3)); gg.gain.setValueAtTime(g, S.at(b - 0.3)); gg.gain.linearRampToValueAtTime(0, S.at(b)); am.connect(ag); ag.connect(gg.gain);
      o.connect(bp); bp.connect(gg); gg.connect(S.fx); const sg = c.createGain(); sg.gain.value = 0.7; gg.connect(sg); sg.connect(S.verb);
      [o, lfo, am].forEach(n => { n.start(S.at(a)); n.stop(S.at(b + 0.05)); }); };
    voice(s(7) + 0.2, e(7) + 0.2, 72, 0.22); voice(s(7) + 0.8, e(7), 51, 0.18); S.whisper(s(7), 2.6, 0.14);
    voice(s(12) + 0.2, END - 0.3, 60, 0.12);
    // she stops eating: almost silence; then the heartbeat slows and stops
    S.heart(s(8), s(9) + 1.1, t => lerp(70, 40, clamp((t - s(8)) / (s(9) + 1.1 - s(8)))), 0.35);
    S.cut(s(9) + 1.15, s(10) - 0.2); S.tone(s(9) + 1.2, 2.5, 220, 218, { gain: 0.05, to: S.ctx.destination });
    // verdict: gavel
    [0, 0.35, 0.7].forEach(d => { S.step(s(10) + 0.1 + d, 'wood', 0.6); S.tone(s(10) + 0.1 + d, 0.15, 180, 120, { gain: 0.3 }); });
    S.hit(s(11) + 0.6, 0.55);
    S.riser(s(13) - 0.3, END, 0.18); S.hit(END, 0.7);
  },
});
