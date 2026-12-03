// True story / legend: Robert the Doll (Key West, Florida). Claims are framed as claims.
import { boot, THREE, clamp, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, textPlane, std, box as _box, person, walkPose } from '../shorts-lib/engine.js';
import { addFace } from '../shorts-lib/faces.js';

boot({
  title: '<span class="red">Robert</span> the doll',
  speakers: { af_sky: { name: 'GENE, AGE 4', color: '#9fd0ff' }, bf_emma: { name: 'LETTER FROM A VISITOR', color: '#ffd28a' } },
  endHTML: `<div class="tag">TRUE STORY?</div>
    <div class="q">Would <span class="red">you</span> ask him first?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>YES</div><div><b>&#128172;</b>NO</div></div>
    <div class="fact">Robert is real and sits in the Fort East Martello Museum in Key West. Many people say he inspired the horror doll Chucky.</div>
    <div class="follow">Follow for more true stories</div>`,
  exposure: 1.15,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    scene.background = new THREE.Color('#06070a'); scene.fog = new THREE.Fog('#06070a', 8, 60);
    const hemi = new THREE.HemisphereLight('#c8d0e0', '#2a2620', 0.4); scene.add(hemi);
    const sun = new THREE.DirectionalLight('#ffd0a0', 0); sun.position.set(-20, 15, 20); scene.add(sun);
    const fill = new THREE.PointLight('#e0d8d0', 0.5, 4, 1.5); camera.add(fill); scene.add(camera);
    const r = rng(1904);

    // ---------- Robert ----------
    const dollFace = canvasTex(256, 276, (g, W, H) => { g.fillStyle = '#c8a888'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,60,40' : '220,200,180'},.18)`; g.fillRect(r() * W, r() * H, 2 + r() * 12, 2 + r() * 8); }
      g.strokeStyle = 'rgba(60,40,30,.5)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); const x = r() * W, y = r() * H; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 50, y + r() * 40); g.stroke(); }
      [[88, 120], [168, 120]].forEach(([x, y]) => { g.fillStyle = 'rgba(40,20,10,.35)'; g.beginPath(); g.arc(x, y + 2, 20, 0, 7); g.fill(); g.fillStyle = '#050505'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(x - 4, y - 5, 3, 0, 7); g.fill(); });
      g.strokeStyle = '#3a1a10'; g.lineWidth = 4; g.beginPath(); g.moveTo(100, 200); g.quadraticCurveTo(128, 196, 156, 200); g.stroke();
      g.lineWidth = 2; for (let x = 104; x < 156; x += 9) { g.beginPath(); g.moveTo(x, 194); g.lineTo(x, 206); g.stroke(); }
      g.fillStyle = 'rgba(150,60,40,.25)'; g.beginPath(); g.arc(70, 170, 18, 0, 7); g.arc(186, 170, 18, 0, 7); g.fill(); });
    function makeRobert(sc = 0.5) { const p = person({ shirt: '#e6e0d0', pants: '#e6e0d0', skin: '#c8a888', hair: '#6a4a2a', h: sc, face: false, shoes: '#3a2a1a' });
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.29), new THREE.MeshStandardMaterial({ map: dollFace, roughness: 0.9 })); f.position.set(0, 0.15, 0.137); p.userData.head.add(f);
      box(0.5, 0.18, 0.06, '#1a2440', 0, 1.42, -0.12, p); box(0.48, 0.05, 0.27, '#1a2440', 0, 1.52, 0, p);                               // sailor collar
      const tie = box(0.08, 0.16, 0.02, '#9a1a1a', 0, 1.38, 0.14, p);
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 20), std('#f0ece0')); hat.position.y = 0.33; p.userData.head.add(hat);
      const lion = new THREE.Group(); box(0.14, 0.12, 0.2, '#c89a40', 0, 0, 0, lion); box(0.16, 0.16, 0.08, '#8a5a20', 0, 0.06, 0.12, lion); box(0.09, 0.09, 0.04, '#d8aa50', 0, 0.06, 0.17, lion);
      lion.position.set(0.12, 0.95, 0.3); p.add(lion); return p; }
    const sit = (p, x, y, z, ry) => { p.position.set(x, y - 0.88 * p.scale.x, z); p.rotation.set(0, ry, 0); p.userData.legL.rotation.x = p.userData.legR.rotation.x = -Math.PI / 2; p.userData.armL.rotation.x = p.userData.armR.rotation.x = -0.7; };

    // ---------- A: the house (x 0), Key West ----------
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), std('#5a6a3a')); sand.rotation.x = -Math.PI / 2; scene.add(sand);
    box(60, 0.05, 6, '#4a4844', 0, 0.02, 9);
    const house = new THREE.Group(); scene.add(house);
    box(8, 5.6, 6, '#e8e4da', 0, 2.8, 0, house); const roofG = new THREE.Mesh(new THREE.ConeGeometry(5.8, 2.4, 4), std('#6a3a2a')); roofG.position.set(0, 6.8, 0); roofG.rotation.y = Math.PI / 4; roofG.scale.z = 0.75; house.add(roofG);
    const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 7.6, 10), std('#e8e4da')); tur.position.set(3.6, 3.8, 2.6); house.add(tur);
    const turR = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.4, 10), std('#6a3a2a')); turR.position.set(3.6, 8.8, 2.6); house.add(turR);
    box(8.6, 0.2, 2.2, '#c8c0b0', -0.3, 0.1, 4.1, house); box(8.6, 0.12, 2.3, '#6a3a2a', -0.3, 3.0, 4.1, house); [-4.2, -1.6, 1.0].forEach(x => box(0.18, 2.9, 0.18, '#f4f0e8', x, 1.5, 5.0, house));
    for (let x = -4.2; x < 2.2; x += 0.35) box(0.06, 0.8, 0.06, '#f4f0e8', x, 0.5, 5.05, house);
    const winM = () => new THREE.MeshBasicMaterial({ color: '#2a2a30' });
    const W = { low: [-2.2, 1.7, 3.02], up: [-2.2, 4.4, 3.02], tur: [3.6, 6.0, 3.92] };
    const wins = {}; Object.entries(W).forEach(([k, [x, y, z]]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.4), winM()); m.position.set(x, y, z); scene.add(m);
      box(1.2, 0.1, 0.1, '#f4f0e8', x, y - 0.75, z + 0.02); box(1.2, 0.1, 0.1, '#f4f0e8', x, y + 0.75, z + 0.02); box(0.06, 1.4, 0.06, '#f4f0e8', x, y, z + 0.03); wins[k] = m; });
    const door = box(1.0, 2.2, 0.06, '#3a2a1a', 1.0, 1.1, 3.02);
    const palm = (x, z, h) => { const g = new THREE.Group(); for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, h / 8, 7), std('#6a5a40')); c.position.set(Math.sin(i * 0.3) * 0.3, h / 16 + i * h / 8, 0); g.add(c); }
      for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 0.5), std('#2a5a2a')); l.position.set(Math.sin(2.1) * 0.3 + Math.cos(i * 0.9) * 1.2, h, Math.sin(i * 0.9) * 1.2); l.rotation.set(0, -i * 0.9, -0.35); g.add(l); }
      g.position.set(x, 0, z); scene.add(g); };
    palm(-6.5, 4, 7); palm(7, 5.5, 8); palm(-9, -2, 6.5); palm(10, 0, 7.5);
    const robA = makeRobert(0.5); scene.add(robA);
    const gene = person({ shirt: '#e8e0c8', pants: '#5a4a3a', skin: '#e8c0a0', hair: '#c89a50', h: 0.62 }); scene.add(gene);
    const winLight = new THREE.PointLight('#ffcc88', 0, 5, 1.5); scene.add(winLight);

    // ---------- B: Gene's room (x 60) ----------
    const B = 60; box(5, 0.1, 5, '#5a3a24', B, 0, 0); box(5, 3, 0.1, '#6a7a6a', B, 1.5, -2.5); box(0.1, 3, 5, '#6a7a6a', B - 2.5, 1.5, 0); box(0.1, 3, 5, '#6a7a6a', B + 2.5, 1.5, 0);
    const bWin = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), new THREE.MeshBasicMaterial({ color: '#2a3a5a' })); bWin.position.set(B + 2.44, 1.7, -0.6); bWin.rotation.y = -Math.PI / 2; scene.add(bWin);
    box(1.0, 0.45, 2.0, '#4a2a1a', B - 1.7, 0.23, -1.2); box(0.95, 0.1, 1.9, '#e8e4dc', B - 1.7, 0.5, -1.2); box(0.6, 0.1, 0.35, '#f4f0ea', B - 1.7, 0.58, -2.0);
    box(0.5, 0.45, 0.5, '#6a4a2a', B + 0.6, 0.23, -1.9); box(0.5, 0.6, 0.06, '#6a4a2a', B + 0.6, 0.75, -2.15);                                    // little chair
    box(1.4, 0.06, 0.35, '#5a3a24', B + 1.0, 1.4, -2.3);                                                                                          // shelf
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.3, 14), std('#3a6aa0', { roughness: 0.3 })); scene.add(vase);
    const shards = [...Array(8)].map(() => box(0.06, 0.02, 0.05, '#3a6aa0', 0, -10, 0));
    const toys = [['#c83a2a', 0.2], ['#3a8a3a', 0.15], ['#e8c040', 0.12]].map(([c, sz], i) => box(sz, sz, sz, c, B - 0.3 + i * 0.4, sz / 2, 0.8 - i * 0.3));
    const moonB = new THREE.PointLight('#8aa0d8', 1.2, 7, 1.4); moonB.position.set(B + 2.0, 1.8, -0.6); scene.add(moonB);
    const lampB = new THREE.PointLight('#ffc888', 0, 6, 1.4); lampB.position.set(B - 0.5, 2.6, 0.5); scene.add(lampB);
    const doorGlow = new THREE.PointLight('#ffb070', 0, 4, 1.5); doorGlow.position.set(B, 1.6, 2.4); scene.add(doorGlow);
    const robB = makeRobert(0.5); scene.add(robB);
    const geneB = person({ shirt: '#e8e0c8', pants: '#e8e0c8', skin: '#e8c0a0', hair: '#c89a50', h: 0.62 }); scene.add(geneB);

    // ---------- C: the turret attic (x 120) ----------
    const C = 120; box(5, 0.1, 5, '#4a3424', C, 0, 0); box(5, 3, 0.1, '#7a6a58', C, 1.5, -2.5); box(0.1, 3, 5, '#7a6a58', C - 2.5, 1.5, 0); box(0.1, 3, 5, '#7a6a58', C + 2.5, 1.5, 0);
    const cWin = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.3), new THREE.MeshBasicMaterial({ color: '#4a5a7a' })); cWin.position.set(C, 1.7, -2.44); scene.add(cWin);
    box(0.55, 0.45, 0.5, '#6a4a2a', C + 0.5, 0.23, -1.7); box(0.55, 0.6, 0.06, '#6a4a2a', C + 0.5, 0.75, -1.95);
    const rocker = new THREE.Group(); box(0.6, 0.06, 0.6, '#5a3a24', 0, 0.45, 0, rocker); box(0.6, 0.9, 0.06, '#5a3a24', 0, 0.9, -0.3, rocker); [-0.3, 0.3].forEach(x => box(0.05, 0.05, 1.0, '#5a3a24', x, 0.05, 0, rocker));
    rocker.position.set(C - 0.7, 0, -1.1); rocker.rotation.y = 0.5; scene.add(rocker);
    const easel = new THREE.Group(); box(0.05, 1.6, 0.05, '#6a4a2a', -0.35, 0.8, 0, easel); box(0.05, 1.6, 0.05, '#6a4a2a', 0.35, 0.8, 0, easel); box(0.9, 0.7, 0.03, '#e8e0c8', 0, 1.2, 0.04, easel);
    easel.position.set(C + 1.6, 0, 0.2); easel.rotation.y = -0.8; scene.add(easel);
    const attL = new THREE.PointLight('#ffc888', 0, 6, 1.4); attL.position.set(C, 2.6, 0); scene.add(attL);
    const moonC = new THREE.PointLight('#8aa0d8', 1.0, 6, 1.4); moonC.position.set(C, 1.8, -2.0); scene.add(moonC);
    const robC = makeRobert(0.5); scene.add(robC);
    const oldGene = person({ shirt: '#3a3a44', pants: '#2a2a30', skin: '#e0b898', hair: '#d8d8d8', h: 1.0 }); scene.add(oldGene);

    // ---------- D: the museum (x 180) ----------
    const D = 180; box(10, 0.1, 8, '#3a3634', D, 0, 0); box(10, 4, 0.1, '#5a2a2a', D, 2, -3); box(0.1, 4, 8, '#5a2a2a', D - 5, 2, 0);
    box(1.6, 0.9, 1.0, '#2a201a', D, 0.45, -2.2);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 0.95), new THREE.MeshStandardMaterial({ color: '#c8e0e8', transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.3 })); glass.position.set(D, 1.6, -2.2); scene.add(glass);
    [[-0.75, -0.475], [0.75, -0.475], [-0.75, 0.475], [0.75, 0.475]].forEach(([x, z]) => box(0.03, 1.4, 0.03, '#b8a060', D + x, 1.6, -2.2 + z));
    const robD = makeRobert(0.5); scene.add(robD);
    const spot = new THREE.SpotLight('#ffe8c8', 14, 8, 0.45, 0.5, 1.2); spot.position.set(D + 0.4, 3.9, -0.8); spot.target.position.set(D, 1.1, -2.2); scene.add(spot, spot.target);
    const musH = new THREE.PointLight('#ffd8b0', 0.8, 9, 1.4); musH.position.set(D + 1, 3, 1); scene.add(musH);
    // letters on the side wall
    const hand = ['Dear Robert', 'I am sorry', 'Please forgive', 'Sorry Robert!', 'Dear Robert,', 'I took your', 'picture...', 'please stop', 'the bad luck', 'Forgive me'];
    const letters = []; for (let i = 0; i < 46; i++) { const tx = canvasTex(160, 200, (g, w, h) => { g.fillStyle = ['#f0ead8', '#e8e8f0', '#f4e8c8', '#ffffff'][i % 4]; g.fillRect(0, 0, w, h);
        g.fillStyle = '#1a2a6a'; g.font = 'italic 20px Georgia'; for (let k = 0; k < 6; k++) g.fillText(k === 0 ? hand[i % hand.length] : '~~~~ ~~ ~~~~~'.slice(0, 6 + ((i + k) % 7)), 12, 30 + k * 28); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.4), new THREE.MeshStandardMaterial({ map: tx })); m.position.set(D - 4.94, 0.9 + (i % 6) * 0.48 + (r() - 0.5) * 0.08, -2.6 + Math.floor(i / 6) * 0.46 + (r() - 0.5) * 0.08);
      m.rotation.set(0, Math.PI / 2, (r() - 0.5) * 0.2); scene.add(m); letters.push(m); }
    const bigLetter = textPlane(['Dear Robert,', '', 'Sorry I took your', 'picture without asking.', '', 'Please... forgive me.', '', '— a visitor'], { w: 0.7, h: 0.9, px: 560, font: 'italic 44px Georgia', bg: '#f4eedc', fg: '#1a2a6a', align: 'left' });
    bigLetter.position.set(D - 4.9, 2.0, 2.2); bigLetter.rotation.y = Math.PI / 2; scene.add(bigLetter);

    // phone overlay (POV) for the hook and the photo beat
    const phoneT = canvasTex(540, 1000, (g, w, h) => { g.fillStyle = '#0a0a0c'; g.beginPath(); g.roundRect(0, 0, w, h, 60); g.fill(); g.clearRect(24, 90, w - 48, h - 260);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h - 85, 42, 0, 7); g.fill(); g.strokeStyle = '#0a0a0c'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h - 85, 34, 0, 7); g.stroke();
      g.fillStyle = '#ffd23a'; g.font = 'bold 28px Arial'; g.textAlign = 'center'; g.fillText('PHOTO', w / 2, h - 150); g.fillStyle = '#888'; g.fillText('VIDEO', w / 2 - 140, h - 150); g.fillText('PORTRAIT', w / 2 + 150, h - 150);
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.strokeRect(w / 2 - 70, 420, 140, 140); });
    const phone = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.63), new THREE.MeshBasicMaterial({ map: phoneT, transparent: true, depthTest: false })); phone.renderOrder = 10; camera.add(phone);
    const crackT = canvasTex(540, 1000, (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(330, 380); let x = 330, y = 380; for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 160; y += (r() - 0.5) * 200; g.lineTo(x, y); } g.stroke(); } });
    const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.63), new THREE.MeshBasicMaterial({ map: crackT, transparent: true, depthTest: false })); crack.renderOrder = 11; camera.add(crack);

    // ---------- camera ----------
    const N = [0, 1.32, -2.05];   // Robert's face in the case (offset from D)
    const CAM = lookKeys([
      [0, D + 0.3, 1.4, 0.6, D, 1.32, -2.05, 40], [e(0), D + 0.1, 1.36, -0.9, D, 1.32, -2.05, 30],                         // hook: the phone points at him
      [s(1), -6, 2.0, 22, 0, 4.2, 0, 50], [s(1) + 4.5, -3, 1.6, 15, 0, 3.0, 0, 46], [e(1), 0.4, 1.1, 9.0, 0.2, 0.7, 5.6, 40],  // Key West house, the boy gets the doll
      [s(2), -3, 1.4, 11, -0.5, 0.5, 7.5, 44], [s(2) + 3.0, -1.5, 1.3, 10, 1.0, 0.5, 7.0, 44],                                   // everywhere
      [s(2) + 3.05, B + 1.2, 1.5, 1.5, B - 1.7, 0.6, -1.5, 50], [e(2), B + 0.9, 1.4, 1.0, B - 1.7, 0.6, -1.6, 46],              // sleeps next to him
      [s(3), B + 1.6, 1.6, 2.0, B + 0.7, 1.2, -2.0, 50], [e(3), B + 1.2, 1.4, 1.3, B + 0.6, 1.0, -2.0, 46],                      // the vase falls
      [s(4), B - 0.3, 1.15, 0.4, B - 1.7, 1.05, -1.4, 38], [e(4) + 0.2, B - 0.4, 1.12, 0.2, B - 1.7, 1.05, -1.4, 34],          // "Robert did it!"
      [s(5), B, 1.5, 3.4, B + 0.4, 0.9, -1.6, 46], [e(5), B + 0.2, 1.3, 1.4, B + 0.6, 0.8, -1.9, 36],                            // giggling, he turns
      [s(6), -3, 1.6, 16, -1, 4.2, 3, 44], [e(6), -1.5, 1.6, 13, 0.6, 4.4, 3, 40],                                                // window to window
      [s(7), C - 1.6, 1.6, 2.2, C, 0.9, -1.3, 48], [e(7), C - 1.2, 1.5, 1.6, C + 0.1, 0.9, -1.4, 44],                             // the attic, old Gene
      [s(8), C + 1.8, 0.9, 2.2, C - 0.6, 0.8, -1.0, 46], [e(8), C + 1.4, 0.9, 1.6, C - 0.4, 0.8, -1.2, 40],                       // footsteps
      [s(9), D + 3.2, 1.7, 3.2, D, 1.3, -2.2, 46], [e(9), D + 2.0, 1.5, 1.6, D, 1.25, -2.2, 40],                                 // the museum
      [s(10), D + 0.3, 1.4, 0.4, D, 1.32, -2.05, 40], [e(10) + 0.2, D + 0.2, 1.36, -0.5, D, 1.32, -2.05, 32],                    // the photo
      [s(11), D - 3.4, 1.8, -1.6, D - 5, 1.9, -1.0, 52], [e(11), D - 3.4, 1.8, 1.0, D - 5, 1.9, 1.6, 50],                        // letters
      [s(12), D - 3.0, 2.0, 2.2, D - 4.9, 2.0, 2.2, 42], [e(12), D - 3.2, 2.0, 2.2, D - 4.9, 2.0, 2.2, 40],                      // the letter
      [s(13), D + 0.5, 1.4, -0.7, D, 1.32, -2.05, 34], [END, D + 0.1, 1.34, -1.25, D, 1.32, -2.05, 22],                         // would you ask him?
    ]);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      yaw += 0.005 * Math.sin(t * 1.1); pitch += 0.004 * Math.sin(t * 1.6);
      const pov = (t < e(0) + 0.2) || (t > s(10) && t < s(11)); if (pov) { yaw += 0.006 * Math.sin(t * 3.1); pitch += 0.005 * Math.sin(t * 2.3); }
      const roll = kick(t, s(3) + 1.6, 0.02) + kick(t, s(10) + 2.6, 0.03) + kick(t, END - 0.8, 0.02);
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();
      phone.visible = pov; phone.scale.setScalar(0.45); crack.scale.setScalar(0.45); phone.position.set(0.0, -0.012, -(0.283 / 0.84) / (2 * Math.tan(fov * Math.PI / 360))); crack.visible = t > s(10) + 2.6 && t < s(11); crack.position.copy(phone.position);

      // outdoor light: golden afternoon (1904) or night (neighbors)
      const outDay = t > s(1) && t < s(2) + 3.0, outNight = t > s(6) && t < s(7);
      sun.intensity = outDay ? 1.6 : 0; hemi.intensity = outDay ? 1.0 : 0.4; scene.background.set(outDay ? '#e8b888' : '#06070a'); scene.fog.color.set(outDay ? '#e8b888' : '#06070a');
      // windows: lit / Robert appears in them
      const k6 = (t - s(6)) / (e(6) - s(6)); const inWin = !outNight ? null : k6 < 0.42 ? 'low' : k6 < 0.55 ? null : k6 < 0.75 ? 'up' : 'tur';
      Object.entries(wins).forEach(([k, m]) => m.material.color.set(outNight && (k === inWin || (k === 'low' && k6 < 0.55)) ? '#d89a50' : outDay ? '#5a6a7a' : '#1a1a20'));
      robA.visible = false; gene.visible = false;
      if (outDay) { gene.visible = true; robA.visible = true;
        if (t < s(2)) { const k = ss(s(1) + 4, e(1), t); gene.position.set(0.2, 0.2, 5.4); gene.rotation.set(0, 0.2, 0); walkPose(gene, 0, 0); gene.userData.armL.rotation.x = gene.userData.armR.rotation.x = -0.9 * k;
          robA.position.set(0.2 + 0.05, 0.2 + lerp(-1.5, 0.48, k), 5.66); robA.rotation.set(0, 0.2, 0); robA.scale.setScalar(0.32); robA.visible = k > 0.05; }
        else { const k = (t - s(2)) / 3; gene.position.set(lerp(-1.5, 2.0, k), 0, 7.6); gene.rotation.set(0, Math.PI / 2, 0); walkPose(gene, t * 8, 0.8); gene.userData.armL.rotation.x = -0.9;
          robA.scale.setScalar(0.32); robA.position.set(gene.position.x + 0.05, 0.48, gene.position.z - 0.25); robA.rotation.set(0, Math.PI / 2, 0); } }
      if (outNight && inWin) { robA.visible = true; robA.scale.setScalar(0.5); const [wx, wy, wz] = W[inWin]; robA.position.set(wx + 0.1, wy - 0.7, wz + 0.05); robA.rotation.set(0, 0, 0); walkPose(robA, 0, 0); }
      winLight.intensity = outNight && inWin ? 2 : 0; if (inWin) winLight.position.set(W[inWin][0], W[inWin][1], W[inWin][2] + 1.2);

      // Gene's room
      const night = t > s(3); lampB.intensity = t < s(3) ? 2.2 : 0; hemi.intensity = t > s(2) + 3 && t < s(6) ? (night ? 0.15 : 0.5) : hemi.intensity;
      doorGlow.intensity = t > s(5) && t < s(6) ? 2.0 : 0;
      geneB.visible = t > s(2) + 3 && t < s(6); robB.visible = geneB.visible;
      if (t < s(3)) { geneB.position.set(B - 1.7, 0.72, -2.0); geneB.rotation.set(-Math.PI / 2, 0, 0); geneB.position.z = -0.3; walkPose(geneB, 0, 0);
        robB.position.set(B - 1.45, 0.62, -0.5); robB.rotation.set(-Math.PI / 2, 0, 0.3); }
      else { const up = t > s(3) + 1.8 && t < s(5); if (up) { sit(geneB, B - 1.7, 0.56, -1.4, 0); geneB.userData.armR.rotation.x = t > s(4) ? -1.5 : -0.4; geneB.userData.armR.rotation.z = t > s(4) ? -0.5 : 0; }
        else { geneB.position.set(B - 1.7, 0.72, -0.3); geneB.rotation.set(-Math.PI / 2, 0, 0); walkPose(geneB, 0, 0); }
        sit(robB, B + 0.6, 0.47, -1.95, -0.2); robB.userData.head.rotation.y = t > s(5) + 2.5 ? -0.9 * ss(s(5) + 2.5, s(5) + 4.5, t) : t > s(4) ? 0.3 : 0; }
      // the vase
      const fall = ss(s(3) + 1.2, s(3) + 1.6, t); vase.position.set(B + 0.9, lerp(1.58, 0.15, fall * fall), lerp(-2.3, -1.8, fall)); vase.rotation.z = fall * 1.6; vase.visible = t < s(3) + 1.6 || t < s(2) + 3;
      shards.forEach((sh, i) => { sh.position.set(t > s(3) + 1.6 ? B + 0.9 + Math.cos(i * 0.8) * (0.15 + i * 0.03) : 0, t > s(3) + 1.6 ? 0.06 : -10, -1.8 + Math.sin(i * 0.8) * (0.15 + i * 0.03)); sh.rotation.y = i; });

      // the attic
      attL.intensity = t > s(7) && t < s(8) ? 2.2 : 0; moonC.intensity = t > s(8) && t < s(9) ? 1.4 : 0.6;
      robC.visible = t > s(7) && t < s(9); sit(robC, C + 0.5, 0.47, -1.7, -0.3); robC.userData.head.rotation.y = t > s(8) + 2 ? -0.6 * ss(s(8) + 2, s(8) + 3.5, t) : 0;
      oldGene.visible = t > s(7) && t < s(8); sit(oldGene, C - 0.7, 0.48, -1.1, 0.5); rocker.rotation.x = t > s(8) ? 0.12 * Math.sin(t * 2.6) : 0.04 * Math.sin(t * 1.2);

      // museum
      robD.visible = t < s(1) || t > s(9); sit(robD, D, 0.92, -2.2, 0); robD.userData.head.rotation.y = t > END - 1.0 ? 0.28 * ss(END - 1.0, END - 0.4, t) : 0;
      spot.intensity = (t > s(10) + 2.6 && t < s(11)) ? (Math.sin(t * 40) > 0.3 ? 14 : 1) : 14;

      // HUD
      let lab, val, cls = '';
      if (t < s(1)) { lab = 'ROBERT THE DOLL'; val = 'ASK FIRST'; cls = 'red'; }
      else if (t < s(7)) { lab = 'KEY WEST'; val = '1904'; if (t > s(4)) { lab = 'WHO DID IT?'; val = 'ROBERT'; cls = 'red'; } if (t > s(6)) { lab = 'SEEN IN WINDOW'; val = inWin ? { low: '1', up: '2', tur: '3' }[inWin] : '...'; cls = 'red'; } }
      else if (t < s(8)) { lab = 'YEAR'; val = String(Math.round(lerp(1904, 1974, ss(s(7), e(7), t)))); }
      else if (t < s(9)) { lab = 'THE ATTIC'; val = 'EMPTY'; cls = 'red'; }
      else if (t < s(11)) { lab = 'FORT EAST MARTELLO'; val = 'MUSEUM'; if (t > s(10) + 2.6) { lab = 'BAD LUCK'; val = '!!'; cls = 'red'; } }
      else { lab = 'LETTERS'; val = String(Math.round(lerp(1, 999, ss(s(11), e(11), t)))) + '+'; cls = 'red'; }
      ui.label(lab); ui.counter(val, cls);
      ui.pop(1 + 0.3 * [s(1), s(4), s(6) + 0.4 * (e(6) - s(6)), s(7), s(10) + 2.6, s(11)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('flash', Math.max(...[e(0) - 0.4, s(10) + 2.0].map(c => t >= c && t < c + 0.3 ? 0.9 * (1 - (t - c) / 0.3) : 0)));
      ui.set('redflash', Math.max(...[e(0) - 0.1, s(4), s(5) + 4.2, s(10) + 2.6, END - 0.8].map(c => t >= c ? 0.3 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('black', outNight && k6 > 0.42 && k6 < 0.55 ? 1 : 0);
    };
  },
  sfx(S, { s, e, END }) {
    S.pad([55, 82.4, 87.3], 0, END, 0.03, { type: 'sawtooth', lp: 300 }); S.noise(0, END, { brown: true, freq: 200, gain: 0.12, attack: 1 });
    // hook: phone shutter
    S.noise(e(0) - 0.4, e(0) - 0.33, { type: 'highpass', freq: 3000, gain: 0.35 }); S.noise(e(0) - 0.3, e(0) - 0.24, { type: 'highpass', freq: 2400, gain: 0.3 }); S.hit(e(0) - 0.1, 0.5);
    // 1904: an old music box tune, sea gulls
    S.bells(s(1) + 0.3, [784, 659.3, 698.5, 587.3, 659.3, 523.3, 587.3, 0, 784, 659.3, 698.5, 587.3], 0.42, 0.035);
    for (let t = s(1); t < s(2) + 3; t += 1.7 + S.r()) S.tone(t, 0.25, 2200, 1500, { gain: 0.012 });
    for (let t = s(2); t < s(2) + 3; t += 0.35) S.step(t, 'soft', 0.08);
    // night: the vase
    S.creak(s(3) + 0.5, 0.6, 0.08, 320); S.noise(s(3) + 1.6, s(3) + 1.9, { type: 'highpass', freq: 2200, gain: 0.5, attack: 0.002, release: 0.25, send: 0.4 }); S.hit(s(3) + 1.6, 0.4);
    S.hit(s(4), 0.35);
    // giggling (a few bright, bouncy blips) + a whisper
    for (let i = 0; i < 7; i++) S.tone(s(5) + 1.2 + i * 0.16, 0.09, 900 + (i % 2) * 180, 780, { type: 'triangle', gain: 0.03, send: 0.6 });
    for (let i = 0; i < 6; i++) S.tone(s(5) + 3.0 + i * 0.15, 0.08, 1000 + (i % 2) * 150, 860, { type: 'triangle', gain: 0.025, send: 0.6 }); S.whisper(s(5) + 2, 1.6, 0.1); S.hit(s(5) + 4.2, 0.4);
    // neighbors: crickets, a click when he jumps windows
    for (let t = s(6); t < e(6); t += 0.18) S.tone(t, 0.04, 4200, 4200, { gain: 0.008 }); S.hit(s(6) + 0.45 * (e(6) - s(6)), 0.35); S.hit(s(6) + 0.75 * (e(6) - s(6)), 0.35);
    // attic: footsteps above, rocking chair creaks
    for (let i = 0; i < 9; i++) S.step(s(8) + 0.3 + i * 0.5, 'hard', 0.18); for (let t = s(8); t < s(9); t += 1.2) S.creak(t, 0.5, 0.07, 280);
    // museum: hum; photo, then flicker and crack
    S.noise(s(10) + 2.0, s(10) + 2.07, { type: 'highpass', freq: 3000, gain: 0.35 }); S.noise(s(10) + 2.6, s(10) + 3.0, { type: 'highpass', freq: 1800, gain: 0.45, release: 0.3 }); S.hit(s(10) + 2.6, 0.55);
    for (let t = s(10) + 2.7; t < s(11); t += 0.12) S.noise(t, t + 0.03, { type: 'bandpass', freq: 120, gain: 0.15 });
    S.noise(s(11), s(11) + 0.6, { type: 'highpass', freq: 2500, gain: 0.06 });
    S.bells(s(13), [523.3, 0, 493.9, 0, 440], 0.4, 0.03); S.riser(s(13), END, 0.14); S.hit(END - 0.8, 0.5); S.hit(END, 0.7);
  },
});
