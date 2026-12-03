// Internet legend / creepypasta: the Backrooms. Endless yellow rooms, humming lights, something else walking.
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, std, box as _box, person, walkPose } from '../shorts-lib/engine.js';

boot({
  title: 'The <span class="red">Backrooms</span>',
  endHTML: `<div class="tag">INTERNET LEGEND</div>
    <div class="q">Go <span class="red">deeper</span>... or stay?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>GO DEEPER</div><div><b>&#128172;</b>STAY</div></div>
    <div class="fact">The Backrooms began in 2019 as one photo of an empty yellow office room posted online. Everything else was made up by the internet.</div>
    <div class="follow">Follow for more legends</div>`,
  exposure: 1.05,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    const YEL = new THREE.Color('#8a7c42'), GREY = new THREE.Color('#9aa0a8'), DARK = new THREE.Color('#1a160a');
    scene.background = YEL.clone(); scene.fog = new THREE.Fog(YEL.clone(), 6, 48);
    const hemi = new THREE.HemisphereLight('#fff2b8', '#6a5a28', 1.0); scene.add(hemi);
    const camL = new THREE.PointLight('#fff0b0', 1.2, 14, 1.2); scene.add(camL);
    scene.add(camera); const r = rng(2019);

    // ---------- textures ----------
    const wallT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c9b560'; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(120,100,30,.18)'; g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(150,130,50,.25)';
        for (let y = 0; y < h; y += 24) { g.beginPath(); g.moveTo(x + 8, y); g.lineTo(x + 16, y + 10); g.lineTo(x + 24, y); g.lineTo(x + 24, y + 4); g.lineTo(x + 16, y + 14); g.lineTo(x + 8, y + 4); g.fill(); } }
      for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(90,70,20,.08)'; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 40, 30 + Math.random() * 60, 0, 0, 7); g.fill(); } }, [1, 1]);
    const carpetT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#a2924e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${90 + Math.random() * 60},${80 + Math.random() * 50},30,.35)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(60,50,20,.25)'; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 30, 14 + Math.random() * 20, Math.random() * 3, 0, 7); g.fill(); } }, [60, 60]);
    const ceilT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d8d0a8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a89c70'; g.lineWidth = 4; for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); }
      for (let i = 0; i < 600; i++) { g.fillStyle = 'rgba(120,110,80,.3)'; g.fillRect(Math.random() * w, Math.random() * h, 1, 1); } }, [100, 30]);
    const wallM = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.95 });

    // ---------- the endless corridor (x 0..200), side rooms at openings ----------
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(225, 60), new THREE.MeshStandardMaterial({ map: carpetT, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.set(87.5, 0, 0); scene.add(floor);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(260, 60), new THREE.MeshStandardMaterial({ map: ceilT, roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(100, 2.8, 0); scene.add(ceil);
    const wmC = {}; const wm = (len, h) => { const k = Math.round(len) + '_' + h; if (!wmC[k]) { const tx = wallT.clone(); tx.needsUpdate = true; tx.repeat.set(Math.max(1, Math.round(len / 2.4)), h / 2.8); wmC[k] = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95 }); } return wmC[k]; };
    const wall = (x1, x2, z, h = 2.8, y0 = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, h, 0.2), wm(x2 - x1, h)); m.position.set((x1 + x2) / 2, y0 + h / 2, z); scene.add(m); return m; };
    const wallZ = (z1, z2, x, h = 2.8, y0 = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, h, z2 - z1), wm(z2 - z1, h)); m.position.set(x, y0 + h / 2, (z1 + z2) / 2); scene.add(m); return m; };
    const OPEN = { '-1': [9, 25, 40, 58, 74, 96, 133, 160, 182], '1': [14, 31, 49, 66, 88, 121, 145, 172, 190] };
    [-1, 1].forEach(sg => { const op = OPEN[sg]; let x0 = -12; op.forEach(x => { wall(x0, x - 0.9, sg * 1.6); x0 = x + 0.9;
        wallZ(sg > 0 ? 1.6 : -9, sg > 0 ? 9 : -1.6, x - 0.9 - 3 * r()); wallZ(sg > 0 ? 1.6 : -9, sg > 0 ? 9 : -1.6, x + 0.9 + 3 * r()); wall(x - 6, x + 6, sg * 9);
        const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ color: '#fff8d8' })); p.rotation.x = Math.PI / 2; p.position.set(x, 2.78, sg * 5); scene.add(p); });
      wall(x0, 200, sg * 1.6); wall(200, 216, sg * 1.6, 9.8, -7); });
    wallZ(-1.6, 1.6, -12); wallZ(-1.6, 1.6, 216, 9.8, -7);
    const panels = []; for (let x = -10; x < 214; x += 3.6) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ color: '#fff8d8' })); p.rotation.x = Math.PI / 2; p.position.set(x, 2.78, 0); scene.add(p); panels.push(p); }
    // stairs down at the end (x 200+)
    const floorEnd = new THREE.Mesh(new THREE.PlaneGeometry(16, 3.2), std('#2a2414')); floorEnd.rotation.x = -Math.PI / 2; floorEnd.position.set(208, -7, 0); scene.add(floorEnd);
    for (let i = 0; i < 24; i++) box(0.32, 0.22, 3.0, '#6a5e34', 200.2 + i * 0.32, -0.11 - i * 0.22, 0);
    const redL = new THREE.PointLight('#ff3020', 3, 10, 1.4); redL.position.set(209, -5.5, 0); scene.add(redL); const redG = glow('#ff3020', 2, 2, 0.6); redG.position.set(212, -5.6, 0); scene.add(redG);
    // backpack + flashlight left behind
    const bag = new THREE.Group(); box(0.45, 0.55, 0.25, '#3a5a8a', 0, 0.28, 0, bag); box(0.38, 0.2, 0.08, '#2a4a7a', 0, 0.2, 0.16, bag); bag.position.set(195, 0, 0.9); bag.rotation.set(0, 0.6, -1.4); scene.add(bag);
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.28, 12), std('#1a1a1a')); fl.rotation.z = Math.PI / 2; fl.position.set(194.4, 0.05, -0.2); fl.rotation.y = 0.4; scene.add(fl);
    const beam = new THREE.SpotLight('#fff8e0', 8, 8, 0.35, 0.6, 1.3); beam.position.set(194.6, 0.06, -0.25); beam.target.position.set(197.5, 0, -1.2); scene.add(beam, beam.target);
    const flG = glow('#fff8e0', 0.25, 0.25, 0.9); flG.position.set(194.57, 0.06, -0.26); scene.add(flG);
    // the entity
    const ent = person({ shirt: '#050505', pants: '#050505', skin: '#050505', hair: '#050505', h: 1.38, face: false, shoes: '#050505' }); ent.scale.x = 1.0; scene.add(ent);
    ent.userData.armL.scale.y = ent.userData.armR.scale.y = 1.5; const eyes = [-0.05, 0.05].map(x => { const g = glow('#f0f0e0', 0.08, 0.08, 0.9); g.position.set(x, 0.18, 0.15); ent.userData.head.add(g); return g; });

    // ---------- the normal world (x -100): an office hallway ----------
    const O = -100; const ofl = new THREE.Mesh(new THREE.PlaneGeometry(40, 3.2), std('#3a4a6a')); ofl.rotation.x = -Math.PI / 2; ofl.position.set(O, 0.005, 0); scene.add(ofl);
    [-1.6, 1.6].forEach(z => box(40, 2.8, 0.2, '#d8dcdc', O, 1.4, z)); box(40, 0.1, 3.4, '#e8eaea', O, 2.85, 0);
    for (let x = O - 18; x < O + 20; x += 5) { const d = box(1, 2.1, 0.05, '#8a6a4a', x, 1.05, 1.5); const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); pl.rotation.x = Math.PI / 2; pl.position.set(x + 2.5, 2.79, 0); scene.add(pl); }
    box(0.6, 0.8, 0.05, '#c8a050', O + 3, 1.5, -1.48); box(0.5, 0.4, 0.05, '#e0e0e0', O + 7, 1.6, -1.48);

    // ---------- camera ----------
    const G = s(2) + 2.4;                                                                           // the glitch
    const K = [
      [0, 0, 1.6, 0, 8, 1.6, 0, 60], [e(0), 6, 1.6, 0, 14, 1.6, 0, 60],
      [s(1), 7, 1.6, 0, 9, 1.6, -6, 62], [e(1), 9, 1.6, 0.2, 13, 1.6, 5, 62],
      [s(2), O - 14, 1.6, 0, O + 10, 1.6, 0, 60], [G - 0.1, O - 8, 1.6, 0, O + 10, 1.6, 0, 60], [G, O - 8, 1.6, 0, O + 10, 1.6, 0, 60],
      [G + 0.3, 18, 0.4, 0, 26, 0.6, 0, 70], [e(2), 19, 1.5, 0, 27, 1.6, 0, 62],
      [s(3), 20, 1.0, 0, 21.5, 0, 0.1, 58], [s(3) + 2, 20.5, 1.2, 0, 22, 0.4, 0.2, 58], [e(3), 21, 1.6, 0, 30, 2.6, 0, 60],
      [s(4), 22, 1.6, 0, 30, 1.6, 0, 60],
    ];
    for (let x = 22, t = s(4); t < e(4); t += 0.5, x += 1.4) K.push([t, x, 1.6, 0, x + 8, 1.6, 0.4 * Math.sin(t), 60]);
    let x5 = 22 + 1.4 * Math.ceil((e(4) - s(4)) / 0.5);
    for (let t = s(5); t <= e(5) + 0.01; t += 0.45, x5 = Math.min(x5 + 7.5, 112)) K.push([t, x5, 1.6, 0, x5 + 8, 1.6, 0, 66]);
    K.push([s(6), 113, 1.6, 0, 121, 1.6, 0, 60], [e(6), 114, 1.6, 0, 116, 1.6, 6, 58]);                   // no one... you think
    K.push([s(7), 114, 1.6, 0, 116, 1.6, 6, 58], [s(7) + 1.8, 114, 1.6, 0, 106, 1.6, 0, 52], [e(7), 114, 1.6, 0, 100, 1.6, 0, 46]);   // turn around
    K.push([s(8), 119, 1.6, 0, 140, 1.7, 0, 50], [s(8) + 2.6, 120, 1.6, 0, 140, 1.7, 0, 40], [s(8) + 3.3, 121, 1.5, 2.6, 121.5, 1.5, -2, 56], [e(8), 121.2, 1.4, 3.2, 121.5, 1.5, -2, 54]);  // hide
    K.push([s(9), 190, 1.6, 0, 200, 1.0, 0, 58], [e(9), 199.5, 1.5, 0, 206, -3, 0, 58]);                // the stairs down
    K.push([s(10), 196.8, 0.9, -1.4, 194.8, 0.1, 0.2, 50], [e(10), 196.2, 0.7, -1.0, 194.8, 0.1, 0.2, 44]); // left behind
    K.push([s(11), 197, 1.6, 0, 206, -2.5, 0, 58], [END, 199.8, 1.4, 0, 206, -3.5, 0, 50]);
    const CAM = lookKeys(K);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const walking = (t > s(4) && t < e(5)) || t < e(0) || (t > s(2) && t < G) || (t > s(9) && t < e(9));
      const bob = walking ? 0.03 * Math.sin(t * 9) : 0; const glitch = t > G - 0.5 && t < G + 0.4;
      const roll = kick(t, s(7), 0.02) + kick(t, s(8) + 2.6, 0.03) + (walking ? 0.006 * Math.sin(t * 4.5) : 0) + (glitch ? (Math.random() - 0.5) * 0.3 : 0);
      camera.position.set(x + (glitch ? (Math.random() - 0.5) * 0.4 : 0), y + bob, z); camera.rotation.set(pitch + 0.004 * Math.sin(t * 1.3), yaw + 0.004 * Math.sin(t * 0.9), roll, 'YXZ');
      camera.fov = fov + (glitch ? Math.random() * 30 : 0); camera.updateProjectionMatrix(); camL.position.set(x + 2, 2.4, z);
      // the world
      const office = t > s(2) && t < G; const deep = t > s(9); const bg = office ? GREY : YEL; scene.background.copy(t > s(11) + 1 ? DARK : bg); scene.fog.color.copy(scene.background);
      scene.fog.far = office ? 60 : t > s(8) && t < s(9) ? 30 : 48; hemi.color.set(office ? '#ffffff' : '#fff2b8'); hemi.intensity = office ? 1.2 : deep ? 0.7 : 1.0;
      // flicker
      panels.forEach((p, i) => { const fk = (i % 7 === 3) || (t > s(8) && t < s(9) && Math.abs(p.position.x - 138) < 6); p.material.color.set(fk && Math.sin(t * 23 + i) > 0.6 ? '#3a3828' : '#fff8d8'); });
      // the entity: crosses far away during the footsteps, stands at the end during "don't let it see you"
      if (t > s(7) + 2 && t < e(7)) { ent.visible = true; ent.position.set(96, 0, lerp(-4, 4, (t - s(7) - 2) / (e(7) - s(7) - 2))); ent.rotation.y = 0; walkPose(ent, t * 5, 0.6); }
      else if (t > s(8) - 0.2 && t < e(8)) { ent.visible = true; ent.position.set(lerp(140, 136, ss(s(8), s(8) + 3, t)), 0, 0); ent.rotation.y = -Math.PI / 2; walkPose(ent, t * 3, 0.4); }
      else ent.visible = false;
      eyes.forEach(g => g.material.opacity = t > s(8) + 1.5 ? 0.95 : 0);
      const hours = Math.round(lerp(1, 9, ss(s(5), e(5), t)));
      const Hd = [['LEVEL', '0', 'red'], ['THE BACKROOMS', 'INTERNET LEGEND'], ['REALITY', t > G - 0.5 ? 'ERROR' : 'NORMAL', 'red'], ['LIGHTS', 'BUZZING'], ['ROOMS', 'ALL THE SAME'], ['WALKING', hours + ' HOURS', 'red'],
        ['PEOPLE HERE', '0'], ['FOOTSTEPS', 'NOT YOURS', 'red'], ['IT', "DON'T MOVE", 'red'], ['THE WAY OUT', 'DEEPER'], ['CAME BACK', '0', 'red'], ['YOUR CHOICE', '?', 'red']];
      let li = 0; for (let i = 0; i < Hd.length; i++) if (t >= s(i) - 0.05) li = i; ui.label(Hd[li][0]); ui.counter(Hd[li][1], Hd[li][2] || '');
      ui.pop(1 + 0.3 * [s(1), G, s(5), s(7), s(8) + 2.6, s(10)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[e(0) - 0.4, s(7) + 2, s(8) + 2.6, s(10)].map(c => t >= c ? 0.26 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('flash', Math.max(glitch ? 0.25 * Math.random() : 0, ...[s(1), G + 0.3, s(9)].map(c => t >= c && t < c + 0.25 ? 0.6 * (1 - (t - c) / 0.25) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    const G = s(2) + 2.4;
    S.tone(0, s(2), 120, 120, { type: 'sawtooth', gain: 0.03 }); S.tone(0, s(2), 60, 60, { type: 'sine', gain: 0.06 });                            // the hum
    S.tone(G + 0.3, END, 120, 120, { type: 'sawtooth', gain: 0.03 }); S.tone(G + 0.3, END, 60, 60, { type: 'sine', gain: 0.06 });
    S.noise(0, END, { brown: true, freq: 200, gain: 0.12, attack: 1, release: 1 }); S.pad([55, 65.4, 77.8], s(5), END, 0.025, { type: 'sawtooth', lp: 260 });
    S.noise(G - 0.5, G + 0.4, { type: 'highpass', freq: 1500, gain: 0.35 }); S.hit(G + 0.3, 0.7);
    const step = (t, g) => S.noise(t, t + 0.08, { type: 'lowpass', freq: 380, gain: g });
    for (let t = 0.3; t < e(0); t += 0.55) step(t, 0.1); for (let t = s(4); t < e(5); t += 0.55) step(t, 0.1);
    for (let t = s(7) + 0.3; t < e(7); t += 0.7) step(t, 0.16);                                                       // footsteps that aren't yours
    S.hit(s(7) + 2, 0.5); S.heart(s(8), s(9), 92, 0.26); S.hit(s(8) + 2.6, 0.6); S.whisper(s(10) + 0.5, 2.5, 0.07); S.riser(s(11) - 1, END, 0.1); S.hit(END, 0.7);
  },
});
