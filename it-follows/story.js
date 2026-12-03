// Movie recap: It Follows (2014). Original blocky look; the follower only ever walks.
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, glow, std, box as _box, person, walkPose } from '../shorts-lib/engine.js';
import { addFace, setFace } from '../shorts-lib/faces.js';

boot({
  title: '<span class="red">It Follows</span>',
  speakers: { am_michael: { name: 'HUGH', color: '#8ab8ff' } },
  endHTML: `<div class="tag">MOVIE RECAP</div>
    <div class="q">Would <span class="red">you</span> pass it on?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>YES, INSTANTLY</div><div><b>&#128172;</b>NEVER</div></div>
    <div class="fact">It Follows (2014) was inspired by a recurring nightmare the director had as a kid: something slowly walking toward him.</div>
    <div class="follow">Follow for more movie stories</div>`,
  exposure: 1.1,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    const DUSK = new THREE.Color('#5a4a5a'), NIGHT = new THREE.Color('#0a0c14'), VOID = new THREE.Color('#030304'), DAY = new THREE.Color('#a8b0b8');
    scene.background = DUSK.clone(); scene.fog = new THREE.Fog(DUSK.clone(), 25, 140);
    const hemi = new THREE.HemisphereLight('#d8c8d8', '#3a3a30', 0.9); scene.add(hemi);
    const sun = new THREE.DirectionalLight('#ffb890', 0.9); sun.position.set(-30, 12, -60); scene.add(sun);
    const fill = new THREE.PointLight('#f0e8f0', 0.4, 4, 1.5); camera.add(fill); scene.add(camera);
    const r = rng(2014);

    // ---------- the suburb street (x 0, along z) ----------
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 420), std('#3a4a2a')); ground.rotation.x = -Math.PI / 2; ground.position.z = -110; scene.add(ground);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(8, 420), std('#2a2a2c')); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -110); scene.add(road);
    [-5.5, 5.5].forEach(x => { const sw = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 420), std('#8a8a84')); sw.rotation.x = -Math.PI / 2; sw.position.set(x, 0.02, -110); scene.add(sw); });
    const lamps = []; for (let z = 40; z > -260; z -= 26) [-1, 1].forEach(sg => { const x = sg * 7.2; box(0.15, 5, 0.15, '#2a2a2a', x, 2.5, z + sg * 6); const g = glow('#ffd8a0', 1.4, 1.4, 0); g.position.set(x - sg * 0.4, 5, z + sg * 6); scene.add(g); lamps.push(g); });
    const houseC = ['#b8a890', '#8a9aa8', '#a89878', '#c8c0b0', '#7a8a7a'];
    for (let z = 30, i = 0; z > -250; z -= 15, i++) [-1, 1].forEach(sg => { const x = sg * (16 + r() * 3); box(9, 5, 8, houseC[(i + (sg > 0)) % 5], x, 2.5, z); const rf = box(9.6, 0.3, 5.2, '#3a3030', x, 5.9, z + 2); rf.rotation.x = 0.5; const rf2 = box(9.6, 0.3, 5.2, '#3a3030', x, 5.9, z - 2); rf2.rotation.x = -0.5;
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ color: r() < 0.5 ? '#ffd890' : '#2a2a30' })); w.position.set(x - sg * 4.52, 2.6, z + 1.5); w.rotation.y = -sg * Math.PI / 2; scene.add(w);
      const t = new THREE.Mesh(new THREE.SphereGeometry(2 + r(), 8, 6), std('#2a3a22')); t.position.set(sg * 10.5, 3.2, z - 6); scene.add(t); box(0.3, 2.2, 0.3, '#3a2a1e', sg * 10.5, 1.1, z - 6); });
    const parked = new THREE.Group(); box(1.9, 0.8, 4.4, '#6a2a2a', 0, 0.65, 0, parked); box(1.7, 0.6, 2.2, '#5a2222', 0, 1.35, 0.2, parked); parked.position.set(-2.6, 0, -120); scene.add(parked);

    // ---------- the car at night (x 300) ----------
    const CX = 300; const lot = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), std('#1e1e20')); lot.rotation.x = -Math.PI / 2; lot.position.set(CX, 0.015, -10); scene.add(lot);
    const car = new THREE.Group(); const cm = std('#4a5a5a', { roughness: 0.5, metalness: 0.3 });
    box(1.9, 0.42, 4.4, cm, 0, 0.4, 0, car); [-0.92, 0.92].forEach(x => box(0.08, 0.48, 2.6, cm, x, 0.84, 0.15, car)); box(1.85, 0.3, 1.2, cm, 0, 0.75, -1.6, car); box(1.85, 0.3, 0.8, cm, 0, 0.75, 1.8, car); box(1.7, 0.06, 2.1, cm, 0, 1.5, 0.3, car);
    [[-0.85, -0.85], [0.85, -0.85], [-0.85, 1.35], [0.85, 1.35]].forEach(([x, z]) => box(0.08, 0.46, 0.1, cm, x, 1.28, z, car)); [-0.4, 0.4].forEach(x => { box(0.55, 0.12, 0.55, '#2a2420', x, 0.56, -0.1, car); box(0.55, 0.62, 0.12, '#2a2420', x, 0.92, 0.22, car); });
    box(1.7, 0.26, 0.35, '#1a1a1c', 0, 0.92, -0.85, car); car.position.set(CX, 0, 0); scene.add(car);
    const carL = new THREE.PointLight('#a8b8e0', 2.5, 4, 1.4); carL.position.set(CX, 1.4, -1.2); scene.add(carL);
    const lotLamp = new THREE.SpotLight('#ffcc88', 40, 50, 0.6, 0.6, 1.2); lotLamp.position.set(CX + 8, 8, -22); lotLamp.target.position.set(CX, 0, -20); scene.add(lotLamp, lotLamp.target);

    // ---------- school yard (x 400) and the chain (x 600) ----------
    const SY = 400; const yard = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), std('#6a6a64')); yard.rotation.x = -Math.PI / 2; yard.position.set(SY, 0.015, -20); scene.add(yard);
    box(40, 7, 10, '#8a5a4a', SY, 3.5, 6); for (let i = 0; i < 8; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.6), new THREE.MeshBasicMaterial({ color: '#c8d8e0' })); w.position.set(SY - 16 + i * 4.5, 4.5, 0.98); scene.add(w); }
    const CH = 600; const chainP = []; const chainL = [];
    for (let i = 0; i < 6; i++) { const p = person({ shirt: ['#5a5a6a', '#6a4a3a', '#3a5a4a', '#4a5a7a', '#d8a8b0', '#8a6a3a'][i], pants: '#2a2a2a', skin: '#d8b898', hair: '#3a2a1a', h: 1, face: false }); addFace(p, 'normal', '#d8b898'); p.position.set(CH + (i - 2.5) * 1.6, 0, 0); scene.add(p); chainP.push(p);
      const l = new THREE.SpotLight('#fff4e8', 0, 6, 0.35, 0.5, 1.2); l.position.set(p.position.x, 4, 1); l.target.position.set(p.position.x, 0, 0); scene.add(l, l.target); chainL.push(l); }
    const links = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: '#ff2a1a', transparent: true, opacity: 0 })); m.position.set(CH + (i - 2) * 1.6, 1.0, 0.3); scene.add(m); return m; });
    const mark = glow('#ff2a1a', 1.6, 1.6, 0); scene.add(mark);

    // ---------- people ----------
    const SK = '#e8c8b0';
    const jay = person({ shirt: '#d8a8b0', pants: '#3a4a6a', skin: SK, hair: '#7a5030', longHair: true, h: 0.96, face: false }); addFace(jay, 'normal', SK); scene.add(jay);
    const hugh = person({ shirt: '#4a5a7a', pants: '#2a2a30', skin: '#e0c0a0', hair: '#2a1a10', h: 1.0, face: false }); addFace(hugh, 'normal', '#e0c0a0'); scene.add(hugh);
    const fr = [person({ shirt: '#6a8a5a', pants: '#3a3a3a', skin: '#c8a080', hair: '#1a1a1a', h: 0.95, face: false }), person({ shirt: '#e0c050', pants: '#4a4a5a', skin: SK, hair: '#c8a060', longHair: true, h: 0.92, face: false })];
    fr.forEach(p => { addFace(p, 'normal', p === fr[0] ? '#c8a080' : SK); scene.add(p); });
    const followers = [person({ shirt: '#d8dce0', pants: '#d8dce0', skin: '#d8d0c8', hair: '#c8c8c8', dress: true, longHair: true, h: 0.92, face: false }),
      person({ shirt: '#2e2e30', pants: '#2a2a2a', skin: '#d0b8a0', hair: '#1a1a1a', h: 1.22, face: false }),
      person({ shirt: '#6a8a5a', pants: '#3a3a3a', skin: '#c8a080', hair: '#1a1a1a', h: 0.95, face: false }),
      person({ shirt: '#5a6a8a', pants: '#3a3a40', skin: '#e0c4a8', hair: '#5a4a3a', h: 1.0, face: false })];
    followers.forEach((p, i) => { addFace(p, 'void', ['#d8d0c8', '#d0b8a0', '#c8a080', '#e0c4a8'][i]); scene.add(p); });
    const fLight = new THREE.PointLight('#e0d8f0', 0, 7, 1.4); scene.add(fLight);

    // ---------- camera ----------
    const RUN0 = s(10), RUN1 = s(10) + 3.6; const jayRunZ = t => -140 - 6 * Math.max(0, Math.min(t, RUN1) - RUN0);
    const K = [
      [0, 0, 1.6, 0, 0, 1.4, -20, 50], [e(0), 0, 1.6, -3, 0, 1.5, -20, 44],                                              // walking toward you
      [s(1), 30, 34, 10, 0, 0, -50, 50], [e(1), 24, 28, 2, 0, 0, -50, 48],                                              // the suburb
      [s(2), CX - 0.1, 1.35, -3.6, CX, 1.2, 0, 42], [e(2), CX - 0.1, 1.35, -3.0, CX, 1.2, 0, 38],                          // the date
      [s(3), CX - 0.5, 1.3, -2.2, CX - 0.4, 1.38, -0.08, 34], [s(3) + 2.6, CX - 0.48, 1.3, -2.0, CX - 0.4, 1.38, -0.08, 30],   // Hugh
      [s(3) + 2.7, CX + 1.4, 1.6, 3.8, CX, 1.2, -26, 46], [e(3), CX + 1.2, 1.6, 3.2, CX, 1.2, -26, 40],                    // something walking toward the car
      [s(4), 0, 1.6, -48, 0, 1.4, -66, 44], [e(4), 0, 1.6, -50, 0, 1.4, -66, 40],                                        // anyone
      [s(5), 6.7, 1.75, -77.4, 5.8, 1.3, -100, 46], [s(5) + 4, 6.6, 1.75, -77.6, 5.8, 1.3, -100, 40], [s(5) + 4.1, 5.2, 1.9, -99, 6, 1.2, -80, 46], [e(5), 5.3, 1.9, -98.4, 6, 1.2, -80, 44],   // only you can see it
      [s(6), 2.2, 1.6, -108, -2, 1.2, -122, 46], [e(6), 2.0, 1.6, -110, -1.6, 1.2, -118, 44],                            // not dumb
      [s(7), CH, 1.7, 13, CH, 1.1, 0, 50], [e(7), CH, 1.7, 12, CH + 0.5, 1.1, 0, 48],                                      // the chain
      [s(8), CH + 0.5, 1.7, 12, CH + 0.5, 1.1, 0, 48], [e(8), CH + 1.2, 1.7, 12, CH + 1.5, 1.1, 0, 48],
      [s(9), SY + 0.5, 4.5, -0.5, SY, 1.2, -28, 46], [s(9) + 2.6, SY + 0.5, 4.5, -1.2, SY, 1.2, -28, 40],               // school yard
      [s(9) + 2.7, 2, 1.6, -35, 17, 7, -45, 40], [s(9) + 5.2, 2.5, 1.6, -36.5, 17, 7, -45, 34],                       // on the roof
      [s(9) + 5.3, 6, 1.5, -73.5, 6, 1.3, -82, 50], [e(9), 6, 1.5, -74.5, 6, 1.3, -82, 46],                              // behind her friends
    ];
    for (let t = RUN0; t <= RUN1 + 0.01; t += 0.5) { const z = jayRunZ(t); K.push([t, 1.2, 1.4, z - 3.2, 0, 1.3, z, 52]); }
    K.push([RUN1 + 0.1, 0.6, 0.5, -146, 0, 1.6, -170, 44], [e(10), 0.6, 0.5, -146.5, 0, 1.6, -170, 40]);
    K.push([s(11), 0.25, 1.52, -188.7, 0, 1.48, -190, 34], [END, 0.2, 1.5, -189.0, 0, 1.48, -190, 30]);
    const CAM = lookKeys(K);
    const setF = (p, k, sk) => { if (p.userData._fk !== k) { p.userData._fk = k; setFace(p, k, sk); } };
    const place = (p, x, z, ry, walk, t, sp = 2.4) => { p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; walkPose(p, t * sp, walk); };

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const roll = kick(t, s(3) + 2.7, 0.02) + kick(t, s(6), 0.015) + kick(t, s(9) + 2.7, 0.02) + kick(t, s(9) + 5.3, 0.02) + 0.004 * Math.sin(t * 0.6);
      const run = t > RUN0 && t < RUN1 ? 0.02 : 0;
      camera.position.set(x, y + run * Math.sin(t * 16), z); camera.rotation.set(pitch + 0.004 * Math.sin(t * 1.3), yaw + 0.004 * Math.sin(t * 0.9), roll + run * Math.sin(t * 8), 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();
      // sky
      const chain = t > s(7) && t < s(9), night = (t > s(2) && t < s(4)) || t > s(10), day = t > s(9) && t < s(9) + 2.7;
      const bg = chain ? VOID : night ? NIGHT : day ? DAY : DUSK; scene.background.copy(bg); scene.fog.color.copy(bg);
      hemi.intensity = chain ? 0.05 : night ? 0.45 : day ? 1.1 : 0.9; sun.intensity = chain || night ? 0 : 0.9; lamps.forEach(g => g.material.opacity = night ? 0.9 : 0.3); carL.intensity = t > s(2) && t < s(3) + 2.7 ? 2.5 : 0;
      // everyone off, then place per shot
      [jay, hugh, ...fr, ...followers].forEach(p => { p.visible = false; p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); p.userData.legL.rotation.x = p.userData.legR.rotation.x = 0; p.userData.head.rotation.set(0, 0, 0); });
      const F = followers; let fl = null;
      if (t < s(1)) { place(F[0], 0.3, lerp(-19, -12.5, t / e(0)), 0, 0.35, t); fl = F[0]; }
      else if (t > s(2) && t < s(4)) { [[hugh, -0.4], [jay, 0.4]].forEach(([p, lx]) => { p.visible = true; p.position.set(CX + lx, 0.62 - 0.88 * p.scale.y, -0.08); p.rotation.y = Math.PI; p.userData.legL.rotation.x = p.userData.legR.rotation.x = -Math.PI / 2; });
        hugh.userData.head.rotation.y = t > s(3) ? -0.5 : -0.25; jay.userData.head.rotation.y = 0.3; if (t > s(3) + 2.7) { place(F[1], CX - 0.3, lerp(-30, -25.5, (t - s(3) - 2.7) / 2.8), 0, 0.35, t); fl = F[1]; } }
      else if (t > s(4) && t < s(5)) { const k = t < s(4) + 2.3 ? 0 : t < s(4) + 4.6 ? 2 : 3; const t0 = s(4) + [0, 0, 2.3, 4.6][k]; place(F[k], 0.2, lerp(-63, -60, (t - t0) / 2.3), 0, 0.35, t); fl = F[k]; }
      else if (t > s(5) && t < s(6)) { place(jay, 6, -80, Math.PI, 0, t); place(fr[0], 5, -81.2, 0.9, 0, t); place(fr[1], 7.1, -81, -0.9, 0, t); fr.forEach(p => { p.userData.armR.rotation.x = -1.1; p.userData.head.rotation.x = 0.35; });
        place(F[0], 5.8, lerp(-100, -92.5, (t - s(5)) / (e(5) - s(5))), 0, 0.35, t); fl = F[0]; }
      else if (t > s(6) && t < s(7)) { const zz = lerp(-131, -113, (t - s(6)) / (e(6) - s(6) + 3)); const k = ss(-124.5, -122.5, zz) - ss(-117.5, -115.5, zz); place(F[1], -2.6 + 2.0 * k, zz, -0.5 * (ss(-125, -123, zz) - ss(-118, -116, zz)) + 0.5 * (ss(-118, -116, zz) - ss(-116, -114, zz)), 0.35, t); fl = F[1]; }
      else if (t > s(9) && t < s(10)) {
        if (t < s(9) + 2.7) { place(F[1], SY + 0.3, lerp(-28, -24, (t - s(9)) / 2.7), 0, 0.35, t); fl = F[1]; }
        else if (t < s(9) + 5.3) { F[3].visible = true; F[3].position.set(17, 6.3, -45); F[3].rotation.y = -Math.PI / 2 - 0.4; fl = F[3]; }
        else { place(jay, 6, -81.5, 0, 0, t); place(fr[0], 4.9, -81.3, 0.3, 0, t); place(fr[1], 7.1, -81.2, -0.3, 0, t); place(F[0], lerp(12, 8.2, (t - s(9) - 5.3) / (e(9) - s(9) - 5.3)), -84, -Math.PI / 2 + 0.3, 0.35, t); fl = F[0]; } }
      else if (t > s(10)) { const jz = jayRunZ(t);
        if (t < RUN1) { place(jay, 0, jz, Math.PI, 1.3, t, 11); }
        else if (t < s(11)) { place(F[2], 0.1, lerp(-150, -153, (t - RUN1) / (e(10) - RUN1)), Math.PI, 0.35, t); fl = F[2]; }
        else { place(jay, 0, -190, 0, 0, t); jay.userData.head.rotation.y = 0.1; place(F[2], 0.7, lerp(-203, -199.5, (t - s(11)) / (END - s(11))), 0, 0.35, t); fl = F[2]; } }
      setF(jay, t > s(5) || (t > s(3) && t < s(4)) ? 'scared' : 'normal', SK);
      if (fl) { fLight.position.set(fl.position.x + 1, fl.position.y + 3, fl.position.z + 2.5); fLight.intensity = 5; } else fLight.intensity = 0;
      // the chain: light off at the end, then back down the line; then a new link
      const kill = ss(s(7) + 1.5, s(7) + 2.5, t), back = ss(s(7) + 2.8, e(7), t);
      chainP.forEach((p, i) => { p.visible = chain && (i < 5 || t > s(8) + 1.2); });
      chainL.forEach((l, i) => { l.intensity = !chain ? 0 : i === 4 ? 30 * (1 - kill) * (t < s(8) ? 1 : 1) : i === 5 ? (t > s(8) + 1.2 ? 30 : 0) : 30; });
      links.forEach((m, i) => m.material.opacity = chain ? (i < 4 ? 0.9 : t > s(8) + 1.6 ? 0.9 : 0) : 0);
      const target = t < s(7) + 2.5 ? 4 : t < s(8) ? lerp(4, 3, back) : lerp(3, 5, ss(s(8) + 2, e(8) - 1, t));
      mark.material.opacity = chain ? 0.9 : 0; mark.position.set(CH + (target - 2.5) * 1.6, 2.2, 0.3);
      const dist = t < s(1) ? (lerp(19, 12.5, t / e(0))).toFixed(1) + ' M' : '';
      const Hd = [['DISTANCE', dist, 'red'], ['MOVIE', 'IT FOLLOWS'], ['THE DATE', 'HUGH'], ['THE CURSE', 'PASSED ON', 'red'], ['IT LOOKS LIKE', ['A STRANGER', 'A STRANGER', 'A FRIEND', 'SOMEONE YOU LOVE'][t < s(4) + 2.3 ? 0 : t < s(4) + 4.6 ? 2 : 3], 'red'],
        ['WHO CAN SEE IT', 'ONLY YOU', 'red'], ['SPEED', 'SLOW'], ['IF IT CATCHES YOU', 'BACK DOWN THE LINE', 'red'], ['THE ONLY WAY OUT', 'PASS IT ON'], ['IT IS', ['IN THE YARD', 'ON THE ROOF', 'BEHIND THEM'][t < s(9) + 2.7 ? 0 : t < s(9) + 5.3 ? 1 : 2], 'red'],
        ['RUNNING', 'BUYS TIME'], ['YOU', 'PASS IT ON?', 'red']];
      let li = 0; for (let i = 0; i < Hd.length; i++) if (t >= s(i) - 0.05) li = i; ui.label(Hd[li][0]); ui.counter(Hd[li][1], Hd[li][2] || '');
      ui.pop(1 + 0.3 * [s(1), s(3) + 2.7, s(4) + 2.3, s(4) + 4.6, s(5) + 4.1, s(7) + 2.5, s(9) + 2.7, s(9) + 5.3, RUN1 + 0.1].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[e(0) - 0.5, s(3) + 2.7, s(7) + 2.5, s(9) + 2.7, s(9) + 5.3, RUN1 + 0.1, END - 0.5].map(c => t >= c ? 0.25 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('flash', Math.max(...[s(1), s(2), s(4) + 2.3, s(4) + 4.6, s(7), s(9)].map(c => t >= c && t < c + 0.2 ? 0.35 * (1 - (t - c) / 0.2) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, END, { brown: true, freq: 220, gain: 0.14, attack: 1, release: 1 }); S.pad([55, 65.4, 77.8], 0, END, 0.03, { type: 'sawtooth', lp: 340 });
    const steps = (a, b, g = 0.1) => { for (let t = a; t < b; t += 0.85) S.noise(t, t + 0.06, { type: 'lowpass', freq: 420, gain: g }); };
    steps(0.3, e(0)); steps(s(3) + 2.7, e(3)); steps(s(4), e(4)); steps(s(5), e(5), 0.12); steps(s(6), e(6)); steps(s(9), e(9)); steps(s(10) + 3.6, END, 0.14);
    S.hit(e(0) - 0.5, 0.5); S.hit(s(3) + 2.7, 0.55); S.heart(s(5), s(7), 76, 0.2); S.hit(s(7) + 2.5, 0.6); S.pad([61.7, 73.4, 92.5], s(8), s(9), 0.04, { lp: 600 });
    [s(9) + 2.7, s(9) + 5.3].forEach(t => S.hit(t, 0.5)); for (let t = s(10); t < s(10) + 3.6; t += 0.3) S.noise(t, t + 0.05, { type: 'lowpass', freq: 600, gain: 0.14 });
    S.heart(s(10), END, 110, 0.24); S.riser(s(11) - 0.5, END - 0.5, 0.1); S.hit(END - 0.5, 0.7);
  },
});
