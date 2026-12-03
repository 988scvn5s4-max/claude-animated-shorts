// True story (claims framed as claims): the Amityville house, 1974-1976.
import { boot, THREE, clamp, lerp, ss, sss, rng, kick, track, sortKeys, canvasTex, glow, std, box as _box, person, textPlane, particles } from '../shorts-lib/engine.js';

boot({
  title: 'The house that wanted them <span class="red">out</span>',
  endHTML: `<div class="tag">TRUE STORY?</div>
    <div class="q">Would you spend <span class="red">one night</span> there?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>YES</div><div><b>&#128172;</b>NEVER</div></div>
    <div class="fact">The DeFeo murders are real. What the Lutz family said happened after is still debated: hoax or not? Families who lived there later reported nothing unusual.</div>
    <div class="follow">Follow for more true stories</div>`,
  exposure: 1.25,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    scene.background = new THREE.Color('#070a14'); scene.fog = new THREE.Fog('#0a0e1a', 12, 60);
    const hemi = new THREE.HemisphereLight('#8090c0', '#20202a', 0.8); scene.add(hemi);
    const moon = new THREE.DirectionalLight('#9ab0ff', 0.9); moon.position.set(-8, 14, 12); scene.add(moon);
    const fill = new THREE.PointLight('#c0c8e0', 0.9, 6, 1.4); camera.add(fill); scene.add(camera);
    const r = rng(3);

    // ===================== EXTERIOR (house front at z=0, street at z ~ 14) =====================
    const grass = canvasTex(512, 512, (g, w) => { g.fillStyle = '#1e2a1a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 4000; i++) { const c = 25 + r() * 25; g.fillStyle = `rgb(${c},${c + 12},${c})`; g.fillRect(r() * w, r() * w, 2, 4); } }, [10, 10]);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: grass, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.z = 10; scene.add(ground);
    box(80, 0.02, 5, '#26262a', 0, 0.01, 16);  // street
    box(1.4, 0.03, 9, '#5a5a5a', 0, 0.02, 4.5);  // path to the door
    const shingle = canvasTex(256, 256, (g, w) => { g.fillStyle = '#7a6e60'; g.fillRect(0, 0, w, w); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) {
      const c = 95 + r() * 30; g.fillStyle = `rgb(${c},${c * 0.9 | 0},${c * 0.8 | 0})`; g.fillRect(x * 32 + (y % 2) * 16, y * 16, 30, 14); } }, [3, 3]);
    const sideM = new THREE.MeshStandardMaterial({ map: shingle, roughness: 0.9 });
    // gambrel profile extruded backwards
    const prof = new THREE.Shape(); prof.moveTo(-4, 0); prof.lineTo(4, 0); prof.lineTo(4, 4); prof.lineTo(2.7, 6.6); prof.lineTo(0, 7.6); prof.lineTo(-2.7, 6.6); prof.lineTo(-4, 4); prof.lineTo(-4, 0);
    const house = new THREE.Mesh(new THREE.ExtrudeGeometry(prof, { depth: 9, bevelEnabled: false }), sideM); house.position.z = -9; scene.add(house);
    box(8.6, 0.12, 0.25, '#e8e0d0', 0, 4.0, 0.05); // trim
    // the "eyes": two quarter-round windows in the gable
    const eyeM = new THREE.MeshBasicMaterial({ color: '#ffae4a' });
    const eyes = [1, -1].map(sx => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.25, 0); sh.absarc(0, 0, 1.25, 0, Math.PI / 2, false); sh.lineTo(0, 0);
      const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), eyeM); m.scale.set(sx, 1, 1); m.position.set(sx * 0.22, 4.75, 0.03); scene.add(m);
      const frame = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.34, 24, 1, 0, Math.PI / 2), std('#e8e0d0')); frame.scale.set(sx, 1, 1); frame.position.set(sx * 0.22, 4.75, 0.04); scene.add(frame);
      box(1.3, 0.1, 0.06, '#e8e0d0', sx * 0.87, 4.72, 0.05);
      const gl = glow('#ff9a3a', 2.6, 2.2, 0.5); gl.position.set(sx * 0.9, 5.2, 0.3); scene.add(gl); return { m, gl }; });
    // other windows, door, porch, lamp
    const winM = new THREE.MeshBasicMaterial({ color: '#2a2418' });
    [[-2.6, 2.7], [2.6, 2.7], [-2.6, 1.1], [2.6, 1.1], [-0.9, 2.7], [0.9, 2.7]].forEach(([x, y]) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), winM); w.position.set(x, y, 0.03); scene.add(w);
      box(1.05, 0.08, 0.08, '#e8e0d0', x, y + 0.6, 0.05); box(1.05, 0.08, 0.08, '#e8e0d0', x, y - 0.6, 0.05); box(0.08, 1.2, 0.08, '#e8e0d0', x, y, 0.05); });
    const doorLight = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ color: '#1a1410' })); doorLight.position.set(0, 1.05, 0.03); scene.add(doorLight);
    const door = box(1.0, 2.1, 0.06, '#2a1e16', 0, 1.05, 0.06); door.geometry.translate(0.5, 0, 0); door.position.x = -0.5;
    box(3.6, 0.1, 1.6, '#e8e0d0', 0, 2.5, 0.8); box(0.12, 2.5, 0.12, '#e8e0d0', -1.7, 1.25, 1.5); box(0.12, 2.5, 0.12, '#e8e0d0', 1.7, 1.25, 1.5);
    const facade = new THREE.SpotLight('#9ab0ff', 30, 30, 0.45, 0.5, 1.2); facade.position.set(3, 1, 12); facade.target.position.set(0, 4, 0); scene.add(facade, facade.target);
    const porch = new THREE.PointLight('#ffb060', 3, 6, 1.5); porch.position.set(0, 2.3, 1.0); scene.add(porch);
    const doorSpill = new THREE.PointLight('#ffc080', 0, 7, 1.3); doorSpill.position.set(0, 1.2, 0.8); scene.add(doorSpill);
    // neighbor houses (dark), trees, lamp post, boathouse feel
    [[-14, -2, 0.3], [14, -2, -0.3], [-26, 0, 0.2], [26, 0, -0.2]].forEach(([x, z, ry]) => { const g = new THREE.Group(); box(7, 4.5, 8, '#2a2a30', 0, 2.25, 0, g);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.6, 4), std('#1a1a1e')); roof.rotation.y = Math.PI / 4; roof.position.y = 5.8; roof.scale.z = 1.2; g.add(roof);
      g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); });
    for (let i = 0; i < 10; i++) { const x = (i % 2 ? 1 : -1) * (6 + r() * 4), z = -6 + r() * 14; const tr = new THREE.Group();
      box(0.3, 3, 0.3, '#2a1e16', 0, 1.5, 0, tr); const cn = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4, 7), std('#101a14')); cn.position.y = 4.5; tr.add(cn); tr.position.set(x, 0, z); scene.add(tr); }
    box(0.12, 4, 0.12, '#222', 4.6, 2, 13.5); const lampG = glow('#ffd8a0', 1.6, 1.6, 0.7); lampG.position.set(4.6, 4.05, 13.5); scene.add(lampG);
    const lamp = new THREE.PointLight('#ffd8a0', 6, 14, 1.3); lamp.position.set(4.6, 3.9, 13.5); scene.add(lamp);
    // price sign on the lawn
    const sign = new THREE.Group(); box(0.08, 1.1, 0.08, '#5a4030', 0, 0.55, 0, sign);
    const signP = textPlane(['FOR SALE', '$80,000'], { w: 1.1, h: 0.7, bg: '#e8e0d0', fg: '#8a1010', font: 'bold 92px Arial' }); signP.position.y = 1.3; sign.add(signP);
    const soldP = textPlane(['SOLD'], { w: 1.1, h: 0.3, bg: '#b01010', fg: '#fff', font: 'bold 120px Arial' }); soldP.position.set(0, 1.78, 0.01); sign.add(soldP);
    sign.position.set(2.6, 0, 6.5); sign.rotation.y = -0.25; scene.add(sign);
    const snow = particles(scene, { n: 1500, size: 0.06, color: '#dfe6ff', box: 30, height: 12, fall: 0.8, drift: 0.2, opacity: 0.9 });
    const boxes = [[-1.2, 2.2], [-1.6, 2.9], [1.3, 2.5]].map(([x, z]) => box(0.55, 0.4, 0.45, '#9a7a4a', x, 0.2, z));

    // ===================== INTERIOR ROOM (x = 40) =====================
    const IX = 40;
    const wp = canvasTex(256, 256, (g, w) => { g.fillStyle = '#5a5444'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(30,25,18,.35)'; g.lineWidth = 3;
      for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, w); g.stroke(); } }, [4, 2]);
    const wallM = new THREE.MeshStandardMaterial({ map: wp, roughness: 0.95 });
    const rm = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
    box(5.2, 0.04, 5.2, '#3a2a1e', IX, 0.0, 0); box(5.2, 0.04, 5.2, '#2a2a28', IX, 2.75, 0);
    rm(5.2, 2.8, IX, 1.4, -2.55, 0); rm(5.2, 2.8, IX - 2.55, 1.4, 0, Math.PI / 2); rm(5.2, 2.8, IX + 2.55, 1.4, 0, -Math.PI / 2); rm(5.2, 2.8, IX, 1.4, 2.55, Math.PI);
    // window with snow outside
    const winOut = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshBasicMaterial({ color: '#1a2440' })); winOut.position.set(IX - 0.5, 1.55, -2.53); scene.add(winOut);
    box(1.2, 0.06, 0.06, '#d8d0c0', IX - 0.5, 1.55, -2.5); box(0.06, 1.4, 0.06, '#d8d0c0', IX - 0.5, 1.55, -2.5);
    const winSnow = particles(scene, { n: 300, size: 0.03, color: '#fff', box: 1.1, height: 1.3, fall: 0.4, drift: 0.05, seed: 5 });
    // bed, nightstand, clock on the wall
    box(1.6, 0.45, 2.1, '#3a2a20', IX + 1.4, 0.23, -1.4); box(1.55, 0.15, 2.0, '#b8b0a0', IX + 1.4, 0.52, -1.4); box(1.6, 0.9, 0.08, '#3a2a20', IX + 1.4, 0.55, -2.48);
    const lump = box(1.3, 0.22, 1.4, '#5a4a6a', IX + 1.4, 0.66, -1.1);
    const clockTex = canvasTex(256, 256, (g) => { g.fillStyle = '#efe8d8'; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill(); g.lineWidth = 10; g.strokeStyle = '#3a2a1a'; g.stroke();
      g.fillStyle = '#222'; g.font = 'bold 28px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(String(i), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); }
      const hand = (a, len, w) => { g.lineWidth = w; g.strokeStyle = '#111'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * len, 128 + Math.sin(a) * len); g.stroke(); };
      hand((3.25 / 12) * Math.PI * 2 - Math.PI / 2, 55, 9); hand((15 / 60) * Math.PI * 2 - Math.PI / 2, 85, 6); });
    const clock = new THREE.Mesh(new THREE.CircleGeometry(0.32, 40), new THREE.MeshBasicMaterial({ map: clockTex, color: '#b8c0d8' })); clock.rotation.y = Math.PI / 2; clock.position.set(IX - 2.52, 1.9, -0.6); scene.add(clock);
    const clockGlow = new THREE.PointLight('#c0d0ff', 0, 2, 1.5); clockGlow.position.set(IX - 2.1, 1.9, -0.6); scene.add(clockGlow);
    const roomLight = new THREE.PointLight('#ffd8a0', 4, 8, 1.4); roomLight.position.set(IX, 2.4, 0.5); scene.add(roomLight);
    const cross = new THREE.Group(); box(0.05, 0.36, 0.03, '#3a2210', 0, 0, 0, cross); box(0.22, 0.05, 0.03, '#3a2210', 0, 0.08, 0, cross); cross.position.set(IX + 1.4, 1.7, -2.5); scene.add(cross);
    // the priest (s5), seen from behind, lifting a cross
    const priest = person({ shirt: '#121214', pants: '#121214', skin: '#d0a888', hair: '#4a4a4a', longHair: true, coat: true, h: 1.02 });
    box(0.06, 0.25, 0.03, '#d8c890', 0, -0.68, 0.06, priest.userData.armR); priest.userData.armR.rotation.x = -2.2;
    priest.position.set(IX - 0.3, 0, 0.2); priest.rotation.y = Math.PI; scene.add(priest);
    // flies
    const NF = 500, flyBase = new Float32Array(NF * 4).map(() => r());
    const flyGeo = new THREE.BufferGeometry(); flyGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NF * 3), 3));
    const flies = new THREE.Points(flyGeo, new THREE.PointsMaterial({ color: '#050505', size: 0.028 })); flies.frustumCulled = false; scene.add(flies);
    // green slime drips
    const slimeTex = canvasTex(256, 512, (g) => { g.clearRect(0, 0, 256, 512);
      for (let i = 0; i < 14; i++) { const x = r() * 240 + 8, len = 150 + r() * 360, w = 6 + r() * 14; const gr = g.createLinearGradient(0, 0, 0, len);
        gr.addColorStop(0, 'rgba(90,170,40,.95)'); gr.addColorStop(1, 'rgba(60,130,20,.7)'); g.fillStyle = gr; g.fillRect(x, 0, w, len); g.beginPath(); g.arc(x + w / 2, len, w * 0.8, 0, Math.PI * 2); g.fill(); } });
    slimeTex.wrapS = slimeTex.wrapT = THREE.ClampToEdgeWrapping;
    const slime = [[IX + 0.2, -2.52, 0], [IX - 2.52, 0.9, Math.PI / 2], [IX - 1.4, -2.52, 0]].map(([x, z, ry]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.4), new THREE.MeshStandardMaterial({ map: slimeTex, transparent: true, roughness: 0.15, metalness: 0.2, emissive: '#2a5010', emissiveIntensity: 0.4 }));
      m.geometry.translate(0, -1.2, 0); m.position.set(x, 2.74, z); m.rotation.y = ry; scene.add(m); return m; });

    // ===================== HALLWAY (x = 70): the night of the murders =====================
    const HX = 70;
    box(1.8, 0.04, 11, '#2a2018', HX, 0, -5); box(1.8, 0.04, 11, '#1a1a1a', HX, 2.6, -5);
    const hw1 = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.6), wallM); hw1.rotation.y = Math.PI / 2; hw1.position.set(HX - 0.9, 1.3, -5); scene.add(hw1);
    const hw2 = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.6), wallM); hw2.rotation.y = -Math.PI / 2; hw2.position.set(HX + 0.9, 1.3, -5); scene.add(hw2);
    box(1.8, 2.6, 0.1, '#3a3428', HX, 1.3, -10.5);
    const hallFlashes = [];
    [[-1, -2.4], [1, -4.2], [-1, -6.0], [1, -7.8]].forEach(([sx, z]) => { box(0.06, 2.05, 0.9, '#3a2618', HX + sx * 0.87, 1.03, z);
      const fl = new THREE.PointLight('#fff2d0', 0, 5, 1.2); fl.position.set(HX + sx * 0.5, 1.4, z); scene.add(fl); hallFlashes.push(fl); });
    const hallMoon = new THREE.PointLight('#8aa0ff', 1.2, 9, 1.3); hallMoon.position.set(HX, 2.2, -9.8); scene.add(hallMoon);
    const portrait = textPlane([''], { w: 0.5, h: 0.6, bg: '#2a2620' }); portrait.rotation.y = Math.PI / 2; portrait.position.set(HX - 0.88, 1.6, -3.3); scene.add(portrait);

    // ===================== POLYGRAPH (x = 110) =====================
    const PX = 110;
    box(2.2, 0.06, 1.2, '#3a2a1e', PX, 0.76, 0); const desk = new THREE.PointLight('#ffe0b0', 5, 4, 1.4); desk.position.set(PX, 1.6, 0.1); scene.add(desk);
    const pgC = document.createElement('canvas'); pgC.width = 1024; pgC.height = 384; const pg = pgC.getContext('2d');
    const pgTex = new THREE.CanvasTexture(pgC); pgTex.colorSpace = THREE.SRGBColorSpace;
    const pgPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.68), new THREE.MeshStandardMaterial({ map: pgTex, roughness: 0.9 })); pgPlane.rotation.x = -Math.PI / 2; pgPlane.position.set(PX, 0.80, 0); scene.add(pgPlane);
    let pgKey = -1;
    function drawPoly(t, stamp) { const k = Math.floor(t * 30) + (stamp ? 10000 : 0); if (k === pgKey) return; pgKey = k;
      pg.fillStyle = '#ece4d2'; pg.fillRect(0, 0, 1024, 384); pg.strokeStyle = 'rgba(160,60,60,.25)'; pg.lineWidth = 1;
      for (let x = 0; x < 1024; x += 32) { pg.beginPath(); pg.moveTo(x - (t * 80) % 32, 0); pg.lineTo(x - (t * 80) % 32, 384); pg.stroke(); }
      [[90, 18, 3.1, '#1a2a8a'], [190, 10, 7.3, '#8a1a1a'], [290, 26, 1.7, '#1a1a1a']].forEach(([y0, amp, fq, col]) => { pg.strokeStyle = col; pg.lineWidth = 3; pg.beginPath();
        for (let x = 0; x <= 1024; x += 4) { const u = (x + t * 80) / 60; const y = y0 + amp * Math.sin(u * fq * 0.5) * (0.7 + 0.3 * Math.sin(u * 0.37)) + 3 * Math.sin(u * 9.1); x ? pg.lineTo(x, y) : pg.moveTo(x, y); } pg.stroke(); });
      if (stamp) { pg.save(); pg.translate(760, 210); pg.rotate(-0.18); pg.strokeStyle = '#c01010'; pg.lineWidth = 10; pg.strokeRect(-150, -48, 300, 96);
        pg.fillStyle = '#c01010'; pg.font = 'bold 72px Arial'; pg.textAlign = 'center'; pg.textBaseline = 'middle'; pg.fillText('PASSED', 0, 4); pg.restore(); }
      pg.fillStyle = '#333'; pg.font = 'bold 26px monospace'; pg.fillText('POLYGRAPH  -  G. LUTZ  -  1979', 20, 370); pgTex.needsUpdate = true; }

    // --- camera ---
    const CAM = sortKeys([
      [0, 0, 1.7, 15, 0, 0.16, 58], [e(0), 0, 1.8, 11.5, 0, 0.2, 52],                                              // hook: the eyes
      [s(1), -6, 2.2, 15.5, -0.35, 0.12, 60], [e(1), -4.5, 2.0, 13.5, -0.3, 0.12, 56],                               // Amityville 1974
      [s(2), HX, 1.6, 0.6, 0, -0.02, 62], [e(2), HX, 1.6, -3.2, 0, -0.04, 56],                                       // hallway: the shots
      [s(3), 12, 1.7, 15.5, 0.65, 0.08, 56], [e(3), 10, 1.7, 15, 0.6, 0.1, 50],                                     // the neighbors
      [s(4), 4.5, 1.6, 10.8, 0.44, -0.05, 62], [s(4) + 2.3, 3.5, 1.45, 9.0, 0.36, -0.06, 56], [e(4), 3.4, 1.45, 8.8, 0.34, -0.06, 52], // sign, price
      [s(5), IX + 1.0, 1.6, 2.35, 0.5, 0.02, 66], [e(5), IX + 0.9, 1.6, 1.9, 0.52, 0.05, 58],                        // priest blesses
      [s(6), IX + 0.8, 1.6, 1.8, 0.35, 0.0, 64], [e(6), IX + 0.3, 1.55, 0.4, 0.5, 0.05, 56],                         // flies, snow outside
      [s(7), IX - 0.6, 1.5, 0.8, 0.88, 0.12, 60], [s(7) + 0.8, IX - 1.0, 1.7, -0.3, 1.4, 0.06, 50], [e(7), IX - 1.5, 1.85, -0.6, Math.PI / 2, 0.02, 52], // 3:15
      [s(8), HX, 1.6, -3.4, 0, -0.02, 56], [e(8), HX, 1.6, -5.2, 0, -0.03, 48],                                       // the time of the murders
      [s(9), IX - 0.4, 1.5, 1.8, 0.1, 0.18, 66], [e(9), IX - 0.4, 1.4, 0.6, 0.15, 0.12, 56],                         // slime
      [s(10), 0, 1.6, 3.0, 0, 0.05, 64], [e(10), 0, 1.9, 13.5, 0, 0.12, 60],                                         // they run (camera backs away)
      [s(11), PX, 2.3, 1.1, 0, -1.1, 54], [e(11), PX + 0.1, 2.1, 0.8, 0, -1.2, 50],                               // polygraph
      [s(12), 0, 1.7, 15, 0, 0.18, 56], [END, 0, 2.6, 7.5, 0, 0.32, 44],                                             // one night?
    ]);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const running = t > s(10) && t < e(10) ? 1 : 0;
      y += running * 0.05 * Math.abs(Math.sin(t * 10)); yaw += 0.006 * Math.sin(t * 0.9) + running * 0.03 * Math.sin(t * 5);
      pitch += 0.005 * Math.sin(t * 1.3);
      const shots = [0, 0.55, 1.1, 1.6, 2.05, 2.5].map(d => s(2) + 0.5 + d);
      const roll = shots.reduce((a, c) => a + kick(t, c, 0.012), 0) + kick(t, s(5) + 2.8, 0.03) + kick(t, s(8), 0.02);
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();

      // eyes breathe / flicker; at the end they "look" at you
      const eyeI = 0.75 + 0.25 * Math.sin(t * 1.7) * Math.sin(t * 0.7) + (t > s(12) ? 0.3 * (Math.sin(t * 23) > 0.7 ? -1 : 0.3) : 0);
      eyes.forEach(o => { o.m.material.color.setRGB(1 * eyeI, 0.68 * eyeI, 0.29 * eyeI); o.gl.material.opacity = 0.5 * eyeI; });
      // winter after the move
      const winter = t > s(4) + 1;
      snow.visible = winter; if (winter) snow.userData.update(t, camera.position.x, camera.position.z - 6, 0);
      winSnow.userData.update(t, IX - 0.5, -2.9, 0.9);
      sign.visible = t > s(4) - 0.5 && t < s(10); soldP.visible = t > s(4) + 2.3;
      boxes.forEach(b => b.visible = t > s(10));
      // door wide open at the escape
      const open = ss(s(10), s(10) + 0.5, t); door.rotation.y = -1.7 * open; doorSpill.intensity = 5 * open; doorLight.material.color.set(open > 0 ? '#ffcc88' : '#1a1410');

      // hallway: shots = flashes behind the doors (nothing shown)
      hallFlashes.forEach((fl, i) => { let v = 0; shots.forEach((c, k) => { if (k % 4 === i && t > c && t < c + 0.09) v = 25; }); fl.intensity = v; });
      if (t > s(8) && t < e(8)) hallFlashes.forEach((fl, i) => fl.intensity = (t > s(8) + 0.4 + i * 0.35 && t < s(8) + 0.47 + i * 0.35) ? 18 : 0);

      // room
      priest.visible = t > s(5) - 0.2 && t < e(5) + 0.3;
      roomLight.intensity = t > s(7) && t < e(7) ? 0.4 : 4 * (t > s(9) ? 0.7 + 0.3 * (Math.sin(t * 17) > -0.6 ? 1 : 0) : 1);
      clockGlow.intensity = t > s(7) && t < e(7) ? 2.5 : 0;
      const fliesOn = t > s(6) - 0.3 && t < e(6) + 0.6; flies.visible = fliesOn;
      if (fliesOn) { const a = flyGeo.attributes.position.array, k = ss(s(6) - 0.3, s(6) + 1.2, t);
        for (let i = 0; i < NF; i++) { const b = i * 4, n = i < NF * k ? 1 : 0;
          a[i * 3] = IX - 0.4 + Math.sin(t * (2 + flyBase[b] * 3) + i) * (0.5 + flyBase[b + 1] * 1.6) * n + (n ? 0 : 99);
          a[i * 3 + 1] = 1.5 + Math.sin(t * (3 + flyBase[b + 2] * 4) + i * 1.3) * 0.7 + Math.sin(t * 13 + i) * 0.05;
          a[i * 3 + 2] = -1.2 + Math.cos(t * (2 + flyBase[b + 3] * 3) + i * 0.7) * (0.5 + flyBase[b + 2] * 1.2); }
        flyGeo.attributes.position.needsUpdate = true; }
      slime.forEach((m, i) => { const g = ss(s(9) - 0.2 + i * 0.3, e(9) + 0.5, t); m.scale.y = Math.max(0.001, g); m.visible = t > s(9) - 0.2 && t < e(9) + 1; });
      drawPoly(t, t > s(11) + 1.9);
      lamp.intensity = 6 * (t > s(12) ? (Math.sin(t * 29) > -0.5 ? 1 : 0.1) : 1);

      // HUD
      if (t < s(1)) { ui.label('AMITYVILLE'); ui.counter('112 OCEAN AVE'); }
      else if (t < s(3)) { ui.label('NOVEMBER'); ui.counter('1974', 'red'); }
      else if (t < s(4)) { ui.label('VICTIMS'); ui.counter('6', 'red'); }
      else if (t < s(5)) { ui.label('PRICE'); ui.counter('$80,000'); }
      else if (t < s(7) || (t > e(8) && t < s(11))) { const d = t < s(6) ? 1 : t < s(7) ? 9 : t < s(10) ? 21 : 28; ui.label('DAY IN THE HOUSE'); ui.counter(String(d), d >= 28 ? 'red' : ''); }
      else if (t < s(11)) { ui.label('EVERY NIGHT'); ui.counter('3:15 AM', 'red'); }
      else if (t < s(12)) { ui.label('LIE DETECTOR'); ui.counter(t > s(11) + 1.9 ? 'PASSED' : '...', t > s(11) + 1.9 ? 'green' : ''); }
      else { ui.label('YOUR NIGHT'); ui.counter('1', 'red'); }
      ui.pop(1 + 0.35 * [s(1), s(3), s(4), s(7), s(10), s(11) + 1.9, s(12)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));

      ui.set('redflash', Math.max(t >= e(0) - 0.4 ? 0.4 * Math.exp(-(t - (e(0) - 0.4)) * 4) : 0, t >= s(5) + 2.8 ? 0.45 * Math.exp(-(t - (s(5) + 2.8)) * 3) : 0, t >= s(8) ? 0.3 * Math.exp(-(t - s(8)) * 3) : 0));
      ui.set('flash', Math.max(...[s(1), s(3), s(4), s(9), s(11), s(12)].map(c => t >= c && t < c + 0.25 ? 0.55 * (1 - (t - c) / 0.25) : 0)));
      ui.set('tint', t > s(9) && t < e(9) + 0.5 ? 0.25 : 0);
    };
  },
  sfx(S, { s, e, END }) {
    // night: wind, crickets far away (exterior), house hum (interior)
    S.noise(0, END, { brown: true, freq: 420, gain: 0.25, attack: 1, release: 0.5 });
    S.noise(0, END, { type: 'bandpass', freq: 500, q: 0.5, gain: 0.06, attack: 2, sweepTo: 800 });
    S.pad([55, 82.4, 103.8], 0, s(1) + 1, 0.05, { type: 'sawtooth', lp: 350 }); S.whisper(0.6, 2.2, 0.12); S.hit(e(0) - 0.4, 0.6);
    S.hit(s(1), 0.3);
    // the shots: muffled thumps behind doors (no gunshot crack), a clock ticking in the silence
    [0, 0.55, 1.1, 1.6, 2.05, 2.5].forEach(d => { const t = s(2) + 0.5 + d; S.tone(t, 0.5, 80, 35, { gain: 0.5, to: S.fx, send: 0.6 }); S.noise(t, t + 0.25, { brown: true, freq: 250, gain: 0.35, attack: 0.002, release: 0.2, to: S.fx }); });
    S.muffle(s(2), e(2), 1200);
    for (let t = s(3); t < e(3); t += 1) S.noise(t, t + 0.03, { type: 'highpass', freq: 3000, gain: 0.07, attack: 0.001, release: 0.02 });
    S.cut(s(3), e(3) - 0.3);
    // move in: hopeful, slightly detuned music box
    S.bells(s(4), [523.3, 659.3, 784, 659.3, 523.3, 0, 493.9], 0.38, 0.06);
    S.hit(s(4) + 2.3, 0.35);
    // priest: "get out" as a deep distorted voice under the narration
    { const c = S.ctx, a = s(5) + 2.7, b = a + 0.9; ['GET', 'OUT'].forEach((w, i) => { const o = c.createOscillator(); o.type = 'sawtooth'; const t0 = a + i * 0.45;
      o.frequency.setValueAtTime(70 - i * 8, S.at(t0)); o.frequency.linearRampToValueAtTime(55 - i * 8, S.at(t0 + 0.4));
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3; bp.frequency.setValueAtTime(i ? 500 : 700, S.at(t0)); bp.frequency.linearRampToValueAtTime(i ? 350 : 450, S.at(t0 + 0.4));
      const g = c.createGain(); g.gain.setValueAtTime(0, S.at(t0)); g.gain.linearRampToValueAtTime(0.35, S.at(t0 + 0.05)); g.gain.linearRampToValueAtTime(0, S.at(t0 + 0.4));
      o.connect(bp); bp.connect(g); g.connect(S.fx); const sg = c.createGain(); sg.gain.value = 1; g.connect(sg); sg.connect(S.verb); o.start(S.at(t0)); o.stop(S.at(t0 + 0.45)); }); }
    S.hit(s(5) + 2.8, 0.6); S.pad([49, 51.9], s(5), e(9), 0.05, { type: 'sawtooth', lp: 260 });
    // flies: buzzing swarm
    for (let i = 0; i < 6; i++) { const f = 180 + i * 37; S.tone(s(6) - 0.3, e(6) - s(6) + 0.9, f, f * 1.05, { type: 'sawtooth', gain: 0.012, attack: 0.8 }); }
    S.noise(s(6) - 0.3, e(6) + 0.6, { type: 'bandpass', freq: 220, q: 6, gain: 0.12, attack: 0.8, release: 0.4 });
    // 3:15: clock ticks loud, then hallway sting
    for (let t = s(7); t < e(8); t += 0.5) S.noise(t, t + 0.03, { type: 'bandpass', freq: 2500, q: 2, gain: 0.18, attack: 0.001, release: 0.02, send: 0.3 });
    S.heart(s(7) + 0.3, e(8), 90, 0.35); S.hit(s(8), 0.55); S.whisper(s(8) + 0.2, 1.5, 0.12);
    // slime: wet, squelchy low noise
    S.noise(s(9), e(9) + 0.6, { brown: true, type: 'bandpass', freq: 160, q: 4, gain: 0.35, attack: 0.5, rate: 0.6 });
    [0.4, 1.1, 1.7].forEach(d => S.tone(s(9) + d, 0.25, 400, 120, { gain: 0.08 }));
    // run: steps, door slam, car
    for (let t = s(10) + 0.2; t < e(10); t += 0.28) S.step(t, 'other', 0.35);
    S.creak(s(10), 0.5, 0.2, 340); S.riser(s(10), e(10), 0.12);
    // polygraph: pen scratches, stamp
    S.noise(s(11), e(11), { type: 'bandpass', freq: 3800, q: 2, gain: 0.05, attack: 0.2 });
    S.tone(s(11) + 1.9, 0.2, 140, 60, { gain: 0.5 }); S.noise(s(11) + 1.9, s(11) + 2.0, { brown: true, gain: 0.4, attack: 0.001, release: 0.08 });
    // the question: everything stops, then a hit
    S.pad([65.4, 69.3, 98], s(12), END + 2, 0.05, { type: 'sawtooth', lp: 400 }); S.riser(s(12), END, 0.18); S.hit(END, 0.7);
  },
});
