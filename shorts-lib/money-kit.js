// Shared look + helpers for the "money path" explainer shorts (dark navy studio, green grid floor).
import { THREE, canvasTex, glow, std, box as _box, ss } from './engine.js';

export const G = '#6dff9e';

export function moneyKit(ctx, { seedFloorX = 400 } = {}) {
  const { scene, camera } = ctx;
  const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
  const BG = new THREE.Color('#0a0f1c'); scene.background = BG.clone(); scene.fog = new THREE.Fog(BG.clone(), 18, 70);
  scene.add(new THREE.HemisphereLight('#dfe8ff', '#1a2030', 0.85));
  const key = new THREE.DirectionalLight('#ffffff', 1.3); key.position.set(8, 14, 10); scene.add(key);
  const rim = new THREE.DirectionalLight(G, 0.5); rim.position.set(-10, 6, -12); scene.add(rim);
  const fill = new THREE.PointLight('#ffffff', 0.5, 5, 1.5); camera.add(fill); scene.add(camera);
  const floorT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#0e1424'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(109,255,158,.10)'; g.lineWidth = 2;
    for (let i = 0; i <= w; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, [220, 20]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1000, 90), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.35, metalness: 0.4 }));
  floor.rotation.x = -Math.PI / 2; floor.position.x = seedFloorX; scene.add(floor);

  const cardT = (w, h, draw) => canvasTex(w, h, (g, W, H) => { g.clearRect(0, 0, W, H); draw(g, W, H); });
  const rrect = (g, x, y, w, h, rad, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, rad); g.fill(); };
  const plane = (w, h, tex, parent) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); (parent ?? scene).add(m); return m; };
  // outlined text that floats in the scene; w = plane width (height = w/4)
  const label = (txt, color = '#ffffff', w = 2.4, size = 64, parent) => plane(w, w / 4, cardT(512, 128, (g, W, H) => { g.font = `bold ${size}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = '#000'; g.strokeText(txt, W / 2, H / 2); g.fillStyle = color; g.fillText(txt, W / 2, H / 2); }), parent);
  // coloured price/info tag
  const tag = (big, small, col, w = 1.0) => plane(w, w * 0.62, cardT(320, 200, (g, W, H) => { rrect(g, 6, 6, W - 12, H - 12, 26, col); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 84px Arial'; g.fillText(big, W / 2, small ? 82 : H / 2); if (small) { g.font = 'bold 28px Arial'; g.fillText(small, W / 2, 158); } }));
  function phone(sc, tex) { const g = new THREE.Group(); box(0.8, 1.62, 0.09, std('#14161c', { metalness: 0.6, roughness: 0.3 }), 0, 0, 0, g);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.52), new THREE.MeshBasicMaterial({ map: tex })); scr.position.z = 0.047; g.add(scr);
    box(0.16, 0.035, 0.01, '#000', 0, 0.72, 0.05, g); g.scale.setScalar(sc); scene.add(g); g.userData.scr = scr; return g; }
  const billT = canvasTex(256, 120, (g, w, h) => { g.fillStyle = '#9fd8a8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2f6b3d'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#2f6b3d'; g.beginPath(); g.ellipse(w / 2, h / 2, 34, 40, 0, 0, 7); g.fill(); g.fillStyle = '#9fd8a8'; g.font = 'bold 46px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', w / 2, h / 2 + 2);
    g.fillStyle = '#2f6b3d'; g.font = 'bold 30px Arial'; g.fillText('100', 40, 30); g.fillText('100', w - 40, h - 26); });
  const billM = new THREE.MeshStandardMaterial({ map: billT, roughness: 0.7 });
  const billGeo = new THREE.BoxGeometry(0.32, 0.012, 0.15);
  const coinM = new THREE.MeshStandardMaterial({ color: '#ffc840', metalness: 0.85, roughness: 0.3 });
  const coin = (rad = 0.18) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, rad * 0.25, 28), coinM); c.rotation.x = Math.PI / 2; scene.add(c); return c; };
  const spot = (x, y, z, tx, ty, tz, I = 30, dist = 14, ang = 0.6) => { const s = new THREE.SpotLight('#ffffff', I, dist, ang, 0.5, 1.2); s.position.set(x, y, z); s.target.position.set(tx, ty, tz); scene.add(s, s.target); return s; };
  // pop-in helper: visible from t0, scales 0.6 -> 1 and fades in
  const popIn = (m, t, t0, d = 0.35, base = 1) => { const k = ss(t0, t0 + d, t); m.visible = k > 0.001; m.scale.setScalar(base * (0.6 + 0.4 * k)); if (m.material) m.material.opacity = k; return k; };
  // comment bubbles for the CTA
  const bubbles = (texts, x, y0, z = 0.12) => texts.map((t, i) => { const tx = cardT(600, 110, (g, W, H) => { rrect(g, 4, 4, W - 8, H - 8, 40, 'rgba(255,255,255,.96)');
      g.fillStyle = ['#ff7a5a', '#5ac8ff', '#c080ff', '#2fd66a', '#ffc840'][i % 5]; g.beginPath(); g.arc(56, H / 2, 32, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = 'bold 34px Arial'; g.textBaseline = 'middle'; g.fillText(t, 104, H / 2 + 2); });
    const m = plane(2.0, 0.36, tx); m.position.set(x + (i % 2 ? 0.15 : -0.15), y0 - i * 0.42, z + i * 0.01); return m; });
  const desk = (x, z, w = 2.2) => { box(w, 0.08, 1.0, '#c8a878', x, 0.78, z); [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]].forEach(([a, b]) => box(0.06, 0.76, 0.06, '#3a3030', x + a * (w / 2 - 0.1), 0.38, z + b)); };
  return { box, cardT, rrect, plane, label, tag, phone, billM, billGeo, coin, coinM, spot, popIn, bubbles, desk, G };
}
