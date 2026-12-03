// Urban legend: the killer in the back seat. No violence shown: the figure only sits up and ducks.
import { boot, THREE, lerp, ss, rng, kick, canvasTex, glow, std, box as _box, person, walkPose } from '../shorts-lib/engine.js';
import { addFace, setFace } from '../shorts-lib/faces.js';

boot({
  title: 'The <span class="red">back seat</span>',
  speakers: { am_michael: { name: 'TRUCK DRIVER', color: '#ffb060' } },
  endHTML: `<div class="tag">URBAN LEGEND</div>
    <div class="q">Will <span class="red">you</span> check the back seat tonight?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>ALWAYS</div><div><b>&#128172;</b>NOW I WILL</div></div>
    <div class="fact">Versions of this legend have been told since the 1960s, and it has been retold many times since. No real case behind it was ever confirmed.</div>
    <div class="follow">Follow for more urban legends</div>`,
  exposure: 1.15,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    const NIGHT = new THREE.Color('#060810'); scene.background = NIGHT.clone(); scene.fog = new THREE.Fog(NIGHT.clone(), 20, 160);
    const hemi = new THREE.HemisphereLight('#6a7aa0', '#181814', 0.85); scene.add(hemi);
    const moon = new THREE.DirectionalLight('#8a9ac8', 1.0); moon.position.set(-30, 40, -20); scene.add(moon);
    const fill = new THREE.PointLight('#c0c8e0', 0.35, 3, 1.5); camera.add(fill); scene.add(camera);
    const r = rng(1964);

    // ---------- the car (open interior; front is -z) ----------
    function car(color) {
      const g = new THREE.Group(); const c = std(color, { roughness: 0.5, metalness: 0.3 });
      box(1.9, 0.42, 4.4, c, 0, 0.4, 0, g); [-0.92, 0.92].forEach(x => box(0.08, 0.48, 2.6, c, x, 0.84, 0.15, g));
      box(1.85, 0.3, 1.2, c, 0, 0.75, -1.6, g); box(1.85, 0.3, 0.8, c, 0, 0.75, 1.8, g); box(1.7, 0.06, 2.1, c, 0, 1.5, 0.3, g);
      [[-0.85, -0.85, 0.5], [0.85, -0.85, 0.5], [-0.85, 0.35, 0], [0.85, 0.35, 0], [-0.85, 1.35, -0.45], [0.85, 1.35, -0.45]].forEach(([x, z, tilt]) => { const p = box(0.08, 0.46, 0.1, c, x, 1.28, z, g); p.rotation.x = tilt; });
      box(1.7, 0.26, 0.35, '#1a1a1c', 0, 0.92, -0.85, g); const dashG = glow('#5aff9a', 0.4, 0.15, 0.35); dashG.position.set(-0.4, 1.0, -0.68); g.add(dashG);
      [-0.4, 0.4].forEach(x => { box(0.55, 0.12, 0.55, '#2a2420', x, 0.56, -0.1, g); const b = box(0.55, 0.62, 0.12, '#2a2420', x, 0.92, 0.22, g); b.rotation.x = -0.12; box(0.3, 0.18, 0.1, '#2a2420', x, 1.3, 0.27, g); });
      box(1.65, 0.12, 0.55, '#2a2420', 0, 0.56, 0.95, g); const rb = box(1.65, 0.62, 0.12, '#2a2420', 0, 0.92, 1.3, g); rb.rotation.x = -0.15;
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 20), std('#111')); wheel.position.set(-0.4, 1.0, -0.58); wheel.rotation.x = -0.5; g.add(wheel);
      [[-0.95, -1.4], [0.95, -1.4], [-0.95, 1.45], [0.95, 1.45]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.25, 14), std('#111')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.33, z); g.add(w); });
      [-0.65, 0.65].forEach(x => { const h = glow('#fff4d0', 0.7, 0.7, 0.9); h.position.set(x, 0.75, -2.25); g.add(h); const tl = glow('#ff2010', 0.45, 0.45, 0.85); tl.position.set(x, 0.85, 2.22); g.add(tl); });
      const sp = new THREE.SpotLight('#fff0d0', 50, 60, 0.45, 0.5, 1.3); sp.position.set(0, 0.9, -2.3); sp.target.position.set(0, 0, -22); g.add(sp, sp.target);
      const flood = new THREE.PointLight('#f4f6ff', 0, 5, 1.2); flood.position.set(0, 1.4, 2.6); g.add(flood); g.userData.flood = flood; const dome = new THREE.PointLight('#8aa0d0', 0, 3, 1.4); dome.position.set(0.3, 1.42, 0.2); g.add(dome); g.userData.dome = dome;
      scene.add(g); return g;
    }
    const C = car('#5a6a9a');
    const SK = '#e8c4a4';
    const woman = person({ shirt: '#8a2a3a', pants: '#2a2a34', skin: SK, hair: '#4a2a18', longHair: true, h: 0.92, face: false }); addFace(woman, 'normal', SK); C.add(woman);
    woman.position.set(-0.4, 0.62 - 0.88 * 0.92, -0.08); woman.rotation.y = Math.PI; woman.userData.legL.rotation.x = woman.userData.legR.rotation.x = -Math.PI / 2;
    woman.userData.armL.rotation.x = woman.userData.armR.rotation.x = -1.15;
    const hid = person({ shirt: '#121214', pants: '#121214', skin: '#121214', hair: '#121214', hood: true, h: 0.98, face: false }); C.add(hid);
    hid.rotation.y = Math.PI; hid.userData.legL.rotation.x = hid.userData.legR.rotation.x = -Math.PI / 2;
    const setUp = (u) => { hid.position.set(0.05, 0.62 - 0.88 * 0.98 - 0.3 * (1 - u), 0.98 - 0.3 * (1 - u)); hid.rotation.x = -0.9 * (1 - u); };

    // ---------- the truck ----------
    const T = new THREE.Group(); box(2.5, 2.2, 2.4, '#8a1a1a', 0, 2.0, 0, T); box(2.5, 1.2, 1.6, '#8a1a1a', 0, 1.5, -1.9, T); box(2.3, 0.9, 0.08, '#0a0c10', 0, 2.5, -1.21, T);
    box(2.6, 3.4, 10, '#b8b8b0', 0, 2.6, 6.4, T); [[-1.2, -1.5], [1.2, -1.5], [-1.2, 3], [1.2, 3], [-1.2, 9], [1.2, 9]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 14), std('#111')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.55, z); T.add(w); });
    const tGl = [-0.9, 0.9].map(x => { const h = glow('#fffbe8', 1.2, 1.2, 0.95); h.position.set(x, 1.3, -2.75); T.add(h); return h; });
    const tSp = new THREE.SpotLight('#fffbe8', 40, 90, 0.5, 0.5, 1.2); tSp.position.set(0, 1.4, -2.8); tSp.target.position.set(0, 0.8, -30); T.add(tSp, tSp.target); scene.add(T);
    const trucker = person({ shirt: '#4a6a8a', pants: '#2a3040', skin: '#d8b090', hair: '#5a4030', h: 1.05, face: false }); addFace(trucker, 'normal', '#d8b090'); scene.add(trucker);
    box(0.32, 0.08, 0.32, '#b03020', 0, 0.33, 0, trucker.userData.head); const trL = new THREE.PointLight('#d0d8ff', 5, 6, 1.4); scene.add(trL);                                                     // cap

    // ---------- the highway (x 0, toward -z) ----------
    const road = new THREE.Mesh(new THREE.PlaneGeometry(9, 2200), std('#18181a')); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -1050); scene.add(road);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 2600), std('#0c1008')); ground.rotation.x = -Math.PI / 2; ground.position.set(300, 0, -900); scene.add(ground);
    const dash = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.15, 3), std('#c8c0a0'), 300); const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
    for (let i = 0; i < 300; i++) { M4.compose(new THREE.Vector3(0, 0.02, 40 - i * 7.2), Q, new THREE.Vector3(1, 1, 1)); dash.setMatrixAt(i, M4); } scene.add(dash);
    const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(2, 9, 7), std('#0a140c'), 700);
    for (let i = 0; i < 700; i++) { const sg = i % 2 ? 1 : -1; M4.compose(new THREE.Vector3(sg * (11 + r() * 30), 4.5, 60 - i * 3.1), new THREE.Quaternion(), new THREE.Vector3(1, 0.8 + r() * 0.6, 1)); trees.setMatrixAt(i, M4); } scene.add(trees);
    const poles = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 7, 0.2), std('#2a2018'), 60); for (let i = 0; i < 60; i++) { M4.compose(new THREE.Vector3(6.5, 3.5, 40 - i * 36), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)); poles.setMatrixAt(i, M4); } scene.add(poles);

    // ---------- gas station (x 300) ----------
    const GS = 300; box(12, 0.5, 9, '#d8d8d8', GS, 4.6, 0); const under = new THREE.Mesh(new THREE.PlaneGeometry(11, 8), new THREE.MeshBasicMaterial({ color: '#f4f8ff' })); under.rotation.x = Math.PI / 2; under.position.set(GS, 4.33, 0); scene.add(under);
    [-4, 4].forEach(x => box(0.3, 4.4, 0.3, '#c8c8c8', GS + x, 2.2, 0)); const gsL = new THREE.PointLight('#f0f4ff', 18, 18, 1.2); gsL.position.set(GS, 4, 0); scene.add(gsL);
    [-0.2].forEach(x => { box(0.7, 1.6, 0.5, '#b02020', GS + x, 0.8, 0); box(0.6, 0.4, 0.05, '#101418', GS + x, 1.25, 0.26); });
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), std('#2a2a2c')); pad.rotation.x = -Math.PI / 2; pad.position.set(GS, 0.015, -3); scene.add(pad);
    box(10, 0.9, 0.3, '#5a5040', GS, 0.45, -8); box(10, 0.8, 0.3, '#5a5040', GS, 2.8, -8); [-5, 5].forEach(x => box(0.3, 3.2, 0.3, '#5a5040', GS + x, 1.6, -8));
    box(10, 3.2, 0.3, '#4a4234', GS, 1.6, -13); [-5, 5].forEach(x => box(0.3, 3.2, 5, '#4a4234', GS + x, 1.6, -10.5)); box(10.4, 0.3, 5.4, '#3a3430', GS, 3.3, -10.5);
    const shopL = new THREE.PointLight('#fff0c8', 8, 9, 1.3); shopL.position.set(GS + 1, 2.6, -10); scene.add(shopL); box(4, 1.0, 0.8, '#6a5a48', GS + 2, 0.5, -9.4);
    for (let i = 0; i < 4; i++) box(1.2, 1.8, 0.4, ['#a04040', '#4060a0', '#40a060', '#c0a040'][i], GS - 3.6 + i * 1.3, 0.9, -12.6);
    const cashier = person({ shirt: '#3a5a3a', pants: '#2a2a2a', skin: '#e0c0a0', hair: '#6a6a6a', h: 1.0, face: false }); addFace(cashier, 'normal', '#e0c0a0'); cashier.position.set(GS + 2, 0, -10.2); scene.add(cashier);
    const sign = glow('#ff4a2a', 3, 1, 0.5); sign.position.set(GS, 5.4, 4.5); scene.add(sign);

    // ---------- her house (x 500) + parking lot (x 700) ----------
    const H = 500; box(12, 5, 8, '#4a4a52', H - 1, 2.5, -10); box(13, 0.4, 9, '#2a2a30', H - 1, 5.2, -10); box(1.1, 2.2, 0.1, '#3a2a20', H - 3, 1.1, -5.95);
    const porch = new THREE.PointLight('#ffd8a0', 6, 12, 1.4); porch.position.set(H - 3, 2.8, -5); scene.add(porch); const porchG = glow('#ffd8a0', 0.8, 0.8, 0.9); porchG.position.set(H - 3, 2.6, -5.8); scene.add(porchG);
    const drive = new THREE.Mesh(new THREE.PlaneGeometry(4, 40), std('#2a2a2c')); drive.rotation.x = -Math.PI / 2; drive.position.set(H, 0.015, 10); scene.add(drive);
    const street = new THREE.Mesh(new THREE.PlaneGeometry(80, 8), std('#18181a')); street.rotation.x = -Math.PI / 2; street.position.set(H, 0.02, 18); scene.add(street);
    const P = 700; const lot = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), std('#1e1e20')); lot.rotation.x = -Math.PI / 2; lot.position.set(P, 0.015, 0); scene.add(lot);
    for (let i = -3; i <= 3; i++) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 5), std('#c8c8c0')); ln.rotation.x = -Math.PI / 2; ln.position.set(P + i * 2.8 + 1.4, 0.02, 0); scene.add(ln); }
    box(0.2, 6, 0.2, '#3a3a3a', P - 6, 3, -4); const lampL = new THREE.SpotLight('#ffcc88', 30, 18, 0.7, 0.6, 1.3); lampL.position.set(P - 6, 6, -4); lampL.target.position.set(P - 2, 0, 0); scene.add(lampL, lampL.target);
    const lampG = glow('#ffcc88', 1.2, 1.2, 0.8); lampG.position.set(P - 6, 6, -4); scene.add(lampG);

    // ---------- motion ----------
    const dt = 0.05, N = Math.ceil(END / dt) + 2, zt = new Float32Array(N); let z = 0;
    for (let i = 1; i < N; i++) { const t = i * dt; const v = t > s(5) && t < s(6) ? lerp(26, 40, ss(s(5), s(5) + 2, t)) : 26; z -= v * dt; zt[i] = z; }
    const carZ = t => zt[Math.min(N - 1, Math.floor(t / dt))];
    const hbAt = [0.8, 1.8, 2.8, 4.2, 5.1, s(4) + 0.5, s(4) + 1.6, s(4) + 2.7, s(4) + 3.8, s(4) + 4.9, s(9) + 2.0, s(9) + 5.2, s(9) + 8.0];
    const hb = t => (t > s(5) && t < s(6) ? 0.55 : 0) + hbAt.reduce((m, c) => Math.max(m, t >= c && t < c + 0.55 ? 1 - (t - c) / 0.55 * 0.4 : 0), 0);
    const upAt = t => { if (t > s(2) && t < s(3)) return 0.75; if (t > s(9) && t < s(10)) { for (const c of [s(9) + 2.0, s(9) + 5.2, s(9) + 8.0]) { if (t > c - 1.6 && t < c) return ss(c - 1.6, c - 0.2, t); if (t >= c && t < c + 0.5) return 1 - ss(c, c + 0.35, t); } return 0; }
      if (t > END - 1.3) return 0.6 * ss(END - 1.3, END - 0.5, t); return 0; };
    const ease = (a, b, t0, t1, t) => a.map((v, i) => lerp(v, b[i], ss(t0, t1, t)));
    // camera shots: [t0, t1, frame('car'|'world'), A, B]
    const SH = [
      [0, 3.4, 'car', [0.3, 1.42, -0.3, 0.1, 1.35, 10, 64], [0.3, 1.42, -0.15, 0.1, 1.35, 10, 58]],
      [3.4, s(1), 'car', [4.2, 1.6, -4, 0, 1.2, 5, 50], [4.2, 1.9, 1, 0, 1.4, 9, 50]],
      [s(1), s(1) + 2.8, 'car', [-5, 6, -14, 0, 1, 0, 50], [-4, 4.5, -10, 0, 1, 0, 50]],
      [s(1) + 2.8, s(2), 'car', [-0.2, 1.3, -2.7, -0.4, 1.25, -0.08, 40], [-0.25, 1.3, -2.4, -0.4, 1.25, -0.08, 38]],
      [s(2), s(2) + 3.2, 'world', [GS + 2.5, 1.95, -11.2, GS - 1.5, 1.0, 0, 46], [GS + 2.4, 1.9, -10.9, GS - 1.5, 1.0, 0.3, 42]],
      [s(2) + 3.2, s(3), 'world', [GS + 1.9, 1.65, -6.2, GS + 2, 1.62, -10.2, 40], [GS + 1.95, 1.65, -7.0, GS + 2, 1.62, -10.2, 36]],
      [s(3), s(4), 'car', [0.3, 1.42, -0.3, 0.1, 1.35, 10, 60], [0.3, 1.42, -0.15, 0.1, 1.35, 10, 52]],
      [s(4), s(5), 'car', [-0.2, 1.3, -2.7, -0.4, 1.25, -0.08, 40], [-0.3, 1.3, -2.2, -0.4, 1.25, -0.08, 34]],
      [s(5), s(6), 'car', [3.6, 0.8, -4, 0, 1.0, 5, 54], [3.6, 1.0, -1, 0, 1.3, 8, 54]],
      [s(6), s(7), 'world', [H + 7, 3, 12, H, 1, 3, 50], [H + 6, 2.6, 8, H, 1, 4, 48]],
      [s(7), s(8), 'world', [H + 6, 1.8, 7, H - 1.3, 1.2, 5, 50], [H + 5, 1.7, 4, H - 1.3, 1.2, 2, 48]],
      [s(8), s(9), 'car', [-2.4, 1.55, -1.8, -0.9, 1.35, 0.1, 50], [-2.2, 1.55, -1.5, -0.9, 1.35, 0.1, 46]],
      [s(9), s(10), 'car', [-0.02, 1.4, -0.72, 0.05, 1.05, 1.1, 62], [-0.02, 1.4, -0.68, 0.05, 1.08, 1.1, 56]],
      [s(10), s(11), 'world', [P + 4, 2.4, 5, P, 0.9, 0.5, 48], [P + 2.6, 1.8, 3, P, 0.9, 0.5, 46]],
      [s(11), END + 1, 'world', [P + 1.6, 2.1, 0.9, P + 0.1, 0.65, 0.95, 50], [P + 1.45, 2.05, 0.92, P + 0.1, 0.65, 0.95, 42]],
    ];

    const setF = (p, k, sk) => { const key = k; if (p.userData._fk !== key) { p.userData._fk = key; setFace(p, k, sk); } };
    return (t) => {
      // where is the car?
      const onHwy = t < s(2) || (t > s(3) && t < s(6)) || (t > s(9) && t < s(10));
      const cz = carZ(t);
      if (onHwy) { C.position.set(1.8, 0, cz); C.rotation.y = 0; }
      else if (t < s(3)) { C.position.set(GS - 1.8, 0, 0.5); }
      else if (t < s(9)) { C.position.set(H, 0, lerp(20, 1.5, ss(s(6), s(6) + 3.5, t))); C.rotation.y = 0; }
      else { C.position.set(P + 0.3 - 0.38, 0, 0); }
      // the truck
      const gap = t < s(1) ? 15 : t < s(4) ? lerp(70, 13, ss(s(3), s(3) + 3.5, t)) : t < s(5) ? 12 : 10.5;
      if (onHwy && t > 0) { T.visible = t < s(1) || t > s(3); T.position.set(1.8, 0, cz + gap); }
      else if (t > s(6) && t < s(9)) { T.visible = true; T.position.set(H, 0, lerp(40, 14, ss(s(6) + 0.5, s(6) + 4.5, t))); }
      else T.visible = false;
      const h = hb(t); tGl.forEach(g => g.scale.setScalar(1.1 + 1.4 * h)); tSp.intensity = 40 + 260 * h; C.userData.flood.intensity = 7 * h; C.userData.dome.intensity = (t > s(9) && t < s(10)) || t > s(11) ? 1.6 : 0;
      // the hidden man
      setUp(upAt(t)); hid.visible = !(t > s(6) && t < s(9));
      // people
      woman.visible = !(t > s(2) && t < s(3)) && t < s(10);
      setF(woman, t > s(3) + 1 && t < s(10) ? 'scared' : 'normal', SK); setF(cashier, t > s(2) + 3.2 ? 'scared' : 'normal', '#e0c0a0');
      cashier.visible = t > s(2) && t < s(3); cashier.userData.head.rotation.y = -0.25;
      trucker.visible = t > s(7) - 0.2 && t < s(9); trL.intensity = trucker.visible ? 5 : 0; trL.position.set(trucker.position.x - 1, 2.6, trucker.position.z - 1.5);
      if (trucker.visible) { const k = ss(s(7), e(7) - 0.3, t); trucker.position.set(lerp(H - 1.3, H - 1.45, k), 0, lerp(12, 1.8, k)); trucker.rotation.y = t < e(7) - 0.3 ? Math.PI : Math.PI / 2;
        walkPose(trucker, t * 11, t < e(7) - 0.3 ? 1.2 : 0); trucker.userData.armR.rotation.x = t > s(8) ? -1.6 + 0.3 * Math.sin(t * 9) : trucker.userData.armR.rotation.x; setF(trucker, t > s(8) ? 'scared' : 'normal', '#d8b090'); }
      // camera
      const sh = SH.find(q => t >= q[0] && t < q[1]) || SH[SH.length - 1];
      let [cx, cy, czz, tx, ty, tz, fov] = ease(sh[3], sh[4], sh[0], sh[1], t);
      if (sh[2] === 'car') { const p = C.position; cx += p.x; cy += p.y; czz += p.z; tx += p.x; ty += p.y; tz += p.z; }
      const yaw = Math.atan2(-(tx - cx), -(tz - czz)), pitch = Math.atan2(ty - cy, Math.hypot(tx - cx, tz - czz));
      const sp = t > s(5) && t < s(6) ? 0.012 : onHwy ? 0.003 : 0;
      const roll = kick(t, s(8), 0.03) + kick(t, s(9) + 2.0, 0.02) + kick(t, s(9) + 5.2, 0.02) + 0.003 * Math.sin(t * 0.7);
      camera.position.set(cx, cy + sp * Math.sin(t * 31), czz); camera.rotation.set(pitch + sp * Math.sin(t * 23), yaw + 0.003 * Math.sin(t * 0.9), roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();
      const mph = Math.round(lerp(55, 90, ss(s(5), s(5) + 2.5, t)));
      const Hd = [['HIGH BEAMS', 'AGAIN', 'red'], ['DRIVING HOME', '11:48 PM'], ['GAS STATION', 'THE STARE', 'red'], ['BEHIND HER', 'A TRUCK'], ['HIGH BEAMS', 'AGAIN', 'red'], ['SPEED', mph + ' MPH', 'red'], ['HOME', 'TRUCK STOPS'],
        ['THE DRIVER', 'RUNNING', 'red'], ['BACK SEAT', 'NOT EMPTY', 'red'], ['EVERY FLASH', 'HE DUCKED', 'red'], ['URBAN LEGEND', 'SINCE THE 60s'], ['YOUR CAR', 'CHECK IT', 'red']];
      let li = 0; for (let i = 0; i < Hd.length; i++) if (t >= s(i) - 0.05) li = i; ui.label(Hd[li][0]); ui.counter(Hd[li][1], Hd[li][2] || '');
      ui.pop(1 + 0.3 * [s(1), s(2) + 3.2, s(4), s(6), s(8), s(9) + 2, END - 0.6].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[s(2) + 3.2, s(8), s(9) + 2.0, s(9) + 5.2, s(9) + 8.0, END - 0.6].map(c => t >= c ? 0.26 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('flash', Math.max(0.35 * Math.max(0, h - 0.5), ...[s(1), s(2), s(6), s(10)].map(c => t >= c && t < c + 0.2 ? 0.3 * (1 - (t - c) / 0.2) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, s(2), { brown: true, freq: 120, gain: 0.22, attack: 0.5, release: 0.4 }); S.noise(s(3), s(6), { brown: true, freq: 130, gain: 0.24, attack: 0.4, release: 0.6 });
    S.noise(s(9), s(10), { brown: true, freq: 120, gain: 0.2, attack: 0.4, release: 0.6 }); S.pad([49, 58.3, 73.4], 0, END, 0.03, { type: 'sawtooth', lp: 300 });
    [0.8, 1.8, 2.8].forEach(t => S.tone(t, 0.6, 200, 190, { type: 'square', gain: 0.02 })); S.tone(s(3) + 1, 1.2, 220, 215, { type: 'square', gain: 0.05 });   // truck horn
    S.tone(s(2) + 0.3, 1.4, 900, 900, { type: 'sine', gain: 0.004 }); S.hit(s(2) + 3.2, 0.4); S.heart(s(4), s(7), 96, 0.24);
    S.noise(s(5), s(6), { type: 'bandpass', freq: 400, q: 0.7, gain: 0.12, attack: 1, release: 0.5 });
    for (let t = s(7) + 0.2; t < e(7) - 0.3; t += 0.28) S.noise(t, t + 0.06, { type: 'lowpass', freq: 500, gain: 0.18 });
    S.hit(s(8), 0.6); [s(9) + 2.0, s(9) + 5.2, s(9) + 8.0].forEach(t => S.hit(t, 0.4)); S.whisper(s(10) + 1, 2.5, 0.07); S.riser(s(11) - 1, END - 0.6, 0.1); S.hit(END - 0.6, 0.7);
  },
});
