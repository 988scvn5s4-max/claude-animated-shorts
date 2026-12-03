// Legend + true event: the Mothman sightings (Point Pleasant, 1966) and the Silver Bridge collapse (1967). Claims framed as claims, no victims shown.
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, textPlane, std, box as _box } from '../shorts-lib/engine.js';

boot({
  title: 'The <span class="red">Mothman</span>',
  speakers: { am_michael: { name: 'WITNESS, 1966', color: '#ffb060' } },
  endHTML: `<div class="tag">LEGEND + TRUE EVENT</div>
    <div class="q">Was Mothman a <span class="red">warning</span>?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>A WARNING</div><div><b>&#128172;</b>SOMETHING WORSE</div></div>
    <div class="fact">The Silver Bridge collapse was caused by one cracked eyebar link. The Mothman sightings were never explained.</div>
    <div class="follow">Follow for more legends</div>`,
  exposure: 1.15,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    const NIGHT = new THREE.Color('#05070d'), DUSK = new THREE.Color('#5a5e68'), DAY = new THREE.Color('#a8b8c8');
    scene.background = NIGHT.clone(); scene.fog = new THREE.Fog(NIGHT.clone(), 45, 180);
    const hemi = new THREE.HemisphereLight('#6a7aa0', '#151510', 0.3); scene.add(hemi);
    const moon = new THREE.DirectionalLight('#8aa0d0', 0.5); moon.position.set(-30, 40, 20); scene.add(moon);
    const fill = new THREE.PointLight('#c0c8e0', 0.5, 5, 1.5); camera.add(fill); scene.add(camera);
    const r = rng(1966);
    const aim = (cx, cy, cz, tx, ty, tz) => [cx, cy, cz, Math.atan2(-(tx - cx), -(tz - cz)), Math.atan2(ty - cy, Math.hypot(tx - cx, tz - cz))];

    // ---------- the creature ----------
    const wingShape = new THREE.Shape(); wingShape.moveTo(0, 0); wingShape.lineTo(1.0, 0.7); wingShape.lineTo(1.9, 0.5); wingShape.lineTo(2.1, -0.2); wingShape.lineTo(1.6, -0.6);
    wingShape.lineTo(1.7, -1.1); wingShape.lineTo(1.0, -0.9); wingShape.lineTo(0.5, -1.4); wingShape.lineTo(0, -0.9); wingShape.closePath();
    const wingGeo = new THREE.ShapeGeometry(wingShape);
    function moth(metal = false) {
      const g = new THREE.Group();
      const mat = metal ? new THREE.MeshStandardMaterial({ color: '#c8ccd4', metalness: 0.7, roughness: 0.25 }) : std('#14110f');
      const wmat = metal ? new THREE.MeshStandardMaterial({ color: '#b8bcc4', metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide }) : std('#100d0c', { side: THREE.DoubleSide });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.5, 10), mat); body.position.y = 1.45; g.add(body);
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), mat); sh.scale.set(1.1, 0.7, 0.8); sh.position.y = 2.15; g.add(sh);
      [-0.16, 0.16].forEach(x => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.8, 6), mat); l.position.set(x, 0.4, 0); g.add(l); });
      const wl = new THREE.Group(), wr = new THREE.Group(); [wl, wr].forEach((w, i) => { const m = new THREE.Mesh(wingGeo, wmat); w.add(m); m.scale.x = i ? 1 : -1; w.position.set(i ? 0.25 : -0.25, 2.1, -0.15); g.add(w); });
      const eyes = []; [-0.15, 0.15].forEach(x => { const em = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff2a10' })); em.position.set(x, 2.22, 0.3); g.add(em);
        const gl = glow('#ff2010', 0.55, 0.55, 0.95); gl.position.set(x, 2.22, 0.38); g.add(gl); eyes.push(gl); });
      g.userData = { wl, wr, eyes }; return g;
    }
    const flap = (m, t, sp, amp, base = 0.2) => { const a = base + amp * Math.sin(t * sp); m.userData.wl.rotation.y = a; m.userData.wr.rotation.y = -a; };

    // ---------- the town, the river and the Silver Bridge (origin) ----------
    const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 40), new THREE.MeshStandardMaterial({ color: '#18242c', roughness: 0.25, metalness: 0.3 })); water.rotation.x = -Math.PI / 2; scene.add(water);
    [-1, 1].forEach(sg => { const bank = box(400, 1.2, 80, '#1e2418', 0, 0.6, sg * 60); });
    const winMat = new THREE.MeshBasicMaterial({ color: '#ffcc70' });
    for (let i = 0; i < 46; i++) { const x = -70 + r() * 140, z = -(26 + r() * 40); if (Math.abs(x) < 8) continue; const w = 5 + r() * 4, h = 4 + r() * 4;
      box(w, h, 6, ['#3a3430', '#4a3a30', '#2e3238'][i % 3], x, 1.2 + h / 2, z); box(w + 0.6, 0.4, 6.6, '#1e1a18', x, 1.4 + h, z);
      if (r() < 0.7) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), winMat); wn.position.set(x - w / 4 + r(), 1.2 + h * 0.6, z + 3.02); scene.add(wn); const wg = glow('#ffb860', 3, 3, 0.35); wg.position.copy(wn.position); wg.position.z += 0.3; scene.add(wg); } }
    // bridge pieces that fall
    const pieces = []; const bridge = new THREE.Group(); scene.add(bridge);
    const addP = (m, delay) => { bridge.add(m); pieces.push({ m, y0: m.position.y, rx0: m.rotation.x, delay, spin: (r() - 0.5) * 0.8 }); };
    const steel = std('#5a6068', { roughness: 0.6, metalness: 0.4 });
    for (let z = -30; z < 30; z += 5) { const d = new THREE.Mesh(new THREE.BoxGeometry(9, 0.7, 5), std('#4a4c50')); d.position.set(0, 7, z + 2.5); addP(d, Math.abs(z + 20) * 0.06); }
    const chainY = z => Math.abs(z) > 12 ? lerp(22, 7.6, (Math.abs(z) - 12) / 18) : 9 + 13 * (z / 12) ** 2;
    [-4.3, 4.3].forEach(x => { for (let z = -30; z < 30; z += 2) { const y1 = chainY(z), y2 = chainY(z + 2); const l = Math.hypot(2, y2 - y1);
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, l), steel); c.position.set(x, (y1 + y2) / 2, z + 1); c.rotation.x = -Math.atan2(y2 - y1, 2); addP(c, Math.abs(z + 20) * 0.045); }
      for (let z = -10; z <= 10; z += 2.5) { const y = chainY(z); const hg = new THREE.Mesh(new THREE.BoxGeometry(0.08, y - 7, 0.08), steel); hg.position.set(x, 7 + (y - 7) / 2, z); addP(hg, Math.abs(z + 20) * 0.05); } });
    const towers = [-12, 12].map(z => { const tw = new THREE.Group(); [-4.5, 4.5].forEach(x => box(0.9, 22, 0.9, steel, x, 11, 0, tw)); box(10, 0.8, 0.8, steel, 0, 21.5, 0, tw); box(10, 0.6, 0.6, steel, 0, 14, 0, tw);
      tw.position.set(0, 0, z); bridge.add(tw); return tw; });
    const splashes = Array.from({ length: 14 }, (_, i) => { const g = glow('#dfe8f0', 4, 3, 0); g.position.set((r() - 0.5) * 8, 1.2, -28 + i * 4.3); scene.add(g); return g; });
    const memorial = Array.from({ length: 46 }, (_, i) => { const g = glow('#ffb850', 0.5, 0.7, 0); g.position.set(-18 + (i % 23) * 1.6, 1.6, -21.5 - Math.floor(i / 23) * 1.4); scene.add(g); return g; });
    const mothTower = moth(); mothTower.position.set(0, 22, -12); mothTower.scale.setScalar(1.3); scene.add(mothTower);
    const mothRoof = moth(); mothRoof.position.set(20, 9.4, -30); mothRoof.rotation.y = -0.5; scene.add(mothRoof); const roofL = new THREE.PointLight('#a0a8d0', 10, 14, 1.4); roofL.position.set(23, 13, -26); scene.add(roofL);
    const sight = Array.from({ length: 16 }, (_, i) => { const g = new THREE.Group(); [-0.25, 0.25].forEach(x => { const gl = glow('#ff2010', 2.2, 2.2, 0.95); gl.position.x = x; g.add(gl); });
      g.position.set(-60 + r() * 120, 2.5 + r() * 5, -(24 + r() * 40)); scene.add(g); return g; });

    // ---------- the TNT area road (x 300) and the chase road (x 400) ----------
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(300, 700), std('#141a10')); grass.rotation.x = -Math.PI / 2; grass.position.set(350, 0.01, -150); scene.add(grass);
    [300, 400].forEach(x => { const rd = new THREE.Mesh(new THREE.PlaneGeometry(7, 700), std('#1c1c1e')); rd.rotation.x = -Math.PI / 2; rd.position.set(x, 0.02, -150); scene.add(rd);
      for (let z = 180; z > -480; z -= 6) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 2.5), std('#c8b860')); ln.rotation.x = -Math.PI / 2; ln.position.set(x, 0.03, z); scene.add(ln); } });
    const igloo = new THREE.SphereGeometry(4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    for (let i = 0; i < 10; i++) { const ig = new THREE.Mesh(igloo, std('#2a3020')); ig.scale.set(1, 0.7, 1.4); ig.position.set(300 + (i % 2 ? 16 : -16), 0, 50 - i * 12); scene.add(ig); }
    box(14, 8, 10, '#2a2a28', 286, 4, -40); box(2, 14, 2, '#2a2a28', 282, 7, -36);
    const treeG = new THREE.ConeGeometry(1.6, 7, 7), trunkG = new THREE.CylinderGeometry(0.2, 0.25, 2, 5);
    for (let i = 0; i < 160; i++) { const x = 400 + (i % 2 ? 1 : -1) * (6 + r() * 14), z = 150 - i * 3.8 - r() * 2; const tr = new THREE.Mesh(treeG, std('#0e1a10')); tr.position.set(x, 5, z); scene.add(tr);
      const tk = new THREE.Mesh(trunkG, std('#1a120c')); tk.position.set(x, 1, z); scene.add(tk); }
    function car(color) { const g = new THREE.Group(); box(1.9, 0.6, 4.3, color, 0, 0.65, 0, g); box(1.7, 0.55, 2.2, color, 0, 1.22, 0.3, g); box(1.72, 0.42, 2.0, '#0a0d10', 0, 1.22, 0.3, g);
      [[-0.95, -1.3], [0.95, -1.3], [-0.95, 1.4], [0.95, 1.4]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 12), std('#111')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.36, z); g.add(w); });
      [-0.65, 0.65].forEach(x => { const h = glow('#fff4d0', 0.8, 0.8, 0.9); h.position.set(x, 0.7, -2.2); g.add(h); const tl = glow('#ff2010', 0.5, 0.5, 0.8); tl.position.set(x, 0.75, 2.2); g.add(tl); });
      const sp = new THREE.SpotLight('#fff0d0', 60, 70, 0.42, 0.5, 1.3); sp.position.set(0, 0.9, -2.3); sp.target.position.set(0, 0, -25); g.add(sp, sp.target); scene.add(g); return g; }
    const carA = car('#6a2a24'), carB = car('#6a2a24');
    const mothA = moth(); mothA.position.set(300.4, 0, -16); mothA.scale.setScalar(1.2); scene.add(mothA); const mothAL = new THREE.PointLight('#c0c8e0', 8, 10, 1.4); mothAL.position.set(302, 4, -12); scene.add(mothAL);
    const mothB = moth(); mothB.rotation.y = Math.PI; scene.add(mothB);
    const mothBL = new THREE.PointLight('#a0a8c8', 14, 12, 1.4); scene.add(mothBL);

    // ---------- newspaper desk (x 500), the link (x 600), the statue (x 700), the dark (x 800) ----------
    const N = 500; box(4, 0.1, 3, '#3a2c20', N, 0.8, 0); const deskL = new THREE.SpotLight('#ffe8c0', 14, 6, 0.7, 0.5, 1.2); deskL.position.set(N, 2.8, 0.6); deskL.target.position.set(N, 0.8, 0); scene.add(deskL, deskL.target);
    const paperT = canvasTex(600, 800, (g, w, h) => { g.fillStyle = '#e8e0cc'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1612'; g.textAlign = 'center'; g.font = 'bold 44px Georgia'; g.fillText('THE VALLEY NEWS', w / 2, 60);
      g.fillRect(30, 80, w - 60, 4); g.font = '20px Georgia'; g.fillText('NOVEMBER 1966', w / 2, 110); g.font = 'bold 74px Georgia'; g.fillText('COUPLES SEE', w / 2, 200); g.fillStyle = '#9a1010'; g.font = 'bold 120px Georgia'; g.fillText('"MOTHMAN"', w / 2, 330);
      g.fillStyle = '#1a1612'; g.font = 'bold 40px Georgia'; g.fillText('Winged creature with red eyes', w / 2, 400); g.fillStyle = '#5a5248'; for (let y = 450; y < 770; y += 22) { g.fillRect(30, y, 260, 8); g.fillRect(310, y, 260, 8); } });
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), new THREE.MeshStandardMaterial({ map: paperT, roughness: 0.9 })); paper.rotation.set(-Math.PI / 2, 0, 0.08); paper.position.set(N, 0.86, 0); scene.add(paper);
    const K = 600; box(5, 0.1, 4, '#1a1a1c', K, 0, 0); const linkG = new THREE.Group(); const dark = std('#3a3a3c', { metalness: 0.6, roughness: 0.5 });
    box(3, 0.08, 0.35, dark, 0, 0, 0, linkG); [-1.5, 1.5].forEach(x => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.08, 20), dark); c.position.x = x; linkG.add(c); const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 14), std('#050505')); hole.position.x = x; linkG.add(hole); });
    const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.3), new THREE.MeshBasicMaterial({ color: '#ff6a20' })); crack.rotation.set(-Math.PI / 2, 0, 0.5); crack.position.set(-1.25, 0.05, 0.12); linkG.add(crack);
    const crackG = glow('#ff6a20', 0.5, 0.5, 0.8); crackG.position.set(-1.25, 0.08, 0.12); linkG.add(crackG);
    linkG.position.set(K, 0.9, 0); scene.add(linkG); box(3.6, 0.8, 1.2, '#222224', K, 0.4, 0);
    const linkL = new THREE.SpotLight('#dfe6f0', 12, 6, 0.6, 0.5, 1.2); linkL.position.set(K - 0.5, 3, 1); linkL.target.position.set(K - 0.8, 0.9, 0); scene.add(linkL, linkL.target);
    const P = 700; const plaza = box(30, 0.2, 30, '#8a8478', P, 0.1, 0); box(2.2, 1.6, 2.2, '#5a5650', P, 1, 0);
    [P - 10, P + 10].forEach(x => box(6, 8, 6, '#7a6a5a', x, 4, -10));
    const statue = moth(true); statue.scale.setScalar(1.6); statue.position.set(P, 1.8, 0); scene.add(statue); flap(statue, 0, 0, 0, 0.35);
    const sunL = new THREE.DirectionalLight('#fff2e0', 0); sunL.position.set(P + 10, 20, 15); sunL.target.position.set(P, 2, 0); scene.add(sunL, sunL.target);
    const V = 800; const mothV = moth(); mothV.position.set(V, 0, -12); scene.add(mothV);

    const CAM = lookKeys([
      [0, V + 0.6, 2.2, 6, V, 2.2, -12, 34], [s(0) + 3.2, V + 0.3, 2.2, 3, V, 2.2, -12, 30],                                   // eyes in the dark
      [s(0) + 3.3, 22, 9, 28, 0, 14, -8, 50], [e(0), 18, 10, 22, 0, 16, -10, 46],                                              // ...the bridge
      [s(1), 60, 30, 40, 0, 8, -20, 50], [e(1), 45, 24, 30, 0, 8, -20, 48],                                                    // Point Pleasant
      [s(6), N, 2.6, 0.45, N, 0.86, -0.05, 56], [e(6), N, 2.4, 0.35, N, 0.86, -0.05, 52],                                      // newspaper
      [s(7), 40, 40, 30, 0, 2, -40, 54], [e(7), 30, 34, 20, 0, 2, -40, 50],                                                    // sightings
      [s(8), 55, 14, 30, 0, 8, -2, 50], [e(8), 48, 12, 26, 0, 5, -2, 50],                                                      // the collapse
      [s(9), 12, 4, -36, 0, 1.6, -20, 50], [e(9), 9, 3.4, -32, 0, 1.6, -20, 46],                                                        // 46 lights
      [s(10), K + 0.4, 2.3, 1.6, K - 0.9, 0.9, 0, 40], [s(10) + 4.4, K - 0.6, 1.6, 0.8, K - 1.2, 0.9, 0.05, 32],                  // cracked link
      [s(10) + 4.5, 26, 2.5, -12, 20, 11, -30, 48], [e(10), 24, 3, -16, 20, 11, -30, 42],                                       // roof
      [s(11), P + 6, 2.5, 9, P, 4, 0, 46], [e(11), P + 3, 2.6, 6.5, P, 4.5, 0, 44],                                            // statue
      [s(12), V + 0.6, 2.2, 6, V, 2.2, -12, 40], [END, V + 0.2, 2.2, 1.5, V, 2.2, -12, 30],                                     // the dark
    ]);
    const zA = t => lerp(70, -3, ss(s(2), s(3) + 0.8, t));
    const zB = t => -Math.max(0, t - s(5)) * 32;

    return (t) => {
      // --- creature + car states
      carA.position.set(300 - 1.6, 0, zA(t)); carA.visible = t > s(2) - 0.5 && t < s(5);
      mothA.visible = t > s(3) + 0.6 && t < s(5); flap(mothA, t, 1.2, 0.25, lerp(1.3, 0.25, ss(s(3) + 0.8, s(4), t)));
      const bz = zB(t); carB.position.set(400 - 1.6, 0, bz); carB.visible = t > s(5) - 0.5 && t < s(6);
      mothB.visible = carB.visible; mothB.position.set(400 - 0.5 + 0.6 * Math.sin(t * 1.3), 5 + 0.6 * Math.sin(t * 2.1), bz + 7 - 1.5 * ss(s(5), e(5), t)); mothB.position.y -= 1.2; mothB.rotation.x = -0.5; flap(mothB, t, 7, 0.55);
      mothBL.position.set(mothB.position.x + 2, mothB.position.y + 1, mothB.position.z - 4);
      mothTower.visible = t < e(0) + 0.1; flap(mothTower, t, 1, 0.1, 0.6); mothRoof.visible = t > s(10) + 4 && t < s(11); flap(mothRoof, t, 0.8, 0.08, 0.9);
      mothV.visible = t < s(1) || t > s(12); flap(mothV, t, 1.0, 0.12, 0.9); mothV.position.z = t > s(12) ? lerp(-12, -7, ss(s(12), END, t)) : -12;
      [mothV, mothTower].forEach(m => m.userData.eyes.forEach(g => g.material.opacity = 0.75 + 0.25 * Math.sin(t * 5)));
      // sightings pop up
      sight.forEach((g, i) => { const tt = s(7) + 0.3 + i * (e(7) - s(7) - 0.5) / sight.length; g.visible = t > tt && t < s(8); g.children.forEach(c => c.material.opacity = 0.9 * Math.min(1, (t - tt) * 4)); });
      // --- collapse
      const tb = s(8) + 2.2; pieces.forEach(p => { const k = Math.max(0, t - tb - p.delay); const y = Math.max(p.y0 - 4.9 * k * k, -4); p.m.position.y = y; p.m.rotation.x = p.rx0 + p.spin * Math.min(1, k); });
      towers.forEach((tw, i) => tw.rotation.x = (i ? -1 : 1) * 1.3 * ss(tb + 0.4, tb + 3.2, t));
      splashes.forEach((g, i) => { const t0 = tb + 0.8 + i * 0.08 + Math.abs(i - 2) * 0.05; g.material.opacity = t > t0 ? 0.8 * Math.exp(-(t - t0) * 0.9) : 0; g.scale.set(4 + (t - t0) * 2, 3 + (t - t0), 1); });
      bridge.visible = t < s(10) + 4 || t > s(12); if (t > s(12)) bridge.visible = false;
      memorial.forEach((g, i) => g.material.opacity = t > s(9) + i * 0.05 && t < s(10) ? 0.85 + 0.15 * Math.sin(t * 9 + i) : 0);
      // --- light / sky
      const dusk = t > s(8) && t < s(10), day = t > s(11) && t < s(12); const bg = day ? DAY : dusk ? DUSK : NIGHT;
      scene.background.copy(bg); scene.fog.color.copy(bg); scene.fog.far = day ? 200 : dusk ? 150 : (t > s(12) || t < s(0) + 3.3 ? 30 : 160); scene.fog.near = scene.fog.far < 50 ? 5 : 45;
      hemi.intensity = day ? 1.0 : dusk ? 0.8 : 0.6; moon.intensity = dusk ? 0.8 : day ? 0 : 1.1; sunL.intensity = day ? 2.2 : 0; winMat.color.set(dusk ? '#d0b080' : '#ffcc70');
      // --- camera
      let cam;
      if (t >= s(2) && t < s(3)) { const z = zA(t); cam = [...aim(300 + 5, 2.2, z + 9, 300 - 1.6, 0.8, z - 2), 46]; }
      else if (t >= s(3) && t < s(4)) { const z = zA(t); cam = [...aim(300 - 1.95, 1.32, z + 0.4, 300.3, 2.0, -16), 40]; }
      else if (t >= s(4) && t < s(5)) { const k = ss(s(4), e(4), t); cam = [...aim(300.4, 2.6, lerp(-8, -10, k), 300.4, 2.6, -16), 36]; }
      else if (t >= s(5) && t < s(6)) { const z = zB(t); cam = [...aim(400 - 0.4, 2.4, z - 11, 400 - 1, 3, z + 4), 52]; }
      else { const [x, y, z, yaw, pitch, fov] = track(CAM, t); cam = [x, y, z, yaw, pitch, fov]; }
      const [x, y, z, yaw, pitch, fov] = cam; const shake = t > s(5) && t < s(6) ? 0.01 : 0;
      const roll = kick(t, s(3) + 0.6, 0.025) + kick(t, s(4), 0.02) + kick(t, tb, 0.03) + 0.004 * Math.sin(t * 0.6);
      camera.position.set(x, y, z); camera.rotation.set(pitch + 0.004 * Math.sin(t * 1.3) + shake * Math.sin(t * 37), yaw + 0.004 * Math.sin(t * 0.9) + shake * Math.sin(t * 29), roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();
      // --- HUD
      const mph = Math.round(lerp(30, 100, ss(s(5), s(5) + 3, t)));
      const Hd = [['SIGHTING', 'RED EYES', 'red'], ['POINT PLEASANT', '1966'], ['TIME', 'MIDNIGHT'], ['WINGSPAN', '10 FT', 'red'], ['EYES', 'GLOWING RED', 'red'], ['SPEED', mph + ' MPH', 'red'], ['NAME', 'MOTHMAN', 'red'],
        ['SIGHTINGS', String(Math.round(lerp(1, 30, ss(s(7), e(7), t)))) + '+', 'red'], ['SILVER BRIDGE', '1967'], ['LIVES LOST', '46', 'red'], ['CAUSE', t < s(10) + 4.5 ? 'CRACKED LINK' : 'OR...?', 'red'], ['STATUE', 'SINCE 2003'], ['MOTHMAN', 'A WARNING?', 'red']];
      let li = 0; for (let i = 0; i < Hd.length; i++) if (t >= s(i) - 0.05) li = i; ui.label(Hd[li][0]); ui.counter(Hd[li][1], Hd[li][2] || '');
      ui.pop(1 + 0.3 * [s(1), s(3) + 0.6, s(4), s(6), tb, s(9), s(10) + 4.5].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[s(3) + 0.6, s(4), tb, s(10) + 4.5, s(12)].map(c => t >= c ? 0.28 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('flash', Math.max(...[s(0) + 3.3, s(1), s(5), s(6), s(11)].map(c => t >= c && t < c + 0.2 ? 0.35 * (1 - (t - c) / 0.2) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, END, { brown: true, freq: 220, gain: 0.2, attack: 1, release: 1 }); S.pad([49, 58.3, 73.4], 0, END, 0.035, { type: 'sawtooth', lp: 280 });
    S.hit(s(0) + 3.3, 0.5); for (let t = 0.6; t < s(2); t += 2.2 + S.r() * 2) S.tone(t, 0.6, 520, 380, { gain: 0.008 });                     // crickets-ish
    S.noise(s(2), s(3) + 0.8, { brown: true, freq: 140, gain: 0.18, attack: 0.5, release: 0.6 });                                            // engine
    S.hit(s(3) + 0.6, 0.6); S.heart(s(3) + 0.6, s(6), 70, 0.25); for (let t = s(3) + 1; t < e(4); t += 0.7) S.noise(t, t + 0.25, { type: 'lowpass', freq: 300, gain: 0.08 }); // wing beats
    S.noise(s(5), s(6), { brown: true, freq: 260, gain: 0.28, attack: 0.3, release: 0.4 }); for (let t = s(5); t < s(6); t += 0.45) S.noise(t, t + 0.2, { type: 'lowpass', freq: 250, gain: 0.1 });
    S.hit(s(6), 0.5); S.riser(s(8), s(8) + 2.2, 0.12); S.noise(s(8) + 2.2, s(8) + 5.5, { brown: true, freq: 160, gain: 0.5, attack: 0.05, release: 2 }); S.hit(s(8) + 2.2, 0.9);
    S.noise(s(8) + 3, s(8) + 6, { type: 'bandpass', freq: 900, q: 0.6, gain: 0.15, attack: 0.1, release: 2 });                               // splash
    S.pad([61.7, 73.4, 92.5], s(9), s(10), 0.05, { lp: 500 }); S.hit(s(10) + 4.5, 0.6); S.whisper(s(10) + 5, 2.5, 0.08);
    S.riser(s(12) - 1, s(12) + 2, 0.1); S.hit(END, 0.75);
  },
});
