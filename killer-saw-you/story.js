// POV: a killer has seen your face (fiction). Parking garage, 2 a.m.
import { boot, THREE, clamp, lerp, ss, sss, rng, kick, track, sortKeys, canvasTex, glow, textPlane, std, box as _box, person, walkPose } from '../shorts-lib/engine.js';

boot({
  title: 'What do you do when a <span class="red">killer</span> has seen you?',
  endHTML: `<div class="tag">FICTION</div>
    <div class="q">What would <span class="red">you</span> do now?</div>
    <div class="vote"><div><b>&#128222;</b>CALL</div><div><b>&#127939;</b>RUN</div></div>
    <div class="fact">Comment your plan &#128071; The best answer decides Part 2.</div>
    <div class="follow">Follow for Part 2</div>`,
  exposure: 1.25,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    scene.background = new THREE.Color('#05070a'); scene.fog = new THREE.Fog('#0a0e12', 6, 38);
    const hemi = new THREE.HemisphereLight('#9ab0b0', '#2a2c2e', 0.7); scene.add(hemi);
    const fill = new THREE.PointLight('#c8d8e0', 0.8, 6, 1.4); camera.add(fill); scene.add(camera);
    const r = rng(6);

    // floor with parking lines and oil stains, ceiling, walls
    const floorTex = canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#4a4c4e'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 3000; i++) { const c = 60 + r() * 30; g.fillStyle = `rgba(${c},${c},${c},.25)`; g.fillRect(r() * w, r() * w, 3, 3); }
      for (let i = 0; i < 25; i++) { const x = r() * w, y = r() * w, rad = 20 + r() * 50; const gr = g.createRadialGradient(x, y, 0, x, y, rad);
        gr.addColorStop(0, 'rgba(15,15,15,.6)'); gr.addColorStop(1, 'rgba(15,15,15,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); } }, [6, 6]);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.7 }));
    floor.rotation.x = -Math.PI / 2; scene.add(floor);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), std('#2a2c2e')); ceil.rotation.x = Math.PI / 2; ceil.position.y = 2.9; scene.add(ceil);
    const lineM = new THREE.MeshBasicMaterial({ color: '#c9c27a' });
    for (let z = -16; z <= 16; z += 2.8) for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.1), lineM); l.rotation.x = -Math.PI / 2; l.position.set(sx * 3.6, 0.003, z); scene.add(l); }
    box(40, 3, 0.4, '#5a5d60', 0, 1.5, 16.4); box(40, 3, 0.4, '#5a5d60', 0, 1.5, -16.4); box(0.4, 3, 33, '#5a5d60', -7.8, 1.5, 0); box(0.4, 3, 33, '#5a5d60', 7.8, 1.5, 0);
    for (let z = -12; z <= 12; z += 8) for (const x of [-5.9, 5.9]) { box(0.6, 2.9, 0.6, '#5a5c5e', x, 1.45, z); box(0.62, 0.5, 0.62, '#b8a040', x, 0.25, z); }
    // stairwell door with EXIT sign
    const door = box(1.1, 2.1, 0.08, '#35554a', -4.5, 1.05, 16.15);
    box(0.08, 0.04, 0.2, '#999', -4.1, 1.05, 16.05);
    const exit = textPlane(['EXIT'], { w: 0.6, h: 0.22, px: 256, bg: '#0a8a3a', fg: '#e8ffe8', font: 'bold 80px Arial', lit: false }); exit.position.set(-4.5, 2.4, 16.1); exit.rotation.y = Math.PI; scene.add(exit);
    const eg = glow('#30ff70', 1.2, 0.6, 0.3); eg.position.set(-4.5, 2.4, 16.0); scene.add(eg);
    const doorLight = new THREE.PointLight('#30ff70', 1.2, 4, 1.6); doorLight.position.set(-4.5, 2.2, 15.5); scene.add(doorLight);

    // fluorescent lights (one flickers; the far one frames him at the end)
    const tubes = [[0, 8], [0, 2], [0, -4], [0, -10], [-4, 13], [5.5, -1.4]].map(([x, z], i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.05, 1.3), new THREE.MeshBasicMaterial({ color: '#e8fff0' })); m.position.set(x, 2.85, z); scene.add(m);
      const l = new THREE.PointLight('#d8ffe8', 18, 12, 1.3); l.position.set(x, 2.6, z); scene.add(l);
      const gl = glow('#d8ffe8', 1.8, 0.9, 0.35); gl.position.set(x, 2.8, z); scene.add(gl); return { m, l, gl, i }; });

    // cars
    const carColors = ['#7a1a1a', '#1a2a4a', '#3a3a3a', '#cfcfcf', '#2a4a2a', '#1a1a1a', '#6a5a3a'];
    function car(x, z, rotY, color) {
      const g = new THREE.Group(); const paint = std(color, { roughness: 0.35, metalness: 0.4 });
      box(1.8, 0.65, 4.2, paint, 0, 0.55, 0, g); box(1.6, 0.55, 2.2, paint, 0, 1.15, -0.2, g);
      box(1.55, 0.45, 0.05, std('#0a0d10', { roughness: 0.1, metalness: 0.6 }), 0, 1.17, 0.92, g);
      for (const [wx, wz] of [[-0.85, 1.35], [0.85, 1.35], [-0.85, -1.35], [0.85, -1.35]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.25, 14), std('#111')); w.rotation.z = Math.PI / 2; w.position.set(wx, 0.33, wz); g.add(w); }
      box(1.6, 0.05, 4.0, '#0a0a0a', 0, 0.22, 0, g);
      g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g); return g;
    }
    for (let z = -15.4, i = 0; z <= 12; z += 2.8, i++) {
      if (Math.abs(z + 1.4) > 0.5) car(3.6, z, -Math.PI / 2, carColors[i % 7]);  // gap where he crouches
      if (Math.abs(z - 13) > 1.5) car(-3.6, z, Math.PI / 2, carColors[(i + 3) % 7]);
    }
    const hideCar = car(-3.4, 13.2, Math.PI / 2, '#2a2a2a');                    // you hide under this one

    // the man (hood, no face)
    const killer = person({ shirt: '#1d1d21', pants: '#151518', skin: '#111', hair: '#0a0a0a', hood: true, face: false, h: 1.08, shoes: '#0a0a0a' });
    scene.add(killer);
    const victimHand = box(0.12, 0.05, 0.4, '#d9a787', 3.5, 0.03, -1.0);       // only a still hand on the floor behind the car
    victimHand.rotation.y = 0.6;

    // phone in your hand
    const phone = new THREE.Group(); camera.add(phone);
    box(0.075, 0.155, 0.01, '#111', 0, 0, 0, phone);
    const scrC = document.createElement('canvas'); scrC.width = 300; scrC.height = 620; const sg = scrC.getContext('2d');
    const scrTex = new THREE.CanvasTexture(scrC); scrTex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.142), new THREE.MeshBasicMaterial({ map: scrTex })); screen.position.z = 0.006; phone.add(screen);
    const phoneGlow = new THREE.PointLight('#9fc0ff', 0, 1.5, 1.5); phone.add(phoneGlow); phoneGlow.position.z = 0.1;
    let lastScr = '';
    function drawScreen(state, batt) {
      const key = state + batt; if (key === lastScr) return; lastScr = key;
      sg.fillStyle = '#05070c'; sg.fillRect(0, 0, 300, 620); sg.fillStyle = '#fff'; sg.textAlign = 'center';
      sg.font = 'bold 90px Arial'; sg.fillText('2:07', 150, 170); sg.font = '28px Arial'; sg.fillText('Tuesday', 150, 215);
      sg.fillStyle = batt <= 3 ? '#ff3030' : '#fff'; sg.font = 'bold 30px Arial'; sg.fillText(`${batt}%`, 240, 40);
      if (state === 'low') { sg.fillStyle = '#ff3030'; sg.font = 'bold 34px Arial'; sg.fillText('Battery low', 150, 400); sg.font = '24px Arial'; sg.fillStyle = '#ccc'; sg.fillText(`${batt}% remaining`, 150, 440); }
      if (state === 'msg') { sg.fillStyle = 'rgba(60,60,70,.95)'; sg.beginPath(); sg.roundRect(20, 300, 260, 150, 22); sg.fill();
        sg.fillStyle = '#aaa'; sg.font = '22px Arial'; sg.textAlign = 'left'; sg.fillText('MESSAGES · now', 40, 340); sg.fillStyle = '#fff'; sg.font = 'bold 26px Arial'; sg.fillText('Unknown number', 40, 380);
        sg.font = '32px Arial'; sg.fillText('I saw you.', 40, 425); }
      scrTex.needsUpdate = true;
    }

    // --- where things happen ---
    const K_START = new THREE.Vector3(2.9, 0, -1.4);   // he stands up here
    const UNDER = new THREE.Vector3(-2.0, 0.1, 13.2); // your eyes under the car
    const STOP = new THREE.Vector3(-1.05, 0, 13.0);     // his shoes stop here
    const hideT = s(10) + 0.4, kStop = s(11) + 0.2;
    const CAM = sortKeys([
      [0, 0, 1.65, 8.0, 0.0, -0.04, 62], [s(1), 0, 1.65, 7.0, 0.05, -0.02, 62], [e(1), 0, 1.65, 4.8, -0.03, -0.02, 62],     // walking in
      [s(2), 0, 1.65, 4.4, -0.05, 0, 62], [e(3), 0, 1.65, 4.2, -0.35, 0.0, 58],                                             // scream
      [s(4) + 0.1, 0, 1.65, 4.2, -0.46, -0.02, 46], [s(5), 0, 1.65, 4.2, -0.48, 0.0, 34], [e(5), 0, 1.65, 4.3, -0.48, 0.0, 26], // he stands up, looks at you
      [s(6) + 0.1, 0, 1.6, 5.2, Math.PI * 0.95, -0.05, 72], [e(6) + 0.4, -2.5, 1.55, 12.5, Math.PI * 1.05, -0.03, 74],        // run
      [s(7), -4.4, 1.6, 13.3, Math.PI, 0.06, 82], [e(7), -4.45, 1.6, 13.8, Math.PI * 1.02, 0.05, 74],                       // locked door
      [s(8) + 0.1, -4.2, 1.6, 15.0, -0.22, -0.02, 46], [e(8), -4.2, 1.6, 15.0, -0.24, -0.02, 36],                               // his slow footsteps
      [s(9), -4.0, 1.6, 15.0, 0.1, -0.55, 60], [e(9), -4.0, 1.6, 15.0, 0.1, -0.6, 56],                                       // phone 3%
      [s(10) + 0.1, -3.4, 0.9, 14.4, -Math.PI / 2, -0.3, 66], [hideT, UNDER.x - 0.3, UNDER.y, UNDER.z, -Math.PI / 2, 0.0, 80],
      [s(11), UNDER.x, UNDER.y, UNDER.z, -Math.PI / 2, 0.0, 78], [e(11) + 0.3, UNDER.x, UNDER.y, UNDER.z, -Math.PI / 2, 0.02, 68], // shoes next to your face
      [s(13), UNDER.x, UNDER.y, UNDER.z, -Math.PI / 2 + 0.05, 0.03, 62], [e(13), UNDER.x + 0.1, UNDER.y, UNDER.z, -Math.PI / 2 + 0.1, 0.03, 58],
      [s(14) + 0.1, -0.9, 0.7, 13.3, -Math.PI / 2, -0.2, 66], [s(14) + 0.8, -0.7, 1.55, 13.3, -Math.PI * 0.75, -0.62, 60],   // crawl out, phone
      [e(16), -0.7, 1.55, 13.3, -Math.PI * 0.78, -0.66, 50],
      [s(17) + 0.2, -0.7, 1.6, 13.3, -0.05, 0.0, 44], [END, -0.7, 1.6, 13.0, -0.04, 0.0, 30],                               // he is at the far end
    ]);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const running = ss(s(6), s(6) + 0.2, t) * (1 - ss(s(7) - 0.2, s(7), t));
      const walking = t < s(2) ? 1 : 0;
      y += running * 0.07 * Math.abs(Math.sin(t * 11)) + walking * 0.025 * Math.abs(Math.sin(t * 5.5));
      let roll = running * 0.04 * Math.sin(t * 5.5) + kick(t, s(7) + 0.2, 0.03) + kick(t, s(7) + 0.7, 0.03) + kick(t, s(16), 0.02);
      yaw += kick(t, s(7) + 0.2, 0.02); x += 0.02 * Math.sin(t * 0.8) * (1 - running);
      const breath = t > hideT && t < s(14) ? 0 : 1; pitch += 0.008 * Math.sin(t * 1.4) * breath;
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();

      // the man: crouched -> stands -> walks slowly after you -> stops at your face -> leaves -> far end
      const u = killer.userData;
      let kp = K_START.clone(), krot = Math.PI / 2 + 0.4, step = 0, crouch = 1 - ss(s(4), s(4) + 0.6, t);
      if (t > s(5)) krot = Math.atan2(camera.position.x - kp.x, camera.position.z - kp.z);
      if (t > s(6) + 0.2) {                                   // slow walk toward the stairwell, then to your car
        const a = clamp((t - (s(6) + 0.2)) / (kStop - (s(6) + 0.2)));
        const path = [K_START, new THREE.Vector3(0.3, 0, 0), new THREE.Vector3(0.0, 0, 8), STOP];
        const seg = Math.min(2, Math.floor(a * 3)), k = a * 3 - seg; kp = path[seg].clone().lerp(path[seg + 1], k);
        const nxt = path[seg + 1]; krot = Math.atan2(nxt.x - path[seg].x, nxt.z - path[seg].z); step = a < 1 ? 1 : 0;
      }
      if (t > kStop) { kp = STOP.clone(); krot = Math.PI * 1.1; step = 0; }
      if (t > s(12)) { const a = clamp((t - s(12)) / 2.5); kp = STOP.clone().lerp(new THREE.Vector3(1.5, 0, 4), a); krot = Math.atan2(2.5, -9); step = a < 1 ? 1 : 0; }
      if (t > s(13) + 1.5) { kp.set(0, 0, -11.5); krot = 0; step = 0; }  // gone... or waiting at the far end
      killer.visible = !(t > s(13) + 1.5 && t < s(17));
      killer.position.set(kp.x, -0.75 * crouch, kp.z); killer.rotation.y = krot;
      walkPose(killer, t * 4.2, step); u.head.rotation.x = t > s(11) && t < s(12) ? 0.5 : 0;   // he looks down... at the cars
      victimHand.visible = t > s(4) && t < s(13);

      // lights: one tube flickers, the far one blinks on at the end
      tubes.forEach(tb => { let on = 1;
        if (tb.i === 2) on = (Math.sin(t * 23) > 0.6 || Math.sin(t * 3.1) > 0.2) ? 1 : 0.1;
        if (tb.i === 3) on = t > s(17) ? (Math.sin(t * 19) > -0.2 ? 1 : 0.15) : 1;
        tb.l.intensity = 18 * on; tb.gl.material.opacity = 0.35 * on; tb.m.material.color.setScalar(0.2 + 0.8 * on); });

      // phone
      const phoneOn = (t > s(9) - 0.2 && t < e(9) + 0.4) || (t > s(14) + 0.5 && t < s(17) + 0.1);
      phone.visible = phoneOn; phone.position.set(0.0, 0.01, -0.33); phone.rotation.set(0.25, 0, 0.05);
      drawScreen(t > s(14) + 0.7 ? 'msg' : 'low', t < s(9) ? 7 : 3); phoneGlow.intensity = phoneOn ? 0.8 : 0;

      // HUD: battery + time hidden
      const batt = t < s(6) ? 7 : t < s(9) ? 5 : 3;
      ui.label(t > hideT && t < s(14) ? 'HOLD YOUR BREATH' : 'BATTERY');
      ui.counter(t > s(13) && t < s(14) ? `00:${String(Math.min(20, Math.floor((t - s(13)) / (e(13) - s(13)) * 20))).padStart(2, '0')}` : `${batt}%`, batt <= 3 || (t > hideT && t < s(14)) ? 'red' : '');
      ui.pop(1 + 0.35 * [s(6), s(9), s(16)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(t >= s(5) ? 0.35 * Math.exp(-(t - s(5)) * 4) : 0, t >= s(16) ? 0.3 * Math.exp(-(t - s(16)) * 3) : 0));
      ui.set('black', t > hideT - 0.15 && t < hideT + 0.1 ? 0.9 : 0);
    };
  },
  sfx(S, { s, e, END }) {
    const hideT = s(10) + 0.4, kStop = s(11) + 0.2;
    // garage: lamp hum, ventilation, drips, a far car
    S.tone(0, END, 120, 120, { type: 'sawtooth', gain: 0.012, attack: 1 });
    S.noise(0, END, { brown: true, freq: 160, gain: 0.25, attack: 1, release: 0.5 });
    for (let t = 1.3; t < END; t += 2.1 + S.r() * 2) S.tone(t, 0.25, 1400 + S.r() * 600, 900, { gain: 0.05, send: 0.8 });
    // your steps, then running
    for (let t = 0.2; t < s(2); t += 0.55) S.step(t, 'hard', 0.25);
    // the scream: formant-filtered saw, cut off
    { const c = S.ctx, o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(700, S.at(s(2))); o.frequency.linearRampToValueAtTime(980, S.at(s(2) + 0.35)); o.frequency.linearRampToValueAtTime(820, S.at(s(2) + 0.8));
      const v = c.createOscillator(); v.frequency.value = 7; const vg = c.createGain(); vg.gain.value = 25; v.connect(vg); vg.connect(o.frequency);
      const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 1100; f1.Q.value = 4; const g = c.createGain();
      g.gain.setValueAtTime(0, S.at(s(2))); g.gain.linearRampToValueAtTime(0.25, S.at(s(2) + 0.08)); g.gain.setValueAtTime(0.25, S.at(s(2) + 0.82)); g.gain.linearRampToValueAtTime(0, S.at(s(2) + 0.86));
      o.connect(f1); f1.connect(g); g.connect(S.ears); const sg = c.createGain(); sg.gain.value = 1.2; g.connect(sg); sg.connect(S.verb);
      o.start(S.at(s(2))); v.start(S.at(s(2))); o.stop(S.at(s(2) + 0.9)); v.stop(S.at(s(2) + 0.9)); }
    S.pad([55, 58.3], s(3), END, 0.05, { type: 'sawtooth', lp: 300 });
    S.hit(s(4) + 0.1, 0.5); S.tone(s(5), 1.2, 1800, 1700, { type: 'sawtooth', gain: 0.03, to: S.fx, send: 0.5 });
    for (let t = s(6); t < s(7) - 0.1; t += 0.27) S.step(t, 'hard', 0.45);
    for (let t = s(6); t < s(9); t += 0.45) S.noise(t, t + 0.25, { type: 'bandpass', freq: 900, q: 1, gain: 0.07, attack: 0.05, release: 0.15 });  // breathing
    // locked door rattles
    [s(7) + 0.2, s(7) + 0.45, s(7) + 0.7].forEach(t => { S.noise(t, t + 0.15, { type: 'bandpass', freq: 1800, q: 3, gain: 0.5, attack: 0.002, release: 0.12, send: 0.5 }); S.tone(t, 0.3, 300, 200, { type: 'square', gain: 0.06 }); });
    S.hit(s(7) + 0.7, 0.45);
    // his footsteps: slow, heavy, echoing, getting closer; they stop next to your face
    for (let t = s(6) + 0.6; t < kStop; t += 0.85) { const near = clamp((t - s(8)) / (kStop - s(8))); S.step(t, 'hard', 0.2 + 0.5 * near); }
    // phone low battery chirp
    S.tone(s(9) + 0.1, 0.12, 1200, 1200, { gain: 0.08, to: S.fx }); S.tone(s(9) + 0.3, 0.12, 900, 900, { gain: 0.08, to: S.fx });
    // hiding: muffled world, loud heart, then silence when he stops
    S.muffle(hideT, s(14), 900);
    S.heart(hideT, s(14), t => t < kStop ? 120 : t < s(12) ? 150 : 110, 0.5);
    S.cut(kStop + 0.05, kStop + 2.0);
    for (let t = s(12) + 0.2; t < s(12) + 2.6; t += 0.85) S.step(t, 'hard', 0.4 * (1 - (t - s(12)) / 3));
    // crawl out: the phone buzzes, then the message
    S.noise(s(14), s(14) + 0.5, { type: 'bandpass', freq: 500, gain: 0.15, attack: 0.05, release: 0.2 });
    [s(14) + 0.7, s(14) + 1.1].forEach(t => S.tone(t, 0.3, 150, 150, { type: 'square', gain: 0.05, to: S.fx }));
    S.bells(s(15), [1318.5, 1760], 0.12, 0.1);
    S.hit(s(16), 0.65); S.pad([73.4, 77.8, 110], s(16), END, 0.05, { type: 'sawtooth', lp: 500 });
    S.riser(s(17) - 0.3, END, 0.18); S.hit(END, 0.7);
  },
});
