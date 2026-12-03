// True story (claims framed as claims): the Annabelle doll, 1970.
import { boot, THREE, clamp, lerp, ss, sss, rng, kick, track, sortKeys, canvasTex, glow, std, box as _box, textPlane } from '../shorts-lib/engine.js';

boot({
  title: 'The doll that <span class="red">moved</span>',
  endHTML: `<div class="tag">TRUE STORY?</div>
    <div class="q">Would <span class="red">you</span> open it?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>YES</div><div><b>&#128172;</b>NEVER</div></div>
    <div class="fact">The real Annabelle is a Raggedy Ann doll, not the porcelain doll from the movies. The Warrens kept it locked in their Occult Museum in Connecticut.</div>
    <div class="follow">Follow for more true stories</div>`,
  exposure: 1.25,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    scene.background = new THREE.Color('#06060a'); scene.fog = new THREE.Fog('#08080c', 6, 22);
    const hemi = new THREE.HemisphereLight('#a8a0b8', '#2a2420', 0.8); scene.add(hemi);
    const fill = new THREE.PointLight('#ffe0c0', 0.9, 5, 1.4); camera.add(fill); scene.add(camera);
    const r = rng(21);

    // ===================== APARTMENT (1970) =====================
    const wp = canvasTex(256, 256, (g, w) => { g.fillStyle = '#5a6a52'; g.fillRect(0, 0, w, w); g.fillStyle = '#6e7e62';
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.ellipse(x * 32 + (y % 2) * 16 + 8, y * 32 + 16, 6, 11, 0, 0, Math.PI * 2); g.fill(); } }, [4, 2]);
    const wallM = new THREE.MeshStandardMaterial({ map: wp, roughness: 0.95 });
    const carpet = canvasTex(256, 256, (g, w) => { g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 3000; i++) { const c = 80 + r() * 40; g.fillStyle = `rgb(${c},${c * 0.7 | 0},${c * 0.4 | 0})`; g.fillRect(r() * w, r() * w, 2, 2); } }, [4, 4]);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 5.4), new THREE.MeshStandardMaterial({ map: carpet, roughness: 1 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
    box(6.4, 0.04, 5.4, '#2a2826', 0, 2.65, 0);
    const wall = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.7), wallM); m.position.set(x, 1.35, z); m.rotation.y = ry; scene.add(m); };
    wall(6.4, 0, -2.7, 0); wall(5.4, -3.2, 0, Math.PI / 2); wall(5.4, 3.2, 0, -Math.PI / 2);
    // front wall with a doorway (x 0.8, width 1)
    wall(3.5, -1.45, 2.7, Math.PI); wall(1.9, 2.25, 2.7, Math.PI); box(1.0, 0.6, 0.05, wallM, 0.8, 2.4, 2.7);
    const door = box(0.96, 2.08, 0.05, '#4a3020', 0, 1.04, 2.72); door.geometry.translate(0.48, 0, 0); door.position.x = 0.32;
    const hall = new THREE.PointLight('#ffe8c0', 3, 6, 1.4); hall.position.set(0.8, 2.2, 3.6); scene.add(hall);
    box(3, 0.02, 3, '#3a3430', 0.8, 0, 4.0);
    // window with night
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.3), new THREE.MeshBasicMaterial({ color: '#141c32' })); win.position.set(-1.6, 1.55, -2.68); scene.add(win);
    box(1.3, 0.07, 0.06, '#e8e0d0', -1.6, 1.55, -2.66); box(0.07, 1.4, 0.06, '#e8e0d0', -1.6, 1.55, -2.66);
    box(1.6, 1.6, 0.04, '#8a2a2a', -2.6, 1.5, -2.62); // curtain
    // furniture
    function armchair(x, z, ry, col) { const g = new THREE.Group(); box(0.8, 0.42, 0.75, col, 0, 0.21, 0, g); box(0.8, 0.6, 0.15, col, 0, 0.7, -0.32, g);
      box(0.12, 0.28, 0.75, col, -0.4, 0.55, 0, g); box(0.12, 0.28, 0.75, col, 0.4, 0.55, 0, g); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; }
    function chair(x, z, ry) { const g = new THREE.Group(); box(0.46, 0.05, 0.46, '#5a3a22', 0, 0.46, 0, g); box(0.46, 0.55, 0.05, '#5a3a22', 0, 0.75, -0.2, g);
      [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([dx, dz]) => box(0.04, 0.46, 0.04, '#4a2a18', dx, 0.23, dz, g)); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; }
    const chairA = armchair(-1.6, -1.6, 0.5, '#8a6a3a');
    const chairB = chair(1.7, -1.3, -0.6);
    box(2.0, 0.42, 0.8, '#3a4a6a', 2.3, 0.21, 1.2).rotation.y = -Math.PI / 2; box(0.2, 0.5, 2.0, '#3a4a6a', 3.0, 0.6, 1.2);  // sofa
    box(1.0, 0.04, 0.6, '#5a3a22', 0, 0.48, -0.4); [[-0.45, -0.25], [0.45, -0.25], [-0.45, 0.25], [0.45, 0.25]].forEach(([dx, dz]) => box(0.04, 0.48, 0.04, '#4a2a18', dx, 0.24, -0.4 + dz));
    box(0.4, 0.5, 0.4, '#5a3a22', -2.8, 0.25, 0.8); // side table
    const lampL = new THREE.PointLight('#ffd8a0', 5, 7, 1.4); lampL.position.set(-2.8, 1.25, 0.8); scene.add(lampL);
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.26, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#f0d8a0', side: THREE.DoubleSide })); lampShade.position.set(-2.8, 1.1, 0.8); scene.add(lampShade);
    box(0.03, 0.4, 0.03, '#888', -2.8, 0.75, 0.8);
    // rotary phone
    const phone = new THREE.Group(); box(0.22, 0.09, 0.2, '#b01818', 0, 0.045, 0, phone); box(0.26, 0.05, 0.06, '#b01818', 0, 0.12, 0, phone);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.01, 20), std('#eee')); dial.rotation.x = -0.4; dial.position.set(0, 0.08, 0.08); phone.add(dial);
    phone.position.set(-2.75, 0.5, 0.65); scene.add(phone);
    // gift box
    const gift = new THREE.Group(); box(0.42, 0.18, 0.32, '#d8d0c0', 0, 0.09, 0, gift); box(0.43, 0.185, 0.04, '#c01818', 0, 0.09, 0, gift); box(0.04, 0.185, 0.33, '#c01818', 0, 0.09, 0, gift);
    gift.position.set(0, 0.5, -0.4); scene.add(gift);

    // ===================== THE DOLL (Raggedy Ann) =====================
    const stripes = canvasTex(32, 128, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f4f0e8' : '#c01818'; g.fillRect(0, i * 8, 32, 8); } });
    const doll = new THREE.Group(); scene.add(doll);
    const D = {}; {
      const body = box(0.2, 0.2, 0.13, '#3a6ab0', 0, 0.12, 0, doll); box(0.16, 0.16, 0.01, '#f4f0e8', 0, 0.11, 0.07, doll);
      D.head = new THREE.Group(); D.head.position.y = 0.22; doll.add(D.head);
      box(0.17, 0.16, 0.14, '#f4e8d8', 0, 0.08, 0, D.head);
      const hair = '#c83a1a'; box(0.2, 0.05, 0.16, hair, 0, 0.17, 0, D.head); box(0.05, 0.14, 0.15, hair, -0.105, 0.07, -0.01, D.head); box(0.05, 0.14, 0.15, hair, 0.105, 0.07, -0.01, D.head); box(0.18, 0.12, 0.04, hair, 0, 0.08, -0.08, D.head);
      D.eyes = [-0.04, 0.04].map(x => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.018, 14), new THREE.MeshBasicMaterial({ color: '#0a0a0a' })); m.position.set(x, 0.095, 0.071); D.head.add(m); return m; });
      const nose = new THREE.Mesh(new THREE.CircleGeometry(0.012, 3), new THREE.MeshBasicMaterial({ color: '#c01818' })); nose.position.set(0, 0.065, 0.071); nose.rotation.z = -Math.PI / 2; D.head.add(nose);
      const mouth = box(0.05, 0.006, 0.002, new THREE.MeshBasicMaterial({ color: '#c01818' }), 0, 0.04, 0.071, D.head);
      const legM = new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.9 });
      D.legs = [-0.05, 0.05].map(x => { const g = new THREE.Group(); g.position.set(x, 0.03, 0.02); doll.add(g); box(0.07, 0.26, 0.07, legM, 0, -0.13, 0, g); box(0.075, 0.05, 0.09, '#111', 0, -0.27, 0.01, g); return g; });
      D.arms = [-1, 1].map(sx => { const g = new THREE.Group(); g.position.set(sx * 0.125, 0.2, 0); doll.add(g); box(0.05, 0.18, 0.05, '#f4f0e8', 0, -0.09, 0, g); return g; });
    }
    const dollGlow = glow('#ffd0a0', 0.9, 0.9, 0); dollGlow.position.y = 0.2; doll.add(dollGlow);
    const eyeGlows = D.eyes.map(m => { const g = glow('#ff2010', 0.08, 0.08, 0); g.position.copy(m.position); g.position.z += 0.01; D.head.add(g); return g; });
    function pose(crossed, folded) {
      D.legs[0].rotation.set(-Math.PI / 2 + (crossed ? 0.25 : 0), crossed ? 0.35 : 0.08, 0); D.legs[1].rotation.set(-Math.PI / 2 - (crossed ? 0.05 : 0), crossed ? -0.2 : -0.08, 0);
      D.legs[0].position.y = crossed ? 0.08 : 0.03;
      D.arms[0].rotation.set(folded ? -1.35 : -0.1, 0, folded ? 0.65 : -0.15); D.arms[1].rotation.set(folded ? -1.25 : -0.1, 0, folded ? -0.6 : 0.15);
    }
    // seats (world positions and facing)
    const seatA = { p: new THREE.Vector3(-1.55, 0.45, -1.52), ry: 0.5 }, seatB = { p: new THREE.Vector3(1.68, 0.5, -1.28), ry: -0.6 };
    const inBox = { p: new THREE.Vector3(0, 0.62, -0.4), ry: 0 };

    // notes
    const noteTex = (txt) => canvasTex(512, 380, (g) => { g.fillStyle = '#e9dcb8'; g.fillRect(0, 0, 512, 380); g.fillStyle = 'rgba(120,90,40,.25)';
      for (let i = 0; i < 40; i++) g.fillRect(r() * 512, r() * 380, 2 + r() * 10, 2 + r() * 10);
      g.fillStyle = '#2a2a3a'; g.font = 'bold 88px "Comic Sans MS", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(256, 190); g.rotate(-0.08);
      txt.split('\n').forEach((l, i, a) => g.fillText(l, 0, (i - (a.length - 1) / 2) * 96)); g.restore(); });
    const mkNote = (txt, x, z, rz) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.22), new THREE.MeshStandardMaterial({ map: noteTex(txt), roughness: 0.95 }));
      m.rotation.set(-Math.PI / 2, 0, rz); m.position.set(x, 0.505, z); scene.add(m); return m; };
    const notes = [mkNote('Help us', 0.05, -0.38, 0.15), mkNote('Help Lou', -0.3, -0.5, -0.3), mkNote('Help us', 0.32, -0.28, 0.4)];
    // candle (the medium)
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 12), std('#eee6d0')); candle.position.set(0.25, 0.59, -0.55); scene.add(candle);
    const flame = glow('#ffb050', 0.08, 0.15, 1); flame.position.set(0.25, 0.73, -0.55); scene.add(flame);
    const candleL = new THREE.PointLight('#ff9a50', 0, 4, 1.5); candleL.position.set(0.25, 0.8, -0.55); scene.add(candleL);
    // claw marks on a white shirt (on the sofa)
    const shirtTex = canvasTex(512, 512, (g) => { g.fillStyle = '#e8e4dc'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.moveTo(0, i * 9); g.lineTo(512, i * 9 + 30); g.stroke(); }
      g.strokeStyle = '#a01010'; g.lineCap = 'round'; [0, 1, 2].forEach(i => { g.lineWidth = 9 - i; g.beginPath(); g.moveTo(170 + i * 55, 120); g.bezierCurveTo(190 + i * 55, 220, 210 + i * 55, 300, 250 + i * 55, 400); g.stroke(); }); });
    const shirt = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshStandardMaterial({ map: shirtTex, roughness: 0.9 })); shirt.rotation.set(-Math.PI / 2, 0, 0.3); shirt.position.set(2.3, 0.43, 1.3); scene.add(shirt);

    // ===================== MUSEUM (x = 50) =====================
    const MX = 50;
    box(8, 0.04, 8, '#1a1614', MX, 0, 0); box(8, 3, 0.1, '#2a2420', MX, 1.5, -2.5);
    const shelves = []; for (let i = 0; i < 6; i++) shelves.push(box(0.5 + r() * 0.4, 0.3 + r() * 0.6, 0.3, ['#3a2a1a', '#5a4a3a', '#2a2a3a'][i % 3], MX - 3 + i * 1.2 + (i > 2 ? 1.6 : 0), 0.9 + r() * 0.6, -2.3));
    box(1.0, 0.7, 0.7, '#3a2618', MX, 0.35, -1.0);                                  // base
    const glassM = new THREE.MeshPhysicalMaterial({ color: '#b8c8d0', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
    const caseG = new THREE.Group(); caseG.position.set(MX, 0.7, -1.0); scene.add(caseG);
    box(0.94, 1.1, 0.02, glassM, 0, 0.55, -0.32, caseG); box(0.02, 1.1, 0.64, glassM, -0.46, 0.55, 0, caseG); box(0.02, 1.1, 0.64, glassM, 0.46, 0.55, 0, caseG); box(0.94, 0.02, 0.64, '#3a2618', 0, 1.1, 0, caseG);
    [[-0.47, -0.33], [0.47, -0.33], [-0.47, 0.33], [0.47, 0.33]].forEach(([x, z]) => box(0.05, 1.12, 0.05, '#3a2618', x, 0.56, z, caseG));
    const caseDoor = new THREE.Group(); caseDoor.position.set(-0.45, 0, 0.33); caseG.add(caseDoor); box(0.9, 1.08, 0.02, glassM, 0.45, 0.55, 0, caseDoor);
    box(0.06, 0.12, 0.04, '#b8a040', 0.82, 0.55, 0.02, caseDoor);
    const lock = box(0.06, 0.08, 0.03, '#c8b050', 0.88, 0.55, 0.03, caseDoor);
    const miniChair = new THREE.Group(); box(0.32, 0.04, 0.3, '#5a3a22', 0, 0.22, 0, miniChair); box(0.32, 0.35, 0.04, '#5a3a22', 0, 0.4, -0.14, miniChair); caseG.add(miniChair); miniChair.position.z = -0.05;
    const plaque = textPlane(['WARNING', 'POSITIVELY', 'DO NOT OPEN'], { w: 0.5, h: 0.3, px: 512, bg: '#151515', fg: '#f0e8d0', font: 'bold 66px Georgia' });
    plaque.position.set(0, 1.3, 0.34); caseG.add(plaque);
    const spot = new THREE.SpotLight('#ffe8c8', 0, 6, 0.4, 0.5, 1.2); spot.position.set(MX + 0.4, 2.9, 0.4); spot.target.position.set(MX, 0.9, -1.0); scene.add(spot, spot.target);

    // --- camera ---
    const CAM = sortKeys([
      [0, 0.2, 1.55, 1.6, 0.45, -0.18, 56], [0.9, 0.2, 1.55, 1.6, 0.45, -0.18, 56], [1.4, 0.2, 1.55, 1.6, 2.6, -0.05, 62], [2.0, 0.2, 1.55, 1.6, 2.6, -0.05, 62], [2.4, 0.2, 1.55, 1.6, -0.6, -0.18, 52], [e(0), 0.4, 1.5, 1.2, -0.6, -0.22, 44], // hook
      [s(1), 0, 1.5, 1.1, 0, -0.55, 58], [e(1), 0, 1.3, 0.5, 0, -0.75, 46],                                          // the gift
      [s(2), 0.8, 1.6, 3.8, 0, -0.1, 62], [s(2) + 1.3, 0.8, 1.6, 2.6, -0.1, -0.12, 60], [e(2), 0.9, 1.5, 1.7, -0.5, -0.2, 50], // coming home
      [s(3), 0.95, 1.05, -0.2, -0.53, -0.3, 50], [e(3), 1.05, 1.0, -0.35, -0.53, -0.3, 42],                           // legs crossed
      [s(4), 0, 1.4, 0.6, 0, -0.85, 56], [e(4), 0, 1.2, 0.2, 0, -1.0, 48],                                            // notes
      [s(5), 0.05, 0.95, -0.2, 0, -1.25, 46], [e(5) + 0.4, 0.05, 0.85, -0.3, 0, -1.35, 36],                           // HELP US
      [s(6), 0.3, 1.15, 0.2, 0.2, -0.9, 52], [e(6), 0.2, 1.05, 0.0, 0.1, -1.0, 46],
      [s(7), -0.3, 1.25, 0.9, 0.0, -0.4, 60], [e(7), -0.1, 1.15, 0.5, -0.25, -0.35, 50],                            // medium, candle
      [s(8), 0.9, 1.1, 0.0, -0.75, -0.3, 54], [e(8), 1.05, 1.0, -0.3, -0.7, -0.3, 44],                               // spirit in the doll
      [s(9), 2.0, 1.3, 1.85, -0.5, -0.95, 54], [e(9), 2.1, 1.15, 1.65, -0.5, -1.05, 46],                              // claw marks
      [s(10), -2.1, 1.25, 1.4, 0.9, -0.55, 52], [e(10), -2.3, 1.1, 1.1, 0.9, -0.6, 42],                            // phone: the Warrens
      [s(11), 0.95, 1.0, -0.2, -0.53, -0.27, 46], [e(11), 1.1, 0.95, -0.42, -0.53, -0.28, 34],                       // never a little girl
      [s(12), MX + 0.3, 1.5, 2.6, 0.06, -0.08, 60], [e(12), MX + 0.15, 1.45, 1.6, 0.04, -0.1, 52],                   // museum
      [s(13), MX, 1.95, 0.9, 0, -0.04, 52], [e(13), MX, 1.98, 0.55, 0, -0.03, 46],                                     // sign
      [s(14), MX + 0.1, 1.45, 1.4, 0.03, -0.12, 54], [END, MX + 0.05, 1.35, 0.55, 0, -0.18, 46],                     // would you open it?
    ]);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      pitch += 0.005 * Math.sin(t * 1.3); yaw += 0.005 * Math.sin(t * 0.9);
      const walk = t > s(2) && t < s(2) + 1.3 ? 1 : 0; y += walk * 0.03 * Math.abs(Math.sin(t * 6));
      const roll = kick(t, 2.4, 0.03) + kick(t, s(5), 0.02) + kick(t, s(11), 0.025) + kick(t, END - 1.0, 0.02);
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();

      // where is the doll?
      let seat = seatA, crossed = false, folded = false;
      if (t > 1.6 && t < s(1)) seat = seatB;
      else if (t >= s(1) && t < s(2)) seat = inBox;
      else if (t >= s(2) && t < s(4)) { seat = seatB; crossed = t > s(3) - 0.3; folded = crossed; }
      else if (t >= s(4) && t < s(7)) seat = seatA;
      else if (t >= s(7) && t < s(12)) { seat = seatB; crossed = folded = t > s(11) - 0.3; }
      const inMuseum = t >= s(12) - 0.1;
      if (inMuseum) { doll.position.set(MX, 0.7 + 0.24 + 0.05, -1.05); doll.rotation.y = 0; }
      else { doll.position.copy(seat.p); doll.position.y += 0.06; doll.rotation.y = seat.ry; }
      doll.visible = !(t > 1.6 && t < 1.75);
      pose(crossed || inMuseum, folded);
      D.head.rotation.z = t > s(11) ? 0.12 : 0.05; D.head.rotation.y = t > 2.0 && t < s(1) ? 0.3 : 0;
      gift.visible = t > s(1) - 0.2 && t < s(2);
      // door opens when Donna comes home
      door.rotation.y = -1.3 * ss(s(2), s(2) + 0.9, t) * (1 - ss(s(4) - 0.5, s(4), t));
      notes.forEach((n, i) => n.visible = t > s(4) + 0.3 + i * 0.5 && t < s(7));
      const cOn = t > s(7) && t < s(9); candle.visible = flame.visible = cOn; candleL.intensity = cOn ? 2.2 * (0.85 + 0.15 * Math.sin(t * 13)) : 0;
      dollGlow.material.opacity = t > s(8) && t < s(9) ? 0.35 * ss(s(8), s(8) + 1, t) * (0.8 + 0.2 * Math.sin(t * 5)) : 0;
      eyeGlows.forEach(g => g.material.opacity = t > s(11) + 0.8 && t < s(12) ? 0.9 : (t > END - 0.6 ? 0.9 : 0));
      shirt.visible = t > s(9) - 0.2 && t < s(10);
      phone.position.y = 0.5 + (t > s(10) && t < e(10) && Math.sin(t * 40) > 0 ? 0.008 : 0); phone.rotation.z = t > s(10) && t < e(10) ? 0.04 * Math.sin(t * 60) : 0;
      // lights
      const dark = t > s(11) && t < s(12);
      lampL.intensity = dark ? 0.6 * (Math.sin(t * 31) > 0.3 ? 1 : 0.2) : t > s(7) && t < s(9) ? 1.2 : 5;
      hemi.intensity = inMuseum ? 0.35 : dark ? 0.35 : 0.8;
      spot.intensity = inMuseum ? 40 * (t > s(14) ? (Math.sin(t * 27) > -0.7 ? 1 : 0.3) : 1) : 0;
      // the case door opens a crack at the very end
      caseDoor.rotation.y = -0.22 * ss(END - 1.2, END - 0.6, t);

      // HUD
      if (t < s(1)) { ui.label('TRUE STORY'); ui.counter('1970', 'red'); }
      else if (t < s(4)) { const n = t < s(2) + 2 ? 0 : t < s(3) ? 1 : 2; ui.label('TIMES IT MOVED'); ui.counter(String(n), n ? 'red' : ''); }
      else if (t < s(7)) { const n = notes.filter(m => m.visible).length; ui.label('NOTES FOUND'); ui.counter(String(n), n ? 'red' : ''); }
      else if (t < s(9)) { ui.label('THE GIRL'); ui.counter('ANNABELLE'); }
      else if (t < s(10)) { ui.label('ATTACKS'); ui.counter('1', 'red'); }
      else if (t < s(12)) { ui.label('CALLED IN'); ui.counter('THE WARRENS'); }
      else { ui.label('LOCKED AWAY'); ui.counter('50+ YEARS', 'red'); }
      ui.pop(1 + 0.35 * [s(1), s(2) + 2, s(3), s(4) + 0.3, s(4) + 0.8, s(4) + 1.3, s(9), s(12)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));

      ui.set('redflash', Math.max(t >= 2.4 ? 0.35 * Math.exp(-(t - 2.4) * 4) : 0, t >= s(5) ? 0.35 * Math.exp(-(t - s(5)) * 3) : 0, t >= s(9) ? 0.3 * Math.exp(-(t - s(9)) * 3) : 0, t >= s(11) + 0.8 ? 0.4 * Math.exp(-(t - (s(11) + 0.8)) * 3) : 0));
      ui.set('flash', Math.max(...[s(1), s(4), s(7), s(12)].map(c => t >= c && t < c + 0.25 ? 0.5 * (1 - (t - c) / 0.25) : 0)));
      ui.set('black', t > 1.5 && t < 1.75 ? 0.9 : 0);
    };
  },
  sfx(S, { s, e, END }) {
    // room tone, a clock, a creepy music box that keeps returning
    S.noise(0, END, { brown: true, freq: 350, gain: 0.2, attack: 1, release: 0.5 });
    for (let t = 0.25; t < s(12); t += 1) S.noise(t, t + 0.03, { type: 'highpass', freq: 3200, gain: 0.05, attack: 0.001, release: 0.02 });
    const box = [659.3, 587.3, 523.3, 587.3, 659.3, 659.3, 659.3, 0, 587.3, 587.3, 587.3, 0, 659.3, 784, 784];
    S.bells(0.1, box.slice(0, 7), 0.32, 0.06);
    S.hit(2.4, 0.6); S.whisper(2.3, 1.2, 0.1);
    S.bells(s(1) + 0.3, [523.3, 659.3, 784, 1046.5], 0.25, 0.05);
    // door, keys, steps
    S.noise(s(2) - 0.1, s(2) + 0.15, { type: 'bandpass', freq: 4000, q: 3, gain: 0.12, attack: 0.01, release: 0.1 }); S.creak(s(2) + 0.1, 0.9, 0.2, 360);
    for (let t = s(2) + 0.2; t < s(2) + 1.4; t += 0.45) S.step(t, 'other', 0.25);
    S.hit(s(2) + 2.0, 0.45); S.pad([58.3, 61.7], s(2) + 2, s(4), 0.04, { type: 'sawtooth', lp: 320 });
    S.bells(s(3) + 0.2, box.slice(7, 12).map(f => f && f * 0.94), 0.4, 0.05);
    // notes: paper rustle + pencil scratch
    [0.3, 0.8, 1.3].forEach(d => S.noise(s(4) + d, s(4) + d + 0.35, { type: 'bandpass', freq: 2500, q: 0.8, gain: 0.15, attack: 0.05, release: 0.25 }));
    S.hit(s(5), 0.55); S.whisper(s(5), 0.9, 0.18); S.cut(s(5) + 0.9, s(6));
    // the medium: drone, candle, whispers
    S.pad([65.4, 77.8, 98], s(7), s(9), 0.045, { type: 'triangle', lp: 600 }); S.whisper(s(7) + 1, 2, 0.1); S.whisper(s(8), 1.6, 0.14);
    S.bells(s(8) + 0.1, [987.8, 0, 880, 0, 784], 0.25, 0.04);
    // claw marks
    [0, 0.12, 0.24].forEach(d => S.noise(s(9) + 0.2 + d, s(9) + 0.32 + d, { type: 'bandpass', freq: 1800, q: 2, gain: 0.25, attack: 0.01, release: 0.1, sweepTo: 600 }));
    S.hit(s(9), 0.55);
    // phone ringing (old bell ring)
    for (let t = s(10); t < e(10); t += 1.6) for (let k = 0; k < 14; k++) S.tone(t + k * 0.05, 0.05, 1350, 1350, { type: 'square', gain: 0.04 });
    // never a little girl: everything drops, deep growl
    S.cut(s(11) - 0.05, s(11) + 0.8); S.hit(s(11) + 0.8, 0.7); S.tone(s(11) + 0.8, 2.0, 60, 40, { type: 'sawtooth', gain: 0.12, to: S.fx, send: 0.6 });
    S.pad([46.2, 49], s(11) + 0.8, END, 0.05, { type: 'sawtooth', lp: 260 });
    // museum: big room, slow heartbeat, music box broken at the end
    S.heart(s(12), END - 0.6, 70, 0.3);
    S.bells(s(14), box.slice(0, 5).map(f => f * 0.9), 0.35, 0.05);
    S.creak(END - 1.2, 0.8, 0.22, 420); S.riser(END - 2, END, 0.15); S.hit(END, 0.75);
  },
});
