// Explainer: the organic dropshipping path to $30K/month in revenue, with honest math (revenue vs. profit).
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, textPlane, std, box as _box, person, walkPose } from '../shorts-lib/engine.js';
import { addFace, setFace } from '../shorts-lib/faces.js';

const G = '#6dff9e';
boot({
  subs: false,
  title: 'Your first <span style="color:#6dff9e">$30K</span> month',
  endHTML: `<div class="tag">ORGANIC DROPSHIPPING</div>
    <div class="q">Would <span style="color:#6dff9e">you</span> try it?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>I'LL TRY IT</div><div><b>&#128172;</b>TOO GOOD TO BE TRUE</div></div>
    <div class="fact">Example math: 30 orders/day × $35 = $31,500 revenue. After product, shipping, fees and refunds ≈ $18,000 before taxes. Not a guarantee: most stores take months, many never get there.</div>
    <div class="follow">Follow for part 2: how to find the product</div>`,
  exposure: 1.05,
  build(ctx) {
    const { scene, camera, ui, END } = ctx;
    // line 1 (PC / Wi-Fi / websites) was inserted after the hook: s(i)/e(i) keep the old numbering
    const s = i => ctx.s(i ? i + 1 : 0), e = i => ctx.e(i ? i + 1 : 0), S1 = ctx.s(1), E1 = ctx.e(1);
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    const BG = new THREE.Color('#0a0f1c'); scene.background = BG.clone(); scene.fog = new THREE.Fog(BG.clone(), 18, 70);
    const hemi = new THREE.HemisphereLight('#dfe8ff', '#1a2030', 0.85); scene.add(hemi);
    const key = new THREE.DirectionalLight('#ffffff', 1.3); key.position.set(8, 14, 10); scene.add(key);
    const rim = new THREE.DirectionalLight('#6dff9e', 0.5); rim.position.set(-10, 6, -12); scene.add(rim);
    const fill = new THREE.PointLight('#ffffff', 0.5, 5, 1.5); camera.add(fill); scene.add(camera);
    const r = rng(30000);

    // ---------- shared materials / textures ----------
    const floorT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#0e1424'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(109,255,158,.10)'; g.lineWidth = 2;
      for (let i = 0; i <= w; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, [220, 20]);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(1000, 90), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.35, metalness: 0.4 })); floor.rotation.x = -Math.PI / 2; floor.position.x = 400; scene.add(floor);
    const billT = canvasTex(256, 120, (g, w, h) => { g.fillStyle = '#9fd8a8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2f6b3d'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = '#2f6b3d'; g.beginPath(); g.ellipse(w / 2, h / 2, 34, 40, 0, 0, 7); g.fill(); g.fillStyle = '#9fd8a8'; g.font = 'bold 46px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', w / 2, h / 2 + 2);
      g.fillStyle = '#2f6b3d'; g.font = 'bold 30px Arial'; g.fillText('100', 40, 30); g.fillText('100', w - 40, h - 26); });
    const billM = new THREE.MeshStandardMaterial({ map: billT, roughness: 0.7 });
    const coinM = new THREE.MeshStandardMaterial({ color: '#ffc840', metalness: 0.85, roughness: 0.3 });
    const cardT = (w, h, draw) => canvasTex(w, h, (g, W, H) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, W, H); draw(g, W, H); });
    const rrect = (g, x, y, w, h, rad, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, rad); g.fill(); };
    const label = (txt, color = '#ffffff', w = 2.4, size = 64) => { const tx = cardT(512, 128, (g, W, H) => { g.font = `bold ${size}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#000'; g.strokeText(txt, W / 2, H / 2); g.fillStyle = color; g.fillText(txt, W / 2, H / 2); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); scene.add(m); return m; };
    function phone(sc, tex) { const g = new THREE.Group(); box(0.8, 1.62, 0.09, std('#14161c', { metalness: 0.6, roughness: 0.3 }), 0, 0, 0, g);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.52), new THREE.MeshBasicMaterial({ map: tex })); scr.position.z = 0.047; g.add(scr);
      box(0.16, 0.035, 0.01, '#000', 0, 0.72, 0.05, g); g.scale.setScalar(sc); scene.add(g); g.userData.scr = scr; return g; }
    const notifT = cardT(512, 140, (g, W, H) => { rrect(g, 4, 4, W - 8, H - 8, 30, 'rgba(250,252,255,.97)'); rrect(g, 24, 26, 88, 88, 22, '#1fbf5a'); g.fillStyle = '#fff'; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 68, 72);
      g.textAlign = 'left'; g.fillStyle = '#111'; g.font = 'bold 40px Arial'; g.fillText('New order!', 136, 52); g.fillStyle = '#444'; g.font = '34px Arial'; g.fillText('You made a sale · $35.00', 136, 100); });
    const notifs = []; const mkNotif = (parent) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.186), new THREE.MeshBasicMaterial({ map: notifT, transparent: true, depthWrite: false })); parent.add(m); notifs.push(m); return m; };
    const coin = (rad = 0.18) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, rad * 0.25, 28), coinM); c.rotation.x = Math.PI / 2; scene.add(c); return c; };

    // product: a portable blender
    function blender(sc = 1) { const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.35, 0.42, 40), std('#1d2230', { metalness: 0.5, roughness: 0.35 })); base.position.y = 0.21; g.add(base);
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.015, 8, 40), new THREE.MeshBasicMaterial({ color: G })); ringB.rotation.x = Math.PI / 2; ringB.position.y = 0.42; g.add(ringB);
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 20), new THREE.MeshBasicMaterial({ color: G })); btn.rotation.x = Math.PI / 2; btn.position.set(0, 0.22, 0.345); g.add(btn);
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 1.0, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.28, roughness: 0.05, side: THREE.DoubleSide })); jar.position.y = 0.93; g.add(jar);
      const juice = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.28, 0.62, 40), std('#ff6a8a', { roughness: 0.4 })); juice.position.y = 0.74; g.add(juice);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.16, 40), std('#1d2230', { metalness: 0.5, roughness: 0.35 })); lid.position.y = 1.5; g.add(lid);
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 20), std('#1d2230')); loop.position.set(0, 1.66, 0); g.add(loop);
      [0, 1, 2].forEach(i => { const bl = box(0.36, 0.01, 0.06, std('#c8c8d0', { metalness: 0.9, roughness: 0.2 }), 0, 0.47, 0, g); bl.rotation.y = i * Math.PI / 3; });
      g.scale.setScalar(sc); scene.add(g); return g; }

    // ---------- A: hero (x 0) ----------
    const billGeo = new THREE.BoxGeometry(0.32, 0.012, 0.15);
    const stacks = new THREE.InstancedMesh(billGeo, billM, 14 * 70); const M4 = new THREE.Matrix4(); let n = 0;
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, rad = 1.6 + (k % 2) * 0.7, hgt = 20 + Math.floor(r() * 50);
      for (let i = 0; i < 70; i++) { M4.compose(new THREE.Vector3(Math.cos(a) * rad, i < hgt ? 0.006 + i * 0.013 : -5, Math.sin(a) * rad - 0.5), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a + (r() - 0.5) * 0.08, 0)), new THREE.Vector3(1, 1, 1)); stacks.setMatrixAt(n++, M4); } }
    scene.add(stacks);
    const heroPhone = phone(0.8, canvasTex(360, 760, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16324a'); gr.addColorStop(1, '#0a1220'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fff'; g.font = 'bold 74px Arial'; g.textAlign = 'center'; g.fillText('9:41', w / 2, 130); g.font = '24px Arial'; g.fillStyle = '#9ab'; g.fillText('Tuesday', w / 2, 168); }));
    heroPhone.position.set(0, 0.75, 0.4); for (let i = 0; i < 7; i++) mkNotif(heroPhone);
    const big30 = textPlane(['$30,000'], { w: 2.3, h: 0.65, px: 900, bg: 'rgba(0,0,0,0)', fg: G, font: 'bold 230px Arial', lit: false }); big30.material.transparent = true; big30.position.set(0, 2.2, -0.8); scene.add(big30);
    const perMo = label('PER MONTH', '#ffffff', 1.4, 70); perMo.position.set(0, 1.75, -0.8);
    const heroL = new THREE.SpotLight('#ffffff', 25, 14, 0.6, 0.5, 1.2); heroL.position.set(2, 6, 4); heroL.target.position.set(0, 1, 0); scene.add(heroL, heroL.target);
    const flying = Array.from({ length: 26 }, () => { const b = new THREE.Mesh(billGeo, billM); scene.add(b); return { b, x: (r() - 0.5) * 5, z: (r() - 0.5) * 3 - 1, sp: 0.6 + r() * 0.8, ph: r() * 10 }; });

    // ---------- B: the flow diorama (x 100) ----------
    const B = 100;
    const house = new THREE.Group(); box(2.2, 1.6, 2, '#e8dcc8', 0, 0.8, 0, house); const hr = box(2.6, 0.2, 1.4, '#c0504a', 0, 1.9, 0.5, house); hr.rotation.x = 0.6; const hr2 = box(2.6, 0.2, 1.4, '#c0504a', 0, 1.9, -0.5, house); hr2.rotation.x = -0.6;
    box(0.45, 0.85, 0.05, '#7a5030', 0.4, 0.43, 1.01, house); const hw = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.45), new THREE.MeshBasicMaterial({ color: '#ffe0a0' })); hw.position.set(-0.5, 1.0, 1.01); house.add(hw);
    house.position.set(B - 5.5, 0, -0.5); scene.add(house);
    const cust = person({ shirt: '#3a7ac0', pants: '#2a2a3a', skin: '#e0b894', hair: '#3a2416', h: 0.6, face: false }); addFace(cust, 'smile', '#e0b894'); cust.position.set(B - 4.3, 0, 1.2); cust.rotation.y = 0.5; cust.userData.armR.rotation.x = -1.3; scene.add(cust);
    const custPh = box(0.08, 0.15, 0.01, '#111', 0, -0.64, 0.08, cust.userData.armR);
    const storeTex = canvasTex(360, 760, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('BLENDGO', w / 2, 52);
      g.fillStyle = '#f2f5f8'; g.fillRect(20, 80, w - 40, 300); const cx = w / 2; g.fillStyle = '#1d2230'; g.fillRect(cx - 50, 300, 100, 50); g.fillStyle = '#ffb0c0'; g.fillRect(cx - 46, 150, 92, 150); g.fillStyle = '#ff6a8a'; g.fillRect(cx - 46, 200, 92, 100); g.fillStyle = '#1d2230'; g.fillRect(cx - 50, 128, 100, 24);
      g.fillStyle = G; g.fillRect(cx - 50, 296, 100, 4); g.textAlign = 'left'; g.fillStyle = '#111'; g.font = 'bold 28px Arial'; g.fillText('Portable Blender', 24, 420); g.fillStyle = '#f5a623'; g.font = '30px Arial'; g.fillText('★★★★★', 24, 462);
      g.fillStyle = '#666'; g.font = '22px Arial'; g.fillText('4.8 · 212 reviews', 112 + 30, 458); g.fillStyle = '#111'; g.font = 'bold 44px Arial'; g.fillText('$35.00', 24, 525); g.fillStyle = '#1fbf5a'; g.font = '22px Arial'; g.fillText('Free shipping · 7–12 days', 24, 562);
      rrect(g, 24, 600, w - 48, 72, 36, '#111'); g.fillStyle = '#fff'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('BUY NOW', w / 2, 646); });
    const storePh = phone(1.7, storeTex); storePh.position.set(B, 1.5, 0);
    const ware = new THREE.Group(); box(4, 2.6, 3, '#8a96a8', 0, 1.3, 0, ware); box(4.2, 0.25, 3.2, '#5a6476', 0, 2.7, 0, ware); box(1.6, 1.5, 0.05, '#3a4250', -0.6, 0.75, 1.51, ware);
    const boxT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c89a5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8884a'; g.fillRect(0, h / 2 - 8, w, 16); g.strokeStyle = '#8a6030'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4); });
    const boxM = new THREE.MeshStandardMaterial({ map: boxT, roughness: 0.9 });
    for (let i = 0; i < 18; i++) box(0.4, 0.4, 0.4, boxM, 0.7 + (i % 3) * 0.45, 0.2 + Math.floor(i / 9) * 0.42, 1.8 + (Math.floor(i / 3) % 3) * 0.45, ware);
    ware.position.set(B + 5.8, 0, -1.2); scene.add(ware);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.4), std('#22262e')); road.rotation.x = -Math.PI / 2; road.position.set(B, 0.01, 2.6); scene.add(road);
    for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.08), std('#e8e0b0')); d.rotation.x = -Math.PI / 2; d.position.set(B - 7 + i * 1.6, 0.015, 2.6); scene.add(d); }
    const truck = new THREE.Group(); box(1.5, 1.1, 0.95, '#f4f4f4', 0, 0.75, 0, truck); box(0.55, 0.8, 0.9, '#1fbf5a', -1.0, 0.6, 0, truck); box(0.05, 0.35, 0.8, '#1a2a3a', -1.28, 0.75, 0, truck);
    const tlogo = label('PACKAGE', '#1fbf5a', 1.2, 80); tlogo.position.set(0, 0.8, 0.48); truck.add(tlogo);
    [[-1, 0.47], [0.5, 0.47], [-1, -0.47], [0.5, -0.47]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 16), std('#111')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.2, z); truck.add(w); });
    scene.add(truck);
    const lblC = label('CUSTOMER', '#ffffff', 2.2), lblS = label('YOUR STORE', G, 2.4), lblW = label('SUPPLIER', '#ffffff', 2.2); lblC.position.set(B - 5, 3.0, 0); lblS.position.set(B, 3.1, 0); lblW.position.set(B + 5.8, 3.4, 0);
    const c35 = coin(0.22), c12 = coin(0.16); const tag35 = label('$35', '#ffd24a', 1.0, 90), tag12 = label('$12', '#ff7a6a', 1.0, 90), tagKeep = label('+$23 YOURS', G, 2.4, 70);
    const order = textPlane(['ORDER #1001', 'Blender × 1', 'Ship to: Customer'], { w: 0.6, h: 0.42, px: 300, font: 'bold 34px Arial', bg: '#ffffff', fg: '#111', lit: false }); scene.add(order);
    const noStock = label('NO STOCK', '#ff6a5a', 4, 70), noAds = label('NO ADS', '#ff6a5a', 4, 70);

    // ---------- C: product pedestal (x 200) ----------
    const P = 200; const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.7, 48), std('#1a2030', { metalness: 0.6, roughness: 0.25 })); ped.position.set(P, 0.35, 0); scene.add(ped);
    const pedRing = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.02, 8, 60), new THREE.MeshBasicMaterial({ color: G })); pedRing.rotation.x = Math.PI / 2; pedRing.position.set(P, 0.7, 0); scene.add(pedRing);
    const prod = blender(1.15); prod.position.set(P, 0.7, 0);
    const pSpot = new THREE.SpotLight('#ffffff', 40, 10, 0.4, 0.4, 1.2); pSpot.position.set(P + 1, 5, 2.5); pSpot.target.position.set(P, 1.2, 0); scene.add(pSpot, pSpot.target);
    const pGlow = glow(G, 3.5, 3.5, 0.15); pGlow.position.set(P, 1.4, -1.2); scene.add(pGlow);
    const tagT = (txt, sub, col) => cardT(320, 200, (g, W, H) => { rrect(g, 6, 6, W - 12, H - 12, 26, col); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 92px Arial'; g.fillText(txt, W / 2, 112); g.font = 'bold 26px Arial'; g.fillText(sub, W / 2, 162); });
    const priceIn = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.62), new THREE.MeshBasicMaterial({ map: tagT('$12', 'YOU PAY', '#d0443a'), transparent: true })); priceIn.position.set(P - 0.56, 2.7, 0.8); scene.add(priceIn);
    const priceOut = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.62), new THREE.MeshBasicMaterial({ map: tagT('$35', 'THEY PAY', '#1aa64e'), transparent: true })); priceOut.position.set(P + 0.56, 2.7, 0.8); scene.add(priceOut);
    const solves = label('SOLVES A PROBLEM', '#ffffff', 1.9, 50), oncam = label('LOOKS GOOD ON CAMERA', '#ffffff', 1.9, 42); solves.position.set(P, 2.75, 0.8); oncam.position.set(P, 2.75, 0.8);

    // ---------- D: the store (x 300) ----------
    const D = 300; const bigStore = phone(2.0, storeTex); bigStore.position.set(D, 2.4, 0);
    const pop = (txt, col, w) => { const m = label(txt, col, w, 62); return m; };
    const popA = pop('ONE PRODUCT', '#ffffff', 2.4), popB = pop('CLEAN PAGE', '#ffffff', 2.2), popC = pop('REAL REVIEWS', '#ffd24a', 2.4);
    [[popA, -0.4, 3.3], [popB, 0.4, 2.8], [popC, -0.3, 2.3]].forEach(([m, x, y]) => m.position.set(D + x, y, 0.8));
    const dSpot = new THREE.SpotLight('#ffffff', 30, 12, 0.5, 0.5, 1.2); dSpot.position.set(D + 2, 6, 5); dSpot.target.position.set(D, 2, 0); scene.add(dSpot, dSpot.target);

    // ---------- E: the creator studio (x 400) ----------
    const E = 400; box(2.2, 0.08, 1.0, '#c8a878', E, 0.78, -0.6); [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]].forEach(([x, z]) => box(0.06, 0.76, 0.06, '#3a3030', E + x, 0.38, -0.6 + z));
    const laptop = new THREE.Group(); box(0.7, 0.03, 0.48, '#c8ccd4', 0, 0, 0, laptop); const lscr = box(0.7, 0.46, 0.02, '#c8ccd4', 0, 0.23, -0.24, laptop); lscr.rotation.x = -0.25;
    const lsT = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#101418'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = ['#ff5a7a', '#5ac8ff', G, '#ffc840', '#c080ff', '#ff9a4a'][i]; g.fillRect(10 + i * 40, 110, 34, 30); } g.fillStyle = '#2a3440'; g.fillRect(10, 20, 236, 80); g.fillStyle = '#fff'; g.fillRect(120, 20, 3, 120); });
    const lsc = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.4), new THREE.MeshBasicMaterial({ map: lsT })); lsc.position.set(0, 0.235, -0.225); lsc.rotation.x = -0.25; laptop.add(lsc); laptop.position.set(E - 0.55, 0.83, -0.55); laptop.rotation.y = 0.35; scene.add(laptop);
    const creator = person({ shirt: '#e8e8e8', pants: '#2a3040', skin: '#d8a888', hair: '#2a1a10', h: 0.95, face: false }); addFace(creator, 'smile', '#d8a888'); scene.add(creator);
    creator.position.set(E + 0.3, 0.5 - 0.88 * 0.95, -0.95); creator.userData.legL.rotation.x = creator.userData.legR.rotation.x = -Math.PI / 2; box(0.5, 0.06, 0.5, '#2a2a30', E + 0.3, 0.47, -1.05); box(0.5, 0.6, 0.06, '#2a2a30', E + 0.3, 0.8, -1.3);
    const prodE = blender(0.32); prodE.position.set(E + 0.3, 0.82, -0.35);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 12, 48), new THREE.MeshBasicMaterial({ color: '#ffffff' })); ring.position.set(E + 0.3, 1.45, 1.0); scene.add(ring);
    const ringL = new THREE.PointLight('#ffffff', 0, 6, 1.2); ringL.position.set(E + 0.3, 1.45, 0.9); scene.add(ringL); const ringG = glow('#ffffff', 1.6, 1.6, 0); ringG.position.copy(ring.position); scene.add(ringG);
    box(0.03, 1.45, 0.03, '#222', E + 0.3, 0.72, 1.02); const triPh = box(0.12, 0.24, 0.015, '#111', E + 0.3, 1.45, 0.98);
    const rec = glow('#ff2a2a', 0.12, 0.12, 0); rec.position.set(E + 0.36, 1.58, 0.96); scene.add(rec);
    // the wall of posted videos
    const thumbs = []; const views = ['312', '845', '206', '1.1K', '497', '128', '733', '2.4K', '391', '659', '264'];
    const thumbT = (hue, txt, hot) => canvasTex(220, 390, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, `hsl(${hue},55%,42%)`); gr.addColorStop(1, `hsl(${hue + 40},60%,18%)`); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#1d2230'; g.fillRect(w / 2 - 34, 210, 68, 40); g.fillStyle = '#ff6a8a'; g.fillRect(w / 2 - 30, 120, 60, 90); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(w / 2 - 22, 60); g.lineTo(w / 2 + 26, 86); g.lineTo(w / 2 - 22, 112); g.fill();
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, h - 70, w, 70); g.fillStyle = hot ? G : '#fff'; g.font = `bold ${hot ? 52 : 40}px Arial`; g.textAlign = 'center'; g.fillText('▶ ' + txt, w / 2, h - 22); });
    const viralSteps = ['3.2K', '48K', '310K', '890K', '2.1M'].map(v => thumbT(150, v, true));
    for (let i = 0; i < 12; i++) { const col = i % 4, row = Math.floor(i / 4); const viral = i === 5;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.1), new THREE.MeshBasicMaterial({ map: viral ? viralSteps[0] : thumbT(20 + i * 29, views[i > 5 ? i - 1 : i] || '402', false) }));
      m.position.set(E - 1.125 + col * 0.75, 3.9 - row * 1.2, -2.6); scene.add(m); thumbs.push(m); }
    const vGlow = glow(G, 2.0, 2.6, 0); vGlow.position.set(E - 1.125 + 0.75, 2.7, -2.65); scene.add(vGlow);
    const plat = ['TIKTOK', 'REELS', 'SHORTS'].map((t, i) => { const m = label(t, ['#ff3a6a', '#c080ff', '#ff4a3a'][i], 1.0, 80); m.position.set(E - 1.0 + i * 1.0, 0.55, -2.3); return m; });
    const studioL = new THREE.SpotLight('#ffffff', 18, 10, 0.7, 0.6, 1.2); studioL.position.set(E + 2, 4, 2); studioL.target.position.set(E, 1, -1); scene.add(studioL, studioL.target);

    // ---------- F: the math (x 500), the split (x 560), the bars (x 620) ----------
    const F = 500; const dayT = (d) => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#152238'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2c4468'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#9ab4d8'; g.font = 'bold 30px Arial'; g.fillText('DAY ' + d, 12, 36); });
    const tiles = []; for (let d = 0; d < 30; d++) { const t = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 1.1), new THREE.MeshStandardMaterial({ map: dayT(d + 1), roughness: 0.6 })); t.position.set(F - 3.1 + (d % 6) * 1.25, 0.04, -2.6 + Math.floor(d / 6) * 1.25); scene.add(t); tiles.push(t); }
    const ob = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), boxM, 900); ob.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(ob);
    const obPos = []; for (let d = 0; d < 30; d++) for (let i = 0; i < 30; i++) { const tl = tiles[d].position; obPos.push([tl.x - 0.4 + (i % 5) * 0.2, 0.16 + Math.floor(i / 10) * 0.16, tl.z - 0.3 + (Math.floor(i / 5) % 2) * 0.2 + (Math.floor(i / 10) % 3) * 0.0]); }
    const fLight = new THREE.SpotLight('#ffffff', 30, 16, 0.8, 0.6, 1.2); fLight.position.set(F, 9, 4); fLight.target.position.set(F, 0, 0); scene.add(fLight, fLight.target);
    const S2 = 560; const coins = []; for (let i = 0; i < 35; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.045, 36), i < 12 ? std('#8a94a4', { metalness: 0.8, roughness: 0.35 }) : i < 15 ? std('#ff9a3a', { metalness: 0.7, roughness: 0.35 }) : coinM); c.position.set(S2 + 1.0, 0.03 + i * 0.05, 0); c.rotation.y = r() * 0.3; scene.add(c); coins.push(c); }
    const lbl12 = label('$12 PRODUCT+SHIPPING', '#c8d0dc', 2.2, 36), lbl3 = label('$3 FEES+REFUNDS', '#ffb060', 2.2, 44), lbl20 = label('$20 YOU KEEP', G, 2.2, 54), lbl35 = label('ONE ORDER = $35', '#ffd24a', 3.0, 58);
    box(1.1, 0.6, 1.1, std('#1a2030', { metalness: 0.5, roughness: 0.3 }), S2 + 0.85, 0.3, 0);
    const sLight = new THREE.SpotLight('#ffffff', 30, 12, 0.6, 0.5, 1.2); sLight.position.set(S2 + 2, 6, 4); sLight.target.position.set(S2, 1.4, 0); scene.add(sLight, sLight.target);
    const BR = 620; const barRev = box(1.4, 1, 1.4, std('#3a8aff', { metalness: 0.3, roughness: 0.4 }), BR - 1.1, 0.5, 0), barPro = box(1.4, 1, 1.4, std('#2fd66a', { metalness: 0.3, roughness: 0.4 }), BR + 1.1, 0.5, 0);
    const lRev = label('REVENUE $31,500', '#8ab8ff', 3.2, 54), lPro = label('PROFIT ≈ $18K', G, 2.8, 60), lTax = label('before taxes', '#9ab', 1.5, 50);
    const bLight = new THREE.SpotLight('#ffffff', 40, 16, 0.7, 0.5, 1.2); bLight.position.set(BR + 2, 9, 5); bLight.target.position.set(BR, 2, 0); scene.add(bLight, bLight.target);

    // ---------- G: most people quit (x 700) ----------
    const Q = 700; const qBars = []; for (let d = 0; d < 30; d++) { const hgt = d < 14 ? 0.05 + r() * 0.12 : 0.1 + Math.pow((d - 13) / 16, 2.2) * 2.0 + r() * 0.08;
      const b = box(0.12, 1, 0.12, d < 14 ? std('#8a9ab4') : std('#2fd66a'), Q - 2.4 + d * 0.165, 0.5, 0); b.userData.h = hgt; qBars.push(b); }
    const quitLine = box(0.03, 2.3, 0.03, '#ff3a3a', Q - 2.4 + 13.5 * 0.165, 1.15, 0.2); const lQuit = label('MOST PEOPLE QUIT HERE', '#ff5a4a', 3.2, 34); lQuit.position.set(Q - 0.1, 2.35, 0.3);
    const quitter = person({ shirt: '#5a5a6a', pants: '#2a2a30', skin: '#d8b090', hair: '#2a2016', h: 0.55, face: false }); addFace(quitter, 'normal', '#d8b090'); scene.add(quitter);
    const qLight = new THREE.SpotLight('#ffffff', 30, 16, 0.8, 0.5, 1.2); qLight.position.set(Q, 8, 6); qLight.target.position.set(Q, 1, 0); scene.add(qLight, qLight.target);

    // ---------- H: comments (x 800) ----------
    const H = 800; const ctaPh = phone(1.4, canvasTex(360, 760, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1a3a'); gr.addColorStop(1, '#0a0e18'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffffff'; g.font = 'bold 28px Arial'; g.textAlign = 'center'; g.fillText('Comments', w / 2, 50); }));
    ctaPh.position.set(H, 1.45, 0);
    const cmts = ['is this actually real??', 'what product would you pick?', 'how long until the first sale?', 'starting tomorrow 🙌'.replace(' 🙌', '!'), 'do you need money to start?'].map((t, i) => {
      const tx = cardT(600, 110, (g, W, Hh) => { rrect(g, 4, 4, W - 8, Hh - 8, 40, 'rgba(255,255,255,.96)'); g.fillStyle = ['#ff7a5a', '#5ac8ff', '#c080ff', '#2fd66a', '#ffc840'][i]; g.beginPath(); g.arc(56, Hh / 2, 32, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = 'bold 34px Arial'; g.textBaseline = 'middle'; g.fillText(t, 104, Hh / 2 + 2); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.36), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); scene.add(m); return m; });
    const hLight = new THREE.SpotLight('#ffffff', 25, 12, 0.6, 0.5, 1.2); hLight.position.set(H + 2, 6, 5); hLight.target.position.set(H, 2, 0); scene.add(hLight, hLight.target);

    // ---------- A2: all you need (x 900) ----------
    const X = 900;
    box(2.4, 0.08, 1.1, '#c8a878', X, 0.78, -0.2); [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]].forEach(([x, z]) => box(0.06, 0.76, 0.06, '#3a3030', X + x, 0.38, -0.2 + z));
    const pcGrp = new THREE.Group(); pcGrp.position.set(X, 0.82, -0.45); scene.add(pcGrp);
    box(1.5, 0.92, 0.06, std('#14161c', { metalness: 0.5, roughness: 0.3 }), 0, 0.78, 0, pcGrp); box(0.1, 0.32, 0.06, '#2a2d36', 0, 0.16, -0.04, pcGrp); box(0.5, 0.03, 0.3, '#2a2d36', 0, 0.015, -0.04, pcGrp);
    const pcScr = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.84), new THREE.MeshBasicMaterial({ map: canvasTex(568, 336, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1d3a5c'); gr.addColorStop(1, '#3a1d5c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#f2f4f8'; g.fillRect(60, 40, w - 120, h - 80); g.fillStyle = '#d8dce4'; g.fillRect(60, 40, w - 120, 30); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(80 + i * 22, 55, 7, 0, 7); g.fill(); });
      g.fillStyle = '#111'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('Your store', w / 2, 140); g.fillStyle = '#2fd66a'; g.fillRect(w / 2 - 90, 190, 180, 44); g.fillStyle = '#fff'; g.font = 'bold 22px Arial'; g.fillText('SELL ONLINE', w / 2, 220); }) }));
    pcScr.position.set(0, 0.78, 0.032); pcGrp.add(pcScr);
    box(0.9, 0.03, 0.3, '#d8dce4', X - 0.1, 0.84, 0.15); box(0.12, 0.03, 0.18, '#d8dce4', X + 0.6, 0.84, 0.2);
    const wifi = new THREE.Group(); wifi.position.set(X + 0.6, 1.9, 0.2); scene.add(wifi);
    const wM = new THREE.MeshBasicMaterial({ color: G }); [0.16, 0.3, 0.44].forEach(rr => { const a = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.035, 8, 32, Math.PI / 2), wM); a.rotation.z = Math.PI / 4; wifi.add(a); });
    const wDot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), wM); wifi.add(wDot); const wGlow = glow(G, 1.4, 1.4, 0.35); wGlow.position.z = -0.05; wifi.add(wGlow);
    const winT = (title, body, col) => cardT(360, 240, (g, W, Hh) => { rrect(g, 4, 4, W - 8, Hh - 8, 18, '#f2f4f8'); g.fillStyle = '#d8dce4'; g.fillRect(4, 4, W - 8, 34); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(26 + i * 20, 21, 6, 0, 7); g.fill(); });
      g.fillStyle = col; g.fillRect(30, 70, W - 60, 70); g.fillStyle = '#fff'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, W / 2, 106); g.fillStyle = '#333'; g.font = 'bold 26px Arial'; g.fillText(body, W / 2, 185); });
    const wins = [['STORE', 'build your shop', '#2fa0ff'], ['SUPPLIER', 'find products', '#ff9a3a'], ['VIDEOS', 'get customers', '#ff3a6a']].map(([a, b, c], i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.47), new THREE.MeshBasicMaterial({ map: winT(a, b, c), transparent: true, depthWrite: false })); m.position.set(X - 0.74 + i * 0.74, 2.52 - (i % 2) * 0.1, 0.3 + i * 0.02); scene.add(m); return m; });
    const xLight = new THREE.SpotLight('#ffffff', 30, 12, 0.7, 0.5, 1.2); xLight.position.set(X + 1.5, 5, 4); xLight.target.position.set(X, 1.2, 0); scene.add(xLight, xLight.target);

    // ---------- camera ----------
    const CAM = lookKeys([
      [0, 2.4, 1.6, 8.8, 0, 1.0, 0, 46], [s(0) + 3.2, 1.0, 1.5, 8.2, 0, 1.0, 0, 46], [e(0), -1.4, 1.6, 8.6, 0, 1.0, 0, 46],
      [S1, X + 0.6, 1.9, 6.0, X, 1.85, 0, 46], [E1, X - 0.2, 1.9, 5.4, X, 1.85, 0, 46],                                     // all you need
      [s(1), B + 0.6, 10, 28, B + 0.6, 0.2, 0, 50], [e(1), B + 0.6, 9, 25, B + 0.6, 0.2, 0, 50],                                                      // diorama
      [s(2), B - 2.5, 3.5, 11, B - 2.5, 1.0, 0, 46], [s(2) + 2.8, B + 2.8, 3.6, 11, B + 2.8, 1.0, 0, 46], [e(2), B, 5, 15, B, 1.0, 0, 50],   // the flow
      [s(3), P + 2.0, 2.0, 6.8, P, 1.9, 0, 44], [e(3), P + 1.0, 2.0, 6.5, P, 1.9, 0, 44],                                   // product
      [s(4), P, 2.0, 6.6, P, 1.9, 0, 44], [e(4), P, 2.0, 6.3, P, 1.9, 0, 44],                                               // prices
      [s(5), D + 1.0, 2.0, 10.8, D, 1.7, 0, 48], [e(5), D - 0.5, 2.0, 10.4, D, 1.7, 0, 48],                                      // store
      [s(6), E + 2.6, 1.7, 3.6, E + 0.2, 1.2, -0.6, 44], [e(6), E + 1.6, 1.6, 2.8, E + 0.2, 1.2, -0.6, 42],                  // content
      [s(7), E, 2.1, 5.2, E, 2.5, -2.6, 50], [e(7), E, 2.1, 4.6, E, 2.6, -2.6, 50],                                         // the wall
      [s(8), E, 2.1, 4.6, E, 2.6, -2.6, 50], [s(8) + 3, E - 0.375, 2.5, 0.4, E - 0.375, 2.45, -2.6, 46], [e(8), E - 0.375, 2.5, 0.0, E - 0.375, 2.45, -2.6, 44],   // the one that takes off
      [s(9), F - 3.1, 2.4, 0.4, F - 3.1, 0.2, -2.6, 46], [e(9), F - 3.1, 2.2, -0.2, F - 3.1, 0.2, -2.6, 44],               // day 1: 30 orders
      [s(10), F - 1.5, 6.5, 4.5, F, 0, -0.4, 50], [e(10), F + 1.5, 9, 6.5, F, 0, -0.2, 50],                                 // the month
      [s(11), BR - 0.6, 2.2, 17, BR - 0.6, 0.9, 0, 50], [e(11), BR - 0.6, 2.2, 16, BR - 0.6, 0.9, 0, 50],                    // revenue
      [s(12), S2 + 0.1, 1.6, 11.2, S2, 1.2, 0, 48], [e(12), S2 - 0.1, 1.6, 10.8, S2, 1.2, 0, 48],                             // the split
      [s(13), BR, 2.2, 17, BR, 0.9, 0, 50], [e(13), BR + 0.3, 2.2, 16, BR, 0.9, 0, 50],                                    // profit
      [s(14), B + 6, 2.2, 7, B + 1, 1, 2.4, 46], [e(14), B - 3, 2.4, 7.5, B - 4.5, 1, 2.2, 46],                             // the truck
      [s(15), E + 1.7, 1.7, 2.2, E + 0.3, 1.2, -0.3, 44], [e(15), E + 1.4, 1.6, 1.9, E + 0.3, 1.2, -0.4, 42],               // the real skill
      [s(16), Q, 1.4, 10.8, Q, 0.85, 0, 46], [e(16), Q + 0.2, 1.4, 10.4, Q, 0.85, 0, 46],                                     // quit
      [s(17), H + 0.5, 1.4, 9.2, H, 0.7, 0, 46], [END, H + 0.2, 1.4, 8.8, H, 0.7, 0, 46],
    ]);
    const arc = (a, b, k, hgt) => new THREE.Vector3(lerp(a.x, b.x, k), lerp(a.y, b.y, k) + Math.sin(k * Math.PI) * hgt, lerp(a.z, b.z, k));
    const pC = new THREE.Vector3(B - 4.3, 1.4, 1.2), pS = new THREE.Vector3(B, 1.8, 0.4), pW = new THREE.Vector3(B + 5.8, 1.8, 0.6);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const roll = kick(t, s(8) + 3, 0.015) + kick(t, s(11), 0.02) + kick(t, s(16) + 1.5, 0.015) + 0.003 * Math.sin(t * 0.6);
      camera.position.set(x, y, z); camera.rotation.set(pitch + 0.003 * Math.sin(t * 1.3), yaw + 0.003 * Math.sin(t * 0.9), roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();
      // A: notifications slide in one after another, bills float
      const hero = t < s(1);
      notifs.forEach((m, i) => { const t0 = 0.5 + i * 0.85; const k = ss(t0, t0 + 0.35, t); const slot = Math.min(i, Math.floor((t - 0.5) / 0.85)) - i; m.visible = hero && t > t0;
        m.position.set(lerp(0.9, 0, k), 0.52 - 0.2 * Math.max(0, Math.floor((t - t0) / 0.85)), 0.05 + i * 0.001); m.material.opacity = k * (m.position.y < -0.7 ? 0 : 1); });
      flying.forEach(f => { f.b.visible = hero; const yy = ((t * f.sp + f.ph) % 5); f.b.position.set(f.x + 0.3 * Math.sin(t + f.ph), 5 - yy, f.z); f.b.rotation.set(t * f.sp * 2 + f.ph, t + f.ph, 0.5 * Math.sin(t * 2 + f.ph)); });
      heroPhone.rotation.y = 0.25 * Math.sin(t * 0.5); big30.material.opacity = ss(0.2, 1.2, t);
      // B: the flow
      const k1 = ss(s(2) + 0.3, s(2) + 2.0, t), k2 = ss(s(2) + 2.6, s(2) + 4.2, t), k3 = ss(s(2) + 4.4, e(2), t);
      c35.visible = t > s(2) && t < s(3); c35.position.copy(arc(pC, pS, k1, 1.2)); c35.rotation.z = t * 6; tag35.visible = c35.visible; tag35.position.copy(c35.position).add(new THREE.Vector3(0, 0.45, 0));
      order.visible = t > s(2) + 2.3 && t < s(3); order.position.copy(arc(pS, pW, k2, 1.4)); c12.visible = order.visible && k2 > 0; c12.position.copy(arc(pS, pW, k2, 0.9)).add(new THREE.Vector3(0, -0.5, 0.3)); c12.rotation.z = t * 6;
      tag12.visible = c12.visible; tag12.position.copy(c12.position).add(new THREE.Vector3(0, -0.4, 0)); tagKeep.visible = t > s(2) + 4.3 && t < s(3); tagKeep.position.set(B, 3.75 + 0.1 * Math.sin(t * 3), 0.2);
      const tk = t > s(14) ? ss(s(14), e(14), t) : k3; truck.position.set(lerp(B + 5, B - 4.8, tk), 0, 2.6); truck.visible = (t > s(2) + 4.2 && t < s(3)) || (t > s(14) && t < s(15));
      noStock.visible = noAds.visible = t > s(1) + 2.6 && t < s(2); noStock.position.set(B - 2.6, 6.2, 1); noAds.position.set(B + 3.6, 6.2, 1);
      [lblC, lblS, lblW].forEach(l => l.lookAt(camera.position));
      // C: product
      prod.rotation.y = t * 0.6; priceIn.visible = t > s(4) + 0.6; priceOut.visible = t > s(4) + 2.2; [priceIn, priceOut].forEach((m, i) => { const t0 = s(4) + (i ? 2.2 : 0.6); m.scale.setScalar(t > t0 ? 0.6 + 0.4 * ss(t0, t0 + 0.25, t) : 0.01); });
      solves.visible = t > s(3) + 2.2 && t < s(3) + 4.2; oncam.visible = t > s(3) + 4.2 && t < s(4);
      // D: store pop-ups
      [popA, popB, popC].forEach((m, i) => { const t0 = s(5) + 1.4 + i * 1.3; m.visible = t > t0 && t < s(6); m.scale.setScalar(0.6 + 0.4 * ss(t0, t0 + 0.25, t)); });
      bigStore.rotation.y = 0.15 * Math.sin(t * 0.5);
      // E: studio
      const on = t > s(6) + 0.6; ring.material.color.set(on ? '#ffffff' : '#555'); ringL.intensity = on ? 6 : 0; ringG.material.opacity = on ? 0.5 : 0; rec.material.opacity = t > s(15) && Math.sin(t * 6) > 0 ? 0.95 : 0;
      creator.userData.armR.rotation.x = -0.6 - 0.4 * Math.sin(t * 3); creator.userData.armL.rotation.x = -0.5 + 0.3 * Math.sin(t * 2.3); creator.userData.head.rotation.y = 0.15 * Math.sin(t * 1.7);
      thumbs.forEach((m, i) => { const t0 = s(7) + 0.5 + i * 0.4; m.visible = t > t0 || t > s(9); m.scale.setScalar(t > s(9) ? 1 : 0.7 + 0.3 * ss(t0, t0 + 0.2, t)); });
      const vk = Math.floor(lerp(0, 4.99, ss(s(8) + 2.6, s(8) + 4.6, t))); thumbs[5].material.map = viralSteps[t > s(8) + 2.6 ? vk : 0]; vGlow.material.opacity = t > s(8) + 3 ? 0.5 + 0.2 * Math.sin(t * 5) : 0;
      plat.forEach(m => m.visible = false);
      [lblC, lblS, lblW].forEach(m => m.visible = t < s(14));
      // F: orders
      const day1 = ss(s(9) + 0.6, e(9), t), month = ss(s(10) + 0.6, s(10) + 6.5, t);
      for (let d = 0; d < 30; d++) for (let i = 0; i < 30; i++) { const j = d * 30 + i, p = obPos[j]; let k;
        if (d === 0) k = ss(i / 30, i / 30 + 0.08, day1); else k = ss((d - 1) / 29, (d - 1) / 29 + 0.06, month);
        M4.compose(new THREE.Vector3(p[0], k > 0 ? p[1] + (1 - k) * 2.5 : -5, p[2]), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)); ob.setMatrixAt(j, M4); }
      ob.instanceMatrix.needsUpdate = true;
      tiles.forEach((tl, d) => tl.material.emissive?.set(d === 0 ? (day1 > 0 ? '#0a3a1a' : '#000') : (month > (d - 1) / 29 ? '#0a3a1a' : '#000')));
      // the split
      const split = ss(s(12) + 0.8, s(12) + 2.4, t); coins.forEach((c, i) => { const grp = i < 12 ? 0 : i < 15 ? 1 : 2; c.position.y = 0.63 + i * 0.05 + grp * split * 0.4; c.position.x = S2 + 0.85; });
      lbl35.visible = t > s(12) && t < s(12) + 1.6; lbl35.position.set(S2, 2.6, 0.6);
      [[lbl12, 0.7, s(12) + 2.6], [lbl3, 1.35, s(12) + 4.0], [lbl20, 2.15, s(12) + 5.4]].forEach(([l, yy, t0]) => { l.visible = t > t0 && t < s(13); l.position.set(S2 - 0.8, yy + 0.25, 0.6); });
      // the bars
      const rh = 4.2 * ss(s(11) + 0.2, s(11) + 1.6, t), ph = 2.4 * ss(s(13) + 0.5, s(13) + 2.5, t);
      barRev.scale.y = Math.max(rh, 0.01); barRev.position.y = rh / 2; barPro.scale.y = Math.max(ph, 0.01); barPro.position.y = ph / 2; barPro.visible = t > s(13);
      lRev.visible = t > s(11) + 0.8; lRev.position.set(BR - 1.1, rh + 0.5, 0.8); lPro.visible = t > s(13) + 1.5; lPro.position.set(BR + 1.1, ph + 0.9, 0.8); lTax.visible = t > s(13) + 2.4; lTax.position.set(BR + 1.1, ph + 0.4, 0.8);
      // G: quit chart
      const qk = (t - s(16)) / (e(16) - s(16) + 0.4); qBars.forEach((b, d) => { const k = ss(d / 30, d / 30 + 0.1, qk); const hh = Math.max(0.01, b.userData.h * k); b.scale.y = hh; b.position.y = hh / 2; });
      quitLine.visible = lQuit.visible = t > s(16) + 1.5; quitter.position.set(Q - 2.4 + 13.5 * 0.165 + 0.3 + 1.2 * ss(s(16) + 1.8, END, t), 0, 0.9 + 1.5 * ss(s(16) + 1.8, END, t)); quitter.rotation.y = t > s(16) + 1.8 ? 0.6 : 0; walkPose(quitter, t * 5, t > s(16) + 1.8 ? 0.6 : 0);
      // H: comments float up
      cmts.forEach((m, i) => { const t0 = s(17) + 0.3 + i * 0.75; const k = ss(t0, t0 + 0.4, t); m.visible = t > t0; m.position.set(H + (i % 2 ? 0.15 : -0.15), 2.35 - i * 0.42, 0.12 + i * 0.01); m.scale.setScalar(0.7 + 0.3 * k); m.material.opacity = k; });
      // A2: PC, Wi-Fi, websites
      const kPC = ss(S1 + 1.0, S1 + 1.4, t), kW = ss(S1 + 1.7, S1 + 2.1, t);
      pcScr.material.color.setScalar(0.25 + 0.75 * kPC); wifi.scale.setScalar(0.001 + 0.75 * kW * (1 + 0.06 * Math.sin(t * 6))); wGlow.material.opacity = 0.35 * kW;
      wins.forEach((m, i) => { const k = ss(S1 + 2.4 + i * 0.25, S1 + 2.75 + i * 0.25, t); m.visible = k > 0; m.scale.setScalar(0.6 + 0.4 * k); m.material.opacity = k; });
      // HUD
      const rev = Math.round(lerp(1050, 31500, month) / 50) * 50;
      const Hd = [['THIS IS HOW', 'EVERYONE CAN DO IT', 'green'], ['ORGANIC DROPSHIPPING', 'NO STOCK NEEDED'], ['YOU KEEP', 'THE DIFFERENCE', 'green'], ['STEP 1', 'THE PRODUCT'], ['PER SALE', t > s(4) + 2.2 ? '$35 − $12' : '$12', 'green'],
        ['STEP 2', 'THE STORE'], ['STEP 3', 'CONTENT', 'green'], ['VIDEOS PER DAY', '3–5'], ['VIEWS', t > s(8) + 2.6 ? ['3.2K', '48K', '310K', '890K', '2.1M'][vk] : '~300', 'green'], ['ORDERS PER DAY', String(Math.round(lerp(0, 30, day1))), 'green'],
        ['REVENUE', t < s(10) + 0.6 ? '$1,050 / DAY' : '$' + rev.toLocaleString('en-US'), 'green'], ['REVENUE ≠ PROFIT', 'CAREFUL', 'red'], ['YOU KEEP PER ORDER', t > s(12) + 5.4 ? '$20' : '$35', 'green'], ['PROFIT / MONTH', '≈ $18,000', 'green'],
        ['SHIPPING', 'THE SUPPLIER'], ['THE REAL SKILL', 'VIDEOS'], ['MOST PEOPLE QUIT', 'AFTER 2 WEEKS', 'red'], ['YOUR TURN', 'WOULD YOU TRY IT?', 'green']];
      let li = 0; for (let i = 0; i < Hd.length; i++) if (t >= s(i) - 0.05) li = i; if (t >= S1 - 0.05 && t < s(1) - 0.05) { ui.label('ALL YOU NEED'); ui.counter(t < S1 + 1.7 ? 'A PC' : t < S1 + 2.4 ? 'WI-FI' : 'THE RIGHT WEBSITES', 'green'); } else { ui.label(Hd[li][0]); ui.counter(Hd[li][1], Hd[li][2] || ''); }
      ui.pop(1 + 0.25 * [S1, S1 + 1.0, S1 + 1.7, S1 + 2.4, s(1), s(2) + 4.3, s(3), s(4) + 2.2, s(5), s(6), s(8) + 3, s(9), s(10) + 6.5, s(11), s(12) + 5.4, s(13) + 2.5, s(16) + 1.5].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[s(11) + 0.2, s(16) + 1.5].map(c => t >= c ? 0.18 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('flash', Math.max(...[S1, s(1), s(3), s(5), s(6), s(9), s(11), s(12), s(13), s(14), s(15), s(16), s(17)].map(c => t >= c && t < c + 0.18 ? 0.25 * (1 - (t - c) / 0.18) : 0)));
    };
  },
  sfx(S, { s: s0, e: e0, END }) {
    const s = i => s0(i ? i + 1 : 0), e = i => e0(i ? i + 1 : 0), S1 = s0(1);
    // light, modern bed under the voice: soft chords + a quiet beat
    const ch = [[110, 138.6, 164.8], [98, 123.5, 146.8], [87.3, 110, 130.8], [98, 123.5, 146.8]];
    for (let t = 0, i = 0; t < END; t += 4, i++) S.pad(ch[i % 4], t, Math.min(t + 4.2, END), 0.022, { type: 'triangle', lp: 900 });
    for (let t = 0.2; t < END - 0.5; t += 0.6) { S.tone(t, 0.14, 95, 45, { type: 'sine', gain: 0.07 }); S.noise(t + 0.3, t + 0.34, { type: 'highpass', freq: 7000, gain: 0.02 }); }
    const ding = t => { S.tone(t, 0.12, 1320, 1320, { type: 'sine', gain: 0.035 }); S.tone(t + 0.09, 0.25, 1760, 1760, { type: 'sine', gain: 0.03 }); };
    for (let i = 0; i < 7; i++) ding(0.5 + i * 0.85); ding(s(2) + 1.9); ding(s(2) + 4.3); ding(s(4) + 2.2); for (let i = 0; i < 5; i++) ding(s(8) + 2.8 + i * 0.4);
    const cash = t => { S.noise(t, t + 0.06, { type: 'highpass', freq: 3000, gain: 0.06 }); S.tone(t + 0.05, 0.4, 2093, 2093, { type: 'sine', gain: 0.03 }); };
    cash(s(10) + 6.5); cash(s(12) + 5.4); cash(s(13) + 2.5);
    [S1 + 1.0, S1 + 1.7].forEach(ding); [0, 1, 2].forEach(i => S.tone(S1 + 2.4 + i * 0.25, 0.08, 900 + i * 300, 900 + i * 300, { type: 'triangle', gain: 0.03 }));
    [S1, s(1), s(3), s(5), s(6), s(9), s(12), s(14), s(15), s(17)].forEach(t => S.noise(t - 0.25, t + 0.15, { type: 'bandpass', freq: 900, sweepTo: 2400, q: 0.7, gain: 0.05, attack: 0.15, release: 0.15 }));
    S.hit(s(11) + 0.2, 0.35); S.hit(s(16) + 1.5, 0.3);
  },
});
