// Stateless particle effects: every particle is a pure function of time, so any frame renders alone.
import * as THREE from 'three';

function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

function softTex(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(0.5, outer); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Pool {
  constructor(scene, n, material, geo) {
    this.items = [];
    for (let i = 0; i < n; i++) {
      const o = geo ? new THREE.Mesh(geo, material) : new THREE.Sprite(material.clone());
      o.visible = false; o.renderOrder = 10; scene.add(o); this.items.push(o);
    }
    this.k = 0;
  }
  reset() { for (const o of this.items) o.visible = false; this.k = 0; }
  next() { if (this.k >= this.items.length) return null; const o = this.items[this.k++]; o.visible = true; return o; }
}

export class FX {
  constructor(scene) {
    this.smokeMat = new THREE.SpriteMaterial({ map: softTex('rgba(235,235,235,0.55)', 'rgba(220,220,220,0.25)'), transparent: true, depthWrite: false });
    this.dustMat = new THREE.SpriteMaterial({ map: softTex('rgba(170,160,145,0.8)', 'rgba(150,140,125,0.35)'), transparent: true, depthWrite: false });
    this.steamMat = new THREE.SpriteMaterial({ map: softTex('rgba(255,255,255,0.8)', 'rgba(240,240,240,0.35)'), transparent: true, depthWrite: false });
    this.smoke = new Pool(scene, 520, this.smokeMat);
    this.dust = new Pool(scene, 80, this.dustMat);
    this.steam = new Pool(scene, 60, this.steamMat);
    const bubbleMat = new THREE.MeshStandardMaterial({ color: '#f7fbff', roughness: 0.15, metalness: 0.0, transparent: true, opacity: 0.85, emissive: '#cfe6ff', emissiveIntensity: 0.15 });
    this.bubbles = new Pool(scene, 700, bubbleMat, new THREE.SphereGeometry(1, 12, 8));
    const sparkMat = new THREE.MeshBasicMaterial({ color: '#ffcf4a' });
    this.sparks = new Pool(scene, 90, sparkMat, new THREE.BoxGeometry(0.018, 0.018, 0.09));
  }
  reset() { this.smoke.reset(); this.dust.reset(); this.steam.reset(); this.bubbles.reset(); this.sparks.reset(); }

  // a cigarette stream: tip(t') gives the tip position at an earlier time; we approximate with the current tip
  cigSmoke(tip, t, t0, seed) {
    const rate = 9, life = 2.6;
    const first = Math.max(0, Math.floor((t - life - t0) * rate));
    const last = Math.floor((t - t0) * rate);
    for (let i = first; i <= last; i++) {
      const ts = t0 + i / rate, age = t - ts;
      if (age < 0 || age > life) continue;
      const s = this.smoke.next(); if (!s) return;
      const h = hash(i * 13.7 + seed);
      const sway = Math.sin(age * 2.2 + h * 6) * 0.06 * age;
      s.position.set(tip.x + sway + (h - 0.5) * 0.04 * age, tip.y + 0.02 + age * 0.32, tip.z + Math.cos(age * 1.7 + h * 5) * 0.05 * age);
      const sc = 0.04 + age * 0.13;
      s.scale.set(sc, sc, sc);
      s.material.opacity = Math.min(1, age * 6) * (1 - age / life) * 0.55;
      s.material.rotation = h * 6 + age * 0.4;
    }
  }
  // big exhale puff from the mouth
  puff(mouth, dir, t, tp, seed) {
    const age = t - tp; if (age < 0 || age > 2.2) return;
    for (let i = 0; i < 14; i++) {
      const h = hash(i * 7.3 + seed), h2 = hash(i * 3.1 + seed + 9);
      const a = age - h * 0.25; if (a < 0) continue;
      const s = this.smoke.next(); if (!s) return;
      const sp = 0.55 * (1 - Math.exp(-a * 3));
      s.position.set(mouth.x + dir.x * sp + (h - 0.5) * 0.25 * a, mouth.y + 0.05 + a * 0.18 + (h2 - 0.5) * 0.12, mouth.z + dir.z * sp + (h2 - 0.5) * 0.25 * a);
      const sc = 0.08 + a * 0.28; s.scale.set(sc, sc, sc);
      s.material.opacity = Math.min(1, a * 8) * Math.max(0, 1 - a / 2.0) * 0.6;
      s.material.rotation = h * 6;
    }
  }
  // foam bubbles: exhaustAt(ts) -> world position of the exhaust at time ts
  foam(exhaustAt, t, t0, backDirAt) {
    const rate = 70, life = 7;
    const first = Math.max(0, Math.floor((t - life - t0) * rate));
    const last = Math.floor((t - t0) * rate);
    for (let i = first; i <= last; i++) {
      const ts = t0 + i / rate, age = t - ts; if (age < 0) continue;
      const b = this.bubbles.next(); if (!b) return;
      const h = hash(i * 1.37), h2 = hash(i * 2.71 + 4), h3 = hash(i * 5.13 + 1);
      const p = exhaustAt(ts), back = backDirAt(ts);
      const r = 0.035 + h * 0.07;
      const vx = back.x * (0.9 + h2 * 1.4) + (h3 - 0.5) * 0.9, vz = back.z * (0.9 + h2 * 1.4) + (h - 0.5) * 0.9, vy = 0.6 + h3 * 1.3;
      const tf = Math.min(age, 0.9);
      let y = p.y + vy * tf - 4.9 * tf * tf;
      const x = p.x + vx * tf * 0.8, z = p.z + vz * tf * 0.8;
      y = Math.max(r * 0.8, y);
      const shrink = age > life - 1.5 ? Math.max(0, (life - age) / 1.5) : 1;
      b.position.set(x, y, z); b.scale.setScalar(r * Math.min(1, age * 8 + 0.2) * shrink);
    }
  }
  sparksAt(origin, t, t0, seed = 1) {
    const age = t - t0; if (age < 0 || age > 1.1) return;
    for (let i = 0; i < 70; i++) {
      const h = hash(i * 9.1 + seed), h2 = hash(i * 4.3 + seed), h3 = hash(i * 6.7 + seed);
      const a = age - h3 * 0.25; if (a < 0 || a > 0.75) continue;
      const s = this.sparks.next(); if (!s) return;
      const ang = h * Math.PI * 2, sp = 1.5 + h2 * 3;
      const vx = Math.cos(ang) * sp, vz = Math.sin(ang) * sp * 0.6 + 0.8, vy = 1 + h3 * 2.5;
      s.position.set(origin.x + vx * a, Math.max(0.01, origin.y + vy * a - 4.9 * a * a), origin.z + vz * a);
      s.lookAt(s.position.x + vx, s.position.y + vy - 9.8 * a, s.position.z + vz);
      s.scale.setScalar(1 - a / 0.75);
    }
  }
  dustAt(origin, t, t0, spread = 2.2, seed = 3) {
    const age = t - t0; if (age < 0 || age > 3.5) return;
    for (let i = 0; i < 60; i++) {
      const h = hash(i * 3.3 + seed), h2 = hash(i * 8.8 + seed);
      const s = this.dust.next(); if (!s) return;
      const ang = h * Math.PI * 2, r = spread * (1 - Math.exp(-age * 2.5)) * (0.4 + h2 * 0.6);
      s.position.set(origin.x + Math.cos(ang) * r, origin.y + 0.2 + age * 0.35 * h2 + h * 0.4, origin.z + Math.sin(ang) * r);
      const sc = 0.4 + age * 0.6 + h * 0.4; s.scale.set(sc, sc, sc);
      s.material.opacity = Math.min(1, age * 10) * Math.max(0, 1 - age / 3.5) * 0.7;
      s.material.rotation = h * 6;
    }
  }
  steamAt(origin, t, t0, seed = 5) {
    const age = t - t0; if (age < 0) return;
    const rate = 10, life = 2.4;
    const first = Math.max(0, Math.floor((age - life) * rate)), last = Math.floor(age * rate);
    for (let i = first; i <= last; i++) {
      const a = age - i / rate; if (a < 0 || a > life) continue;
      const s = this.steam.next(); if (!s) return;
      const h = hash(i * 2.9 + seed);
      s.position.set(origin.x + (h - 0.5) * 0.6, origin.y + a * 0.9, origin.z + (hash(i + seed) - 0.5) * 0.5 + a * 0.2);
      const sc = 0.25 + a * 0.5; s.scale.set(sc, sc, sc);
      s.material.opacity = Math.min(1, a * 5) * (1 - a / life) * 0.65;
    }
  }
}
