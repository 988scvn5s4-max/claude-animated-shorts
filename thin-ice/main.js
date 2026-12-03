// "What if you fell through thin ice?" — 16:9 first-person Three.js short.
// Everything is a pure function of time t (seconds), so the page can play live
// or be rendered frame by frame (?render=1, see render.mjs).
import * as THREE from 'three';
import { buildAudio, DUR } from './audio.js';

const PARAMS = new URLSearchParams(location.search);
const VERTICAL = PARAMS.has('vertical');           // ?vertical -> 1080x1920 (9:16) for TikTok/Reels/Shorts
const W = VERTICAL ? 1080 : 1920, H = VERTICAL ? 1920 : 1080;
const RENDER_MODE = PARAMS.has('render');
if (RENDER_MODE) document.body.classList.add('render');
if (VERTICAL) document.body.classList.add('vertical');

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const sss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// impact shake that flips sign every frame and decays
const kick = (t, t0, amp, len = 0.35) => (t < t0 || t > t0 + len) ? 0 : amp * Math.exp(-(t - t0) * 9) * (Math.floor((t - t0) * 30) % 2 ? -1 : 1);

// ---------- timeline (seconds, matched to audio/lines.json) ----------
export const T = { crack: 2.62, fall: 2.78, under: 3.4, surface: 6.6, turn: 10.2, turnEnd: 11.4, arms: 13.7,
  kick: 14.9, pull: 16.9, roll: 17.7, rollEnd: 19.1, crane: 19.7, end: 23.9 };

const SUBS = [
  [0.3, 2.1, 'You step onto a *frozen* lake.'],
  [2.2, 3.2, 'Then... *crack*.'],
  [3.27, 4.4, "You're *under*."],
  [4.46, 6.75, 'The cold slams your chest. You *gasp*.'],
  [6.8, 7.7, "Don't *panic*."],
  [7.76, 10.15, 'You have *one minute* to control your breathing.'],
  [10.24, 11.35, 'Now *turn around*.'],
  [11.4, 13.6, 'The ice you walked on already *held you*.'],
  [13.7, 14.9, '*Elbows* on the edge.'],
  [14.93, 16.85, '*Kick* your legs flat, like you\'re swimming.'],
  [16.89, 17.65, '*Pull*.'],
  [17.72, 19.5, "Don't stand up. *Roll* away."],
  [19.58, 22.7, 'You had *ten minutes* before your arms stopped working.'],
  [22.74, 23.9, 'Would you have *turned back*?'],
];
const LABELS = [[0, 'THIN ICE'], [T.crack, 'COLD SHOCK'], [6.7, '1 MINUTE: BREATHE'], [T.turn, 'TURN BACK'],
  [T.arms, '10 MINUTES TO GET OUT'], [T.roll, 'STAY LOW'], [19.6, 'OUT OF THE WATER']];
function bpmAt(t) {
  const keys = [[0, 96], [2.5, 114], [2.9, 150], [3.6, 176], [5.6, 186], [7, 178], [10.2, 150], [13.6, 146],
    [16.9, 172], [19.1, 162], [23.8, 124], [27, 118]];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [a, va] = keys[i - 1], [b, vb] = keys[i]; return lerp(va, vb, ss(a, b, t)); }
  return keys[keys.length - 1][1];
}

// ---------- renderer / scene ----------
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: RENDER_MODE });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
stage.prepend(renderer.domElement);

function fit() {
  const s = RENDER_MODE ? 1 : Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  stage.style.transformOrigin = '50% 50%';
}
addEventListener('resize', fit); fit();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(VERTICAL ? 88 : 62, W / H, 0.03, 900);
camera.rotation.order = 'YXZ';
scene.add(camera);

const FOG_AIR = new THREE.Color('#8d8fb3'), FOG_WATER = new THREE.Color('#06303f');
scene.fog = new THREE.Fog(FOG_AIR, 25, 300);

const hemi = new THREE.HemisphereLight('#a9b8e6', '#e6eef7', 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffb27a', 1.6); sun.position.set(-40, 18, -120); scene.add(sun);
const ambWater = new THREE.AmbientLight('#2aa0c0', 0); scene.add(ambWater);

// ---------- sky ----------
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { sunDir: { value: new THREE.Vector3(-0.3, 0.05, -1).normalize() } },
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `varying vec3 vDir; uniform vec3 sunDir;
    void main(){ float h = clamp(vDir.y, -0.2, 1.0);
      vec3 top = vec3(0.07,0.11,0.24), mid = vec3(0.36,0.35,0.55), hor = vec3(0.62,0.6,0.75);
      vec3 c = mix(hor, mid, smoothstep(0.0, 0.18, h)); c = mix(c, top, smoothstep(0.15, 0.7, h));
      float s = max(dot(vDir, sunDir), 0.0);
      c += vec3(1.0,0.5,0.22) * pow(s, 6.0) * (1.0 - smoothstep(0.0,0.35,h)) * 0.9;
      c += vec3(1.0,0.75,0.5) * pow(s, 300.0) * 2.0;
      gl_FragColor = vec4(c, 1.0); }`,
}));
scene.add(sky);

// ---------- ice ----------
const HOLE = new THREE.Vector2(0, -0.5), HR = 1.5; // hole centre (world x,z), radius
function canvasTex(size, draw, repeat = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(repeat, repeat); tx.anisotropy = 8; return tx;
}
const iceTex = canvasTex(1024, (g, s) => {
  const r = rng(7);
  g.fillStyle = '#b9d2e2'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 260; i++) { // blotches of darker clear ice and white snow dust
    const x = r() * s, y = r() * s, rad = 20 + r() * 110, snow = r() < 0.55;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, snow ? 'rgba(245,250,255,.55)' : 'rgba(70,110,140,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) { g.save(); g.translate(dx, dy); g.fillRect(x - rad, y - rad, rad * 2, rad * 2); g.restore(); } // seamless
  }
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1.2;
  for (let i = 0; i < 70; i++) { let x = r() * s, y = r() * s; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (r() - .5) * 90; y += (r() - .5) * 90; g.lineTo(x, y); } g.stroke(); }
});
iceTex.repeat.set(1 / 12, 1 / 12); iceTex.offset.set(0.37, 0.41);
const iceMat = new THREE.MeshStandardMaterial({ map: iceTex, roughness: 0.55, metalness: 0.0, side: THREE.DoubleSide,
  emissive: new THREE.Color('#0d2a3a'), emissiveIntensity: 0.4 });

function holeShape(r, cx, cy) { const p = new THREE.Path(); p.absarc(cx, cy, r, 0, Math.PI * 2, true); return p; }
const iceShape = new THREE.Shape(); iceShape.moveTo(-200, -200); iceShape.lineTo(200, -200); iceShape.lineTo(200, 200); iceShape.lineTo(-200, 200);
iceShape.holes.push(holeShape(HR, HOLE.x, -HOLE.y));
const ICE_TOP = 0.1, ICE_THICK = 0.2;
function iceMesh(shape, mat = iceMat) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth: ICE_THICK, bevelEnabled: false, curveSegments: 48 });
  const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.y = ICE_TOP - ICE_THICK; return m;
}
// rotation -PI/2 about X maps shape (x, y, z) -> world (x, z, -y), so extrude goes up.
const ice = iceMesh(iceShape); scene.add(ice);

// shards that fill the hole until it breaks
const shards = [];
{
  const r = rng(11); const n = 7; let a0 = r() * 0.5; const cuts = [];
  for (let i = 0; i < n; i++) cuts.push(a0 + (i + r() * 0.5) * Math.PI * 2 / n);
  const c0 = new THREE.Vector2(HOLE.x + 0.1, -HOLE.y + 0.15); // crack origin, under the player's feet
  for (let i = 0; i < n; i++) {
    const a = cuts[i], b = i === n - 1 ? cuts[0] + Math.PI * 2 : cuts[i + 1];
    const pts = [c0.clone()]; const steps = 8;
    for (let k = 0; k <= steps; k++) { const ang = lerp(a, b, k / steps); const rr = HR - 0.01;
      pts.push(new THREE.Vector2(HOLE.x + Math.cos(ang) * rr, -HOLE.y + Math.sin(ang) * rr)); }
    const cen = pts.reduce((s, p) => s.add(p), new THREE.Vector2()).multiplyScalar(1 / pts.length);
    const m = iceMesh(new THREE.Shape(pts)); m.geometry.translate(-cen.x, -cen.y, 0); // keep world-space UVs
    const g = new THREE.Group(); g.add(m); g.position.set(cen.x, 0, -cen.y);
    m.position.set(0, ICE_TOP - ICE_THICK, 0);
    const dir = new THREE.Vector3(cen.x - HOLE.x, 0, -cen.y - HOLE.y).normalize();
    g.userData = { dir, home: g.position.clone(), spin: (r() - 0.5) * 0.6, tip: 0.5 + r() * 0.6, delay: r() * 0.12 };
    scene.add(g); shards.push(g);
  }
}
// small chunks floating in the open hole afterwards
const chunks = [];
{
  const r = rng(5); const geo = new THREE.BoxGeometry(1, 1, 1);
  [[-0.95, -1.35], [0.9, -1.2], [-1.05, 0.2], [0.55, -1.75]].forEach(([x, z], i) => {
    const m = new THREE.Mesh(geo, iceMat); m.scale.set(0.35 + r() * 0.3, 0.16, 0.3 + r() * 0.3);
    m.position.set(x, 0, z + HOLE.y + 0.5); m.userData.ph = r() * 6; scene.add(m); chunks.push(m); });
}

// cracks: a canvas decal on the ice that grows with time
const CR_SIZE = 8, CR_PX = 1024;
const crCanvas = document.createElement('canvas'); crCanvas.width = crCanvas.height = CR_PX;
const crCtx = crCanvas.getContext('2d');
const crTex = new THREE.CanvasTexture(crCanvas); crTex.colorSpace = THREE.SRGBColorSpace;
const crack = new THREE.Mesh(new THREE.PlaneGeometry(CR_SIZE, CR_SIZE),
  new THREE.MeshBasicMaterial({ map: crTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
crack.rotation.x = -Math.PI / 2; crack.position.set(HOLE.x, ICE_TOP + 0.003, HOLE.y); scene.add(crack);
const crackSegs = []; // {x1,y1,x2,y2,d} in metres relative to decal centre, d = distance along branch
{
  const r = rng(21); const ox = 0.1, oy = 0.15; // origin offset (towards the player)
  function branch(x, y, ang, len, d0, depth) {
    let d = d0; const step = 0.09;
    for (let s = 0; s < len; s += step) {
      ang += (r() - 0.5) * 0.55; const nx = x + Math.cos(ang) * step, ny = y + Math.sin(ang) * step;
      crackSegs.push({ x1: x, y1: y, x2: nx, y2: ny, d, w: depth }); x = nx; y = ny; d += step;
      if (depth < 2 && r() < 0.05) branch(x, y, ang + (r() < .5 ? 1 : -1) * (0.5 + r() * 0.6), len * 0.45, d, depth + 1);
    }
  }
  for (let i = 0; i < 13; i++) branch(ox, oy, i / 13 * Math.PI * 2 + r() * 0.3, 1.6 + r() * 2.2, 0, 0);
  // ring cracks around the hole
  for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2, b = (k + 1) / 64 * Math.PI * 2, rr = HR + (r() - .5) * 0.06;
    crackSegs.push({ x1: Math.cos(a) * rr, y1: Math.sin(a) * rr, x2: Math.cos(b) * rr, y2: Math.sin(b) * rr, d: 1.9 + r() * 0.3, w: 0 }); }
}
let lastCrack = -1;
function drawCracks(p, broken) {
  const key = Math.round(p * 200) + (broken ? 100000 : 0); if (key === lastCrack) return; lastCrack = key;
  const g = crCtx, s = CR_PX / CR_SIZE, c = CR_PX / 2; g.clearRect(0, 0, CR_PX, CR_PX);
  // darker "thin" ice zone
  const gr = g.createRadialGradient(c, c, 0, c, c, 2.6 * s);
  gr.addColorStop(0, 'rgba(20,45,65,.45)'); gr.addColorStop(1, 'rgba(20,45,65,0)'); g.fillStyle = gr; g.fillRect(0, 0, CR_PX, CR_PX);
  g.lineCap = 'round';
  for (const pass of [0, 1]) for (const sg of crackSegs) {
    if (sg.d > p) continue;
    g.strokeStyle = pass ? 'rgba(25,55,75,.85)' : 'rgba(255,255,255,.9)';
    g.lineWidth = (pass ? 1.6 : 4.5) * (sg.w ? 0.6 : 1);
    g.beginPath(); g.moveTo(c + sg.x1 * s, c - sg.y1 * s); g.lineTo(c + sg.x2 * s, c - sg.y2 * s); g.stroke();
  }
  if (broken) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(c, c, HR * s, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'source-over'; }
  crTex.needsUpdate = true;
}

// water inside the hole (top side dark, underside bright)
const waterTop = new THREE.Mesh(new THREE.CircleGeometry(HR + 0.05, 64), new THREE.MeshStandardMaterial({
  color: '#0b2633', roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.93 }));
waterTop.rotation.x = -Math.PI / 2; waterTop.position.set(HOLE.x, 0, HOLE.y); scene.add(waterTop);
const waterUnder = new THREE.Mesh(new THREE.CircleGeometry(HR + 0.05, 64), new THREE.MeshBasicMaterial({
  color: '#c8f2ff', transparent: true, opacity: 0.8, side: THREE.BackSide, fog: false }));
waterUnder.rotation.x = -Math.PI / 2; waterUnder.position.set(HOLE.x, -0.005, HOLE.y); scene.add(waterUnder);
// light shaft under the hole
const shaft = new THREE.Mesh(new THREE.CylinderGeometry(HR * 0.95, HR * 2.6, 9, 40, 1, true), new THREE.MeshBasicMaterial({
  color: '#7fdcff', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
shaft.position.set(HOLE.x, -4.6, HOLE.y); scene.add(shaft);
// lake floor far below
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#1d3b3a', roughness: 1 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -9; scene.add(floor);

// ripples
const ripples = [];
for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), new THREE.MeshBasicMaterial({
  color: '#cfefff', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.006; scene.add(m); ripples.push(m); }

// footprints from the shore to the hole
{
  const geo = new THREE.CircleGeometry(0.11, 16); geo.scale(1, 1.6, 1);
  const mat = new THREE.MeshBasicMaterial({ color: '#7d93a6', transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  const r = rng(3); let i = 0;
  for (let z = 44; z > 1.15; z -= 0.42, i++) {
    const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.rotation.z = (r() - .5) * 0.2;
    m.position.set((i % 2 ? 0.16 : -0.16) + Math.sin(z * 0.07) * 0.6, ICE_TOP + 0.002, z); scene.add(m);
  }
}

// ---------- shores, trees, cabin, mountains ----------
const snowMat = new THREE.MeshStandardMaterial({ color: '#e9f0f8', roughness: 0.9 });
const nearShore = new THREE.Mesh(new THREE.BoxGeometry(400, 1.6, 40), snowMat); nearShore.position.set(0, 0.5, 66); scene.add(nearShore);
const farShore = new THREE.Mesh(new THREE.BoxGeometry(500, 2.5, 60), snowMat); farShore.position.set(0, 0.8, -125); scene.add(farShore);
{
  const r = rng(9); const N = 420;
  const cone = new THREE.ConeGeometry(1, 1, 7);
  const leaves = new THREE.InstancedMesh(cone, new THREE.MeshStandardMaterial({ color: '#1c3a35', roughness: 1, flatShading: true }), N * 2);
  const caps = new THREE.InstancedMesh(cone, new THREE.MeshStandardMaterial({ color: '#f2f6fb', roughness: 1, flatShading: true }), N);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const near = i < N * 0.45;
    const x = (r() - 0.5) * (near ? 240 : 420), z = near ? 50 + r() * 30 : -100 - r() * 50, h = 6 + r() * 9, base = near ? 1.3 : 2.0;
    const w = h * 0.32;
    M.compose(P.set(x, base + h * 0.35, z), q, S.set(w, h * 0.7, w)); leaves.setMatrixAt(i * 2, M);
    M.compose(P.set(x, base + h * 0.72, z), q, S.set(w * 0.72, h * 0.5, w * 0.72)); leaves.setMatrixAt(i * 2 + 1, M);
    M.compose(P.set(x, base + h * 0.93, z), q, S.set(w * 0.3, h * 0.14, w * 0.3)); caps.setMatrixAt(i, M);
  }
  scene.add(leaves, caps);
  const mtn = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 5), new THREE.MeshStandardMaterial({ color: '#3a4266', flatShading: true }), 40);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, d = 330 + r() * 60, h = 50 + r() * 90;
    M.compose(P.set(Math.cos(a) * d, h / 2 - 5, Math.sin(a) * d), q, S.set(h * 1.1, h, h * 1.1)); mtn.setMatrixAt(i, M); }
  scene.add(mtn);
}
// cabin with warm windows on the near shore: the "safe" side
{
  const cabin = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(7, 4, 5), new THREE.MeshStandardMaterial({ color: '#5a3b2c', roughness: 0.9 }));
  body.position.y = 2; cabin.add(body);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.6, 4), snowMat); roof.position.y = 5.3; roof.rotation.y = Math.PI / 4; cabin.add(roof);
  const winMat = new THREE.MeshBasicMaterial({ color: '#ffb35c' });
  [-1.8, 1.8].forEach(x => { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.1), winMat); w.position.set(x, 2.2, -2.51); w.rotation.y = Math.PI; cabin.add(w); });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(255,190,110,.9)'); gr.addColorStop(1, 'rgba(255,150,60,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s); }), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  glow.scale.set(14, 7, 1); glow.position.set(0, 2.2, -3); cabin.add(glow);
  cabin.position.set(-5, 1.3, 52); scene.add(cabin);
  const pl = new THREE.PointLight('#ffb060', 30, 40, 1.5); pl.position.set(-5, 3, 48); scene.add(pl);
}

// ---------- particles ----------
const softTex = canvasTex(64, (g, s) => { const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); });
const SNOW_N = 1600, snowBase = new Float32Array(SNOW_N * 4);
{ const r = rng(17); for (let i = 0; i < SNOW_N; i++) { snowBase[i * 4] = r(); snowBase[i * 4 + 1] = r(); snowBase[i * 4 + 2] = r(); snowBase[i * 4 + 3] = 0.5 + r(); } }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SNOW_N * 3), 3));
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ map: softTex, size: 0.07, transparent: true, depthWrite: false, color: '#ffffff' }));
snow.frustumCulled = false; scene.add(snow);

const BUB_N = 160, bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8),
  new THREE.MeshBasicMaterial({ color: '#d9f6ff', transparent: true, opacity: 0.55, fog: false }), BUB_N);
bubbles.frustumCulled = false; scene.add(bubbles);
const bubData = []; { const r = rng(23); for (let i = 0; i < BUB_N; i++) {
  const burst = i < 70; // gasp burst
  bubData.push({ t0: burst ? 5.55 + r() * 0.35 : 2.8 + r() * 3.8, x: (r() - .5) * (burst ? 0.5 : 3), z: (r() - .5) * (burst ? 0.5 : 3),
    y0: burst ? null : -2.5 - r() * 2, s: (burst ? 0.012 : 0.02) + r() * 0.035, v: 0.7 + r() * 0.9, w: r() * 6 }); } }

// breath puffs in front of the face (camera space)
const puffs = []; for (let i = 0; i < 4; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  camera.add(sp); puffs.push(sp); }
const BREATHS = [7.15, 8.3, 9.45, 11.1, 12.5, 19.25];

// splash droplets for kicks
const DROP_N = 120, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshBasicMaterial({ color: '#e6f7ff', transparent: true, opacity: 0.8 }), DROP_N);
drops.frustumCulled = false; scene.add(drops);
const dropData = []; { const r = rng(31); for (let i = 0; i < DROP_N; i++) {
  const k = Math.floor(r() * 5); dropData.push({ t0: 15.0 + k * 0.38 + r() * 0.05, side: r() < .5 ? -1 : 1, vx: (r() - .5) * 1.2, vy: 1.2 + r() * 1.8, vz: (r() - .2) * 0.9, s: 0.012 + r() * 0.02 }); } }

// ---------- first-person arms (world space, planted on the ice edge) ----------
const jacket = new THREE.MeshStandardMaterial({ color: '#c4231f', roughness: 0.8 });
const glove = new THREE.MeshStandardMaterial({ color: '#232428', roughness: 0.9 });
const arms = new THREE.Group(); scene.add(arms);
function makeArm(side) {
  const g = new THREE.Group();
  const fore = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.15, 1.1), jacket); fore.position.z = -0.05; g.add(fore);
  const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.17, 0.06), new THREE.MeshStandardMaterial({ color: '#8f1714' })); cuff.position.z = 0.48; g.add(cuff);
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.1, 0.17), glove); hand.position.z = 0.58; g.add(hand);
  g.userData.side = side; arms.add(g); return g;
}
const armL = makeArm(-1), armR = makeArm(1);

// blocky figure lying on the ice (seen in the final drone shot)
const figure = new THREE.Group();
{ const pants = new THREE.MeshStandardMaterial({ color: '#2b3550' }), skin = new THREE.MeshStandardMaterial({ color: '#e0b394' });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); figure.add(m); return m; };
  add(new THREE.BoxGeometry(0.5, 0.28, 0.62), jacket, 0, 0.14, 0);
  add(new THREE.BoxGeometry(0.26, 0.26, 0.26), skin, 0, 0.15, -0.46);
  add(new THREE.BoxGeometry(0.28, 0.12, 0.08), new THREE.MeshStandardMaterial({ color: '#333' }), 0, 0.3, -0.46);
  add(new THREE.BoxGeometry(0.2, 0.2, 0.72), pants, -0.13, 0.1, 0.66); add(new THREE.BoxGeometry(0.2, 0.2, 0.72), pants, 0.13, 0.1, 0.66);
  add(new THREE.BoxGeometry(0.15, 0.15, 0.6), jacket, -0.36, 0.1, -0.05).rotation.y = 0.3;
  add(new THREE.BoxGeometry(0.15, 0.15, 0.6), jacket, 0.36, 0.1, -0.05).rotation.y = -0.3;
  figure.position.set(2.7, ICE_TOP, 1.9); figure.rotation.y = 1.9; scene.add(figure); }

// ---------- camera path ----------
const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), eul = new THREE.Euler(0, 0, 0, 'YXZ'), tmpM = new THREE.Matrix4();
const ROLL_END = new THREE.Vector3(2.7, 0.36, 1.85);
function cameraAt(t) {
  let x = 0, y = 1.65, z = 3.2, yaw = 0, pitch = -0.55, roll = 0;
  if (t < T.crack) {
    const k = t / T.crack; z = 3.2 - 3.5 * (1 - Math.pow(1 - k, 1.6));
    y = 1.65 + 0.035 * Math.abs(Math.sin(k * Math.PI * 4)) * (1 - ss(0.75, 1, k));
    pitch = lerp(-0.5, -0.82, ss(0, 1, k)); roll = 0.02 * Math.sin(k * Math.PI * 4);
  } else if (t < T.fall) { z = -0.3; pitch = -0.84; }
  else if (t < T.under) {
    const f = (t - T.fall) / (T.under - T.fall); z = -0.3; y = 1.65 - 3.4 * f * f;
    pitch = lerp(-0.84, 0.95, ss(0.1, 1, f)); roll = 0.35 * Math.sin(f * 3);
  } else if (t < T.surface) {
    const u = (t - T.under) / (T.surface - T.under); x = 0.15 * Math.sin(t * 0.9); z = -0.4;
    y = lerp(-1.75, -0.85, ss(0, 1, u)); pitch = 0.95 + 0.08 * Math.sin(t * 1.3);
    yaw = 0.25 * Math.sin(t * 0.7); roll = 0.18 * Math.sin(t * 1.1) + 0.3 * (1 - ss(0, 0.3, u)) * Math.sin(t * 6);
  } else if (t < T.turn) {
    const u = ss(T.surface, T.surface + 0.4, t); z = -0.4;
    y = lerp(-0.85, 0.28, u) + 0.035 * Math.sin(t * 2.2) * u;
    pitch = lerp(0.95, 0.05, ss(T.surface, T.surface + 0.5, t)) + 0.02 * Math.sin(t * 1.7);
    yaw = 0.1 * Math.sin(t * 0.6); roll = 0.03 * Math.sin(t * 1.3);
  } else if (t < T.arms) {
    const u = sss(T.turn, T.turnEnd, t); yaw = lerp(0.1 * Math.sin(T.turn * 0.6), Math.PI, u);
    z = lerp(-0.4, 0.3, ss(T.turnEnd, T.arms, t)); y = 0.28 + 0.03 * Math.sin(t * 2.2);
    pitch = lerp(0.05, -0.06, ss(T.turnEnd, T.arms, t)); roll = 0.03 * Math.sin(t * 1.3);
  } else if (t < T.pull) {
    yaw = Math.PI; z = lerp(0.3, 0.45, ss(T.arms, T.pull, t));
    const kickAmt = ss(T.kick, T.kick + 0.2, t) * (1 - ss(16.6, 16.85, t));
    y = 0.28 + 0.03 * Math.sin(t * 2.2) + 0.06 * kickAmt * Math.abs(Math.sin((t - T.kick) * Math.PI / 0.38));
    pitch = -0.16 + 0.03 * kickAmt * Math.sin((t - T.kick) * Math.PI * 2 / 0.38); roll = 0.04 * kickAmt * Math.sin((t - T.kick) * Math.PI / 0.38);
  } else if (t < T.roll) {
    const u = sss(T.pull, 17.5, t); yaw = Math.PI; z = lerp(0.45, 1.85, u); y = lerp(0.28, 0.36, u) + 0.12 * Math.sin(u * Math.PI);
    pitch = lerp(-0.16, -0.3, u);
  } else if (t < T.rollEnd) {
    const u = sss(T.roll, T.rollEnd, t); yaw = Math.PI; z = 1.85; x = lerp(0, ROLL_END.x, u);
    y = 0.36 + 0.1 * Math.abs(Math.sin(u * Math.PI * 2)); roll = -Math.PI * 2 * u; pitch = lerp(-0.3, -0.1, u);
  } else {
    // lying on the ice, breathing; then crane up into a drone shot of the hole
    x = ROLL_END.x; y = 0.36 + 0.01 * Math.sin(t * 2); z = ROLL_END.z; yaw = Math.PI - 0.9 * ss(T.rollEnd, T.crane, t);
    pitch = lerp(-0.1, 0.15, ss(T.rollEnd, T.crane, t));
    const c = sss(T.crane, 22.6, t);
    if (c > 0) {
      eul.set(pitch, yaw, 0); qA.setFromEuler(eul);
      const end = new THREE.Vector3(8.5 + (t - 23.6) * 0.25, 6.8 + (t - 23.6) * 0.15, 10.5);
      const pos = new THREE.Vector3(x, y, z).lerp(end, c);
      tmpM.lookAt(pos, new THREE.Vector3(0.9, 0, 0.6), new THREE.Vector3(0, 1, 0)); qB.setFromRotationMatrix(tmpM);
      return { pos, quat: qA.clone().slerp(qB, ss(0, 0.35, c)) };
    }
  }
  // impact shakes
  x += kick(t, T.crack, 0.05) + kick(t, T.fall + 0.15, 0.04) + kick(t, T.pull + 0.3, 0.02);
  y += kick(t, T.crack, 0.03, 0.3);
  roll += kick(t, T.crack, 0.06) + kick(t, T.turn + 0.05, 0.01);
  return { pos: new THREE.Vector3(x, y, z), yaw, pitch, roll };
}

// ---------- overlays ----------
const $ = id => document.getElementById(id);
const subEl = $('sub'), bpmEl = $('bpmv'), labelEl = $('label'), heartEl = document.querySelector('#bpm .heart');
const fmt = s => s.replace(/\*(.+?)\*/g, '<span class="red">$1</span>');
let lastSub = null, lastLabel = null;

// ---------- frame ----------
const v3 = new THREE.Vector3();
export function renderAt(t) {
  t = clamp(t, 0, DUR);
  // cracks
  const p = 0.35 * ss(0.5, 0.7, t) + 0.45 * ss(1.2, 1.4, t) + 0.55 * ss(1.9, 2.1, t) + 2.8 * ss(T.crack, T.crack + 0.12, t);
  const broken = t >= T.crack + 0.05;
  drawCracks(p, broken);
  // shards
  for (const g of shards) {
    const { dir, home, spin, tip, delay } = g.userData;
    const k = ss(T.crack + 0.05 + delay, T.crack + 0.6 + delay, t), sink = ss(T.crack + 0.25, 5.2, t);
    g.visible = t < 6.5;
    g.position.set(home.x + dir.x * 1.2 * sink - dir.x * 0.25 * k, -0.25 * k - 3.2 * sink * sink, home.z + dir.z * 1.2 * sink - dir.z * 0.25 * k);
    const axis = v3.set(-dir.z, 0, dir.x); g.quaternion.setFromAxisAngle(axis, -tip * k - sink * 1.2); g.rotateY(spin * k);
  }
  chunks.forEach(m => { m.visible = t > 6.0; m.position.y = 0.02 + 0.02 * Math.sin(t * 1.6 + m.userData.ph); m.rotation.z = 0.08 * Math.sin(t * 1.2 + m.userData.ph); });
  waterTop.visible = waterUnder.visible = broken;

  // camera
  const c = cameraAt(t);
  camera.position.copy(c.pos);
  if (c.quat) camera.quaternion.copy(c.quat); else camera.rotation.set(c.pitch, c.yaw, c.roll, 'YXZ');
  const under = camera.position.y < -0.02;
  scene.fog.color.copy(under ? FOG_WATER : FOG_AIR); scene.fog.near = under ? 0.5 : 25; scene.fog.far = under ? 9 : 300;
  renderer.setClearColor(under ? FOG_WATER : FOG_AIR);
  sky.visible = true; shaft.visible = under; ambWater.intensity = under ? 1.2 : 0; hemi.intensity = under ? 0.5 : 1.25;
  snow.visible = !under;
  $('tint').style.opacity = under ? 1 : 0;

  // snow around the camera
  const pos = snowGeo.attributes.position.array, box = 16;
  for (let i = 0; i < SNOW_N; i++) {
    const bx = snowBase[i * 4], by = snowBase[i * 4 + 1], bz = snowBase[i * 4 + 2], sp = snowBase[i * 4 + 3];
    const wx = ((bx * box + t * 0.6 * sp + Math.sin(t * sp + i) * 0.2 - camera.position.x) % box + box) % box - box / 2;
    const wy = ((by * 8 - t * 0.7 * sp) % 8 + 8) % 8;
    const wz = ((bz * box + t * 0.2 - camera.position.z) % box + box) % box - box / 2;
    pos[i * 3] = camera.position.x + wx; pos[i * 3 + 1] = wy - 0.5 + Math.max(camera.position.y - 2, 0); pos[i * 3 + 2] = camera.position.z + wz;
  }
  snowGeo.attributes.position.needsUpdate = true;

  // bubbles
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  bubData.forEach((b, i) => {
    const age = t - b.t0; let s = 0;
    if (age > 0 && t < 7.2) {
      const y0 = b.y0 ?? (cameraAt(b.t0).pos.y + 0.15);
      const y = y0 + age * b.v; if (y < -0.03) { s = b.s * (1 + 0.15 * Math.sin(age * 20 + b.w));
        P.set(HOLE.x + b.x + 0.05 * Math.sin(age * 4 + b.w), y, HOLE.y + 0.1 + b.z); }
    }
    M.compose(P, q, S.set(s, s, s)); bubbles.setMatrixAt(i, M);
  });
  bubbles.instanceMatrix.needsUpdate = true;
  // droplets
  dropData.forEach((d, i) => {
    const a = t - d.t0; let s = 0;
    if (a > 0 && a < 0.7) { s = d.s; const base = cameraAt(d.t0).pos;
      P.set(base.x + d.side * 0.45 + d.vx * a, 0.05 + d.vy * a - 4.9 * a * a, base.z - 0.4 + d.vz * a); if (P.y < 0) s = 0; }
    M.compose(P, q, S.set(s, s, s)); drops.setMatrixAt(i, M);
  });
  drops.instanceMatrix.needsUpdate = true;
  // ripples around you while at the surface
  ripples.forEach((m, i) => {
    const per = 1.6, a = ((t - T.surface + i * per / 4) % per) / per; const on = t > T.surface && t < T.roll && !under;
    m.visible = on; m.position.x = camera.position.x; m.position.z = clamp(camera.position.z, -1.9, 0.9);
    const r = 0.25 + a * 1.1; m.scale.set(r, r, 1); m.material.opacity = 0.35 * (1 - a);
  });
  // breath puffs
  puffs.forEach((sp, i) => {
    let best = -1; for (const b of BREATHS) if (t >= b && t - b < 1.4) best = b;
    const a = best < 0 ? -1 : (t - best) / 1.4; const use = i === 0 && a >= 0;
    sp.visible = use; if (!use) return;
    sp.position.set(0.05 * Math.sin(best * 3), -0.12 + a * 0.12, -0.45 - a * 0.25); const s = 0.12 + a * 0.4; sp.scale.set(s, s, 1);
    sp.material.opacity = 0.35 * Math.sin(Math.min(a * 1.2, 1) * Math.PI);
  });
  // arms on the ice edge
  const armIn = ss(T.arms, T.arms + 0.55, t), armOut = ss(17.0, 17.3, t);
  arms.visible = armIn > 0 && armOut < 1;
  if (arms.visible) {
    const kickAmt = ss(T.kick, T.kick + 0.2, t) * (1 - ss(16.6, 16.85, t));
    const pull = sss(T.pull, 17.5, t);
    [armL, armR].forEach(a => {
      const s = a.userData.side;
      const ex = camera.position.x + s * 0.3, ez = lerp(0.95, 1.2, armIn) + 0.06 * kickAmt * Math.sin((t - T.kick) * 8 + s);
      a.position.set(ex, lerp(-0.25, ICE_TOP + 0.075, armIn) - armOut * 0.5, ez);
      a.rotation.set(lerp(-1.2, 0, armIn) - pull * 0.4, -s * 0.18, s * 0.05);
    });
  }
  figure.visible = t > T.crane + 0.6;

  // overlays
  const sub = SUBS.find(s => t >= s[0] && t < s[1]); const html = sub ? fmt(sub[2]) : '';
  if (html !== lastSub) { subEl.innerHTML = html; lastSub = html; }
  subEl.style.opacity = t < T.end ? 1 : 0;
  let lab = LABELS[0][1]; for (const [ts, l] of LABELS) if (t >= ts) lab = l;
  if (lab !== lastLabel) { labelEl.textContent = lab; lastLabel = lab; }
  const bpm = bpmAt(t); bpmEl.textContent = Math.round(bpm);
  const beatPhase = (t * bpm / 60) % 1; heartEl.style.transform = `scale(${1 + 0.25 * Math.exp(-beatPhase * 8)})`;
  $('flash').style.opacity = Math.max(0.9 * Math.exp(-(t - T.crack) * 10) * (t >= T.crack ? 1 : 0), 0.7 * Math.exp(-(t - 2.95) * 6) * (t >= 2.95 ? 1 : 0),
    0.5 * Math.exp(-(t - T.surface - 0.25) * 6) * (t >= T.surface + 0.25 ? 1 : 0));
  $('end').style.opacity = ss(T.end, T.end + 0.5, t);
  $('hud').style.opacity = 1 - ss(T.end, T.end + 0.3, t);
  $('title').style.opacity = 1 - ss(T.end, T.end + 0.3, t);

  renderer.render(scene, camera);
}

// ---------- playback ----------
let audioCtx = null, startAt = 0, playing = false;
async function loadVoice(ctx) {
  const res = await fetch('./audio/voice.mp3'); return ctx.decodeAudioData(await res.arrayBuffer());
}
async function play() {
  if (audioCtx) await audioCtx.close();
  audioCtx = new AudioContext();
  const voice = await loadVoice(audioCtx);
  startAt = audioCtx.currentTime + 0.15;
  buildAudio(audioCtx, audioCtx.destination, voice, startAt);
  playing = true;
}
function loop() {
  const t = playing ? audioCtx.currentTime - startAt : 0;
  renderAt(Math.max(t, 0));
  if (playing && t > DUR) playing = false;
  requestAnimationFrame(loop);
}

if (RENDER_MODE) {
  // used by render.mjs: draw any frame, and render the full sound mix offline
  window.renderAt = renderAt;
  window.renderAudio = async () => {
    const sr = 48000, ctx = new OfflineAudioContext(2, Math.ceil(sr * DUR), sr);
    const res = await fetch('./audio/voice.mp3'); const voice = await ctx.decodeAudioData(await res.arrayBuffer());
    buildAudio(ctx, ctx.destination, voice, 0);
    const buf = await ctx.startRendering();
    return wavBase64(buf);
  };
  renderAt(0);
  window.ready = true;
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
