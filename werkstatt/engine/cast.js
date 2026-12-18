// KFZ KRÜGER – the cast. THE fixed look of every character, for every episode.
// Never change a character's look here for one episode; add outfits as options instead.
import * as THREE from 'three';

// ---------------------------------------------------------------- materials / textures
const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0, flatShading: false, ...opts }));
  }
  return matCache.get(key);
}

function canvasTex(w, h, draw, repeat = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);
  t.anisotropy = 4;
  return t;
}
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// stained work fabric: base colour + grease blotches
function stainedTex(base, stain, seed, n = 26) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const r = rng(seed);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 2, 2); }
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, rad = 4 + r() * 18;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, stain); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
  });
}
function leopardTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#d9a35a'; g.fillRect(0, 0, w, h);
    const r = rng(7);
    for (let i = 0; i < 70; i++) {
      const x = r() * w, y = r() * h, s = 6 + r() * 8;
      g.fillStyle = '#5a3416'; g.beginPath(); g.ellipse(x, y, s, s * 0.8, r() * 3, 0, 7); g.fill();
      g.fillStyle = '#c0843c'; g.beginPath(); g.ellipse(x, y, s * 0.5, s * 0.4, r() * 3, 0, 7); g.fill();
    }
  }, 2);
}
function checkTex(a, b) {
  return canvasTex(64, 64, (g, w, h) => {
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    g.fillStyle = b;
    for (let i = 0; i < 64; i += 16) { g.fillRect(i, 0, 5, h); g.fillRect(0, i, w, 5); }
  }, 3);
}
function stubbleTex(skin, dark, seed) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = skin; g.fillRect(0, 0, w, h);
    const r = rng(seed);
    // stubble only on the lower half of the sphere UV (chin/cheeks)
    for (let i = 0; i < 1400; i++) {
      const x = w * (0.1 + r() * 0.3), y = h * (0.56 + r() * 0.22);
      g.fillStyle = dark; g.globalAlpha = 0.25 + r() * 0.3; g.fillRect(x, y, 1.6, 1.6);
    }
    g.globalAlpha = 1;
  });
}

const SKIN = { kalle: '#e9b394', dennis: '#e4ad8a', gisela: '#f0c2a6', manne: '#e6b597', mandy: '#f2c6ab' };

// ---------------------------------------------------------------- geometry helpers
const sph = (r, ws = 28, hs = 20) => new THREE.SphereGeometry(r, ws, hs);
function rbox(w, h, d, r = 0.04) {
  // rounded-ish box: box with bevel via scaling a high-seg box isn't cheap; use simple box + edge spheres look
  const g = new THREE.BoxGeometry(w, h, d, 2, 2, 2);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const sx = Math.sign(v.x), sy = Math.sign(v.y), sz = Math.sign(v.z);
    const ax = Math.abs(v.x) > w / 2 - 1e-4, ay = Math.abs(v.y) > h / 2 - 1e-4, az = Math.abs(v.z) > d / 2 - 1e-4;
    if (ax && az) { v.x -= sx * r * 0.45; v.z -= sz * r * 0.45; }
    if (ax && ay) { v.x -= sx * r * 0.3; v.y -= sy * r * 0.3; }
    if (az && ay) { v.z -= sz * r * 0.3; v.y -= sy * r * 0.3; }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
function M(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true; return m;
}

// ---------------------------------------------------------------- the definitions
// Measurements in metres. headR = head radius. Faces point to +z.
export const CAST = {
  kalle: {
    name: 'Kalle Krüger', headR: 0.27, headScale: [1.0, 0.96, 0.98], height: 1.74, girth: 1.25, belly: 0.2,
    skin: SKIN.kalle, legColor: '#23335c', shoe: '#1b1b1b',
    torso: () => mat('#ffffff', { map: stainedTex('#26386a', 'rgba(20,18,12,0.55)', 11) }),
    arm: () => mat('#ffffff', { map: stainedTex('#26386a', 'rgba(20,18,12,0.5)', 12, 10) }),
    nose: { r: 0.075, color: '#d77b6b', y: -0.02 },
    eyes: { gap: 0.085, y: 0.06, r: 0.036 },
    brows: { color: '#9c9c98', w: 0.1, h: 0.03, y: 0.135 },
    mouthY: -0.135, lips: '#a5544c',
    stubble: '#6b6458',
    extras: (h, R) => {
      // grey horseshoe fringe (ear to ear around the back)
      const hair = mat('#a9a8a3');
      for (let i = 0; i <= 10; i++) {
        const b = (-0.5 + i / 10) * Math.PI * 0.95;      // right ear -> back -> left ear
        const tuft = M(sph(0.06, 12, 10), hair, Math.sin(b) * R * 0.95, -0.02 + Math.cos(i * 1.7) * 0.008, -Math.cos(b) * R * 0.9);
        tuft.scale.set(0.85, 1.1, 0.85); h.add(tuft);
      }
      // walrus moustache: two drooping lobes
      const mus = mat('#b9b7b0');
      for (const s of [-1, 1]) {
        const lobe = M(sph(0.07, 16, 12), mus, s * 0.06, -0.085, R * 0.9);
        lobe.scale.set(1.35, 0.62, 0.7); lobe.rotation.z = s * 0.45; h.add(lobe);
      }
      // ears
      for (const s of [-1, 1]) { const e = M(sph(0.055, 12, 10), mat(SKIN.kalle), s * R * 0.98, 0.0, 0); e.scale.set(0.45, 1, 0.8); h.add(e); }
    },
    body: (b) => {
      // red rag hanging out of the chest pocket
      const rag = M(rbox(0.09, 0.14, 0.02, 0.01), mat('#c8322a'), -0.12, 0.17, 0.0); rag.name = 'rag'; b.chest.add(rag);
      const pocket = M(new THREE.BoxGeometry(0.13, 0.11, 0.015), mat('#1e2e58'), -0.12, 0.16, 0); b.chest.add(pocket);
    },
  },
  dennis: {
    name: 'Dennis Schmidtke', headR: 0.235, headScale: [0.9, 1.16, 0.95], height: 1.82, girth: 0.92, belly: 0,
    skin: SKIN.dennis, legColor: '#1c1c1f', shoe: '#f2f2f2',
    torso: () => mat('#ffffff', { map: canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#c42a22'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#b7bcc0'; g.fillRect(0, h * 0.55, w, h * 0.1);   // reflective stripe
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(w * 0.49, 0, w * 0.02, h); // zip
      g.fillStyle = 'rgba(40,20,10,0.35)'; g.beginPath(); g.arc(w * 0.3, h * 0.8, 9, 0, 7); g.fill();
    }) }),
    arm: () => mat('#ffffff', { map: canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#c42a22'; g.fillRect(0, 0, w, h); g.fillStyle = '#b7bcc0'; g.fillRect(0, h * 0.45, w, h * 0.1); }) }),
    nose: { r: 0.05, color: '#df9f80', y: -0.01, sz: 1.35 },
    eyes: { gap: 0.075, y: 0.075, r: 0.03 },
    brows: { color: '#c9a24c', w: 0.08, h: 0.02, y: 0.135 },
    mouthY: -0.12, lips: '#b06a5a',
    stubble: null,
    extras: (h, R) => {
      const hairM = mat('#e3c25c');
      // spiky top
      const top = M(sph(R * 1.02, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), hairM, 0, 0.012, -0.01);
      top.geometry = new THREE.SphereGeometry(R * 1.03, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.42); h.add(top);
      for (let i = 0; i < 7; i++) {
        const sp = M(new THREE.ConeGeometry(0.035, 0.1, 6), hairM, (i - 3) * 0.04, R * 0.98, -0.02 + Math.abs(i - 3) * -0.01);
        sp.rotation.z = (i - 3) * -0.18; sp.rotation.x = -0.25; h.add(sp);
      }
      // the mullet: long at the back
      const back = M(sph(0.16, 16, 12), hairM, 0, -0.12, -R * 0.72); back.scale.set(1.25, 1.6, 0.55); h.add(back);
      // thin "Pornobalken" moustache
      const mus = M(rbox(0.12, 0.018, 0.02, 0.008), mat('#b8963f'), 0, -0.085, R * 0.92); mus.rotation.x = -0.25; h.add(mus);
      // sticking-out ears
      for (const s of [-1, 1]) { const e = M(sph(0.06, 12, 10), mat(SKIN.dennis), s * R * 0.92, 0.0, 0); e.scale.set(0.35, 1.1, 0.85); e.rotation.y = s * 0.7; h.add(e); }
    },
    body: (b) => {
      const chain = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 24), mat('#e8b923', { metalness: 0.8, roughness: 0.3 }));
      chain.rotation.x = Math.PI / 2 - 0.35; chain.position.set(0, 0.3, 0.035); b.chest.add(chain);
    },
  },
  gisela: {
    name: 'Gisela Krüger', headR: 0.24, headScale: [1.0, 1.02, 0.98], height: 1.66, girth: 1.0, belly: 0.05,
    skin: SKIN.gisela, legColor: '#151515', shoe: '#7a1530',
    torso: () => mat('#ffffff', { map: leopardTex() }),
    arm: () => mat('#ffffff', { map: leopardTex() }),
    nose: { r: 0.052, color: '#e8a890', y: -0.01 },
    eyes: { gap: 0.08, y: 0.06, r: 0.033 },
    brows: { color: '#7a5a3a', w: 0.08, h: 0.014, y: 0.15 },
    mouthY: -0.115, lips: '#d1182f',
    stubble: null, lashes: true,
    extras: (h, R) => {
      const hairM = mat('#f2d36b');
      const cap = new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), hairM);
      cap.position.set(0, 0.01, -0.02); cap.rotation.x = -0.25; cap.castShadow = true; h.add(cap);
      const bun = M(sph(R * 0.62, 22, 16), hairM, 0, R * 1.08, -0.06); bun.scale.set(1.05, 0.9, 1); h.add(bun);
      const sides = M(sph(R * 0.9, 18, 12), hairM, 0, -0.03, -0.08); sides.scale.set(1.18, 0.9, 0.9); h.add(sides);
      // big pink glasses
      const gm = mat('#ff4fa3', { roughness: 0.4 });
      for (const s of [-1, 1]) {
        const ring = M(new THREE.TorusGeometry(0.058, 0.011, 8, 22), gm, s * 0.08, 0.06, R * 0.97);
        ring.scale.set(1.1, 0.95, 1); h.add(ring);
        const arm = M(new THREE.BoxGeometry(0.01, 0.01, R * 0.9), gm, s * 0.14, 0.07, R * 0.5); h.add(arm);
        // gold hoops
        const hoop = M(new THREE.TorusGeometry(0.04, 0.007, 8, 20), mat('#e8b923', { metalness: 0.8, roughness: 0.3 }), s * R * 0.98, -0.09, 0.0);
        hoop.rotation.y = Math.PI / 2; h.add(hoop);
      }
      const bridge = M(new THREE.BoxGeometry(0.05, 0.01, 0.01), gm, 0, 0.07, R * 1.0); h.add(bridge);
    },
    body: () => {},
  },
  manne: {
    name: 'Manne Bönisch', headR: 0.245, headScale: [1.0, 1.0, 0.98], height: 1.70, girth: 1.0, belly: 0.08,
    skin: SKIN.manne, legColor: '#6b4a2e', shoe: '#3a2a1a',
    torso: () => mat('#ffffff', { map: stainedTex('#cdbb92', 'rgba(120,100,60,0.25)', 31, 6) }),
    arm: () => mat('#ffffff', { map: stainedTex('#cdbb92', 'rgba(120,100,60,0.2)', 32, 3) }),
    nose: { r: 0.06, color: '#e0a08a', y: -0.015, sz: 1.2 },
    eyes: { gap: 0.08, y: 0.055, r: 0.03 },
    brows: { color: '#d8d8d4', w: 0.085, h: 0.024, y: 0.125 },
    mouthY: -0.125, lips: '#a5605a',
    stubble: null,
    extras: (h, R) => {
      // flat cap (Schiebermütze)
      const capM = mat('#ffffff', { map: checkTex('#6e4b2c', '#4e3420') });
      const crown = M(new THREE.CylinderGeometry(R * 1.02, R * 1.05, 0.08, 24), capM, 0, R * 0.68, -0.02);
      crown.scale.set(1, 1, 1.1); crown.rotation.x = -0.12; h.add(crown);
      const peak = M(new THREE.CylinderGeometry(R * 0.7, R * 0.7, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), capM, 0, R * 0.62, R * 0.55);
      peak.scale.set(1.2, 1, 0.75); peak.rotation.x = 0.1; h.add(peak);
      const top = M(sph(R * 1.0, 20, 10), capM, 0, R * 0.68, -0.03); top.scale.set(1.02, 0.28, 1.1); h.add(top);
      // grey hair sides
      for (const s of [-1, 1]) { const hs = M(sph(0.07, 10, 8), mat('#cfcfca'), s * R * 0.9, 0.05, -0.06); hs.scale.set(0.6, 1, 1.3); h.add(hs); }
      // square glasses
      const gm = mat('#1d1d1d', { roughness: 0.4 });
      for (const s of [-1, 1]) {
        const fr = M(new THREE.TorusGeometry(0.05, 0.008, 4, 4), gm, s * 0.08, 0.055, R * 0.97); fr.rotation.z = Math.PI / 4; fr.scale.set(1.25, 1, 1); h.add(fr);
        const arm = M(new THREE.BoxGeometry(0.008, 0.008, R * 0.9), gm, s * 0.145, 0.06, R * 0.5); h.add(arm);
      }
      h.add(M(new THREE.BoxGeometry(0.05, 0.008, 0.008), gm, 0, 0.065, R * 1.0));
      // small grey moustache
      const mus = M(sph(0.06, 14, 10), mat('#d2d1cc'), 0, -0.085, R * 0.92); mus.scale.set(1.5, 0.5, 0.6); h.add(mus);
      for (const s of [-1, 1]) { const e = M(sph(0.05, 12, 10), mat(SKIN.manne), s * R * 0.98, 0.0, 0); e.scale.set(0.45, 1, 0.8); h.add(e); }
    },
    body: (b) => {
      const collar = M(new THREE.TorusGeometry(0.13, 0.03, 8, 20), mat('#bba779'), 0, 0.3, 0); collar.rotation.x = Math.PI / 2; b.chest.add(collar);
    },
  },
  mandy: {
    name: 'Mandy Pietsch', headR: 0.23, headScale: [0.98, 1.04, 0.97], height: 1.64, girth: 0.86, belly: 0,
    skin: SKIN.mandy, legColor: '#e06aa8', shoe: '#ffffff',
    torso: (o) => o === 'bride' ? mat('#fbfaf7') : mat('#ff6fb5'),
    arm: (o) => o === 'bride' ? mat('#f4f1ea') : mat('#ff6fb5'),
    nose: { r: 0.045, color: '#eeb39a', y: -0.01 },
    eyes: { gap: 0.078, y: 0.06, r: 0.034 },
    brows: { color: '#4a1c16', w: 0.08, h: 0.014, y: 0.14 },
    mouthY: -0.11, lips: '#ff3d8b',
    stubble: null, lashes: true,
    extras: (h, R, outfit) => {
      const hairM = mat('#8e2318');
      const cap = new THREE.Mesh(new THREE.SphereGeometry(R * 1.06, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), hairM);
      cap.position.set(0, 0.0, -0.03); cap.rotation.x = -0.42; cap.castShadow = true; h.add(cap);
      const side = M(sph(R * 0.92, 18, 12), hairM, 0, -0.1, -0.13); side.scale.set(1.14, 1.05, 0.8); h.add(side);
      // high ponytail
      for (let i = 0; i < 4; i++) {
        const p = M(sph(0.075 - i * 0.012, 14, 10), hairM, 0, R * 0.95 - i * 0.07, -R * 0.75 - i * 0.05); h.add(p);
      }
      const tie = M(new THREE.TorusGeometry(0.04, 0.012, 8, 16), mat('#ff4fa3'), 0, R * 0.98, -R * 0.66); tie.rotation.x = 1.1; h.add(tie);
      if (outfit === 'bride') {
        const veilM = mat('#ffffff', { transparent: true, opacity: 0.55, side: THREE.DoubleSide, roughness: 0.9 });
        const veil = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 24, 1, true, Math.PI * 0.55, Math.PI * 0.9), veilM);
        veil.position.set(0, -0.12, -0.12); veil.rotation.y = Math.PI; h.add(veil);
        const tiara = M(new THREE.TorusGeometry(R * 0.7, 0.012, 6, 20, Math.PI), mat('#f4e7b0', { metalness: 0.7, roughness: 0.3 }), 0, R * 0.72, 0.02);
        tiara.rotation.x = -0.25; h.add(tiara);
      }
    },
    body: (b, outfit) => {
      if (outfit === 'bride') {
        const skirt = M(new THREE.CylinderGeometry(0.19, 0.52, 0.74, 28, 1, false), mat('#fbfaf7'), 0, -0.33, 0);
        skirt.name = 'skirt'; b.hips.add(skirt);
        b.hideLegs = true;
      } else {
        const stripe = M(new THREE.BoxGeometry(0.02, 0.5, 0.01), mat('#ffffff'), 0, 0.02, 0); b.chest.add(stripe);
      }
      // long pink nails = pink hands
      b.handColor = '#ff4fa3';
    },
  },
};

// ---------------------------------------------------------------- builder
export function buildCharacter(id, outfit) {
  const D = CAST[id];
  const root = new THREE.Group(); root.name = id;
  const skin = mat(D.skin);
  const H = D.height, R = D.headR;
  const legLen = H * 0.43, torsoH = H * 0.33;
  const W = 0.36 * D.girth, Dp = 0.24 * Math.max(1, D.girth * 0.92);

  const hips = new THREE.Group(); hips.position.y = legLen; root.add(hips);
  const rig = { root, hips, id, def: D, legLen };
  const b = { hips, chest: null, hideLegs: false, handColor: null };

  // legs (pivot at hip)
  rig.legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * W * 0.27, 0, 0); hips.add(leg);
    const lm = M(rbox(0.13 * Math.max(1, D.girth * 0.9), legLen - 0.06, 0.15, 0.03), mat(D.legColor), 0, -(legLen - 0.06) / 2, 0);
    leg.add(lm);
    const foot = M(rbox(0.14, 0.08, 0.26, 0.03), mat(D.shoe), 0, -legLen + 0.04, 0.05); leg.add(foot);
    rig.legs.push(leg);
  }

  // torso
  const torso = new THREE.Group(); hips.add(torso); rig.torso = torso;
  const chest = new THREE.Group(); chest.position.y = torsoH / 2; torso.add(chest); b.chest = chest;
  const tMat = D.torso(outfit);
  const tm = M(rbox(W, torsoH, Dp, 0.08), tMat, 0, 0, 0); chest.add(tm);
  if (D.belly > 0) { const bl = M(sph(W * 0.52, 24, 16), tMat, 0, -torsoH * 0.12, Dp * 0.28); bl.scale.set(1, 0.95, 0.55 + D.belly * 2); chest.add(bl); }
  const pelvis = M(rbox(W * 0.98, 0.14, Dp * 0.95, 0.05), mat(D.legColor), 0, 0.0, 0); hips.add(pelvis);
  // shoulders
  for (const s of [-1, 1]) { const sh = M(sph(0.08, 14, 10), D.arm(outfit), s * W * 0.47, torsoH * 0.38, 0); chest.add(sh); }

  // arms (pivot at shoulder)
  rig.arms = [];
  const armLen = H * 0.36;
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * (W * 0.5 + 0.045), torsoH * 0.4, 0); chest.add(arm);
    const am = M(rbox(0.1, armLen, 0.11, 0.03), D.arm(outfit), 0, -armLen / 2, 0); arm.add(am);
    const hand = M(sph(0.058, 14, 10), skin, 0, -armLen - 0.02, 0); arm.add(hand);
    arm.rotation.z = s * 0.12;
    rig.arms.push(arm);
    arm.userData.hand = hand; arm.userData.len = armLen;
  }

  // neck + head
  const neck = M(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 12), skin, 0, torsoH / 2 + 0.04, 0); chest.add(neck);
  const headPivot = new THREE.Group(); headPivot.position.y = torsoH / 2 + 0.06; chest.add(headPivot); rig.headPivot = headPivot;
  const head = new THREE.Group(); head.position.y = R * 0.92; headPivot.add(head); rig.head = head;
  const skull = M(sph(R, 36, 28), D.stubble ? mat('#ffffff', { map: stubbleTex(D.skin, D.stubble, id.length) }) : skin);
  skull.scale.set(...D.headScale); head.add(skull);
  const S = D.headScale;
  const front = R * S[2];

  // nose
  const nose = M(sph(D.nose.r, 20, 16), mat(D.nose.color), 0, D.nose.y, front * 0.98);
  nose.scale.z = D.nose.sz || 1; head.add(nose);

  // eyes
  rig.eyes = []; rig.lids = [];
  const eyeWhite = mat('#ffffff', { roughness: 0.35 }), pupilM = mat('#111111', { roughness: 0.3 });
  for (const s of [-1, 1]) {
    const ex = s * D.eyes.gap, ey = D.eyes.y;
    const z = Math.sqrt(Math.max(0, (front * front) - ex * ex - ey * ey)) * 0.97;
    const eye = new THREE.Group(); eye.position.set(ex, ey, z); head.add(eye);
    const white = M(sph(D.eyes.r, 18, 14), eyeWhite); white.scale.set(1, 1.15, 0.7); eye.add(white);
    const pupil = M(sph(D.eyes.r * 0.48, 12, 10), pupilM, 0, -0.002, D.eyes.r * 0.6); eye.add(pupil);
    const lid = M(new THREE.SphereGeometry(D.eyes.r * 1.12, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), skin);
    lid.rotation.x = -1.35; lid.scale.set(1, 1.15, 0.85); eye.add(lid);
    if (D.lashes) { const l = M(new THREE.BoxGeometry(D.eyes.r * 2.2, 0.008, 0.01), mat('#111'), 0, D.eyes.r * 1.05, D.eyes.r * 0.55); eye.add(l); }
    rig.eyes.push({ eye, pupil }); rig.lids.push(lid);
  }
  // brows
  rig.brows = [];
  for (const s of [-1, 1]) {
    const br = M(rbox(D.brows.w, D.brows.h, 0.03, 0.008), mat(D.brows.color), s * D.eyes.gap, D.brows.y, front * 0.92);
    br.rotation.x = -0.3; head.add(br); rig.brows.push(br); br.userData.s = s;
  }
  // mouth: dark cavity + lips (scale.y = openness)
  const mouth = new THREE.Group(); mouth.position.set(0, D.mouthY, front * 0.9); head.add(mouth);
  const cavity = M(sph(0.05, 18, 12), mat('#3a0f12', { roughness: 0.9 })); cavity.scale.set(1.25, 0.25, 0.45); mouth.add(cavity);
  const lipM = mat(D.lips);
  const upper = M(rbox(0.12, 0.018, 0.03, 0.01), lipM, 0, 0.012, 0.012); mouth.add(upper);
  const lower = M(rbox(0.11, 0.02, 0.03, 0.01), lipM, 0, -0.012, 0.012); mouth.add(lower);
  mouth.rotation.x = -0.15;
  rig.mouth = { group: mouth, cavity, upper, lower };

  D.extras(head, R, outfit);
  D.body(b, outfit);
  if (b.handColor) for (const a of rig.arms) a.userData.hand.material = mat(b.handColor);
  if (b.hideLegs) for (const l of rig.legs) l.visible = false;
  rig.bride = outfit === 'bride';

  // cigarette (hidden until "Eene gegen die ...")
  const cig = new THREE.Group(); cig.visible = false;
  const paper = M(new THREE.CylinderGeometry(0.0075, 0.0075, 0.085, 8), mat('#f4f1ea'), 0, 0.0425, 0); cig.add(paper);
  const filter = M(new THREE.CylinderGeometry(0.0078, 0.0078, 0.025, 8), mat('#d98b3a'), 0, 0.0125, 0); cig.add(filter);
  const ember = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0072, 0.01, 8), new THREE.MeshBasicMaterial({ color: '#ff5a1a' }));
  ember.position.y = 0.088; cig.add(ember);
  rig.cig = cig; rig.ember = ember;
  // lighter
  const lighter = new THREE.Group(); lighter.visible = false;
  lighter.add(M(rbox(0.03, 0.06, 0.015, 0.005), mat('#1f6fd1'), 0, 0, 0));
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.045, 10), new THREE.MeshBasicMaterial({ color: '#ffb52e', transparent: true, opacity: 0.95 }));
  flame.position.y = 0.06; lighter.add(flame);
  rig.lighter = lighter; rig.flame = flame;
  rig.mouthFront = front;

  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return rig;
}
