// True crime: the Zodiac Killer (1968-1969), told without showing violence.
import { boot, THREE, clamp, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, std, box as _box, person, textPlane } from '../shorts-lib/engine.js';

boot({
  title: 'The killer who sent <span class="red">codes</span>',
  endHTML: `<div class="tag">TRUE STORY</div>
    <div class="q">Who do <span class="red">you</span> think he was?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>HE'LL BE FOUND</div><div><b>&#128172;</b>NEVER</div></div>
    <div class="fact">The "340" cipher was cracked in December 2020 by David Oranchak, Sam Blake and Jarl Van Eycke. Some of his other ciphers are still unsolved.</div>
    <div class="follow">Follow for more unsolved cases</div>`,
  exposure: 1.25,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    scene.background = new THREE.Color('#04060c'); scene.fog = new THREE.Fog('#070a12', 10, 50);
    const hemi = new THREE.HemisphereLight('#8a98c0', '#2a2820', 1.0); scene.add(hemi);
    const fill = new THREE.PointLight('#d8d8e8', 0.7, 5, 1.4); camera.add(fill); scene.add(camera);
    const r = rng(340);

    // ---------- helpers ----------
    const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ+●○▲△◆◇■□⊕/|<>^'.split('');
    const cipherTex = (seed, cols = 17, rows = 20, solved = null) => { const rr = rng(seed);
      return canvasTex(680, 860, (g, W, H) => { g.fillStyle = '#efe9da'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(120,100,60,.12)'; for (let i = 0; i < 200; i++) g.fillRect(rr() * W, rr() * H, 4, 4);
        g.fillStyle = '#1a2050'; g.font = 'bold 30px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const ch = GLYPHS[Math.floor(rr() * GLYPHS.length)]; g.save(); g.translate(40 + x * 36.5, 50 + y * 39);
          const m = rr(); if (m < 0.15) g.scale(-1, 1); else if (m < 0.25) g.rotate(Math.PI); else if (m < 0.32) g.rotate(Math.PI / 2); g.fillText(ch, 0, 0); g.restore(); }
        if (solved) { g.save(); g.translate(W / 2, H / 2); g.rotate(-0.2); g.strokeStyle = solved[1]; g.lineWidth = 12; g.strokeRect(-210, -60, 420, 120);
          g.fillStyle = solved[1]; g.font = 'bold 84px Arial'; g.fillText(solved[0], 0, 6); g.restore(); } }); };
    const symbolTex = canvasTex(256, 256, (g) => { g.fillStyle = '#efe9da'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#111'; g.lineWidth = 12;
      g.beginPath(); g.arc(128, 128, 90, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(128, 18); g.lineTo(128, 238); g.moveTo(18, 128); g.lineTo(238, 128); g.stroke(); });
    function car(color, x, z, ry) { const g = new THREE.Group(); const paint = std(color, { roughness: 0.4, metalness: 0.3 });
      box(1.9, 0.55, 4.8, paint, 0, 0.55, 0, g); box(1.7, 0.5, 2.3, paint, 0, 1.08, -0.2, g); box(1.6, 0.4, 0.05, std('#0a0c10', { roughness: 0.1 }), 0, 1.1, 0.96, g);
      [[-0.9, 1.5], [0.9, 1.5], [-0.9, -1.5], [0.9, -1.5]].forEach(([wx, wz]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14), std('#111')); w.rotation.z = Math.PI / 2; w.position.set(wx, 0.34, wz); g.add(w); });
      const hl = [-0.65, 0.65].map(hx => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), new THREE.MeshBasicMaterial({ color: '#333' })); m.position.set(hx, 0.62, 2.41); g.add(m); const gl = glow('#fff4d8', 1.2, 1.2, 0.9); gl.position.set(hx, 0.62, 2.6); gl.visible = false; g.add(gl); m.userData.gl = gl; return m; });
      const tl = [-0.75, 0.75].map(hx => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshBasicMaterial({ color: '#3a0808' })); m.position.set(hx, 0.65, -2.41); m.rotation.y = Math.PI; g.add(m); return m; });
      const beam = new THREE.SpotLight('#fff4d8', 0, 40, 0.45, 0.5, 1.2); beam.position.set(0, 0.7, 2.5); beam.target.position.set(0, 0, 12); g.add(beam, beam.target);
      g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); g.userData = { hl, tl, beam }; return g; }
    const lightsOn = (c, on) => { c.userData.hl.forEach(m => { m.material.color.set(on ? '#fffbe8' : '#333'); m.userData.gl.visible = on; }); c.userData.tl.forEach(m => m.material.color.set(on ? '#ff2a1a' : '#3a0808')); c.userData.beam.intensity = on ? 120 : 0; };

    // ================= A: lonely road (origin) =================
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), std('#2a2a1c', { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.x = 60; scene.add(ground);
    box(7, 0.02, 120, '#2e2e30', 0, 0.01, -20);
    for (let z = 30; z > -80; z -= 6) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 2.5), new THREE.MeshBasicMaterial({ color: '#b8a850' })); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.02, z); scene.add(l); }
    for (let i = 0; i < 14; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(10 + r() * 10, 12, 8), std('#14160e')); h.position.set((r() < 0.5 ? -1 : 1) * (25 + r() * 20), -4, -20 - r() * 60); h.scale.y = 0.5; scene.add(h); }
    for (let z = 20; z > -60; z -= 4) [-4.5, 4.5].forEach(x => box(0.1, 1.1, 0.1, '#4a3a2a', x, 0.55, z));
    const carA = car('#7a8aa0', 5.4, -6, 0.15); box(5, 0.02, 9, '#3a3630', 5.4, 0.015, -6);
    const carB = car('#2a2a2a', -1.8, 40, Math.PI);
    const moonL = new THREE.DirectionalLight('#9aa8d8', 1.2); moonL.position.set(-10, 20, 10); scene.add(moonL);

    // ================= B: parking lot (x = 60) =================
    const PX = 60;
    box(24, 0.02, 24, '#3a3a3c', PX, 0.015, 0);
    for (let i = -3; i <= 3; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 4.5), new THREE.MeshBasicMaterial({ color: '#c8c8c0' })); l.rotation.x = -Math.PI / 2; l.position.set(PX + i * 2.8, 0.03, -3); scene.add(l); }
    const carC = car('#8a6a2a', PX + 1.4, -3, 0); const carD = car('#1a1a1a', PX + 1.0, 14, Math.PI);
    box(0.15, 5, 0.15, '#555', PX - 6, 2.5, -6); const lotL = new THREE.SpotLight('#ffd8a0', 60, 18, 0.7, 0.5, 1.3); lotL.position.set(PX - 6, 5, -6); lotL.target.position.set(PX, 0, -3); scene.add(lotL, lotL.target);
    const lotG = glow('#ffd8a0', 1.2, 1.2, 0.6); lotG.position.set(PX - 6, 5, -6); scene.add(lotG);
    const flash = new THREE.SpotLight('#ffffff', 0, 14, 0.18, 0.4, 1.2); flash.position.set(PX + 1.0, 1.5, 9); flash.target.position.set(PX + 1.4, 1, -3); scene.add(flash, flash.target);

    // ================= C: the desk (x = 120) =================
    const DX = 120;
    box(3.2, 0.08, 1.6, '#4a3020', DX, 0.75, 0); box(6, 3, 0.1, '#3a3a34', DX, 1.5, -1.2);
    const deskL = new THREE.SpotLight('#ffe0b0', 30, 6, 0.6, 0.6, 1.3); deskL.position.set(DX + 0.3, 2.4, 0.6); deskL.target.position.set(DX, 0.8, 0); scene.add(deskL, deskL.target);
    const flat = (tex, w, h, x, z, rz, y = 0.795) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); m.rotation.set(-Math.PI / 2, 0, rz); m.position.set(DX + x, y, z); scene.add(m); return m; };
    const letter = flat(canvasTex(400, 520, (g, W, H) => { g.fillStyle = '#efe9da'; g.fillRect(0, 0, W, H); g.fillStyle = '#1a2050'; g.font = '22px "Courier New", monospace';
      ['Dear Editor', 'This is the', 'murderer of the', '...', 'I want you to print', 'this cipher on the', 'front page of', 'your paper.'].forEach((l, i) => g.fillText(l, 30, 60 + i * 34));
      g.strokeStyle = '#111'; g.lineWidth = 5; g.beginPath(); g.arc(320, 440, 40, 0, Math.PI * 2); g.moveTo(320, 390); g.lineTo(320, 490); g.moveTo(270, 440); g.lineTo(370, 440); g.stroke(); }), 0.4, 0.52, -0.9, 0.1, 0.15);
    const envs = [[-0.4, 0.35, -0.3], [-1.3, -0.3, 0.2], [0.9, 0.4, 0.25]].map(([x, z, rz]) => { const m = flat(canvasTex(320, 200, (g, W, H) => { g.fillStyle = '#e2d8c0'; g.fillRect(0, 0, W, H); g.fillStyle = '#1a2050'; g.font = '20px "Courier New"'; g.fillText('S.F. Examiner', 110, 90); g.fillText('San Francisco', 110, 118); g.fillStyle = '#7a1a1a'; g.fillRect(250, 14, 50, 60); }), 0.32, 0.2, x, z, rz, 0.792); return m; });
    const cipher1 = flat(cipherTex(408, 17, 20), 0.55, 0.7, 0.05, -0.1, -0.05, 0.8);
    const cipher1s = flat(cipherTex(408, 17, 20, ['SOLVED', '#1a8a2a']), 0.55, 0.7, -0.55, -0.05, 0.08, 0.801);
    const cipher2 = flat(cipherTex(340, 17, 20, ['UNSOLVED', '#b01010']), 0.55, 0.7, 0.6, -0.05, -0.08, 0.802);
    const symbol = flat(symbolTex, 0.25, 0.25, 0.85, 0.45, 0.3, 0.803);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), new THREE.MeshStandardMaterial({ map: canvasTex(540, 720, (g, W, H) => { g.fillStyle = '#e8e2d0'; g.fillRect(0, 0, W, H); g.fillStyle = '#111';
      g.font = 'bold 64px Georgia'; g.textAlign = 'center'; g.fillText('DAILY NEWS', W / 2, 80); g.fillRect(30, 100, W - 60, 6); g.font = 'bold 50px Georgia'; g.fillText('KILLER SENDS', W / 2, 180); g.fillText('CODE TO PAPERS', W / 2, 240);
      g.font = '22px Georgia'; g.fillText('"Print this or I will kill again"', W / 2, 290); g.drawImage(cipherTex(7, 9, 8).image, 60, 320, 260, 340); g.fillStyle = '#555'; for (let i = 0; i < 14; i++) g.fillRect(345, 330 + i * 24, 160, 10); }), roughness: 0.9 }));
    paper.position.set(DX, 0.81, 0.1); paper.rotation.x = -Math.PI / 2; scene.add(paper);
    // laptop (2020)
    const laptop = new THREE.Group(); box(0.62, 0.025, 0.42, '#888a8e', 0, 0, 0, laptop); const lid = new THREE.Group(); lid.position.set(0, 0.01, -0.2); laptop.add(lid); box(0.62, 0.4, 0.02, '#6a6c70', 0, 0.2, 0, lid); lid.rotation.x = -0.25;
    const scrC = document.createElement('canvas'); scrC.width = 600; scrC.height = 380; const sg = scrC.getContext('2d'); const scrTex = new THREE.CanvasTexture(scrC); scrTex.colorSpace = THREE.SRGBColorSpace;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.36), new THREE.MeshBasicMaterial({ map: scrTex })); scr.position.set(0, 0.2, 0.012); lid.add(scr);
    laptop.position.set(DX, 0.8, 0.0); scene.add(laptop); const scrL = new THREE.PointLight('#a8c8ff', 0, 2.5, 1.5); scrL.position.set(DX, 1.1, 0.3); scene.add(scrL);
    const decoded = 'I HOPE YOU ARE HAVING LOTS OF FUN IN TRYING TO CATCH ME';
    let scrKey = '';
    function drawScreen(k) { const key = Math.round(k * 60); if (key === scrKey) return; scrKey = key; const rr = rng(5);
      sg.fillStyle = '#0a0e16'; sg.fillRect(0, 0, 600, 380); sg.fillStyle = '#6a8ab0'; sg.font = '16px monospace'; sg.fillText('z340_solver.exe  -  Dec 2020', 16, 26);
      sg.font = 'bold 22px monospace'; for (let y = 0; y < 6; y++) { let line = ''; for (let x = 0; x < 30; x++) line += GLYPHS[Math.floor(rr() * 26)]; sg.fillStyle = '#5a6a80'; sg.fillText(line.slice(0, 26), 16, 64 + y * 28); }
      const n = Math.floor(decoded.length * clamp(k)); sg.fillStyle = '#40ff80'; sg.font = 'bold 26px monospace';
      const shown = decoded.slice(0, n); const words = shown.split(' '); let line = '', ly = 250; words.forEach(w => { if ((line + w).length > 26) { sg.fillText(line, 16, ly); ly += 34; line = ''; } line += w + ' '; }); sg.fillText(line, 16, ly);
      scrTex.needsUpdate = true; }
    // wanted poster with a sketch
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), new THREE.MeshStandardMaterial({ map: canvasTex(450, 600, (g, W, H) => { g.fillStyle = '#ece4cc'; g.fillRect(0, 0, W, H); g.fillStyle = '#111'; g.textAlign = 'center';
      g.font = 'bold 64px Georgia'; g.fillText('WANTED', W / 2, 70); g.font = '22px Georgia'; g.fillText('S.F. POLICE DEPARTMENT', W / 2, 105);
      g.strokeStyle = '#222'; g.lineWidth = 4; g.beginPath(); g.ellipse(W / 2, 300, 105, 140, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#333'; g.fillRect(W / 2 - 105, 160, 210, 40);
      g.lineWidth = 5; [[-48, 280], [48, 280]].forEach(([dx, y]) => { g.beginPath(); g.ellipse(W / 2 + dx, y, 36, 24, 0, 0, Math.PI * 2); g.stroke(); }); g.beginPath(); g.moveTo(W / 2 - 12, 280); g.lineTo(W / 2 + 12, 280); g.stroke();
      g.beginPath(); g.moveTo(W / 2, 300); g.lineTo(W / 2 - 10, 345); g.lineTo(W / 2 + 6, 348); g.stroke(); g.beginPath(); g.moveTo(W / 2 - 34, 385); g.lineTo(W / 2 + 34, 385); g.stroke();
      g.font = 'bold 120px Georgia'; g.fillStyle = 'rgba(176,16,16,.85)'; g.fillText('?', W / 2, 330); g.font = '20px Georgia'; g.fillStyle = '#111';
      ['WHITE MALE, 35-45', 'SHORT BROWN HAIR', 'HEAVY RIMMED GLASSES'].forEach((l, i) => g.fillText(l, W / 2, 490 + i * 30)); }), roughness: 0.9 }));
    poster.position.set(DX + 1.9, 1.7, -1.14); scene.add(poster);

    // ================= D: San Francisco street (x = 180) =================
    const SX = 180;
    box(8, 0.02, 60, '#2a2a2e', SX, 0.02, -10); box(1.6, 0.15, 60, '#5a5a5a', SX - 4.8, 0.08, -10); box(1.6, 0.15, 60, '#5a5a5a', SX + 4.8, 0.08, -10);
    for (let z = 15; z > -40; z -= 5.5) [-1, 1].forEach(sx => { const g = new THREE.Group(); const c = ['#6a5a7a', '#5a7a7a', '#8a6a5a', '#7a7a5a'][Math.floor(r() * 4)];
      box(5, 8, 5, c, 0, 4, 0, g); for (let k = 0; k < 3; k++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.3), new THREE.MeshBasicMaterial({ color: r() < 0.35 ? '#e8c890' : '#101218' })); w.position.set(-sx * 2.51, 2 + k * 2.2, (k - 1) * 1.4); w.rotation.y = -sx * Math.PI / 2; g.add(w); }
      g.position.set(SX + sx * 8.2, 0, z); scene.add(g); });
    const taxi = car('#d8b020', SX + 2.2, -4, 0); box(0.5, 0.18, 0.3, '#f0e8a0', 0, 1.42, -0.2, taxi);
    const streetL = new THREE.SpotLight('#ffd8a0', 50, 16, 0.7, 0.5, 1.3); streetL.position.set(SX + 4.2, 5, -4); streetL.target.position.set(SX + 2, 0, -4); scene.add(streetL, streetL.target);
    box(0.15, 5, 0.15, '#555', SX + 4.6, 2.5, -4);
    const police = [['#ff1a1a', -1], ['#2a4aff', 1]].map(([c, sx]) => { const l = new THREE.PointLight(c, 0, 18, 1.2); l.position.set(SX - 1 + sx, 1.8, 6); scene.add(l); return l; });

    // ---------- camera ----------
    const CAM = lookKeys([
      [0, DX - 0.3, 1.35, 0.9, DX + 0.85, 0.8, 0.45, 36], [e(0), DX + 0.2, 1.15, 0.85, DX + 0.85, 0.8, 0.45, 26],      // hook: the symbol on a letter
      [s(1), 12, 3.5, 12, 5, 0.8, -6, 50], [e(1), 10, 3.0, 8, 5, 0.8, -6, 46],                                          // road, the parked car
      [s(2), 0.8, 1.6, -19, 3.2, 0.9, 6, 46], [e(2), 1.0, 1.55, -17.5, 3.4, 0.9, 4, 40],                                      // headlights approach
      [s(3), PX - 8, 2.2, 8, PX + 1.4, 0.7, -3, 52], [e(3), PX - 6, 2.0, 6, PX + 1.4, 0.8, -3, 44],                      // parking lot
      [s(4), DX - 0.2, 1.8, 1.1, DX - 0.6, 0.8, 0.0, 52], [e(4), DX - 0.3, 1.6, 0.9, DX - 0.7, 0.8, 0.0, 46],                     // the letters
      [s(5), DX - 0.9, 1.55, 0.6, DX - 0.9, 0.8, 0.0, 46], [e(5), DX - 0.85, 1.3, 0.4, DX - 0.9, 0.8, 0.0, 38],          // he calls himself...
      [s(6), DX + 0.05, 1.6, 0.55, DX + 0.05, 0.8, -0.15, 44], [e(6), DX + 0.05, 1.3, 0.3, DX + 0.05, 0.8, -0.15, 36],    // the code
      [s(7), DX, 2.5, 1.1, DX, 0.81, 0.1, 52], [e(7), DX, 2.3, 0.9, DX, 0.81, 0.1, 48],                                // front page
      [s(8), DX, 1.75, 0.75, DX, 0.8, -0.08, 50], [e(8), DX + 0.1, 1.55, 0.6, DX + 0.25, 0.8, -0.08, 44],                // solved / unsolved
      [s(9), SX - 2, 1.7, 8, SX + 2.2, 0.8, -4, 50], [e(9), SX - 1.5, 1.7, 5, SX + 2.2, 0.9, -4, 42],                    // taxi
      [s(10), DX - 0.2, 2.2, 1.6, DX, 0.8, 0, 52], [e(10), DX - 0.1, 2.3, 1.9, DX, 0.8, 0, 56],                          // the letters stop
      [s(11), DX, 1.4, 1.3, DX, 1.0, -0.2, 46], [e(11), DX, 1.35, 1.1, DX, 1.0, -0.2, 42],                              // 2020 laptop
      [s(12), DX, 1.3, 1.0, DX, 1.0, -0.2, 42], [e(12), DX, 1.28, 0.95, DX, 1.0, -0.2, 40],
      [s(13), DX + 1.9, 1.7, 1.4, DX + 1.9, 1.7, -1.14, 50], [e(13), DX + 1.9, 1.72, 1.0, DX + 1.9, 1.72, -1.14, 48],   // wanted
      [s(14), DX + 0.35, 1.9, 0.7, DX + 0.35, 0.8, -0.05, 50], [END, DX + 0.45, 1.6, 0.45, DX + 0.5, 0.8, -0.05, 44],     // the unsolved code
    ]);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      pitch += 0.004 * Math.sin(t * 1.3); yaw += 0.004 * Math.sin(t * 0.9);
      const roll = kick(t, e(2) - 0.4, 0.025) + kick(t, s(7) + 0.6, 0.02) + kick(t, s(9) + 2.5, 0.02);
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();

      // road: a car slowly approaches with headlights, stops behind the parked one
      const k2 = ss(s(2), e(2) - 0.6, t); carB.position.set(lerp(-1.8, 4.6, ss(0.6, 1, k2)), 0, lerp(40, 1.5, k2)); lightsOn(carB, t > s(2) - 0.5 && t < e(2) - 0.4); lightsOn(carA, false);
      carB.rotation.y = Math.PI + 0.25 * ss(0.6, 1, k2);
      // parking lot: a car pulls in, then a flashlight
      const k3 = ss(s(3), s(3) + 2.4, t); carD.position.z = lerp(18, 4, k3); lightsOn(carD, t > s(3) - 0.3 && t < e(3) - 0.2); flash.intensity = t > s(3) + 2.6 && t < e(3) - 0.2 ? 60 : 0;
      // desk items by time
      letter.visible = t < s(6) || t > s(10); envs.forEach((m, i) => m.visible = t > s(4) + i * 0.6 || t < e(0));
      cipher1.visible = t > s(6) - 0.2 && t < s(8); cipher1s.visible = cipher2.visible = (t > s(8) - 0.1 && t < s(9)) || t > s(14) - 0.1;
      symbol.visible = t < s(1) || (t > s(5) && t < s(6) + 0.3) || t > s(10);
      const pk = ss(s(7), s(7) + 0.8, t); paper.visible = t > s(7) && t < s(8) - 0.1; paper.rotation.set(-Math.PI / 2, 0, (1 - pk) * 6); paper.scale.setScalar(0.3 + 0.7 * pk);
      laptop.visible = t > s(11) - 0.2 && t < s(13); scrL.intensity = laptop.visible ? 3 : 0;
      if (laptop.visible) drawScreen(ss(s(11) + 1.2, e(12) - 0.5, t));
      deskL.intensity = t > s(10) && t < s(11) ? 12 : 30;
      // San Francisco: police lights after the taxi
      police.forEach((l, i) => l.intensity = t > s(9) + 2.5 && t < s(10) ? (Math.sin(t * 12 + i * Math.PI) > 0 ? 40 : 0) : 0);

      // HUD
      if (t < s(2)) { ui.label('UNSOLVED'); ui.counter(t < s(1) ? 'ZODIAC' : '1968', 'red'); }
      else if (t < s(4)) { ui.label('VICTIMS'); ui.counter(t < s(3) + 2.6 ? (t < s(3) ? '2' : '2') : '3', 'red'); }
      else if (t < s(9)) { ui.label('LETTERS SENT'); ui.counter(String(Math.min(4, 1 + Math.floor((t - s(4)) / 4))), ''); }
      else if (t < s(10)) { ui.label('VICTIMS'); ui.counter(t > s(9) + 2.5 ? '5' : '4', 'red'); }
      else if (t < s(11)) { ui.label('CASE'); ui.counter('COLD'); }
      else if (t < s(13)) { const yrs = Math.round(lerp(0, 51, ss(s(11), s(11) + 2.5, t))); ui.label('YEARS LATER'); ui.counter(String(yrs), yrs >= 51 ? 'green' : ''); }
      else { ui.label('IDENTITY'); ui.counter('UNKNOWN', 'red'); }
      ui.pop(1 + 0.35 * [s(2), s(3) + 2.6, s(5), s(9) + 2.5, s(11) + 2.5, s(13)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(t >= e(0) - 0.4 ? 0.3 * Math.exp(-(t - (e(0) - 0.4)) * 4) : 0, t >= e(2) - 0.4 ? 0.4 * Math.exp(-(t - (e(2) - 0.4)) * 3) : 0, t >= s(3) + 2.6 ? 0.35 * Math.exp(-(t - (s(3) + 2.6)) * 3) : 0, t >= s(9) + 2.5 ? 0.35 * Math.exp(-(t - (s(9) + 2.5)) * 3) : 0));
      ui.set('black', t > e(2) - 0.4 && t < e(2) + 0.1 ? 1 : 0);
      ui.set('flash', Math.max(...[s(1), s(4), s(11)].map(c => t >= c && t < c + 0.25 ? 0.5 * (1 - (t - c) / 0.25) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, END, { brown: true, freq: 350, gain: 0.2, attack: 1, release: 0.5 });
    for (let t = 0.3; t < s(4); t += 0.8 + S.r() * 0.6) S.tone(t, 0.14, 4300, 4200, { gain: 0.01 });
    S.pad([49, 73.4], 0, END, 0.04, { type: 'sawtooth', lp: 300 });
    // typewriter in the hook
    for (let t = 0.3, i = 0; t < e(0) - 0.6; t += 0.11 + (i++ % 7 === 0 ? 0.25 : 0)) S.noise(t, t + 0.025, { type: 'bandpass', freq: 2400, q: 3, gain: 0.18, attack: 0.001, release: 0.02, send: 0.2 });
    S.hit(e(0) - 0.4, 0.55);
    // engine approaching, gravel, stop
    S.noise(s(2), e(2) - 0.4, { brown: true, type: 'lowpass', freq: 160, gain: 0.35, attack: 2, release: 0.3 }); S.tone(s(2), e(2) - s(2) - 0.4, 38, 30, { type: 'sawtooth', gain: 0.05, attack: 2 });
    S.cut(e(2) - 0.45, s(3) - 0.2); S.hit(e(2) - 0.4, 0.75);
    S.noise(s(3), s(3) + 2.4, { brown: true, freq: 160, gain: 0.3, attack: 0.6, release: 0.4 }); S.tone(s(3) + 2.6, 0.1, 1200, 1100, { gain: 0.05 }); S.hit(s(3) + 2.6, 0.55);
    // paper, letters
    [0, 0.6, 1.2].forEach(d => S.noise(s(4) + d, s(4) + d + 0.3, { type: 'bandpass', freq: 2600, q: 0.8, gain: 0.12, attack: 0.04, release: 0.2 }));
    S.hit(s(5) + 2.6, 0.45); S.whisper(s(5) + 2.4, 1.6, 0.12);
    S.heart(s(6), s(9), 82, 0.26);
    S.noise(s(7), s(7) + 0.8, { type: 'bandpass', freq: 1500, q: 1, gain: 0.2, attack: 0.05, sweepTo: 400 }); S.hit(s(7) + 0.6, 0.5);
    S.tone(s(8) + 0.3, 0.3, 880, 880, { gain: 0.05, to: S.fx }); S.tone(s(8) + 2.0, 0.8, 110, 90, { type: 'sawtooth', gain: 0.06, to: S.fx });
    // city at night, then sirens far away
    S.noise(s(9), s(10), { brown: true, freq: 600, gain: 0.15, attack: 0.5 }); for (let t = s(9) + 2.5; t < s(10); t += 1.2) S.tone(t, 1.2, 700, 950, { type: 'triangle', gain: 0.025, to: S.fx, send: 0.6 });
    S.hit(s(9) + 2.5, 0.5);
    S.cut(s(10), s(10) + 3.0);
    // 2020: laptop hum, keys, decoding chirps
    S.tone(s(11), e(12), 120, 120, { gain: 0.012 }); for (let t = s(11) + 0.3; t < e(11); t += 0.13) S.noise(t, t + 0.02, { type: 'bandpass', freq: 3500, q: 3, gain: 0.06, attack: 0.001, release: 0.015 });
    for (let i = 0; i < 12; i++) S.tone(s(11) + 1.2 + i * 0.4, 0.06, 1200 + i * 60, 1200 + i * 60, { gain: 0.03, to: S.fx });
    S.bells(s(11) + 2.5, [523.3, 659.3, 784], 0.12, 0.05); S.hit(s(12) + 1.2, 0.5);
    S.hit(s(13), 0.45); S.riser(s(14) - 0.3, END, 0.16); S.hit(END, 0.75);
  },
});
