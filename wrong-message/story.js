// Fiction: a text message from your own number. (lines.json: voice "door" / "phone" are am_adam, re-tagged for the speaker labels)
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, std, box as _box, person, walkPose } from '../shorts-lib/engine.js';
import { addFace, setFace } from '../shorts-lib/faces.js';

boot({
  title: 'A text from <span class="red">yourself</span>',
  speakers: { af_heart: { name: 'TEXT FROM: HER OWN NUMBER', color: '#7ad0ff' }, door: { name: 'AT THE DOOR', color: '#ffd28a' }, phone: { name: 'MARK · ON THE PHONE', color: '#9fffb0' } },
  endHTML: `<div class="tag">SCARY STORY</div>
    <div class="q">Would <span class="red">you</span> have opened the door?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>YES</div><div><b>&#128172;</b>NEVER</div></div>
    <div class="fact">This story is fiction. But check your phone tonight... just in case.</div>
    <div class="follow">Follow for part 2</div>`,
  exposure: 1.1,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    scene.background = new THREE.Color('#030305'); scene.fog = new THREE.Fog('#030305', 6, 30);
    const hemi = new THREE.HemisphereLight('#b8c0e0', '#2a2620', 0.55); scene.add(hemi);
    const fill = new THREE.PointLight('#c8d0e8', 0.35, 4, 1.5); camera.add(fill); scene.add(camera);
    const r = rng(1203);

    // ---------- living room (origin): sofa faces the TV (-z), door on the left wall, window on the right wall ----------
    const floorT = canvasTex(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#4a3626' : '#523c2a'; g.fillRect(0, i * 32, w, 32); } g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 32, w, 2); }, [3, 3]);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: floorT })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
    const wallC = '#5a5650'; box(8, 3, 0.1, wallC, 0, 1.5, -3.5); box(8, 3, 0.1, wallC, 0, 1.5, 3.5); box(0.1, 3, 8, wallC, -3.5, 1.5, 0); box(0.1, 3, 3.05, wallC, 3.5, 1.5, -1.975); box(0.1, 3, 2.45, wallC, 3.5, 1.5, 2.775); box(0.1, 0.85, 1.5, wallC, 3.5, 0.425, 0.3); box(0.1, 0.65, 1.5, wallC, 3.5, 2.675, 0.3); box(8, 0.1, 8, '#3a3834', 0, 3, 0);
    // sofa + Lena
    box(2.2, 0.45, 0.9, '#3a4458', 0, 0.23, 1.7); box(2.2, 0.6, 0.2, '#3a4458', 0, 0.7, 2.1); box(0.2, 0.3, 0.9, '#3a4458', -1.1, 0.6, 1.7); box(0.2, 0.3, 0.9, '#3a4458', 1.1, 0.6, 1.7);
    const lena = person({ shirt: '#7a5a8a', pants: '#2a2a3a', skin: '#e8c4a8', hair: '#3a2416', longHair: true, h: 0.95, face: false }); addFace(lena, 'normal', '#e8c4a8'); scene.add(lena);
    const handPhone = new THREE.Group(); box(0.08, 0.16, 0.012, '#111', 0, 0, 0, handPhone); const hpScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.145), new THREE.MeshBasicMaterial({ color: '#9ac8ff' })); hpScreen.position.z = 0.007; handPhone.add(hpScreen); scene.add(handPhone);
    const phoneLight = new THREE.PointLight('#9ac8ff', 0, 1.6, 1.4); scene.add(phoneLight);
    // TV, lamp, clock
    box(1.8, 1.0, 0.06, '#0a0a0c', 0, 1.3, -3.42); const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.92), new THREE.MeshBasicMaterial({ color: '#3a5a8a' })); tvScreen.position.set(0, 1.3, -3.38); scene.add(tvScreen);
    box(1.6, 0.5, 0.4, '#2a2018', 0, 0.25, -3.25); const tvL = new THREE.PointLight('#6a8ac8', 1.4, 7, 1.4); tvL.position.set(0, 1.3, -2.6); scene.add(tvL);
    box(0.5, 0.5, 0.5, '#3a2a1a', 1.6, 0.25, 2.2); const lampL = new THREE.PointLight('#ffc888', 2.4, 6, 1.4); lampL.position.set(1.6, 1.0, 2.2); scene.add(lampL); const lampG = glow('#ffd8a0', 0.35, 0.35, 0.8); lampG.position.set(1.6, 0.85, 2.2); scene.add(lampG);
    box(0.08, 0.5, 0.08, '#2a2a2a', 1.6, 0.6, 2.2);
    const clockT = {}; const clockTex = (txt) => clockT[txt] ??= canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#050505'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff3a2a'; g.font = 'bold 70px Courier New'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });
    const clock = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.16), new THREE.MeshBasicMaterial({ map: clockTex('11:42') })); clock.position.set(0.75, 0.56, -3.04); scene.add(clock);
    // the front door (left wall)
    box(0.12, 2.2, 1.1, '#2a1e16', -3.46, 1.1, -0.6); const door = box(0.08, 2.08, 0.96, '#4a3424', -3.42, 1.04, -0.6);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), std('#c8a860', { metalness: 0.8, roughness: 0.3 })); knob.position.set(-3.36, 1.0, -0.22); scene.add(knob);
    const underLight = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.96), new THREE.MeshBasicMaterial({ color: '#ffd8a0', transparent: true })); underLight.rotation.set(-Math.PI / 2, 0, 0); underLight.position.set(-3.36, 0.006, -0.6); scene.add(underLight);
    const feet = [-0.8, -0.4].map(z => { const m = box(0.07, 0.008, 0.14, '#000', -3.36, 0.008, z); return m; });
    const porch = new THREE.PointLight('#ffd8a0', 0, 2, 1.5); porch.position.set(-3.0, 0.1, -0.6); scene.add(porch);
    // the window (right wall) with curtains and someone outside
    const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.5), new THREE.MeshBasicMaterial({ color: '#0a1020', transparent: true, opacity: 0.35 })); winGlass.position.set(3.44, 1.6, 0.3); winGlass.rotation.y = -Math.PI / 2; scene.add(winGlass);
    box(0.08, 0.08, 1.5, '#d8d0c0', 3.42, 2.38, 0.3); box(0.08, 0.08, 1.5, '#d8d0c0', 3.42, 0.82, 0.3); box(0.06, 1.5, 0.06, '#d8d0c0', 3.42, 1.6, 0.3);
    const curtL = box(0.05, 1.9, 0.45, '#6a2a2a', 3.36, 1.65, -0.45), curtR = box(0.05, 1.9, 0.45, '#6a2a2a', 3.36, 1.65, 1.05);
    const outside = person({ shirt: '#7a5a8a', pants: '#2a2a3a', skin: '#b8a0a0', hair: '#3a2416', longHair: true, h: 0.95, face: false }); addFace(outside, 'smile', '#b8a0a0');
    outside.position.set(4.2, 0, 0.66); outside.rotation.y = -Math.PI / 2; scene.add(outside);
    const outPhone = new THREE.PointLight('#9ac8ff', 0, 2.2, 1.2); outPhone.position.set(3.45, 1.62, 0.66); scene.add(outPhone);
    const outGlow = glow('#9ac8ff', 0.12, 0.2, 0); outGlow.position.set(3.62, 1.3, 0.78); scene.add(outGlow);

    // ---------- the phone screen (x 50): big in-world phone for the close-ups ----------
    const P = new THREE.Vector3(50, 1.5, 0);
    box(0.82, 1.62, 0.06, '#0c0c0e', P.x, P.y, P.z - 0.03);
    const scrT = {}; const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.52), new THREE.MeshBasicMaterial({ color: '#fff' })); screen.position.copy(P); screen.position.z += 0.005; scene.add(screen);
    const phoneGlow = new THREE.PointLight('#9ac8ff', 1.2, 3, 1.5); phoneGlow.position.set(P.x, P.y, P.z + 0.8); scene.add(phoneGlow);
    const ME = 'Lena (me)', NUM = '+1 (555) 014-2207';
    const bubble = (g, w, y, txt, mine, time) => { g.font = '30px Arial'; const lines = []; let cur = ''; txt.split(' ').forEach(wd => { if (g.measureText(cur + wd).width > 330) { lines.push(cur); cur = ''; } cur += wd + ' '; }); lines.push(cur);
      const bh = 22 + lines.length * 38, bw = 380, x = mine ? w - bw - 24 : 24; g.fillStyle = mine ? '#2a7aff' : '#3a3a3e'; g.beginPath(); g.roundRect(x, y, bw, bh, 26); g.fill();
      g.fillStyle = '#fff'; lines.forEach((l, i) => g.fillText(l, x + 22, y + 46 + i * 38)); if (time) { g.fillStyle = '#9a9aa0'; g.font = '22px Arial'; g.fillText(time, mine ? w - 250 : 30, y + bh + 30); } return y + bh + (time ? 48 : 20); };
    const scr = (state) => scrT[state] ??= canvasTex(456, 912, (g, w, h) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 24px Arial';
      const now = { lock: '11:42', inbox: '11:42', sent: '11:43', msg2: '11:58', call: '11:58', msg3: '12:00' }[state]; g.fillText(now, 36, 40); g.fillText('▮▮▮  ◔', w - 120, 40);
      if (state === 'lock') { g.textAlign = 'center'; g.font = '200 120px Arial'; g.fillText('11:42', w / 2, 240); g.font = '26px Arial'; g.fillText('Thursday', w / 2, 290);
        g.fillStyle = 'rgba(60,60,66,.95)'; g.beginPath(); g.roundRect(20, 360, w - 40, 150, 28); g.fill(); g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = 'bold 26px Arial'; g.fillText('MESSAGES · now', 44, 400);
        g.font = 'bold 30px Arial'; g.fillText(ME, 44, 444); g.font = '26px Arial'; g.fillStyle = '#ddd'; g.fillText(NUM, 44, 484); return; }
      if (state === 'call' || state === 'oncall') { g.textAlign = 'center'; g.fillStyle = '#1a3a2a'; g.fillRect(0, 60, w, h); g.fillStyle = '#fff'; g.font = 'bold 54px Arial'; g.fillText('Mark', w / 2, 260);
        g.font = '28px Arial'; g.fillText(state === 'call' ? 'calling from: Home' : '00:04', w / 2, 310); g.fillStyle = '#e03a3a'; g.beginPath(); g.arc(w / 2 - 110, 760, 52, 0, 7); g.fill(); g.fillStyle = '#2ac85a'; g.beginPath(); g.arc(w / 2 + 110, 760, 52, 0, 7); g.fill(); return; }
      g.fillStyle = '#1a1a1e'; g.fillRect(0, 56, w, 120); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 30px Arial'; g.fillText(state === 'sent' ? 'Sent messages' : ME, w / 2, 112); g.font = '22px Arial'; g.fillStyle = '#aaa'; g.fillText(NUM, w / 2, 148); g.textAlign = 'left';
      let y = 210; const m1 = "Don't go outside after midnight. Not even to the door.";
      if (state === 'sent') { y = bubble(g, w, y, m1, true, 'Delivered · 12:03 AM'); g.fillStyle = '#ff3a3a'; g.font = 'bold 26px Arial'; g.fillText('(it is 11:43 PM)', w - 230, y + 10); return; }
      y = bubble(g, w, y, m1, false, 'Today 11:42 PM');
      if (state === 'msg2' || state === 'msg3') y = bubble(g, w, y, "That's not Mark.", false, '11:58 PM');
      if (state === 'msg3') bubble(g, w, y, "Good. You listened. Now... don't look at the window.", false, '12:00 AM');
    });
    const screenState = (t) => t < s(1) ? 'lock' : t < s(4) ? 'inbox' : t < s(5) ? 'sent' : t < s(10) ? 'msg2' : t < s(11) ? 'call' : t < s(12) ? 'oncall' : 'msg3';

    // ---------- camera ----------
    const PC = (z, dy = 0) => [P.x, P.y + dy, P.z + z];
    const CAM = lookKeys([
      [0, ...PC(2.23, -0.05), P.x, P.y, P.z, 46], [e(0), ...PC(2.02), P.x, P.y + 0.05, P.z, 44],                                      // hook: the notification
      [s(1), 1.4, 1.5, -0.8, 0, 0.95, 1.6, 48], [e(1), 0.9, 1.35, -0.2, 0, 1.0, 1.6, 42],                                               // Lena alone at home
      [s(2), ...PC(2.20), P.x, P.y + 0.2, P.z, 44], [e(3), ...PC(2.05), P.x, P.y + 0.15, P.z, 44],                                    // her own number + the message
      [s(4), ...PC(2.14), P.x, P.y + 0.15, P.z, 44], [e(4), ...PC(1.99), P.x, P.y + 0.2, P.z, 40],                                    // sent at 12:03
      [s(5), 0.9, 1.6, -1.8, -3.4, 1.0, -0.6, 50], [e(5), 0.3, 1.5, -1.4, -3.4, 1.0, -0.6, 46],                                         // knock knock
      [s(6), -1.6, 0.6, 0.2, -3.4, 0.25, -0.6, 46], [e(6), -2.0, 0.5, 0.0, -3.4, 0.2, -0.6, 42],                                       // shadows under the door
      [s(7), 0.8, 1.75, 2.6, -3.4, 1.0, -0.5, 50], [e(7), -0.3, 1.7, 1.8, -3.4, 1.0, -0.5, 46],                                         // she walks to the door
      [s(8), -1.75, 1.5, 0.35, -2.4, 1.0, -0.3, 44], [e(8), -1.85, 1.45, 0.25, -2.4, 0.95, -0.3, 40],                                   // the phone buzzes
      [s(9), ...PC(2.08), P.x, P.y + 0.05, P.z, 44], [e(9) + 0.4, ...PC(1.96), P.x, P.y + 0.05, P.z, 40],                              // that's not Mark
      [s(10), ...PC(2.20), P.x, P.y, P.z, 46], [s(10) + 2.2, ...PC(2.14), P.x, P.y, P.z, 46],
      [s(10) + 2.25, -1.4, 1.55, -1.3, -2.45, 1.58, -0.25, 40], [e(11), -1.6, 1.6, -1.0, -2.45, 1.58, -0.25, 32],                    // her face
      [s(12), -0.2, 1.4, 1.2, -3.4, 0.6, -0.6, 50], [s(12) + 3.2, -0.6, 1.3, 0.8, -3.4, 0.4, -0.6, 46],                               // silence
      [s(12) + 3.25, ...PC(2.14), P.x, P.y + 0.05, P.z, 44], [e(13) - 0.2, ...PC(1.99), P.x, P.y - 0.1, P.z, 40],                      // the last message
      [e(13) + 0.1, -1.8, 1.55, 0.3, 0, 1.5, 0.3, 46], [END, -0.6, 1.55, 0.3, 3.44, 1.6, 0.3, 40],                                    // ...the window
    ]);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      yaw += 0.005 * Math.sin(t * 1.3); pitch += 0.004 * Math.sin(t * 1.9);
      const knocking = t > s(5) + 0.4 && t < s(12); const kn = knocking && ((t - s(5)) % 2.2) < 0.7 ? Math.sin(t * 40) : 0;
      const roll = kick(t, s(9), 0.02) + kick(t, END - 0.7, 0.03) + kn * 0.002;
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();

      // screen + clock
      const st = screenState(t); screen.material.map = scr(st); screen.material.needsUpdate = true;
      const buzz = [0, s(1) + 3.6, s(8), s(10), s(12) + 3.2].some(c => t > c && t < c + 0.7); if (x > 40) screen.position.x = P.x + (buzz ? 0.006 * Math.sin(t * 90) : 0);
      const clk = t < s(4) ? '11:42' : t < s(5) ? '11:43' : t < s(12) ? '11:58' : '12:00'; clock.material.map = clockTex(clk);
      tvScreen.material.color.setHSL(0.6, 0.4, 0.18 + 0.06 * Math.sin(t * 3.1) + 0.04 * Math.sin(t * 7.3)); tvL.intensity = t > s(12) ? 0 : 1.2 + 0.4 * Math.sin(t * 3.1);
      tvScreen.visible = t < s(12); lampL.intensity = t > s(12) ? 0 : 2.4; hemi.intensity = t > s(12) ? 0.3 : 0.55; lampG.material.opacity = t > s(12) ? 0 : 0.8;

      // the door: knocking + someone standing outside
      door.position.x = -3.42 + kn * 0.006; underLight.material.opacity = t > s(5) && t < s(12) + 1.0 ? 0.9 : 0.25; porch.intensity = t > s(5) && t < s(12) + 1.0 ? 0.8 : 0;
      feet.forEach(f => f.visible = t > s(5) && t < s(12) + 1.0);

      // Lena
      const sitting = t < s(7); lena.rotation.set(0, Math.PI, 0); walkPose(lena, 0, 0); lena.userData.head.rotation.set(0, 0, 0);
      if (sitting) { lena.position.set(0, 0.45 - 0.88 * 0.95, 1.6); lena.userData.legL.rotation.x = lena.userData.legR.rotation.x = -Math.PI / 2; lena.userData.armR.rotation.x = -1.1; lena.userData.head.rotation.x = 0.35;
        if (t > s(5)) { lena.userData.head.rotation.y = -0.9 * ss(s(5), s(5) + 0.8, t); lena.userData.head.rotation.x = 0; } }
      else { const k = ss(s(7), e(7) + 0.2, t); lena.position.set(lerp(-0.4, -2.45, k), 0, lerp(1.0, -0.3, k)); lena.rotation.y = -Math.PI / 2 - 0.2; walkPose(lena, k * 14, t < e(7) ? 1 - k * 0.6 : 0);
        lena.userData.armL.rotation.x = t > e(7) - 1.0 && t < s(8) + 0.4 ? -1.3 * ss(e(7) - 1.0, e(7), t) : 0; lena.userData.armR.rotation.x = -1.1;
        if (t > s(10) + 2.2 && t < s(12)) { lena.rotation.y = Math.PI * 0.75; lena.userData.armR.rotation.set(-2.6, 0, 0.5); }
        if (t > s(12)) { lena.position.set(-1.6, 0, 0.3); lena.rotation.y = Math.PI / 2 - 0.1; lena.userData.head.rotation.y = t > e(13) ? 0.4 * ss(e(13), END, t) : 0; } }
      setFace(lena, t > s(8) ? 'scared' : 'normal', '#e8c4a8');
      // the phone in her hand
      lena.updateMatrixWorld(); const hand = new THREE.Vector3(0, -0.66, 0.08); lena.userData.armR.localToWorld(hand); handPhone.position.copy(hand); handPhone.quaternion.copy(camera.quaternion);
      const lit = [s(1) + 3.6, s(8), s(10), s(12) + 3.2].some(c => t > c && t < c + 3) || t < s(2) + 1; hpScreen.material.color.set(lit ? '#b8d8ff' : '#101018'); phoneLight.position.copy(hand); phoneLight.intensity = lit ? 1.2 : 0;

      // the one outside the window (only at the very end)
      const seen = t > END - 1.6; outside.visible = seen; outside.position.x = 4.1 - 0.35 * ss(END - 1.6, END - 0.6, t); outPhone.intensity = seen ? 3.0 : 0; outGlow.material.opacity = seen ? 0.8 : 0;
      winGlass.material.color.set(seen ? '#0e1424' : '#0a1020');

      // HUD
      ui.label(t < s(1) ? 'NEW MESSAGE FROM' : t < s(4) ? 'TIME' : t < s(5) ? 'SENT AT' : t < s(10) ? 'TIME' : t < s(12) ? 'INCOMING CALL' : 'TIME');
      ui.counter(t < s(1) ? 'YOU' : t < s(4) ? '11:42 PM' : t < s(5) ? '12:03 AM' : t < s(10) ? '11:58 PM' : t < s(12) ? 'MARK' : '12:00 AM', (t < s(1) || (t > s(4) && t < s(5)) || t > s(12)) ? 'red' : '');
      ui.pop(1 + 0.35 * [s(1), s(4), s(5), s(10), s(12) + 1.5].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[e(0) - 0.3, s(4) + 2.0, s(9), END - 0.7].map(c => t >= c ? 0.35 * Math.exp(-(t - c) * 3.5) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    S.noise(0, END, { brown: true, freq: 150, gain: 0.12, attack: 1 }); S.pad([49, 73.4, 77.8], 0, END, 0.03, { type: 'sawtooth', lp: 300 });
    const buzz = (t) => { for (let i = 0; i < 2; i++) S.tone(t + i * 0.32, 0.22, 180, 180, { type: 'square', gain: 0.05 }); };
    const ding = (t) => S.bells(t, [1318.5, 1760], 0.12, 0.05);
    ding(0.15); buzz(0.15); S.hit(e(0) - 0.3, 0.5);
    for (let t = s(1); t < s(5); t += 2.4) S.noise(t, t + 1.8, { type: 'bandpass', freq: 900, q: 0.8, gain: 0.03, attack: 0.5, release: 0.5 }); // TV murmur
    buzz(s(1) + 3.6); ding(s(1) + 3.6);
    S.riser(s(4), s(4) + 2.0, 0.12); S.hit(s(4) + 2.0, 0.45);
    // knocking: three knocks every 2.2 s
    for (let t = s(5) + 0.4; t < s(12); t += 2.2) for (let k = 0; k < 3; k++) S.noise(t + k * 0.2, t + k * 0.2 + 0.08, { type: 'lowpass', freq: 380, gain: 0.7, attack: 0.002, release: 0.08, send: 0.3 });
    S.heart(s(7), s(12), 82, 0.25);
    buzz(s(8)); ding(s(8)); S.hit(s(9), 0.6);
    for (let i = 0; i < 3; i++) S.tone(s(10) + i * 1.2, 0.8, 440, 440, { gain: 0.03 }), S.tone(s(10) + i * 1.2, 0.8, 480, 480, { gain: 0.03 }); // ringtone
    S.cut(s(12) + 0.4, s(12) + 3.0); S.whisper(s(12) + 1.4, 1.4, 0.08);
    buzz(s(12) + 3.2); ding(s(12) + 3.2); S.riser(s(13), END - 0.7, 0.16); S.hit(END - 0.7, 0.8); S.noise(END - 0.7, END, { type: 'highpass', freq: 2000, gain: 0.15 });
  },
});
