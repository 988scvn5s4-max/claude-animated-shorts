// KFZ KRÜGER – the set: workshop hall, office booth, yard, gate, street, houses, cars, lift.
// Hall interior: x -6..6, z -4..4, open roll door at z=+4 (x -3.4..3.4). Yard to z=16.5, gate at z=16.8.
import * as THREE from 'three';
import { mat } from './cast.js';

function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function box(w, h, d, m, x, y, z, parent) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z);
  o.castShadow = true; o.receiveShadow = true; if (parent) parent.add(o); return o;
}

// ------------------------------------------------------------------ textures
const T = {};
function makeTextures() {
  T.concrete = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#9c9a95'; g.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() > .5 ? 255 : 0},${r() > .5 ? 255 : 0},${r() > .5 ? 255 : 0},0.03)`; g.fillRect(r() * w, r() * h, 3, 3); }
    for (let i = 0; i < 14; i++) {
      const x = r() * w, y = r() * h, rad = 10 + r() * 45;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(25,22,18,0.55)'); gr.addColorStop(1, 'rgba(25,22,18,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rad, rad * 0.7, r() * 3, 0, 7); g.fill();
    }
    g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
  }, 4, 3);
  T.asphalt = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#6d6d6f'; g.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let i = 0; i < 16000; i++) { const v = 80 + r() * 70; g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.fillRect(r() * w, r() * h, 2, 2); }
  }, 6, 6);
  T.paving = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#b3aea6'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8e8981'; g.lineWidth = 3;
    for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); }
  }, 8, 8);
  T.brick = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#a8553f'; g.fillRect(0, 0, w, h);
    const r = rng(9);
    for (let y = 0; y < h; y += 16) for (let x = ((y / 16) % 2) * 16 - 16; x < w; x += 32) {
      const v = r() * 30 - 15; g.fillStyle = `rgb(${168 + v},${86 + v / 2},${62 + v / 3})`; g.fillRect(x + 1, y + 1, 30, 14);
    }
  }, 4, 2);
  T.wall = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#e8e2d2'; g.fillRect(0, 0, w, h);
    const r = rng(12);
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.04})`; g.fillRect(r() * w, r() * h, 3, 3); }
    const gr = g.createLinearGradient(0, h, 0, h * 0.7); gr.addColorStop(0, 'rgba(60,50,40,0.35)'); gr.addColorStop(1, 'rgba(60,50,40,0)');
    g.fillStyle = gr; g.fillRect(0, h * 0.7, w, h * 0.3);
  }, 3, 1);
  T.grass = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#5f9a3c'; g.fillRect(0, 0, w, h);
    const r = rng(15);
    for (let i = 0; i < 6000; i++) { g.fillStyle = r() > .5 ? 'rgba(40,90,25,0.5)' : 'rgba(140,190,80,0.4)'; g.fillRect(r() * w, r() * h, 2, 3); }
  }, 10, 10);
  T.roof = tex(128, 128, (g, w, h) => {
    g.fillStyle = '#b4492f'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8a3320'; g.lineWidth = 3;
    for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  }, 4, 4);
  T.sign = tex(1024, 192, (g, w, h) => {
    g.fillStyle = '#f6d21b'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1b1b1b'; g.fillRect(0, h - 16, w, 16); g.fillRect(0, 0, w, 10);
    g.font = '900 112px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('KFZ KRÜGER', w / 2, h * 0.43);
    g.font = '700 34px Inter, sans-serif'; g.fillText('MEISTERBETRIEB SEIT 1991 · ALLE MARKEN', w / 2, h * 0.82);
  });
  T.pegboard = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#c9b48a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#8a7656'; for (let y = 8; y < h; y += 16) for (let x = 8; x < w; x += 16) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
  }, 2, 1);
  T.plateGolf = plateTex('B-KR 911');
  T.plateCorsa = plateTex('B-MP 2014');
  T.poster = tex(256, 340, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#d32020'; g.fillRect(0, 0, w, 70);
    g.fillStyle = '#fff'; g.font = '900 44px Inter'; g.textAlign = 'center'; g.fillText('RAUCHEN', w / 2, 50);
    g.fillStyle = '#d32020'; g.font = '900 40px Inter'; g.fillText('VERBOTEN', w / 2, 125);
    g.lineWidth = 18; g.strokeStyle = '#d32020'; g.beginPath(); g.arc(w / 2, 240, 70, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(w / 2 - 50, 190); g.lineTo(w / 2 + 50, 290); g.stroke();
    g.fillStyle = '#333'; g.fillRect(w / 2 - 55, 232, 110, 16);
  });
}
function plateTex(txt) {
  return tex(256, 56, (g, w, h) => {
    g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = '#1f3fa6'; g.fillRect(4, 4, 26, h - 8);
    g.fillStyle = '#111'; g.font = '700 40px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2 + 12, h / 2 + 2);
  });
}

// ------------------------------------------------------------------ car
export function buildCar(kind) {
  const color = kind === 'golf' ? '#2f7d43' : '#f2c230';
  const car = new THREE.Group(); car.name = kind;
  const body = new THREE.Group(); car.add(body);
  const paint = mat(color, { roughness: 0.45, metalness: 0.1 });
  const dark = mat('#222', { roughness: 0.6 });
  const glass = new THREE.MeshStandardMaterial({ color: '#7fa6c4', roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.14, depthWrite: false });
  const L = kind === 'golf' ? 4.1 : 3.9, Wd = 1.75;
  // lower body
  box(Wd, 0.55, L, paint, 0, 0.62, 0, body);
  box(Wd * 1.01, 0.12, L * 0.99, dark, 0, 0.36, 0, body); // sills/bumper strip
  // bonnet slope
  const bonnet = box(Wd * 0.98, 0.08, 1.15, paint, 0, 0.92, L / 2 - 0.62, body); bonnet.rotation.x = 0.08; bonnet.name = 'bonnet';
  // cabin with sloped glass: build from a shape extruded along x
  const sh = new THREE.Shape();
  const zf = L / 2 - 1.2, zb = -L / 2 + 0.25;
  sh.moveTo(zb, 0.9); sh.lineTo(zf, 0.9); sh.lineTo(zf - 0.65, 1.5); sh.lineTo(zb + 0.18, 1.5); sh.lineTo(zb, 0.9);
  const cabGeo = new THREE.ExtrudeGeometry(sh, { depth: Wd * 0.88, bevelEnabled: false });
  cabGeo.rotateY(-Math.PI / 2); cabGeo.translate(Wd * 0.44, 0, 0);
  // rotateY(-90°) maps shape-x -> z? (x,y,z)->(z?..) make sure: after rotateY(-pi/2): x' = -z, z' = x
  const cab = new THREE.Mesh(cabGeo, glass); cab.castShadow = false; body.add(cab); cab.name = 'cabin';
  // pillars + roof (roof separate so it can fly off)
  const roof = new THREE.Group(); roof.name = 'roof'; body.add(roof);
  box(Wd * 0.9, 0.06, (zf - 0.65) - (zb + 0.18) + 0.1, paint, 0, 1.53, ((zf - 0.65) + (zb + 0.18)) / 2, roof);
  for (const s of [-1, 1]) {
    const pa = box(0.06, 0.72, 0.07, paint, s * Wd * 0.44, 1.2, zf - 0.33, roof); pa.rotation.x = -0.82;
    box(0.06, 0.62, 0.12, paint, s * Wd * 0.44, 1.2, zb + 0.1, roof);
    box(0.05, 0.62, 0.08, paint, s * Wd * 0.445, 1.2, (zf + zb) / 2 - 0.1, roof);
  }
  // wheels
  const wheels = [];
  const tyre = mat('#1a1a1a', { roughness: 0.9 }), rim = mat('#b8bcc2', { metalness: 0.6, roughness: 0.35 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(sx * (Wd / 2 - 0.05), 0.33, sz * (L / 2 - 0.75));
    const tg = new THREE.CylinderGeometry(0.33, 0.33, 0.24, 20); tg.rotateZ(Math.PI / 2);
    const t = new THREE.Mesh(tg, tyre); t.castShadow = true; w.add(t);
    const rg = new THREE.CylinderGeometry(0.19, 0.19, 0.25, 6); rg.rotateZ(Math.PI / 2);
    const r = new THREE.Mesh(rg, rim); w.add(r);
    car.add(w); wheels.push(w);
  }
  // lights, grille, plates, exhaust
  const hl = new THREE.MeshStandardMaterial({ color: '#fffbe0', emissive: '#fff4c0', emissiveIntensity: 0.4 });
  const tl = new THREE.MeshStandardMaterial({ color: '#c0171f', emissive: '#a00', emissiveIntensity: 0.3 });
  for (const s of [-1, 1]) {
    box(0.32, 0.14, 0.04, hl, s * 0.6, 0.76, L / 2 + 0.005, body);
    box(0.28, 0.16, 0.04, tl, s * 0.66, 0.78, -L / 2 - 0.005, body);
    const mirror = box(0.06, 0.09, 0.16, paint, s * (Wd / 2 + 0.05), 1.0, zf - 0.15, body);
  }
  box(0.7, 0.13, 0.04, dark, 0, 0.74, L / 2 + 0.01, body);
  const pf = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.115), new THREE.MeshStandardMaterial({ map: kind === 'golf' ? T.plateGolf : T.plateCorsa }));
  pf.position.set(0, 0.52, L / 2 + 0.035); body.add(pf);
  const pb = pf.clone(); pb.position.set(0, 0.58, -L / 2 - 0.035); pb.rotation.y = Math.PI; body.add(pb);
  const exg = new THREE.CylinderGeometry(0.04, 0.04, 0.25, 10); exg.rotateX(Math.PI / 2);
  const ex = new THREE.Mesh(exg, mat('#555', { metalness: 0.7, roughness: 0.4 })); ex.position.set(0.5, 0.3, -L / 2 - 0.05); body.add(ex);
  // engine bay (visible with the bonnet open) + caps
  const bay = new THREE.Group(); bay.name = 'bay'; bay.visible = false; body.add(bay);
  box(1.0, 0.2, 0.7, mat('#3b3b3d', { metalness: 0.4 }), 0, 0.85, L / 2 - 0.62, bay);
  const wash = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 14), mat('#2d7be0')); wash.position.set(0.6, 0.97, L / 2 - 0.35); bay.add(wash);
  const oil = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 14), mat('#f2c230')); oil.position.set(-0.15, 0.98, L / 2 - 0.62); bay.add(oil);
  // oily windscreen smear (ep1)
  const smear = new THREE.Mesh(new THREE.PlaneGeometry(Wd * 0.8, 0.7), new THREE.MeshStandardMaterial({
    map: tex(256, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h); const r = rng(21);
      for (let i = 0; i < 30; i++) { const x = r() * w, y = r() * h, rad = 20 + r() * 40;
        const gr = g.createRadialGradient(x, y, 0, x, y, rad);
        gr.addColorStop(0, 'rgba(90,60,20,0.75)'); gr.addColorStop(0.6, 'rgba(150,110,40,0.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rad * 1.6, rad * 0.6, 0, 0, 7); g.fill(); }
      // wiper arcs
      g.strokeStyle = 'rgba(70,45,15,0.7)'; g.lineWidth = 6;
      for (const cx of [70, 186]) { g.beginPath(); g.arc(cx, 250, 110, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    }), transparent: true, roughness: 0.15, metalness: 0.3, depthWrite: false }));
  smear.name = 'smear'; smear.visible = false;
  smear.position.set(0, 1.22, zf - 0.32); smear.rotation.x = -0.82 - Math.PI / 2 + Math.PI; smear.rotation.x = -(Math.PI / 2 - 0.82);
  body.add(smear);
  car.traverse(o => { if (o.isMesh && o.material !== glass) { o.castShadow = true; o.receiveShadow = true; } });
  car.userData = { wheels, body, roof, L, Wd, exhaust: new THREE.Vector3(0.5, 0.3, -L / 2 - 0.2), seat: new THREE.Vector3(0.38, 0.55, -0.15), zf, zb };
  return car;
}

// ------------------------------------------------------------------ lift (two-post)
function buildLift() {
  const lift = new THREE.Group();
  const red = mat('#c6262b', { roughness: 0.5 }), grey = mat('#7b7f86', { metalness: 0.5, roughness: 0.4 });
  const posts = [];
  for (const s of [-1, 1]) {
    const p = box(0.32, 3.6, 0.32, red, s * 1.45, 1.8, 0, lift); posts.push(p);
    box(0.36, 0.08, 0.36, grey, s * 1.45, 0.04, 0, lift);
  }
  box(3.25, 0.18, 0.25, red, 0, 3.55, 0, lift); // top beam
  // carriages with arms (move with lift height)
  const car = new THREE.Group(); lift.add(car);
  for (const s of [-1, 1]) {
    box(0.4, 0.3, 0.4, grey, s * 1.45, 0.25, 0, car);
    for (const z of [-1, 1]) {
      const arm = box(1.1, 0.08, 0.12, grey, s * 0.95, 0.12, z * 0.6, car); arm.rotation.y = s * z * 0.35;
      const pad = box(0.16, 0.06, 0.16, mat('#222'), s * 0.55, 0.18, z * 0.85, car);
    }
  }
  // control panel on the right post
  const panel = new THREE.Group(); panel.position.set(1.45 + 0.17, 1.35, 0.1); lift.add(panel);
  box(0.03, 0.42, 0.26, mat('#e3e3e0'), 0, 0, 0, panel);
  const bg = new THREE.MeshStandardMaterial({ color: '#1fb83a', emissive: '#0a5' , emissiveIntensity: 0.4 });
  const br = new THREE.MeshStandardMaterial({ color: '#e0201c', emissive: '#900', emissiveIntensity: 0.4 });
  const cg = new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16); cg.rotateZ(Math.PI / 2);
  const green = new THREE.Mesh(cg, bg); green.position.set(0.03, 0.09, 0); panel.add(green);
  const redB = new THREE.Mesh(cg, br); redB.position.set(0.03, -0.07, 0); panel.add(redB);
  lift.userData = { carriage: car, panel, green, red: redB, posts };
  return lift;
}

// ------------------------------------------------------------------ props
function tyreStack(n, x, z, parent) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const tg = new THREE.TorusGeometry(0.3, 0.12, 10, 22); tg.rotateX(Math.PI / 2);
  for (let i = 0; i < n; i++) { const t = new THREE.Mesh(tg, mat('#1d1d1d', { roughness: 0.95 })); t.position.y = 0.12 + i * 0.24; t.rotation.y = i; t.castShadow = t.receiveShadow = true; g.add(t); }
  return g;
}
function drum(x, z, color, parent) {
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 18), mat(color, { roughness: 0.5, metalness: 0.3 }));
  d.position.set(x, 0.45, z); d.castShadow = d.receiveShadow = true; parent.add(d);
  for (const y of [0.25, 0.65]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.015, 6, 20), mat('#333')); r.rotation.x = Math.PI / 2; r.position.set(x, y, z); parent.add(r); }
}
function tree(x, z, s, parent) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.16 * s, 2.2 * s, 7), mat('#6b4a2e')); trunk.position.y = 1.1 * s; g.add(trunk);
  const leaf = mat('#4f8d34', { flatShading: true, roughness: 0.9 });
  for (const [dx, dy, dz, r] of [[0, 3.0, 0, 1.3], [0.7, 2.5, 0.2, 0.9], [-0.6, 2.6, -0.3, 1.0], [0.1, 3.7, -0.1, 0.8]]) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), leaf); b.position.set(dx * s, dy * s, dz * s); g.add(b);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
}
function house(x, z, w, d, h, wallColor, rot, parent) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  box(w, h, d, mat(wallColor), 0, h / 2, 0, g);
  const roofM = new THREE.MeshStandardMaterial({ map: T.roof, roughness: 0.8 });
  const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.3, 0); sh.lineTo(w / 2 + 0.3, 0); sh.lineTo(0, h * 0.55); sh.lineTo(-w / 2 - 0.3, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.4, bevelEnabled: false }); rg.translate(0, h, -d / 2 - 0.2);
  const roof = new THREE.Mesh(rg, roofM); roof.castShadow = true; g.add(roof);
  const win = mat('#33506b', { roughness: 0.2 }), frame = mat('#f3f3f3');
  for (const wx of [-w * 0.28, w * 0.28]) for (const wy of [h * 0.3, h * 0.72]) {
    box(0.85, 0.95, 0.05, frame, wx, wy, d / 2 + 0.01, g); box(0.7, 0.8, 0.06, win, wx, wy, d / 2 + 0.02, g);
  }
  box(0.9, 1.9, 0.06, mat('#5a3b26'), 0, 0.95, d / 2 + 0.02, g);
}

// ------------------------------------------------------------------ build the set
export function buildWorld(scene) {
  makeTextures();
  const W = { cars: {}, anchors: {} };
  const root = new THREE.Group(); scene.add(root); W.root = root;

  // ground: hall floor, yard asphalt, sidewalk, grass, street
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), new THREE.MeshStandardMaterial({ map: T.concrete, roughness: 0.85 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(16, 13), new THREE.MeshStandardMaterial({ map: T.asphalt, roughness: 0.95 }));
  yard.rotation.x = -Math.PI / 2; yard.position.set(0, -0.005, 10.5); yard.receiveShadow = true; root.add(yard);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(80, 3), new THREE.MeshStandardMaterial({ map: T.paving, roughness: 0.9 }));
  walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.02, 18.6); walk.receiveShadow = true; root.add(walk);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(80, 8), new THREE.MeshStandardMaterial({ map: T.asphalt, roughness: 0.95 }));
  street.rotation.x = -Math.PI / 2; street.position.set(0, -0.01, 24); street.receiveShadow = true; root.add(street);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ map: T.grass, roughness: 1 }));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; grass.receiveShadow = true; root.add(grass);
  for (let x = -38; x < 40; x += 4) box(2, 0.02, 0.15, mat('#f2f2f2'), x, 0.005, 24, root);

  // hall walls
  const wallM = new THREE.MeshStandardMaterial({ map: T.wall, roughness: 0.9 });
  const brickM = new THREE.MeshStandardMaterial({ map: T.brick, roughness: 0.9 });
  const HH = 4.6;
  box(12.4, HH, 0.3, wallM, 0, HH / 2, -4.15, root);                 // back
  box(0.3, HH, 8.6, wallM, -6.15, HH / 2, 0, root);                  // left
  box(0.3, HH, 8.6, wallM, 6.15, HH / 2, 0, root);                   // right
  // front wall with door opening x -3.4..3.4, outside brick
  box(2.8, HH, 0.3, brickM, -4.9, HH / 2, 4.15, root);
  box(2.8, HH, 0.3, brickM, 4.9, HH / 2, 4.15, root);
  box(6.8, 0.9, 0.3, brickM, 0, HH - 0.45, 4.15, root);
  // roll door rolled up + rails
  const drM = mat('#9aa3ab', { metalness: 0.4, roughness: 0.5 });
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 6.9, 16), drM); roll.rotation.z = Math.PI / 2; roll.position.set(0, HH - 0.55, 3.9); root.add(roll);
  for (const s of [-1, 1]) box(0.1, HH - 0.9, 0.12, drM, s * 3.42, (HH - 0.9) / 2, 4.0, root);
  // roof (doesn't cast shadow so the sun lights the hall like the reference)
  const roof = box(12.8, 0.25, 9, mat('#5d5f63'), 0, HH + 0.12, 0, root); roof.castShadow = false;
  // sign over the door
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.2), new THREE.MeshStandardMaterial({ map: T.sign, roughness: 0.6, emissive: '#ffffff', emissiveMap: T.sign, emissiveIntensity: 0.15 }));
  sign.position.set(0, HH + 0.95, 4.32); root.add(sign);
  box(6.6, 1.35, 0.12, mat('#1b1b1b'), 0, HH + 0.95, 4.25, root);
  // ceiling lights
  for (const x of [-3, 0, 3]) {
    const tube = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 2.4), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffffff', emissiveIntensity: 1.2 }));
    tube.position.set(x, HH - 0.2, 0); root.add(tube);
  }

  // back wall: pegboard with tools, shelf, workbench, toolbox, poster
  const peg = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.6), new THREE.MeshStandardMaterial({ map: T.pegboard })); peg.position.set(1.5, 2.0, -3.99); root.add(peg);
  const toolM = mat('#5c6168', { metalness: 0.6, roughness: 0.4 });
  for (let i = 0; i < 9; i++) { const t = box(0.05, 0.35 + (i % 3) * 0.1, 0.03, i % 4 === 0 ? mat('#d23a2a') : toolM, -0.2 + i * 0.4, 2.1, -3.95, root); t.rotation.z = (i % 2 ? 0.2 : -0.15); }
  box(3.0, 0.1, 0.9, mat('#7a5232'), 1.5, 0.95, -3.55, root);           // bench top
  for (const x of [0.15, 2.85]) box(0.1, 0.95, 0.8, mat('#3b3b3b'), x, 0.47, -3.55, root);
  box(0.6, 0.3, 0.4, mat('#2c5fb4'), 0.9, 1.15, -3.5, root);             // parts box
  const tb = new THREE.Group(); tb.position.set(4.6, 0, -3.5); root.add(tb); // red tool cabinet
  box(1.1, 1.1, 0.6, mat('#c9282d', { roughness: 0.45 }), 0, 0.6, 0, tb);
  for (let i = 0; i < 4; i++) box(1.0, 0.02, 0.02, mat('#eee'), 0, 0.3 + i * 0.25, 0.31, tb);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.0), new THREE.MeshStandardMaterial({ map: T.poster })); poster.position.set(-2.0, 2.2, -3.99); root.add(poster);
  // shelf on right wall with oil cans
  box(0.5, 0.05, 3, mat('#7a5232'), 5.75, 1.7, 0.5, root); box(0.5, 0.05, 3, mat('#7a5232'), 5.75, 2.3, 0.5, root);
  for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.26, 10), mat(['#d6a21e', '#1e5fbf', '#c62c2c', '#2f8a3e'][i % 4])); c.position.set(5.7, 1.86 + (i > 3 ? 0.6 : 0), -0.6 + (i % 4) * 0.65); root.add(c); }
  tyreStack(5, 5.2, 3.2, root); tyreStack(3, 4.4, 3.4, root); tyreStack(4, -5.4, 3.3, root);
  drum(5.4, -2.2, '#1e5fbf', root); drum(4.8, -1.6, '#c62c2c', root);
  // jack + oil pan + creeper
  box(0.5, 0.15, 0.9, mat('#c9282d'), 2.6, 0.08, 2.6, root);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 0.12, 18), mat('#2a2a2a', { metalness: 0.5 })); pan.position.set(-0.6, 0.06, -1.2); root.add(pan);

  // office booth (left back corner): walls with a big open window toward the hall
  const off = new THREE.Group(); root.add(off);
  const offM = mat('#d9d3c3');
  box(2.4, 1.05, 0.12, offM, -4.95, 0.52, 0.0, off);   // front wall low part (z=0)
  box(2.4, 0.6, 0.12, offM, -4.95, 2.6, 0.0, off);      // above window
  box(0.12, HH - 1.7, 0.12, offM, -3.8, 1.45, 0.0, off);
  box(0.12, 2.9, 4.1, offM, -3.75, 1.45, -2.05, off);   // side wall
  box(2.4, 0.12, 4.1, offM, -4.95, 2.95, -2.05, off);   // booth roof
  box(2.4, 0.06, 0.35, mat('#8a6a46'), -4.95, 1.08, 0.08, off); // counter
  const winFrame = mat('#ffffff');
  box(2.4, 0.06, 0.14, winFrame, -4.95, 2.3, 0.0, off);
  const deskLamp = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.18, 12), mat('#2e7d4f')); deskLamp.position.set(-5.6, 1.25, -0.3); off.add(deskLamp);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.11, 12), mat('#ffffff')); mug.position.set(-4.3, 1.17, 0.05); off.add(mug);
  const ofSign = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.25), new THREE.MeshStandardMaterial({ map: tex(256, 64, (g, w, h) => { g.fillStyle = '#1f3fa6'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 40px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BÜRO / KASSE', w / 2, h / 2 + 2); }) }));
  ofSign.position.set(-4.95, 2.6, 0.07); off.add(ofSign);
  const calendar = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.65), mat('#f0e6c8')); calendar.position.set(-5.5, 1.85, -3.97); off.add(calendar);

  // lift + cars
  const lift = buildLift(); root.add(lift); W.lift = lift;

  // yard: fence, gate, houses, trees, street lamps
  const fenceM = mat('#4f5459', { metalness: 0.5, roughness: 0.5 });
  const gate = new THREE.Group(); gate.position.set(0, 0, 16.8); root.add(gate); W.gate = gate;
  const gateL = new THREE.Group(); gateL.position.x = -3.2; gate.add(gateL);
  const gateR = new THREE.Group(); gateR.position.x = 3.2; gate.add(gateR);
  for (const [g, s] of [[gateL, 1], [gateR, -1]]) {
    box(3.2, 0.08, 0.08, fenceM, s * 1.6, 1.55, 0, g); box(3.2, 0.08, 0.08, fenceM, s * 1.6, 0.25, 0, g);
    for (let i = 0; i <= 12; i++) box(0.04, 1.4, 0.04, fenceM, s * i * 0.265, 0.9, 0, g);
  }
  W.gateL = gateL; W.gateR = gateR;
  for (const s of [-1, 1]) {
    box(0.2, 1.9, 0.2, mat('#2d3135'), s * 3.3, 0.95, 16.8, root);
    for (let x = 3.6; x < 14; x += 0.3) box(0.04, 1.3, 0.04, fenceM, s * x, 0.65, 16.8, root);
    box(10.5, 0.06, 0.06, fenceM, s * 8.8, 1.25, 16.8, root);
  }
  // hedge left/right of yard
  for (const s of [-1, 1]) { const hdg = box(0.9, 1.3, 12, mat('#3f7a2d', { roughness: 1 }), s * 8.2, 0.65, 10.5, root); }
  house(-10, 31, 8, 7, 6, '#e9dcc0', 0, root); house(2, 31.5, 9, 7, 6.6, '#cfdbe4', 0, root);
  house(13, 31, 8, 7, 5.6, '#efe6cf', 0, root); house(-21, 30.5, 8, 7, 6.2, '#e6c9a8', 0, root); house(23, 30.5, 7, 7, 6, '#d7e0c8', 0, root);
  house(-14, 4, 8, 9, 6.5, '#efe4cc', Math.PI / 2, root); house(15, 2, 8, 9, 6, '#e8d8be', -Math.PI / 2, root);
  for (const [x, z, s] of [[-7.5, 19.5, 1], [7.4, 19.8, 1.1], [-17, 20, 1.2], [17, 20.5, 1], [-11, 13, 1.3], [11, 12, 1.2], [-4, 28, 1], [8, 28, 1.1]]) tree(x, z, s, root);
  for (const x of [-12, 12]) { box(0.1, 4.5, 0.1, mat('#555'), x, 2.25, 19.9, root); box(0.7, 0.1, 0.25, mat('#ddd'), x - 0.3, 4.5, 19.9, root); }
  // parked car on the street + van in yard
  const parked = buildCar('golf'); parked.position.set(-9, 0, 22.5); parked.rotation.y = Math.PI / 2;
  parked.userData.body.children[0].material = mat('#b9babd', { roughness: 0.45 }); root.add(parked);
  const van = new THREE.Group(); van.position.set(-5.4, 0, 9.5); root.add(van);
  box(2.0, 2.0, 4.8, mat('#f4f4f2', { roughness: 0.5 }), 0, 1.35, 0, van);
  box(1.9, 1.1, 0.5, mat('#33506b', { roughness: 0.2 }), 0, 1.75, 2.42, van);
  const vsign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.8), new THREE.MeshStandardMaterial({ map: T.sign })); vsign.position.set(1.01, 1.5, -0.3); vsign.rotation.y = Math.PI / 2; van.add(vsign);
  for (const sx of [-1, 1]) for (const sz of [-1.6, 1.6]) { const tg = new THREE.CylinderGeometry(0.36, 0.36, 0.25, 18); tg.rotateZ(Math.PI / 2); const t = new THREE.Mesh(tg, mat('#1a1a1a')); t.position.set(sx * 0.95, 0.36, sz); van.add(t); }
  van.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // ladder (ep2)
  const ladder = new THREE.Group(); ladder.visible = false; root.add(ladder); W.ladder = ladder;
  const lm = mat('#c9cdd2', { metalness: 0.6, roughness: 0.35 });
  for (const s of [-1, 1]) { const r = box(0.06, 2.9, 0.06, lm, s * 0.25, 1.45, 0, ladder); }
  for (let i = 0; i < 9; i++) box(0.5, 0.04, 0.05, lm, 0, 0.3 + i * 0.3, 0, ladder);
  ladder.rotation.x = -0.18;

  root.traverse(o => { if (o.isMesh && o.castShadow === undefined) o.castShadow = true; });
  return W;
}
