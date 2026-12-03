// Japanese internet legend: Hachishaku-sama ("eight-feet-tall"). Her face is never shown.
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, std, box as _box, person, walkPose } from '../shorts-lib/engine.js';
import { addFace, setFace } from '../shorts-lib/faces.js';

boot({
  title: '<span class="red">Hachishaku-sama</span>',
  speakers: { af_sarah: { name: 'GRANDMOTHER', color: '#bcd8ff' }, am_michael: { name: '"GRANDPA"?', color: '#ff6a5a' } },
  endHTML: `<div class="tag">JAPANESE LEGEND</div>
    <div class="q">Would <span class="red">you</span> have opened the door?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>NEVER</div><div><b>&#128172;</b>I WOULD HAVE</div></div>
    <div class="fact">Hachishaku-sama means "eight-shaku-tall" (about 8 feet). The story first spread on a Japanese forum in 2008.</div>
    <div class="follow">Follow for more legends</div>`,
  exposure: 1.1,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    const DAY = new THREE.Color('#8ab4d8'), NIGHT = new THREE.Color('#070a12'), DUSK = new THREE.Color('#6a5a5a');
    scene.background = DAY.clone(); scene.fog = new THREE.Fog(DAY.clone(), 30, 160);
    const hemi = new THREE.HemisphereLight('#f0f4ff', '#5a6a40', 1.0); scene.add(hemi);
    const sun = new THREE.DirectionalLight('#fff4e0', 1.6); sun.position.set(20, 30, 25); scene.add(sun);
    const fill = new THREE.PointLight('#fff0e0', 0.4, 4, 1.5); camera.add(fill); scene.add(camera);
    const r = rng(2008);

    // ---------- the countryside (origin): house at z<0, garden, hedge at z=10, path behind it ----------
    const grassT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5a7a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${30 + Math.random() * 40},${70 + Math.random() * 50},20,.5)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 5); } }, [40, 40]);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: grassT })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), std('#6a8a7a', { roughness: 0.3, metalness: 0.2 })); f.rotation.x = -Math.PI / 2; f.position.set(-60 + (i % 4) * 22 + (i % 4 > 1 ? 50 : 0), 0.03, 28 + Math.floor(i / 4) * 15); scene.add(f); }
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(30 + r() * 20, 30 + r() * 20, 7), std('#3a5040')); m.position.set(-150 + i * 40, 12, 130 + r() * 30); scene.add(m); }
    // house
    const wood = '#3a2a1e'; box(14, 0.6, 9, '#5a4a38', 0, 0.3, -5); box(13, 2.8, 8, '#e8e0cc', 0, 2.0, -5.2);
    [-6.5, -3, 0, 3, 6.5].forEach(x => box(0.22, 2.9, 0.22, wood, x, 2.0, -1.2));
    for (let x = -5.8; x < 6; x += 1.15) { const sh = box(1.05, 2.2, 0.05, '#f4eedc', x, 1.8, -1.15); }
    [-1, 1].forEach(sg => { const rf = box(15.5, 0.35, 6.2, '#3a3e44', 0, 4.4, -5 + sg * 2.4); rf.rotation.x = sg * 0.42; });
    box(14, 0.15, 1.4, '#6a5440', 0, 0.62, -0.4);                                                         // engawa porch
    // hedge with a gap near x=-4
    const hedgeT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2e4a22'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${40 + Math.random() * 40},${80 + Math.random() * 60},${30 + Math.random() * 20},.7)`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 0, 7); g.fill(); } }, [6, 1]);
    const hm = new THREE.MeshStandardMaterial({ map: hedgeT, roughness: 1 });
    [[-22, -5], [-3, 30]].forEach(([a, b]) => { const hd = new THREE.Mesh(new THREE.BoxGeometry(b - a, 2.4, 1.2), hm); hd.position.set((a + b) / 2, 1.2, 10); scene.add(hd); });
    const path = new THREE.Mesh(new THREE.PlaneGeometry(80, 2.4), std('#a08a6a')); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.02, 12.8); scene.add(path);
    for (let i = 0; i < 12; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.25 + r() * 0.2, 8, 6), std('#8a8a84')); st.position.set(-8 + r() * 16, 0.1, 2 + r() * 6); st.scale.y = 0.5; scene.add(st); }
    // people
    const SK = '#e8c8a8';
    const boy = person({ shirt: '#3a6ab0', pants: '#2a2a3a', skin: SK, hair: '#1a1410', h: 0.72, face: false }); addFace(boy, 'normal', SK); scene.add(boy);
    const gma = person({ shirt: '#6a5a7a', pants: '#4a3a4a', skin: '#e0c0a0', hair: '#b8b8b8', h: 0.9, dress: true, face: false }); addFace(gma, 'normal', '#e0c0a0'); scene.add(gma);
    const gpa = person({ shirt: '#4a4a3a', pants: '#3a3a30', skin: '#d8b898', hair: '#c8c8c8', h: 0.95, face: false }); addFace(gpa, 'normal', '#d8b898'); scene.add(gpa);
    // the tall woman: white dress, wide white hat, no face
    const W = person({ shirt: '#f2f2ee', pants: '#f2f2ee', skin: '#e8e4dc', hair: '#0c0c0c', dress: true, longHair: true, h: 1.55, face: false, shoes: '#f0f0ec' }); scene.add(W);
    box(0.32, 0.5, 0.06, '#0c0c0c', 0, 0.05, 0.14, W.userData.head);                                    // hair hides the face
    box(0.52, 0.9, 0.34, '#f2f2ee', 0, 0.3, 0, W);                                                         // long skirt
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 28), std('#fafaf6')); brim.position.y = 0.33; W.userData.head.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.18, 24), std('#fafaf6')); crown.position.y = 0.43; W.userData.head.add(crown);
    box(0.36, 0.04, 0.36, '#d8d0c0', 0, 0.36, 0, W.userData.head);
    const WL = new THREE.PointLight('#ffffff', 0, 6, 1.4); scene.add(WL);

    // ---------- living room (x 260): grandparents at a low table ----------
    const LR = 260; const tatamiT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c8c08a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,70,30,.25)'; for (let y = 0; y < h; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.fillStyle = '#2a3a2a'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); }, [3, 3]);
    function room(cx, wallC) { const f = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshStandardMaterial({ map: tatamiT })); f.rotation.x = -Math.PI / 2; f.position.set(cx, 0.01, 0); scene.add(f);
      box(6, 2.6, 0.1, wallC, cx, 1.3, 3); box(0.1, 2.6, 6, wallC, cx - 3, 1.3, 0); box(0.1, 2.6, 6, wallC, cx + 3, 1.3, 0); box(6.2, 0.1, 6.2, '#4a3a2a', cx, 2.6, 0);
      [-3, 3].forEach(x => [-3, 3].forEach(z => box(0.14, 2.6, 0.14, wood, cx + x, 1.3, z))); }
    room(LR, '#e4dcc4'); box(6, 2.6, 0.1, '#e4dcc4', LR, 1.3, -3);
    box(1.6, 0.06, 1.0, '#5a3a24', LR, 0.36, 0); [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]].forEach(([x, z]) => box(0.06, 0.34, 0.06, '#5a3a24', LR + x, 0.17, z));
    const lrL = new THREE.PointLight('#fff0d8', 5, 10, 1.3); lrL.position.set(LR, 2.3, 0); scene.add(lrL);
    const tea = [-0.4, 0.4].map(x => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.08, 10), std('#6a8a7a')); c.position.set(LR + x, 0.43, -0.15); scene.add(c); return c; });

    // ---------- the sealed room (x 200) ----------
    const RM = 200; room(RM, '#d8d0b8');
    const shojiT = (sil, morning) => canvasTex(360, 380, (g, w, h) => { g.fillStyle = morning ? '#fff8ea' : '#8a9ab8'; g.fillRect(0, 0, w, h);
      if (sil) { g.fillStyle = 'rgba(10,12,20,.92)'; g.beginPath(); g.ellipse(w / 2, 40, 120, 22, 0, 0, 7); g.fill(); g.fillRect(w / 2 - 45, -10, 90, 50);                     // hat brim at the very top
        g.beginPath(); g.ellipse(w / 2, 82, 36, 44, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(w / 2 - 50, 120); g.lineTo(w / 2 + 50, 120); g.lineTo(w / 2 + 80, h); g.lineTo(w / 2 - 80, h); g.closePath(); g.fill(); }
      g.strokeStyle = '#3a2a1e'; g.lineWidth = 8; g.strokeRect(0, 0, w, h); g.lineWidth = 4; for (let x = w / 4; x < w; x += w / 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = h / 5; y < h; y += h / 5) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
    const shA = shojiT(false, false), shB = shojiT(true, false), shC = shojiT(false, true);
    [-2.1, 2.1].forEach(x => box(1.8, 2.6, 0.1, '#d8d0b8', RM + x, 1.3, -3)); box(2.4, 0.6, 0.1, '#d8d0b8', RM, 2.3, -3);
    const shoji = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.0), new THREE.MeshBasicMaterial({ map: shA })); shoji.position.set(RM, 1.0, -2.97); scene.add(shoji);
    const charmT = canvasTex(64, 192, (g, w, h) => { g.fillStyle = '#f4ecd4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b01818'; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, 30, 14, 0, 7); g.stroke();
      for (let y = 60; y < h - 20; y += 26) { g.beginPath(); g.moveTo(14, y); g.lineTo(w - 14, y + 8); g.stroke(); g.beginPath(); g.moveTo(w / 2, y - 6); g.lineTo(w / 2, y + 16); g.stroke(); } });
    const charmM = new THREE.MeshStandardMaterial({ map: charmT, roughness: 0.9 });
    for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.48), charmM); const side = i % 3; const k = -2.5 + (i * 0.73) % 5;
      if (side === 0) { c.position.set(RM + k, 1.5 + (i % 2) * 0.6, 2.94); c.rotation.y = Math.PI; } else if (side === 1) { c.position.set(RM - 2.94, 1.4 + (i % 2) * 0.7, k); c.rotation.y = Math.PI / 2; } else { c.position.set(RM + 2.94, 1.4 + (i % 2) * 0.7, k); c.rotation.y = -Math.PI / 2; }
      c.rotation.z = (r() - 0.5) * 0.15; scene.add(c); }
    [[-2.7, 2.5], [-2.7, 1.5]].forEach(([x, y]) => { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.48), charmM); c.position.set(RM + x * 0.55, y * 0.9, -2.93); scene.add(c); });
    const saltM = new THREE.MeshStandardMaterial({ color: '#f4f4f0', roughness: 1 }); const salts = [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]].map(([x, z]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 14), saltM); c.position.set(RM + x, 0.1, z); scene.add(c);
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 16), std('#e8e0d0')); plate.position.set(RM + x, 0.01, z); scene.add(plate); return c; });
    const lantern = new THREE.PointLight('#ffb060', 3.5, 7, 1.4); lantern.position.set(RM + 1.6, 0.7, 1.2); scene.add(lantern); box(0.25, 0.4, 0.25, '#f8e0b0', RM + 1.6, 0.25, 1.2);
    const lanG = glow('#ffb060', 0.9, 0.9, 0.7); lanG.position.set(RM + 1.6, 0.35, 1.2); scene.add(lanG);
    const doorL = new THREE.PointLight('#8aa0d0', 0, 5, 1.4); doorL.position.set(RM, 1.2, -2.2); scene.add(doorL);

    // ---------- camera ----------
    const CAM = lookKeys([
      [0, -2, 1.7, 0, 1, 2.6, 12.6, 46], [e(0), -1, 1.7, 2.5, 2.5, 2.7, 12.6, 40],                                  // hook: the hat above the hedge
      [s(1), -40, 30, -40, 0, 2, 0, 50], [e(1), -30, 22, -28, 0, 2, 2, 46],                                        // countryside
      [s(2), 8, 3, 9, 0, 1.2, -1, 48], [e(2), 6, 2.4, 7, 0, 1.2, -1, 44],                                          // arrival
      [s(3), 2.5, 1.4, 2, 0, 0.9, 6, 46], [e(3), 1.4, 1.3, 3.2, 0, 1.0, 6, 42],                                    // the boy listens
      [s(4), 0.2, 1.5, 2, 1.0, 2.6, 12.6, 50], [e(4), 0.2, 1.5, 3.0, 3.5, 2.7, 12.6, 44],                         // the hat
      [s(5), -4, 1.3, 5.5, -4, 1.8, 12.6, 50], [e(5), -4, 1.25, 6.5, -4, 1.7, 12.6, 46],                        // through the gap
      [s(6), LR + 1.6, 1.1, 1.7, LR - 0.2, 0.75, -0.7, 46], [e(6), LR + 1.2, 1.0, 1.3, LR - 0.2, 0.75, -0.7, 42],  // grandparents
      [s(7), LR + 0.5, 1.0, 1.3, LR - 0.4, 0.8, -0.85, 42], [e(7), LR + 0.35, 0.95, 0.9, LR - 0.4, 0.8, -0.85, 40],  // grandmother
      [s(8), RM + 2.2, 2.2, 2.4, RM - 0.5, 0.6, -0.8, 54], [e(8), RM + 1.6, 1.9, 2.0, RM - 0.5, 0.6, -0.8, 50],      // the room
      [s(9), RM + 0.9, 1.1, 2.2, RM, 1.1, -3, 50], [e(9), RM + 0.7, 1.05, 1.6, RM, 1.1, -3, 46],                   // the door
      [s(10), RM + 0.3, 0.9, 0.6, RM, 1.4, -3, 54], [e(10), RM + 0.2, 0.85, 0.2, RM, 1.5, -3, 50],                  // "it's me"
      [s(11), RM - 0.2, 0.9, -1.2, RM, 0.6, 0.8, 46], [e(11), RM - 0.2, 0.85, -0.8, RM, 0.6, 0.8, 42],              // the boy, silent
      [s(12), RM + 1.4, 1.0, -0.9, RM + 2.6, 0.08, -2.6, 46], [e(12), RM + 1.7, 0.85, -1.3, RM + 2.6, 0.08, -2.6, 42], // black salt
      [s(13), 0.5, 1.7, 1, 0, 2.7, 12.6, 44], [END, 0.3, 1.7, 3.2, 0, 2.7, 12.6, 38],
    ]);

    const setF = (p, k, sk) => { const key = k + sk; if (p.userData._fk !== key) { p.userData._fk = key; setFace(p, k, sk); } };
    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const roll = kick(t, s(4), 0.02) + kick(t, s(6) + 1.5, 0.02) + kick(t, s(10), 0.025) + 0.004 * Math.sin(t * 0.6);
      camera.position.set(x, y, z); camera.rotation.set(pitch + 0.004 * Math.sin(t * 1.3), yaw + 0.004 * Math.sin(t * 0.9), roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();
      // the woman walks along the path behind the hedge
      const wx = t < s(1) ? lerp(-4, 9, t / e(0)) : t < s(4) ? 99 : t < s(5) ? lerp(-1.5, 6, ss(s(4), e(4), t)) : t < s(6) ? lerp(-6.5, -2, (t - s(5)) / (s(5) + 2.6 - s(5))) : t > s(13) ? lerp(-3, 2, (t - s(13)) / (END - s(13))) : 99;
      W.visible = wx < 90 && !(t > s(5) + 2.6 && t < s(6)); W.position.set(wx, 0, 12.6); W.rotation.y = Math.PI / 2; walkPose(W, t * 3.2, 0.35);
      WL.position.set(wx + 0.5, 3.5, 11); WL.intensity = W.visible ? 2.5 : 0;
      // boy: garden (standing), living room (seated), sealed room (seated)
      const LL = boy.userData; if (t < s(6)) { boy.position.set(0, 0, 6); boy.rotation.y = t < s(3) ? Math.PI : t < s(5) ? 0.1 : -0.3; LL.legL.rotation.x = LL.legR.rotation.x = 0; boy.userData.head.rotation.x = t > s(4) && t < s(6) ? -0.4 : 0; }
      else if (t < s(8)) { boy.position.set(LR + 0.4, 0.06 - 0.88 * 0.72, 0.85); boy.rotation.y = Math.PI - 0.2; LL.legL.rotation.x = LL.legR.rotation.x = -Math.PI / 2; boy.userData.head.rotation.x = 0; }
      else { boy.position.set(RM, 0.06 - 0.88 * 0.72, 0.8); boy.rotation.y = Math.PI; LL.legL.rotation.x = LL.legR.rotation.x = -Math.PI / 2; boy.userData.head.rotation.x = t > s(11) && t < s(12) ? 0.35 : 0; }
      if (t > s(2) && t < s(3)) { boy.position.set(lerp(3, 0.5, ss(s(2), e(2), t)), 0, lerp(4, 1.2, ss(s(2), e(2), t))); boy.rotation.y = 2.6; walkPose(boy, t * 6, ss(s(2), e(2) - 0.5, t) < 1 ? 1 : 0); }
      setF(boy, t > s(4) && t < s(6) || t > s(9) ? 'scared' : 'normal', SK);
      // grandparents: on the porch in the garden, then at the low table
      const GG = [gma, gpa]; if (t < s(6)) { gma.position.set(-0.6, 0.62, -0.6); gpa.position.set(0.6, 0.62, -0.6); GG.forEach(p => { p.rotation.y = 0.1; p.userData.legL.rotation.x = p.userData.legR.rotation.x = 0; p.visible = t > s(2) && t < s(3); }); }
      else { gma.position.set(LR - 0.4, 0.06 - 0.88 * 0.9, -0.85); gpa.position.set(LR + 0.4, 0.06 - 0.88 * 0.95, -0.85); GG.forEach(p => { p.rotation.y = 0; p.userData.legL.rotation.x = p.userData.legR.rotation.x = -Math.PI / 2; p.visible = t < s(8); }); }
      const pale = t > s(6) + 1.2 && t < s(8); setF(gma, pale ? 'scared' : 'normal', pale ? '#f2f2ee' : '#e0c0a0'); setF(gpa, pale ? 'scared' : 'normal', pale ? '#f2f2ee' : '#d8b898');
      // shoji + salt
      shoji.material.map = t > s(12) ? shC : (t > s(9) + 1 && t < s(12)) ? shB : shA; doorL.intensity = t > s(9) + 1 && t < s(12) ? 2 + Math.sin(t * 2) : 0;
      saltM.color.set('#f4f4f0').lerp(new THREE.Color('#141210'), t > s(12) ? 1 : 0);
      // light / sky
      const inside = t > s(6) && t < s(13), night = t > s(8) && t < s(12), dusk = t > s(13) || t < s(1);
      const bg = night || inside ? NIGHT : dusk ? DUSK : DAY; scene.background.copy(bg); scene.fog.color.copy(bg);
      hemi.intensity = inside ? (night ? 0.25 : t > s(12) ? 1.0 : 0.8) : dusk ? 0.7 : 1.0; sun.intensity = inside ? 0 : dusk ? 0.7 : 1.6; sun.color.set(dusk ? '#ff9a6a' : '#fff4e0');
      lantern.intensity = night ? 3.5 + 0.4 * Math.sin(t * 7) : 0; lanG.material.opacity = night ? 0.7 : 0; lrL.intensity = t > s(6) && t < s(8) ? 5 : 0;
      const Hd = [['SOUND', 'PO... PO... PO...', 'red'], ['LEGEND', 'JAPAN'], ['SUMMER', 'COUNTRYSIDE'], ['SOUND', 'PO PO PO', 'red'], ['HEDGE', '8 FEET', 'red'], ['THE WOMAN', t > s(5) + 2.6 ? 'GONE' : 'WHITE DRESS', 'red'], ['GRANDPARENTS', 'TERRIFIED', 'red'],
        ['HACHISHAKU-SAMA', 'SHE CHOSE HIM', 'red'], ['PROTECTION', 'CHARMS + SALT'], ['TIME', '2:00 AM', 'red'], ['VOICE', 'GRANDPA?', 'red'], ['ANSWER', 'NONE'], ['SALT', 'BLACK', 'red'], ['THE DOOR', 'OPEN IT?', 'red']];
      let li = 0; for (let i = 0; i < Hd.length; i++) if (t >= s(i) - 0.05) li = i; ui.label(Hd[li][0]); ui.counter(Hd[li][1], Hd[li][2] || '');
      ui.pop(1 + 0.3 * [s(1), s(4), s(5) + 2.6, s(7), s(9) + 1, s(12)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[e(0) - 0.5, s(4), s(5) + 2.6, s(9) + 1, s(12)].map(c => t >= c ? 0.26 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('flash', Math.max(...[s(1), s(6), s(8), s(12), s(13)].map(c => t >= c && t < c + 0.2 ? 0.35 * (1 - (t - c) / 0.2) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, END, { brown: true, freq: 260, gain: 0.18, attack: 1, release: 1 }); S.pad([55, 69.3, 82.4], 0, END, 0.03, { type: 'sawtooth', lp: 320 });
    const po = (t0) => [0, 0.75, 1.5].forEach(k => S.tone(t0 + k, 0.35, 92, 82, { type: 'sine', gain: 0.32 }));                                   // the deep "po... po... po"
    po(1.0); po(s(3) + 1.2); po(s(11) + 1.6); po(s(13) + 0.3);
    for (let t = s(1); t < s(6); t += 0.9 + S.r() * 0.6) S.tone(t, 0.4, 4200, 3900, { gain: 0.006 });                                       // cicadas
    S.hit(s(4), 0.5); S.hit(s(5) + 2.6, 0.5); S.heart(s(6), s(8), 66, 0.2); S.whisper(s(7) + 0.5, 3, 0.06);
    for (let k = 0; k < 3; k++) S.noise(s(9) + 1 + k * 0.5, s(9) + 1.12 + k * 0.5, { type: 'lowpass', freq: 400, gain: 0.3 });              // knock knock knock
    S.heart(s(9), s(12), 84, 0.26); S.hit(s(12), 0.6); S.riser(s(12) + 1, s(13), 0.08); S.hit(END, 0.7);
  },
});
