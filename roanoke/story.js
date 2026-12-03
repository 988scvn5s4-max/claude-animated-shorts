// True story: the Lost Colony of Roanoke (1587–1590) and the word "CROATOAN".
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, std, box as _box, person, walkPose, particles } from '../shorts-lib/engine.js';

boot({
  title: 'The lost colony of <span class="red">Roanoke</span>',
  endHTML: `<div class="tag">TRUE STORY</div>
    <div class="q">Where did they <span class="red">go</span>?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>CROATOAN</div><div><b>&#128172;</b>SOMEWHERE ELSE</div></div>
    <div class="fact">About 115 colonists were left on Roanoke Island in 1587. Many historians think they moved and joined local Native communities. Archaeologists are still searching.</div>
    <div class="follow">Follow for more true stories</div>`,
  exposure: 1.1,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    const DAY = new THREE.Color('#9aaab4'), DUSK = new THREE.Color('#3a3038'), NIGHT = new THREE.Color('#06080c');
    scene.background = DAY.clone(); scene.fog = new THREE.Fog(DAY.clone(), 15, 140);
    const hemi = new THREE.HemisphereLight('#e0e8f0', '#3a3a28', 1.0); scene.add(hemi);
    const sun = new THREE.DirectionalLight('#fff0d8', 1.1); sun.position.set(-30, 40, 30); scene.add(sun);
    const fill = new THREE.PointLight('#e0d8d0', 0.4, 4, 1.5); camera.add(fill); scene.add(camera);
    const r = rng(1587);

    // sea + island
    const seaGeo = new THREE.PlaneGeometry(500, 500, 90, 90); seaGeo.rotateX(-Math.PI / 2); const base = seaGeo.attributes.position.array.slice(); let storm = 0;
    const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: '#2a3e48', roughness: 0.35, metalness: 0.2, flatShading: true })); sea.position.y = -0.4; scene.add(sea);
    const wave = (x, z, t) => (1 + storm * 2.5) * (0.3 * Math.sin(x * 0.12 + t * 0.9) + 0.2 * Math.sin(z * 0.17 + t * 1.3));
    const sand = new THREE.Mesh(new THREE.CylinderGeometry(60, 64, 1.2, 40), std('#c8b890')); sand.position.set(0, -0.3, -40); scene.add(sand);
    const grass = new THREE.Mesh(new THREE.CylinderGeometry(55, 58, 1.2, 40), std('#4a5a30')); grass.position.set(0, -0.15, -45); scene.add(grass);
    const tree = (x, z, s = 1) => { const g = new THREE.Group(); box(0.4, 6, 0.4, '#4a3424', 0, 3, 0, g); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.2 - k * 0.5, 2.6, 7), std('#26381e')); c.position.y = 5 + k * 1.5; g.add(c); }
      g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); return g; };
    for (let i = 0; i < 140; i++) { const a = r() * Math.PI * 2, d = 18 + r() * 34; const x = Math.cos(a) * d, z = -45 + Math.sin(a) * d; if (z > -8 || Math.hypot(x, z + 30) < 14 || (Math.abs(x) < 12 && z > -30)) continue; tree(x, z, 0.8 + r() * 0.6); }
    const cro = tree(-8, -22, 1.1);  // the tree with "CRO"
    // the settlement: palisade + houses (houses disappear by 1590)
    const C = new THREE.Vector3(0, 0, -30);
    const stakes = []; for (let i = 0; i < 70; i++) { const a = i / 70 * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < 0.12) continue; const s = box(0.3, 3 + r() * 0.4, 0.3, '#5a4630', C.x + Math.cos(a) * 9, 1.6, C.z + Math.sin(a) * 9); stakes.push(s); }
    const houses = []; [[-4, -3], [3.5, -4], [-3.5, 3], [4, 2.5], [0, -6]].forEach(([x, z], i) => { const h = new THREE.Group(); box(3, 2, 2.4, '#8a6a48', 0, 1, 0, h); const rf = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.6, 4), std('#a8904a')); rf.position.y = 2.8; rf.rotation.y = Math.PI / 4; rf.scale.z = 0.8; h.add(rf);
      box(0.7, 1.4, 0.06, '#3a2a1a', 0, 0.7, 1.22, h); h.position.set(C.x + x, 0, C.z + z); h.rotation.y = Math.atan2(-x, -z) + Math.PI; scene.add(h); houses.push(h); });
    const postT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(40,25,10,${0.2 + r() * 0.3})`; g.lineWidth = 2; g.beginPath(); g.moveTo(0, r() * h); g.lineTo(w, r() * h); g.stroke(); }
      g.fillStyle = '#2a1a0a'; g.font = 'bold 150px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CROATOAN', w / 2, h / 2 + 8); });
    const post = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 0.25), [std('#6a4a2a'), std('#6a4a2a'), std('#6a4a2a'), std('#6a4a2a'), new THREE.MeshStandardMaterial({ map: postT }), std('#6a4a2a')]);
    post.position.set(C.x + 2.6, 1.8, C.z + 9.4); scene.add(post); const postLeg = box(0.35, 3.2, 0.35, '#5a4630', C.x + 2.6, 1.6, C.z + 9.2);
    const croT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#8a6a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a0a'; g.font = 'bold 90px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('C R O', w / 2, h / 2 + 6); });
    const croP = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshStandardMaterial({ map: croT })); croP.position.set(-8, 1.8, -21.78); scene.add(croP);
    // people
    const settlers = [...Array(9)].map((_, i) => { const p = person({ shirt: ['#5a4a3a', '#6a5a4a', '#4a4a5a', '#7a6a50'][i % 4], pants: '#3a3028', skin: '#e0c0a0', hat: i % 3 === 0, dress: i % 4 === 1, hair: ['#4a3020', '#8a6a3a', '#2a1a10'][i % 3], h: 0.95 + (i % 3) * 0.03 }); scene.add(p); return p; });
    const eleanor = person({ shirt: '#6a3a3a', pants: '#6a3a3a', dress: true, skin: '#e8c8a8', hair: '#8a5a2a', longHair: true, h: 0.96 }); scene.add(eleanor);
    const baby = box(0.18, 0.12, 0.34, '#f0ece0', 0, 0, 0);
    const white = person({ shirt: '#2a2a32', pants: '#2a2a32', skin: '#e0c0a0', hair: '#8a8a8a', hat: true, coat: true, h: 1.0 }); scene.add(white);
    // ships
    function galleon(c) { const g = new THREE.Group(); box(3.4, 2, 14, c, 0, 0.4, 0, g); box(3.2, 2, 3, c, 0, 2.2, -5.5, g); box(2.6, 1.4, 2.4, c, 0, 2.0, 6, g);
      [3, -2].forEach((z, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 12 - i * 2, 8), std('#5a3a20')); m.position.set(0, 6 - i, z); g.add(m);
        [3.6, 7].forEach((y, k) => { if (i && k) return; const sl = new THREE.Mesh(new THREE.PlaneGeometry(4.2 - k, 2.8 - k * 0.6), new THREE.MeshStandardMaterial({ color: '#e8dcc0', side: THREE.DoubleSide })); sl.position.set(0, y, z + 0.2); g.add(sl); }); });
      const flg = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.6), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })); flg.position.set(0.5, 12.3, 3); g.add(flg); return g; }
    const ship = galleon('#4a3424'); scene.add(ship); const enemy = galleon('#2a2a2a'); scene.add(enemy);
    const cannon = [...Array(6)].map(() => { const g = glow('#ffa040', 3, 3, 0); scene.add(g); return g; });
    const smoke = [...Array(10)].map(() => { const g = glow('#8a8a8a', 5, 3, 0); scene.add(g); return g; });
    const rowboat = new THREE.Group(); box(1.4, 0.5, 3.6, '#5a4a34', 0, 0, 0, rowboat); scene.add(rowboat);
    const fog = particles(scene, { n: 500, size: 3.5, color: '#c8ccd0', box: 40, height: 3, fall: 0.02, drift: 0.6, opacity: 0.18 });
    const rain = particles(scene, { n: 1600, size: 0.07, color: '#c0ccd8', box: 30, height: 14, fall: 12, drift: 3, opacity: 0.7 });
    // Croatoan island far to the south, with fires
    const isl2 = new THREE.Mesh(new THREE.CylinderGeometry(30, 34, 1.2, 30), std('#3a4a2a')); isl2.position.set(120, -0.2, 60); scene.add(isl2);
    for (let i = 0; i < 40; i++) tree(120 + (r() - 0.5) * 44, 60 + (r() - 0.5) * 44, 0.8);
    const fires = [...Array(6)].map((_, i) => { const g = glow('#ff9040', 2.5, 2.5, 0); g.position.set(112 + i * 3, 1.2, 76 - (i % 2) * 3); scene.add(g); return g; });
    const huts = [...Array(6)].map((_, i) => { const h = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 2.2, 10, 1, false), std('#8a7a5a')); h.position.set(110 + i * 3.5, 1.1, 80 - (i % 2) * 3); scene.add(h); return h; });

    // ---------- camera ----------
    const P = post.position;
    const CAM = lookKeys([
      [0, C.x + 3, 1.7, C.z + 20, C.x, 1.6, C.z, 50], [e(0), C.x + 1.6, 1.7, C.z + 12, P.x, 1.9, P.z, 34],      // hook: the empty fort, the post
      [s(1), 26, 7, 30, 0, 2, -18, 48], [e(1), 20, 5, 22, 0, 2, -22, 46],                                       // they land
      [s(2), -6, 1.8, 6, 0, 5, 40, 46], [e(2), -5, 1.8, 6, 0, 5, 50, 42],                                       // White sails away
      [s(3), C.x + 2.5, 1.65, C.z + 8.4, C.x + 1.0, 1.4, C.z + 5.5, 44], [e(3), C.x + 2.1, 1.6, C.z + 7.6, C.x + 1.0, 1.4, C.z + 5.5, 36],  // Eleanor + Virginia
      [s(4), 60, 6, 120, 40, 4, 100, 50], [e(4), 64, 5, 116, 40, 4, 100, 46],                                   // war at sea
      [s(5), -4, 1.6, 10, 0, 3, 30, 48], [e(5), -3, 1.6, 8, 0, 2.5, 18, 46],                                    // 1590: he returns
      [s(6), C.x + 2, 1.7, C.z + 13, C.x, 1.4, C.z + 5, 46], [e(6), C.x + 1.4, 1.7, C.z + 11, C.x, 1.4, C.z + 3, 42],   // he calls
      [s(7), C.x + 16, 10, C.z + 16, C.x, 0, C.z, 46], [e(7), C.x + 12, 8, C.z + 12, C.x, 0, C.z, 44],          // nothing left
      [s(8), P.x + 1.2, 1.9, P.z + 5.5, P.x, 1.8, P.z, 40], [e(8), P.x + 0.6, 1.85, P.z + 4.4, P.x, 1.8, P.z, 40], // CROATOAN
      [s(9), 60, 30, 10, 120, 0, 70, 46], [e(9), 70, 24, 24, 118, 0, 72, 40],                                   // Croatoan island
      [s(10), 30, 4, 10, 50, 3, 30, 50], [e(10), 28, 4, 8, 50, 3, 30, 46],                                       // the storm
      [s(11), C.x + 6, 3, C.z + 18, C.x, 1, C.z, 44], [e(11), C.x + 18, 12, C.z + 30, C.x, 0, C.z, 46],          // gone
      [s(12), P.x - 1.0, 1.9, P.z + 5.6, P.x, 1.8, P.z, 40], [END, P.x - 0.4, 1.85, P.z + 4.3, P.x, 1.8, P.z, 38],
    ]);
    const look = (t) => t < s(1) || t > s(11) ? 'dusk' : (t > s(4) && t < s(5)) || (t > s(10) && t < s(11)) ? 'night' : t > s(5) && t < s(9) ? 'fog' : 'day';

    return (t) => {
      storm = t > s(10) && t < s(11) ? 1 : 0;
      const pa = seaGeo.attributes.position.array; for (let i = 0; i < pa.length; i += 3) pa[i + 1] = wave(base[i], base[i + 2], t); seaGeo.attributes.position.needsUpdate = true; seaGeo.computeVertexNormals();
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const atSea = (t > s(4) && t < s(5)) || storm; const roll = (atSea ? 0.03 * Math.sin(t * 0.8) : 0.004 * Math.sin(t * 0.6)) + kick(t, s(8), 0.02) + kick(t, s(4) + 1.2, 0.03);
      camera.position.set(x, y + (atSea ? 0.3 * Math.sin(t * 0.9) : 0), z); camera.rotation.set(pitch + 0.004 * Math.sin(t * 1.3), yaw + 0.004 * Math.sin(t * 0.9), roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();
      const L = look(t); const bg = L === 'day' ? DAY : L === 'fog' ? new THREE.Color('#8a9096') : L === 'dusk' ? DUSK : NIGHT; scene.background.copy(bg); scene.fog.color.copy(bg);
      scene.fog.near = L === 'fog' ? 4 : 15; scene.fog.far = L === 'fog' ? 55 : L === 'night' ? 80 : 160; hemi.intensity = L === 'night' ? 0.3 : L === 'dusk' ? 0.55 : 0.95; sun.intensity = L === 'day' ? 1.1 : 0.3;
      fog.visible = L === 'fog' || L === 'dusk'; fog.position.set(x, 0, z - 10); rain.visible = storm > 0; rain.position.set(x, y - 4, z);
      // 1587 vs 1590
      const old = t > s(5); houses.forEach(h => h.visible = !old && t > s(1) - 0.1); stakes.forEach((st, i) => st.visible = t > s(1) - 0.1 || old || t < s(1)); post.visible = postLeg.visible = old || t < s(1); croP.visible = old || t < s(1);
      if (t < s(1)) houses.forEach(h => h.visible = false);
      // people (1587)
      settlers.forEach((p, i) => { p.visible = t > s(1) && t < s(4); const a = i / 9 * Math.PI * 2; p.position.set(C.x + Math.cos(a) * 5.5, 0, C.z + Math.sin(a) * 5.5 + 2); p.rotation.y = a + Math.PI; walkPose(p, t * 3 + i, i % 2 ? 0.6 : 0); });
      eleanor.visible = t > s(1) && t < s(4); eleanor.position.set(C.x + 1.0, 0, C.z + 5.5); eleanor.rotation.y = 0.5; walkPose(eleanor, 0, 0); eleanor.userData.armL.rotation.x = eleanor.userData.armR.rotation.x = -1.2; eleanor.userData.head.rotation.x = 0.35;
      eleanor.updateMatrixWorld(); const bpos = new THREE.Vector3(0, 1.05, 0.32).applyMatrix4(eleanor.matrixWorld); baby.position.copy(bpos); baby.rotation.y = 0.5; baby.visible = eleanor.visible;
      white.visible = (t > s(5) + 1.5 && t < s(8)) || (t > s(2) && t < s(3)); if (t < s(3)) { white.position.set(1.2, 2.4, 0); white.visible = false; }
      else { const k = ss(s(5) + 1.5, e(6), t); white.position.set(C.x + 0.5, 0, lerp(C.z + 14, C.z + 4, k)); white.rotation.y = Math.PI + 0.4 * Math.sin(t * 0.8); walkPose(white, k * 18, t < e(6) - 0.5 ? 0.8 : 0);
        white.userData.armR.rotation.x = t > s(6) && t < e(6) ? -0.6 : 0; white.userData.head.rotation.y = t > s(6) ? 0.6 * Math.sin(t * 1.2) : 0; }
      // ships
      ship.visible = (t > s(1) && t < s(3)) || (t > s(4) && t < s(5)) || (t > s(5) && t < s(6)) || storm;
      if (t < s(3)) { const k = ss(s(2), e(2) + 0.5, t); ship.position.set(4, wave(4, 40, t) - 0.2, lerp(26, 70, k)); ship.rotation.y = 0; }
      else if (t < s(5)) { ship.position.set(46, wave(46, 100, t) - 0.2, 100); ship.rotation.y = 1.2; }
      else if (t < s(6)) { ship.position.set(3, wave(3, 34, t) - 0.2, lerp(50, 34, ss(s(5), e(5), t))); ship.rotation.y = 0.1; }
      else { ship.position.set(50, wave(50, 34, t) - 0.2, 34); ship.rotation.set(0.12 * Math.sin(t * 1.1), 1.3, 0.15 * Math.sin(t * 0.9)); }
      enemy.visible = t > s(4) && t < s(5); enemy.position.set(34, wave(34, 92, t) - 0.2, 88); enemy.rotation.y = 1.0;
      cannon.forEach((c, i) => { const ct = s(4) + 0.6 + i * 0.7; c.material.opacity = t > ct && t < ct + 0.2 && t < s(5) ? 1 : 0; c.position.set(i % 2 ? 44 : 36, 1.4, i % 2 ? 98 : 90); });
      smoke.forEach((sm, i) => { sm.material.opacity = t > s(4) + 0.6 && t < s(5) ? 0.25 : 0; sm.position.set(36 + (i % 5) * 2.4, 2 + (i % 3), 90 + (i % 4) * 2 + (t - s(4)) * 0.3); });
      rowboat.visible = t > s(5) && t < s(6); rowboat.position.set(lerp(2, 0, ss(s(5), e(5), t)), wave(0, 14, t) - 0.1, lerp(26, 12, ss(s(5), e(5), t)));
      fires.forEach((f, i) => f.material.opacity = t > s(9) && t < s(10) ? 0.8 + 0.2 * Math.sin(t * 8 + i) : 0);
      // HUD
      const yr = t > s(4) && t < s(5) ? String(Math.round(lerp(1587, 1590, ss(s(4), e(4), t)))) : null;
      const Hd = [['COLONISTS MISSING', '115', 'red'], ['ROANOKE ISLAND', '1587'], ['GOVERNOR', 'J. WHITE'], ['BORN', 'VIRGINIA DARE'], ['YEAR', yr || '1590'], ['YEAR', '1590'], ['ANSWER', 'NONE', 'red'],
        ['HOUSES', 'GONE', 'red'], ['CARVED', 'CROATOAN', 'red'], ['CROATOAN ISLAND', '50 MILES'], ['SEARCH', 'NEVER', 'red'], ['MISSING', '115', 'red'], ['FOUND', '?', 'red']];
      let li = 0; for (let i = 0; i < Hd.length; i++) if (t >= s(i) - 0.05) li = i; ui.label(Hd[li][0]); ui.counter(Hd[li][1], Hd[li][2] || '');
      ui.pop(1 + 0.3 * [s(1), s(3), s(5), s(7), s(8), s(9), s(11)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[e(0) - 0.4, s(7), s(8)].map(c => t >= c ? 0.28 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('flash', Math.max(...[...[0, 1, 2, 3, 4, 5].map(i => s(4) + 0.6 + i * 0.7), s(10) + 1.5].map(c => t >= c && t < c + 0.12 && t < s(11) ? 0.35 : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, END, { brown: true, freq: 260, gain: 0.25, attack: 1, release: 1 }); S.pad([55, 82.4, 87.3], 0, END, 0.03, { type: 'sawtooth', lp: 300 });
    for (let t = 0.4; t < END; t += 3 + S.r() * 2) S.noise(t, t + 2.2, { type: 'bandpass', freq: 550, sweepTo: 1100, q: 1.2, gain: 0.06, attack: 1, release: 1 });
    S.hit(e(0) - 0.4, 0.5); S.whisper(1.5, 2, 0.08);
    for (let t = s(1); t < s(4); t += 0.9 + S.r()) S.noise(t, t + 0.06, { type: 'bandpass', freq: 900, q: 2, gain: 0.15 });                 // hammering
    for (let t = s(1); t < s(4); t += 2.5 + S.r() * 2) S.tone(t, 0.25, 2600, 2900, { gain: 0.01 });                                          // birds
    for (let i = 0; i < 6; i++) { S.hit(s(4) + 0.6 + i * 0.7, 0.35); S.noise(s(4) + 0.6 + i * 0.7, s(4) + 1.3 + i * 0.7, { brown: true, freq: 120, gain: 0.4, attack: 0.01, release: 0.6 }); }
    S.riser(s(5), s(6), 0.08); S.cut(s(6) + 2.5, s(7)); S.hit(s(7), 0.4); S.heart(s(7), s(9), 60, 0.22); S.hit(s(8), 0.55);
    S.noise(s(10), s(11), { type: 'bandpass', freq: 600, q: 0.8, gain: 0.3, attack: 0.3, release: 0.5 }); S.noise(s(10), s(11), { brown: true, freq: 150, gain: 0.35, attack: 0.3 }); S.hit(s(10) + 1.5, 0.45);
    S.whisper(s(11) + 1, 2, 0.1); S.riser(s(12), END, 0.12); S.hit(END, 0.7);
  },
});
