// The story of the movie "Smile" (2022), retold with original blocky visuals. No death is shown.
import { boot, THREE, clamp, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, std, box as _box, person, textPlane } from '../shorts-lib/engine.js';
import { addFace, setFace } from '../shorts-lib/faces.js';

boot({
  title: 'The curse in <span class="red">Smile</span>',
  endHTML: `<div class="tag">MOVIE STORY</div>
    <div class="q">Would <span class="red">you</span> ever trust a smile again?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>YES</div><div><b>&#128172;</b>NEVER</div></div>
    <div class="fact">"Smile" (2022) grew out of director Parker Finn's short film "Laura Hasn't Slept".</div>
    <div class="follow">Follow for more scary stories</div>`,
  exposure: 1.2,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    scene.background = new THREE.Color('#050507'); scene.fog = new THREE.Fog('#060608', 5, 20);
    const hemi = new THREE.HemisphereLight('#c0c8d8', '#2a2620', 0.7); scene.add(hemi);
    const fill = new THREE.PointLight('#e8e0d8', 0.8, 5, 1.4); camera.add(fill); scene.add(camera);
    const r = rng(9);
    const seat = (p, y = 0) => { p.userData.legL.rotation.x = p.userData.legR.rotation.x = -Math.PI / 2; p.position.y = y - 0.42 * p.scale.y; };
    const P = (o, face) => { const p = person({ face: false, ...o }); addFace(p, face, o.skin); scene.add(p); return p; };

    // ================= OFFICE (origin) =================
    const wallT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#9aa29a'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 400; i++) g.fillRect(r() * w, r() * w, 3, 3); }, [3, 2]);
    const wallM = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.95 });
    const room = (cx, w, d, h, m, floorCol) => { box(w, 0.04, d, floorCol, cx, 0, 0); box(w, 0.04, d, '#d8d8d0', cx, h, 0);
      [[cx, -d / 2, 0, w], [cx, d / 2, Math.PI, w], [cx - w / 2, 0, Math.PI / 2, d], [cx + w / 2, 0, -Math.PI / 2, d]].forEach(([x, z, ry, ww]) => {
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(ww, h), m); pl.position.set(x, h / 2, z); pl.rotation.y = ry; scene.add(pl); }); };
    room(0, 5, 5, 2.7, wallM, '#5a4a3a');
    box(1.6, 0.06, 0.8, '#4a3020', 0, 0.75, -1.3); box(1.5, 0.7, 0.05, '#3a2418', 0, 0.37, -1.65);
    box(0.5, 0.35, 0.03, '#ddd', 0.45, 0.78, -1.25); box(0.25, 0.01, 0.3, '#f4f4f0', -0.4, 0.785, -1.2);
    const blinds = textPlane([''], { w: 1.4, h: 1.2, bg: '#c8ccc0' }); blinds.position.set(-1.2, 1.6, -2.48); scene.add(blinds);
    for (let i = 0; i < 12; i++) box(1.4, 0.02, 0.02, '#a8aca0', -1.2, 1.06 + i * 0.1, -2.46);
    const plant = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), std('#2a5a2a')); plant.position.set(2.0, 0.8, -2.0); scene.add(plant); box(0.3, 0.45, 0.3, '#8a5a3a', 2.0, 0.22, -2.0);
    // chairs
    box(0.6, 0.45, 0.6, '#3a3a4a', 0, 0.22, 0.65); box(0.6, 0.6, 0.12, '#3a3a4a', 0, 0.7, 0.95);
    const officeLight = new THREE.PointLight('#fff0d8', 7, 8, 1.3); officeLight.position.set(0, 2.5, -0.3); scene.add(officeLight);
    const rose = P({ shirt: '#2a4a6a', pants: '#2a2a3a', skin: '#e2c0a0', hair: '#3a2418', longHair: true, h: 0.98 }, 'normal');
    rose.position.set(0, 0, -2.0); seat(rose, 0.05);
    const laura = P({ shirt: '#9a9488', pants: '#3a3a3a', skin: '#e8ccb4', hair: '#7a5a3a', longHair: true, h: 0.96 }, 'scared');
    laura.rotation.y = Math.PI; laura.position.set(0, 0, 0.55); seat(laura, 0.05);
    const corner = P({ shirt: '#1a1a1a', pants: '#1a1a1a', skin: '#d0b8a8', hair: '#1a1a1a', h: 1.05 }, 'smile');
    corner.position.set(1.8, 0, 1.9); corner.rotation.y = Math.PI + 0.6;
    const tipped = box(0.6, 0.6, 0.12, '#3a3a4a', 0, 0.06, 0.95); tipped.rotation.x = -Math.PI / 2;

    // ================= ROSE'S HOUSE (x = 40) =================
    const HX = 40;
    const wall2 = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w) => { g.fillStyle = '#6a5a4a'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, w); g.stroke(); } }, [4, 2]), roughness: 0.95 });
    room(HX, 7, 6, 2.7, wall2, '#3a2a20');
    box(1.8, 0.06, 1.0, '#4a3020', HX, 0.75, -1.2);
    const houseLight = new THREE.PointLight('#ffd8a8', 6, 9, 1.3); houseLight.position.set(HX, 2.4, -0.8); scene.add(houseLight);
    const family = [[-0.7, -1.9, 0, '#8a3a3a', '#5a3a20', true], [0.7, -1.9, 0, '#3a5a3a', '#2a1a10', false], [-1.3, -1.0, Math.PI / 2, '#4a4a7a', '#6a4a2a', true], [1.3, -1.0, -Math.PI / 2, '#7a6a3a', '#1a1a1a', false]]
      .map(([x, z, ry, shirt, hair, lh]) => { const p = P({ shirt, pants: '#2a2a2a', skin: '#e0c0a0', hair, longHair: lh, h: 1.0 }, 'normal'); p.position.set(HX + x, 0, z); p.rotation.y = ry; return p; });
    const rose2 = P({ shirt: '#2a4a6a', pants: '#2a2a3a', skin: '#e2c0a0', hair: '#3a2418', longHair: true, h: 0.98 }, 'scared');
    rose2.position.set(HX, 0, 0.6); rose2.rotation.y = Math.PI;
    const tall = P({ shirt: '#0e0e10', pants: '#0e0e10', skin: '#cdb8a8', hair: '#0a0a0a', h: 1.45 }, 'smile'); tall.position.set(HX + 0.5, 0, 2.3); tall.rotation.y = Math.PI;
    const watcher = P({ shirt: '#5a4a3a', pants: '#2a2a2a', skin: '#e0c0a0', hair: '#2a1a10', h: 1.02 }, 'smile'); watcher.position.set(HX - 2.2, 0, -2.55); watcher.rotation.y = 0.4;
    const calendar = textPlane(['DAYS LEFT', '7  6  5  4', '3  2  1'], { w: 0.6, h: 0.7, px: 400, bg: '#efe8dc', fg: '#8a1010', font: 'bold 56px Arial' }); calendar.position.set(HX + 2.0, 1.6, -2.97); scene.add(calendar);
    const xs = []; for (let i = 0; i < 7; i++) { const xm = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.012), new THREE.MeshBasicMaterial({ color: '#111' })); xm.rotation.z = 0.7; xm.position.set(HX + 2.0 - 0.17 + (i % 4) * 0.11 + (i > 3 ? 0.06 : 0), 1.6 - (i > 3 ? 0.13 : 0), -2.96); scene.add(xm); xs.push(xm); }

    // ================= HALLWAY OF STRANGERS (x = 80) =================
    const CX = 80;
    box(2.4, 0.04, 16, '#4a4a48', CX, 0, -6); box(2.4, 0.04, 16, '#c8c8c0', CX, 2.7, -6);
    [-1.2, 1.2].forEach(sx => { const pl = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.7), wallM); pl.position.set(CX + sx, 1.35, -6); pl.rotation.y = -sx * Math.PI / 2 / 1.2; scene.add(pl); });
    const hallLights = [0, -4, -8, -12].map(z => { const l = new THREE.PointLight('#e8f0ff', 5, 6, 1.4); l.position.set(CX, 2.5, z); scene.add(l); return l; });
    const strangers = [[-0.8, -2], [0.85, -3.5], [-0.8, -5.5], [0.8, -7], [-0.75, -9]].map(([x, z], i) => {
      const p = P({ shirt: ['#5a5a5a', '#3a4a5a', '#6a4a3a', '#2a3a2a', '#4a3a4a'][i], pants: '#222', skin: '#ddbfa0', hair: '#2a2a2a', h: 0.98 + (i % 2) * 0.05 }, 'normal');
      p.position.set(CX + x, 0, z); p.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; return p; });

    // ================= THE CHAIN (x = 120) =================
    const VX = 120;
    box(14, 0.02, 6, '#0a0a0c', VX, 0, 0);
    const chain = []; for (let i = 0; i < 6; i++) { const p = P({ shirt: '#3a3a3a', pants: '#1a1a1a', skin: '#d8bca0', hair: '#1a1a1a', longHair: i % 2 === 0, h: 1.0 }, 'normal');
      p.position.set(VX - 5 + i * 2, 0, 0); p.rotation.y = 0.15; const sp = new THREE.SpotLight('#ffe8d0', 0, 6, 0.35, 0.6, 1.2); sp.position.set(VX - 5 + i * 2, 3.4, 1); sp.target = p; scene.add(sp); chain.push({ p, sp }); }

    // ---------- camera (look-at keys) ----------
    const lc = laura.position, rc = rose.position;
    const CAM = lookKeys([
      [0, 0.05, 1.05, -0.6, 0, 1.08, 0.55, 40], [e(0), 0.02, 1.08, -0.2, 0, 1.08, 0.55, 30],                                   // hook: a smile in the dark
      [s(1), 2.1, 1.9, 2.1, 0, 0.8, -0.8, 62], [e(1), 1.7, 1.8, 1.8, 0, 0.8, -0.8, 56],                                         // the movie
      [s(2), 2.3, 1.7, 2.2, 0, 0.9, -0.75, 66], [e(2), 2.1, 1.6, 1.9, 0, 0.95, -0.75, 62],                                    // Rose, patient
      [s(3), 0.25, 1.35, -1.6, 0, 1.12, 0.55, 40], [s(3) + 3.2, 0.25, 1.35, -1.5, 0.6, 1.2, 1.1, 54], [e(3), 0.2, 1.35, -1.5, 0.2, 1.15, 0.7, 40], // her face... the corner
      [s(4), 0.15, 1.3, -1.4, 0, 1.12, 0.55, 34], [e(4) + 0.6, 0.05, 1.22, -0.55, 0, 1.12, 0.55, 22],                           // she smiles
      [s(5) + 0.3, 1.6, 1.7, 2.0, 0, 0.6, -0.6, 58], [e(5), 1.2, 1.65, 1.6, 0, 0.8, -1.2, 50],                                   // empty chair, Rose frozen
      [s(6), CX, 1.6, 1.5, CX, 1.5, -6, 60], [e(6), CX, 1.6, -3.5, CX, 1.5, -10, 54],                                           // strangers
      [s(7), HX + 1.3, 1.6, 1.9, HX - 0.3, 1.35, -1.5, 60], [e(7), HX + 1.0, 1.55, 1.3, HX - 0.3, 1.45, -1.7, 50],                                        // family
      [s(8), VX - 6, 1.6, 6, VX - 4, 1.4, 0, 50], [e(8), VX + 6, 1.6, 6, VX + 4, 1.4, 0, 50],                                    // chain
      [s(9), HX + 1.4, 1.6, -1.6, HX + 2.0, 1.6, -3, 50], [e(9), HX + 1.75, 1.6, -2.2, HX + 2.0, 1.6, -3, 40],                   // calendar
      [s(10), VX + 3, 1.5, 4, VX + 4, 1.3, 0, 46], [e(10), VX + 3.5, 1.5, 3.2, VX + 5, 1.4, 0, 40],                              // the witness
      [s(11), HX, 1.55, -1.8, HX + 0.2, 1.3, 2.0, 62], [e(11), HX, 1.5, -1.3, HX + 0.3, 1.6, 2.2, 54],                           // the tall one behind her
      [s(12), HX + 0.6, 1.55, 1.9, HX - 2.2, 1.5, -2.55, 58], [e(12), HX + 0.4, 1.55, 1.6, HX - 2.2, 1.6, -2.55, 40],           // someone watching her
      [s(13), HX, 1.45, -0.8, HX, 1.55, 0.6, 40], [END, HX, 1.53, -0.05, HX, 1.55, 0.6, 24],                                    // Rose... smiles
    ]);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      pitch += 0.004 * Math.sin(t * 1.3); yaw += 0.004 * Math.sin(t * 0.9);
      const roll = kick(t, s(4) + 0.4, 0.025) + kick(t, s(5), 0.02) + kick(t, s(11) + 1.0, 0.02) + kick(t, END - 1.2, 0.02);
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();

      // office
      const lauraSmile = t < s(1) || (t > s(4) + 0.4 && t < s(5));
      setFace(laura, lauraSmile ? 'smile' : 'scared', '#e8ccb4');
      laura.visible = t < s(5) + 0.2; tipped.visible = t > s(5) + 0.2;
      laura.userData.head.rotation.y = t > s(3) && t < s(4) ? 0.25 * Math.sin(t * 2.5) : 0;
      laura.userData.head.rotation.x = lauraSmile ? -0.05 : 0.1;
      corner.visible = t > s(3) + 2.8 && t < s(3) + 4.2;
      setFace(rose, t > s(5) ? 'scared' : 'normal', '#e2c0a0');
      officeLight.intensity = t < s(1) ? 1.2 : t > s(4) && t < s(5) ? 7 * (Math.sin(t * 31) > -0.4 ? 1 : 0.3) : 7;

      // strangers turn their heads one by one and smile
      strangers.forEach((p, i) => { const k = ss(s(6) + 0.6 + i * 0.6, s(6) + 1.0 + i * 0.6, t); p.userData.head.rotation.y = (p.position.x < CX ? -1.3 : 1.3) * k; setFace(p, k > 0.5 ? 'smile' : 'normal', '#ddbfa0'); });
      hallLights.forEach((l, i) => l.intensity = 5 * (t > s(6) + 2 && i === 2 && Math.sin(t * 25) < -0.3 ? 0.1 : 1));
      // family: normal... then all smiling at her
      family.forEach((p, i) => { const sm = t > s(7) + 1.2 + i * 0.4 || t > s(11); setFace(p, sm ? 'smile' : 'normal', '#e0c0a0'); p.visible = t < s(9); });
      rose2.visible = t > s(7) - 0.5 && !(t > s(9) && t < s(11));
      tall.visible = t > s(11) + 0.8 && t < s(12);
      watcher.visible = t > s(12) + 0.6;
      setFace(rose2, t > END - 1.6 ? 'smile' : 'scared', '#e2c0a0');
      rose2.userData.head.rotation.x = t > END - 1.6 ? -0.08 : 0;
      xs.forEach((m, i) => m.visible = t > s(9) + 0.3 + i * 0.35);
      houseLight.intensity = t > s(11) ? 2.5 * (Math.sin(t * 19) > -0.7 ? 1 : 0.3) : 6;
      // the chain: each lit person turns into a smile, the light jumps to the next
      chain.forEach(({ p, sp }, i) => { const ti = s(8) + 0.2 + i * ((e(8) - s(8)) / 6); const on = t > ti && t < ti + 1.6 || (t > s(10) && (i === 4 || (i === 5 && t > s(10) + 1.8)));
        sp.intensity = on ? 90 : 8; setFace(p, (t > ti + 0.6 && t < s(10)) || (t > s(10) && i === 4) || (t > s(10) + 2.4 && i === 5) ? 'smile' : 'normal', '#d8bca0');
        p.userData.head.rotation.y = t > s(10) && i === 5 ? -0.8 : 0; });

      // HUD
      if (t < s(5)) { ui.label('THE MOVIE'); ui.counter('SMILE (2022)'); }
      else if (t < s(9)) { ui.label('SMILES SEEN'); ui.counter(String(t < s(6) ? 1 : t < s(7) ? 1 + Math.min(5, Math.floor((t - s(6)) / 0.6)) : t < s(8) ? 6 + Math.min(4, Math.floor((t - s(7) - 1.2) / 0.4) + 1) : 10 + Math.floor((t - s(8)) / ((e(8) - s(8)) / 6))), 'red'); }
      else { const d = Math.max(1, 7 - Math.floor(6 * (t - s(9)) / (s(13) - s(9)))); ui.label('DAYS LEFT'); ui.counter(String(d), 'red'); }
      ui.pop(1 + 0.3 * [s(4) + 0.4, s(5), s(9), s(11) + 0.8, END - 1.6].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(t >= s(4) + 0.4 ? 0.35 * Math.exp(-(t - (s(4) + 0.4)) * 3) : 0, t >= s(11) + 0.8 ? 0.35 * Math.exp(-(t - (s(11) + 0.8)) * 3) : 0, t >= END - 1.6 ? 0.35 * Math.exp(-(t - (END - 1.6)) * 3) : 0));
      ui.set('black', t > s(5) - 0.05 && t < s(5) + 0.3 ? 1 : 0);
      ui.set('flash', Math.max(...[s(1), s(6), s(8)].map(c => t >= c && t < c + 0.25 ? 0.5 * (1 - (t - c) / 0.25) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, END, { brown: true, freq: 300, gain: 0.2, attack: 1, release: 0.5 });
    S.tone(0, END, 60, 60, { gain: 0.02, attack: 2 });
    // hook: high glassy tone + whisper, hit
    S.tone(0, e(0), 1760, 1740, { type: 'sine', gain: 0.02, attack: 1.5, to: S.fx }); S.whisper(0.5, 2.5, 0.1); S.hit(e(0) - 0.3, 0.55);
    S.bells(s(1), [440, 0, 523.3, 0, 493.9], 0.3, 0.05);
    for (let t = s(2); t < s(4); t += 1) S.noise(t, t + 0.03, { type: 'highpass', freq: 3200, gain: 0.05, attack: 0.001, release: 0.02 });
    S.heart(s(3), s(4) + 0.4, 95, 0.3);
    S.whisper(s(3) + 2.8, 1.4, 0.14);
    // the smile: everything drops away to a ringing tone, then a hit
    S.cut(s(4) + 0.35, s(5) + 0.4); S.tone(s(4) + 0.4, s(5) - s(4) - 0.4, 2400, 2400, { gain: 0.03, to: S.ctx.destination, attack: 0.5 });
    S.hit(s(5) + 0.3, 0.7);
    S.pad([55, 58.3, 82.4], s(6), END, 0.045, { type: 'sawtooth', lp: 380 });
    for (let i = 0; i < 5; i++) S.tone(s(6) + 0.8 + i * 0.6, 0.3, 300 - i * 20, 150, { gain: 0.05, to: S.fx, send: 0.6 });
    for (let i = 0; i < 4; i++) S.tone(s(7) + 1.2 + i * 0.4, 0.4, 220 + i * 30, 120, { type: 'triangle', gain: 0.06, to: S.fx, send: 0.5 });
    for (let i = 0; i < 6; i++) S.hit(s(8) + 0.2 + i * ((e(8) - s(8)) / 6), 0.2);
    for (let i = 0; i < 7; i++) S.noise(s(9) + 0.3 + i * 0.35, s(9) + 0.4 + i * 0.35, { type: 'bandpass', freq: 2200, q: 2, gain: 0.12, attack: 0.005, release: 0.08 });
    S.heart(s(9), s(11), t => 80 + (t - s(9)) * 6, 0.32);
    S.hit(s(11) + 0.8, 0.6); S.whisper(s(11) + 0.6, 2, 0.14);
    S.riser(s(13), END - 1.6, 0.16); S.cut(END - 1.62, END - 0.1); S.hit(END - 0.1, 0.75);
  },
});
