// Everyone in the dancing plague, per shot: Frau Troffea, her neighbours, the dancing crowd (thirty, then hundreds),
// the chronicler, the physicians with their urine glasses, the council, carpenters, pipers, drummers, the hired
// professional dancers, the herald, the priest at the St. Vitus shrine, the wagon horse, and the 2D effects.
// Characters are lit camera-facing cards drawn by toon.ts into a pooled canvas cache (same machinery as the emu short).
import * as THREE from "three";
import { Pen, bodyFront, fxBurst, fxContact, fxShadow, fxDust, fxStars, fxNote, Outfit, Expr, FrontOpts, Hold } from "./toon";
import { fxSweat, fxBlood, fxSeal, fxRye, fxLeaf, fxHeat, horseSide } from "./fx2";
import { FPS, SHOTS, VT, TDOOR, TSPOT, STAGE, STAGE_H, HALL, STALL, STALL2, WELL, SHRINE, troffeaWalk, tEnergy, cartZ, smooth, clamp01, easeOut } from "./story";
import { hillY, roadX } from "./medieval";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

export type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number] };
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : d < 45 ? [240, 400, 0.4] : [120, 200, 0.2];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
let NOW = 0;
const findSun = (cam: CamInfo, out: THREE.Vector3) => { if (cam.sun) out.copy(cam.sun).normalize(); return out; };
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1, dl = Math.hypot(dx, dz) || 1;
  const c = (tx * dx + tz * dz) / tl / dl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- blinks ----------------
const LEAD = 2 / FPS;
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));


// ---------------- ground shadows ----------------
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.24, 0.2, 0.3], golden: [0.26, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.5, 0.44, 0.56];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c, w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};


// ---------------- the people of Strasbourg, 1518 ----------------
const SKINS = ["#ffe2c2", "#f5c9a0", "#f1d0b4", "#e8b48f", "#f7d6bc"];
const MEN: Outfit[] = [
  { jacket: "#8a5a3a", pants: "#4a3a2a", boots: "#3a2a22", hat: "hood", hatCol: "#5a7a3a" },
  { jacket: "#7a3a3a", pants: "#3a3a4a", boots: "#3a2a22", hat: "hair", hair: "#6a4a2a" },
  { jacket: "#3f5a7a", pants: "#6a2a2a", boots: "#4a3526", hat: "barett", hatCol: "#2a2430" },
  { jacket: "#a08050", pants: "#4a4030", boots: "#3a2a22", hat: "hood", hatCol: "#8a3a3a" },
  { jacket: "#5a6a3a", pants: "#5a4632", boots: "#3a2a22", hat: "hair", hair: "#c9a050" },
  { jacket: "#c9b48a", pants: "#3a4a5a", boots: "#4a3526", hat: "barett", hatCol: "#8a2a2a", moustache: "#5a3b26" },
  { jacket: "#6a4a6a", pants: "#4a3a2a", boots: "#3a2a22", hat: "hair", hair: "#2a2026", build: "stout" },
  { jacket: "#b8763a", pants: "#3a3a3a", boots: "#3a2a22", hat: "hood", hatCol: "#3f5a7a" },
];
const WOMEN: Outfit[] = [
  { jacket: "#8a3a3a", pants: "#3a3040", boots: "#4a3526", dress: "#a8483e", apron: "#eee2c8", hat: "coif" },
  { jacket: "#4a6a4a", pants: "#3a3040", boots: "#4a3526", dress: "#5f7f50", hat: "coif" },
  { jacket: "#6a5a3a", pants: "#3a3040", boots: "#3a2a22", dress: "#9a7a4a", apron: "#f0e8d4", hat: "coif" },
  { jacket: "#3f5a7a", pants: "#3a3040", boots: "#3a2a22", dress: "#5a7aa0", hat: "hair", hair: "#7a4a2a" },
  { jacket: "#7a5a7a", pants: "#3a3040", boots: "#4a3526", dress: "#9a6a8a", apron: "#eee2c8", hat: "coif", hatCol: "#e8dcc0" },
  { jacket: "#a8783a", pants: "#3a3040", boots: "#3a2a22", dress: "#c9a060", hat: "hair", hair: "#c9a050" },
  { jacket: "#5a3a2a", pants: "#3a3040", boots: "#3a2a22", dress: "#7a4a32", apron: "#e8dcc0", hat: "coif" },
  { jacket: "#3a5a5a", pants: "#3a3040", boots: "#4a3526", dress: "#4a7a7a", hat: "hood", hatCol: "#7a4a3a" },
];
const folk = (i: number): Outfit => {
  const w = hh(i, 41) < 0.5, l = w ? WOMEN : MEN, o = l[Math.floor(hh(i, 42) * l.length) % l.length];
  return { ...o, skin: SKINS[Math.floor(hh(i, 43) * SKINS.length) % SKINS.length] };
};
const TROFFEA: Outfit = { jacket: "#3f5f80", pants: "#3a3040", boots: "#5a3b2a", dress: "#4f7aa0", apron: "#efe4cc", hat: "coif", skin: "#f7d6bc" };
const TROFFEA_RED: Outfit = { ...TROFFEA, boots: "#c8323a" };
const PHYS: Outfit[] = [
  { jacket: "#2a2430", pants: "#2a2430", boots: "#2a2026", dress: "#2c2634", fur: "#7a5a3e", collar: "#f2eee4", hat: "barett", hatCol: "#1e1a22", moustache: "#8a8a8a", build: "stout", skin: "#f5c9a0" },
  { jacket: "#3a2a4a", pants: "#2a2430", boots: "#2a2026", dress: "#3e2e4e", fur: "#6a4a32", collar: "#f2eee4", hat: "barett", hatCol: "#1e1a22", skin: "#ffe2c2" },
  { jacket: "#1e2a3a", pants: "#2a2430", boots: "#2a2026", dress: "#243244", fur: "#8a6a4a", hat: "barett", hatCol: "#3a1e22", skin: "#f1d0b4" },
];
const COUNCIL: Outfit[] = [
  { jacket: "#9a2a2a", pants: "#2a2430", boots: "#2a2026", dress: "#a83030", fur: "#5a3a2a", hat: "barett", hatCol: "#1e1a22", moustache: "#c8c8c8", build: "stout", skin: "#f5c9a0" },
  { jacket: "#7a2430", pants: "#2a2430", boots: "#2a2026", dress: "#8a2a36", fur: "#e8dcc8", hat: "barett", hatCol: "#1e1a22", skin: "#ffe2c2" },
];
const HERALD: Outfit = { jacket: "#f0ece0", pants: "#b8323a", boots: "#3a2a22", hat: "barett", hatCol: "#b8323a", feather: "#f4f0e6", belt: null, sash: "#b8323a", skin: "#f1d0b4" };
const PIPER: Outfit = { jacket: "#c8a040", pants: "#3a5a3a", boots: "#3a2a22", hat: "hood", hatCol: "#4f7a3a", skin: "#f5c9a0", build: "stout" };
const DRUMMER: Outfit = { jacket: "#3a5a8a", pants: "#a83030", boots: "#3a2a22", hat: "barett", hatCol: "#2a2430", feather: "#e8c040", skin: "#ffe2c2", moustache: "#6a4a30" };
const FIDDLER: Outfit = { jacket: "#7a3a5a", pants: "#3a3a4a", boots: "#3a2a22", hat: "hair", hair: "#3a2a22", skin: "#e8b48f" };
const PRO_M: Outfit = { jacket: "#e8c040", pants: "#c83a3a", boots: "#3a2a22", hat: "barett", hatCol: "#2a6a4a", feather: "#ffffff", sash: "#2a6a4a", skin: "#f5c9a0" };
const PRO_W: Outfit = { jacket: "#e8c040", pants: "#3a3040", boots: "#c83a3a", dress: "#c83a5a", apron: undefined, hat: "hair", hair: "#7a3a2a", skin: "#ffe2c2" };
const CARPENTER: Outfit[] = [
  { jacket: "#a07850", pants: "#4a3a2a", boots: "#3a2a22", hat: "hood", hatCol: "#6a5a3a", braces: "#5a3a22" },
  { jacket: "#7a6a4a", pants: "#3a3a3a", boots: "#3a2a22", hat: "hair", hair: "#9a6a3a", braces: "#5a3a22", build: "stout" },
];
const CHRONICLER: Outfit = { jacket: "#3a4a3a", pants: "#2a2430", boots: "#2a2026", dress: "#3e5040", fur: "#6a4a32", hat: "barett", hatCol: "#1e1a22", skin: "#f5c9a0" };
const PRIEST: Outfit = { jacket: "#6a4a32", pants: "#3a2a22", boots: "#3a2a22", dress: "#6a4a32", hat: "hood", hatCol: "#5a3e2a", belt: null, skin: "#f1d0b4", build: "stout" };
const BAKER: Outfit = { jacket: "#e8dcc0", pants: "#6a5a4a", boots: "#3a2a22", hat: "hood", hatCol: "#d9cdb0", apron: "#f4f0e6", skin: "#f5c9a0", build: "stout", moustache: "#7a5236" };
const NEIGHBOUR_W: Outfit = { jacket: "#6a4a3a", pants: "#3a3040", boots: "#3a2a22", dress: "#8a6a4a", apron: "#eee2c8", hat: "coif", skin: "#f1d0b4" };

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, scale = 1, mirror = false): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2 * scale, z)) / scale;
  const [w, h, k] = tier(d);
  const light = light2D(cam, mirror), seed = ((who.i * 5 + 3) % 7) + 1;
  const f2: FrontOpts = { ...fo, light, seed };
  if (d > 9 && f2.phase !== undefined) f2.phase = q(f2.phase, d > 25 ? 8 : 16);
  if (d > 9 && f2.beat !== undefined) f2.beat = q(f2.beat, 8);
  if (d > 9 && f2.energy !== undefined) f2.energy = q(f2.energy, 4);
  const key = `F|${who.okey}|${fkey(f2)}`;
  return { key, x, y, z, scale, mirror, draw: (p) => bodyFront(p, who.o, f2), size: [w, h, k] };
};
const P = (out: Stage, cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, o: { scale?: number; mirror?: boolean; shadow?: boolean } = {}) => {
  out.places.push(person(cam, who, x, y, z, { blink: lidAt(NOW, who.i), ...fo }, o.scale ?? 1, o.mirror ?? false));
  if (o.shadow !== false && cam.pos.distanceTo(tmp.set(x, y, z)) < 30) blob(out, x, y, z, o.scale ?? 1);
};

// ---------------- dancers ----------------
const DEXPR: Expr[] = ["pained", "manic", "weary", "beg", "dazed", "manic", "pained", "shock"];
type DOpt = { energy?: number; expr?: Expr; pose?: FrontOpts["pose"]; o?: Outfit; okey?: string; speed?: number; y?: number; scale?: number };
/** one dancer: hopping reel; phase speed ~1.5 Hz, slight per-person variation; the hop lifts the card */
const dancer = (out: Stage, cam: CamInfo, i: number, x: number, z: number, t: number, o: DOpt = {}) => {
  const E = o.energy ?? 0.65 + 0.35 * hh(i, 51);
  const ph = (t * (o.speed ?? 1.25 + 0.5 * hh(i, 52)) + hh(i, 53)) % 1;
  const hop = 0.13 * E * Math.abs(Math.sin(Math.PI * 2 * ph));
  const pose = o.pose ?? (["up", "flail", "up", "hips", "beg", "flail"] as const)[Math.floor(hh(i, 54) * 6) % 6];
  const expr = o.expr ?? DEXPR[Math.floor(hh(i, 55) * DEXPR.length) % DEXPR.length];
  const who: Who = { i, o: o.o ?? folk(i), okey: o.okey ?? `d${Math.floor(hh(i, 41) * 1000) % 997}` };
  P(out, cam, who, x, (o.y ?? 0) + hop, z, { mode: "dance", phase: ph, energy: E, pose, expr, facing: hh(i, 56) < 0.3 ? -1 : hh(i, 56) > 0.7 ? 1 : 0 }, { scale: o.scale ?? 0.95 + 0.1 * hh(i, 57), mirror: hh(i, 58) < 0.5 });
  out.places[out.places.length - 1].roll = 0.11 * E * Math.sin(Math.PI * 2 * ph + 1.3);
};
/** a crowd in an ellipse (cx, cz, rx, rz); `keep` filters positions; dancers too close to the lens are left out */
const crowd = (out: Stage, cam: CamInfo, t: number, n: number, cx: number, cz: number, rx: number, rz: number, base: number, o: DOpt & { keep?: (x: number, z: number) => boolean; near?: number } = {}) => {
  for (let k = 0; k < n; k++) {
    const i = base + k, a = hh(i, 1) * Math.PI * 2, r = Math.sqrt(hh(i, 2));
    const wob = 0.3 * Math.sin(t * 0.7 + i);
    const x = cx + Math.cos(a) * r * rx + wob * Math.cos(i), z = cz + Math.sin(a) * r * rz + wob * Math.sin(i);
    if (o.keep && !o.keep(x, z)) continue;
    if (Math.hypot(x - cam.pos.x, z - cam.pos.z) < (o.near ?? 1.6)) continue;
    dancer(out, cam, i, x, z, t, o);
  }
};
const onSquare = (x: number, z: number) => x > -18.5 && x < 18.5 && z > -23 && z < 16.5 && !(x > 4.8 && x < 15.2 && z > -9.6 && z < -2.4);
const notes = (out: Stage, t: number, x: number, y: number, z: number, n = 3, col = "#2a2a44") => {
  for (let k = 0; k < n; k++) {
    const u = (t * 0.7 + k / n) % 1, kind = k % 2;
    out.fx.push({ key: `note${kind}${col}`, cw: 220, ch: 240, draw: (p) => fxNote(p, kind, col), x: x + 0.5 * Math.sin(u * 6 + k) + (k - 1) * 0.3, y: y + 1.6 * u, z, w: 0.28 * (1 - u * 0.3), h: 0.3 * (1 - u * 0.3), rot: 0.3 * Math.sin(u * 8 + k) });
  }
};
const sweat = (out: Stage, t: number, x: number, y: number, z: number, k = 0) => {
  const u = (t * 1.3 + k * 0.37) % 1, s = k % 2 ? 1 : -1;
  out.fx.push({ key: "sweat", cw: 120, ch: 160, draw: fxSweat, x: x + s * (0.2 + 0.35 * u), y: y + 0.3 * u - 0.6 * u * u, z, w: 0.07, h: 0.09, rot: s * 0.5 });
};
const dust = (out: Stage, t: number, t0: number, life: number, x: number, y: number, z: number, s: number, seed: number) => {
  const u = (t - t0) / life;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 24);
  out.fx.push({ key: `dust${uq}|${seed % 3}`, cw: 300, ch: 300, draw: (p) => fxDust(p, uq, seed % 3), x, y: y + 0.4 * s * u, z, w: s * (0.8 + 0.6 * u), h: s * (0.8 + 0.6 * u), soft: true });
};
const burst = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s = 1, col = "#fff3b0") => {
  const u = (t - t0) / 0.3;
  if (u < 0 || u >= 1) return;
  out.fx.push({ key: `burst${q(u, 20)}${col}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 20), col), x, y, z, w: s, h: s });
};
/** the band on the stage: piper, drummer, fiddler (playing unless `stop` time passed) */
const band = (out: Stage, cam: CamInfo, t: number, stop = 1e9) => {
  const play = t < stop, y = STAGE_H, bz = STAGE[2] + 1.0;
  const fr = play ? t : stop;
  P(out, cam, { i: 701, o: PIPER, okey: "piper" }, STAGE[0] - 1.5, y, bz, { mode: "stand", hold: "bagpipe", expr: play ? "whistle" : "shock", tilt: play ? 3 * Math.sin(fr * 4) : 0 });
  P(out, cam, { i: 702, o: DRUMMER, okey: "drummer" }, STAGE[0] + 0.5, y, bz, { mode: "stand", hold: "drum", beat: play ? (fr * 2.6) % 1 : 0.5, expr: play ? "grin" : "shock" });
  P(out, cam, { i: 703, o: FIDDLER, okey: "fiddler" }, STAGE[0] + 2.4, y, bz - 0.2, { mode: "stand", wave: play ? Math.sin(fr * 9) : 0, expr: play ? "smile_closed" : "shock", facing: -1 });
  if (play) notes(out, t, STAGE[0] + 0.5, y + 2.0, bz, 4, "#2a2a44");
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light; NOW = t;
  findSun(cam, SUN);
  const T0: Who = { i: 1, o: TROFFEA, okey: "trof" };
  const TR: Who = { i: 1, o: TROFFEA_RED, okey: "trofR" };
  const [tx, , tz] = TSPOT;
  switch (id) {
    case 1: { // aerial: the square already holds market life, people far below
      for (let k = 0; k < 40; k++) { const i = 2000 + k, x = (hh(i, 1) - 0.5) * 34, z = (hh(i, 2) - 0.5) * 36 - 4; P(out, cam, { i, o: folk(i), okey: `f${i % 37}` }, x, 0, z, { mode: "stand", expr: "neutral" }, { shadow: false }); }
      break;
    }
    case 2: {
      const w = troffeaWalk(t), E = tEnergy(t);
      if (w.out) {
        if (E > 0) P(out, cam, T0, w.x, 0.06 * E * Math.abs(Math.sin(Math.PI * 2 * ((t - 6.3) * 1.1))), w.z, { mode: "dance", phase: ((t - 6.3) * 1.1 + 10) % 1, energy: E, pose: "up", expr: t < VT.dance ? "neutral" : "dazed", facing: 0, look: 0 });
        else P(out, cam, T0, w.x, 0, w.z, { mode: w.walk ? "stroll" : "stand", phase: (t * 1.8) % 1, expr: "neutral", facing: w.walk ? -1 : 0, look: t > 5.6 ? 0.3 * Math.sin((t - 5.6) * 2) : 0 });
      }
      // a few passers-by further down the lane
      P(out, cam, { i: 30, o: folk(30), okey: "pb30" }, 1.6, 0, 30, { mode: "stand", expr: "neutral" });
      P(out, cam, { i: 31, o: folk(31), okey: "pb31" }, -1.8, 0, 26, { mode: "stand", expr: "neutral", facing: 1 });
      break;
    }
    case 3: {
      const late = t > VT.doesntStop - LEAD;
      if (!late) {
        P(out, cam, { i: 40, o: BAKER, okey: "baker" }, 2.2, 0, 38.6, { mode: "stand", hold: "bread", expr: t < VT.noReason ? "shock" : "nervous", facing: -1 });
        P(out, cam, { i: 41, o: NEIGHBOUR_W, okey: "nbw" }, 2.45, 0, 40.3, { mode: "stand", expr: "shock", facing: -1, look: -0.2 });
      }
      dancer(out, cam, 1, tx, tz, t, { o: TROFFEA, okey: "trof", energy: 1, pose: late ? "flail" : "up", expr: "dazed", speed: 1.4 });
      break;
    }
    case 4: case 5: {
      dancer(out, cam, 1, tx, tz, t, { o: TROFFEA, okey: "trof", energy: id === 4 ? 1 : 0.8, pose: "up", expr: id === 4 ? "dazed" : "weary", speed: 1.4 });
      // neighbours come and go (time lapse): different sets in each look
      const set = id === 4 ? [50, 51, 52] : [53, 54];
      set.forEach((i, k) => P(out, cam, { i, o: folk(i), okey: `nb${i}` }, (k % 2 ? 2.2 : -2.0), 0, 36 + k * 3.5, { mode: "stand", expr: "nervous", facing: k % 2 ? -1 : 1 }));
      break;
    }
    case 6: {
      dancer(out, cam, 1, tx, tz, t, { o: TROFFEA, okey: "trof", energy: 0.95, pose: "up", expr: "pained", speed: 1.4 });
      const n = Math.min(6, Math.floor(1 + (t - 13.3) * 4));
      out.fx.push({ key: `blood${n}`, cw: 256, ch: 256, draw: (p) => fxBlood(p, n), x: tx + 0.05, y: 0.015, z: tz + 0.25, w: 0.7, h: 0.7, flat: true });
      break;
    }
    case 7: {
      dancer(out, cam, 1, tx, tz, t, { o: TROFFEA, okey: "trof", energy: 0.85, pose: "wipe", expr: "weary", speed: 1.2 });
      for (let k = 0; k < 3; k++) sweat(out, t, tx, 1.7, tz + 0.1, k);
      break;
    }
    case 8: { // the lane fills: ~34 dancers between the square and Troffea's door
      dancer(out, cam, 1, tx, 25, t, { o: TROFFEA, okey: "trof", energy: 0.9, pose: "up", expr: "dazed" });
      const nIn = Math.floor(14 + 20 * smooth((t - 15.9) / 2.4));
      for (let k = 0; k < 34; k++) {
        if (k >= nIn) continue;
        const i = 100 + k, x = (hh(i, 1) - 0.5) * 5.0, z = 18.5 + hh(i, 2) * 14;
        dancer(out, cam, i, x, z, t, {});
      }
      break;
    }
    case 9: { // the chronicler writes; the crowd dances on the square beyond
      P(out, cam, { i: 60, o: CHRONICLER, okey: "chron" }, -3.6, 0, 15.2, { mode: "stand", hold: "book", beat: t * 0.8, expr: "stern", facing: 1, headTilt: -4 });
      crowd(out, cam, t, 120, 0, -4, 16, 15, 200, { keep: onSquare });
      break;
    }
    case 10: case 22: { // hundreds on the square (+ the band on stage in 22)
      crowd(out, cam, t, id === 10 ? 380 : 430, 0, -4, 18, 17.5, 200, { keep: onSquare });
      if (id === 22) {
        band(out, cam, t);
        P(out, cam, { i: 720, o: PRO_M, okey: "proM" }, STAGE[0] - 2.5, STAGE_H, STAGE[2] - 1.2, { mode: "dance", phase: (t * 1.6) % 1, energy: 1, pose: "hips", expr: "grin" });
        P(out, cam, { i: 721, o: PRO_W, okey: "proW" }, STAGE[0] + 2.5, STAGE_H, STAGE[2] - 1.2, { mode: "dance", phase: (t * 1.6 + 0.5) % 1, energy: 1, pose: "up", expr: "grin" });
      }
      break;
    }
    case 11: {
      const sub = t < 23.87 - LEAD ? 0 : t < 25.18 - LEAD ? 1 : t < 26.15 - LEAD ? 2 : 3;
      if (sub === 0) crowd(out, cam, t, 220, 0, -4, 17, 16, 200, { keep: onSquare, near: 3.2 });
      if (sub === 1) {
        dancer(out, cam, 333, -0.6, -1.2, t, { energy: 1, pose: "up", expr: "pained", o: folk(333), okey: "heat" });
        crowd(out, cam, t, 140, 0, -8, 17, 13, 200, { keep: (x, z) => onSquare(x, z) && z < -3 });
        const u = (t * 0.8) % 1;
        out.fx.push({ key: `heat${q(u, 16)}`, cw: 300, ch: 300, draw: (p) => fxHeat(p, q(u, 16)), x: -0.6, y: 2.5, z: -1.3, w: 1.2, h: 1.2, soft: true });
        for (let k = 0; k < 3; k++) sweat(out, t, -0.6, 2.0, -1.1, k);
      }
      if (sub >= 2) {
        dancer(out, cam, 334, 1.8, 0, t, { energy: 0.9, pose: sub === 2 ? "beg" : "up", expr: sub === 2 ? "beg" : "weary", o: { ...WOMEN[0], skin: "#f5c9a0" }, okey: "begW", speed: 1.3 });
        crowd(out, cam, t, 200, 0, -6, 17, 14, 200, { keep: (x, z) => onSquare(x, z) && Math.hypot(x - 1.8, z) > 1.4 });
      }
      break;
    }
    case 12: { // three physicians walk in from the lane, through the dancers
      const u = clamp01((t - 27.2) / 2.4), z0 = 19 - 6 * smooth(u);
      PHYS.forEach((o, k) => P(out, cam, { i: 80 + k, o, okey: `phys${k}` }, (k - 1) * 1.05, 0, z0 + (k === 1 ? -0.4 : 0.2), { mode: u < 1 ? "stroll" : "stand", phase: (t * 1.5 + k * 0.3) % 1, expr: "stern", hold: k === 1 ? "flask" : null, facing: 0 }));
      crowd(out, cam, t, 90, 0, 6, 15, 9, 500, { keep: (x, z) => onSquare(x, z) && Math.abs(x) > 2.4 || z < 6, near: 2.2 });
      break;
    }
    case 13: case 14: case 15: {
      const hb = t > VT.hotBlood - LEAD;
      const ex: Expr = id === 13 ? (hb ? "sure" : "stern") : id === 14 ? "neutral" : t < VT.dancing - LEAD ? "grin" : "laugh";
      const hold: Hold = id === 13 ? "flask" : "finger";
      P(out, cam, { i: 81, o: PHYS[0], okey: "phys0" }, 0, 0, 12, { mode: "stand", hold, expr: ex, facing: 0, look: id === 13 && !hb ? -0.4 : 0, headTilt: id === 13 && !hb ? -8 : 0 });
      if (id === 13) {
        P(out, cam, { i: 82, o: PHYS[1], okey: "phys1" }, -1.2, 0, 12.8, { mode: "stand", expr: "stern", facing: 1 });
        P(out, cam, { i: 83, o: PHYS[2], okey: "phys2" }, 1.25, 0, 12.9, { mode: "stand", expr: hb ? "sure" : "stern", facing: -1 });
      }
      crowd(out, cam, t, 120, 0, 3, 16, 9, 600, { keep: (x, z) => onSquare(x, z) && z < 10.5 });
      if (id === 15 && t > VT.dancing - LEAD) notes(out, t, 0.9, 1.9, 12, 3, "#b8323a");
      break;
    }
    case 16: { // a councillor unlocks the guild hall; the doors swing open; dancers drift toward it
      P(out, cam, { i: 90, o: COUNCIL[0], okey: "cnc0" }, 19.3, 0.6, -6.3, { mode: "stand", hold: t < 35.3 ? "keys" : null, wave: t > 35.6 ? Math.sin(t * 6) * 0.5 : undefined, expr: "stern", facing: 1 });
      P(out, cam, { i: 91, o: COUNCIL[1], okey: "cnc1" }, 17.4, 0, -6.9, { mode: "stand", expr: "nervous", facing: 1 });
      crowd(out, cam, t, 60, 12, -10, 6, 7, 700, { keep: (x, z) => x < 18.5 && x > 4 });
      break;
    }
    case 17: { // carpenters hammer the stage together
      const k1 = (t * 3.2) % 1, k2 = (t * 3.2 + 0.45) % 1;
      P(out, cam, { i: 92, o: CARPENTER[0], okey: "carp0" }, 7.0, 0, -2.2, { mode: "stand", prop: ["hammer", Math.abs(Math.sin(Math.PI * k1))], expr: "stern", facing: 1 });
      P(out, cam, { i: 93, o: CARPENTER[1], okey: "carp1" }, 12.6, 0, -2.0, { mode: "stand", prop: ["hammer", Math.abs(Math.sin(Math.PI * k2))], expr: "grin", facing: -1 });
      for (const [tt, x] of [[37.4, 7.6], [37.8, 12.1], [38.1, 9.8]] as const) burst(out, t, tt, x, 1.35, -2.6, 0.5, "#fff6d6");
      crowd(out, cam, t, 140, -3, -4, 14, 14, 800, { keep: (x, z) => onSquare(x, z) && x < 4.2 });
      break;
    }
    case 18: { // the councillor pays the musicians
      const paid = t > VT.hired + 0.4;
      P(out, cam, { i: 90, o: COUNCIL[0], okey: "cnc0" }, 8.2, 0, -1.6, { mode: "stand", hold: paid ? null : "purse", expr: "sure", facing: 1 });
      P(out, cam, { i: 701, o: PIPER, okey: "piper" }, 9.8, 0, -2.3, { mode: "stand", hold: paid ? "bagpipe" : "purse", expr: paid ? "grin" : "smile", facing: -1 });
      P(out, cam, { i: 702, o: DRUMMER, okey: "drummer" }, 10.9, 0, -2.9, { mode: "stand", hold: "drum", beat: paid ? (t * 2.6) % 1 : 0.5, expr: "smile_closed", facing: -1 });
      if (paid) notes(out, t, 10.3, 1.9, -2.6, 3);
      crowd(out, cam, t, 80, 0, -6, 12, 12, 900, { keep: (x, z) => onSquare(x, z) && x < 5.5 });
      break;
    }
    case 19: case 20: case 21: {
      band(out, cam, t);
      if (id === 21) {
        const ph = (t * 1.6) % 1, fl = smooth((t - 42.6) / 0.4);
        P(out, cam, { i: 720, o: PRO_M, okey: "proM" }, STAGE[0] - 0.9, STAGE_H + 0.06 * Math.abs(Math.sin(Math.PI * 2 * ph)), STAGE[2] + 2.2, { mode: "dance", phase: ph, energy: fl, pose: "hips", expr: "grin", facing: 1 });
        P(out, cam, { i: 721, o: PRO_W, okey: "proW" }, STAGE[0] + 0.9, STAGE_H + 0.06 * Math.abs(Math.sin(Math.PI * 2 * (ph + 0.5))), STAGE[2] + 2.2, { mode: "dance", phase: (ph + 0.5) % 1, energy: fl, pose: "up", expr: "grin", facing: -1 });
      }
      crowd(out, cam, t, 160, 6, 2, 14, 6, 1000, { keep: (x, z) => onSquare(x, z) && z > -2.2 });
      break;
    }
    case 23: { // more people join from the lane
      for (let k = 0; k < 26; k++) {
        const i = 1100 + k, lag = hh(i, 3) * 1.2, u = Math.max(0, t - 45.9 - lag), z = 30 - 3.2 * u - hh(i, 2) * 4, x = (hh(i, 1) - 0.5) * 5;
        dancer(out, cam, i, x, z, t, { energy: 0.6 + 0.4 * clamp01(u) });
      }
      crowd(out, cam, t, 140, 0, -2, 17, 14, 200, { keep: (x, z) => onSquare(x, z) && z < 14 });
      break;
    }
    case 24: { // one collapses
      const tc = VT.collapsed + 0.45, down = t > tc;
      if (!down) dancer(out, cam, 1201, -2, 2, t, { energy: 0.7, pose: "flail", expr: "weary", o: folk(1203), okey: "col" });
      else {
        const u = clamp01((t - tc) / 0.25);
        P(out, cam, { i: 1201, o: folk(1203), okey: "col" }, -2, 0, 2, { mode: u < 1 ? "dance" : "fall", energy: 0.3, expr: "dazed" }, {});
        dust(out, t, tc, 0.6, -2, 0.05, 1.7, 0.6, 3);
        const st = (t * 0.9) % 1;
        out.fx.push({ key: `stars${q(st, 24)}`, cw: 420, ch: 210, draw: (p) => fxStars(p, q(st, 24)), x: -2.2, y: 0.85, z: 2, w: 0.7, h: 0.35 });
      }
      crowd(out, cam, t, 160, 0, -5, 16, 13, 200, { keep: (x, z) => onSquare(x, z) && Math.hypot(x + 2, z - 2) > 1.6 });
      break;
    }
    case 25: { // the herald unrolls the proclamation on the guild-hall steps; the band still plays
      P(out, cam, { i: 95, o: HERALD, okey: "herald" }, 19.6, 0.6, -8.3, { mode: "stand", hold: "scroll", expr: "stern", facing: 0 });
      P(out, cam, { i: 90, o: COUNCIL[0], okey: "cnc0" }, 19.8, 0.6, -6.6, { mode: "stand", expr: "stern", facing: -1 });
      P(out, cam, { i: 91, o: COUNCIL[1], okey: "cnc1" }, 19.8, 0.6, -10.2, { mode: "stand", expr: "sure", facing: 1 });
      crowd(out, cam, t, 120, 9, -2, 8, 8, 1300, { keep: (x, z) => onSquare(x, z) && x < 17.5 });
      break;
    }
    case 26: {
      const tb = VT.banned - 0.05;
      if (t < 52.9) { band(out, cam, t, VT.music + 1.0); crowd(out, cam, t, 60, 9, 2, 8, 4, 1000, { keep: (x, z) => onSquare(x, z) && z > -2.2, energy: t > VT.music + 1.0 ? 0.25 : 0.8 }); }
      else {
        P(out, cam, { i: 95, o: HERALD, okey: "herald" }, 19.6, 0.6, -8.3, { mode: "stand", hold: "scroll", expr: "stern", facing: 0 });
        const u = t - tb;
        if (u >= 0) out.fx.push({ key: `seal${q(Math.min(1, u), 20)}`, cw: 400, ch: 400, draw: (p) => fxSeal(p, q(Math.min(1, u), 20)), x: 19.6 - 0.06, y: 1.78, z: -8.3 + 0.0, w: 0.34, h: 0.34 });
        burst(out, t, tb, 19.5, 1.8, -8.25, 0.8, "#fff6d6");
      }
      break;
    }
    case 27: { // the wagon climbs the mountain road
      const z = cartZ(27, t), x = roadX(z), y = hillY(x, z), [SX, , SZ] = SHRINE;
      wagonLoad(out, cam, t, SX + x, y, SZ + z, x, z, true);
      break;
    }
    case 28: {
      const z = cartZ(28, t), x = roadX(z), y = hillY(x, z), [SX, , SZ] = SHRINE;
      wagonLoad(out, cam, t, SX + x, y, SZ + z, x, z, t < 57.2);
      P(out, cam, { i: 96, o: PRIEST, okey: "priest" }, SX + 0.6, hillY(0.6, 2.6), SZ + 2.6, { mode: "stand", hold: "cross", expr: "smile", facing: 0 });
      break;
    }
    case 29: {
      const [SX, , SZ] = SHRINE;
      if (t < 58.52) {
        P(out, cam, { i: 96, o: PRIEST, okey: "priest" }, SX - 0.4, hillY(-0.4, -4.6), SZ - 4.6, { mode: "stand", hold: "shoes", expr: "smile", facing: 0 });
        P(out, cam, T0, SX - 0.2, hillY(-0.2, -6.0), SZ - 6.0, { mode: "stand", expr: "nervous", facing: 0 }, { mirror: true });
      } else {
        const st = smooth((t - 58.6) / 0.5);
        P(out, cam, TR, SX - 0.6, hillY(-0.6, -6.5), SZ - 6.5, { mode: st > 0.05 ? "dance" : "stand", phase: (t * 0.9) % 1, energy: 0.35 * st, pose: "hips", expr: "relief" });
      }
      break;
    }
    case 30: { // by September: the dancers slow down and sit in the grass by the chapel; leaves fall
      const [SX, , SZ] = SHRINE;
      const slow = clamp01((t - 59.6) / 2.4);
      for (let k = 0; k < 7; k++) {
        const i = 1500 + k, x = -3 + (k % 4) * 1.9 + (hh(i, 1) - 0.5), z = -7.5 + Math.floor(k / 4) * 2.2 + (hh(i, 2) - 0.5);
        const stop = slow > 0.35 + 0.08 * k;
        if (stop) P(out, cam, { i, o: folk(i), okey: `sit${i}` }, SX + x, hillY(x, z), SZ + z, { mode: "sit", expr: "relief", facing: 0 });
        else dancer(out, cam, i, SX + x, SZ + z, t, { energy: 0.7 * (1 - slow), y: hillY(x, z), o: { ...folk(i), boots: "#c8323a" }, okey: `red${i}`, expr: "weary", speed: 0.9 });
      }
      const tStop = 61.75, x = 1.0, z = -5.6;
      if (t < tStop) dancer(out, cam, 1, SX + x, SZ + z, t, { o: TROFFEA_RED, okey: "trofR", energy: 0.8 * (1 - smooth((t - 60.2) / 1.6)), y: hillY(x, z), expr: "weary", speed: 0.9 - 0.4 * slow, pose: "up" });
      else P(out, cam, TR, SX + x, hillY(x, z), SZ + z, { mode: t < tStop + 0.35 ? "stand" : "sit", expr: "relief_open" });
      for (let k = 0; k < 10; k++) {
        const u = (t * 0.25 + hh(k, 7)) % 1;
        out.fx.push({ key: `leaf${k % 3}`, cw: 160, ch: 160, draw: (p) => fxLeaf(p, k % 3), x: SX - 4 + hh(k, 8) * 9 + 0.6 * Math.sin(u * 9 + k), y: hillY(0, -6) + 4.2 - 4.2 * u, z: SZ - 9 + hh(k, 9) * 6, w: 0.16, h: 0.16, rot: u * 6 + k });
      }
      break;
    }
    case 31: { // the empty square at dusk: nobody, one lost red shoe on the stage? -> a hat and a dropped drumstick
      break;
    }
    case 32: { // mass hysteria: a tight knot of frantic faces
      const pos: [number, number][] = [[0.3, -1.0], [-0.6, -1.6], [1.2, -1.8], [-1.3, -2.6], [0.4, -2.8], [2.0, -3.0], [-0.2, -4.0], [1.4, -4.4]];
      pos.forEach(([x, z], k) => dancer(out, cam, 1700 + k, x, z, t, { energy: 1, pose: "flail", expr: (["manic", "shock", "pained", "manic"] as const)[k % 4], speed: 1.9 }));
      crowd(out, cam, t, 120, 0, -9, 16, 10, 200, { keep: (x, z) => onSquare(x, z) && z < -5 });
      break;
    }
    case 33: { // poisoned bread: the baker eyes a loaf; a rye ear with black ergot spurs in the foreground
      P(out, cam, { i: 40, o: BAKER, okey: "baker" }, STALL[0] - 0.9, 0, STALL[2] + 0.1, { mode: "stand", hold: "bread", expr: "nervous", facing: 1, look: 0.3, headTilt: 6 });
      out.fx.push({ key: "rye", cw: 300, ch: 600, draw: fxRye, x: STALL[0] + 0.5, y: 1.25, z: STALL[2] + 0.15, w: 0.16, h: 0.32, rot: -0.35 });
      crowd(out, cam, t, 30, -8, 2, 6, 8, 1800, { keep: onSquare, energy: 0.6 });
      break;
    }
    case 34: { // a city at its breaking point: tired people by the well, the empty stall
      const sit: [number, number, number][] = [[-6.2, 9.7, 1850], [-9.9, 10.1, 1851], [-6.0, 7.0, 1852], [-10.3, 7.3, 1853]];
      for (const [x, z, i] of sit) P(out, cam, { i, o: folk(i), okey: `br${i}` }, x, 0, z, { mode: "sit", expr: i % 2 ? "weary" : "pained", facing: 0 });
      P(out, cam, { i: 1854, o: folk(1854), okey: "br1854" }, STALL2[0] + 1.2, 0, STALL2[2] + 1.0, { mode: "stand", expr: "weary", facing: -1 });
      break;
    }
    case 35: {
      if (t < VT.stras - LEAD) { // the red shoes in the lane: one tap on "summer"
        const tap = clamp01(1 - Math.abs(t - 71.4) / 0.35);
        P(out, cam, TR, tx, 0, tz, { mode: tap > 0 ? "dance" : "stand", phase: 0.25, energy: 0.6 * tap, pose: "hips", expr: "neutral" });
      } else {
        dancer(out, cam, 1, tx, tz, t, { o: TROFFEA_RED, okey: "trofR", energy: 1, pose: "up", expr: "grin" });
        for (let k = 0; k < 30; k++) { const i = 100 + k; dancer(out, cam, i, (hh(i, 1) - 0.5) * 5, 18.5 + hh(i, 2) * 20, t, {}); }
        crowd(out, cam, t, 380, 0, -4, 18, 17.5, 200, { keep: onSquare });
      }
      break;
    }
  }
  return out;
};

/** the wagon with dancers sitting in it + the horse in the shafts (road direction from z) */
const wagonLoad = (out: Stage, cam: CamInfo, t: number, wx: number, wy: number, wz: number, lx: number, lz: number, moving: boolean) => {
  const dx = roadX(lz + 1) - lx, n = Math.hypot(dx, 1), fx = dx / n, fz = 1 / n;
  const side = -fz, sideZ = fx; // left of travel
  for (let k = 0; k < 4; k++) {
    const along = -1.2 + k * 0.75, off = (k % 2 ? 0.4 : -0.4);
    const x = wx + fx * along + side * off, z = wz + fz * along + sideZ * off;
    const i = 1400 + k, o = k === 1 ? TROFFEA : folk(i);
    P(out, cam, { i, o, okey: k === 1 ? "trof" : `wg${i}` }, x, wy + 1.05, z, { mode: "sit", expr: k === 1 ? "weary" : (["dazed", "weary", "pained"] as const)[k % 3], tilt: moving ? 3 * Math.sin(t * 9 + k) : 0 }, { shadow: false });
  }
  // driver walking at the horse's head + the horse (side view card, mirrored to face the travel direction)
  const hx = wx + fx * 3.6, hz = wz + fz * 3.6, hy = hillY(hx - SHRINE[0], hz - SHRINE[2]);
  const ph = moving ? (t * 0.9) % 1 : 0;
  const mirror = fx * cam.right.x + fz * cam.right.z < 0;
  const d = cam.pos.distanceTo(tmp.set(hx, hy + 1, hz));
  const [w, h, k] = tier(d / 2);
  out.places.push({ key: `horse|${q(ph, 16)}|${mirror}`, x: hx, y: hy, z: hz, scale: 2.0, mirror, size: [w, h, k], draw: (p) => horseSide(p, q(ph, 16)), yaw: Math.atan2(cam.pos.x - hx, cam.pos.z - hz) });
  blob(out, hx, hy, hz, 2.2);
  P(out, cam, { i: 1410, o: CARPENTER[0], okey: "driver" }, hx + side * 1.0, hy, hz + sideZ * 1.0, { mode: moving ? "stroll" : "stand", phase: (t * 1.5) % 1, expr: "neutral", facing: 0 });
  if (moving) dust(out, t, Math.floor(t * 2) / 2, 0.5, wx - fx * 1.5, wy, wz - fz * 1.5, 1.2, Math.floor(t * 2));
};
void [TDOOR, HALL, WELL, easeOut, fxContact, fxShadow];
