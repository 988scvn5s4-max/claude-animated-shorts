// True story: the vanished lighthouse keepers of the Flannan Isles (Scotland, December 1900). The logbook entries are a later legend.
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, textPlane, std, box as _box, person, walkPose, particles } from '../shorts-lib/engine.js';

boot({
  title: 'The <span class="red">vanished</span> keepers',
  speakers: { log: { name: 'THE "LOGBOOK" (LEGEND)', color: '#ffd28a' } },
  endHTML: `<div class="tag">TRUE STORY</div>
    <div class="q">What happened to them?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>A WAVE</div><div><b>&#128172;</b>SOMETHING ELSE</div></div>
    <div class="fact">James Ducat, Thomas Marshall and Donald MacArthur vanished from Eilean Mòr in December 1900. The relief ship Hesperus found the island empty on 26 December.</div>
    <div class="follow">Follow for more true stories</div>`,
  exposure: 1.1,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    const DAY = new THREE.Color('#8a949c'), NIGHT = new THREE.Color('#070a10');
    scene.background = NIGHT.clone(); scene.fog = new THREE.Fog(NIGHT.clone(), 12, 120);
    const hemi = new THREE.HemisphereLight('#c8d4e0', '#3a3a30', 0.5); scene.add(hemi);
    const sun = new THREE.DirectionalLight('#e8eef4', 0.5); sun.position.set(-30, 40, 30); scene.add(sun);
    const fill = new THREE.PointLight('#d0d8e0', 0.4, 4, 1.5); camera.add(fill); scene.add(camera);
    const r = rng(1900);

    // sea
    const seaGeo = new THREE.PlaneGeometry(400, 400, 90, 90); seaGeo.rotateX(-Math.PI / 2);
    const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: '#1e2a32', roughness: 0.4, metalness: 0.2, flatShading: true })); scene.add(sea);
    const base = seaGeo.attributes.position.array.slice(); let storm = 0;
    const wave = (x, z, t) => (1 + storm * 2) * (0.35 * Math.sin(x * 0.12 + t * 0.9) + 0.25 * Math.sin(z * 0.17 + t * 1.3) + 0.12 * Math.sin((x + z) * 0.4 + t * 2));
    // the island: a rocky plateau with cliffs
    const rockM = std('#4a4840', { flatShading: true }), grassM = std('#4a5a34', { flatShading: true });
    const isl = new THREE.Mesh(new THREE.CylinderGeometry(22, 26, 20, 14, 2), rockM); isl.position.y = 0; scene.add(isl);
    { const p = isl.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (r() - 0.5) * 0.18; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } isl.geometry.computeVertexNormals(); }
    const top = new THREE.Mesh(new THREE.CylinderGeometry(21, 22, 0.6, 14), grassM); top.position.y = 10.2; scene.add(top);
    for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, d = 20 + r() * 8; const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(2 + r() * 3), rockM); rk.position.set(Math.cos(a) * d, r() * 3, Math.sin(a) * d); scene.add(rk); }
    const T = 10.5; // top height
    // lighthouse + keepers' house
    const lh = new THREE.Group(); const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.6, 9, 16), std('#e8e4dc')); tower.position.y = 4.5; lh.add(tower);
    const gal = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.2, 16), std('#2a2a2a')); gal.position.y = 9.1; lh.add(gal);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.4, 12), new THREE.MeshStandardMaterial({ color: '#fff0c0', emissive: '#ffcc66', emissiveIntensity: 0 })); lantern.position.y = 9.9; lh.add(lantern);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.0, 12), std('#2a2a2a')); cap.position.y = 11.1; lh.add(cap);
    lh.position.set(0, T, 0); scene.add(lh);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 5, 60, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    beam.geometry.translate(0, 30, 0); beam.geometry.rotateZ(-Math.PI / 2); const beamG = new THREE.Group(); beamG.position.set(0, T + 9.9, 0); beamG.add(beam); scene.add(beamG);
    const lampG = glow('#ffdc90', 4, 4, 0); lampG.position.set(0, T + 9.9, 0); scene.add(lampG);
    box(7, 3, 4.5, '#d8d4cc', 4.8, T + 1.5, 2.6); const roof = box(7.4, 0.3, 5, '#3a3a3a', 4.8, T + 3.2, 2.6);
    const hDoor = box(1.0, 2.0, 0.08, '#2a3a4a', 3.2, T + 1.0, 4.88); const winH = [5.8, 7.2].map(x => new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.9), new THREE.MeshBasicMaterial({ color: '#1a2028' })));
    winH.forEach((w, i) => { w.position.set([5.6, 7.2][i], T + 1.8, 4.88); scene.add(w); });
    const flagpole = box(0.08, 4, 0.08, '#d8d8d8', -3, T + 2, 5); const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), new THREE.MeshStandardMaterial({ color: '#c83030', side: THREE.DoubleSide })); flag.position.set(-2.4, T + 3.6, 5); scene.add(flag);
    for (let i = 0; i < 16; i++) box(1.4, 0.25, 0.8, '#5a5650', 6 + i * 0.25, T - 0.5 - i * 0.62, 19 + i * 0.4);   // landing steps
    // three keepers
    const keepers = ['#2a3040', '#3a3a3a', '#2a2a32'].map((c, i) => { const p = person({ shirt: c, pants: '#1a1a22', skin: '#d8b090', hair: ['#4a3a2a', '#8a8a8a', '#2a1e14'][i], hat: i === 1, h: 1.0 }); scene.add(p); return p; });
    // ships
    const steamer = new THREE.Group(); box(2.6, 1.4, 11, '#1a1a1e', 0, 0.3, 0, steamer); box(1.8, 1.2, 3, '#d8d4cc', 0, 1.6, -1, steamer); const fun = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.2, 10), std('#8a2a1a')); fun.position.set(0, 2.9, 0.5); steamer.add(fun);
    const shipLights = [-3, 0, 3].map(z => { const g = glow('#ffd080', 0.5, 0.5, 0); g.position.set(1.4, 1.2, z); steamer.add(g); return g; }); scene.add(steamer);
    const bigWave = new THREE.Mesh(new THREE.BoxGeometry(30, 14, 3, 20, 6, 1), new THREE.MeshStandardMaterial({ color: '#2a3a44', roughness: 0.3, flatShading: true }));
    { const p = bigWave.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 0.8 * Math.sin(p.getX(i) * 0.5) + (p.getY(i) > 0 ? 2 : 0)); bigWave.geometry.computeVertexNormals(); } scene.add(bigWave); const foam = particles(scene, { n: 900, size: 0.35, color: '#e8f0f4', box: 30, height: 14, fall: -1.5, drift: 3, opacity: 0.8 });
    const rain = particles(scene, { n: 1600, size: 0.06, color: '#b8c8d8', box: 18, height: 10, fall: 9, drift: 2, opacity: 0.7 });

    // ---------- inside (x 300) ----------
    const I = 300; box(6, 0.1, 5, '#5a4a3a', I, 0, 0); box(6, 2.8, 0.1, '#b8b0a0', I, 1.4, -2.5); box(0.1, 2.8, 5, '#b8b0a0', I - 3, 1.4, 0); box(0.1, 2.8, 5, '#b8b0a0', I + 3, 1.4, 0); box(6, 0.1, 5, '#8a8478', I, 2.8, 0);
    box(1.8, 0.08, 1.0, '#6a4a2a', I, 0.78, -0.4); [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]].forEach(([x, z]) => box(0.07, 0.78, 0.07, '#5a3a20', I + x, 0.39, -0.4 + z));
    const plates = [[-0.5, -0.6], [0.4, -0.3]].map(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.02, 14), std('#e8e4dc')); p.position.set(I + x, 0.83, z); scene.add(p); return p; });
    const chairUp = new THREE.Group(); box(0.45, 0.06, 0.45, '#5a3a20', 0, 0.45, 0, chairUp); box(0.45, 0.5, 0.06, '#5a3a20', 0, 0.72, -0.2, chairUp); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([x, z]) => box(0.05, 0.45, 0.05, '#5a3a20', x, 0.22, z, chairUp));
    chairUp.position.set(I + 1.3, 0.25, 1.3); chairUp.rotation.set(-Math.PI / 2, 0, 0.6); scene.add(chairUp);
    const clockT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#f0ead8'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 8; g.stroke();
      g.fillStyle = '#2a1a10'; g.font = 'bold 28px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); } });
    const clock = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), new THREE.MeshStandardMaterial({ map: clockT })); clock.position.set(I - 0.6, 1.9, -2.44); scene.add(clock);
    const hourH = box(0.025, 0.13, 0.01, '#1a1008', 0, 0, 0), minH = box(0.018, 0.2, 0.01, '#1a1008', 0, 0, 0); [hourH, minH].forEach(h => { h.geometry.translate(0, h === hourH ? 0.06 : 0.09, 0); h.position.set(I - 0.6, 1.9, -2.42); });
    box(0.8, 0.06, 0.08, '#5a3a20', I + 1.8, 1.6, -2.42); const hooks = [-0.25, 0, 0.25].map(x => box(0.03, 0.08, 0.08, '#2a2a2a', I + 1.8 + x, 1.6, -2.36));
    const coat = new THREE.Group(); box(0.42, 0.95, 0.1, '#c8a830', 0, -0.48, 0, coat); box(0.14, 0.7, 0.1, '#c8a830', -0.25, -0.35, 0, coat); box(0.14, 0.7, 0.1, '#c8a830', 0.25, -0.35, 0, coat); coat.position.set(I + 2.05, 1.62, -2.3); scene.add(coat);
    const logT = textPlane(['FLANNAN ISLES · LOG', '', 'December 12', 'Gale. Strong winds...', '', 'December 15', 'Storm ended.', 'Sea calm. God is', 'over all.'], { w: 0.55, h: 0.7, px: 500, font: 'italic 34px Georgia', bg: '#e6dcc2', fg: '#2a1a10' });
    logT.position.set(I + 0.1, 0.83, -0.4); logT.rotation.set(-Math.PI / 2, 0, -0.1); scene.add(logT);
    const mythT = canvasTex(400, 160, (g, w, h) => { g.strokeStyle = '#b01818'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#b01818'; g.font = 'bold 76px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MYTH?', w / 2, h / 2 + 4); });
    const myth = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.16), new THREE.MeshBasicMaterial({ map: mythT, transparent: true })); myth.position.set(I + 0.12, 0.85, -0.38); myth.rotation.set(-Math.PI / 2, 0, 0.35); scene.add(myth);
    const inL = new THREE.PointLight('#e8e0d0', 1.6, 7, 1.4); inL.position.set(I, 2.4, 0.5); scene.add(inL);
    const doorO = box(1.0, 2.1, 0.06, '#2a3a4a', I + 2.95, 1.05, 1.2); doorO.rotation.y = Math.PI / 2;
    const doorGap = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ color: '#3a4a58' })); doorGap.position.set(I + 2.94, 1.05, 1.2); doorGap.rotation.y = -Math.PI / 2; scene.add(doorGap);

    // ---------- camera ----------
    const CAM = lookKeys([
      [0, 14, T + 3.5, 20, 0, T + 2, 0, 46], [e(0), 10, T + 3, 15, 0, T + 2, 0, 40],                          // hook: three men, then nobody
      [s(1), 70, 40, 70, 0, 6, 0, 46], [e(1), 58, 32, 56, 0, 8, 0, 44],                                       // the isles
      [s(2), 9, T + 1.8, 12, 1.5, T + 1.4, 3.5, 46], [e(2), 7, T + 1.7, 10, 1.5, T + 1.5, 3.5, 40],            // three keepers
      [s(3), 50, 3, -30, 0, T + 8, 0, 40], [e(3), 42, 3, -24, 0, T + 8, 0, 36],                               // the light is dark
      [s(4), 30, 2.5, 45, 6, T - 2, 20, 46], [e(4), 20, 2.2, 36, 3, T + 1, 8, 42],                             // the relief boat
      [s(5), I + 1.8, 1.6, 1.8, I - 0.2, 1.0, -1.0, 52], [s(5) + 2.4, I + 0.8, 1.7, 0.4, I - 0.6, 1.85, -2.44, 44], [e(5), I - 0.3, 1.5, 2.2, I + 1.3, 0.25, 1.1, 46],  // clock + chair
      [s(6), I + 0.6, 1.5, 0.6, I + 1.8, 1.3, -2.4, 46], [e(6), I + 1.1, 1.45, -0.6, I + 1.9, 1.3, -2.4, 40], // the coats
      [s(7), I - 0.8, 1.7, 1.2, I + 0.1, 0.83, -0.4, 46], [e(7), I - 0.2, 1.6, 0.4, I + 0.1, 0.83, -0.4, 42],
      [s(8), I + 0.1, 1.75, 0.02, I + 0.1, 0.83, -0.4, 46], [e(9), I + 0.1, 1.6, -0.1, I + 0.1, 0.83, -0.4, 42], // the logbook
      [s(10), 30, T + 5, 58, 6, T + 2, 10, 50], [e(10), 28, T + 5, 54, 6, T + 3, 10, 48],                      // the giant wave
      [s(11), I + 0.2, 1.5, -0.4, I + 2.05, 1.2, -2.3, 44], [s(11) + 2.6, I + 0.4, 1.5, -0.2, I + 2.94, 1.1, 1.2, 46], [e(11), I + 1.2, 1.5, 0.4, I + 2.94, 1.1, 1.2, 40], // the third coat, the open door
      [s(12), 40, T + 6, 40, 0, T + 6, 0, 44], [END, 30, T + 4, 30, 0, T + 8, 0, 36],                          // the dark island
    ]);
    const night = (t) => t < s(1) || (t > s(3) && t < s(4)) || t > s(12);

    return (t) => {
      storm = t > s(10) && t < e(10) + 0.4 ? 1 : (t > s(8) && t < s(10)) ? 0.4 : 0;
      const p = seaGeo.attributes.position.array; for (let i = 0; i < p.length; i += 3) p[i + 1] = wave(base[i], base[i + 2], t); seaGeo.attributes.position.needsUpdate = true; seaGeo.computeVertexNormals();
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const roll = kick(t, e(0) - 0.4, 0.03) + kick(t, s(10) + 2.2, 0.04) + 0.008 * Math.sin(t * 0.7) + (storm > 0.9 ? 0.01 * Math.sin(t * 9) : 0);
      camera.position.set(x, y, z); camera.rotation.set(pitch + 0.004 * Math.sin(t * 1.3), yaw + 0.004 * Math.sin(t * 0.9), roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();
      const n = night(t); const bg = n ? NIGHT : DAY.clone().lerp(new THREE.Color('#4a5258'), storm * 0.7); scene.background.copy(bg); scene.fog.color.copy(bg); scene.fog.far = n ? 90 : 160;
      hemi.intensity = n ? 0.35 : 0.9; sun.intensity = n ? 0.25 : 0.9;
      // the light: on during the hook (until they vanish) and in the keepers beat at dusk; dark afterwards
      const lit = (t < e(0) - 0.4) || (t > s(2) && t < s(3)); lantern.material.emissiveIntensity = lit ? 2 : 0; beam.material.opacity = lit && (n || t < s(3)) ? 0.16 : 0; lampG.material.opacity = lit ? 0.8 : 0; beamG.rotation.y = t * 0.9;
      keepers.forEach((k, i) => { k.visible = (t < e(0) - 0.4) || (t > s(2) && t < s(3)); k.position.set(1.2 + i * 1.1, T, 6.5 - (i % 2) * 0.6); k.rotation.y = 0.5 - i * 0.2; walkPose(k, 0, 0); k.userData.head.rotation.x = -0.1; });
      flag.visible = t < s(4) && !(t > s(3)); flag.rotation.y = 0.2 * Math.sin(t * 3);
      steamer.visible = (t > s(3) && t < s(4)) || (t > s(4) && t < s(5)); const kS = t < s(4) ? (t - s(3)) / (s(4) - s(3)) : ss(s(4), e(4) + 0.5, t);
      if (t < s(4)) { steamer.position.set(lerp(30, -30, kS), wave(0, -40, t) * 0.6 - 0.2, -40); steamer.rotation.y = Math.PI / 2; } else { steamer.position.set(lerp(30, 14, kS), wave(14, 36, t) * 0.6 - 0.2, lerp(52, 34, kS)); steamer.rotation.y = 0.3; }
      shipLights.forEach(g => g.material.opacity = t < s(4) ? 0.9 : 0);
      bigWave.visible = t > s(10) && t < e(10) + 0.4; const kw = ss(s(10) + 0.4, s(10) + 2.6, t); bigWave.position.set(10, lerp(-9, T + 1, kw), lerp(30, 21, kw)); bigWave.rotation.set(-0.25 * kw, 0, 0);
      foam.visible = bigWave.visible && kw > 0.7; foam.position.set(10, T + 4, 21); rain.visible = storm > 0.3 && x < 200; rain.position.set(x, y - 3, z);
      // inside props
      hourH.rotation.z = -(8 / 12) * Math.PI * 2; minH.rotation.z = -(45 / 60) * Math.PI * 2;   // stopped at 8:45
      myth.visible = t > s(9) + 0.5 && t < s(10); doorO.visible = !(t > s(11) + 2.6); doorGap.visible = !doorO.visible; inL.intensity = 1.6 + (t > s(11) + 2.6 ? 0.4 * Math.sin(t * 20) : 0);
      // HUD
      const Hd = [['KEEPERS ON THE ISLAND', t < e(0) - 0.4 ? '3' : '0', t < e(0) - 0.4 ? '' : 'red'], ['FLANNAN ISLES', '1900'], ['KEEPERS', '3'], ['THE LIGHT', 'DARK', 'red'], ['26 DECEMBER', 'NO ONE', 'red'],
        ['THE CLOCK', 'STOPPED', 'red'], ['OILSKIN COATS', '2 / 3'], ['THE LOGBOOK', '?'], ['THE LOGBOOK', '?'], ['LOGBOOK STORY', 'MYTH?', 'red'], ['THEORY', 'GIANT WAVE'], ['COAT LEFT', '1', 'red'], ['FOUND', 'NEVER', 'red']];
      let li = 0; for (let i = 0; i < Hd.length; i++) if (t >= s(i) - 0.05) li = i; ui.label(Hd[li][0]); ui.counter(Hd[li][1], Hd[li][2] || '');
      ui.pop(1 + 0.3 * [e(0) - 0.4, s(1), s(3), s(5), s(6), s(10) + 2.2, s(11)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[e(0) - 0.4, s(3) + 1.5, s(11) + 2.6].map(c => t >= c ? 0.3 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('black', t > e(0) - 0.45 && t < e(0) - 0.15 ? 1 : 0);
      ui.set('flash', t > s(10) + 2.2 && t < s(10) + 2.5 ? 0.5 : 0);
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, END, { brown: true, freq: 280, gain: 0.3, attack: 1, release: 1 });
    for (let t = 0.3; t < END; t += 3 + S.r() * 2) S.noise(t, t + 2.4, { type: 'bandpass', freq: 600, sweepTo: 1300, q: 1.5, gain: 0.07, attack: 1, release: 1 });   // wind
    for (let t = 1; t < END; t += 4 + S.r() * 3) S.tone(t, 0.3, 1800, 1300, { gain: 0.008 });                                                                   // gulls
    S.pad([49, 73.4, 77.8], 0, END, 0.03, { type: 'sawtooth', lp: 300 }); S.cut(e(0) - 0.45, e(0) + 0.6); S.hit(e(0) - 0.45, 0.65);
    S.tone(s(4) + 0.5, 1.4, 130, 130, { type: 'sawtooth', gain: 0.05, send: 0.5 });                                                                            // ship horn
    S.hit(s(5), 0.35); for (let t = s(5); t < s(7); t += 1) S.tone(t, 0.02, 2000, 2000, { gain: 0 });                                                         // (no ticking: the clock is stopped)
    S.heart(s(6), s(8), 60, 0.22);
    S.noise(s(8), s(10), { brown: true, freq: 200, gain: 0.25, attack: 0.5, release: 0.5 }); S.hit(s(9) + 0.5, 0.35);
    S.riser(s(10), s(10) + 2.2, 0.15); S.noise(s(10) + 2.2, e(10) + 0.5, { brown: true, freq: 160, gain: 0.7, attack: 0.05, release: 1.2 }); S.hit(s(10) + 2.2, 0.7);
    S.noise(s(11) + 2.6, s(12), { type: 'bandpass', freq: 700, q: 1, gain: 0.15, attack: 0.1 }); S.creak(s(11) + 2.6, 0.8, 0.12, 260);
    S.riser(s(12), END, 0.12); S.hit(END, 0.7);
  },
});
