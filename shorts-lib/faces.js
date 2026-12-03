// Creepy face textures for the blocky people (canvas-drawn, stylized, no gore).
import { THREE, canvasTex } from './engine.js';

const cache = {};
/** kind: 'normal' | 'smile' (huge frozen grin) | 'slit' (mouth cut ear to ear) | 'mask' (surgical mask) | 'void' (black eyes, no mouth) | 'scared' */
export function faceTex(kind, skin = '#e0bfa0') {
  const key = kind + skin; if (cache[key]) return cache[key];
  return cache[key] = canvasTex(256, 276, (g, W, H) => {
    g.fillStyle = skin; g.fillRect(0, 0, W, H);
    const sh = g.createRadialGradient(128, 130, 60, 128, 140, 190); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = sh; g.fillRect(0, 0, W, H);
    const eye = (x, y, rx, ry, iris = 9, white = '#f4f0ea') => { g.fillStyle = white; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#111'; g.beginPath(); g.arc(x, y, iris, 0, Math.PI * 2); g.fill(); };
    if (kind === 'normal') { eye(88, 120, 16, 9, 6); eye(168, 120, 16, 9, 6); g.fillStyle = '#9a5a4a'; g.fillRect(104, 205, 48, 7); }
    if (kind === 'scared') { eye(88, 116, 19, 14, 6); eye(168, 116, 19, 14, 6); g.fillStyle = '#3a1010'; g.beginPath(); g.ellipse(128, 210, 16, 22, 0, 0, Math.PI * 2); g.fill(); }
    if (kind === 'slit') {
      // narrow, bloodshot, staring eyes
      [[86, 116], [170, 116]].forEach(([x, y]) => { g.fillStyle = 'rgba(30,5,10,.5)'; g.beginPath(); g.ellipse(x, y + 5, 30, 18, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#efe2da'; g.beginPath(); g.ellipse(x, y, 24, 11, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(170,20,20,.7)'; g.lineWidth = 1.5; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x + (k % 2 ? -22 : 22), y - 6 + k * 3); g.lineTo(x + (k % 2 ? -10 : 10), y - 2 + k); g.stroke(); }
        g.fillStyle = '#0a0a0a'; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill(); g.fillStyle = '#000'; g.fillRect(x - 26, y - 14, 52, 6); });
    }
    if (kind === 'smile') {
      // wide, unblinking eyes with tiny pupils and dark rings
      [[86, 112], [170, 112]].forEach(([x, y]) => { g.fillStyle = 'rgba(40,10,20,.45)'; g.beginPath(); g.ellipse(x, y + 4, 30, 24, 0, 0, Math.PI * 2); g.fill(); eye(x, y, 24, 19, 5); });
      [[-1, 86], [1, 170]].forEach(([s, x]) => { g.strokeStyle = 'rgba(30,0,0,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 26, 90); g.lineTo(x + 26, 92 + s * 4); g.stroke(); });
    }
    if (kind === 'smile') {
      // huge frozen grin: dark lips, many teeth
      g.fillStyle = '#2a0808'; g.beginPath(); g.moveTo(34, 178); g.quadraticCurveTo(128, 268, 222, 178); g.quadraticCurveTo(128, 214, 34, 178); g.fill();
      g.save(); g.beginPath(); g.moveTo(40, 181); g.quadraticCurveTo(128, 258, 216, 181); g.quadraticCurveTo(128, 212, 40, 181); g.clip();
      g.fillStyle = '#f2efe4'; g.fillRect(30, 170, 200, 80); g.strokeStyle = '#8a8070'; g.lineWidth = 2;
      for (let x = 44; x < 216; x += 12) { g.beginPath(); g.moveTo(x, 180); g.lineTo(x, 250); g.stroke(); }
      g.beginPath(); g.moveTo(36, 214); g.quadraticCurveTo(128, 232, 220, 214); g.stroke(); g.restore();
      g.strokeStyle = 'rgba(60,20,20,.6)'; g.lineWidth = 3; [[34, 178, 22, 168], [222, 178, 234, 168]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
    }
    if (kind === 'slit') {
      // normal small mouth + dark stitched cuts that run up to the ears
      g.fillStyle = '#3a0a0a'; g.beginPath(); g.moveTo(96, 205); g.quadraticCurveTo(128, 222, 160, 205); g.quadraticCurveTo(128, 212, 96, 205); g.fill();
      g.strokeStyle = '#5a0a0a'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(98, 206); g.quadraticCurveTo(40, 196, 6, 150); g.stroke(); g.beginPath(); g.moveTo(158, 206); g.quadraticCurveTo(216, 196, 250, 150); g.stroke();
      g.strokeStyle = '#2a0505'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { const u = i / 7; [[98 - u * 88, 206 - u * u * 52], [158 + u * 88, 206 - u * u * 52]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 4, y - 7); g.lineTo(x + 4, y + 7); g.stroke(); }); }
    }
    if (kind === 'mask') { eye(88, 108, 15, 8, 6); eye(168, 108, 15, 8, 6); g.fillStyle = '#eef0f0'; g.beginPath(); g.roundRect(20, 140, 216, 110, 30); g.fill();
      g.strokeStyle = '#c8cccc'; g.lineWidth = 3; [175, 200, 225].forEach(y => { g.beginPath(); g.moveTo(30, y); g.lineTo(226, y); g.stroke(); });
      g.strokeStyle = '#e8eaea'; g.lineWidth = 4; g.beginPath(); g.moveTo(20, 160); g.lineTo(0, 150); g.moveTo(236, 160); g.lineTo(256, 150); g.stroke(); }
    if (kind === 'void') { g.fillStyle = '#000'; [[86, 118], [170, 118]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 22, 26, 0, 0, Math.PI * 2); g.fill(); });
      g.fillStyle = 'rgba(0,0,0,.6)'; [[86, 150], [170, 150]].forEach(([x, y]) => g.fillRect(x - 3, y, 6, 40)); g.fillStyle = 'rgba(40,0,0,.5)'; g.fillRect(110, 210, 36, 4); }
  });
}
/** put a face texture on the front of a person() head; returns the plane (swap .material.map to change expression) */
export function addFace(p, kind, skin) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.29), new THREE.MeshStandardMaterial({ map: faceTex(kind, skin), roughness: 0.8 }));
  m.position.set(0, 0.15, 0.137); p.userData.head.add(m); p.userData.face = m; return m;
}
export function setFace(p, kind, skin) { p.userData.face.material.map = faceTex(kind, skin); }
