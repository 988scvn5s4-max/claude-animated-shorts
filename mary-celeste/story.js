// True story: the Mary Celeste, found drifting without her crew (Atlantic, December 1872).
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, textPlane, std, box as _box } from '../shorts-lib/engine.js';

boot({
  title: 'The ghost ship <span class="red">Mary Celeste</span>',
  endHTML: `<div class="tag">TRUE STORY</div>
    <div class="q">Would <span class="red">you</span> step on board?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>YES</div><div><b>&#128172;</b>NEVER</div></div>
    <div class="fact">The Mary Celeste was found on 4 December 1872 between the Azores and Portugal. Her captain, Benjamin Briggs, his wife Sarah, daughter Sophia and 7 crew were never found.</div>
    <div class="follow">Follow for more true stories</div>`,
  exposure: 1.1,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    const SEA = new THREE.Color('#7a8890');
    scene.background = SEA.clone(); scene.fog = new THREE.Fog(SEA.clone(), 10, 90);
    const hemi = new THREE.HemisphereLight('#d8e0e8', '#3a4248', 1.0); scene.add(hemi);
    const sun = new THREE.DirectionalLight('#fff4e0', 1.0); sun.position.set(-30, 40, 20); scene.add(sun);
    const fill = new THREE.PointLight('#e0e0e0', 0.4, 4, 1.5); camera.add(fill); scene.add(camera);
    const r = rng(1872);

    // ---------- sea ----------
    const seaGeo = new THREE.PlaneGeometry(400, 400, 90, 90); seaGeo.rotateX(-Math.PI / 2);
    const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: '#2a3a44', roughness: 0.35, metalness: 0.2, flatShading: true })); scene.add(sea);
    const base = seaGeo.attributes.position.array.slice();
    const wave = (x, z, t) => 0.35 * Math.sin(x * 0.12 + t * 0.9) + 0.25 * Math.sin(z * 0.17 + t * 1.3) + 0.12 * Math.sin((x + z) * 0.4 + t * 2);

    // ---------- ships ----------
    const sailM = new THREE.MeshStandardMaterial({ color: '#e8e2d2', side: THREE.DoubleSide, roughness: 1 });
    function ship(hullC, full) {
      const g = new THREE.Group();
      box(3.2, 1.8, 13, hullC, 0, 0.3, 0, g); const bow = box(2.3, 1.8, 2.3, hullC, 0, 0.3, 6.6, g); bow.rotation.y = Math.PI / 4;
      box(3.0, 0.08, 13, '#8a7050', 0, 1.22, 0, g);
      for (const sx of [-1.55, 1.55]) box(0.1, 0.5, 13, hullC, sx, 1.45, 0, g);
      box(2.0, 1.0, 2.6, '#6a5038', 0, 1.75, -3.6, g);                                       // deck house
      box(1.2, 0.3, 1.2, '#4a3a28', 0, 1.36, 2.0, g);                                        // cargo hatch
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.05, 6, 16), std('#5a3a20')); wheel.position.set(0, 2.0, -5.8); g.add(wheel);
      for (let i = 0; i < 8; i++) { const sp = box(0.03, 1.0, 0.03, '#5a3a20', 0, 0, 0); sp.rotation.z = i * Math.PI / 8; wheel.add(sp); }
      box(0.1, 0.8, 0.1, '#5a3a20', 0, 1.6, -5.8, g);
      const masts = [3.2, -1.2].map((z, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 11 - i, 8), std('#6a4a2a')); m.position.set(0, 1.2 + (11 - i) / 2, z); g.add(m); return m; });
      const sails = [];
      [[3.2, 3.5, 2.8], [3.2, 6.2, 2.4], [3.2, 8.6, 1.9], [-1.2, 4.2, 2.6]].forEach(([z, y, w], i) => { if (!full && i === 1) return;
        const sail = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.6, w * 0.9, 6, 3), sailM); sail.position.set(0, y, z + 0.15); sail.rotation.y = full ? 0.15 : 0.5 + i * 0.3;
        const p = sail.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, 0.25 * Math.cos(p.getX(k) * 0.6) * (full ? 1 : 0.4)); g.add(sail); sails.push(sail);
        box(w * 1.7, 0.08, 0.08, '#6a4a2a', 0, y + w * 0.45, z + 0.1, g).rotation.y = sail.rotation.y; });
      if (!full) { const torn = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.6), sailM); torn.position.set(0.9, 5.6, 3.5); torn.rotation.set(0.2, 1.1, 0.3); g.add(torn); sails.push(torn); }
      [[-1.6, -4.5], [1.6, -4.5]].forEach(([x, z]) => { box(0.08, 1.3, 0.08, '#3a3a3a', x * 1.06, 2.0, z, g); box(0.08, 0.08, 0.7, '#3a3a3a', x * 1.06, 2.65, z + 0.3, g); });  // davits
      g.userData = { wheel, sails }; return g; }
    const mary = ship('#3a2a22', false); scene.add(mary);
    const dei = ship('#2a2a2e', true); scene.add(dei); dei.position.set(-26, 0, -30); dei.rotation.y = 0.7;
    const ropes = [-1.7, 1.7].map(x => { const m = box(0.03, 1.6, 0.03, '#a89878', x, 1.9, -4.2, mary); return m; });
    const lifeboat = new THREE.Group(); box(1.1, 0.4, 3.0, '#6a5a40', 0, 0, 0, lifeboat); scene.add(lifeboat);
    const rowboat = new THREE.Group(); box(1.3, 0.45, 3.4, '#5a4a34', 0, 0, 0, rowboat); scene.add(rowboat);
    // theories
    const pirate = new THREE.Group(); { const pg = ship('#0a0a0c', true); pg.traverse(o => { if (o.material) o.material = new THREE.MeshBasicMaterial({ color: '#0e1216' }); }); pirate.add(pg); } scene.add(pirate);
    const tentacles = [...Array(4)].map((_, i) => { const g = new THREE.Group(); for (let k = 0; k < 9; k++) { const sg = new THREE.Mesh(new THREE.CylinderGeometry(0.45 - k * 0.045, 0.5 - k * 0.045, 1.1, 8), std('#2a1a22')); sg.position.y = k * 1.0; g.add(sg); } scene.add(g); return g; });
    const fumes = [...Array(14)].map((_, i) => { const g = glow('#c8e8a0', 2.5, 2.5, 0); scene.add(g); return g; });

    // ---------- below deck (x 300): cargo + cabin ----------
    const H = 300; box(8, 0.1, 6, '#4a3626', H, 0, 0); box(8, 2.4, 0.1, '#5a4430', H, 1.2, -3); box(0.1, 2.4, 6, '#5a4430', H - 4, 1.2, 0); box(8, 0.1, 6, '#3a2a1e', H, 2.4, 0);
    for (let i = 0; i < 4; i++) box(8, 0.2, 0.2, '#3a2a1e', H, 2.3, -2.4 + i * 1.6);
    const barrelG = new THREE.CylinderGeometry(0.35, 0.35, 0.9, 12); const barrels = new THREE.InstancedMesh(barrelG, std('#7a5230'), 60); let bi = 0; const m4 = new THREE.Matrix4();
    for (let row = 0; row < 3; row++) for (let i = 0; i < 10; i++) for (let lay = 0; lay < 2; lay++) { m4.compose(new THREE.Vector3(H - 3.6 + i * 0.75, 0.45 + lay * 0.8, -2.5 + row * 0.75), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), new THREE.Vector3(1, 1, 1)); barrels.setMatrixAt(bi++, m4); }
    scene.add(barrels); const holdL = new THREE.PointLight('#ffc888', 1.8, 7, 1.4); holdL.position.set(H + 1, 1.9, 0.5); scene.add(holdL); const holdG = glow('#ffd8a0', 0.3, 0.3, 0.9); holdG.position.copy(holdL.position); scene.add(holdG);
    const C = 360; box(4, 0.1, 4, '#5a4028', C, 0, 0); box(4, 2.4, 0.1, '#6a5038', C, 1.2, -2); box(0.1, 2.4, 4, '#6a5038', C - 2, 1.2, 0); box(0.1, 2.4, 4, '#6a5038', C + 2, 1.2, 0); box(4, 0.1, 4, '#4a3420', C, 2.4, 0);
    box(1.6, 0.06, 0.9, '#6a4a2a', C, 0.75, -0.6); [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]].forEach(([x, z]) => box(0.06, 0.75, 0.06, '#5a3a20', C + x, 0.37, -0.6 + z));
    [[-0.4, -0.7], [0.3, -0.5], [0.5, -0.85]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.02, 14), std('#e8e4dc')); p.position.set(C + x, 0.79, z); scene.add(p); });
    const pipes = [0, 1].map(i => { const p = new THREE.Group(); box(0.03, 0.03, 0.16, '#3a2414', 0, 0, 0, p); box(0.05, 0.06, 0.05, '#3a2414', 0, 0.03, 0.08, p); p.position.set(C - 0.2 + i * 0.25, 0.8, -0.35); p.rotation.y = i; scene.add(p); return p; });
    const boots = [0, 1].map(i => { const b = new THREE.Group(); box(0.12, 0.3, 0.12, '#1a1410', 0, 0.15, 0, b); box(0.12, 0.08, 0.26, '#1a1410', 0, 0.04, 0.07, b); b.position.set(C + 1.3 + i * 0.16, 0, 1.2); scene.add(b); return b; });
    const coat = box(0.6, 0.9, 0.08, '#2a3040', C - 1.94, 1.5, 0.8); coat.rotation.y = Math.PI / 2;
    box(0.9, 0.5, 1.6, '#5a3a20', C + 1.45, 0.25, -1.2); box(0.85, 0.12, 1.5, '#e8e0d0', C + 1.45, 0.56, -1.2);    // child's berth
    const toy = new THREE.Group(); box(0.12, 0.12, 0.12, '#e8d0b0', 0, 0.2, 0, toy); box(0.16, 0.2, 0.1, '#c84a5a', 0, 0.05, 0, toy); toy.position.set(C + 1.35, 0.64, -1.0); toy.rotation.y = -0.4; scene.add(toy);
    const sewing = new THREE.Group(); box(0.4, 0.2, 0.2, '#1a1a1a', 0, 0, 0, sewing); box(0.06, 0.2, 0.06, '#1a1a1a', 0.15, 0.15, 0, sewing); sewing.position.set(C + 0.4, 0.88, -0.75); scene.add(sewing);
    const logT = textPlane(['MARY CELESTE · LOG', '', 'Nov. 25th, 8 a.m.', 'Eastern point of', 'St. Mary\'s Island', 'bore S.S.W., 6 miles.', '', '(last entry)'], { w: 0.5, h: 0.6, px: 500, font: 'italic 36px Georgia', bg: '#e8dcc0', fg: '#2a1a10' });
    logT.position.set(C - 0.35, 0.79, -0.55); logT.rotation.set(-Math.PI / 2, 0, 0.15); scene.add(logT);
    const cabL = new THREE.PointLight('#ffd0a0', 2.0, 6, 1.4); cabL.position.set(C, 2.0, 0.6); scene.add(cabL);
    const porthole = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), new THREE.MeshBasicMaterial({ color: '#c8d8e0' })); porthole.position.set(C, 1.6, -1.94); scene.add(porthole);

    // ---------- camera ----------
    const CAM = lookKeys([
      [0, 18, 1.4, 40, 0, 3, 0, 48], [e(0), 10, 1.6, 24, 0, 3, 0, 44],                                      // hook: a ship in the fog
      [s(1), 60, 30, 60, 0, 0, 0, 44], [e(1), 50, 26, 50, 0, 2, 0, 40],                                       // the Atlantic
      [s(2), -24, 4.2, -26, 0, 3, 0, 40], [e(2), -23, 4.2, -24.5, 0, 3, 0, 30],                              // seen from the Dei Gratia
      [s(3), 3.0, 3.4, -9.0, 0, 2.0, -5.8, 46], [e(3), 2.2, 3.0, -8.0, 0, 2.0, -5.8, 40],                    // nobody at the wheel
      [s(4), 6, 1.2, 8, 1.6, 1.5, 0, 50], [e(4), 4.2, 1.1, 5, 1.6, 1.8, 0, 46],                               // rowing over
      [s(5), H + 3.4, 1.7, 2.6, H - 1.5, 0.8, -1.5, 52], [e(5), H + 2.6, 1.6, 2.0, H - 1.5, 0.8, -1.8, 48],    // cargo
      [s(6), C + 1.0, 1.5, 1.6, C - 0.2, 0.8, -0.4, 50], [e(6), C + 0.6, 1.3, 1.2, C - 0.2, 0.8, -0.4, 44],    // left behind
      [s(7), 0, 3.4, -9.5, 0, 1.8, -4.3, 50], [e(7), 0.6, 3.0, -8.6, 1.0, 1.8, -4.3, 42],                     // the lifeboat is gone
      [s(8), C - 0.8, 1.2, 1.2, C + 1.35, 0.7, -1.0, 46], [e(8), C - 0.2, 1.05, 0.6, C + 1.35, 0.7, -1.0, 38], // the toy
      [s(9), -12, 5, 10, 0, 3, 0, 46], [e(9), -10, 4.5, 6, 0, 3, 0, 44],                                      // no damage
      [s(10), 26, 4, 18, 0, 3, -5, 52], [e(10), 22, 4, 12, 0, 4, -5, 50],                                     // theories
      [s(11), 4, 2.2, 22, 0, 2, 0, 46], [e(11), 3, 2.0, 32, 0, 2, -4, 46],                                    // never seen again
      [s(12), 2.6, 3.0, -9.2, 0, 2.0, -5.8, 42], [END, 1.2, 2.6, -7.8, 0, 2.0, -5.8, 32],                    // the empty wheel
    ]);

    return (t) => {
      // waves
      const p = seaGeo.attributes.position.array; for (let i = 0; i < p.length; i += 3) p[i + 1] = wave(base[i], base[i + 2], t); seaGeo.attributes.position.needsUpdate = true; seaGeo.computeVertexNormals();
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const onDeck = x < 200; const bob = onDeck ? 0.12 * Math.sin(t * 0.9) : 0.04 * Math.sin(t * 0.9);
      const roll = (onDeck ? 0.025 : 0.015) * Math.sin(t * 0.7) + kick(t, s(7), 0.015) + kick(t, s(11), 0.01);
      camera.position.set(x, y + bob, z); camera.rotation.set(pitch + 0.01 * Math.sin(t * 1.1), yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();
      // weather: grey morning; darker at the end
      const dark = t > s(10) ? ss(s(10), END, t) * 0.6 : 0; const c = SEA.clone().lerp(new THREE.Color('#1a2026'), dark); scene.background.copy(c); scene.fog.color.copy(c);
      scene.fog.near = t < s(1) ? 4 : 10; scene.fog.far = t < s(1) ? 45 : t < s(2) ? 220 : 90; hemi.intensity = 1.0 - dark * 0.6; sun.intensity = 1.0 - dark * 0.8;
      // ships bob with the waves
      const drift = t * 0.35; mary.position.set(0, wave(0, 0, t) * 0.8 - 0.3, -drift * 0 + (t > s(11) && t < s(12) ? -(t - s(11)) * 1.5 : 0)); mary.rotation.set(0.03 * Math.sin(t * 0.8), 0, 0.05 * Math.sin(t * 0.6));
      mary.userData.wheel.rotation.z = 0.6 * Math.sin(t * 0.7); mary.userData.sails.forEach((sl, i) => sl.rotation.x = 0.1 * Math.sin(t * 1.3 + i));
      ropes.forEach((rp, i) => rp.rotation.x = 0.25 * Math.sin(t * 1.4 + i));
      dei.visible = t > s(1) && t < s(5); dei.position.y = wave(-26, -30, t) * 0.8 - 0.3; dei.rotation.z = 0.04 * Math.sin(t * 0.7);
      rowboat.visible = t > s(4) && t < s(5); const kr = ss(s(4), e(4), t); rowboat.position.set(lerp(9, 3.2, kr), wave(5, 3, t) * 0.6 + 0.1, lerp(9, 1.5, kr)); rowboat.rotation.y = 0.9;
      lifeboat.visible = false;
      // theories (k10)
      const k10 = (t - s(10)) / (e(10) - s(10)), th = t > s(10) && t < e(10) + 0.5;
      pirate.visible = th && k10 < 0.34; pirate.position.set(lerp(30, 16, k10 * 3), -0.3, -22); pirate.rotation.y = -0.9;
      tentacles.forEach((tg, i) => { tg.visible = th && k10 >= 0.34 && k10 < 0.68; const k = ss(0.34, 0.5, k10); tg.position.set(-3 + i * 2.6, lerp(-9, -1.5, k), -2 + (i % 2) * 4); tg.rotation.set(0.3 * Math.sin(t * 1.5 + i), 0, (i % 2 ? 0.5 : -0.5) + 0.2 * Math.sin(t * 1.2 + i)); });
      fumes.forEach((f, i) => { f.material.opacity = th && k10 >= 0.68 ? 0.35 * ss(0.68, 0.8, k10) : 0; f.position.set(Math.sin(i * 2.4) * 1.2, 2 + (i % 5) * 1.1 + Math.sin(t + i) * 0.3, -2 + (i % 7)); });
      // HUD
      const H = [['CREW ON BOARD', '0', 'red'], ['ATLANTIC OCEAN', '1872'], ['SHIP', 'SPOTTED'], ['AT THE WHEEL', 'NOBODY', 'red'], ['ANSWER', '...'], ['FOOD & WATER', '6 MONTHS'],
        ['BELONGINGS', 'LEFT', 'red'], ['LIFEBOAT', 'GONE', 'red'], ['MISSING', '10', 'red'], ['STORM DAMAGE', 'NONE'], ['THEORY', k10 < 0.34 ? 'PIRATES' : k10 < 0.68 ? 'SEA MONSTER' : 'FUMES', 'red'], ['FOUND', 'NEVER', 'red'], ['ON BOARD', '0', 'red']];
      let li = 0; for (let i = 0; i < H.length; i++) if (t >= s(i) - 0.05) li = i; ui.label(H[li][0]); ui.counter(H[li][1], H[li][2] || '');
      ui.pop(1 + 0.3 * [s(1), s(3), s(7), s(8), s(10), s(10) + 0.34 * (e(10) - s(10)), s(10) + 0.68 * (e(10) - s(10)), s(11)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[e(0) - 0.4, s(7), s(8), s(11)].map(c => t >= c ? 0.28 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('flash', Math.max(...[s(1), s(5), s(9)].map(c => t >= c && t < c + 0.22 ? 0.35 * (1 - (t - c) / 0.22) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, END, { brown: true, freq: 320, gain: 0.35, attack: 1, release: 1 });                                // sea
    for (let t = 0.5; t < END; t += 2.6 + S.r() * 1.5) S.noise(t, t + 2.2, { type: 'bandpass', freq: 500, sweepTo: 900, q: 0.8, gain: 0.1, attack: 0.8, release: 1 });
    for (let t = 1; t < END; t += 3 + S.r() * 2) S.creak(t, 0.9, 0.08, 220 + S.r() * 80);                           // timber
    S.pad([55, 82.4, 87.3], 0, END, 0.035, { type: 'sawtooth', lp: 300 }); S.hit(e(0) - 0.4, 0.5);
    S.bells(s(2) + 0.5, [392, 0, 392], 0.6, 0.05);                                                                   // ship's bell
    for (let t = s(4) + 0.3; t < e(4); t += 1.1) S.noise(t, t + 0.4, { type: 'bandpass', freq: 700, q: 1.5, gain: 0.08 });  // oars
    S.hit(s(7), 0.45); S.heart(s(8), s(9), 62, 0.22); S.hit(s(8), 0.3);
    S.riser(s(10), e(10), 0.1); S.hit(s(10) + 0.34 * (e(10) - s(10)), 0.35); S.noise(s(10) + 0.4 * (e(10) - s(10)), s(10) + 0.65 * (e(10) - s(10)), { brown: true, freq: 90, gain: 0.3, attack: 0.3, release: 0.6 });
    S.cut(s(11) - 0.05, s(11) + 1.3); S.hit(s(11), 0.55); S.bells(s(12), [392, 0, 0, 392], 0.5, 0.03); S.hit(END, 0.7);
  },
});
