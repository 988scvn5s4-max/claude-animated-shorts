// Explainer: a 19-year-old's lawn care path to $5K/month, with honest math. Voice: user's TTSMaker track (Alayna).
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, textPlane, std, person, walkPose } from '../shorts-lib/engine.js';
import { addFace } from '../shorts-lib/faces.js';
import { moneyKit, G } from '../shorts-lib/money-kit.js';

const RED = '#ff4a4a';
boot({
  subs: false,
  title: 'Lawn care at <span style="color:#6dff9e">19</span>',
  endHTML: `<div class="tag">LAWN CARE BUSINESS</div>
    <div class="q">Would <span style="color:#6dff9e">you</span> do it?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>I'D DO IT</div><div><b>&#128172;</b>TOO MUCH WORK</div></div>
    <div class="fact">Example math: 40 lawns × $35 × 4 weeks = $5,600. Minus ~$800 for gas, repairs and equipment ≈ $4,800 before taxes. Prices, demand and season depend on where you live.</div>
    <div class="follow">Follow for more real side hustles</div>`,
  exposure: 1.05,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const K = moneyKit(ctx, { seedFloorX: 550 }); const { box, cardT, rrect, plane, label, tag, phone, billM, billGeo, coin, spot, popIn, bubbles } = K;
    const r = rng(5000); const M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), V3 = new THREE.Vector3(), SC = new THREE.Vector3(), C1 = new THREE.Color();

    // ---------- shared models ----------
    function mower(sc = 1) { const g = new THREE.Group(); box(0.62, 0.22, 0.5, std('#d83a2a', { metalness: 0.3, roughness: 0.4 }), 0, 0.2, 0, g); box(0.3, 0.16, 0.3, std('#222', { metalness: 0.5 }), 0, 0.38, 0, g);
      [[-0.26, 0.24], [0.26, 0.24], [-0.26, -0.24], [0.26, -0.24]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 16), std('#111')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.09, z); g.add(w); });
      const h = box(0.04, 0.75, 0.04, '#333', -0.5, 0.52, 0.18, g); h.rotation.z = 0.9; const h2 = box(0.04, 0.75, 0.04, '#333', -0.5, 0.52, -0.18, g); h2.rotation.z = 0.9; box(0.04, 0.04, 0.4, '#111', -0.8, 0.75, 0, g);
      g.scale.setScalar(sc); scene.add(g); return g; }
    function house(x, z, sc = 1, wall = '#e8dcc8', roof = '#c0504a') { const g = new THREE.Group(); box(2.2, 1.6, 2, wall, 0, 0.8, 0, g); const a = box(2.6, 0.2, 1.4, roof, 0, 1.9, 0.5, g); a.rotation.x = 0.6; const b = box(2.6, 0.2, 1.4, roof, 0, 1.9, -0.5, g); b.rotation.x = -0.6;
      const door = box(0.45, 0.85, 0.05, '#7a5030', 0.4, 0.43, 1.01, g); const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.45), new THREE.MeshBasicMaterial({ color: '#3a4258' })); win.position.set(-0.5, 1.0, 1.01); g.add(win);
      g.position.set(x, 0, z); g.scale.setScalar(sc); scene.add(g); g.userData = { door, win }; return g; }
    // instanced grass patch; cut(px,pz) -> 0 (tall) .. 1 (cut); stripe colours when cut
    function lawn(cx, cz, w, d, nx, nz, tall = 0.22) { const n = nx * nz; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(w / nx * 0.9, 1, d / nz * 0.9), new THREE.MeshStandardMaterial({ roughness: 0.9 }), n);
      const pos = []; for (let i = 0; i < n; i++) { const ix = i % nx, iz = Math.floor(i / nx); pos.push([cx - w / 2 + (ix + 0.5) * w / nx, cz - d / 2 + (iz + 0.5) * d / nz, 0.75 + r() * 0.5, iz]); }
      box(w + 0.1, 0.04, d + 0.1, std('#2a4a1e', { roughness: 1 }), cx, 0.02, cz); scene.add(im);
      const set = (cut, laneW = d / 6) => { for (let i = 0; i < n; i++) { const [px, pz, rnd] = pos[i]; const c = cut(px, pz); const h = lerp(tall * rnd, 0.035, c);
          M4.compose(V3.set(px, 0.04 + h / 2, pz), Q0, SC.set(1, h, 1)); im.setMatrixAt(i, M4);
          const lane = Math.floor((pz - (cz - d / 2)) / laneW); C1.set(c > 0.5 ? (lane % 2 ? '#5ac04a' : '#3e9a36') : (rnd > 1 ? '#4a8a2e' : '#3e7a28')); im.setColorAt(i, C1); }
        im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; };
      return { im, set }; }
    const guy = (shirt = '#2a7ac0') => { const p = person({ shirt, pants: '#3a3a44', skin: '#d8a880', hair: '#3a2416', h: 0.62, face: false }); addFace(p, 'normal', '#d8a880'); scene.add(p); return p; };
    const pushPose = (p, t, moving) => { walkPose(p, t * 7, moving ? 1 : 0); p.userData.armL.rotation.x = p.userData.armR.rotation.x = -1.0; };
    const tagCard = (txt, col, w = 1.0) => tag(txt, null, col, w);

    // ---------- A: hook, mowing stripes (x 0) ----------
    const lawnA = lawn(0, 0, 4.2, 3.0, 70, 48);
    const mA = mower(1); const gA = guy(); const LANES = 6, laneD = 3.0 / LANES;
    const big5 = textPlane(['$5,000'], { w: 2.1, h: 0.6, px: 900, bg: 'rgba(0,0,0,0)', fg: G, font: 'bold 230px Arial', lit: false }); big5.material.transparent = true; big5.position.set(0, 1.75, -1.8); scene.add(big5);
    const perMo = label('PER MONTH', '#ffffff', 1.4, 70); perMo.position.set(0, 1.36, -1.8);
    const noDeg = label('NO DEGREE', RED, 2.4, 70), noInv = label('NO INVESTORS', RED, 2.4, 62); noDeg.position.set(0, 1.6, -1.8); noInv.position.set(0, 1.6, -1.8);
    spot(2, 7, 5, 0, 0, 0, 30, 16, 0.7);
    const mowPath = (k) => { const lp = k * LANES; const lane = Math.min(LANES - 1, Math.floor(lp)); const f = lp - lane; const dir = lane % 2 ? -1 : 1; const x = dir > 0 ? lerp(-2.3, 2.3, f) : lerp(2.3, -2.3, f);
      return { x, z: -1.5 + (lane + 0.5) * laneD, lane, dir, f }; };

    // ---------- B: the basics (x 100) ----------
    const B = 100; const ped = (x) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.5, 40), std('#1a2030', { metalness: 0.6, roughness: 0.25 })); p.position.set(x, 0.25, 0); scene.add(p);
      const rg = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.015, 8, 48), new THREE.MeshBasicMaterial({ color: G })); rg.rotation.x = Math.PI / 2; rg.position.set(x, 0.5, 0); scene.add(rg); };
    [-0.85, 0, 0.85].forEach(dx => ped(B + dx));
    const bMow = mower(0.75); bMow.position.set(B - 0.85, 0.5, 0); bMow.rotation.y = -0.5;
    const trimmer = new THREE.Group(); box(0.04, 1.2, 0.04, '#555', 0, 0.6, 0, trimmer); box(0.16, 0.2, 0.12, std('#ff8a1a'), 0, 1.05, 0.04, trimmer); const th = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 20), std('#ff8a1a')); th.position.y = 0.03; trimmer.add(th);
    trimmer.position.set(B, 0.5, 0); trimmer.rotation.z = 0.25; scene.add(trimmer);
    const blower = new THREE.Group(); box(0.32, 0.3, 0.3, std('#1a8aff'), 0, 0.2, 0, blower); const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.7, 16), std('#222')); tube.rotation.z = 1.2; tube.position.set(0.38, 0.12, 0); blower.add(tube); box(0.06, 0.18, 0.06, '#222', 0, 0.45, 0, blower);
    blower.position.set(B + 0.85, 0.5, 0); scene.add(blower);
    const bTags = [['MOWER', '$300'], ['TRIMMER', '$100'], ['BLOWER', '$100']].map(([n, p], i) => { const m = tag(p, 'USED ' + n, ['#c0402a', '#c0701a', '#1a6ad0'][i], 0.7); m.position.set(B - 0.85 + i * 0.85, 1.8, 0.4); return m; });
    const total = label('= $500', G, 1.8, 90); total.position.set(B, 2.45, 0.4);
    spot(B + 1, 6, 4, B, 1, 0, 30);

    // ---------- C: flyers + first calls (x 200) ----------
    const C = 200; const houses = []; for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) { const h = house(C - 1.43 + i * 0.95, 0.2 - row * 1.3, 0.36, ['#e8dcc8', '#d8e4ec', '#ece0d0', '#dce8d4'][(i + row) % 4], ['#c0504a', '#5a6a8a', '#8a5a3a'][(i + row * 2) % 3]); h.rotation.y = row ? 0 : 0; houses.push(h); }
    const boxesC = houses.map(h => { const mb = new THREE.Group(); box(0.03, 0.3, 0.03, '#444', 0, 0.15, 0, mb); box(0.14, 0.1, 0.2, '#2a5a9a', 0, 0.33, 0, mb); mb.position.set(h.position.x + 0.3, 0, h.position.z + 0.55); scene.add(mb); return mb; });
    const flyerT = canvasTex(128, 170, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a9a3a'; g.fillRect(0, 0, w, 40); g.fillStyle = '#fff'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText('LAWN CARE', w / 2, 27);
      g.fillStyle = '#111'; g.font = 'bold 28px Arial'; g.fillText('$35', w / 2, 82); g.font = '16px Arial'; g.fillText('weekly mowing', w / 2, 108); g.fillText('call: 555-0123', w / 2, 140); });
    const flyers = boxesC.map((mb, i) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.21), new THREE.MeshBasicMaterial({ map: flyerT, side: THREE.DoubleSide })); scene.add(f); f.userData = { mb, i }; return f; });
    const callers = [1, 4, 6, 9, 11]; const ringT = cardT(128, 128, (g, w, h) => { g.fillStyle = G; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.font = 'bold 70px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0a1a10'; g.fillText('☎', 64, 70); });
    const rings = callers.map(i => { const m = plane(0.36, 0.36, ringT); m.position.set(houses[i].position.x, 1.05, houses[i].position.z + 0.2); return m; });
    const hGlows = callers.map(i => { const gl = glow(G, 1.2, 1.2, 0); gl.position.set(houses[i].position.x, 0.4, houses[i].position.z + 0.5); scene.add(gl); return gl; });
    const youPh = phone(0.5, canvasTex(360, 760, (g, w, h) => { g.fillStyle = '#0a1a10'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('Incoming call', w / 2, 260); g.fillStyle = G; g.beginPath(); g.arc(w / 2, 480, 60, 0, 7); g.fill(); }));
    youPh.position.set(C + 0.9, 1.5, 1.6); youPh.rotation.y = -0.4;
    spot(C, 8, 5, C, 0, -0.6, 35, 18, 0.8);

    // ---------- D: do a great job (x 300) ----------
    const D = 300; const lawnD = lawn(D, 0, 3.2, 2.0, 56, 34, 0.3); lawnD.set((px) => px > D ? 1 : 0, 2.0 / 6);
    const lBefore = label('BEFORE', '#ffb060', 1.0, 70), lAfter = label('AFTER', G, 1.0, 70); lBefore.position.set(D - 0.6, 0.75, 1.1); lAfter.position.set(D + 0.6, 0.75, 1.1); lBefore.scale.setScalar(0.85);
    const edge = box(0.04, 0.06, 2.0, new THREE.MeshBasicMaterial({ color: '#ffffff' }), D + 1.62, 0.05, 0);
    const clockT = cardT(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 10; g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.moveTo(128, 128); g.lineTo(200, 128); g.stroke();
      g.fillStyle = G; g.beginPath(); g.arc(205, 205, 40, 0, 7); g.fill(); g.fillStyle = '#0a1a10'; g.font = 'bold 54px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✓', 205, 208); });
    const clk = plane(0.75, 0.75, clockT); clk.position.set(D - 0.6, 1.75, 0.8);
    const lEdges = label('CLEAN EDGES', '#ffffff', 1.4, 64); lEdges.position.set(D + 0.55, 1.75, 0.8);
    const photoT = cardT(300, 340, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a8a2e'; g.fillRect(16, 16, w / 2 - 20, 240); g.fillStyle = '#5ac04a'; g.fillRect(w / 2 + 4, 16, w / 2 - 20, 240);
      g.fillStyle = '#3e9a36'; for (let i = 0; i < 4; i++) g.fillRect(w / 2 + 4, 16 + i * 60, w / 2 - 20, 30); g.fillStyle = '#111'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.fillText('before → after', w / 2, 300); });
    const photo = plane(0.8, 0.9, photoT); photo.position.set(D, 1.75, 0.9);
    const nbr = [house(D - 1.1, -3.0, 0.4), house(D, -3.2, 0.4, '#d8e4ec', '#5a6a8a'), house(D + 1.1, -3.0, 0.4, '#ece0d0', '#8a5a3a')];
    const heartT = cardT(128, 128, (g) => { g.fillStyle = '#ff4a6a'; g.font = 'bold 100px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♥', 64, 70); });
    const hearts = nbr.map(h => { const m = plane(0.4, 0.4, heartT); m.position.set(h.position.x, 1.3, h.position.z + 0.3); return m; });
    spot(D + 1, 6, 4, D, 0.5, 0, 35, 14, 0.7);

    // ---------- E: weekly plan (x 400) ----------
    const E = 400; const oneCut = tag('1 CUT', 'ONCE', '#5a5f70', 0.85), weekly = tag('WEEKLY', 'EVERY SATURDAY', '#1a9a4e', 1.05); oneCut.position.set(E - 0.55, 2.45, 0.3); weekly.position.set(E + 0.5, 2.45, 0.3); weekly.scale.setScalar(0.92);
    const xOne = label('✗', RED, 0.7, 110); xOne.position.set(E - 0.55, 2.45, 0.35);
    const wkT = (wk, on) => canvasTex(512, 96, (g, w, h) => { g.fillStyle = on ? '#14301e' : '#1a2030'; g.fillRect(0, 0, w, h); g.strokeStyle = on ? G : '#3a4458'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6);
      g.fillStyle = '#c8d4e4'; g.font = 'bold 38px Arial'; g.textBaseline = 'middle'; g.fillText('WEEK ' + wk, 22, h / 2 + 2); if (on) { g.fillStyle = G; g.textAlign = 'right'; g.fillText('MOWED · +$35', w - 22, h / 2 + 2); } });
    const weeks = [1, 2, 3, 4].map(wk => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.41), new THREE.MeshBasicMaterial({ map: wkT(wk, false) })); m.position.set(E, 1.85 - (wk - 1) * 0.47, 0); scene.add(m); m.userData.onT = wkT(wk, true); return m; });
    spot(E + 1, 6, 4, E, 1.6, 0, 30);

    // ---------- F: one lawn = 40 min = $35 (x 500) ----------
    const F = 500; const lawnF = lawn(F, 0.2, 2.2, 1.4, 40, 26, 0.18); const mF = mower(0.8); const gF = guy('#3a9a4a');
    const swT = n => cardT(256, 256, (g, w, h) => { g.fillStyle = '#1a1d26'; g.beginPath(); g.arc(128, 136, 108, 0, 7); g.fill(); g.strokeStyle = n >= 40 ? G : '#ffd24a'; g.lineWidth = 12; g.beginPath(); g.arc(128, 136, 96, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * n / 40); g.stroke();
      g.fillStyle = '#fff'; g.font = 'bold 60px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n + ' min', 128, 140); g.fillStyle = '#555'; g.fillRect(112, 8, 32, 22); });
    const swTs = Array.from({ length: 41 }, (_, i) => swT(i)); const sw = plane(0.8, 0.8, swTs[0]); sw.position.set(F - 0.55, 1.7, 0.6);
    const price = tag('$35', 'PER LAWN', '#1a9a4e', 0.8); price.position.set(F + 0.55, 1.7, 0.6);
    spot(F + 1, 6, 4, F, 0.6, 0, 30);

    // ---------- G: 40 customers (x 600) ----------
    const Gx = 600; const mini = []; for (let i = 0; i < 40; i++) { const h = house(Gx - 1.26 + (i % 8) * 0.36, -1.6 + Math.floor(i / 8) * 0.5, 0.13, '#5a6070', '#3a3f4a'); mini.push(h); }
    const miniOn = std('#e8dcc8'), miniRoofOn = std('#2fa04e');
    const mSum = label('40 × $35', '#ffffff', 2.0, 80); mSum.position.set(Gx, 2.25, 0.3);
    spot(Gx, 8, 5, Gx, 0, -0.5, 35, 18, 0.8);

    // ---------- H: x4 weeks (x 700) ----------
    const H = 700; const wkBars = [0, 1, 2, 3].map(i => { const b = box(0.5, 1, 0.5, std('#2fd66a', { metalness: 0.3, roughness: 0.4 }), H - 0.93 + i * 0.62, 0.5, 0); const l = label('WEEK ' + (i + 1), '#c8d4e4', 0.8, 64); l.position.set(H - 0.93 + i * 0.62, 0.2, 0.45);
      const v = label('$1,400', G, 0.9, 64); return { b, l, v }; });
    const monthL = label('= $5,600 / MONTH', G, 2.6, 56); monthL.position.set(H, 2.75, 0.3);
    spot(H + 1, 6, 4, H, 1, 0, 30);

    // ---------- I: costs (x 800) ----------
    const I = 800; const keepBar = box(1.0, 1, 1.0, std('#2fd66a', { metalness: 0.3, roughness: 0.4 }), I - 0.5, 0.5, 0), costBar = box(1.0, 1, 1.0, std('#ff5a4a', { metalness: 0.3, roughness: 0.4 }), I - 0.5, 0.5, 0);
    const lTot = label('$5,600', '#ffffff', 1.4, 80), lCost = label('−$800', RED, 1.2, 80), lKeep = label('$4,800 YOU KEEP', G, 2.2, 60);
    const gas = new THREE.Group(); box(0.32, 0.4, 0.18, std('#d82a2a'), 0, 0.2, 0, gas); box(0.06, 0.12, 0.06, '#222', 0.1, 0.46, 0, gas); scene.add(gas);
    const wrench = new THREE.Group(); box(0.08, 0.5, 0.04, std('#aab', { metalness: 0.8, roughness: 0.3 }), 0, 0, 0, wrench); const wh = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.03, 8, 16, Math.PI * 1.5), std('#aab', { metalness: 0.8 })); wh.position.y = 0.28; wrench.add(wh); scene.add(wrench);
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 6), std('#99a', { metalness: 0.8, roughness: 0.3 })); scene.add(blade);
    const costL = [label('GAS', '#ffb0a0', 0.7, 64), label('REPAIRS', '#ffb0a0', 0.9, 60), label('EQUIPMENT', '#ffb0a0', 1.0, 56)];
    spot(I + 1, 7, 5, I, 1.2, 0, 35);

    // ---------- J: hire a friend (x 900) ----------
    const J = 900; const lawnJ1 = lawn(J - 1.15, 0, 2.0, 1.8, 34, 30), lawnJ2 = lawn(J + 1.15, 0, 2.0, 1.8, 34, 30);
    const mJ1 = mower(0.8), mJ2 = mower(0.8); const gJ1 = guy(), gJ2 = guy('#e0a020');
    const truck = new THREE.Group(); box(1.6, 0.9, 1.0, '#f4f4f4', 0, 0.7, 0, truck); box(0.7, 0.75, 0.95, '#2a9a3a', -1.15, 0.6, 0, truck); box(0.05, 0.3, 0.8, '#1a2a3a', -1.5, 0.75, 0, truck);
    [[-1.1, 0.5], [0.5, 0.5], [-1.1, -0.5], [0.5, -0.5]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 16), std('#111')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.2, z); truck.add(w); });
    const logo = plane(1.4, 0.5, cardT(512, 180, (g, w, h) => { g.fillStyle = '#2a9a3a'; g.font = 'bold 66px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GREEN CUT', w / 2, 70); g.fillStyle = '#333'; g.font = 'bold 36px Arial'; g.fillText('LAWN CARE', w / 2, 140); }), truck);
    logo.position.set(0.05, 0.75, 0.51); truck.position.set(J, 0, -2.0); scene.add(truck);
    const bizL = label("IT'S A BUSINESS", G, 2.4, 64); bizL.position.set(J, 2.5, 0);
    spot(J, 7, 5, J, 0, 0, 35, 16, 0.8);

    // ---------- K: knocking on doors (x 1000) ----------
    const Kx = 1000; const kh = house(Kx + 0.2, -0.6, 1.0, '#d8e4ec', '#5a6a8a'); const gK = guy(); gK.position.set(Kx + 0.75, 0, 1.25); gK.rotation.y = Math.PI;
    const knockT = cardT(256, 128, (g, w, h) => { g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#000'; g.strokeText('KNOCK', w / 2, h / 2); g.fillStyle = '#ffd24a'; g.fillText('KNOCK', w / 2, h / 2); });
    const knocks = [0, 1].map(i => { const m = plane(0.9, 0.45, knockT); m.position.set(Kx + 0.2 + (i ? 0.75 : -0.15), 1.75 + i * 0.35, 0.6); return m; });
    const qMark = label('?', '#ffffff', 0.8, 110); qMark.position.set(Kx - 0.45, 1.95, 0.6);
    spot(Kx + 1, 6, 5, Kx, 1, 0, 30);

    // ---------- L: CTA (x 1100) ----------
    const Lx = 1100; const ctaPh = phone(1.4, canvasTex(360, 760, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a3a2a'); gr.addColorStop(1, '#0a0e18'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffffff'; g.font = 'bold 28px Arial'; g.textAlign = 'center'; g.fillText('Comments', w / 2, 50); })); ctaPh.position.set(Lx, 1.45, 0);
    const cmts = bubbles(['did this at 16, best summer job', 'how do you find customers?', 'what about winter?', '$35 is cheap where I live', 'starting this spring!'], Lx, 2.35);
    spot(Lx + 2, 6, 5, Lx, 2, 0, 25);

    // ---------- camera ----------
    const CAM = lookKeys([
      [0, 1.6, 2.4, 5.6, 0, 0.9, -0.3, 46], [e(0), -1.4, 2.6, 6.0, 0, 1.0, -0.5, 46],
      [s(1), B, 1.6, 6.8, B, 1.3, 0, 46], [e(1), B, 1.6, 6.4, B, 1.3, 0, 46],
      [s(2), C - 0.4, 4.4, 4.6, C, 0.2, -1.0, 50], [e(2), C + 0.4, 4.2, 4.2, C, 0.2, -1.0, 50],
      [s(3), D + 0.4, 2.3, 5.8, D, 1.0, -0.4, 46], [e(3), D - 0.3, 2.3, 5.4, D, 1.0, -0.4, 46],
      [s(4), E, 1.8, 6.4, E, 1.6, 0, 46], [e(4), E, 1.8, 6.0, E, 1.6, 0, 46],
      [s(5), F + 0.5, 2.1, 5.8, F, 1.1, 0, 46], [e(5), F - 0.3, 2.1, 5.5, F, 1.1, 0, 46],
      [s(6), Gx, 4.0, 3.4, Gx, 0.2, -0.6, 50], [e(6), Gx, 3.8, 3.0, Gx, 0.2, -0.5, 50],
      [s(7), H, 1.6, 6.2, H, 1.45, 0, 46], [e(7), H, 1.6, 5.8, H, 1.45, 0, 46],
      [s(8), I + 0.25, 1.6, 6.2, I + 0.25, 1.3, 0, 46], [e(8), I + 0.25, 1.6, 5.8, I + 0.25, 1.3, 0, 46],
      [s(9), J - 1.2, 2.8, 6.4, J, 0.9, 0, 46], [e(9), J + 0.8, 2.6, 6.0, J, 0.9, 0, 46],
      [s(10), Kx + 2.2, 1.7, 6.0, Kx + 0.3, 1.3, 0, 46], [e(10), Kx + 1.7, 1.7, 5.6, Kx + 0.3, 1.3, 0, 46],
      [s(11), Lx + 0.5, 1.4, 9.2, Lx, 0.9, 0, 46], [END, Lx + 0.2, 1.4, 8.8, Lx, 0.9, 0, 46],
    ]);

    lawnJ1.set(() => 0); lawnJ2.set(() => 0); lawnF.set(() => 0);
    let lastSw = -1, lastA = -1, lastF = -1, lastJ = -1;
    return (t) => {
      const [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const roll = kick(t, s(8) + 2.0, 0.015) + 0.003 * Math.sin(t * 0.6);
      camera.position.set(x, y, z); camera.rotation.set(pitch + 0.003 * Math.sin(t * 1.3), yaw + 0.003 * Math.sin(t * 0.9), roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();

      // A: mowing
      const kA = ss(0, e(0) + 1, t) * 0.999; const P = mowPath(kA);
      mA.position.set(P.x, 0.04, P.z); mA.rotation.y = P.dir > 0 ? 0 : Math.PI; gA.position.set(P.x - P.dir * 0.95, 0, P.z); gA.rotation.y = P.dir > 0 ? Math.PI / 2 : -Math.PI / 2; pushPose(gA, t, true);
      const qA = Math.round(kA * 300); if (qA !== lastA && t < e(0) + 1.2) { lastA = qA; lawnA.set((px, pz) => { const lane = Math.floor((pz + 1.5) / laneD); if (lane < P.lane) return 1; if (lane > P.lane) return 0; return (P.dir > 0 ? px < P.x + 0.3 : px > P.x - 0.3) ? 1 : 0; }, laneD); }
      popIn(big5, t, s(0) + 0.4, 0.4); popIn(perMo, t, s(0) + 0.8, 0.3); if (t > s(0) + 4.8 && t < s(0) + 8.4) big5.visible = perMo.visible = false; popIn(noDeg, t, s(0) + 4.9, 0.3); if (t > s(0) + 6.4) noDeg.visible = false; popIn(noInv, t, s(0) + 6.5, 0.3); if (t > s(0) + 8.4) noInv.visible = false;
      // B
      [bMow, trimmer, blower].forEach((o, i) => { const k = ss(s(1) + 5.6 + i * 0.5, s(1) + 5.9 + i * 0.5, t); o.visible = k > 0.001; o.scale.setScalar(Math.max(0.001, k) * (i === 0 ? 0.75 : 1)); o.rotation.y = (i === 0 ? -0.5 : 0) + t * 0.4; });
      bTags.forEach((m, i) => popIn(m, t, s(1) + 6.0 + i * 0.5, 0.3)); total.visible = false;
      // C: flyers into mailboxes, then 5 calls
      flyers.forEach(f => { const t0 = s(2) + 4.0 + f.userData.i * 0.28; const k = ss(t0, t0 + 0.5, t); const mb = f.userData.mb.position; f.visible = k > 0 && k < 1;
        f.position.set(lerp(C + 1.2, mb.x, k), lerp(2.4, 0.36, k) + Math.sin(k * Math.PI) * 0.6, lerp(2.0, mb.z + 0.12, k)); f.rotation.set(k * 6, k * 4, 0); });
      rings.forEach((m, i) => { const t0 = s(2) + 8.7 + i * 0.35; popIn(m, t, t0, 0.25, 1 + 0.08 * Math.sin(t * 14)); hGlows[i].material.opacity = 0.5 * ss(t0, t0 + 0.3, t); });
      youPh.visible = t > s(2) + 8.7; youPh.rotation.z = t > s(2) + 8.7 ? 0.06 * Math.sin(t * 40) * (Math.sin(t * 3) > 0 ? 1 : 0) : 0;
      // D
      popIn(lBefore, t, s(3) + 0.3, 0.3); popIn(lAfter, t, s(3) + 0.6, 0.3); popIn(clk, t, s(3) + 3.8, 0.3); popIn(lEdges, t, s(3) + 5.7, 0.3); edge.visible = t > s(3) + 5.7; edge.material.color.setScalar(0.6 + 0.4 * Math.sin(t * 6));
      const kPh = popIn(photo, t, s(3) + 7.6, 0.3); if (t > s(3) + 7.5 && t < s(3) + 7.7) ui.set('flash', 0.5);
      if (t > s(3) + 7.5) clk.visible = lEdges.visible = false; if (t > s(3) + 9.2) { photo.position.y = 1.75 + 0.3 * ss(s(3) + 9.2, s(3) + 9.8, t); photo.scale.setScalar(1 - 0.4 * ss(s(3) + 9.2, s(3) + 9.8, t)); }
      hearts.forEach((m, i) => { const t0 = s(3) + 9.4 + i * 0.35; popIn(m, t, t0, 0.3); m.position.y = 1.3 + 0.3 * ss(t0, t0 + 1.2, t); });
      // E
      popIn(oneCut, t, s(4) + 3.5, 0.3); popIn(xOne, t, s(4) + 4.6, 0.25); popIn(weekly, t, s(4) + 5.6, 0.3, 0.92);
      weeks.forEach((m, i) => { m.visible = t > s(4) - 0.2; const on = t > s(4) + 7.8 + i * 0.45; if (on && m.material.map !== m.userData.onT) m.material.map = m.userData.onT; });
      // F
      const kF = ss(s(5) + 2.2, s(5) + 5.0, t); const swN = Math.round(kF * 40); if (swN !== lastSw) { sw.material.map = swTs[swN]; lastSw = swN; } popIn(sw, t, s(5) + 2.0, 0.3); popIn(price, t, s(5) + 5.1, 0.3);
      const lanesF = 4, fl = kF * lanesF, lnF = Math.min(lanesF - 1, Math.floor(fl)), ffF = fl - lnF, dF = lnF % 2 ? -1 : 1, xF = F + (dF > 0 ? lerp(-1.1, 1.1, ffF) : lerp(1.1, -1.1, ffF)), zF = 0.2 - 0.7 + (lnF + 0.5) * 0.35;
      mF.position.set(xF, 0.04, zF); mF.rotation.y = dF > 0 ? 0 : Math.PI; gF.position.set(xF - dF * 0.76, 0, zF); gF.rotation.y = dF > 0 ? Math.PI / 2 : -Math.PI / 2; pushPose(gF, t, kF > 0 && kF < 1);
      const qF = Math.round(kF * 120); if (qF !== lastF) { lastF = qF; lawnF.set((px, pz) => { const ln = Math.floor((pz - (0.2 - 0.7)) / 0.35); if (ln < lnF) return 1; if (ln > lnF) return 0; return (dF > 0 ? px < xF + 0.25 : px > xF - 0.25) ? 1 : 0; }, 0.35); }
      // G
      const kG = ss(s(6) + 0.2, s(6) + 1.9, t); mini.forEach((h, i) => { const on = kG > i / 40; const c = h.children; c[0].material = on ? miniOn : c[0].material; if (on) { c[1].material = miniRoofOn; c[2].material = miniRoofOn; } });
      mSum.visible = false;
      // H
      wkBars.forEach((w, i) => { const k = ss(s(7) + 0.1 + i * 0.25, s(7) + 0.5 + i * 0.25, t); const hh = Math.max(0.01, 1.4 * k); w.b.scale.y = hh; w.b.position.y = hh / 2; w.v.position.set(H - 0.93 + i * 0.62, hh + 0.25, 0.45); w.v.visible = k > 0.95; });
      monthL.visible = false;
      // I
      const totH = 2.0, keepH = totH * 4800 / 5600, cH = totH - keepH; const kCost = ss(s(8) + 2.0, s(8) + 3.2, t);
      keepBar.scale.y = keepH; keepBar.position.y = keepH / 2; costBar.scale.y = cH; costBar.position.set(I - 0.5 + 1.2 * kCost, keepH + cH / 2 - (keepH + cH / 2 - cH / 2) * kCost, 0);
      lTot.position.set(I - 0.5, totH + 0.35, 0.6); lTot.visible = kCost < 0.05; lCost.position.set(I + 0.7, cH + 0.3, 0.6); lCost.visible = kCost > 0.9;
      lKeep.position.set(I - 0.45, keepH + 0.35, 0.6); lKeep.visible = false;
      [[gas, 0], [wrench, 1], [blade, 2]].forEach(([o, i]) => { const t0 = s(8) + 3.8 + i * 1.0; const k = ss(t0, t0 + 0.3, t); o.visible = k > 0; o.scale.setScalar(Math.max(0.001, k)); o.position.set(I - 0.05 + i * 0.55, 2.05, 0.3); o.rotation.y = t; popIn(costL[i], t, t0 + 0.1, 0.25); costL[i].position.set(I - 0.05 + i * 0.55, 1.66 - (i % 2) * 0.2, 0.5); });
      // J
      const kJ = ss(s(9) + 0.2, e(9) + 1, t); const jq = Math.round(kJ * 160);
      [[mJ1, gJ1, -1.15, lawnJ1, 0], [mJ2, gJ2, 1.15, lawnJ2, 1]].forEach(([m, g, dx, lw, who]) => { const k2 = who ? ss(s(9) + 3.0, e(9) + 1, t) : kJ; const ln = Math.min(4, Math.floor(k2 * 5)), ff = k2 * 5 - ln, d = ln % 2 ? -1 : 1, xx = J + dx + (d > 0 ? lerp(-0.95, 0.95, ff) : lerp(0.95, -0.95, ff)), zz = -0.9 + (ln + 0.5) * 0.36;
        m.position.set(xx, 0.04, zz); m.rotation.y = d > 0 ? 0 : Math.PI; g.position.set(xx - d * 0.76, 0, zz); g.rotation.y = d > 0 ? Math.PI / 2 : -Math.PI / 2; pushPose(g, t, k2 > 0 && k2 < 1); g.visible = m.visible = !who || t > s(9) + 2.9;
        if (jq !== lastJ) lw.set((px, pz) => { const l2 = Math.floor((pz + 0.9) / 0.36); if (l2 < ln) return 1; if (l2 > ln) return 0; return (d > 0 ? px < xx + 0.25 : px > xx - 0.25) ? 1 : 0; }, 0.36); });
      lastJ = jq; bizL.visible = false; truck.visible = t > s(9) + 4.9; truck.position.x = J + 3 * (1 - ss(s(9) + 4.9, s(9) + 6.0, t));
      // K
      const knk = (t0) => t > t0 && t < t0 + 0.6; knocks.forEach((m, i) => { const t0 = s(10) + 2.4 + i * 0.5; m.visible = knk(t0); m.scale.setScalar(1 + 0.2 * Math.exp(-(t - t0) * 10)); });
      gK.userData.armR.rotation.x = (knk(s(10) + 2.4) || knk(s(10) + 2.9)) ? -1.6 + 0.3 * Math.sin(t * 30) : -0.1; popIn(qMark, t, s(10) + 3.8, 0.3);
      // L
      cmts.forEach((m, i) => { popIn(m, t, s(11) + 0.3 + i * 0.5, 0.35); m.scale.setScalar(0.7 + 0.3 * ss(s(11) + 0.3 + i * 0.5, s(11) + 0.7 + i * 0.5, t)); });

      // HUD
      const a0 = s(0); const cust = Math.round(40 * kG);
      const Hd = [['AGE 19', t < a0 + 3.1 ? '$5K / MONTH' : t < a0 + 4.9 ? 'MOWING LAWNS' : t < a0 + 6.5 ? 'NO DEGREE' : t < a0 + 8.4 ? 'NO INVESTORS' : t < a0 + 10.7 ? 'A MOWER + A PLAN' : 'ANYONE CAN DO IT', (t < a0 + 4.9 || t > a0 + 8.4) ? 'green' : 'red'],
        ['STEP 1', t < s(1) + 9.2 ? 'THE BASICS' : '$500 TOTAL', 'green'],
        ['STEP 2', t < s(2) + 4.0 ? 'FIRST CUSTOMERS' : t < s(2) + 8.6 ? Math.round(100 * ss(s(2) + 4.0, s(2) + 8.0, t)) + ' FLYERS' : '5 CALLS', 'green'],
        ['STEP 3', t < s(3) + 3.8 ? 'GREAT WORK' : t < s(3) + 5.7 ? 'ON TIME' : t < s(3) + 7.5 ? 'CLEAN EDGES' : t < s(3) + 9.4 ? 'BEFORE / AFTER' : 'WORD OF MOUTH', 'green'],
        ['STEP 4', t < s(4) + 5.6 ? 'MAKE IT WEEKLY' : 'WEEKLY PLAN', 'green'], ['THE MATH', t < s(5) + 5.1 ? '1 LAWN = 40 MIN' : '$35 PER LAWN', 'green'],
        ['CUSTOMERS', t < s(6) + 3.7 ? String(cust) : t < s(6) + 5.9 ? '40 × $35' : '$1,400 / WEEK', 'green'], ['× 4 WEEKS', '$5,600 / MONTH', 'green'],
        ['NOT ALL PROFIT', t < s(8) + 8.7 ? '−$800 COSTS' : '$4,800 YOU KEEP', t < s(8) + 8.7 ? 'red' : 'green'],
        ['TOO MUCH WORK?', t < s(9) + 2.9 ? 'HIRE A FRIEND' : t < s(9) + 7.5 ? '2 MOWERS' : "IT'S A BUSINESS", 'green'], ['THE HARD PART', 'KNOCKING ON DOORS', 'red'], ['YOUR TURN', 'WOULD YOU DO IT?', 'green']];
      let li = 0; for (let i = 0; i < Hd.length; i++) if (t >= s(i) - 0.05) li = i; ui.label(Hd[li][0]); ui.counter(Hd[li][1], Hd[li][2] || '');
      ui.pop(1 + 0.25 * [a0 + 3.1, a0 + 4.9, a0 + 6.5, a0 + 8.4, a0 + 10.7, s(1), s(1) + 9.2, s(2), s(2) + 8.6, s(3), s(3) + 3.8, s(3) + 5.7, s(4), s(4) + 5.6, s(5), s(5) + 5.1, s(6), s(6) + 5.9, s(7), s(8), s(8) + 8.7, s(9), s(9) + 7.5, s(10), s(11)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[s(8) + 2.0].map(c => t >= c ? 0.16 * Math.exp(-(t - c) * 3.5) : 0)));
      if (!(t > s(3) + 7.5 && t < s(3) + 7.7)) ui.set('flash', Math.max(...[s(1), s(2), s(3), s(4), s(5), s(6), s(7), s(8), s(9), s(10), s(11)].map(c => t >= c && t < c + 0.18 ? 0.22 * (1 - (t - c) / 0.18) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    const ch = [[110, 138.6, 164.8], [98, 123.5, 146.8], [87.3, 110, 130.8], [98, 123.5, 146.8]];
    for (let t = 0, i = 0; t < END; t += 4, i++) S.pad(ch[i % 4], t, Math.min(t + 4.2, END), 0.022, { type: 'triangle', lp: 900 });
    for (let t = 0.2; t < END - 0.5; t += 0.6) { S.tone(t, 0.14, 95, 45, { type: 'sine', gain: 0.07 }); S.noise(t + 0.3, t + 0.34, { type: 'highpass', freq: 7000, gain: 0.02 }); }
    S.noise(0, e(0) + 0.8, { brown: true, type: 'lowpass', freq: 380, gain: 0.05, attack: 0.5, release: 0.6 });  // mower engine
    S.noise(s(5) + 2.2, s(5) + 5.0, { brown: true, type: 'lowpass', freq: 380, gain: 0.035, attack: 0.3, release: 0.4 });
    S.noise(s(9) + 0.2, e(9), { brown: true, type: 'lowpass', freq: 420, gain: 0.04, attack: 0.4, release: 0.5 });
    const ding = t => { S.tone(t, 0.12, 1320, 1320, { type: 'sine', gain: 0.035 }); S.tone(t + 0.09, 0.25, 1760, 1760, { type: 'sine', gain: 0.03 }); };
    const pop = t => S.tone(t, 0.08, 700, 1100, { type: 'triangle', gain: 0.03 });
    const cash = t => { S.noise(t, t + 0.06, { type: 'highpass', freq: 3000, gain: 0.06 }); S.tone(t + 0.05, 0.4, 2093, 2093, { type: 'sine', gain: 0.03 }); };
    const buzz = t => S.tone(t, 0.18, 180, 120, { type: 'square', gain: 0.025 });
    cash(s(0) + 0.4); buzz(s(0) + 4.9); buzz(s(0) + 6.5); [0, 1, 2].forEach(i => pop(s(1) + 6.0 + i * 0.5)); cash(s(1) + 9.2);
    for (let i = 0; i < 12; i++) S.noise(s(2) + 4.4 + i * 0.28, s(2) + 4.5 + i * 0.28, { type: 'bandpass', freq: 2500, gain: 0.03 });
    for (let i = 0; i < 5; i++) { const t0 = s(2) + 8.7 + i * 0.35; S.tone(t0, 0.1, 1480, 1480, { type: 'sine', gain: 0.025 }); S.tone(t0 + 0.12, 0.1, 1180, 1180, { type: 'sine', gain: 0.025 }); }
    ding(s(3) + 3.8); S.noise(s(3) + 7.5, s(3) + 7.6, { type: 'highpass', freq: 4000, gain: 0.08 }); [0, 1, 2].forEach(i => pop(s(3) + 9.4 + i * 0.35));
    buzz(s(4) + 4.6); ding(s(4) + 5.6); for (let i = 0; i < 4; i++) cash(s(4) + 7.8 + i * 0.45); ding(s(5) + 5.0); cash(s(5) + 5.1);
    for (let i = 0; i < 20; i++) pop(s(6) + 0.2 + i * 0.085); cash(s(6) + 5.9); for (let i = 0; i < 4; i++) pop(s(7) + 0.5 + i * 0.25); cash(s(7) + 1.8);
    S.hit(s(8) + 2.0, 0.3); cash(s(8) + 8.7); ding(s(9) + 2.9); S.tone(s(9) + 6.0, 0.25, 440, 440, { type: 'square', gain: 0.02 }); S.tone(s(9) + 6.3, 0.35, 440, 440, { type: 'square', gain: 0.02 });
    [0, 0.18, 0.5, 0.68].forEach(d => S.hit(s(10) + 2.4 + d, 0.12));
    [s(1), s(2), s(3), s(4), s(5), s(6), s(7), s(8), s(9), s(10), s(11)].forEach(t => S.noise(t - 0.25, t + 0.15, { type: 'bandpass', freq: 900, sweepTo: 2400, q: 0.7, gain: 0.05, attack: 0.15, release: 0.15 }));
  },
});
