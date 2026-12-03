// "POV: You're homeless" — 9:16 first-person Three.js short.
// Everything is a pure function of time t (seconds): plays live, or renders frame by frame (?render=1, render.mjs).
import * as THREE from 'three';
import { buildAudio, DUR, SLOW } from './audio.js';

const W = 1080, H = 1920;
const RENDER_MODE = new URLSearchParams(location.search).has('render');
if (RENDER_MODE) document.body.classList.add('render');

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const sss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const kick = (t, t0, amp, len = 0.35) => (t < t0 || t > t0 + len) ? 0 : amp * Math.exp(-(t - t0) * 9) * (Math.floor((t - t0) * 30) % 2 ? -1 : 1);
function track(keys, t) { // [[time, ...values]] eased between keys
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i], k = sss(a[0], b[0], t); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); }
  return keys[keys.length - 1].slice(1);
}

// ---------- timeline (matched to audio/lines.json) ----------
const T = { timeLo: 7.5, timeHi: 9.7, woman: 9.9, womanStop: 10.7, womanGo: 13.9, coinKick: 16.1, coinGone: 18.9,
  eyesShut: 19.75, eyesOpen: 21.0, manIn: 20.2, manStop: 21.7, tiltUp: 22.5, name: 24.34, crouch: 26.9, open: 27.55, key: 28.9,
  offer: 33.9, midnight: 40.8, reach: 42.3, freeze: 43.55, end: 43.6 };
const SUBS = [
  [0.15, 2.6, 'What would you say if a stranger offered you *everything*?'],
  [2.77, 4.3, 'Day *forty-three* on the street.'],
  [4.38, 7.3, "Minus four degrees. You can't feel your *fingers* anymore."],
  [7.39, 9.9, 'Hundreds of people walk past. *Nobody* looks.'],
  [10.0, 11.8, 'Then a woman *stops* right in front of you.'],
  [11.89, 12.7, 'You look *up*...'],
  [12.76, 14.2, "She's just checking her *phone*."],
  [14.32, 15.9, "You haven't eaten in *three days*."],
  [15.98, 17.1, 'Someone *kicks* your cup.'],
  [17.18, 19.2, 'Your *last coin* rolls into the drain.'],
  [19.3, 20.7, 'You close your *eyes*.'],
  [20.82, 22.4, 'Footsteps. Someone *stops*.'],
  [22.47, 24.2, '*Black shoes.* Expensive coat.'],
  [24.34, 25.5, 'Then he says *your name*.'],
  [25.56, 27.4, '*Nobody* out here knows your name.'],
  [27.5, 28.8, 'He opens his *wallet*.'],
  [28.88, 30.8, 'No money. Just a *golden key*.'],
  [30.88, 33.75, '"One night. One job. *No questions.*"', true],
  [33.83, 36.65, '"Do it, and you will *never* sleep out here again."', true],
  [36.75, 38.4, 'You ask him what *the job* is.'],
  [38.47, 40.7, '"You\'ll find out at *midnight*."', true],
  [40.8, 42.4, "It's *eleven fifty-nine*."],
  [42.51, 43.6, 'Would you *take it*?'],
];

// ---------- renderer / scene ----------
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: RENDER_MODE });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
stage.prepend(renderer.domElement);
function fit() { const s = RENDER_MODE ? 1 : Math.min(innerWidth / W, innerHeight / H); stage.style.transform = `translate(-50%, -50%) scale(${s})`; }
addEventListener('resize', fit); fit();

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0b1020');
scene.fog = new THREE.Fog('#141a2c', 8, 45);
const camera = new THREE.PerspectiveCamera(70, W / H, 0.02, 200); camera.rotation.order = 'YXZ'; scene.add(camera);
scene.add(new THREE.HemisphereLight('#4a5a8a', '#1a1a22', 0.9));
const fill = new THREE.PointLight('#8fa3d6', 1.3, 5, 1.2); fill.position.set(0.3, 1.1, 0.25); scene.add(fill);
const moon = new THREE.DirectionalLight('#8fa6ff', 0.5); moon.position.set(-5, 10, 6); scene.add(moon);

function canvasTex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.repeat.set(rep[0], rep[1]); tx.anisotropy = 8; return tx;
}
const softTex = canvasTex(64, 64, (g, s) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
function glow(color, sx, sy, op = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color, transparent: true,
  opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.set(sx, sy, 1); return s; }

// ---------- street ----------
const r0 = rng(3);
const paveTex = canvasTex(512, 512, (g, s) => {
  g.fillStyle = '#44474f'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r0() < .5 ? 255 : 0},${r0() < .5 ? 255 : 0},255,${r0() * 0.05})`; g.fillRect(r0() * s, r0() * s, 3, 3); }
  g.strokeStyle = 'rgba(20,20,28,.7)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * s / 4); g.lineTo(s, i * s / 4); g.stroke();
    g.beginPath(); g.moveTo(i * s / 4, 0); g.lineTo(i * s / 4, s); g.stroke(); }
  for (let i = 0; i < 40; i++) { const x = r0() * s, y = r0() * s, rad = 20 + r0() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(235,240,250,.25)'); gr.addColorStop(1, 'rgba(235,240,250,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
}, [8, 8]);
const pave = new THREE.Mesh(new THREE.PlaneGeometry(60, 8), new THREE.MeshStandardMaterial({ map: paveTex, roughness: 0.6 }));
pave.material.map.repeat.set(30, 4); pave.rotation.x = -Math.PI / 2; pave.position.set(0, 0, 0.5); scene.add(pave);
const curb = new THREE.Mesh(new THREE.BoxGeometry(60, 0.16, 0.25), new THREE.MeshStandardMaterial({ color: '#8a8d95', roughness: 0.8 }));
curb.position.set(0, 0.0, -3.5); scene.add(curb);
const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 10), new THREE.MeshStandardMaterial({ color: '#1b1d24', roughness: 0.25, metalness: 0.2 }));
road.rotation.x = -Math.PI / 2; road.position.set(0, -0.15, -8.6); scene.add(road);
for (let x = -30; x < 30; x += 4) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.15), new THREE.MeshBasicMaterial({ color: '#c9c3a0' }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, -0.14, -8.6); scene.add(m); }
const farWalk = new THREE.Mesh(new THREE.BoxGeometry(60, 0.3, 4), new THREE.MeshStandardMaterial({ map: paveTex, roughness: 0.7 }));
farWalk.position.set(0, -0.1, -15.6); scene.add(farWalk);
// drain grate at the curb
const DRAIN = new THREE.Vector3(1.05, 0.005, -3.2);
{ const g = new THREE.Group(); const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.01, 0.4), new THREE.MeshBasicMaterial({ color: '#050506' })); g.add(base);
  const bar = new THREE.MeshStandardMaterial({ color: '#3a3c42', metalness: 0.7, roughness: 0.4 });
  for (let i = -3; i <= 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.02, 0.4), bar); b.position.x = i * 0.1; g.add(b); }
  g.position.copy(DRAIN); scene.add(g); }

// buildings across the street with lit windows and signs
{
  const r = rng(8);
  const winTex = (lit) => canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#16161e'; g.fillRect(0, 0, w, h);
    for (let y = 20; y < h - 20; y += 48) for (let x = 16; x < w - 16; x += 40) { const on = r() < lit;
      g.fillStyle = on ? ['#ffcf7a', '#ffe2a8', '#9fc7ff'][Math.floor(r() * 3)] : '#22232c'; g.fillRect(x, y, 24, 30); } });
  let x = -30;
  while (x < 30) { const w = 5 + r() * 6, h = 8 + r() * 16;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), new THREE.MeshBasicMaterial({ map: winTex(0.35 + r() * 0.3), color: '#9a9aa8' }));
    b.material.map.repeat.set(w / 6, h / 12); b.position.set(x + w / 2, h / 2 - 0.1, -20.6); scene.add(b); x += w + 0.4; }
  const signs = [['#ff3d6e', -6, 3.2, 3.2], ['#3df2ff', 4, 4.2, 2.6], ['#ffb43d', 11, 2.8, 3.6]];
  signs.forEach(([c, sx, sy, sw]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.6, 0.1), new THREE.MeshBasicMaterial({ color: c }));
    m.position.set(sx, sy, -17.5); scene.add(m); const gl = glow(c, sw * 2.2, 2.4, 0.55); gl.position.set(sx, sy, -17.3); scene.add(gl); });
}
// street lamp behind the stranger (backlight)
const lampPos = new THREE.Vector3(1.4, 4.3, -3.7);
{ const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.4, 8), new THREE.MeshStandardMaterial({ color: '#2b2d33' }));
  pole.position.set(lampPos.x, 2.2, lampPos.z - 0.05); scene.add(pole);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.3), new THREE.MeshBasicMaterial({ color: '#ffe0a0' })); head.position.copy(lampPos); scene.add(head);
  const g = glow('#ffcf80', 4.5, 4.5, 0.8); g.position.copy(lampPos); scene.add(g);
  const pl = new THREE.PointLight('#ffc070', 22, 14, 1.4); pl.position.copy(lampPos).add(new THREE.Vector3(0, -0.3, 0)); scene.add(pl);
  const pl2 = new THREE.PointLight('#5f79c8', 6, 12, 1.5); pl2.position.set(-3, 2.5, -1); scene.add(pl2);
}

// cardboard, sign, cup
const cardboardMat = new THREE.MeshStandardMaterial({ color: '#8b6a42', roughness: 1 });
const board = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 1.2), cardboardMat); board.position.set(0, 0.01, -0.15); scene.add(board);
const signTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#a07c4e'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1208';
  g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.fillText('ANYTHING', w / 2, 105); g.fillText('HELPS', w / 2, 185);
  g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); });
const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshStandardMaterial({ map: signTex, roughness: 1 }));
sign.rotation.x = -1.15; sign.position.set(-0.32, 0.12, -0.62); scene.add(sign);
const cup = new THREE.Group();
{ const body = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.11, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#e8e1d2', side: THREE.DoubleSide, roughness: 0.9 }));
  body.position.y = 0.055; cup.add(body);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0485, 0.044, 0.035, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#7a2b1e', side: THREE.DoubleSide }));
  band.position.y = 0.05; cup.add(band);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), new THREE.MeshStandardMaterial({ color: '#3a3326' })); bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.004; cup.add(bottom); }
cup.position.set(0.14, 0.02, -0.62); scene.add(cup);
const goldMat = new THREE.MeshStandardMaterial({ color: '#d9a640', metalness: 0.9, roughness: 0.3, emissive: '#3a2200' });
const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.004, 20), goldMat); scene.add(coin);

// ---------- blocky people ----------
function person({ shirt = '#445', pants = '#223', skin = '#d9a787', hair = '#2a1d12', h = 1.0, coat = false, hat = false, scarf = null }) {
  const g = new THREE.Group(); const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 });
  const legL = new THREE.Group(), legR = new THREE.Group();
  [legL, legR].forEach((leg, i) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.85, 0.17), M(pants)); l.position.y = -0.425; leg.add(l);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.28), new THREE.MeshStandardMaterial({ color: coat ? '#050505' : '#1c1c1c', roughness: coat ? 0.15 : 0.8, metalness: coat ? 0.3 : 0 }));
    shoe.position.set(0, -0.86, 0.05); leg.add(shoe); leg.position.set(i ? 0.1 : -0.1, 0.9, 0); g.add(leg); });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.26), M(shirt)); torso.position.y = 1.21; g.add(torso);
  if (coat) { const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.3), M(shirt)); skirt.position.y = 0.66; g.add(skirt); }
  const armL = new THREE.Group(), armR = new THREE.Group();
  [armL, armR].forEach((arm, i) => { const a = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.6, 0.15), M(shirt)); a.position.y = -0.3; arm.add(a);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.12), M(coat ? '#111' : skin)); hand.position.y = -0.64; arm.add(hand);
    arm.position.set(i ? 0.31 : -0.31, 1.5, 0); g.add(arm); });
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.29, 0.27), M(skin)); head.position.y = 1.68; g.add(head);
  const hairM = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.09, 0.29), M(hair)); hairM.position.y = 1.83; g.add(hairM);
  if (scarf) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.3), M(scarf)); s.position.y = 1.53; g.add(s); }
  if (hat) { const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.02, 24), M('#0b0b0d')); brim.position.y = 1.85; g.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.17, 24), M('#0b0b0d')); crown.position.y = 1.94; g.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.162, 0.035, 24), M('#5a1010')); band.position.y = 1.88; g.add(band); }
  g.scale.setScalar(h); g.userData = { legL, legR, armL, armR, head, torso };
  return g;
}
function walkPose(p, phase, amt = 1) {
  const s = Math.sin(phase) * 0.55 * amt; const u = p.userData;
  u.legL.rotation.x = s; u.legR.rotation.x = -s; u.armL.rotation.x = -s * 0.8; u.armR.rotation.x = s * 0.8;
}
// crowd that walks past without looking
const SHIRTS = ['#3b4a6b', '#6b2f2f', '#2f5b4a', '#5a5a5a', '#7a6a4a', '#262a33', '#4a2f5b', '#8a4a2a', '#1f3a5f', '#555060'];
const crowd = [];
{ const r = rng(12);
  for (let i = 0; i < 22; i++) {
    const p = person({ shirt: SHIRTS[i % SHIRTS.length], pants: ['#20232b', '#2c2c3c', '#3a3328', '#151515'][i % 4], skin: ['#e0b394', '#c48a62', '#8a5a3c', '#f0c8a8'][Math.floor(r() * 4)],
      hair: ['#1a120c', '#3b2a1a', '#6a4a2a', '#0c0c0c', '#b0a080'][Math.floor(r() * 5)], h: 0.95 + r() * 0.12 });
    const dir = r() < 0.5 ? 1 : -1;
    p.userData.walk = { dir, z: -1.55 - r() * 1.7, speed: 1.1 + r() * 0.6, x0: (r() - 0.5) * 24, ph: r() * 6 };
    p.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(p); crowd.push(p);
  }
}
// the passer-by who knocks the cup over
const kicker = person({ shirt: '#2b3d5c', pants: '#1a1a22', skin: '#e0b394', hair: '#2a1a10', h: 1.03 });
kicker.rotation.y = Math.PI / 2; scene.add(kicker);
// the woman who stops (and only checks her phone)
const woman = person({ shirt: '#7a2234', pants: '#1b1b24', skin: '#f0c8a8', hair: '#4a2a14', h: 0.98, scarf: '#d9c9a0' });
{ const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.38, 0.1), new THREE.MeshStandardMaterial({ color: '#4a2a14' })); hairBack.position.set(0, 1.62, -0.13); woman.add(hairBack); }
const phone = new THREE.Group();
{ const b = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.01), new THREE.MeshStandardMaterial({ color: '#111' })); phone.add(b);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.135), new THREE.MeshBasicMaterial({ color: '#bfe0ff' })); scr.position.z = 0.006; phone.add(scr);
  const pg = glow('#9fd0ff', 0.25, 0.25, 0.25); pg.position.z = 0.05; phone.add(pg); }
scene.add(woman, phone);
const phoneLight = new THREE.PointLight('#9fd0ff', 1.6, 1.2, 1.5); scene.add(phoneLight);
// the stranger
const man = person({ shirt: '#20222b', pants: '#0d0d10', skin: '#6e5446', hair: '#0a0a0a', h: 1.08, coat: true, hat: true, scarf: '#5a0d0d' });
scene.add(man);
{ // eyes, a thin smile, a gold ring
  const eyeM = new THREE.MeshBasicMaterial({ color: '#0a0a0a' });
  [-0.06, 0.06].forEach(x => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.025, 0.01), eyeM); e.position.set(x, 1.7, 0.137); man.add(e); });
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.012, 0.01), new THREE.MeshBasicMaterial({ color: '#2a1612' })); mouth.position.set(0.01, 1.61, 0.137); mouth.rotation.z = 0.12; man.add(mouth);
}
const wallet = new THREE.Group();
const leatherM = new THREE.MeshStandardMaterial({ color: '#16100c', roughness: 0.5 });
const leafL = new THREE.Group(), leafR = new THREE.Group();
{ const a = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.012), leatherM); a.position.x = -0.055; leafL.add(a);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.012), leatherM); b.position.x = 0.055; leafR.add(b);
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.08), new THREE.MeshStandardMaterial({ color: '#5a1a12', roughness: 0.7 })); inner.position.set(0.055, 0, 0.007); leafR.add(inner);
  wallet.add(leafL, leafR); }
scene.add(wallet);
const key = new THREE.Group();
{ const keyM = new THREE.MeshStandardMaterial({ color: '#ffc845', metalness: 1, roughness: 0.22, emissive: '#8a5a00', emissiveIntensity: 0.9 });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.005, 10, 24), keyM); bow.position.x = -0.03; key.add(bow);
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.006, 0.006), keyM); shaft.position.x = 0.015; key.add(shaft);
  [0.03, 0.04].forEach((x, i) => { const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.014 - i * 0.004, 0.006), keyM); tooth.position.set(x, -0.008, 0); key.add(tooth); });
  const kg = glow('#ffc040', 0.22, 0.22, 0.9); key.add(kg); key.userData.glow = kg; }
scene.add(key);
const keyLight = new THREE.PointLight('#ffb030', 0, 2.5, 1.6); scene.add(keyLight);

// ---------- first-person hands (camera space) ----------
const hands = new THREE.Group(); camera.add(hands);
const gloveM = new THREE.MeshStandardMaterial({ color: '#3d3a35', roughness: 1 }), fingerM = new THREE.MeshStandardMaterial({ color: '#c99a7c', roughness: 0.9 }),
  sleeveM = new THREE.MeshStandardMaterial({ color: '#4a4f3a', roughness: 1 });
function makeHand(side) {
  const g = new THREE.Group();
  const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.4), sleeveM); sleeve.position.z = 0.2; g.add(sleeve);
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.09), gloveM); palm.position.z = -0.03; g.add(palm);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.017, 0.017, 0.045), fingerM); f.position.set(-0.032 + i * 0.021, 0, -0.095); g.add(f); }
  const th = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.04), fingerM); th.position.set(side * -0.05, 0.005, -0.04); th.rotation.y = side * 0.6; g.add(th);
  hands.add(g); return g;
}
const handL = makeHand(-1), handR = makeHand(1);

// snow + breath
const SNOW_N = 1400, snowBase = new Float32Array(SNOW_N * 4); { const r = rng(17); for (let i = 0; i < SNOW_N * 4; i++) snowBase[i] = r(); }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SNOW_N * 3), 3));
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ map: softTex, size: 0.045, transparent: true, depthWrite: false, color: '#ffffff' }));
snow.frustumCulled = false; scene.add(snow);
const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, transparent: true, opacity: 0, depthWrite: false, fog: false })); camera.add(puff);
const BREATHS = [0.6, 2.9, 4.6, 6.4, 9.0, 14.4, 17.3, 22.6, 26.0, 31.0, 37.0, 41.0];

// ---------- camera ----------
// [time, yaw, pitch, fov]
const CAM = [[0, 0.18, -0.08, 72], [2.6, 0.05, -0.15, 70], [3.1, 0.02, -0.62, 68], [4.5, 0.0, -0.66, 64], [7.1, 0.0, -0.6, 62],
  [7.6, -0.08, 0.14, 74], [9.7, 0.12, 0.1, 74], [10.4, 0.0, -0.05, 66], [11.7, 0.0, 0.02, 64], [12.6, 0.0, 0.62, 58], [13.9, 0.0, 0.6, 56],
  [14.6, -0.1, -0.5, 64], [15.9, 0.15, -0.45, 64], [16.3, 0.22, -0.46, 64], [17.4, -0.15, -0.38, 62], [18.9, -0.3, -0.3, 56],
  [19.8, -0.15, -0.4, 60], [21.1, 0.0, -0.62, 66], [22.5, 0.0, -0.62, 64], [24.2, 0.0, 0.62, 56], [24.6, 0.0, 0.62, 46], [26.8, 0.0, 0.6, 44],
  [27.5, 0.0, 0.05, 60], [28.85, 0.0, 0.02, 52], [29.3, 0.0, 0.04, 40], [30.7, 0.0, 0.06, 40], [31.2, 0.0, 0.26, 50], [33.7, 0.0, 0.25, 44],
  [34.6, 0.0, -0.04, 52], [36.6, 0.0, -0.06, 52], [37.3, 0.0, 0.26, 50], [38.4, 0.0, 0.27, 44], [40.6, 0.0, 0.28, 34], [41.2, 0.0, 0.0, 50],
  [42.3, 0.0, -0.12, 48], [43.55, 0.0, -0.13, 42]];

// ---------- overlays ----------
const $ = id => document.getElementById(id);
const subEl = $('sub'), moneyEl = $('money'), tempEl = $('temp');
const fmt = s => s.replace(/\*(.+?)\*/g, '<span class="red">$1</span>');
let lastSub = null, lastMoney = null, lastClock = null; const clockEl = $('clock');

// ---------- frame ----------
const M4 = new THREE.Matrix4(), V = new THREE.Vector3();
export function renderAt(tReal) {
  const tIn = tReal / SLOW; // everything below is timed at the original pace and played SLOW times slower
  const t = clamp(tIn, 0, T.freeze);   // scene freezes on the last frame behind the end card
  const tt = clamp(tIn, 0, DUR);

  // camera
  let [yaw, pitch, fov] = track(CAM, t);
  const cold = ss(4.4, 5.0, t) * (1 - ss(T.key, T.key + 1.2, t) * 0.6);
  const roll = 0.012 * cold * Math.sin(t * 47) + 0.006 * Math.sin(t * 0.9) + kick(t, T.coinGone, 0.02) + kick(t, T.key, 0.012);
  pitch += 0.008 * cold * Math.sin(t * 61) + 0.006 * Math.sin(t * 1.3) + kick(t, T.manStop, 0.01);
  camera.position.set(0.02 * Math.sin(t * 0.7), 0.86 + 0.008 * Math.sin(t * 1.9), lerp(0, -0.12, ss(T.key - 0.3, T.key + 0.4, t)) + lerp(0, -0.1, ss(T.reach, T.freeze, t)));
  camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();

  // crowd (time-lapse while "hundreds of people walk past")
  const ct = t + 2 * clamp(t - T.timeLo, 0, T.timeHi - T.timeLo); // 3x speed while 'hundreds walk past'
  const thin = ss(T.eyesShut, T.eyesOpen, t); // the street is empty when you open your eyes
  crowd.forEach((p, i) => { const w = p.userData.walk;
    let x = w.x0 + w.dir * w.speed * ct; x = ((x + 14) % 28 + 28) % 28 - 14;
    p.visible = thin < 0.5; p.position.set(x, 0, w.z); walkPose(p, ct * w.speed * 5 + w.ph); });
  { const k = t - (T.coinKick - 2.05); kicker.visible = k > 0 && k < 3; kicker.position.set(-2.2 + 1.5 * k, 0, -0.78); walkPose(kicker, k * 7.5); }

  // the woman: walks in, stops in front of you, looks at her phone, walks on
  { const inK = clamp((t - T.woman) / (T.womanStop - T.woman)), outK = clamp((t - T.womanGo) / 2);
    woman.visible = t > T.woman - 0.1 && t < T.womanGo + 2.2;
    woman.position.set(lerp(-2.6, 0.05, 1 - Math.pow(1 - inK, 2)) + outK * 3.2, 0, -1.35);
    woman.rotation.y = t < T.womanStop - 0.15 ? Math.PI / 2 : lerp(Math.PI / 2, 0, ss(T.womanStop - 0.15, T.womanStop + 0.3, t)) * (1 - 0) + (t > T.womanGo - 0.2 ? ss(T.womanGo - 0.2, T.womanGo + 0.2, t) * Math.PI / 2 : 0);
    walkPose(woman, (t - T.woman) * 7, t < T.womanStop ? 1 - ss(T.womanStop - 0.2, T.womanStop, t) : ss(T.womanGo, T.womanGo + 0.2, t));
    const u = woman.userData; const look = ss(T.womanStop, T.womanStop + 0.5, t) * (1 - ss(T.womanGo, T.womanGo + 0.3, t));
    u.armR.rotation.x = -1.3 * look; u.armR.rotation.z = 0.35 * look; u.head.rotation.x = 0.45 * look;
    woman.updateMatrixWorld(true);
    phone.visible = woman.visible && look > 0.05; phone.position.copy(new THREE.Vector3(0.05, 1.22, 0.32).applyMatrix4(woman.matrixWorld));
    phone.rotation.set(-0.9, woman.rotation.y, 0); phoneLight.position.copy(phone.position).add(new THREE.Vector3(0, 0.15, 0)); phoneLight.intensity = phone.visible ? 0.6 : 0; }

  // cup + coin
  const knock = ss(T.coinKick, T.coinKick + 0.25, t);
  cup.rotation.set(0, 0, -knock * 1.45); cup.position.set(0.14 + knock * 0.12, 0.02 + knock * 0.03, -0.62 - knock * 0.05);
  if (t < T.coinKick + 0.05) { coin.position.set(0.14, 0.12, -0.62); coin.rotation.set(0, 0, 0); coin.visible = true; coin.material = goldMat; }
  else { const u = clamp((t - T.coinKick - 0.05) / (T.coinGone - T.coinKick - 0.05));
    const p0 = new THREE.Vector3(0.26, 0.016, -0.65), p1 = DRAIN.clone().add(new THREE.Vector3(0.05, 0, 0.0));
    const e = 1 - Math.pow(1 - u, 1.6);
    coin.position.lerpVectors(p0, p1, e); coin.position.x += 0.12 * Math.sin(u * Math.PI);
    coin.position.y = 0.016 - ss(0.97, 1, u) * 0.3;
    coin.rotation.set(0, Math.atan2(p1.x - p0.x, p1.z - p0.z), Math.PI / 2 + 0.25 * Math.sin(u * 20) * (1 - u)); coin.rotateY(0);
    coin.visible = t < T.coinGone + 0.05; }
  // the stranger walks in, stops, turns, crouches
  { const w = clamp((t - T.manIn) / (T.manStop - T.manIn));
    man.visible = t > T.manIn - 0.05;
    const crouch = ss(T.crouch, T.crouch + 0.55, t);
    man.position.set(lerp(3.2, 0.03, w), -0.5 * crouch * 1.08, lerp(-1.8, -1.6, w));
    man.rotation.y = lerp(-Math.PI / 2, 0, ss(T.manStop - 0.15, T.manStop + 0.35, t));
    walkPose(man, (t - T.manIn) * 7.2, 1 - ss(T.manStop - 0.2, T.manStop, t));
    const u = man.userData; u.legL.scale.y = u.legR.scale.y = 1 - 0.5 * crouch;
    u.legL.position.y = u.legR.position.y = 0.9 - 0.45 * crouch + 0.47 * crouch; // knees under the coat
    const hold = ss(T.crouch + 0.3, T.open, t);
    u.armL.rotation.x = lerp(u.armL.rotation.x, -1.1, hold); u.armR.rotation.x = lerp(u.armR.rotation.x, -1.1, hold);
    u.armL.rotation.z = -0.35 * hold; u.armR.rotation.z = 0.35 * hold;
    const offer = ss(T.offer, T.offer + 1.2, t); u.armR.rotation.x -= 0.35 * offer;
    u.head.rotation.x = 0.12 * hold - 0.08 * ss(15.8, 16.4, t); u.head.rotation.y = 0.05 * Math.sin(t * 0.8);
  }
  // wallet + key (in the stranger's hands)
  man.updateMatrixWorld(true);
  const handsAt = new THREE.Vector3(0, 1.08, 0.42).applyMatrix4(man.matrixWorld);
  wallet.visible = t > T.crouch + 0.3; wallet.position.copy(handsAt); wallet.rotation.set(-0.35, 0, 0);
  const open = ss(T.open, T.open + 0.55, t); leafL.rotation.y = lerp(Math.PI * 0.97, 0.25, open); leafR.rotation.y = 0;
  const keyIn = ss(T.key - 0.2, T.key + 0.2, t), offer = sss(T.offer, T.offer + 1.6, t);
  key.visible = open > 0.6;
  const keyWallet = handsAt.clone().add(new THREE.Vector3(0.055, 0.0, 0.02)), keyOut = new THREE.Vector3(0.0, 0.74, -0.62);
  key.position.lerpVectors(keyWallet, keyOut, offer); key.position.y += 0.01 * Math.sin(t * 2);
  key.rotation.set(-0.35 * (1 - offer) + 0.1 * offer, 0.3 * offer, 0.15 * Math.sin(t * 0.9) * offer);
  key.scale.setScalar(1 + offer * 0.25);
  key.userData.glow.material.opacity = 0.35 + 0.5 * keyIn + 0.15 * Math.sin(t * 5);
  keyLight.position.copy(key.position).add(new THREE.Vector3(0, 0.05, 0.1)); keyLight.intensity = 3.2 * keyIn;
  // the reach
  hands.visible = (t > 4.3 && t < 7.25) || t > T.reach - 0.05;
  if (t < 8) { const rub = Math.sin(t * 11) * 0.03 * ss(4.4, 4.8, t);
    handL.position.set(-0.06 + rub, -0.1, -0.33); handR.position.set(0.06 - rub, -0.09, -0.34);
    handL.rotation.set(1.0, 0.45, 0.35); handR.rotation.set(1.0, -0.45, -0.35); }
  else { const r = sss(T.reach, T.freeze, t); handR.position.set(lerp(0.15, 0.03, r), lerp(-0.42, -0.13, r), lerp(-0.3, -0.42, r));
    handR.rotation.set(lerp(0.2, -0.05, r), 0.05, 0.05 + 0.02 * Math.sin(t * 30) * cold); handL.position.set(-0.6, -1, 0); }

  // snow
  const pos = snowGeo.attributes.position.array, box = 10;
  for (let i = 0; i < SNOW_N; i++) {
    const sp = 0.5 + snowBase[i * 4 + 3];
    pos[i * 3] = ((snowBase[i * 4] * box + Math.sin(t * sp + i) * 0.3 + t * 0.25) % box) - box / 2;
    pos[i * 3 + 1] = ((snowBase[i * 4 + 1] * 6 - t * 0.6 * sp) % 6 + 6) % 6;
    pos[i * 3 + 2] = -snowBase[i * 4 + 2] * box + 0.6;
  }
  snowGeo.attributes.position.needsUpdate = true;
  // breath
  { let b = -1; for (const x of BREATHS) if (t >= x && t - x < 1.5) b = x; const a = b < 0 ? -1 : (t - b) / 1.5;
    puff.visible = a >= 0; if (a >= 0) { puff.position.set(0.02, -0.09 + a * 0.1, -0.35 - a * 0.25); const s = 0.1 + a * 0.38; puff.scale.set(s, s, 1);
      puff.material.opacity = 0.16 * Math.sin(Math.min(a * 1.2, 1) * Math.PI); } }

  // overlays
  const sub = SUBS.find(s => tt >= s[0] && tt < s[1]); const html = sub ? fmt(sub[2]) : '';
  if (html !== lastSub) { subEl.innerHTML = html; subEl.className = sub && sub[3] ? 'man' : ''; lastSub = html; }
  let money, cls = '';
  if (t < T.coinGone) money = '€0.40';
  else if (t < T.key) { money = '€0.00'; cls = 'zero'; }
  else { const chars = '0123456789$€?'; const k = Math.floor(t * 18);
    money = '€' + [0, 1, 2].map(i => chars[(k * 7 + i * 5) % chars.length]).join('') + '?'; cls = 'gold'; }
  if (money !== lastMoney) { moneyEl.textContent = money; moneyEl.className = cls; lastMoney = money; }
  moneyEl.style.transform = `scale(${1 + 0.35 * Math.exp(-Math.max(0, t - T.coinGone) * 8) * (t >= T.coinGone ? 1 : 0) + 0.25 * Math.exp(-Math.max(0, t - T.key) * 8) * (t >= T.key ? 1 : 0)})`;
  tempEl.className = t > 4.4 ? 't cold' : 't';
  let mins = 41 + Math.floor(clamp(t / T.eyesShut) * 7.99);              // 11:41 -> 11:48 while awake
  if (t > T.eyesShut + 0.4) mins = 56; if (t > 27) mins = 57; if (t > 35) mins = 58; if (t >= T.midnight) mins = 59;
  const clock = `11:${mins} PM`; if (clock !== lastClock) { clockEl.textContent = clock; lastClock = clock; }
  clockEl.className = t >= T.midnight ? 'late' : '';
  clockEl.style.transform = `scale(${1 + 0.4 * Math.exp(-Math.max(0, t - T.midnight) * 5) * (t >= T.midnight ? 1 : 0)})`;
  $('black').style.opacity = ss(T.eyesShut, T.eyesShut + 0.35, tt) * (1 - ss(T.eyesOpen, T.eyesOpen + 0.5, tt));
  $('frost').style.opacity = 0.15 + 0.35 * cold;
  $('flash').style.opacity = Math.max(0.5 * Math.exp(-(tt - T.key) * 6) * (tt >= T.key ? 1 : 0), 0.7 * Math.exp(-(tt - T.end) * 7) * (tt >= T.end ? 1 : 0));
  $('end').style.opacity = ss(T.end, T.end + 0.35, tt);
  $('title').style.opacity = $('hud').style.opacity = 1 - ss(T.end - 0.1, T.end + 0.1, tt);
  subEl.style.opacity = tt < T.end ? 1 : 0;

  renderer.render(scene, camera);
}

// ---------- playback ----------
let audioCtx = null, startAt = 0, playing = false;
async function play() {
  if (audioCtx) await audioCtx.close();
  audioCtx = new AudioContext();
  const voice = await audioCtx.decodeAudioData(await (await fetch('./audio/voice.mp3')).arrayBuffer());
  startAt = audioCtx.currentTime + 0.15; buildAudio(audioCtx, audioCtx.destination, voice, startAt); playing = true;
}
function loop() { const t = playing ? audioCtx.currentTime - startAt : 0; renderAt(Math.max(t, 0)); if (playing && t > DUR) playing = false; requestAnimationFrame(loop); }

if (RENDER_MODE) {
  window.renderAt = renderAt;
  window.renderAudio = async () => {
    const sr = 48000, ctx = new OfflineAudioContext(2, Math.ceil(sr * DUR), sr);
    const voice = await ctx.decodeAudioData(await (await fetch('./audio/voice.mp3')).arrayBuffer());
    buildAudio(ctx, ctx.destination, voice, 0); return wavBase64(await ctx.startRendering());
  };
  renderAt(0); window.ready = true;
} else {
  const start = $('start');
  start.addEventListener('click', () => { start.style.display = 'none'; play(); });
  addEventListener('keydown', e => { if (e.key === 'r' || e.key === 'R') { start.style.display = 'none'; play(); } });
  loop();
}

function wavBase64(buf) {
  const ch = buf.numberOfChannels, len = buf.length, out = new DataView(new ArrayBuffer(44 + len * ch * 2));
  const w = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); out.setUint32(4, 36 + len * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); out.setUint32(16, 16, true);
  out.setUint16(20, 1, true); out.setUint16(22, ch, true); out.setUint32(24, buf.sampleRate, true);
  out.setUint32(28, buf.sampleRate * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true);
  w(36, 'data'); out.setUint32(40, len * ch * 2, true);
  const data = []; for (let c = 0; c < ch; c++) data.push(buf.getChannelData(c));
  let o = 44; for (let i = 0; i < len; i++) for (let c = 0; c < ch; c++) { out.setInt16(o, clamp(data[c][i], -1, 1) * 32767, true); o += 2; }
  const bytes = new Uint8Array(out.buffer); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
