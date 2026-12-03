// True story: the Dyatlov Pass incident (Ural Mountains, February 1959). No gore: the hikers are never shown dead.
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, textPlane, std, box as _box, person, walkPose, particles } from '../shorts-lib/engine.js';

boot({
  title: 'The <span class="red">Dyatlov</span> Pass',
  speakers: { am_adam: { name: 'TENT NEWSPAPER, 1 FEB 1959', color: '#cfe3ff' }, bm_lewis: { name: 'OFFICIAL REPORT, MAY 1959', color: '#ffd28a' } },
  endHTML: `<div class="tag">TRUE STORY</div>
    <div class="q">What happened that <span class="red">night</span>?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>AVALANCHE</div><div><b>&#128172;</b>SOMETHING ELSE</div></div>
    <div class="fact">The place is now called the Dyatlov Pass, after the group's leader, Igor Dyatlov (23). The joke newspaper "Evening Otorten" was found in the tent.</div>
    <div class="follow">Follow for more true stories</div>`,
  exposure: 1.15,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    const NIGHT = new THREE.Color('#0a1220'), DAY = new THREE.Color('#9aa6b4');
    scene.background = NIGHT.clone(); scene.fog = new THREE.FogExp2(NIGHT.clone(), 0.02);
    const hemi = new THREE.HemisphereLight('#9ab0d8', '#3a4050', 0.6); scene.add(hemi);
    const moon = new THREE.DirectionalLight('#b8c8ff', 0.6); moon.position.set(-20, 30, 10); scene.add(moon);
    const fill = new THREE.PointLight('#c8d4ff', 0.4, 5, 1.5); camera.add(fill); scene.add(camera);
    const r = rng(1959);

    // ---------- the slope (tent at origin, the forest + cedar downhill at +z) ----------
    const snowT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#e8eef6'; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '160,175,200' : '255,255,255'},.35)`; g.fillRect(r() * w, r() * w, 2 + r() * 6, 1 + r() * 2); } }, [40, 40]);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400, 60, 60), new THREE.MeshStandardMaterial({ map: snowT, roughness: 0.95 }));
    { const p = ground.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.25 * Math.sin(x * 0.3) * Math.cos(y * 0.25) + (Math.abs(x) > 40 ? (Math.abs(x) - 40) * 0.4 : 0)); } ground.geometry.computeVertexNormals(); }
    ground.rotation.x = -Math.PI / 2; scene.add(ground);
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(30 + r() * 30, 30 + r() * 25, 6), std(i % 2 ? '#c8d0dc' : '#aab4c4', { flatShading: true })); m.position.set(-180 + i * 28, 14, -80 - r() * 40); scene.add(m); }
    // forest at the bottom of the slope
    const tree = (x, z, s = 1) => { const g = new THREE.Group(); box(0.3, 2, 0.3, '#2a2018', 0, 1, 0, g);
      for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.4 - k * 0.35, 1.8, 7), std('#1e2c24')); c.position.y = 2 + k * 1.1; g.add(c);
        const sn = new THREE.Mesh(new THREE.ConeGeometry(1.0 - k * 0.3, 0.6, 7), std('#e8eef6')); sn.position.y = 2.6 + k * 1.1; g.add(sn); }
      g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); return g; };
    for (let i = 0; i < 90; i++) { const x = -30 + r() * 60, z = 64 + r() * 40; if (Math.abs(x - 4) < 3 && z < 70) continue; tree(x, z, 0.9 + r() * 0.8); }
    const cedar = tree(4, 62, 1.7);
    const fireAsh = new THREE.Mesh(new THREE.CircleGeometry(0.7, 20), std('#1a1614')); fireAsh.rotation.x = -Math.PI / 2; fireAsh.position.set(5.2, 0.03, 60.6); scene.add(fireAsh);
    for (let i = 0; i < 7; i++) { const st = box(0.08, 0.08, 0.7, '#2a1a10', 5.2, 0.08, 60.6); st.rotation.y = i * 0.9; }
    const ember = new THREE.PointLight('#ff7a30', 0, 4, 1.6); ember.position.set(5.2, 0.4, 60.6); scene.add(ember); const emberG = glow('#ff8a40', 0.9, 0.5, 0); emberG.position.copy(ember.position); scene.add(emberG);
    const glove = box(0.14, 0.05, 0.2, '#6a2a2a', 6.0, 0.05, 59.8); glove.rotation.y = 0.6; const hat2 = box(0.3, 0.14, 0.3, '#3a4a6a', 3.4, 0.07, 59.6);
    // ravine
    // ravine: two snow banks with a dark stream bed between them
    [-1, 1].forEach(sg => { const w = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 30), std('#dfe6ee')); w.position.set(-40 + sg * 3.4, 1.0, 80); w.rotation.z = sg * 0.25; scene.add(w); });
    const ravDark = new THREE.Mesh(new THREE.PlaneGeometry(3, 30), std('#4a5464')); ravDark.rotation.x = -Math.PI / 2; ravDark.position.set(-40, 0.03, 80); scene.add(ravDark);
    for (let i = 0; i < 12; i++) box(0.4 + r() * 0.5, 0.3 + r() * 0.3, 0.4 + r() * 0.5, '#7a808c', -40 + (r() - 0.5) * 2, 0.15, 68 + i * 2.2);
    for (let i = 0; i < 20; i++) tree(-46 + (i % 2) * 12 + r() * 2, 66 + i * 1.6, 0.9);
    // footprints from the tent down to the cedar
    const fpM = new THREE.MeshBasicMaterial({ color: '#7a8aa4', transparent: true, opacity: 0.8 }), fpG = new THREE.PlaneGeometry(0.12, 0.26);
    const prints = []; for (let trail = 0; trail < 3; trail++) for (let z = 1.6; z < 59; z += 0.45) { const p = new THREE.Mesh(fpG, fpM); const side = ((z / 0.45) | 0) % 2 ? 0.13 : -0.13;
      p.position.set(-0.8 + trail * 0.9 + side + Math.sin(z * 0.15 + trail) * 0.6 + z * 0.07, 0.02, z); p.rotation.x = -Math.PI / 2; scene.add(p); prints.push(p); }

    // the tent
    const tent = new THREE.Group(), canvasC = '#8a8a70';
    const side = (sgn) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.4), new THREE.MeshStandardMaterial({ color: canvasC, side: THREE.DoubleSide, roughness: 1 }));
      m.position.set(0, 0.55, sgn * 0.48); m.rotation.x = sgn * 0.78; tent.add(m); return m; };
    side(1); side(-1); const endA = new THREE.Mesh(new THREE.CircleGeometry(0.95, 3), std(canvasC, { side: THREE.DoubleSide })); endA.position.set(2.1, 0.45, 0); endA.rotation.set(0, Math.PI / 2, Math.PI / 2); tent.add(endA);
    const endB = endA.clone(); endB.position.x = -2.1; tent.add(endB);
    box(0.06, 1.3, 0.06, '#5a4a30', 2.3, 0.6, 0, tent); box(0.06, 1.3, 0.06, '#5a4a30', -2.3, 0.6, 0, tent);
    const slits = []; [[-1.1, 0.3], [-0.3, 0.42], [0.7, 0.28]].forEach(([x, rot]) => { const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.95), new THREE.MeshBasicMaterial({ color: '#050608' }));
      sl.position.set(x, 0.62, 0.53); sl.rotation.set(-0.78, 0, rot); tent.add(sl); slits.push(sl); });
    const tentGlow = new THREE.PointLight('#ffb060', 0, 6, 1.5); tentGlow.position.set(0, 0.5, 0); tent.add(tentGlow);
    const tentLit = glow('#ffb060', 4.6, 1.6, 0); tentLit.position.set(0, 0.6, 0.2); tent.add(tentLit);
    const drift = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.4, 1.8), std('#e8eef6')); drift.position.set(0, 0, 0); tent.add(drift);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(6, 0.5, 4), std('#dfe6f0')); scene.add(slab);
    scene.add(tent);
    // nine hikers
    const cols = ['#3a4a6a', '#6a3a2a', '#2a4a3a', '#5a5a6a', '#4a3a5a', '#6a5a3a', '#3a5a6a', '#5a2a3a', '#4a4a3a'];
    const hikers = cols.map((c, i) => { const p = person({ shirt: c, pants: '#2a2a32', skin: '#d8b090', hat: false, hood: i % 3 === 0, h: 0.95 + (i % 3) * 0.03, shoes: '#d8e0ea' }); scene.add(p); return p; });
    const pack = hikers.map((h, i) => { const b = box(0.36, 0.5, 0.22, ['#5a4a2a', '#3a3a2a'][i % 2], 0, 1.2, -0.25, h); return b; });
    // ghost-like orange lights in the sky (reported by other hikers that night) and a yeti silhouette for the theory beat
    const orbs = [0, 1, 2].map(i => { const g = glow('#ff9a40', 3, 3, 0); scene.add(g); return g; });
    const yeti = new THREE.Group(); box(1.0, 1.6, 0.6, '#0c0e12', 0, 1.6, 0, yeti); box(0.6, 0.6, 0.5, '#0c0e12', 0, 2.7, 0, yeti); box(0.25, 1.4, 0.3, '#0c0e12', -0.65, 1.6, 0, yeti); box(0.25, 1.4, 0.3, '#0c0e12', 0.65, 1.6, 0, yeti);
    box(0.35, 0.9, 0.35, '#0c0e12', -0.25, 0.45, 0, yeti); box(0.35, 0.9, 0.35, '#0c0e12', 0.25, 0.45, 0, yeti); yeti.position.set(-9, 0, -14); scene.add(yeti);
    const snow = particles(scene, { n: 2200, size: 0.05, color: '#ffffff', box: 16, height: 8, fall: 1.2, drift: 1.4, opacity: 0.9 });

    // ---------- inside the tent (x 200) ----------
    const IN = new THREE.Vector3(200, 0, 0);
    box(4.4, 0.1, 2.0, '#4a3a2a', IN.x, 0, IN.z); const inW = new THREE.Group(); inW.position.copy(IN); scene.add(inW);
    [1, -1].forEach(sg => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.5), std('#a89a70', { side: THREE.DoubleSide })); m.position.set(0, 0.6, sg * 0.5); m.rotation.x = -sg * 0.78; inW.add(m); });
    const lamp = new THREE.PointLight('#ffb060', 3.2, 6, 1.4); lamp.position.set(IN.x + 1.3, 0.9, IN.z - 0.2); scene.add(lamp); const lampG = glow('#ffcf80', 0.25, 0.25, 0.9); lampG.position.copy(lamp.position); scene.add(lampG);
    const inside = [0, 1, 2, 3].map(i => { const p = person({ shirt: cols[i], pants: '#2a2a32', skin: '#d8b090', h: 0.8 }); p.position.set(IN.x - 1.4 + i * 0.95, -0.25, IN.z + (i % 2 ? 0.35 : -0.35));
      p.userData.legL.rotation.x = p.userData.legR.rotation.x = -Math.PI / 2; p.rotation.y = i % 2 ? Math.PI : 0; inW.parent.add(p); return p; });
    const paperT = canvasTex(512, 700, (g, w, h) => { g.fillStyle = '#e8e0c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a3a'; g.textAlign = 'center';
      g.font = 'bold 50px Georgia'; g.fillText('ВЕЧЕРНИЙ', w / 2, 80); g.fillText('ОТОРТЕН', w / 2, 140); g.font = 'italic 30px Georgia'; g.fillText('"Evening Otorten"  No. 1', w / 2, 190);
      g.fillRect(40, 210, w - 80, 4); g.font = '26px Georgia'; g.textAlign = 'left'; ['1 February 1959', '', 'From now on we know', 'that SNOWMEN exist.', 'They can be found in the', 'Northern Urals, near', 'Mount Otorten.', '', '...'].forEach((l, i) => g.fillText(l, 50, 270 + i * 40));
      g.strokeStyle = '#1a1a3a'; g.lineWidth = 3; g.strokeRect(330, 470, 130, 160); g.beginPath(); g.arc(395, 520, 26, 0, 7); g.moveTo(395, 546); g.lineTo(395, 600); g.moveTo(360, 570); g.lineTo(430, 570); g.moveTo(395, 600); g.lineTo(370, 625); g.moveTo(395, 600); g.lineTo(420, 625); g.stroke(); });
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.57), new THREE.MeshStandardMaterial({ map: paperT })); paper.position.set(IN.x + 0.1, 0.08, IN.z); paper.rotation.x = -Math.PI / 2; scene.add(paper);

    // ---------- the case file (x 300) ----------
    const D = new THREE.Vector3(300, 0, 0); box(3, 0.1, 2, '#4a3420', D.x, 0.75, D.z);
    const deskL = new THREE.PointLight('#ffe0b0', 2.4, 5, 1.4); deskL.position.set(D.x + 0.5, 2.0, D.z + 0.4); scene.add(deskL);
    const report = textPlane(['CRIMINAL CASE', 'DYATLOV GROUP — 9 DEAD', '', 'CAUSE OF DEATH:', 'A COMPELLING', 'NATURAL FORCE', '', 'CASE CLOSED · MAY 1959'], { w: 0.75, h: 1.0, px: 600, font: 'bold 40px Courier New', bg: '#e6dcc0', fg: '#1a1410' });
    report.position.set(D.x, 0.81, D.z); report.rotation.x = -Math.PI / 2; scene.add(report);
    const stampT = canvasTex(400, 160, (g, w, h) => { g.strokeStyle = '#b01818'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#b01818'; g.font = 'bold 72px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SECRET', w / 2, h / 2 + 4); });
    const stamp = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.16), new THREE.MeshBasicMaterial({ map: stampT, transparent: true })); stamp.position.set(D.x + 0.15, 0.82, D.z - 0.3); stamp.rotation.set(-Math.PI / 2, 0, 0.3); scene.add(stamp);
    const photo = textPlane(['', '', ''], { w: 0.5, h: 0.36, bg: '#cfd4d8' }); photo.position.set(D.x - 0.6, 0.81, D.z + 0.25); photo.rotation.set(-Math.PI / 2, 0, -0.2); scene.add(photo);
    const geiger = new THREE.Group(); box(0.3, 0.16, 0.2, '#c8b040', 0, 0, 0, geiger); const needle = box(0.01, 0.1, 0.01, '#000', 0, 0.06, 0.101, geiger); geiger.position.set(D.x + 0.75, 0.88, D.z + 0.35); scene.add(geiger);
    const coat = box(0.6, 0.06, 0.8, '#3a4a6a', D.x - 0.4, 0.82, D.z - 0.35); const rad = glow('#7aff6a', 1.0, 1.0, 0); rad.position.set(D.x - 0.4, 0.95, D.z - 0.35); scene.add(rad);

    // ---------- camera ----------
    const CAM = lookKeys([
      [0, 2.0, 1.3, 7.5, 0, 0.6, 0, 46], [e(0), 1.6, 1.2, 10.5, 0, 0.8, 2, 42],                  // hook: they run out of the tent into the dark
      [s(1), -40, 14, 40, -40, 18, -90, 50], [e(1), -30, 12, 32, -20, 18, -90, 46],                // the Urals
      [s(2), 8.5, 3.2, 9.5, 0, 0.6, 0, 44], [e(2), 7, 2.8, 8, 0, 0.6, 0, 42],                          // camp on the slope
      [s(3), 202.1, 0.9, 0.05, 199.4, 0.35, 0, 62], [e(3), 201.9, 0.85, 0.05, 199.6, 0.3, 0, 56],      // inside
      [s(4), 200.1, 0.85, 0.06, 200.1, 0.06, 0, 56], [e(4), 200.1, 0.74, 0.05, 200.1, 0.06, 0, 50], // the newspaper
      [s(5), 3, 1.0, 7, 0, 0.6, 0, 46], [e(5), 2.2, 0.9, 5, 0, 0.6, 0, 40],                          // something happens
      [s(6), 2.5, 3.2, 6.0, 0, 0.4, 0.3, 42], [e(6), 2.0, 2.7, 5.0, 0, 0.4, 0.3, 40],                // cut from the inside
      [s(7), 0.5, 0.9, 3, 1.5, 0, 12, 52], [e(7), 2.4, 0.9, 22, 3.5, 0, 34, 52],                     // footprints downhill
      [s(8), 9.5, 2.2, 54, 5.0, 0.6, 61, 46], [e(8), 8.6, 1.9, 55.2, 5.0, 0.5, 61, 42],                // the cedar and the fire
      [s(9), -40, 5.5, 60, -40, 0, 76, 48], [e(9), -40, 4.6, 63, -40, 0, 78, 44],                 // ravine
      [s(10), 299.9, 2.1, 1.5, 300, 0.8, -0.05, 46], [e(10), 299.9, 1.9, 1.2, 300, 0.8, -0.05, 42], // radiation
      [s(11), 300.05, 3.0, 0.9, 300, 0.8, 0.1, 44], [e(12), 300, 2.7, 0.6, 300, 0.8, 0.1, 40],       // report
      [s(13), 2, 1.6, 7, -4, 2.5, -10, 56], [s(13) + 3.4, 1.5, 1.6, 6, -2, 6, -12, 54], [e(13), 1.2, 1.6, 5.5, -1, 4, -12, 52], // theories
      [s(14), 8, 4, 8, 0, 0.5, 0, 50], [e(14), 7, 3.2, 6.5, 0, 0.5, 0, 46],                          // avalanche?
      [s(15), 0.4, 1.0, 3.2, 0, 0.62, 0.4, 44], [END, 0.0, 0.8, 1.3, -0.3, 0.62, 0.45, 30],          // into the cut
    ]);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      yaw += 0.006 * Math.sin(t * 1.1); pitch += 0.005 * Math.sin(t * 1.7);
      const roll = kick(t, s(5) + 1.2, 0.03) + kick(t, s(6), 0.015) + kick(t, s(14) + 0.8, 0.03) + 0.006 * Math.sin(t * 0.6);
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();
      snow.position.set(x, y - 2, z); snow.visible = x < 150;

      // day (search, weeks later) vs night
      const day = (t > s(1) && t < s(3)) || (t > s(6) && t < s(10)) || (t > s(14) && t < s(15)) ? 1 : 0;
      const bg = day ? DAY : NIGHT; scene.background.copy(bg); scene.fog.color.copy(bg); scene.fog.density = day ? (t < s(3) && t < s(2) ? 0.004 : 0.012) : 0.03;
      hemi.intensity = day ? 1.1 : 0.55; moon.intensity = day ? 1.2 : 0.55; moon.color.set(day ? '#fff4e8' : '#b8c8ff');

      // the camp
      const camp = t < s(5) + 1.4, after = t > s(5) + 1.4;
      tentGlow.intensity = (t < s(0) + 1.0 || (t > s(2) && t < s(5) + 1.2)) ? 2.5 * (t > s(2) && t < s(3) ? ss(s(2), e(2), t) : 1) : 0;
      tentLit.material.opacity = tentGlow.intensity > 0 ? 0.25 : 0;
      slits.forEach(sl => sl.visible = t < s(1) + 0 && t > 0.9 || after);
      drift.visible = t > s(6) && t < s(13); drift.scale.y = 1.0; drift.position.y = 0.05;
      tent.rotation.z = t > s(6) && t < s(13) ? 0.06 : 0; tent.scale.y = t > s(6) && t < s(13) ? 0.8 : 1;
      prints.forEach(p => p.visible = t > s(7) - 0.2 || (t < s(1) && false));
      ember.intensity = t > s(8) && t < s(9) ? 0.6 + 0.3 * Math.sin(t * 11) : 0; emberG.material.opacity = ember.intensity * 0.5;
      glove.visible = hat2.visible = t > s(8);

      // hikers: hook = running from the tent; camp = standing around the tent
      hikers.forEach((h, i) => { h.visible = false; h.rotation.set(0, 0, 0); h.position.y = 0;
        if (t < e(0) + 0.3) { const st = 0.9 + i * 0.22; if (t > st) { const k = t - st; h.visible = true; h.position.set(-1.2 + (i % 3) * 1.1 + Math.sin(i) * 0.4, 0, 0.9 + k * 1.9); h.rotation.y = 0.05 * Math.sin(i); walkPose(h, k * 14, 1.2); pack[i].visible = false; } }
        else if (t > s(2) && t < e(2) + 0.4) { h.visible = true; pack[i].visible = true; const a = i / 9 * Math.PI * 2; h.position.set(Math.cos(a) * 3.2, 0, Math.sin(a) * 2.2 + (i % 2) * 0.3);
          h.rotation.y = Math.atan2(-h.position.x, -h.position.z); walkPose(h, t * 2 + i, i % 3 === 0 ? 0.6 : 0); if (i % 3 === 1) h.userData.armR.rotation.x = -1.2 + 0.2 * Math.sin(t * 3 + i); } });

      // the orange lights and the yeti only during the theories beat
      const th = t > s(13) && t < s(14); const k13 = (t - s(13)) / (e(13) - s(13));
      yeti.visible = th && k13 < 0.33; yeti.position.x = -9 + k13 * 6;
      orbs.forEach((o, i) => { o.material.opacity = th && k13 > 0.33 && k13 < 0.7 ? 0.9 * (0.6 + 0.4 * Math.sin(t * 5 + i)) : 0; o.position.set(-6 + i * 4, 9 + i * 1.5 + Math.sin(t + i), -26 - i * 3); });
      slab.visible = (th && k13 >= 0.7) || (t > s(14) && t < s(15)); const ks = t > s(14) ? ss(s(14), s(14) + 1.0, t) : ss(0.7, 1, k13) * 0.3;
      slab.position.set(0, 0.25 + lerp(2.2, 0, ks), lerp(-9, -1.4, ks)); slab.rotation.x = lerp(-0.25, 0, ks);

      // desk props
      rad.material.opacity = t > s(10) && t < s(11) ? 0.35 + 0.2 * Math.sin(t * 9) : 0; needle.rotation.z = t > s(10) && t < s(11) ? -0.6 + 0.4 * Math.sin(t * 13) : 0.7;
      stamp.visible = t > s(12) + 1.2; coat.visible = photo.visible = geiger.visible = t < s(11);

      // HUD
      const H = [['SURVIVORS', '0', 'red'], ['URAL MOUNTAINS', '1959'], ['HIKERS', '9'], ['TENT', '1 FEB'], ['TENT', '1 FEB'], ['NIGHT', '1–2 FEB', 'red'], ['TENT', 'CUT OPEN', 'red'],
        ['TEMPERATURE', '−30°C', 'red'], ['DISTANCE FROM TENT', '1.5 KM'], ['FOUND IN MAY', '4', 'red'], ['CLOTHES', 'RADIATION', 'red'], ['CASE', 'CLOSED'], ['CAUSE', '???', 'red'],
        ['THEORY', k13 < 0.33 ? 'YETI' : k13 < 0.7 ? 'WEAPON TEST' : 'AVALANCHE', 'red'], ['2019 · RUSSIA', 'AVALANCHE?'], ['SOLVED', 'NO', 'red']];
      let li = 0; for (let i = 0; i < H.length; i++) if (t >= s(i) - 0.05) li = i; const h = H[li]; ui.label(h[0]); ui.counter(h[1], h[2] || '');
      ui.pop(1 + 0.35 * [s(1), s(5) + 1.2, s(6), s(7), s(9), s(10), s(12), s(13) + 3.4, s(14)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[e(0) - 0.4, s(5) + 1.2, s(6), s(9), s(12) + 1.2].map(c => t >= c ? 0.3 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('black', t > s(5) + 1.25 && t < s(5) + 1.5 ? 1 : 0);
      ui.set('flash', Math.max(...[s(6), s(14) + 0.8].map(c => t >= c && t < c + 0.25 ? 0.5 * (1 - (t - c) / 0.25) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    // wind all the way
    S.noise(0, END, { type: 'bandpass', freq: 500, q: 0.6, gain: 0.2, attack: 1, release: 1 });
    for (let t = 0.5; t < END; t += 3 + S.r() * 3) S.noise(t, t + 2.5, { type: 'bandpass', freq: 800, sweepTo: 1400, q: 2, gain: 0.08, attack: 1, release: 1 });
    // hook: canvas ripping, running in snow
    S.noise(0.5, 0.95, { type: 'highpass', freq: 1800, gain: 0.35, attack: 0.01, release: 0.1 }); S.noise(0.9, 1.3, { type: 'highpass', freq: 1600, gain: 0.3, attack: 0.01, release: 0.1 });
    for (let t = 1.2; t < e(0); t += 0.17) S.step(t, 'soft', 0.18); S.hit(e(0) - 0.4, 0.5);
    S.pad([55, 82.4, 87.3], s(1), END, 0.035, { type: 'sawtooth', lp: 320 });
    // tent: laughing quietly, paper, then the night
    S.noise(s(4), s(4) + 0.3, { type: 'highpass', freq: 3000, gain: 0.08 });
    S.cut(s(5) + 1.2, s(5) + 2.4); S.hit(s(5) + 1.2, 0.7); S.noise(s(5) + 1.2, s(5) + 2.2, { brown: true, freq: 120, gain: 0.5, attack: 0.02, release: 0.8 });
    S.noise(s(6), s(6) + 0.5, { type: 'highpass', freq: 1700, gain: 0.25 }); S.hit(s(6), 0.4);
    for (let t = s(7); t < e(7); t += 0.5) S.step(t, 'soft', 0.12);
    S.heart(s(8), s(10), 58, 0.22); S.hit(s(9), 0.45);
    for (let t = s(10); t < s(11); t += 0.04 + S.r() * 0.12) S.noise(t, t + 0.01, { type: 'highpass', freq: 3000, gain: 0.22, attack: 0.001, release: 0.01 }); // geiger clicks
    S.hit(s(12) + 1.2, 0.55);
    S.noise(s(13) + 0.4, s(13) + 2, { brown: true, freq: 90, gain: 0.25, attack: 0.3, release: 0.6 }); S.riser(s(13) + 1.8, s(14), 0.12);
    S.noise(s(14) + 0.6, s(14) + 2.6, { brown: true, freq: 180, gain: 0.5, attack: 0.1, release: 1 }); S.hit(s(14) + 0.8, 0.5);
    S.whisper(s(15) + 0.5, 2, 0.1); S.riser(s(15), END, 0.15); S.hit(END, 0.75);
  },
});
