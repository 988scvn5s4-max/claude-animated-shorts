// Explainer: the faceless YouTube path to $10K/month, with the RPM math. Voice: user's TTSMaker track (Alayna).
import { boot, THREE, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, textPlane, std, person, walkPose } from '../shorts-lib/engine.js';
import { moneyKit, G } from '../shorts-lib/money-kit.js';

const RED = '#ff3a4a';
boot({
  subs: false,
  title: 'Faceless <span style="color:#ff4a5a">YouTube</span>',
  endHTML: `<div class="tag">FACELESS YOUTUBE</div>
    <div class="q">Which niche would <span style="color:#6dff9e">you</span> pick?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>I'D START TODAY</div><div><b>&#128172;</b>MY NICHE IN THE COMMENTS</div></div>
    <div class="fact">Example math: 2,000,000 views × $5 RPM = $10,000. RPM depends a lot on niche and audience (often $1–$15). Not a guarantee: most channels take months, many never get monetized.</div>
    <div class="follow">Follow for more ways to make money online</div>`,
  exposure: 1.05,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const K = moneyKit(ctx, { seedFloorX: 600 }); const { box, cardT, rrect, plane, label, tag, phone, billM, billGeo, coin, spot, popIn, bubbles, desk } = K;
    const r = rng(10000); const M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), V1 = new THREE.Vector3(1, 1, 1);

    // video thumbnail texture
    const thumbT = (title, c1, c2, views) => canvasTex(320, 180, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h - 44, w, 44); g.fillStyle = '#fff'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, w / 2, 66);
      rrect(g, w / 2 - 26, 92, 52, 36, 10, RED); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w / 2 - 8, 100); g.lineTo(w / 2 + 12, 110); g.lineTo(w / 2 - 8, 120); g.fill();
      if (views) { g.font = 'bold 24px Arial'; g.textAlign = 'left'; g.fillText('▶ ' + views, 12, h - 21); } });
    const screen = (w, h, tex, x, y, z) => { const g = new THREE.Group(); box(w + 0.06, h + 0.06, 0.05, std('#14161c', { metalness: 0.5, roughness: 0.3 }), 0, 0, 0, g);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.z = 0.03; g.add(m); g.position.set(x, y, z); scene.add(g); g.userData.scr = m; return g; };
    const crossX = (sz) => { const g = new THREE.Group(); const mm = new THREE.MeshBasicMaterial({ color: RED, transparent: true });
      [1, -1].forEach(sg => { const b = new THREE.Mesh(new THREE.BoxGeometry(sz, sz * 0.12, 0.04), mm); b.rotation.z = sg * Math.PI / 4; g.add(b); }); scene.add(g); return g; };
    const cam3d = () => { const g = new THREE.Group(); box(0.7, 0.45, 0.35, std('#2a2d36', { metalness: 0.5, roughness: 0.4 }), 0, 0, 0, g); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.25, 24), std('#111', { metalness: 0.6, roughness: 0.2 }));
      l.rotation.x = Math.PI / 2; l.position.z = 0.28; g.add(l); box(0.2, 0.1, 0.2, '#2a2d36', -0.15, 0.27, 0, g); scene.add(g); return g; };
    const mic3d = () => { const g = new THREE.Group(); const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.22, 8, 20), std('#3a3d46', { metalness: 0.7, roughness: 0.3 })); head.position.y = 0.55; g.add(head);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 8, 24), std('#888', { metalness: 0.8 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.42; g.add(ring);
      box(0.04, 0.4, 0.04, '#555', 0, 0.2, 0, g); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 24), std('#333')); g.add(base); scene.add(g); return g; };
    const bulb = () => { const g = new THREE.Group(); const gl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), new THREE.MeshBasicMaterial({ color: '#ffe680' })); gl.position.y = 0.3; g.add(gl);
      box(0.18, 0.16, 0.18, '#999', 0, 0.06, 0, g); const gw = glow('#ffd84a', 1.6, 1.6, 0.5); gw.position.y = 0.3; g.add(gw); scene.add(g); return g; };
    const studioLight = () => { const g = new THREE.Group(); box(0.04, 1.4, 0.04, '#444', 0, 0.7, 0, g); box(0.55, 0.45, 0.12, std('#ddd', { emissive: '#666' }), 0, 1.55, 0, g); scene.add(g); return g; };

    // ---------- A: hook (x 0) ----------
    desk(0, -0.6); const heroMon = screen(1.5, 0.85, thumbT('THE LOST CITY', '#3a2a5c', '#a0503a', '2.1M views'), 0, 1.35, -0.85);
    const creator = person({ shirt: '#2a2d3a', pants: '#1a1a22', skin: '#c8a080', hair: '#1a1410', h: 0.6, hood: true, face: false }); creator.position.set(0.15, 0.36, 0.25); creator.rotation.y = Math.PI; scene.add(creator);
    creator.userData.legL.rotation.x = creator.userData.legR.rotation.x = -1.4; creator.userData.armL.rotation.x = creator.userData.armR.rotation.x = -1.1; box(0.5, 0.06, 0.5, '#333', 0.15, 0.5, 0.3);
    const big10 = textPlane(['$10,000'], { w: 2.3, h: 0.65, px: 900, bg: 'rgba(0,0,0,0)', fg: G, font: 'bold 230px Arial', lit: false }); big10.material.transparent = true; big10.position.set(0, 2.45, -1.2); scene.add(big10);
    const perMo = label('PER MONTH', '#ffffff', 1.4, 70); perMo.position.set(0, 2.02, -1.2);
    const noFaceCam = cam3d(); noFaceCam.position.set(-0.6, 1.06, 0.15); noFaceCam.rotation.y = 0.5; const noFaceX = crossX(0.7); noFaceX.position.set(-0.6, 1.06, 0.5);
    const flying = Array.from({ length: 24 }, () => { const b = new THREE.Mesh(billGeo, billM); scene.add(b); return { b, x: (r() - 0.5) * 4, z: (r() - 0.5) * 2 - 1, sp: 0.6 + r() * 0.8, ph: r() * 10 }; });
    spot(1.5, 6, 4, 0, 1, 0, 25);

    // ---------- B: all you need (x 100) ----------
    const B = 100; const bCam = cam3d(); bCam.position.set(B - 0.75, 2.55, 0); const bCamX = crossX(0.75); bCamX.position.set(B - 0.75, 2.55, 0.35);
    const bStu = studioLight(); bStu.position.set(B + 0.75, 1.3, 0); bStu.scale.setScalar(0.75); const bStuX = crossX(0.75); bStuX.position.set(B + 0.75, 2.5, 0.35);
    desk(B, 0.2, 2.6); const bPC = screen(0.95, 0.56, thumbT('EDITING…', '#1d3a5c', '#3a1d5c'), B - 0.7, 1.2, 0.05); const bMic = mic3d(); bMic.position.set(B + 0.05, 0.82, 0.3); const bIdea = bulb(); bIdea.position.set(B + 0.8, 0.82, 0.2);
    const lPC = label('PC', G, 1.2, 70), lMic = label('MIC', G, 1.2, 70), lIdea = label('IDEA', G, 1.2, 70); lPC.position.set(B - 0.7, 1.72, 0.4); lMic.position.set(B + 0.05, 1.72, 0.45); lIdea.position.set(B + 0.8, 1.72, 0.45);
    spot(B + 1, 6, 4, B, 1.2, 0, 30);

    // ---------- C: faceless channel (x 200) ----------
    const C = 200; const chanT = canvasTex(360, 760, (g, w, h) => { g.fillStyle = '#0f0f12'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#3a2a5c'); gr.addColorStop(1, '#a0503a'); g.fillStyle = gr; g.fillRect(0, 0, w, 120);
      g.fillStyle = '#2a2d36'; g.beginPath(); g.arc(w / 2, 150, 54, 0, 7); g.fill(); g.fillStyle = '#9aa'; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', w / 2, 152);
      g.fillStyle = '#fff'; g.font = 'bold 30px Arial'; g.fillText('Hidden History', w / 2, 240); g.fillStyle = '#aaa'; g.font = '22px Arial'; g.fillText('@hiddenhistory · 48K subscribers', w / 2, 274);
      rrect(g, w / 2 - 80, 300, 160, 46, 23, '#fff'); g.fillStyle = '#111'; g.font = 'bold 22px Arial'; g.fillText('Subscribe', w / 2, 324);
      [['#3a2a5c', '#a0503a'], ['#0a1a4a', '#4a2a8a'], ['#3a0a0a', '#1a1a1a']].forEach(([a, b], i) => { const y = 380 + i * 122; const g2 = g.createLinearGradient(0, y, 200, y + 100); g2.addColorStop(0, a); g2.addColorStop(1, b); g.fillStyle = g2; g.fillRect(16, y, 170, 100);
        g.fillStyle = '#ddd'; g.font = 'bold 20px Arial'; g.textAlign = 'left'; g.fillText(['The Lost City', 'Edge of Space', 'The Last Call'][i], 198, y + 34); g.fillStyle = '#888'; g.font = '18px Arial'; g.fillText(['2.1M views', '640K views', '1.3M views'][i], 198, y + 64); g.textAlign = 'center'; }); });
    const chanPh = phone(1.5, chanT); chanPh.position.set(C, 1.65, -0.4);
    const topics = [['HISTORY', '#3a2a5c', '#a0503a'], ['SPACE', '#0a1a4a', '#4a2a8a'], ['TRUE CRIME', '#3a0a0a', '#2a2a2a']].map(([t, a, b], i) => { const m = plane(1.1, 0.62, thumbT(t, a, b)); m.position.set(C - 0.95 + i * 0.95, 2.75 - (i % 2) * 0.22, 0.4 + i * 0.02); return m; });
    const noScreen = label('YOU NEVER APPEAR', RED, 2.6, 52); noScreen.position.set(C, 0.55, 0.6);
    spot(C + 1, 6, 4, C, 1.6, 0, 30);

    // ---------- D: pick a niche (x 300) ----------
    const D = 300; const nicheT = (name, money, col, dim) => cardT(300, 380, (g, w, h) => { rrect(g, 6, 6, w - 12, h - 12, 28, dim ? '#262a36' : col); g.fillStyle = dim ? '#8890a0' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = 'bold 44px Arial'; g.fillText(name, w / 2, 120); g.font = 'bold 30px Arial'; g.fillText('ADS PAY', w / 2, 230); g.font = 'bold 64px Arial'; g.fillStyle = dim ? '#8890a0' : '#fff'; g.fillText(money, w / 2, 290); });
    const niches = [['GAMING', '$', 1], ['VLOGS', '$', 1], ['MEMES', '$', 1], ['FINANCE', '$$$', 0, '#1a9a4e'], ['TECH', '$$', 0, '#1a7ad0'], ['BUSINESS', '$$$', 0, '#c07a1a']].map(([n, m, dim, col], i) => {
      const pl = plane(0.82, 1.04, nicheT(n, m, col, dim)); const row = Math.floor(i / 3), cI = i % 3; pl.position.set(D - 0.9 + cI * 0.9, 2.5 - row * 1.2, 0.2); pl.userData.dim = dim; return pl; });
    const nGlow = glow(G, 3.4, 1.6, 0); nGlow.position.set(D, 1.3, 0.1); scene.add(nGlow);
    spot(D + 1, 6, 4, D, 1.8, 0, 30);

    // ---------- E: the script (x 400) ----------
    const E = 400; const scriptT = canvasTex(400, 520, (g, w, h) => { g.fillStyle = '#f6f2e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.font = 'bold 30px Courier New'; g.fillText('SCRIPT', 26, 50);
      g.fillStyle = 'rgba(255,90,90,.35)'; g.fillRect(18, 74, w - 36, 92); g.fillStyle = '#b02020'; g.font = 'bold 22px Arial'; g.fillText('HOOK (0:00–0:10)', 26, 98); g.fillStyle = '#222'; g.font = '22px Courier New';
      ['"In 1983, a whole city', 'vanished overnight..."'].forEach((l, i) => g.fillText(l, 26, 128 + i * 26)); g.fillStyle = '#555'; for (let i = 0; i < 11; i++) g.fillRect(26, 200 + i * 28, 120 + ((i * 97) % 220), 10); });
    const script = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.95), new THREE.MeshStandardMaterial({ map: scriptT, roughness: 0.9 })); script.position.set(E - 0.45, 1.75, 0); script.rotation.z = 0.04; scene.add(script);
    const watchT = n => cardT(256, 256, (g, w, h) => { g.fillStyle = '#1a1d26'; g.beginPath(); g.arc(128, 136, 108, 0, 7); g.fill(); g.strokeStyle = n >= 10 ? G : '#ffd24a'; g.lineWidth = 12; g.beginPath(); g.arc(128, 136, 96, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * n / 10); g.stroke();
      g.fillStyle = '#fff'; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('0:' + String(n).padStart(2, '0'), 128, 140); g.fillStyle = '#555'; g.fillRect(112, 8, 32, 22); });
    const watchTs = Array.from({ length: 11 }, (_, i) => watchT(i)); const watch = plane(0.9, 0.9, watchTs[0]); watch.position.set(E + 0.75, 2.35, 0.3);
    const lStay = label('STAY', G, 1.1, 80), lLeave = label('LEAVE', RED, 1.2, 80); lStay.position.set(E + 0.55, 1.6, 0.35); lLeave.position.set(E + 0.95, 1.25, 0.35);
    spot(E + 1, 6, 4, E, 1.8, 0, 30);

    // ---------- F: voice + edit (x 500) ----------
    const F = 500; const fMic = mic3d(); fMic.position.set(F - 0.8, 1.7, 0); fMic.scale.setScalar(1.6); box(0.6, 1.7, 0.6, std('#1a2030', { metalness: 0.5, roughness: 0.3 }), F - 0.8, 0.85, 0);
    const wave = Array.from({ length: 16 }, (_, i) => box(0.05, 1, 0.05, new THREE.MeshBasicMaterial({ color: G }), F - 0.05 + i * 0.075, 2.75, 0));
    const tl = box(2.4, 0.5, 0.06, std('#20242e'), F, 1.3, 0); const tlHead = box(0.02, 0.6, 0.08, '#ff3a4a', F - 1.15, 1.3, 0.05);
    const clips = [['#3a7ac0', 0.5], ['#c07a3a', 0.4], ['#7a3ac0', 0.55], ['#3ac07a', 0.35], ['#c03a6a', 0.45]].map(([c, w], i) => { const m = box(w, 0.36, 0.04, std(c, { emissive: c, emissiveIntensity: 0.25 }), 0, 0, 0); m.userData.w = w; return m; });
    const clipX = []; { let x = F - 1.15; clips.forEach(c => { clipX.push(x + c.userData.w / 2); x += c.userData.w + 0.02; }); }
    const lVoice = label('YOUR VOICE', '#ffffff', 1.6, 56), lEdit = label('STOCK CLIPS + EDIT', '#ffffff', 2.4, 48); lVoice.position.set(F + 0.5, 3.05, 0.2); lEdit.position.set(F, 0.75, 0.3);
    spot(F + 1, 6, 4, F, 1.8, 0, 30);

    // ---------- G: upload calendar (x 600) ----------
    const Gx = 600; const dayT = (d, on) => canvasTex(128, 128, (g, w, h) => { g.fillStyle = on ? '#1a3a26' : '#1a2030'; g.fillRect(0, 0, w, h); g.strokeStyle = on ? G : '#3a4458'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
      g.fillStyle = '#8a9ab4'; g.font = 'bold 26px Arial'; g.fillText(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][d], 12, 32); });
    const upDays = [0, 2, 4];
    const cal = []; for (let wk = 0; wk < 4; wk++) for (let d = 0; d < 7; d++) { const on = upDays.includes(d); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.31), new THREE.MeshBasicMaterial({ map: dayT(d, false) })); m.position.set(Gx - 0.99 + d * 0.33, 2.45 - wk * 0.36, 0); scene.add(m);
      m.userData = { on, wk, d, onT: on ? dayT(d, true) : null }; cal.push(m); }
    const upThumbs = cal.filter(c => c.userData.on).map((c, i) => { const m = plane(0.27, 0.15, thumbT(['HISTORY', 'SPACE', 'CRIME'][i % 3], ['#3a2a5c', '#0a1a4a', '#3a0a0a'][i % 3], ['#a0503a', '#4a2a8a', '#2a2a2a'][i % 3])); m.userData.cell = c; m.userData.i = i; return m; });
    const upPh = phone(0.55, thumbT('UPLOADING…', '#1a1d26', '#2a3a5a')); upPh.position.set(Gx, 0.55, 0.5);
    spot(Gx + 1, 6, 4, Gx, 1.8, 0, 30);

    // ---------- H: monetization bars (x 700) ----------
    const H = 700; const barBg = (y) => box(2.4, 0.3, 0.1, std('#20242e'), H, y, 0); barBg(2.4); barBg(1.4);
    const subBar = box(1, 0.3, 0.12, new THREE.MeshBasicMaterial({ color: RED }), H, 2.4, 0.02), hrBar = box(1, 0.3, 0.12, new THREE.MeshBasicMaterial({ color: G }), H, 1.4, 0.02);
    const lSubs = label('SUBSCRIBERS', '#ffffff', 1.8, 56), lHrs = label('WATCH HOURS', '#ffffff', 1.8, 56); lSubs.position.set(H - 0.5, 2.78, 0.1); lHrs.position.set(H - 0.5, 1.78, 0.1);
    const numT = (t, col = '#fff') => cardT(256, 96, (g, w, h) => { g.font = 'bold 60px Arial'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#000'; g.strokeText(t, w - 6, h / 2); g.fillStyle = col; g.fillText(t, w - 6, h / 2); });
    const subNums = [0, 100, 250, 400, 600, 800, 1000].map(n => numT(n.toLocaleString('en-US'))), hrNums = [0, 500, 1000, 1500, 2500, 3200, 4000].map(n => numT(n.toLocaleString('en-US')));
    const nSub = plane(0.9, 0.34, subNums[0]), nHr = plane(0.9, 0.34, hrNums[0]); nSub.position.set(H + 0.75, 2.78, 0.1); nHr.position.set(H + 0.75, 1.78, 0.1);
    const lMonths = label('3–6 MONTHS', '#ffd24a', 2.2, 70); lMonths.position.set(H, 0.7, 0.3); const okSub = label('✓', G, 0.6, 90), okHr = label('✓', G, 0.6, 90); okSub.position.set(H + 1.45, 2.4, 0.2); okHr.position.set(H + 1.45, 1.4, 0.2);
    spot(H + 1, 6, 4, H, 1.8, 0, 30);

    // ---------- I: RPM — 1,000 views -> $5 (x 800) ----------
    const I = 800; const viewM = std('#c8d4ff', { emissive: '#3a4a8a', roughness: 0.5 }); const views = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), viewM, 1000); scene.add(views);
    const vPos = []; for (let i = 0; i < 1000; i++) vPos.push(new THREE.Vector3(I - 0.8 + (i % 10) * 0.105, 1.6 + Math.floor(i / 100) * 0.105, -0.5 + (Math.floor(i / 10) % 10) * 0.105));
    const lViews = label('1,000 VIEWS', '#c8d4ff', 1.8, 60); lViews.position.set(I - 0.45, 2.95, 0.4);
    const five = textPlane(['$5'], { w: 1.2, h: 0.7, px: 400, bg: 'rgba(0,0,0,0)', fg: G, font: 'bold 200px Arial', lit: false }); five.material.transparent = true; five.position.set(I + 0.85, 2.1, 0.3); scene.add(five);
    const arrow = label('→', '#ffffff', 0.9, 110); arrow.position.set(I + 0.25, 2.1, 0.4);
    const rpmL = label('= RPM', '#ffd24a', 1.4, 70); rpmL.position.set(I + 0.85, 1.55, 0.3);
    spot(I + 1, 6, 4, I, 1.8, 0, 30);

    // ---------- J: 2M views -> $10K (x 900) ----------
    const J = 900; const jScr = screen(2.2, 0.9, canvasTex(8, 8, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 8, 8); }), J, 2.75, -0.5);
    const viewsT = n => cardT(512, 210, (g, w, h) => { g.fillStyle = '#0a0c12'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a9ab4'; g.font = 'bold 32px Arial'; g.textAlign = 'center'; g.fillText('VIEWS THIS MONTH', w / 2, 52);
      g.fillStyle = '#fff'; g.font = 'bold 96px Arial'; g.fillText(n.toLocaleString('en-US'), w / 2, 160); });
    const vSteps = [0, 120000, 380000, 760000, 1200000, 1650000, 2000000].map(viewsT); jScr.userData.scr.material.map = vSteps[0];
    const jStack = new THREE.InstancedMesh(billGeo, billM, 100); scene.add(jStack); const jBase = new THREE.Vector3(J, 0.72, 0.4);
    box(1.4, 0.7, 0.9, std('#1a2030', { metalness: 0.5, roughness: 0.3 }), J, 0.35, 0.4);
    const jSum = label('2,000 × $5 = $10,000', G, 2.6, 44); jSum.position.set(J, 1.75, 0.7);
    spot(J + 1, 6, 4, J, 1.6, 0, 35);

    // ---------- K: old videos keep paying (x 1000) ----------
    const Kx = 1000; const oldVid = screen(1.6, 0.9, thumbT('THE LOST CITY', '#3a2a5c', '#a0503a', '2.1M views · 1 year ago'), Kx, 2.15, -0.3);
    const ago = label('POSTED 1 YEAR AGO', '#9ab', 2.6, 48); ago.position.set(Kx, 2.85, -0.2);
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.8, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.25, roughness: 0.05, side: THREE.DoubleSide })); jar.position.set(Kx, 0.4, 0.2); scene.add(jar);
    const jarFill = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.36, 1, 32), K.coinM); jarFill.position.set(Kx, 0.05, 0.2); scene.add(jarFill);
    const drops = Array.from({ length: 10 }, (_, i) => { const c = coin(0.1); c.userData.ph = i / 10; return c; });
    spot(Kx + 1, 6, 4, Kx, 1.6, 0, 30);

    // ---------- L: most channels quit (x 1100) ----------
    const L = 1100; const rowV = Array.from({ length: 20 }, (_, i) => { const m = plane(0.5, 0.28, thumbT('#' + (i + 1), i < 10 ? '#3a3d4a' : '#1a5a3a', i < 10 ? '#2a2d36' : '#2a8a5a')); m.position.set(L - 1.08 + (i % 5) * 0.54, 3.0 - Math.floor(i / 5) * 0.34 - (i >= 10 ? 0.14 : 0), 0.1); return m; });
    const qLine = box(2.8, 0.035, 0.03, RED, L, 2.38, 0.15); const qL = label('MOST QUIT HERE', RED, 2.2, 60); qL.position.set(L, 1.3, 0.3);
    const winL = label('WINNERS KEEP GOING', G, 2.4, 42); winL.position.set(L, 1.3, 0.3);
    const quitter = person({ shirt: '#2a2d3a', pants: '#1a1a22', skin: '#c8a080', hair: '#1a1410', h: 0.5, hood: true, face: false }); scene.add(quitter);
    spot(L + 1, 6, 4, L, 1.8, 0, 30);

    // ---------- M: CTA (x 1200) ----------
    const Mx = 1200; const ctaPh = phone(1.4, canvasTex(360, 760, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1a3a'); gr.addColorStop(1, '#0a0e18'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffffff'; g.font = 'bold 28px Arial'; g.textAlign = 'center'; g.fillText('Comments', w / 2, 50); })); ctaPh.position.set(Mx, 1.45, 0);
    const cmts = bubbles(['finance, easy pick', 'is $5 RPM realistic?', 'history channels are underrated', 'how long did yours take?', 'true crime all the way'], Mx, 2.35);
    spot(Mx + 2, 6, 5, Mx, 2, 0, 25);

    // ---------- camera ----------
    const CAM = lookKeys([
      [0, 0.3, 1.35, 1.9, 0, 1.35, -0.85, 46], [s(0) + 2.2, 0.2, 1.7, 4.2, 0, 1.6, -0.6, 46], [e(0), -0.3, 1.9, 5.6, 0, 1.75, -0.4, 46],
      [s(1), B, 1.8, 6.2, B, 1.7, 0, 46], [e(1), B, 1.8, 5.6, B, 1.6, 0, 46],
      [s(2), C + 0.5, 2.0, 7.0, C, 1.95, 0, 46], [e(2), C - 0.3, 2.0, 6.6, C, 1.95, 0, 46],
      [s(3), D + 0.4, 2.0, 6.2, D, 1.95, 0, 46], [e(3), D - 0.2, 2.0, 5.8, D, 1.95, 0, 46],
      [s(4), E + 0.5, 1.9, 5.8, E, 1.85, 0, 46], [e(4), E - 0.2, 1.9, 5.4, E, 1.85, 0, 46],
      [s(5), F - 0.4, 2.0, 6.4, F, 1.95, 0, 46], [e(5), F + 0.3, 2.0, 6.0, F, 1.95, 0, 46],
      [s(6), Gx + 0.3, 1.8, 5.8, Gx, 1.75, 0, 46], [e(6), Gx - 0.2, 1.8, 5.4, Gx, 1.75, 0, 46],
      [s(7), H, 1.8, 6.4, H, 1.85, 0, 46], [e(7), H, 1.8, 6.0, H, 1.85, 0, 46],
      [s(8), I - 1.8, 2.6, 5.2, I - 0.1, 2.05, 0, 46], [e(8), I - 1.0, 2.5, 5.4, I + 0.1, 2.05, 0, 46],
      [s(9), J, 1.9, 6.6, J, 1.85, 0, 46], [e(9), J, 1.9, 6.0, J, 1.85, 0, 46],
      [s(10), Kx + 0.4, 1.7, 5.6, Kx, 1.55, 0, 46], [e(10), Kx - 0.2, 1.7, 5.2, Kx, 1.55, 0, 46],
      [s(11), L, 2.1, 6.6, L, 2.15, 0, 46], [e(11), L + 0.2, 2.1, 6.2, L, 2.15, 0, 46],
      [s(12), Mx + 0.5, 1.4, 9.2, Mx, 0.9, 0, 46], [END, Mx + 0.2, 1.4, 8.8, Mx, 0.9, 0, 46],
    ]);

    let lastVs = -1, lastSub = -1, lastHr = -1, lastW = -1;
    return (t) => {
      const [x, y, z, yaw, pitch, fov] = track(CAM, t);
      const roll = kick(t, s(9) + 4.3, 0.015) + kick(t, s(11) + 5, 0.015) + 0.003 * Math.sin(t * 0.6);
      camera.position.set(x, y, z); camera.rotation.set(pitch + 0.003 * Math.sin(t * 1.3), yaw + 0.003 * Math.sin(t * 0.9), roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();

      // A
      popIn(big10, t, s(0) + 1.2, 0.4); popIn(perMo, t, s(0) + 1.6, 0.3);
      flying.forEach(f => { const k = ((t * f.sp * 0.35 + f.ph) % 1); f.b.position.set(f.x, 3.6 - k * 3.6, f.z); f.b.rotation.set(t * f.sp * 2 + f.ph, f.ph, t * f.sp + f.ph); f.b.visible = t > s(0) + 1.2 && t < e(0) + 0.5; });
      const kx = ss(s(0) + 5.1, s(0) + 5.5, t); noFaceCam.visible = t > s(0) + 4.9; noFaceCam.scale.setScalar(0.001 + ss(s(0) + 4.9, s(0) + 5.2, t)); noFaceX.visible = kx > 0; noFaceX.scale.setScalar(0.001 + kx);
      creator.userData.armR.rotation.x = -1.1 + 0.08 * Math.sin(t * 9); creator.userData.armL.rotation.x = -1.1 + 0.08 * Math.sin(t * 9 + 1.5);
      // B
      const b0 = s(1); bCam.visible = t > b0 - 0.2; bCam.rotation.y = 0.4 + 0.2 * Math.sin(t); const kb1 = ss(b0 + 0.6, b0 + 0.9, t); bCamX.visible = kb1 > 0; bCamX.scale.setScalar(0.001 + kb1);
      const kb2 = ss(b0 + 1.9, b0 + 2.2, t); bStuX.visible = kb2 > 0; bStuX.scale.setScalar(0.001 + kb2);
      [[bPC, lPC, 2.9], [bMic, lMic, 3.7], [bIdea, lIdea, 5.2]].forEach(([o, l, dt]) => { const k = ss(b0 + dt, b0 + dt + 0.35, t); o.scale.setScalar(Math.max(0.001, k) * (o === bMic ? 1.1 : 1)); o.visible = k > 0.001; popIn(l, t, b0 + dt + 0.1, 0.3); });
      [bCam, bStu, bCamX, bStuX].forEach(o => { const k = 1 - ss(b0 + 2.5, b0 + 2.9, t); if (k < 1) o.scale.setScalar(Math.max(0.001, k) * (o === bStu ? 0.75 : 1)); });
      bIdea.children[2].material.opacity = 0.5 + 0.15 * Math.sin(t * 5);
      // C
      topics.forEach((m, i) => { popIn(m, t, s(2) + 2.4 + i * 0.5, 0.3); m.position.y = 2.75 - (i % 2) * 0.22 + 0.04 * Math.sin(t * 2 + i); });
      popIn(noScreen, t, s(2) + 4.6, 0.35);
      // D
      niches.forEach((m, i) => { popIn(m, t, s(3) + 1.2 + (i < 3 ? i * 0.25 : 1.2 + (i - 3) * 0.35) + (i >= 3 ? 1.6 : 0), 0.3); const dimK = m.userData.dim ? ss(s(3) + 3.6, s(3) + 4.2, t) : 0; m.material.opacity *= 1 - 0.6 * dimK; });
      nGlow.material.opacity = 0.35 * ss(s(3) + 4.6, s(3) + 5.4, t);
      // E
      const wN = Math.floor(lerp(0, 10, ss(s(4) + 3.9, s(4) + 6.2, t))); if (wN !== lastW) { watch.material.map = watchTs[wN]; lastW = wN; }
      popIn(watch, t, s(4) + 3.7, 0.3); popIn(lStay, t, s(4) + 5.9, 0.3); popIn(lLeave, t, s(4) + 6.2, 0.3); script.position.y = 1.75 + 0.03 * Math.sin(t * 1.5);
      // F
      const talking = t > s(5) + 0.6 && t < s(5) + 2.0; wave.forEach((w, i) => { const hgt = talking ? 0.1 + Math.abs(Math.sin(t * 11 + i * 1.7) * Math.sin(t * 4.3 + i)) * 0.7 : 0.05; w.scale.y = hgt; w.visible = t > s(5) + 0.4; });
      popIn(lVoice, t, s(5) + 0.6, 0.3); popIn(lEdit, t, s(5) + 2.0, 0.3);
      clips.forEach((c, i) => { const k = ss(s(5) + 2.0 + i * 0.35, s(5) + 2.4 + i * 0.35, t); c.visible = k > 0; c.position.set(lerp(clipX[i] + 1.5, clipX[i], k), lerp(2.4, 1.3, k), 0.05); });
      tlHead.position.x = F - 1.15 + 2.3 * ss(s(5) + 3.8, e(5) + 0.4, t);
      // G
      cal.forEach(c => { c.visible = t > s(6) - 0.3; });
      upThumbs.forEach(m => { const t0 = s(6) + 1.0 + m.userData.i * 0.22; const k = ss(t0, t0 + 0.25, t); const c = m.userData.cell; m.visible = k > 0; m.position.set(c.position.x, c.position.y + (1 - k) * 0.6, 0.02); m.scale.setScalar(0.5 + 0.5 * k);
        if (k > 0.9 && c.material.map !== c.userData.onT) c.material.map = c.userData.onT; });
      upPh.position.y = 0.55 + 0.05 * Math.sin(t * 2);
      // H
      const ksub = ss(s(7) + 0.8, s(7) + 3.2, t), khr = ss(s(7) + 2.0, s(7) + 4.4, t);
      subBar.scale.x = Math.max(0.001, 2.4 * ksub); subBar.position.x = H - 1.2 + 1.2 * ksub; hrBar.scale.x = Math.max(0.001, 2.4 * khr); hrBar.position.x = H - 1.2 + 1.2 * khr;
      const iS = Math.round(ksub * 6), iH = Math.round(khr * 6); if (iS !== lastSub) { nSub.material.map = subNums[iS]; lastSub = iS; } if (iH !== lastHr) { nHr.material.map = hrNums[iH]; lastHr = iH; }
      popIn(okSub, t, s(7) + 3.2, 0.25); popIn(okHr, t, s(7) + 4.4, 0.25); popIn(lMonths, t, s(7) + 5.7, 0.35);
      // I
      const kv = ss(s(8) + 1.4, s(8) + 3.0, t), kc = ss(s(8) + 5.2, s(8) + 6.2, t);
      for (let i = 0; i < 1000; i++) { const p = vPos[i]; const ki = ss(i / 1000 * 0.8, i / 1000 * 0.8 + 0.2, kv); const sc = ki * (1 - kc); const tx = lerp(p.x, I + 0.85, kc), ty = lerp(p.y, 2.1, kc), tz = lerp(p.z, 0.3, kc);
        M4.compose(new THREE.Vector3(tx, ty + (1 - ki) * 0.5, tz), Q0, new THREE.Vector3(sc, sc, sc)); views.setMatrixAt(i, M4); } views.instanceMatrix.needsUpdate = true;
      popIn(lViews, t, s(8) + 2.2, 0.3); lViews.visible = lViews.visible && kc < 0.5; arrow.visible = t > s(8) + 5.0 && kc < 0.9; popIn(five, t, s(8) + 5.6, 0.35); popIn(rpmL, t, s(8) + 3.6, 0.3);
      // J
      const kvw = ss(s(9) + 0.3, s(9) + 2.6, t); const vi = Math.round(kvw * 6); if (vi !== lastVs) { jScr.userData.scr.material.map = vSteps[vi]; lastVs = vi; }
      const kst = ss(s(9) + 4.3, e(9), t); for (let i = 0; i < 100; i++) { const ki = ss(i / 100 * 0.85, i / 100 * 0.85 + 0.15, kst); M4.compose(new THREE.Vector3(jBase.x + ((i * 37) % 3 - 1) * 0.36, ki > 0 ? jBase.y + 0.006 + Math.floor(i / 3) * 0.013 + (1 - ki) * 1.2 : -5, jBase.z + ((i * 11) % 2) * 0.17 - 0.08), Q0, V1); jStack.setMatrixAt(i, M4); }
      jStack.instanceMatrix.needsUpdate = true; popIn(jSum, t, s(9) + 2.6, 0.35);
      // K
      drops.forEach(c => { const k = ((t * 0.7 + c.userData.ph) % 1); c.position.set(Kx + Math.sin(c.userData.ph * 20) * 0.15, lerp(1.65, 0.45, k), 0.2); c.rotation.z = t * 3 + c.userData.ph * 9; c.visible = t > s(10) + 1.2; });
      const fillH = 0.05 + 0.5 * ss(s(10) + 1.2, e(10) + 1, t); jarFill.scale.y = fillH; jarFill.position.y = fillH / 2 + 0.01; ago.visible = false;
      // L
      rowV.forEach((m, i) => { const t0 = i < 10 ? s(11) + 0.3 + i * 0.22 : s(11) + 8.0 + (i - 10) * 0.12; popIn(m, t, t0, 0.2); });
      qLine.visible = t > s(11) + 3.4; popIn(qL, t, s(11) + 3.4, 0.3); if (t > s(11) + 7.8) qL.visible = false; popIn(winL, t, s(11) + 8.0, 0.35);
      const qw = ss(s(11) + 4.0, s(11) + 8.0, t); quitter.visible = t > s(11) + 1.0 && t < s(11) + 8.6; quitter.position.set(L + 0.9 + qw * 0.6, 0, 0.8 + qw * 1.4); quitter.rotation.y = t > s(11) + 4.0 ? 0.5 : 0; walkPose(quitter, t * 5, qw > 0 && qw < 1 ? 1 : 0);
      // M
      cmts.forEach((m, i) => { popIn(m, t, s(12) + 0.3 + i * 0.5, 0.35); m.scale.setScalar(0.7 + 0.3 * ss(s(12) + 0.3 + i * 0.5, s(12) + 0.7 + i * 0.5, t)); });

      // HUD
      const vNow = Math.round(lerp(0, 2000000, kvw) / 10000) * 10000;
      const Hd = [['THIS IS HOW', t < s(0) + 5.1 ? 'EVERYONE CAN START' : 'NO FACE NEEDED', 'green'],
        ['ALL YOU NEED', t < s(1) + 2.8 ? 'NO CAMERA' : t < s(1) + 3.7 ? 'A PC' : t < s(1) + 5.2 ? 'A MICROPHONE' : 'AN IDEA', t < s(1) + 2.8 ? 'red' : 'green'],
        ['FACELESS CHANNEL', 'NEVER ON SCREEN'], ['STEP 1', 'PICK A NICHE', 'green'], ['STEP 2', 'THE SCRIPT'], ['STEP 3', t < s(5) + 2.0 ? 'YOUR VOICE' : 'EDIT IT', 'green'], ['STEP 4', t < s(6) + 1.0 ? 'UPLOAD' : '2–3 PER WEEK', 'green'],
        ['GET PAID AFTER', t < s(7) + 2.0 ? '1,000 SUBS' : '4,000 HOURS'], ['RPM', '$5 / 1,000 VIEWS', 'green'], ['VIEWS / MONTH', t < s(9) + 4.3 ? vNow.toLocaleString('en-US') : '$10,000', 'green'],
        ['OLD VIDEOS', 'STILL PAY YOU', 'green'], t < s(11) + 7.8 ? ['MOST CHANNELS QUIT', 'AFTER 10 VIDEOS', 'red'] : ['THE ONES WHO WIN', 'KEEP GOING', 'green'], ['YOUR TURN', 'WHICH NICHE?', 'green']];
      let li = 0; for (let i = 0; i < Hd.length; i++) if (t >= s(i) - 0.05) li = i; ui.label(Hd[li][0]); ui.counter(Hd[li][1], Hd[li][2] || '');
      ui.pop(1 + 0.25 * [s(1), s(1) + 2.9, s(1) + 3.7, s(1) + 5.2, s(2), s(3), s(4), s(5), s(5) + 2.0, s(6), s(6) + 1.0, s(7), s(8), s(9) + 4.3, s(10), s(11), s(11) + 7.8, s(12)].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(...[s(11) + 3.4].map(c => t >= c ? 0.16 * Math.exp(-(t - c) * 3.5) : 0)));
      ui.set('flash', Math.max(...[s(1), s(2), s(3), s(4), s(5), s(6), s(7), s(8), s(9), s(10), s(11), s(12)].map(c => t >= c && t < c + 0.18 ? 0.22 * (1 - (t - c) / 0.18) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    const ch = [[110, 138.6, 164.8], [98, 123.5, 146.8], [87.3, 110, 130.8], [98, 123.5, 146.8]];
    for (let t = 0, i = 0; t < END; t += 4, i++) S.pad(ch[i % 4], t, Math.min(t + 4.2, END), 0.022, { type: 'triangle', lp: 900 });
    for (let t = 0.2; t < END - 0.5; t += 0.6) { S.tone(t, 0.14, 95, 45, { type: 'sine', gain: 0.07 }); S.noise(t + 0.3, t + 0.34, { type: 'highpass', freq: 7000, gain: 0.02 }); }
    const ding = t => { S.tone(t, 0.12, 1320, 1320, { type: 'sine', gain: 0.035 }); S.tone(t + 0.09, 0.25, 1760, 1760, { type: 'sine', gain: 0.03 }); };
    const pop = t => S.tone(t, 0.08, 700, 1100, { type: 'triangle', gain: 0.03 });
    const cash = t => { S.noise(t, t + 0.06, { type: 'highpass', freq: 3000, gain: 0.06 }); S.tone(t + 0.05, 0.4, 2093, 2093, { type: 'sine', gain: 0.03 }); };
    const buzz = t => S.tone(t, 0.18, 180, 120, { type: 'square', gain: 0.025 });
    cash(s(0) + 1.2); buzz(s(0) + 5.1); buzz(s(1) + 0.6); buzz(s(1) + 1.9); [2.9, 3.7, 5.2].forEach(d => ding(s(1) + d));
    [0, 1, 2].forEach(i => pop(s(2) + 2.4 + i * 0.5)); for (let i = 0; i < 6; i++) pop(s(3) + 1.2 + i * 0.3);
    for (let i = 0; i < 10; i++) S.tone(s(4) + 3.9 + i * 0.23, 0.03, 2400, 2400, { type: 'square', gain: 0.012 }); ding(s(4) + 6.2);
    for (let i = 0; i < 5; i++) pop(s(5) + 2.0 + i * 0.35); for (let i = 0; i < 12; i++) pop(s(6) + 1.0 + i * 0.22);
    ding(s(7) + 3.2); ding(s(7) + 4.4); cash(s(8) + 5.6); cash(s(9) + 4.3); for (let i = 0; i < 6; i++) S.tone(s(10) + 1.4 + i * 0.7, 0.06, 2600, 2600, { type: 'sine', gain: 0.015 });
    S.hit(s(11) + 3.4, 0.3);
    [s(1), s(2), s(3), s(4), s(5), s(6), s(7), s(8), s(9), s(10), s(11), s(12)].forEach(t => S.noise(t - 0.25, t + 0.15, { type: 'bandpass', freq: 900, sweepTo: 2400, q: 0.7, gain: 0.05, attack: 0.15, release: 0.15 }));
  },
});
