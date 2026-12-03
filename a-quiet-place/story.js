// Movie recap: A Quiet Place (2018). Original blocky look, no gore.
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, std, box as _box, person, walkPose } from '../shorts-lib/engine.js';
import { addFace, setFace } from '../shorts-lib/faces.js';

boot({
  title: '<span class="red">A Quiet Place</span>',
  endHTML: `<div class="tag">MOVIE RECAP</div>
    <div class="q">Could <span class="red">you</span> stay silent to survive?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>EASY</div><div><b>&#128172;</b>NO CHANCE</div></div>
    <div class="fact">A Quiet Place (2018) has almost no spoken dialogue. The actress who plays Regan is deaf in real life.</div>
    <div class="follow">Follow for more movie stories</div>`,
  exposure: 1.1,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    const DAY = new THREE.Color('#c8c0a8'), NIGHT = new THREE.Color('#06080e'), RED = new THREE.Color('#2a0606');
    scene.background = DAY.clone(); scene.fog = new THREE.Fog(DAY.clone(), 30, 180);
    const hemi = new THREE.HemisphereLight('#fff4e0', '#5a5030', 1.0); scene.add(hemi);
    const sun = new THREE.DirectionalLight('#ffe8c0', 1.5); sun.position.set(30, 25, 20); scene.add(sun);
    const fill = new THREE.PointLight('#fff0e0', 0.4, 4, 1.5); camera.add(fill); scene.add(camera);
    const r = rng(2018);

    // ---------- the creature ----------
    function creature() {
      const g = new THREE.Group(); const m = std('#3a3a3e', { roughness: 0.5, metalness: 0.2 });
      const torso = box(0.55, 1.1, 0.4, m, 0, 1.75, 0, g); torso.rotation.x = 0.45;
      const head = new THREE.Group(); head.position.set(0, 2.35, 0.45); g.add(head);
      const skull = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), m); skull.scale.set(1, 1.2, 1.5); head.add(skull);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), std('#7a3a3a', { roughness: 0.4 })); inner.position.z = 0.22; inner.scale.set(1, 1.1, 0.6); head.add(inner);
      const flaps = [0, 1, 2, 3].map(i => { const pv = new THREE.Group(); pv.rotation.z = i * Math.PI / 2 + Math.PI / 4; pv.position.z = 0.3; head.add(pv);
        const f = box(0.08, 0.3, 0.03, m, 0, 0.15, 0, pv); return pv; });
      const limb = (x, y, z, l1, l2) => { const a = new THREE.Group(); a.position.set(x, y, z); g.add(a); box(0.1, l1, 0.1, m, 0, -l1 / 2, 0, a);
        const b = new THREE.Group(); b.position.y = -l1; a.add(b); box(0.08, l2, 0.08, m, 0, -l2 / 2, 0, b); return { a, b }; };
      const arms = [-0.35, 0.35].map(x => limb(x, 2.15, 0.25, 0.9, 1.0)); const legs = [-0.2, 0.2].map(x => limb(x, 1.25, -0.2, 0.75, 0.75));
      g.userData = { head, flaps, arms, legs }; scene.add(g); return g;
    }
    const pose = (c, t, { open = 0, run = 0, hurt = 0 } = {}) => { const u = c.userData;
      u.flaps.forEach((f, i) => { f.rotation.x = -open * 1.3 + hurt * 0.4 * Math.sin(t * 40 + i); });
      u.arms.forEach((a, i) => { a.a.rotation.x = -0.4 + run * 0.6 * Math.sin(t * 12 + i * 3) - hurt * 1.6; a.a.rotation.z = (i ? -1 : 1) * (0.25 + hurt * 0.5); a.b.rotation.x = -0.5 - hurt * 1.4; });
      u.legs.forEach((l, i) => { l.a.rotation.x = 0.5 + run * 0.7 * Math.sin(t * 12 + i * Math.PI); l.b.rotation.x = -0.9; });
      u.head.rotation.x = hurt * 0.4 * Math.sin(t * 30); u.head.rotation.z = hurt * 0.3 * Math.sin(t * 23); };
    const C1 = creature(), C2 = creature();

    // ---------- the farm (origin) ----------
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std('#6a6a3a')); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const sandM = std('#d8c8a0'); const path = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.4), sandM); path.rotation.x = -Math.PI / 2; path.position.set(-20, 0.02, 8); scene.add(path);
    const path2 = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 12), sandM); path2.rotation.x = -Math.PI / 2; path2.position.set(8, 0.02, 2.5); scene.add(path2);
    box(10, 5, 8, '#e0dccc', 8, 2.5, -8); const roof = box(11, 0.3, 9, '#4a3a34', 8, 5.6, -8); box(10.4, 0.2, 2.4, '#8a7a6a', 8, 0.6, -2.9);
    [4, 8, 12].forEach(x => box(0.2, 2.6, 0.2, '#e8e4d8', x, 1.9, -1.8)); box(10.4, 0.2, 2.4, '#d8d0c0', 8, 3.2, -2.9);
    [5, 11].forEach(x => { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), new THREE.MeshBasicMaterial({ color: '#2a2a2a' })); w.position.set(x, 2.2, -3.98); scene.add(w); });
    const silo = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 14, 20), std('#8a8a8a', { metalness: 0.4, roughness: 0.5 })); silo.position.set(-14, 7, -16); scene.add(silo);
    const cornG = new THREE.ConeGeometry(0.35, 2.6, 5); const corn = new THREE.InstancedMesh(cornG, std('#a8a050'), 2600); const M4 = new THREE.Matrix4();
    for (let i = 0; i < 2600; i++) { const x = 22 + (i % 52) * 1.1 + r() * 0.3, z = -40 + Math.floor(i / 52) * 1.4 + r() * 0.3; M4.compose(new THREE.Vector3(x, 1.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6, (r() - 0.5) * 0.1)), new THREE.Vector3(1, 0.8 + r() * 0.4, 1)); corn.setMatrixAt(i, M4); }
    scene.add(corn);
    const bulbs = []; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; const x = 8 + Math.cos(a) * 18, z = -6 + Math.sin(a) * 15; box(0.12, 1.8, 0.12, '#4a3a2a', x, 0.9, z); const g = glow('#ff2a1a', 1.3, 1.3, 0); g.position.set(x, 1.95, z); scene.add(g); bulbs.push({ g, a }); }
    [[8, 4, 6], [-4, 4, -8], [22, 4, -10]].forEach(([x, y, z]) => { const l = new THREE.PointLight('#ff2010', 0, 40, 1.2); l.position.set(x, y, z); scene.add(l); bulbs.push({ l }); });
    const switchBox = box(0.4, 0.6, 0.2, '#6a6a6a', 4.6, 1.5, -1.9); const lever = box(0.06, 0.25, 0.06, '#b02020', 4.6, 1.5, -1.75);

    // ---------- family ----------
    const SK = '#e0bc98', SK2 = '#d8b088';
    const dad = person({ shirt: '#4a5a4a', pants: '#3a3a30', skin: SK2, hair: '#2a1a10', h: 1.02, shoes: SK2, face: false }); addFace(dad, 'normal', SK2); box(0.27, 0.1, 0.05, '#2a1a10', 0, 0.06, 0.14, dad.userData.head);
    const mom = person({ shirt: '#7a6a8a', pants: '#5a4a5a', skin: SK, hair: '#3a2010', h: 0.96, dress: true, longHair: true, shoes: SK, face: false }); addFace(mom, 'normal', SK);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), std('#7a6a8a')); belly.position.set(0, 1.0, 0.14); mom.add(belly);
    const regan = person({ shirt: '#8a4a3a', pants: '#3a3a4a', skin: SK, hair: '#c8a060', h: 0.78, longHair: true, shoes: SK, face: false }); addFace(regan, 'normal', SK);
    const aid = box(0.05, 0.1, 0.06, '#d8d8d8', -0.155, 0.17, -0.05, regan.userData.head);
    const son = person({ shirt: '#3a6a8a', pants: '#3a3a3a', skin: SK, hair: '#3a2010', h: 0.7, shoes: SK, face: false }); addFace(son, 'normal', SK);
    const fam = [dad, mom, regan, son]; fam.forEach(p => scene.add(p));
    const rings = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: '#6af0ff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); scene.add(m); return m; });

    // ---------- the house inside (x 200) ----------
    const I = 200; const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), std('#6a4a30')); fl.rotation.x = -Math.PI / 2; fl.position.set(I, 0.01, 0); scene.add(fl);
    box(10, 3, 0.2, '#c8bca0', I, 1.5, -4); box(0.2, 3, 8, '#c8bca0', I + 5, 1.5, 0); box(0.2, 3, 2.6, '#c8bca0', I - 5, 1.5, -2.7); box(0.2, 3, 2.6, '#c8bca0', I - 5, 1.5, 2.7); box(0.2, 0.8, 2.8, '#c8bca0', I - 5, 2.6, 0);
    box(10, 0.2, 8, '#8a7a60', I, 3.05, 0);
    for (let i = 0; i < 13; i++) box(0.3, 0.2, 1.0, '#7a5a3a', I + 4 - i * 0.3, 0.1 + i * 0.2, -3.4);
    const nail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6), std('#c8c8cc', { metalness: 0.8, roughness: 0.3 })); nail.position.set(I + 4 - 3 * 0.3, 0.7 + 0.06, -3.25); scene.add(nail);
    const nailG = glow('#ffffff', 0.08, 0.08, 0.7); nailG.position.copy(nail.position); nailG.position.y += 0.04; scene.add(nailG);
    box(3, 0.9, 0.7, '#8a7a6a', I - 2, 0.45, -3.55); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshBasicMaterial({ color: '#1a2030' })); win.position.set(I - 2, 1.9, -3.89); scene.add(win);
    const stairL = new THREE.SpotLight('#ffd8a0', 10, 6, 0.6, 0.5, 1.2); stairL.position.set(I + 2.5, 2.9, -2); stairL.target.position.set(I + 3, 0.7, -3.3); scene.add(stairL, stairL.target);
    const hookL = new THREE.PointLight('#8aa0d0', 16, 9, 1.3); hookL.position.set(31, 3.5, 3); scene.add(hookL);
    const lampI = new THREE.PointLight('#ffd8a0', 4, 9, 1.3); lampI.position.set(I, 2.6, 0); scene.add(lampI); const redI = new THREE.PointLight('#ff2010', 0, 12, 1.2); redI.position.set(I + 1, 2.6, 0); scene.add(redI);
    const redIG = glow('#ff2010', 0.8, 0.8, 0); redIG.position.set(I + 1, 2.8, 0); scene.add(redIG);

    // ---------- camera ----------
    const CAM = lookKeys([
      [0, 32.2, 2.5, 6.8, 30, 2.1, 0.4, 42], [e(0), 31.2, 2.45, 4.6, 30, 2.2, 0.4, 36],                       // hook: the head opens
      [s(1), 50, 30, 40, 6, 2, -6, 48], [e(1), 40, 24, 30, 6, 2, -6, 46],                                     // the farm
      [s(2), 26, 1.8, 6, 24, 2.2, 0, 48], [s(2) + 3.5, 25.2, 2.1, 3.2, 24, 2.35, 0.4, 36], [e(2), 25.2, 2.1, 3.0, 24, 2.35, 0.4, 34],   // in the corn
      [s(3), -24, 0.35, 9.6, -22, 0.15, 8, 46], [s(3) + 2.8, -20, 0.45, 9.6, -18, 0.2, 8, 46], [s(3) + 2.9, -10, 3, 15, -18, 1, 8, 50], [e(3), -6, 3, 14, -14, 1, 8, 48],  // bare feet, sand
      [s(4), -8.2, 1.5, 12.6, -11.2, 1.1, 8, 48], [e(4), -8.6, 1.45, 12.0, -11.2, 1.1, 8, 44],                     // sign language
      [s(5), I + 1.6, 1.6, 2.6, I - 0.5, 1.2, -0.6, 46], [e(5), I + 1.2, 1.5, 1.9, I - 0.5, 1.15, -0.6, 42],   // Evelyn
      [s(6), I + 3.15, 1.15, -2.45, I + 3.1, 0.76, -3.25, 36], [s(6) + 2.9, I + 3.12, 1.0, -2.7, I + 3.1, 0.76, -3.25, 30],
      [s(6) + 3.0, I + 1.9, 2.25, -2.0, I + 2.8, 2.25, -3.4, 42], [e(6), I + 2.1, 2.25, -2.3, I + 2.8, 2.25, -3.4, 36],   // her face
      [s(7), I - 1, 1.7, 2.6, I - 3.5, 1.6, 0, 50], [e(7), I - 0.6, 1.6, 2.2, I - 3.8, 1.8, 0.2, 46],        // in the house
      [s(8), 4.0, 1.7, 0.4, 4.6, 1.5, -1.9, 44], [s(8) + 1.6, 4.0, 1.7, 0.6, 4.6, 1.5, -1.9, 44], [s(8) + 1.7, -20, 8, 30, 8, 1, -6, 50], [e(8), -16, 7, 26, 8, 1, -6, 48],   // red lights
      [s(9), 2.6, 1.2, 9.9, 1.0, 1.12, 7.95, 40], [s(9) + 4.2, 2.2, 1.18, 9.3, 1.0, 1.12, 7.95, 34], [s(9) + 4.3, -2.5, 1.6, 10.5, 2.5, 1.6, 8, 48], [e(9), -2.2, 1.5, 9.8, 2.5, 1.7, 8, 44],  // the hearing aid
      [s(10), 4.4, 2.3, 10.4, 3.2, 2.3, 8, 40], [e(10), 4.2, 2.3, 9.8, 3.2, 2.3, 8, 34],                       // they hate it
      [s(11), -4, 1.3, 13, 2, 1.4, 6, 50], [e(11), -3.5, 1.3, 12, 2, 1.4, 6, 46],                             // fight back
      [s(12), -30, 0.6, 9.4, -10, 0.5, 8, 44], [END, -26, 0.6, 9.0, -10, 0.5, 8, 40],
    ]);
    const setF = (p, k, sk) => { if (p.userData._fk !== k) { p.userData._fk = k; setFace(p, k, sk); } };

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const roll = kick(t, s(2) + 3.5, 0.02) + kick(t, s(6) + 3.0, 0.035) + kick(t, s(7) + 1, 0.02) + kick(t, s(9) + 4.3, 0.02) + 0.004 * Math.sin(t * 0.6);
      camera.position.set(x, y, z); camera.rotation.set(pitch + 0.004 * Math.sin(t * 1.3), yaw + 0.004 * Math.sin(t * 0.9), roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();
      // world light
      const night = t < s(1) || t > s(6) && t < s(13 - 1) || t > s(12); const redOn = t > s(8) + 1.6 && t < s(12);
      const bg = night ? (redOn ? RED : NIGHT) : DAY; scene.background.copy(bg); scene.fog.color.copy(bg);
      hemi.intensity = night ? 0.35 : 1.0; hemi.color.set(redOn ? '#ff8a7a' : night ? '#6a7aa0' : '#fff4e0'); sun.intensity = night ? 0.15 : 1.5;
      bulbs.forEach((b, i) => { const on = redOn && (t > s(8) + 1.6 + (b.a ?? 0) * 0.15); if (b.g) b.g.material.opacity = on ? 0.95 : 0; if (b.l) b.l.intensity = on ? 9 : 0; });
      lever.position.y = t > s(8) + 1.4 ? 1.38 : 1.58; redI.intensity = redOn ? 6 : 0; redIG.material.opacity = redOn ? 0.9 : 0; lampI.intensity = redOn ? 0.6 : 4;
      // creatures
      C1.visible = t < s(1) || (t > s(2) && t < s(3)) || (t > s(9) + 4.2 && t < s(12)); C2.visible = t > s(7) && t < s(8);
      if (t < s(1)) { C1.position.set(30, 0, 0); C1.rotation.y = 0; pose(C1, t, { open: ss(1, 3.2, t) }); }
      else if (t < s(3)) { const k = ss(s(2) + 4.2, e(2), t); C1.position.set(24 + k * 10, 0, 0 - k * 8); C1.rotation.y = k > 0 ? 2.3 : 0; pose(C1, t, { open: t < s(2) + 4.2 ? ss(s(2) + 2, s(2) + 3.5, t) : 1, run: k > 0 && k < 1 ? 1 : 0 }); }
      else if (t < s(12)) { const hurt = ss(s(9) + 4.6, s(9) + 5.2, t); C1.position.set(3.2 + 1.6 * ss(s(10), s(12), t), 0, 8 + 0.4 - 0.4); C1.rotation.y = -Math.PI / 2; pose(C1, t, { open: 1, hurt }); }
      C2.position.set(lerp(I - 6, I - 3.8, ss(s(7) + 0.5, s(7) + 3, t)), 0, 0.2); C2.rotation.y = Math.PI / 2; pose(C2, t, { open: ss(s(7) + 2, s(7) + 3.5, t), run: t < s(7) + 3 ? 0.4 : 0 });
      // family
      fam.forEach(p => { p.visible = false; p.userData.legL.rotation.x = p.userData.legR.rotation.x = 0; p.userData.armL.rotation.set(0, 0, 0); p.userData.armR.rotation.set(0, 0, 0); });
      if (t > s(3) && t < s(5)) { const k = t < s(4) ? (t - s(3)) / (s(4) - s(3)) : 1; fam.forEach((p, i) => { p.visible = true; p.position.set(-28 + k * 16 - i * 1.6, 0, 8); p.rotation.y = Math.PI / 2; if (t < s(4)) walkPose(p, t * 4 + i, 0.5); });
        if (t > s(4)) { dad.rotation.y = -Math.PI / 2; dad.position.x = -10.6; son.position.x = -11.7; son.rotation.y = Math.PI / 2; mom.position.x = -13.5; regan.position.x = -15;
          [dad, son].forEach((p, i) => { const u = p.userData; u.armR.rotation.x = -1.2 - 0.5 * Math.sin(t * 5 + i); u.armL.rotation.x = -1.0 - 0.4 * Math.sin(t * 6.3 + i * 2); u.armR.rotation.z = 0.3 * Math.sin(t * 4); }); } }
      if (t > s(5) && t < s(8)) { mom.visible = true;
        if (t < s(6)) { mom.position.set(I - 0.5, 0, -0.6); mom.rotation.y = 0.4; mom.userData.armL.rotation.x = -0.6; }
        else if (t < s(7)) { const k = ss(s(6), s(6) + 2.8, t); const st = lerp(8, 3, k); mom.position.set(I + 4 - st * 0.3 - 0.3, st * 0.2 + 0.2 - 0.1, -3.4); mom.rotation.y = -Math.PI / 2; walkPose(mom, t * 4, k < 1 ? 0.4 : 0); }
        else { mom.position.set(I + 2.8, 0.75, -3.4); mom.rotation.y = -0.62; mom.userData.armR.rotation.x = -2.5; mom.userData.armR.rotation.z = 0.5; } }
      if (t > s(9) && t < s(12)) { regan.visible = true; regan.position.set(1.0, 0, 8); regan.rotation.y = Math.PI / 2;
        if (t > s(11)) { [dad, mom, son].forEach((p, i) => { p.visible = true; p.position.set(-0.6 - i * 0.9, 0, 7 + i * 0.6); p.rotation.y = Math.PI / 2 - 0.2; }); } }
      setF(mom, t > s(6) + 3 && t < s(8) ? 'scared' : 'normal', SK); setF(regan, t > s(9) + 4.2 && t < s(10) ? 'scared' : 'normal', SK);
      // the noise
      rings.forEach((m, i) => { const on = t > s(9) + 2 && t < s(11); const ph = ((t * 1.6 + i / rings.length) % 1); m.position.set(1.15 + ph * 0.6, 0.78 * 1.53 + 0.78 * 0.17 + 0.02, 8 - 0.04); m.rotation.y = Math.PI / 2;
        m.scale.setScalar(0.05 + ph * 0.9); m.material.opacity = on ? 0.8 * (1 - ph) : 0; });
      const db = t < s(1) ? Math.round(lerp(0, 1, ss(0, e(0), t)) * 0) : t > s(9) + 2 && t < s(11) ? 115 : t > s(6) + 3 && t < s(7) ? 0 : 0;
      const Hd = [['SOUND', '0 DB', 'red'], ['MOVIE', 'A QUIET PLACE'], ['EYES', 'NONE', 'red'], ['SURVIVORS', '1 FAMILY'], ['WORDS SPOKEN', '0'], ['THE BABY', 'ANY DAY', 'red'], ['THE NAIL', 'STEP 3', 'red'],
        ['SCREAM', 'NOT ALLOWED', 'red'], ['RED LIGHTS', 'DANGER', 'red'], ['HEARING AID', t > s(9) + 2 ? db + ' DB' : 'REGAN', 'red'], ['THE CREATURES', 'HATE IT', 'red'], ['THE FAMILY', 'FIGHTS BACK'], ['YOU', 'SILENT?', 'red']];
      let li = 0; for (let i = 0; i < Hd.length; i++) if (t >= s(i) - 0.05) li = i; ui.label(Hd[li][0]); ui.counter(Hd[li][1], Hd[li][2] || '');
      ui.pop(1 + 0.3 * [s(1), s(2) + 3.5, s(5), s(6) + 3, s(7) + 3, s(8) + 1.6, s(9) + 4.3, s(10)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[e(0) - 0.6, s(2) + 3.5, s(6) + 3.0, s(7) + 3, s(8) + 1.6, s(9) + 4.3].map(c => t >= c ? 0.28 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('flash', Math.max(...[s(1), s(3), s(5), s(9)].map(c => t >= c && t < c + 0.2 ? 0.3 * (1 - (t - c) / 0.2) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, END, { brown: true, freq: 200, gain: 0.12, attack: 1, release: 1 }); S.pad([55, 65.4, 82.4], 0, END, 0.025, { type: 'sawtooth', lp: 280 });
    for (let t = 0.4; t < e(0); t += 0.35) S.noise(t, t + 0.04, { type: 'highpass', freq: 3000, gain: 0.05 });                                // clicking
    S.hit(e(0) - 0.6, 0.6); for (let t = s(2) + 2; t < s(2) + 3.5; t += 0.18) S.noise(t, t + 0.04, { type: 'highpass', freq: 2800, gain: 0.08 }); S.hit(s(2) + 3.5, 0.55);
    for (let t = s(3); t < s(4); t += 0.6) S.noise(t, t + 0.05, { type: 'lowpass', freq: 900, gain: 0.04 });                                // soft sand steps
    S.hit(s(6) + 3.0, 0.7); S.heart(s(6) + 3, s(8), 88, 0.24); for (let t = s(7) + 1; t < e(7); t += 0.22) S.noise(t, t + 0.04, { type: 'highpass', freq: 2600, gain: 0.07 });
    S.hit(s(8) + 1.6, 0.6); S.tone(s(9) + 2, s(11), 3400, 3600, { type: 'sine', gain: 0.025 }); S.tone(s(9) + 4.3, s(10) + 2, 5200, 4800, { type: 'sawtooth', gain: 0.01 });
    S.hit(s(9) + 4.3, 0.6); S.riser(s(11), s(12), 0.1); S.hit(END, 0.7);
  },
});
