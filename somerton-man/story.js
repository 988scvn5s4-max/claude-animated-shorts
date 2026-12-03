// True story: the Somerton Man / "Tamám Shud" case (Adelaide, Australia, 1948). No gore: he is shown slumped, as found.
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, textPlane, std, box as _box, person } from '../shorts-lib/engine.js';

boot({
  title: 'The man with <span class="red">no name</span>',
  endHTML: `<div class="tag">TRUE STORY</div>
    <div class="q">Could <span class="red">you</span> crack the code?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>I'LL TRY</div><div><b>&#128172;</b>IMPOSSIBLE</div></div>
    <div class="fact">WRGOABABD · MLIAOI · WTBIMPANETP · MLIABOAIAQC · ITTMTSAMSTGAB — the code from the back of the book. It has never been solved.</div>
    <div class="follow">Follow for more true stories</div>`,
  exposure: 1.1,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    const DAWN = new THREE.Color('#b8a898'), NIGHT = new THREE.Color('#080a10');
    scene.background = DAWN.clone(); scene.fog = new THREE.Fog(DAWN.clone(), 20, 120);
    const hemi = new THREE.HemisphereLight('#e8e0d8', '#4a4030', 0.9); scene.add(hemi);
    const sun = new THREE.DirectionalLight('#ffe0c0', 1.0); sun.position.set(30, 20, 40); scene.add(sun);
    const fill = new THREE.PointLight('#e0d8d0', 0.4, 4, 1.5); camera.add(fill); scene.add(camera);
    const r = rng(1948);

    // ---------- the beach (origin): sea wall along x, sand toward +z, sea beyond ----------
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), std('#d8c8a0')); sand.rotation.x = -Math.PI / 2; sand.position.z = 20; scene.add(sand);
    const seaGeo = new THREE.PlaneGeometry(300, 200, 70, 40); seaGeo.rotateX(-Math.PI / 2); const base = seaGeo.attributes.position.array.slice();
    const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: '#3a5a6a', roughness: 0.3, metalness: 0.2, flatShading: true })); sea.position.set(0, -0.15, 150); scene.add(sea);
    box(200, 1.6, 1.0, '#a8a090', 0, 0.8, -1); box(200, 0.2, 1.3, '#989080', 0, 1.65, -1);
    box(200, 0.2, 20, '#7a7a70', 0, 1.6, -12);                                                              // promenade
    for (let i = 0; i < 6; i++) box(2.4, 0.2, 0.5, '#989080', 14, 0.1 + i * 0.27, -0.2 - i * 0.12 + 0.6);    // steps
    const lamps = [-20, 0, 20].map(x => { box(0.15, 4, 0.15, '#2a2a2a', x, 3.6, -2.5); const g = glow('#ffd8a0', 1.2, 1.2, 0); g.position.set(x, 5.6, -2.5); scene.add(g); return g; });
    const lampL = new THREE.PointLight('#ffd8a0', 0, 12, 1.4); lampL.position.set(2.5, 3.5, 1.5); scene.add(lampL);
    // the man, slumped against the wall
    const man = person({ shirt: '#5a5048', pants: '#4a4440', skin: '#d8b8a0', hair: '#6a4a30', coat: true, h: 1.0 }); scene.add(man);
    man.position.set(2, 0.12 - 0.88, -0.25); man.rotation.set(-0.15, 0, 0); man.userData.legL.rotation.x = man.userData.legR.rotation.x = -Math.PI / 2;
    man.userData.head.rotation.set(0.35, 0, 0.25); man.userData.armL.rotation.z = -0.15; man.userData.armR.rotation.z = 0.15;
    const cig = box(0.015, 0.015, 0.09, '#f0ece0', 2.3, 0.2, 0.45);
    const people = [0, 1, 2].map(i => { const p = person({ shirt: ['#3a3a4a', '#5a3a2a', '#2a3a2a'][i], pants: '#2a2a2a', skin: '#e0c0a0', hat: true, h: 1.0 }); p.position.set(-1 + i * 1.6, 0, 3 + (i % 2)); p.rotation.y = Math.PI + 0.3 - i * 0.3; scene.add(p); return p; });

    // ---------- evidence table (x 200) ----------
    const D = 200; box(3.4, 0.1, 2.2, '#5a4434', D, 0.8, 0); box(6, 0.1, 6, '#2a2624', D, 0, 0); box(6, 3, 0.1, '#3a3430', D, 1.5, -2.5);
    const deskL = new THREE.SpotLight('#ffe8c8', 12, 6, 0.7, 0.5, 1.2); deskL.position.set(D, 2.8, 0.6); deskL.target.position.set(D, 0.8, 0); scene.add(deskL, deskL.target);
    const jacketT = canvasTex(512, 600, (g, w, h) => { g.fillStyle = '#6a6056'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2);
      g.fillStyle = '#4a4038'; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2 - 70, 220); g.lineTo(w / 2, 260); g.lineTo(w / 2 + 70, 220); g.closePath(); g.fill();
      g.fillStyle = '#e8e0d0'; g.fillRect(w / 2 - 60, 50, 120, 40); g.fillStyle = '#c82020'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('LABEL CUT', w / 2, 76);
      g.strokeStyle = '#e8e0d0'; g.setLineDash([8, 6]); g.lineWidth = 3; g.strokeRect(w / 2 - 70, 40, 140, 60); [[120, 420], [380, 380]].forEach(([x, y]) => g.strokeRect(x - 40, y - 15, 80, 30)); });
    const jacket = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshStandardMaterial({ map: jacketT })); jacket.position.set(D - 0.9, 0.86, -0.1); jacket.rotation.set(-Math.PI / 2, 0, 0.1); scene.add(jacket);
    const scissors = new THREE.Group(); box(0.03, 0.01, 0.22, '#9a9a9a', -0.03, 0, 0, scissors).rotation.y = 0.2; box(0.03, 0.01, 0.22, '#9a9a9a', 0.03, 0, 0, scissors).rotation.y = -0.2; scissors.position.set(D - 0.2, 0.87, 0.5); scene.add(scissors);
    const scrapT = canvasTex(512, 160, (g, w, h) => { g.fillStyle = '#efe6cc'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1208'; g.font = 'italic bold 80px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Tamám Shud', w / 2, h / 2 + 6); });
    const scrap = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.1), new THREE.MeshStandardMaterial({ map: scrapT })); scrap.position.set(D + 0.3, 0.86, 0.15); scrap.rotation.set(-Math.PI / 2, 0, -0.08); scene.add(scrap);
    const rollM = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 10), std('#efe6cc')); rollM.rotation.z = Math.PI / 2; scene.add(rollM);
    const book = new THREE.Group(); box(0.42, 0.04, 0.58, '#3a2a4a', 0, 0, 0, book); book.position.set(D + 0.95, 0.87, -0.2); book.rotation.y = 0.15; scene.add(book);
    const codeP = textPlane(['WRGOABABD', 'M̶L̶I̶A̶O̶I̶', 'WTBIMPANETP', 'MLIABOAIAQC', 'ITTMTSAMSTGAB'], { w: 0.4, h: 0.55, px: 520, font: 'bold 50px Courier New', bg: '#ebe2c8', fg: '#2a2a6a' });
    codeP.position.set(D + 0.95, 0.9, -0.2); codeP.rotation.set(-Math.PI / 2, 0, 0.15); scene.add(codeP);
    // ---------- DNA lab (x 260) ----------
    const L = 260; box(6, 0.1, 6, '#1a1e24', L, 0, 0); box(6, 3, 0.1, '#20262e', L, 1.5, -2.5);
    const helix = new THREE.Group(); for (let i = 0; i < 40; i++) { const a = i * 0.45, y = i * 0.06; [0, Math.PI].forEach((o, k) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: k ? '#3ad0ff' : '#ff4a7a' })); b.position.set(Math.cos(a + o) * 0.3, y, Math.sin(a + o) * 0.3); helix.add(b); });
      const rung = box(0.6, 0.012, 0.012, '#8aa0b0', 0, y, 0, helix); rung.rotation.y = -a; } helix.position.set(L - 0.9, 0.6, -1.4); scene.add(helix);
    const scrT = (match) => canvasTex(512, 640, (g, w, h) => { g.fillStyle = '#0a1018'; g.fillRect(0, 0, w, h); g.fillStyle = '#3ad0ff'; g.font = 'bold 30px Courier New'; g.fillText('DNA ANALYSIS · 2022', 30, 60);
      for (let i = 0; i < 9; i++) { g.fillStyle = i < (match ? 9 : 4) ? '#3ad07a' : '#2a3a4a'; g.fillRect(30, 100 + i * 34, 300 + (i * 37 % 140), 20); }
      if (match) { g.fillStyle = '#ffffff'; g.font = 'bold 44px Arial'; g.fillText('MATCH:', 30, 470); g.fillStyle = '#ff4a4a'; g.font = 'bold 60px Arial'; g.fillText('CARL WEBB', 30, 540); g.fillStyle = '#9ab'; g.font = '26px Arial'; g.fillText('b. 1905 · Melbourne · engineer', 30, 590); } });
    const tA = scrT(false), tB = scrT(true); const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), new THREE.MeshBasicMaterial({ map: tA })); screen.position.set(L + 0.5, 1.95, -2.4); scene.add(screen);
    const labL = new THREE.PointLight('#5ac8ff', 2.0, 6, 1.4); labL.position.set(L, 2.2, 0); scene.add(labL);

    // ---------- camera ----------
    const CAM = lookKeys([
      [0, 5, 1.3, 6.5, 2, 0.4, 0, 44], [e(0), 3.6, 1.0, 3.6, 2, 0.4, 0, 38],                             // hook: the man by the wall
      [s(1), -30, 8, 40, 0, 1, 0, 46], [e(1), -22, 6, 30, 0, 1, 0, 44],                                 // Somerton Beach
      [s(2), 5.5, 1.6, 5, 2, 0.5, 0, 46], [e(2), 4.6, 1.3, 3.6, 2, 0.6, 0, 40],                          // found
      [s(3), D - 0.9, 2.5, 0.4, D - 0.9, 0.86, -0.35, 46], [e(3), D - 0.9, 2.2, 0.2, D - 0.9, 0.86, -0.35, 42],   // labels cut
      [s(4), D + 0.6, 1.4, 0.9, D + 0.3, 0.86, 0.15, 44], [e(4), D + 0.4, 1.25, 0.55, D + 0.3, 0.86, 0.15, 38],  // the secret pocket
      [s(5), D + 0.3, 1.55, 0.3, D + 0.3, 0.86, 0.12, 40], [e(6), D + 0.3, 1.4, 0.25, D + 0.3, 0.86, 0.12, 36], // Tamam Shud
      [s(7), D + 1.6, 1.5, 0.7, D + 0.95, 0.88, -0.2, 46], [e(7), D + 1.3, 1.4, 0.45, D + 0.95, 0.88, -0.2, 40], // the book
      [s(8), D + 0.95, 2.05, 0.02, D + 0.95, 0.9, -0.16, 46], [e(8), D + 0.95, 1.95, 0.0, D + 0.95, 0.9, -0.16, 44], // the code
      [s(9), 10, 2, 9, 2, 0.7, -0.5, 46], [e(9), 8, 1.8, 7, 2, 0.7, -0.5, 42],                         // no name
      [s(10), L - 1.2, 1.7, 2.2, L, 1.2, -2, 50], [e(10), L + 0.5, 1.5, 0.9, L + 0.5, 1.1, -2.4, 50],   // DNA
      [s(11), -8, 2.4, 12, 2, 1, 0, 46], [e(11), -6, 2.2, 9, 2, 1, -1, 44],                             // still a mystery
      [s(12), D + 0.95, 2.05, 0.02, D + 0.95, 0.9, -0.16, 46], [END, D + 0.95, 1.95, 0.0, D + 0.95, 0.9, -0.16, 42],
    ]);

    return (t) => {
      const pa = seaGeo.attributes.position.array; for (let i = 0; i < pa.length; i += 3) pa[i + 1] = 0.2 * Math.sin(pa[i] * 0.15 + t) + 0.15 * Math.sin(pa[i + 2] * 0.2 + t * 1.4); seaGeo.attributes.position.needsUpdate = true; seaGeo.computeVertexNormals();
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const roll = kick(t, e(0) - 0.4, 0.02) + kick(t, s(6), 0.02) + kick(t, s(10) + 3.5, 0.02) + 0.004 * Math.sin(t * 0.6);
      camera.position.set(x, y, z); camera.rotation.set(pitch + 0.004 * Math.sin(t * 1.3), yaw + 0.004 * Math.sin(t * 0.9), roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();
      const night = t < s(1) || (t > s(9) && t < s(10)) || t > s(11); const bg = night ? NIGHT : DAWN; scene.background.copy(bg); scene.fog.color.copy(bg);
      hemi.intensity = night ? 0.3 : 0.9; sun.intensity = night ? 0.05 : 1.0; lamps.forEach(g => g.material.opacity = night ? 0.9 : 0); lampL.intensity = night ? 9 : 0;
      
      people.forEach(p => p.visible = t > s(2) && t < s(3));
      rollM.visible = t > s(4) && t < s(5); rollM.position.set(D + 0.3, 0.88, 0.15); scrap.visible = t > s(5) - 0.3;
      screen.material.map = t > s(10) + 3.5 ? tB : tA; helix.rotation.y = t * 0.8;
      const Hd = [['IDENTITY', 'UNKNOWN', 'red'], ['SOMERTON BEACH', '1948'], ['WALLET', 'NONE', 'red'], ['LABELS', 'CUT OFF', 'red'], ['SECRET POCKET', '1'], ['MESSAGE', 'TAMÁM SHUD', 'red'], ['MEANING', 'IT IS ENDED', 'red'],
        ['IN THE BOOK', 'A CODE'], ['CRACKED', 'NEVER', 'red'], ['YEARS WITHOUT A NAME', String(Math.round(lerp(1, 73, ss(s(9), e(9), t)))), 'red'], ['DNA 2022', t > s(10) + 3.5 ? 'CARL WEBB' : '...', 'red'], ['HOW HE DIED', '?', 'red'], ['THE CODE', 'UNSOLVED', 'red']];
      let li = 0; for (let i = 0; i < Hd.length; i++) if (t >= s(i) - 0.05) li = i; ui.label(Hd[li][0]); ui.counter(Hd[li][1], Hd[li][2] || '');
      ui.pop(1 + 0.3 * [s(1), s(3), s(5), s(6), s(8), s(10) + 3.5, s(11)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[e(0) - 0.4, s(3), s(6), s(10) + 3.5].map(c => t >= c ? 0.28 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('flash', Math.max(...[s(1), s(3), s(10)].map(c => t >= c && t < c + 0.2 ? 0.35 * (1 - (t - c) / 0.2) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, END, { brown: true, freq: 300, gain: 0.22, attack: 1, release: 1 }); for (let t = 0.5; t < END; t += 3.5 + S.r() * 2) S.noise(t, t + 2.8, { type: 'bandpass', freq: 500, sweepTo: 850, q: 0.8, gain: 0.08, attack: 1, release: 1.2 });
    S.pad([55, 65.4, 82.4], 0, END, 0.03, { type: 'sawtooth', lp: 300 }); S.hit(e(0) - 0.4, 0.5);
    for (let t = s(1); t < s(3); t += 3 + S.r() * 2) S.tone(t, 0.3, 1900, 1400, { gain: 0.01 });                                  // gulls
    S.noise(s(3) + 0.2, s(3) + 0.35, { type: 'highpass', freq: 3500, gain: 0.25 }); S.noise(s(3) + 0.5, s(3) + 0.65, { type: 'highpass', freq: 3500, gain: 0.25 }); // snip snip
    S.noise(s(4) + 0.5, s(4) + 1.0, { type: 'highpass', freq: 2500, gain: 0.08 }); S.hit(s(6), 0.55); S.heart(s(6), s(9), 62, 0.22);
    for (let t = s(8); t < e(8); t += 0.16) S.tone(t, 0.04, 1200 + ((t * 100) % 5) * 150, 1200, { type: 'square', gain: 0.012 });             // typing the code
    for (let t = s(10); t < s(10) + 3.5; t += 0.12) S.tone(t, 0.05, 900 + ((t * 37) % 7) * 100, 900, { type: 'square', gain: 0.01 }); S.hit(s(10) + 3.5, 0.6);
    S.riser(s(11), s(12), 0.1); S.whisper(s(11) + 1, 2, 0.08); S.hit(END, 0.7);
  },
});
