// Outback props and painted textures for the Emu War short: wheat (instanced swaying tufts), red-dirt road, dry
// paddock, weatherboard farmhouse with a corrugated-iron roof and verandah, windmill pump, water tank, wire fence,
// farm dam with an earth bank, Lewis gun, 1930s army truck, ammo crates, mailbox, plinth + shield, gum trees, hills.
// Same two-tone materials as the bridge world (lam/twoTone), so the sun, shade colour and ink all match.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "./build";
import { ctex, rng } from "./paint";
import { twoTone, TONE } from "./shade";
import { NOINK } from "./ink";

const TAU = Math.PI * 2;
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();
const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length) % a.length];
const blot = (g: CanvasRenderingContext2D, x: number, y: number, rad: number, rgb: string, a: number, S: number) => {
  for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
    const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
    gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
  }
};

// ---------------- painted ground ----------------
/** ripe wheat seen from above: straw gold with darker furrow rows and head speckles (8 m tile) */
export const wheatGround = () => ctex("wheatGround", 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#d9a94e"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 26; i++) blot(g, U(r, 0, S), U(r, 0, S), U(r, 90, 260), r() > 0.5 ? "238,196,108" : "190,140,58", 0.35, S);
  for (let y = 0; y < S; y += 32) { g.fillStyle = "rgba(150,104,40,0.22)"; g.fillRect(0, y + 10, S, 7); }
  g.lineCap = "round";
  for (let i = 0; i < 5200; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), l = U(r, 4, 10);
    g.strokeStyle = pick(r, ["rgba(246,214,130,0.55)", "rgba(176,124,48,0.5)", "rgba(226,178,90,0.6)"]); g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(r, -2, 2), y - l); g.stroke();
  }
});
/** red-ochre dirt road with wheel ruts along u (8 m tile across, 16 m along) */
export const dirtRoad = () => ctex("dirtRoad", 1024, 512, (g, r) => {
  const W = 1024, H = 512;
  g.fillStyle = "#c27a4a"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) blot(g, U(r, 0, W), U(r, 0, H), U(r, 40, 140), r() > 0.5 ? "214,150,100" : "160,92,56", 0.4, W);
  for (const y of [150, 362]) { g.fillStyle = "rgba(120,64,36,0.35)"; g.fillRect(0, y - 26, W, 52); g.fillStyle = "rgba(236,176,124,0.25)"; g.fillRect(0, y - 34, W, 6); }
  for (let i = 0; i < 900; i++) { g.fillStyle = pick(r, ["rgba(110,60,34,0.5)", "rgba(240,190,140,0.45)", "rgba(150,90,60,0.5)"]); g.beginPath(); g.ellipse(U(r, 0, W), U(r, 0, H), U(r, 1.5, 4), U(r, 1, 3), r() * 3, 0, TAU); g.fill(); }
});
/** dry paddock: pale straw grass over red soil (8 m tile) */
export const paddock = () => ctex("paddock", 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#c9a265"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 30; i++) blot(g, U(r, 0, S), U(r, 0, S), U(r, 60, 220), r() > 0.55 ? "196,128,78" : "226,196,130", 0.45, S);
  g.lineCap = "round";
  for (let i = 0; i < 2600; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), h = U(r, 6, 14), lean = U(r, -4, 4);
    g.strokeStyle = pick(r, ["rgba(236,208,140,0.6)", "rgba(170,130,70,0.5)", "rgba(150,140,80,0.45)"]); g.lineWidth = 2;
    g.beginPath(); g.moveTo(x - 3 + lean, y - h); g.lineTo(x, y); g.lineTo(x + 3 + lean, y - h * 0.8); g.stroke();
  }
});
/** wheat tuft card (alpha): ~70 slim stalks with grain-stacked, bearded heads, 512 x 512 = 1 m x 1 m */
export const wheatTuft = (k: number) => ctex("wheatTuft2_" + k, 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512); g.lineCap = "round";
  const st: [number, number, number, number, number][] = [];
  for (let i = 0; i < 72; i++) { const x0 = U(r, 40, 472), lean = U(r, -46, 46), h = U(r, 300, 470); st.push([x0, lean, h, r(), r()]); }
  st.sort((a, b) => a[2] - b[2]);
  for (const [x0, lean, h, c1, c2] of st) {
    const x1 = x0 + lean, y1 = 512 - h;
    const dark = c1 < 0.25;
    g.strokeStyle = dark ? "#b88a3e" : c1 < 0.6 ? "#dcae55" : "#ecc46c"; g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(x0, 512); g.quadraticCurveTo(x0 + lean * 0.15, 512 - h * 0.55, x1, y1); g.stroke();
    if (c2 < 0.35) { g.strokeStyle = "#c9a04e"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x0 + lean * 0.08, 512 - h * 0.3); g.quadraticCurveTo(x0 + lean * 0.4 + 30, 512 - h * 0.45, x0 + lean * 0.3 + 46, 512 - h * 0.38); g.stroke(); }
    const a = Math.atan2(-h, lean) + Math.PI / 2;
    g.save(); g.translate(x1, y1); g.rotate(a + U(r, -0.12, 0.12));
    const hc = dark ? ["#d3a24c", "#c18f3e"] : ["#f3d07e", "#e2b15a"];
    for (let gI = 0; gI < 9; gI++) {
      const y = -6 - gI * 6.2, side = gI % 2 ? 1 : -1, w = 6.4 - Math.abs(gI - 3.5) * 0.45;
      g.fillStyle = hc[gI % 2]; g.beginPath(); g.ellipse(side * 3.2, y, w, 5.2, side * 0.45, 0, TAU); g.fill();
    }
    g.strokeStyle = "rgba(255,236,180,0.85)"; g.lineWidth = 1.3;
    for (let bI = 0; bI < 7; bI++) { const y = -10 - bI * 7, side = bI % 2 ? 1 : -1; g.beginPath(); g.moveTo(side * 5, y); g.lineTo(side * (14 + bI * 1.6), y - 30); g.stroke(); }
    g.restore();
  }
});
export const corrugated = () => ctex("corrugated", 512, 512, (g) => {
  for (let x = 0; x < 512; x += 16) {
    const gr = g.createLinearGradient(x, 0, x + 16, 0);
    gr.addColorStop(0, "#9aa3a8"); gr.addColorStop(0.45, "#d7dde0"); gr.addColorStop(0.7, "#b5bcc0"); gr.addColorStop(1, "#8a9398");
    g.fillStyle = gr; g.fillRect(x, 0, 16, 512);
  }
  for (let i = 0; i < 18; i++) { g.fillStyle = "rgba(160,96,60,0.12)"; g.fillRect(Math.random() * 512, Math.random() * 512, 30, 80); }
  g.fillStyle = "rgba(70,70,80,0.5)"; for (let y = 0; y < 512; y += 128) g.fillRect(0, y, 512, 3);
});
/** cream weatherboards with windows: front of the farmhouse (16 m x 3.4 m) */
const weatherboard = (key: string, wm: number, door: boolean) => ctex(key, Math.round(wm * 96), 326, (g, r) => {
  const W = Math.round(wm * 96), H = 326;
  g.fillStyle = "#efe3c4"; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 17) {
    g.fillStyle = "rgba(150,120,80,0.35)"; g.fillRect(0, y + 14, W, 3);
    g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, y, W, 2);
  }
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(160,120,70,0.08)"; g.fillRect(U(r, 0, W), U(r, 0, H), U(r, 30, 120), 10); }
  const nWin = Math.max(1, Math.floor(wm / 3.2));
  for (let i = 0; i < nWin; i++) {
    const cx = ((i + 0.5) / nWin) * W;
    if (door && i === Math.floor(nWin / 2)) {
      g.fillStyle = "#6a8f5a"; g.fillRect(cx - 45, 80, 90, 246); g.strokeStyle = "#fffaf0"; g.lineWidth = 10; g.strokeRect(cx - 45, 80, 90, 246);
      g.fillStyle = "#d9b44a"; g.beginPath(); g.arc(cx + 26, 210, 6, 0, TAU); g.fill();
      continue;
    }
    g.fillStyle = "#4d6a8e"; g.fillRect(cx - 52, 70, 104, 150);
    g.fillStyle = "rgba(200,225,255,0.35)"; g.beginPath(); g.moveTo(cx - 40, 210); g.lineTo(cx - 10, 80); g.lineTo(cx + 4, 80); g.lineTo(cx - 26, 210); g.fill();
    g.strokeStyle = "#fffaf0"; g.lineWidth = 9; g.strokeRect(cx - 52, 70, 104, 150); g.beginPath(); g.moveTo(cx - 52, 145); g.lineTo(cx + 52, 145); g.moveTo(cx, 70); g.lineTo(cx, 220); g.stroke();
    g.fillStyle = "#6a8f5a"; g.fillRect(cx - 82, 66, 26, 158); g.fillRect(cx + 56, 66, 26, 158);
  }
});
const crateTex = () => ctex("crate", 256, 256, (g, r) => {
  g.fillStyle = "#8f6a3c"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) { g.fillStyle = pick(r, ["#9c7444", "#86602f", "#a27b4a"]); g.fillRect(0, y + 2, 256, 60); g.fillStyle = "rgba(50,30,15,0.6)"; g.fillRect(0, y, 256, 3); }
  g.strokeStyle = "rgba(40,25,10,0.8)"; g.lineWidth = 10; g.strokeRect(5, 5, 246, 246);
  g.fillStyle = "rgba(240,230,200,0.75)"; // stencil marks (no letters): a broad arrow + bars
  g.beginPath(); g.moveTo(128, 90); g.lineTo(150, 150); g.lineTo(106, 150); g.fill();
  g.fillRect(70, 170, 116, 12); g.fillRect(70, 192, 80, 12);
});
const shieldTex = (draw: (g: CanvasRenderingContext2D) => void) => ctex("shieldBoard", 600, 760, (g) => draw(g));

// ---------------- materials ----------------
const M = {
  dark: () => twoTone(new THREE.MeshPhongMaterial({ color: "#2f3236", specular: "#777777", shininess: 50 }), 0.2),
  khaki: () => lam("truckKhaki", () => ({ color: "#6b7348" })),
  black: () => lam("tyre", () => ({ color: "#2a2826" })),
  wood: () => lam("woodBrown", () => ({ color: "#8a5a34" })),
  plank: () => lam("plankGrey", () => ({ color: "#a58d6c" })),
  steel: () => lam("steelGrey", () => ({ color: "#8d949c" })),
  glass: () => lam("glass", () => ({ color: "#3f5470" })),
  chrome: () => lam("chrome", () => ({ color: "#c9ced3" })),
};

// ---------------- Lewis gun (1.28 m) on a short tripod; muzzle along local +x, pivot at the origin ----------------
export const lewisGun = (tripod = true) => {
  const g = new THREE.Group(), b = new Batch(), D = M.dark(), W = M.wood();
  const cyl = (r0: number, r1: number, len: number, x0: number, y = 0, seg = 16) => { const c = new THREE.CylinderGeometry(r1, r0, len, seg); c.rotateZ(-Math.PI / 2); c.translate(x0 + len / 2, y, 0); return c; };
  b.add(cyl(0.065, 0.065, 0.78, -0.05, 0.0, 20), D);           // fat finned cooling shroud
  for (let i = 0; i < 9; i++) b.add(cyl(0.072, 0.072, 0.018, 0.0 + i * 0.08, 0), D); // shroud rings (read as fins)
  b.add(cyl(0.04, 0.05, 0.12, 0.73, 0), D);                      // shroud nose cone
  b.add(cyl(0.017, 0.017, 0.14, 0.85, 0), D);                    // muzzle
  b.add(boxGeo(V(-0.42, -0.07, -0.05), V(-0.04, 0.06, 0.05)), D); // receiver
  const drum = new THREE.CylinderGeometry(0.135, 0.135, 0.05, 28); drum.translate(-0.2, 0.095, 0); b.add(drum, D);
  const hub = new THREE.CylinderGeometry(0.035, 0.035, 0.06, 12); hub.translate(-0.2, 0.1, 0); b.add(hub, M.steel());
  b.add(boxGeo(V(-0.8, -0.1, -0.035), V(-0.42, 0.03, 0.035)), W); // stock
  b.add(boxGeo(V(-0.4, -0.2, -0.025), V(-0.33, -0.06, 0.025)), W); // grip
  if (tripod) for (const [ax, az] of [[0.55, 0.32], [0.55, -0.32], [-0.5, 0]]) {
    const leg = new THREE.CylinderGeometry(0.018, 0.018, 1, 8); leg.translate(0, -0.5, 0);
    const top = V(0.12, -0.05, 0), foot = V(ax, -0.55, az), dir = foot.clone().sub(top), len = dir.length();
    leg.applyMatrix4(new THREE.Matrix4().compose(top, new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), dir.normalize()), V(1, len, 1)));
    b.add(leg, D);
  }
  b.build(g);
  g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; o.matrixAutoUpdate = true; });
  return g;
};

// ---------------- 1930s army truck (front along local +x, ground at y = 0); returns the body to bounce ----------------
export const truck = () => {
  const root = new THREE.Group(), body = new THREE.Group(), wheels: THREE.Mesh[] = [];
  root.add(body);
  const b = new Batch(), K = M.khaki(), Bk = M.black(), Wd = M.plank(), Gl = M.glass(), Ch = M.chrome();
  b.add(boxGeo(V(-2.6, 0.55, -0.8), V(2.3, 0.75, 0.8)), Bk);                 // chassis
  b.add(boxGeo(V(0.95, 0.75, -0.55), V(2.35, 1.5, 0.55)), K);                // bonnet
  b.add(boxGeo(V(0.98, 1.5, -0.5), V(2.32, 1.56, 0.5)), K);
  b.add(boxGeo(V(2.32, 0.78, -0.5), V(2.42, 1.48, 0.5)), Ch);                // radiator
  for (let i = 0; i < 7; i++) b.add(boxGeo(V(2.42, 0.85, -0.42 + i * 0.14), V(2.44, 1.42, -0.38 + i * 0.14)), Bk);
  for (const s of [-1, 1]) { const l = new THREE.CylinderGeometry(0.13, 0.13, 0.12, 16); l.rotateZ(Math.PI / 2); l.translate(2.35, 1.45, s * 0.62); b.add(l, Ch); }
  b.add(boxGeo(V(-0.25, 0.75, -0.85), V(0.95, 2.25, 0.85)), K);             // cab
  b.add(boxGeo(V(-0.3, 2.25, -0.9), V(1.05, 2.33, 0.9)), K);                 // cab roof
  b.add(boxGeo(V(0.955, 1.55, -0.72), V(0.97, 2.15, 0.72)), Gl);             // windscreen
  for (const s of [-1, 1]) b.add(boxGeo(V(0.05, 1.55, s * 0.851 - 0.005), V(0.8, 2.12, s * 0.851 + 0.005)), Gl); // side windows
  b.add(boxGeo(V(-2.7, 0.75, -1.0), V(-0.3, 0.9, 1.0)), Wd);                // flat bed
  for (const s of [-1, 1]) b.add(boxGeo(V(-2.7, 0.9, s * 0.96 - 0.04), V(-0.3, 1.35, s * 0.96 + 0.04)), Wd);
  b.add(boxGeo(V(-2.74, 0.9, -1.0), V(-2.66, 1.35, 1.0)), Wd);
  for (const x of [-2.2, -1.4, -0.6]) for (const s of [-1, 1]) b.add(boxGeo(V(x - 0.03, 0.9, s * 0.96 - 0.06), V(x + 0.03, 1.4, s * 0.96 + 0.06)), M.wood());
  // fenders (half-cylinders over the wheels) + running boards
  for (const [x, w] of [[1.65, 0.9], [-1.9, 1.0]] as const) for (const s of [-1, 1]) {
    const f = new THREE.CylinderGeometry(0.52, 0.52, 0.32, 18, 1, true, -Math.PI / 2, Math.PI); f.rotateX(Math.PI / 2); f.translate(x, 0.52, s * 0.92); b.add(f, K);
    void w;
  }
  for (const s of [-1, 1]) b.add(boxGeo(V(-0.4, 0.55, s * 0.95 - 0.12), V(1.2, 0.6, s * 0.95 + 0.12)), Bk);
  b.build(body);
  const wg = new THREE.CylinderGeometry(0.45, 0.45, 0.26, 22); wg.rotateX(Math.PI / 2);
  const hub = new THREE.CylinderGeometry(0.2, 0.2, 0.28, 12); hub.rotateX(Math.PI / 2);
  for (const x of [1.65, -1.9]) for (const s of [-1, 1]) {
    const w = new THREE.Mesh(wg, Bk); w.position.set(x, 0.45, s * 0.92);
    const h = new THREE.Mesh(hub, K); w.add(h);
    for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.29), M.steel()); sp.rotation.z = (k * Math.PI) / 5; w.add(sp); }
    wheels.push(w); root.add(w);
  }
  root.traverse((o) => { o.castShadow = true; o.receiveShadow = true; o.matrixAutoUpdate = true; });
  return { root, body, wheels };
};

export const crates = (b: Batch, x: number, z: number, n: number, yaw = 0) => {
  const m = lam("crateM", () => ({ map: crateTex() }));
  const pos = [[0, 0, 0], [0.62, 0, 0.05], [1.24, 0, -0.03], [0.3, 0.42, 0.02], [0.92, 0.42, 0], [0.6, 0.84, 0.03]];
  const R = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  for (let i = 0; i < n; i++) { const [dx, dy, dz] = pos[i]; b.add(boxGeo(V(dx - 0.28, dy, dz - 0.2), V(dx + 0.28, dy + 0.42, dz + 0.2)), m, R); }
};

// ---------------- farm buildings ----------------
/** weatherboard homestead: hip roof of corrugated iron, verandah on three sides, brick chimney; front faces -z */
export const farmhouse = (b: Batch, x: number, z: number) => {
  const w = 13, d = 9, h = 3.4, R = new THREE.Matrix4().makeTranslation(x, 0, z);
  const front = lam("hfFront", () => ({ map: weatherboard("wbFront", 13, true) })), side = lam("hfSide", () => ({ map: weatherboard("wbSide", 9, false) }));
  const hw = w / 2, hd = d / 2;
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), front, R);
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), side, R);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), side, R);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), side, R);
  b.add(boxGeo(V(-hw - 0.2, -0.3, -hd - 0.2), V(hw + 0.2, 0.32, hd + 0.2)), lam("stumps", () => ({ color: "#b59a7a" })), R);
  // corrugated hip roof with a wide overhang that becomes the verandah roof
  const roof = lam("roofIron", () => ({ map: corrugated(), side: THREE.DoubleSide }));
  const o = 2.4, ry = h + 2.6, rh = h - 0.35;
  const A = V(-hw - o, rh, -hd - o), Bv = V(hw + o, rh, -hd - o), C = V(hw + o, rh, hd + 0.4), Dv = V(-hw - o, rh, hd + 0.4);
  const r1 = V(-hw + 2.5, ry, 0), r2 = V(hw - 2.5, ry, 0);
  b.add(quad(A, Bv, r2, r1, 6, 2), roof, R);
  b.add(quad(C, Dv, r1, r2, 6, 2), roof, R);
  const tri = (a: THREE.Vector3, c: THREE.Vector3, e: THREE.Vector3) => { const g = new THREE.BufferGeometry(); const n = c.clone().sub(a).cross(e.clone().sub(a)).normalize(); g.setAttribute("position", new THREE.Float32BufferAttribute([a, c, e].flatMap((v) => [v.x, v.y, v.z]), 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute([n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 3, 0, 1.5, 2], 2)); return g; };
  b.add(tri(Dv, A, r1), roof, R); b.add(tri(Bv, C, r2), roof, R);
  // verandah posts + floor + rail
  const post = lam("verandahPost", () => ({ color: "#f3ead6" }));
  for (let i = 0; i <= 7; i++) { const px = -hw - o + 0.15 + (i * (w + 2 * o - 0.3)) / 7; b.add(boxGeo(V(px - 0.08, 0, -hd - o + 0.07), V(px + 0.08, rh, -hd - o + 0.23)), post, R); }
  for (const s of [-1, 1]) for (let i = 1; i <= 3; i++) { const pz = -hd - o + (i * (d + o)) / 3; b.add(boxGeo(V(s * (hw + o) - 0.08 - s * 0.07, 0, pz - 0.08), V(s * (hw + o) + 0.08 - s * 0.07, rh, pz + 0.08)), post, R); }
  b.add(boxGeo(V(-hw - o, 0.2, -hd - o), V(hw + o, 0.32, hd)), lam("deckBoards", () => ({ color: "#b78c5c" })), R);
  b.add(boxGeo(V(-hw - o + 0.1, 0.95, -hd - o + 0.1), V(-1.2, 1.02, -hd - o + 0.2)), post, R);
  b.add(boxGeo(V(1.2, 0.95, -hd - o + 0.1), V(hw + o - 0.1, 1.02, -hd - o + 0.2)), post, R);
  b.add(boxGeo(V(hw - 2.6, h, 1.0), V(hw - 1.7, ry + 0.8, 1.9)), lam("chimBrick", () => ({ color: "#b5603f" })), R);
};
/** windmill pump: lattice tower, rotating fan (returned), tail vane; base at (x, z) */
export const windmill = (root: THREE.Object3D, x: number, z: number) => {
  const b = new Batch(), S = M.steel(), H = 9.5;
  const legs = [[-1.1, -1.1], [1.1, -1.1], [1.1, 1.1], [-1.1, 1.1]];
  const bar = (a: THREE.Vector3, c: THREE.Vector3, th: number) => {
    const g = new THREE.BoxGeometry(th, a.distanceTo(c), th);
    g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, 1, 1)));
    b.add(g, S);
  };
  const at = (k: number, y: number) => { const s = 1 - (y / H) * 0.82; return V(x + legs[k][0] * s, y, z + legs[k][1] * s); };
  for (let k = 0; k < 4; k++) bar(at(k, 0), at(k, H), 0.09);
  for (const y of [2, 4.5, 7]) for (let k = 0; k < 4; k++) { bar(at(k, y), at((k + 1) % 4, y), 0.06); bar(at(k, y - 2), at((k + 1) % 4, y), 0.035); }
  bar(V(x, 0, z), V(x, H + 0.4, z), 0.07);
  b.build(root);
  const head = new THREE.Group(); head.position.set(x, H + 0.4, z); root.add(head);
  const fan = new THREE.Group(); fan.position.set(0, 0, -0.35); head.add(fan);
  const blade = lam("millBlade", () => ({ color: "#d9dde0", side: THREE.DoubleSide }));
  for (let i = 0; i < 18; i++) {
    const g = new THREE.PlaneGeometry(0.42, 1.25); g.translate(0, 1.15, 0);
    const m = new THREE.Mesh(g, blade); m.rotation.z = (i * TAU) / 18; m.rotation.y = 0.35; fan.add(m);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.035, 6, 40), S); fan.add(ring);
  const hubm = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 12).rotateX(Math.PI / 2), M.dark()); head.add(hubm);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.9, 1.5).translate(0, 0.2, 1.5), lam("millTail", () => ({ color: "#c94f3a" }))); head.add(tail);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.6).translate(0, 0, 0.8), S); head.add(boom);
  head.rotation.y = 0.5;
  root.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
  return fan;
};
export const tank = (b: Batch, x: number, z: number) => {
  const m = lam("tankIron", () => ({ map: corrugated() }));
  const c = new THREE.CylinderGeometry(2.1, 2.1, 2.6, 28, 1, false); c.rotateY(0.3);
  b.add(c, m, new THREE.Matrix4().makeTranslation(x, 1.9 + 1.3, z));
  const lid = new THREE.ConeGeometry(2.25, 0.6, 28); b.add(lid, m, new THREE.Matrix4().makeTranslation(x, 3.2 + 1.6, z));
  for (const [dx, dz] of [[-1.4, -1.4], [1.4, -1.4], [1.4, 1.4], [-1.4, 1.4]]) b.add(boxGeo(V(x + dx - 0.1, 0, z + dz - 0.1), V(x + dx + 0.1, 1.9, z + dz + 0.1)), M.wood());
  b.add(boxGeo(V(x - 1.8, 1.8, z - 1.8), V(x + 1.8, 1.92, z + 1.8)), M.wood());
};
export const mailbox = (b: Batch, x: number, z: number) => {
  b.add(boxGeo(V(x - 0.06, 0, z - 0.06), V(x + 0.06, 1.05, z + 0.06)), M.wood());
  const drum = new THREE.CylinderGeometry(0.2, 0.2, 0.55, 18); drum.rotateZ(Math.PI / 2); b.add(drum, lam("mailDrum", () => ({ color: "#8f7a5a" })), new THREE.Matrix4().makeTranslation(x, 1.27, z));
  for (const dx of [-0.2, 0.2]) { const h = new THREE.CylinderGeometry(0.205, 0.205, 0.03, 18); h.rotateZ(Math.PI / 2); b.add(h, lam("mailHoop", () => ({ color: "#6b5a44" })), new THREE.Matrix4().makeTranslation(x + dx, 1.27, z)); }
  b.add(boxGeo(V(x - 0.3, 1.04, z - 0.16), V(x + 0.3, 1.08, z + 0.16)), M.wood());
};
/** sandstone plinth and the painted shield board (unlit) for the coat-of-arms tableau; faces +z */
export const plinth = (root: THREE.Object3D, b: Batch, x: number, z: number, drawShield: (g: CanvasRenderingContext2D) => void) => {
  b.add(boxGeo(V(x - 1.3, 0, z - 0.6), V(x + 1.3, 0.7, z + 0.6), 1), lam("sandstone", () => ({ color: "#d9b98a" })));
  b.add(boxGeo(V(x - 1.42, 0.7, z - 0.7), V(x + 1.42, 0.84, z + 0.7), 1), lam("sandstoneL", () => ({ color: "#e6c99c" })));
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({ map: shieldTex(drawShield), alphaTest: 0.5, color: new THREE.Color(0.86, 0.84, 0.8), fog: true }));
  board.position.set(x, 0.84 + 0.95, z + 0.06); board.layers.set(NOINK); root.add(board);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, 0.08), M.wood()); back.position.set(x, 1.6, z - 0.02); back.castShadow = true; root.add(back);
  return board;
};

const damWater = () => { const t = ctex("damWater", 1024, 1024, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1024, 1024);
  const gr = g.createRadialGradient(512, 512, 60, 512, 512, 512); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(150,150,150,0.55)");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  g.lineCap = "round";
  for (let i = 0; i < 160; i++) { const x = U(r, 80, 944), y = U(r, 80, 944), l = U(r, 20, 70); if (Math.hypot(x - 512, y - 512) > 470) continue;
    g.strokeStyle = r() < 0.7 ? "rgba(255,255,255,0.9)" : "rgba(120,120,140,0.35)"; g.lineWidth = U(r, 3, 6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); }
}); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
// ---------------- farm dam: water disc + earth bank (lathe) ----------------
export const dam = (root: THREE.Object3D, x: number, z: number, r: number) => {
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) { const u = i / 16, rr = r - 0.6 + u * 7.5, y = -0.6 + 2.2 * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (u < 0.72 ? 1 : 1 - (u - 0.72) / 0.28); prof.push(new THREE.Vector2(rr, Math.max(0.0, y))); }
  prof.reverse();
  const bank = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), lam("damBank", () => ({ color: "#c47d4e" })));
  bank.position.set(x, 0, z); bank.receiveShadow = true; bank.castShadow = true; root.add(bank);
  const wm = new THREE.MeshBasicMaterial({ color: "#6fa6b4", map: damWater(), fog: true });
  const water = new THREE.Mesh(new THREE.CircleGeometry(r + 0.4, 64).rotateX(-Math.PI / 2), wm);
  water.position.set(x, 0.35, z); water.layers.set(NOINK); root.add(water);
  const mud = new THREE.Mesh(new THREE.RingGeometry(r - 0.4, r + 1.4, 64).rotateX(-Math.PI / 2), lam("damMud", () => ({ color: "#9d6a46" })));
  mud.position.set(x, 0.33, z); root.add(mud);
  return water;
};

// ---------------- wheat: one instanced mesh of crossed tuft cards, swaying in the wind ----------------
export const WIND = { uTime: { value: 0 } };
export const wheatField = (root: THREE.Object3D, zones: [number, number, number, number, number][], keep: (x: number, z: number) => boolean) => {
  // zone: [x0, x1, z0, z1, spacing]
  const r = rng(77), mats: THREE.Matrix4[] = [];
  for (const [x0, x1, z0, z1, sp] of zones)
    for (let x = x0; x < x1; x += sp) for (let z = z0; z < z1; z += sp) {
      const px = x + (r() - 0.5) * sp * 0.9, pz = z + (r() - 0.5) * sp * 0.9;
      if (!keep(px, pz)) continue;
      const s = 0.75 + r() * 0.25;
      mats.push(new THREE.Matrix4().compose(V(px, 0, pz), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * TAU), V(s * 1.05, s * (0.72 + r() * 0.12), s * 1.05)));
    }
  // three crossed quads, 1 m wide, base at y = 0
  const parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 3; k++) { const p = new THREE.PlaneGeometry(1, 1); p.translate(0, 0.5, 0); p.rotateY((k * Math.PI) / 3); parts.push(p); }
  const geo = new THREE.BufferGeometry();
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  let base = 0;
  for (const p of parts) {
    const P = p.attributes.position, N = p.attributes.uv;
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(0, 1, 0); uv.push(N.getX(i), N.getY(i)); }
    const I = p.index!; for (let i = 0; i < I.count; i++) idx.push(base + I.getX(i));
    base += P.count;
  }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const mat = twoTone(new THREE.MeshLambertMaterial({ map: wheatTuft(0), alphaTest: 0.45, side: THREE.DoubleSide }), 0.5);
  const tt = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, rr) => {
    tt(sh, rr);
    Object.assign(sh.uniforms, WIND);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vec4 wpI = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float sw = sin(uTime * 1.7 + wpI.x * 0.35 + wpI.z * 0.22) * 0.6 + sin(uTime * 2.9 + wpI.x * 0.9) * 0.25;
        transformed.x += sw * 0.09 * uv.y * uv.y; transformed.z += sw * 0.05 * uv.y * uv.y;`);
    // both faces of the crossed cards are lit like the ground they stand on (DoubleSide would flip the back to shade)
    sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n  normal = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );");
  };
  mat.customProgramCacheKey = () => "wheat4";
  const im = new THREE.InstancedMesh(geo, mat, mats.length);
  mats.forEach((m, i) => im.setMatrixAt(i, m));
  im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false; im.layers.set(NOINK);
  root.add(im);
  return im;
};

// ---------------- gum trees: pale trunks that fork, sparse olive canopy clumps ----------------
const GUM_LEAF = ["#7f9459", "#8aa063", "#71864f"];
export const gumTree = (b: Batch, x: number, z: number, h: number, seed: number) => {
  const r = rng(seed), bark = lam("gumBark", () => ({ color: "#e6ddcd" })), lobe = new THREE.SphereGeometry(1, 14, 10);
  const limb = (a: THREE.Vector3, c: THREE.Vector3, r0: number, r1: number) => {
    const g = new THREE.CylinderGeometry(r1, r0, 1, 8, 1, true); g.translate(0, 0.5, 0);
    g.applyMatrix4(new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, a.distanceTo(c), 1)));
    b.add(g, bark);
  };
  const base = V(x, -0.2, z), fork = V(x + U(r, -0.6, 0.6), h * 0.42, z + U(r, -0.6, 0.6));
  limb(base, fork, 0.045 * h, 0.03 * h);
  const n = 3 + Math.floor(r() * 2);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + r(), tip = V(fork.x + Math.cos(a) * h * U(r, 0.16, 0.3), h * U(r, 0.7, 0.88), fork.z + Math.sin(a) * h * U(r, 0.16, 0.3));
    limb(fork, tip, 0.028 * h, 0.012 * h);
    const leaf = lam("gumLeaf" + (i % 3), () => ({ color: GUM_LEAF[i % 3] }));
    for (let k = 0; k < 3; k++) {
      const rad = h * U(r, 0.08, 0.13);
      b.add(lobe, leaf, new THREE.Matrix4().compose(V(tip.x + U(r, -1, 1) * h * 0.08, tip.y + U(r, -0.2, 0.6) * h * 0.08, tip.z + U(r, -1, 1) * h * 0.08), new THREE.Quaternion(), V(rad * 1.3, rad * 0.75, rad * 1.3)));
    }
  }
};

/** far rolling hills ring (fogged to the horizon colour) */
export const hills = (root: THREE.Object3D) => {
  const g = new THREE.BufferGeometry(), N = 160, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * TAU, h = 10 + 9 * Math.sin(a * 3 + 1) + 6 * Math.sin(a * 7 + 2) + 4 * Math.sin(a * 13);
    for (const [rr, y] of [[520, -1], [560, h], [700, h * 1.4]]) pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr);
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k, c = (i + 1) * 3 + k; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, lam("hills", () => ({ color: "#a99064", side: THREE.DoubleSide })));
  m.receiveShadow = false; root.add(m);
};
export { TONE };
