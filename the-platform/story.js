// Movie story: "The Platform" (El Hoyo, 2019). A vertical prison; food comes down on a platform. No gore.
import { boot, THREE, clamp, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, std, box as _box, person, walkPose } from '../shorts-lib/engine.js';
import { addFace } from '../shorts-lib/faces.js';

boot({
  title: 'The <span class="red">Platform</span>',
  speakers: { bm_lewis: { name: 'TRIMAGASI', color: '#ffb36a' }, am_adam: { name: 'GORENG', color: '#9fd0ff' } },
  endHTML: `<div class="tag">MOVIE STORY</div>
    <div class="q">Would <span class="red">you</span> share?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>YES</div><div><b>&#128172;</b>NO</div></div>
    <div class="fact">"The Platform" (El Hoyo) is a Spanish film from 2019 by Galder Gaztelu-Urrutia. A sequel followed in 2024.</div>
    <div class="follow">Follow for more movie stories</div>`,
  exposure: 1.1,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    scene.background = new THREE.Color('#050506'); scene.fog = new THREE.Fog('#050506', 6, 40);
    const hemi = new THREE.HemisphereLight('#d8dce0', '#3a3a40', 0.55); scene.add(hemi);
    const cellL = new THREE.PointLight('#e8ecf0', 6, 12, 1.2); scene.add(cellL);
    const fill = new THREE.PointLight('#d0d8e0', 0.6, 5, 1.4); camera.add(fill); scene.add(camera);
    const r = rng(333), H = 3.2, LV = 333, Y = l => -l * H;

    // ---------- the shaft: instanced slabs (with the hole), walls and light strips ----------
    const conc = canvasTex(256, 256, (g, w) => { g.fillStyle = '#7a7872'; g.fillRect(0, 0, w, w); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,38,34' : '150,148,140'},.18)`; g.fillRect(r() * w, r() * w, 1 + r() * 4, 1 + r() * 4); }
      g.fillStyle = 'rgba(30,28,24,.25)'; for (let i = 0; i < 6; i++) g.fillRect(0, r() * w, w, 1); }, [2, 1]);
    const concM = new THREE.MeshStandardMaterial({ map: conc, roughness: 0.95 });
    const inst = (geo, mat, list) => { const m = new THREE.InstancedMesh(geo, mat, list.length), m4 = new THREE.Matrix4(); list.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); m.setMatrixAt(i, m4); }); m.frustumCulled = false; scene.add(m); return m; };
    const sx = [], sz = [], wx = [], wz = [], strips = [];
    for (let l = 0; l < LV; l++) { const y = Y(l) - 0.2; sx.push([-2, y, 0], [2, y, 0]); sz.push([0, y, 2.25], [0, y, -2.25]); strips.push([-1.12, Y(l) + H - 0.48, 0], [1.12, Y(l) + H - 0.48, 0]); }
    for (let l = -1; l <= LV; l++) { const y = Y(l) + H / 2; wx.push([-3.1, y, 0], [3.1, y, 0]); wz.push([0, y, -3.1], [0, y, 3.1]); }
    inst(new THREE.BoxGeometry(2, 0.4, 6), concM, sx); inst(new THREE.BoxGeometry(2, 0.4, 1.5), concM, sz);
    inst(new THREE.BoxGeometry(0.2, H, 6.4), concM, wx); inst(new THREE.BoxGeometry(6.4, H, 0.2), concM, wz);
    inst(new THREE.BoxGeometry(0.08, 0.04, 2.6), new THREE.MeshBasicMaterial({ color: '#f4f6ff' }), strips);
    box(6, 0.4, 6, concM, 0, Y(LV) - 0.2, 0);                                                        // the very bottom has no hole
    for (let l = 0; l < LV; l++) if (l % 1 === 0) { } // (beds only where we need them)
    // level numbers painted on the back wall (a few meshes re-labelled around the camera)
    const numTex = {}; const numT = n => numTex[n] ??= canvasTex(256, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(20,18,16,.92)'; g.font = 'bold 130px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), w / 2, h / 2 + 6); });
    const signs = [...Array(7)].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.94), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.9 })); m.position.z = -2.99; scene.add(m); return m; });
    // beds of cell 48 (also reused as "a new level every month")
    const F = Y(48);
    [-2.45, 2.45].forEach(x => { box(0.95, 0.45, 2.1, '#5a564e', x, F + 0.22, -0.6); box(0.85, 0.08, 1.9, '#b8b4a8', x, F + 0.49, -0.6); });
    // the platform with the feast
    const plat = new THREE.Group(); box(1.96, 0.3, 2.96, '#8a8c92', 0, -0.15, 0, plat); box(1.96, 0.04, 2.96, '#c8ccd2', 0, 0.02, 0, plat); scene.add(plat);
    const food = []; const add = (m, thr) => { m.userData.thr = thr; plat.add(m); food.push(m); return m; };
    for (let i = 0; i < 22; i++) { const x = -0.7 + (i % 4) * 0.47, z = -1.2 + Math.floor(i / 4) * 0.48;
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.03, 18), std('#eceae4')); plate.position.set(x, 0.06, z); plat.add(plate);
      const kind = i % 6, c = ['#c84a2a', '#e8c040', '#7a3a1a', '#5aa040', '#f0e8d8', '#a02a4a'][kind];
      const it = kind === 1 ? new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.14, 16), std(c)) : kind === 4 ? new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.12, 16), std('#f6f0e2'))
        : new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1 + (i % 3) * 0.05, 0.18), std(c)); it.position.set(x, 0.14, z); it.rotation.y = i; add(it, (i * 37 % 100) / 100); }
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 10), std(['#2a5a2a', '#6a1a1a'][i % 2], { roughness: 0.2 })); b.position.set(-0.85 + i * 0.34, 0.22, 1.3); add(b, 0.3 + i * 0.1); }
    const cake = add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.26, 24), std('#f0d8e0')), 0.92); cake.position.set(0, 0.18, 0.1);
    const pannacotta = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.1, 18), std('#fbf6ea')); pannacotta.position.set(0.2, 0.1, 1.0); plat.add(pannacotta);
    const crumbs = []; for (let i = 0; i < 26; i++) { const c = box(0.04, 0.02, 0.04, '#6a4a2a', -0.8 + r() * 1.6, 0.05, -1.3 + r() * 2.6, plat); crumbs.push(c); }

    // ---------- people ----------
    const uni = '#9a948a';
    const goreng = person({ shirt: uni, pants: '#7a766e', skin: '#d8b090', hair: '#2a1e14', h: 1.0 }); scene.add(goreng);
    const trim = person({ shirt: uni, pants: '#7a766e', skin: '#c8a080', hair: '#c8a080', h: 0.97, face: false }); addFace(trim, 'normal', '#c8a080'); scene.add(trim);
    const faller = person({ shirt: uni, pants: '#7a766e', skin: '#c8a080', h: 1.0 }); scene.add(faller);
    const child = person({ shirt: '#c8c4ba', pants: '#c8c4ba', skin: '#e0b898', hair: '#3a2416', h: 0.55, longHair: true }); scene.add(child);
    const seat = (p, x, y, z, ry) => { p.position.set(x, y - 0.88 * p.scale.x, z); p.rotation.set(0, ry, 0); p.userData.legL.rotation.x = p.userData.legR.rotation.x = -Math.PI / 2; p.userData.armL.rotation.x = p.userData.armR.rotation.x = -0.3; };
    const stand = (p, x, y, z, ry) => { p.position.set(x, y, z); p.rotation.set(0, ry, 0); walkPose(p, 0, 0); };

    // ---------- timeline helpers ----------
    // platform y over time (top surface)
    const RIDE1 = [s(3) + 5.2, e(3) + 0.6], RIDE2 = [s(9), e(9) + 0.7];
    const platY = (t) => {
      if (t < s(3)) return Y(47) + 6;
      if (t < s(3) + 3.2) return lerp(Y(44), F, ss(s(3), s(3) + 3.2, t));
      if (t < RIDE1[0]) return F;
      if (t < s(4)) return lerp(F, Y(120), ss(RIDE1[0], RIDE1[1], t));
      if (t < s(7)) return F + 8;
      if (t < s(7) + 3.0) return lerp(F + 10, F, ss(s(7), s(7) + 3.0, t));
      if (t < s(9)) return F;
      if (t < s(10) + 0.8) return lerp(Y(171), Y(LV), ss(RIDE2[0], s(10) + 0.8, t));
      if (t < s(11) + 0.5) return Y(LV);
      return lerp(Y(LV), Y(LV) + 14, ss(s(11) + 0.5, e(11) + 1.5, t)); };
    const levelAt = y => clamp(Math.round(-y / H), 0, LV);
    const fakeLabel = (t) => { if (t >= s(6) && t < s(7)) { const seq = [48, 6, 202, 33, 132, 9, 250, 171]; return seq[Math.min(seq.length - 1, Math.floor((t - s(6)) / (e(6) - s(6)) * seq.length))]; }
      return t >= s(7) && t < s(9) ? 171 : 48; };

    const CAM = lookKeys([
      [0, 0.25, F + 2.2, 0.3, 0, F - 30, 0, 58], [e(0), 0.2, F + 0.6, 0.25, 0, F - 30, 0, 52],                 // hook: looking down the endless hole
      [s(1), 1.7, F + 1.8, 2.7, -2.3, F + 0.6, -0.6, 50], [e(1), 1.3, F + 1.6, 2.2, -2.3, F + 0.8, -0.6, 44],    // Goreng wakes up
      [s(2), 0.7, F + 1.4, 0.75, 2.45, F + 1.28, -0.3, 40], [e(2), 0.95, F + 1.38, 0.55, 2.45, F + 1.3, -0.3, 34], // Trimagasi
      [s(3), 2.5, F + 2.6, 2.75, 0, F + 1.4, 0, 52], [s(3) + 3.4, 2.2, F + 2.3, 2.5, 0, F + 0.2, 0, 48], [RIDE1[0] - 0.01, 2.2, F + 2.3, 2.5, 0, F + 0.2, 0, 48],
      [s(4), -0.7, F + 1.4, 0.75, -2.45, F + 1.28, -0.3, 40], [e(4), -0.95, F + 1.38, 0.55, -2.45, F + 1.3, -0.3, 34], // Goreng asks
      [s(5), 0.7, F + 1.4, 0.75, 2.45, F + 1.28, -0.3, 38], [s(5) + 2.9, 0.95, F + 1.38, 0.6, 2.45, F + 1.3, -0.3, 34],
      [s(5) + 3.0, 2.3, F + 1.6, 2.6, 0, F + 1.2, 0, 50], [e(5) + 0.5, 2.2, F + 1.5, 2.5, 0, F + 0.4, 0, 48],        // someone falls
      [s(6), 2.7, F + 2.8, 2.7, -0.6, F + 1.0, -2.6, 54], [e(6), 2.5, F + 2.7, 2.4, -0.4, F + 1.1, -2.8, 50],          // every month a new level
      [s(7), 2.5, F + 2.6, 2.75, 0, F + 1.4, 0, 52], [e(7), 2.2, F + 2.3, 2.5, 0, F + 0.2, 0, 46],                  // 171: empty
      [s(8), 0.0, F + 1.5, 0.8, 2.0, F + 1.45, -0.3, 44], [e(8), 0.6, F + 1.6, 0.1, 1.9, F + 1.62, -0.3, 34],     // that look
      [s(12), 0.35, Y(LV) + 1.1, 0.45, 0, Y(LV) + 60, 0, 60], [END, 0.3, Y(LV) + 1.5, 0.35, 0, Y(LV) + 60, 0, 48],   // looking up from the bottom
    ]);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const pY = platY(t);
      // ride-along cameras follow the moving platform
      if (t >= RIDE1[0] && t < s(4)) { x = 0.75; y = pY + 2.0; z = 1.4; yaw = Math.atan2(-(0 - 0.75), -(0 - 1.4)); pitch = -0.75; fov = 56; }
      if (t >= s(9) && t < s(10) + 0.8) { x = 0.85; y = pY + 2.25; z = 1.45; yaw = Math.atan2(0.95, 2.05); pitch = -0.42 - 0.12 * ss(s(9), e(9), t); fov = 54; }
      if (t >= s(10) + 0.8 && t < s(11)) { [x, y, z] = [-1.5, Y(LV) + 1.3, 2.5]; const k = ss(s(10) + 0.8, e(10), t); yaw = lerp(0.3, Math.atan2(-(2.35 + 1.5), -(-2.35 - 2.5)), k); pitch = lerp(-0.2, -0.28, k); fov = lerp(52, 40, k); }
      if (t >= s(11) && t < s(12)) { [x, y, z] = [-1.5, Y(LV) + 0.45, 2.0]; yaw = Math.atan2(-1.5, 2.0); pitch = Math.atan2(pY + 0.4 - y, 2.4); fov = 58; }
      pitch += 0.004 * Math.sin(t * 1.3); yaw += 0.004 * Math.sin(t * 0.9);
      const roll = kick(t, s(5) + 3.1, 0.02) + kick(t, s(7) + 3.0, 0.02) + kick(t, s(10) + 0.8, 0.03);
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();

      // the cell light follows the camera's level; red at 171 and during "that look"
      const lc = levelAt(y - 1.0); cellL.position.set(0, Y(lc) + 2.6, -0.5);
      const red = t >= s(7) && t < s(9); cellL.color.set(red ? '#ff2a1a' : '#e8ecf0'); hemi.color.set(red ? '#ff6a5a' : '#d8dce0'); hemi.intensity = red ? 0.35 : 0.55;
      const flick = t >= s(6) && t < s(7) ? (((t - s(6)) / (e(6) - s(6)) * 8) % 1 < 0.12 ? 0.1 : 1) : 1;
      cellL.intensity = (t > s(10) - 0.5 && t < s(12) ? 3.2 : 6) * flick;
      // level numbers around the camera
      signs.forEach((m, i) => { const l = clamp(lc - 3 + i, 0, LV); m.position.set(0, Y(l) + 2.05, -2.99); const lab = l === 48 ? fakeLabel(t) : l; m.material.map = numT(lab); m.material.needsUpdate = true; });

      // platform + food (less and less on the way down)
      plat.position.y = pY; const lvP = levelAt(pY);
      const fullness = t < s(7) ? clamp(1 - (lvP - 46) / 70, 0, 1) * (t > s(3) + 3.6 && t < RIDE1[0] ? 0.8 : 1) : 0;
      food.forEach(f => f.visible = fullness > f.userData.thr);
      pannacotta.visible = t > s(9);                 // the "message" they keep untouched
      crumbs.forEach(c => c.visible = t >= s(7));

      // people
      goreng.visible = trim.visible = t > s(1) - 0.1 && t < s(9); faller.visible = false; child.visible = t > s(10) && t < e(11) + 0.6;
      if (t < s(6)) { const up = ss(e(1) - 1.0, e(1) + 0.3, t);
        if (up < 0.5) { goreng.position.set(-2.45, F + 0.66, 0.35); goreng.rotation.set(-Math.PI / 2, 0, 0); walkPose(goreng, 0, 0); }
        else seat(goreng, -2.3, F + 0.53, -0.4, Math.PI / 2);
        seat(trim, 2.3, F + 0.53, -0.4, -Math.PI / 2);
        if (t > s(3) + 3.4 && t < RIDE1[0]) { trim.userData.armR.rotation.x = -1.2 - 0.3 * Math.sin(t * 6); }
      } else if (t < s(8)) { goreng.position.set(-2.45, F + 0.66, 0.35); goreng.rotation.set(-Math.PI / 2, 0, 0); trim.position.set(2.45, F + 0.66, 0.35); trim.rotation.set(-Math.PI / 2, 0, 0);
        walkPose(goreng, 0, 0); walkPose(trim, 0, 0); if (t > s(7)) seat(goreng, -2.3, F + 0.53, -0.4, Math.PI / 2); }
      else { seat(goreng, -2.3, F + 0.53, -0.4, Math.PI / 2); const k = ss(s(8) + 1.0, s(8) + 3.0, t); stand(trim, lerp(2.3, 1.9, k), F, lerp(-0.4, -0.3, k), -Math.PI / 2);
        if (k < 0.5) seat(trim, 2.3, F + 0.53, -0.4, -Math.PI / 2); trim.userData.head.rotation.x = 0.08 * k; }
      if (t >= s(9) && t < s(11) + 0.5) { goreng.visible = true; stand(goreng, -0.1, pY, -0.6, 0); }
      if (t >= s(11) + 0.5) { goreng.visible = true; stand(goreng, 1.7, Y(LV), 1.9, Math.PI * 1.15); goreng.userData.head.rotation.x = -0.5; }
      if (t > s(5) + 2.9 && t < e(5) + 0.4) { faller.visible = true; const k = (t - (s(5) + 2.9)) / 1.4; faller.position.set(0.1, F + 10 - k * k * 22, 0.2); faller.rotation.set(k * 5, 0.5, k * 3); walkPose(faller, k * 10, 1); }
      if (child.visible) { if (t < s(11) + 0.5) { seat(child, 2.35, Y(LV) + 0.02, -2.35, -Math.PI * 0.75); child.userData.head.rotation.x = 0.3; }
        else { seat(child, 0, pY + 0.05, 0.2, Math.PI * 0.9); child.userData.head.rotation.x = -0.3; } }

      // HUD
      let lab, lv = '', cls = '';
      if (t < s(1)) { lab = 'FLOORS'; lv = '333'; cls = 'red'; }
      else if (t < RIDE1[0]) { lab = 'LEVEL'; lv = '48'; }
      else if (t < s(4)) { lab = 'LEVEL'; lv = String(lvP); cls = lvP > 80 ? 'red' : ''; }
      else if (t < s(6)) { lab = 'LEVEL'; lv = '48'; }
      else if (t < s(7)) { lab = 'NEW MONTH · LEVEL'; lv = String(fakeLabel(t)); cls = fakeLabel(t) > 100 ? 'red' : ''; }
      else if (t < s(9)) { lab = 'LEVEL'; lv = '171'; cls = 'red'; }
      else if (t < s(10) + 0.8) { lab = 'LEVEL'; lv = String(lvP); cls = 'red'; }
      else if (t < s(12)) { lab = 'LEVEL'; lv = '333'; cls = 'red'; }
      else { lab = 'THE MESSAGE'; lv = '↑'; cls = 'red'; }
      ui.label(lab); ui.counter(lv, cls);
      ui.pop(1 + 0.3 * [s(1), s(3), s(6), s(7), s(9), s(10) + 0.8].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[e(0) - 0.3, s(5) + 3.0, s(7) + 3.0, s(10) + 0.8].map(c => t >= c ? 0.3 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('black', t > e(8) - 0.2 && t < s(9) ? 1 : 0);
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, END, { brown: true, freq: 140, gain: 0.25, attack: 1, release: 1 });                          // concrete hum
    S.pad([41.2, 61.7, 65.4], 0, END, 0.035, { type: 'sawtooth', lp: 280 });
    S.riser(0, e(0), 0.12); S.hit(e(0) - 0.3, 0.55);
    // platform: mechanical rumble while it moves
    const rumble = (a, b, g = 0.3) => { S.noise(a, b, { brown: true, freq: 90, gain: g, attack: 0.4, release: 0.4 }); S.tone(a, b - a, 55, 55, { type: 'square', gain: 0.03 }); };
    rumble(s(3), s(3) + 3.2); S.hit(s(3) + 3.2, 0.35); rumble(s(3) + 5.2, s(4), 0.35);
    for (let t = s(3) + 3.6; t < s(3) + 5; t += 0.25) S.noise(t, t + 0.05, { type: 'highpass', freq: 2500, gain: 0.08 }); // cutlery
    S.whisper(s(5) + 2.8, 0.6, 0.18); S.noise(s(5) + 2.9, s(5) + 4.3, { type: 'bandpass', freq: 700, sweepTo: 200, q: 1, gain: 0.25, attack: 0.05, release: 0.3 }); // someone falls
    for (let i = 0; i < 8; i++) S.hit(s(6) + i * (e(6) - s(6)) / 8, 0.18);                                // new month: lights flick
    rumble(s(7), s(7) + 3.0); S.hit(s(7) + 3.0, 0.45);
    S.heart(s(8), e(8), 68, 0.3); S.riser(s(8), e(8), 0.15); S.cut(e(8) - 0.2, s(9)); S.hit(e(8) - 0.2, 0.6);
    rumble(s(9), s(10) + 0.8, 0.4); S.hit(s(10) + 0.8, 0.55);
    S.bells(s(10) + 1.4, [523.3, 659.3, 784], 0.5, 0.035);
    rumble(s(11) + 0.5, e(11) + 0.6, 0.3); S.bells(s(12), [784, 659.3, 523.3, 392], 0.6, 0.035); S.hit(END, 0.7);
  },
});
