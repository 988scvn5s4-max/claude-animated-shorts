// Everything with a face, per shot: the gun crew, Major Meredith, the farmers, hundreds of emus, one kangaroo, and the
// 2D effects (muzzle flashes, dust, smoke, feathers, refusal letters). Characters are lit camera-facing cards drawn
// by toon.ts into a pooled canvas cache (same machinery as the bridge short).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, emuSide, emuFront, kangaroo, fxBurst, fxCreak, fxContact, fxShadow, fxFlash, fxDust, fxSmoke, fxFeather, fxLetter, fxStars,
  Outfit, Expr, FrontOpts, SideOpts, EmuOpts, EmuExpr,
} from "./toon";
import {
  FPS, SHOTS, V3, NEST, HIDE, bankY, MAILBOX, ARMS, PEN_X, FENCE_Z, FENCE_T, FALL_X0, FALL_X1, CHASE0, truckAt, smooth, clamp01, lin, easeOut,
} from "./story";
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

// ---------------- cast list ----------------
const KHAKI = { jacket: "#9a8458", pants: "#7a6844", boots: "#4a3526", belt: "#c9b48a", buttons: "#c9a64a" };
export const GUNNER: Outfit = { ...KHAKI, hat: "slouch", skin: "#f5c9a0" };
export const LOADER: Outfit = { ...KHAKI, hat: "slouch", moustache: "#6a4a30", skin: "#ecd0b6" };
export const MAJOR: Outfit = { jacket: "#8f7d55", pants: "#6f5f40", boots: "#3a2a1e", hat: "peaked", buttons: "#e0b84c", moustache: "#5a3b26", build: "stout", medal: true, belt: null, skin: "#ffe2c2" };
const FARMERS: Outfit[] = [
  { jacket: "#6f8fb3", pants: "#5a4632", boots: "#4a3526", hat: "brim", braces: "#6b4a2a", medal: true, skin: "#f1c9a3" },
  { jacket: "#e6dccb", pants: "#4b4a3f", boots: "#3a2a1e", hat: "brim", hatCol: "#4f3d2b", medal: true, moustache: "#7a5236", skin: "#f5c9a0" },
  { jacket: "#b0674a", pants: "#55503f", boots: "#4a3526", hat: "brim", hatCol: "#7a6448", braces: "#3a2c20", skin: "#e8b48f" },
];
type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = ((who.i * 5 + 3) % 7) + 1;
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return { key, x, y, z, scale, mirror, draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)), size: [w, h, k] };
};
/** an emu card: side view (mirrored to face its walking direction) unless it walks toward / away from the lens */
const emu = (out: Stage, cam: CamInfo, i: number, x: number, y: number, z: number, dx: number, dz: number, o: EmuOpts, opt: { front?: boolean; side?: boolean; mirror?: boolean; scale?: number } = {}) => {
  const sc = opt.scale ?? (0.92 + 0.16 * hh(i, 21));
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.1, z)) / sc;
  const v = viewOf(cam, x, z, dx, dz);
  const side = opt.front ? false : opt.side ? true : v.side;
  const mirror = side && (opt.mirror ?? v.mirror);
  const [w, h, k] = tier(d);
  const light = light2D(cam, mirror), seed = (i % 9) + 1;
  const oo: EmuOpts = { ...o, light, seed, blink: o.blink ?? lidAt(NOW, i + 500) };
  // far emus: coarse phase steps so the flock shares canvases
  if (d > 30 && oo.phase !== undefined) oo.phase = q(oo.phase, 8);
  const key = `${side ? "ES" : "EF"}|${fkey(oo)}`;
  out.places.push({ key, x, y, z, scale: sc, mirror, size: [w, h, k], draw: (p) => (side ? emuSide(p, oo) : emuFront(p, oo)) });
  if (d < 40) blob(out, x, y, z, 1.05 * sc, 0.85);
};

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

// ---------------- effects ----------------
const flash = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s = 0.6) => {
  const n = Math.floor((t - t0) * FPS);
  if (n < 0 || n > 1) return;
  const k = (Math.floor(t0 * 7) + n) % 3;
  out.fx.push({ key: `flash${k}`, cw: 400, ch: 400, draw: (p) => fxFlash(p, k), x, y, z, w: s * (n ? 0.7 : 1), h: s * (n ? 0.7 : 1), rot: k * 0.7 });
};
const burst = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s = 1, col = "#fff3b0") => {
  const u = (t - t0) / 0.3;
  if (u < 0 || u >= 1) return;
  out.fx.push({ key: `burst${q(u, 20)}${col}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 20), col), x, y, z, w: s, h: s });
};
const dust = (out: Stage, t: number, t0: number, life: number, x: number, y: number, z: number, s: number, seed: number) => {
  const u = (t - t0) / life;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 24);
  out.fx.push({ key: `dust${uq}|${seed % 3}`, cw: 300, ch: 300, draw: (p) => fxDust(p, uq, seed % 3), x, y: y + 0.4 * s * u, z, w: s * (0.8 + 0.6 * u), h: s * (0.8 + 0.6 * u), soft: true });
};
const smoke = (out: Stage, t: number, t0: number, x: number, y: number, z: number, s: number) => {
  const u = (t - t0) / 1.2;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 24);
  out.fx.push({ key: `smoke${uq}`, cw: 300, ch: 300, draw: (p) => fxSmoke(p, uq), x, y: y + 0.5 * u, z, w: s * (0.6 + u), h: s * (0.6 + u), soft: true });
};
const feathers = (out: Stage, t: number, t0: number, x: number, y: number, z: number, n = 5) => {
  for (let k = 0; k < n; k++) {
    const u = t - t0 - k * 0.04;
    if (u < 0 || u > 1.6) continue;
    const a = hh(k, 3) * 6.28, v = 1.4 + hh(k, 4);
    out.fx.push({ key: "feather", cw: 200, ch: 200, draw: fxFeather, x: x + Math.cos(a) * v * u, y: y + 1.2 * u - 0.9 * u * u + 0.1 * Math.sin(u * 9 + k), z: z + Math.sin(a) * v * u, w: 0.18, h: 0.18, rot: u * 4 + k });
  }
};

// ---------------- per-shot staging ----------------
const [NX, , NZ] = NEST;
/** the day-one / hook crew at the nest (the gun itself is a 3D model in world.ts) */
const crew = (out: Stage, cam: CamInfo, t: number, mood: "stern" | "lost" | "fire") => {
  const lost = mood === "lost";
  const gun: Who = { i: 1, o: lost ? { ...GUNNER, hat: null } : GUNNER, okey: lost ? "gunB" : "gun" };
  const ld: Who = { i: 2, o: lost ? { ...LOADER, hat: null } : LOADER, okey: lost ? "ldB" : "ld" };
  const mj: Who = { i: 3, o: MAJOR, okey: "maj" };
  const ex = (a: Expr, b: Expr) => (lost ? b : a);
  out.places.push(person(cam, gun, NX - 0.15, 0, NZ + 0.75, { side: false, mirror: false }, { mode: "sit", expr: ex(mood === "fire" ? "pained" : "stern", "dazed"), blink: lidAt(t, 1) }, {}));
  out.places.push(person(cam, ld, NX + 0.95, 0, NZ + 0.55, { side: false, mirror: false }, { mode: "sit", expr: ex("neutral", "pained"), blink: lidAt(t, 2), facing: -1 }, {}));
  out.places.push(person(cam, mj, NX - 1.35, 0, NZ + 1.0, { side: false, mirror: false }, { mode: "stand", expr: ex("stern", "nervous"), blink: lidAt(t, 3), facing: 1 }, {}));
  for (const [x, z] of [[NX - 0.15, NZ + 0.75], [NX + 0.95, NZ + 0.55], [NX - 1.35, NZ + 1.0]]) blob(out, x, 0, z);
};
/** a scattered flock in the wheat: deterministic positions, slow wandering + pecking */
const flock = (out: Stage, cam: CamInfo, t: number, n: number, cx: number, cz: number, rx: number, rz: number, base = 0, skip?: (x: number, z: number) => boolean) => {
  for (let i = 0; i < n; i++) {
    const j = i + base, a = hh(j, 1) * 6.28, wander = 0.25 * Math.sin(t * 0.3 + j);
    const x = cx + (hh(j, 2) - 0.5) * 2 * rx + wander * Math.cos(a), z = cz + (hh(j, 3) - 0.5) * 2 * rz + wander * Math.sin(a);
    if (skip && skip(x, z)) continue;
    const pk = hh(j, 4) < 0.55, cyc = (t * 0.4 + hh(j, 5)) % 1;
    const o: EmuOpts = pk ? { mode: "peck", peck: q(smooth(Math.min(1, Math.abs(Math.sin(cyc * Math.PI)) * 1.4)), 6), expr: "neutral" } : { mode: "walk", phase: (t * 0.9 + hh(j, 6)) % 1, expr: "neutral" };
    emu(out, cam, j, x, 0, z, Math.cos(a), Math.sin(a), o);
  }
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light; NOW = t;
  findSun(cam, SUN);
  switch (id) {
    case 1: {
      crew(out, cam, t, "stern");
      // foreground emus between the lens and the nest (pecking, wandering), more spread over the field
      flock(out, cam, t, 14, NX - 3, NZ - 13, 6, 5, 0, (x, z) => Math.hypot(x - NX + 4.5, z - NZ + 22) < 6.5);
      flock(out, cam, t, 40, NX, NZ - 40, 30, 12, 40);
      // the close-up emu slides into frame from the right, looks into the lens, blinks on "birds"
      if (t >= 4.1) {
        const u = easeOut((t - 4.2) / 0.5), x = NX - 0.85 + 1.4 * (1 - u);
        const expr: EmuExpr = t < 5.23 - LEAD ? "curious" : "smug";
        const bl = t >= 5.1 && t < 5.1 + 4 / FPS ? LID[Math.floor((t - 5.1) * FPS)] : 0;
        emu(out, cam, 900, x, 0, NZ - 6.6, -1, 0, { mode: "stand", expr, blink: bl, look: -0.3, nod: q(0.3 * Math.sin(Math.max(0, t - 4.7) * 6) * Math.exp(-Math.max(0, t - 4.7) * 2), 20) }, { front: true, scale: 1.05 });
      }
      break;
    }
    case 2: {
      crew(out, cam, t, "lost");
      const u = clamp01((t - 5.6) / 1.35), x = NX - 2.6 + 4.2 * u;
      emu(out, cam, 901, x, 0, NZ - 3.9, 1, 0, { mode: "walk", phase: (t * 1.5) % 1, expr: "smug", hat: true, puff: 0.6 }, { side: true, mirror: false, scale: 1.0 });
      const st = (t * 0.9) % 1;
      out.fx.push({ key: `stars${q(st, 24)}`, cw: 420, ch: 210, draw: (p) => fxStars(p, q(st, 24)), x: NX - 0.15, y: 1.35, z: NZ + 0.75, w: 0.6, h: 0.3 });
      break;
    }
    case 3: {
      const hero: Who = { i: 10, o: FARMERS[0], okey: "f0" };
      out.places.push(person(cam, hero, -6, 0, -6.6, { side: false, mirror: false }, { mode: "stand", expr: t < 8.7 ? "smile_closed" : "smile", blink: lidAt(t, 10), facing: 1 }, {}));
      blob(out, -6, 0, -6.6);
      break;
    }
    case 4: {
      if (t < 13.0 - LEAD) { // a long line of emus comes over the rise toward the lens
        for (let i = 0; i < 90; i++) {
          const x = -46 + (i / 90) * 92 + (hh(i, 1) - 0.5) * 3, z = -64 + 5.2 * (t - 12) + (hh(i, 2) - 0.5) * 9 - 6 * (i % 3);
          emu(out, cam, i, x, 0, z, 0, 1, { mode: "walk", phase: (t * 1.1 + hh(i, 3)) % 1, expr: "neutral" }, { front: true });
        }
      } else if (t < 14.53 - LEAD) { // eating the crop
        flock(out, cam, t, 18, 16, -44, 4, 3, 100);
        flock(out, cam, t, 40, 10, -55, 18, 10, 140);
      } else { // pushing through the fence onto the road
        for (let i = 0; i < 7; i++) {
          const x = -8 + i * 1.45 + (hh(i, 1) - 0.5) * 0.5, start = FENCE_T - 1.2 + hh(i, 2) * 0.5;
          const z = FENCE_Z - 2.2 + 3.6 * clamp01((t - start) / 2.0) + (hh(i, 3) - 0.5) * 0.6;
          const shock = t > FENCE_T && t < FENCE_T + 0.3;
          emu(out, cam, 200 + i, x, 0, z, 0.15, 1, { mode: "walk", phase: (t * 1.3 + hh(i, 4)) % 1, expr: shock ? "shock" : "neutral" });
        }
        burst(out, t, FENCE_T + 0.05, -4.5, 0.6, FENCE_Z, 1.1, "#fff6d6");
        for (let k = 0; k < 4; k++) dust(out, t, FENCE_T + 0.05 + k * 0.05, 1.0, FALL_X0 + 2 + k * 2.4, 0.2, FENCE_Z + 0.4, 1.6, k);
      }
      break;
    }
    case 5: {
      const ex: Expr[] = t < 19.42 - LEAD ? ["stern", "stern", "stern"] : ["stern", "grin", "stern"];
      [[-15.1, 12.0, 1], [-13.6, 12.6, 0], [-12.1, 12.0, -1]].forEach(([x, z, fc], k) => {
        const who: Who = { i: 20 + k, o: FARMERS[(k + 1) % 3], okey: `fa${k}` };
        const fo: FrontOpts = { mode: "stand", expr: ex[k], blink: lidAt(t, 20 + k), facing: fc as -1 | 0 | 1 };
        if (k === 0 && t > 17.98 - LEAD && t < 19.2) fo.wave = q(Math.sin(t * 10), 20); // shaking a fist at the sky
        out.places.push(person(cam, who, x, 0, z, { side: false, mirror: false }, fo, {}));
        blob(out, x, 0, z);
      });
      break;
    }
    case 6: {
      const tr = truckAt(6, t);
      if (t < 21.1) { // dust behind the arriving truck
        for (let k = 0; k < 6; k++) { const t0 = 20.27 + k * 0.18; dust(out, t, t0, 1.3, 4 + 30 * (1 - easeOut(clamp01((t0 - 20.27) / 1.4))) + 3, 0.3, -0.6, 3, k); }
      } else {
        out.places.push(person(cam, { i: 3, o: MAJOR, okey: "maj" }, 1.9, 0, -2.7, { side: false, mirror: false }, { mode: "stand", expr: "stern", blink: lidAt(t, 3), facing: 1 }, {}));
        blob(out, 1.9, 0, -2.7, 1.1);
        out.places.push(person(cam, { i: 1, o: GUNNER, okey: "gun" }, 3.2, 0, -2.75, { side: false, mirror: false }, { mode: "stand", expr: t > 22.0 ? "grin" : "neutral", blink: lidAt(t, 1) }, {}));
        out.places.push(person(cam, { i: 2, o: LOADER, okey: "ld" }, 4.45, 0, -2.8, { side: false, mirror: false }, { mode: "stand", expr: t > 22.3 ? "smile" : "neutral", blink: lidAt(t, 2), facing: -1 }, {}));
        blob(out, 3.2, 0, -2.75); blob(out, 4.45, 0, -2.8);
      }
      void tr;
      break;
    }
    case 7: {
      crew(out, cam, t, "fire");
      const T0 = 26.44 - LEAD;
      for (let i = 0; i < 130; i++) {
        const g = i % 11, ga = (g / 11) * 6.28 + 0.4 + 0.3 * hh(g, 1), ix = (hh(i, 2) - 0.5) * 3.2, iz = (hh(i, 3) - 0.5) * 3.2;
        const home: [number, number] = [8 + Math.cos(ga) * 4.5 + ix * 1.6, -64 + Math.sin(ga) * 4.5 + iz * 1.6];
        const run = Math.max(0, t - T0 - hh(g, 4) * 0.25), sp = 9.5 + 3 * hh(g, 5);
        const d = run > 0 ? sp * run - 2.2 * (1 - Math.exp(-run * 3)) : 0;
        const x = home[0] + Math.cos(ga) * d, z = home[1] + Math.sin(ga) * d;
        const o: EmuOpts = run > 0 ? { mode: "run", phase: (run * 2.4 + hh(i, 6)) % 1, expr: hh(i, 7) < 0.3 ? "shock" : "neutral", stride: 1 } : { mode: hh(i, 8) < 0.5 ? "peck" : "stand", peck: q(Math.abs(Math.sin(t * 2 + i)), 6), expr: "neutral" };
        emu(out, cam, 300 + i, x, 0, z, Math.cos(ga), Math.sin(ga), o);
        if (run > 0 && run < 1.4 && i % 3 === 0) dust(out, t, T0 + hh(g, 4) * 0.25 + 0.2, 0.9, home[0] + Math.cos(ga) * 2, 0.2, home[1] + Math.sin(ga) * 2, 2.2, i);
      }
      for (const t0 of [26.2, 26.36, 26.52, 26.68, 26.84, 27.0, 27.16]) flash(out, t, t0, NX, 0.62, NZ - 1.05, 0.55);
      if (t > 26.2) smoke(out, t, 26.3, NX, 0.8, NZ - 1.0, 1.0);
      if (t > T0) feathers(out, t, T0 + 0.1, 8, 1.2, -64, 8);
      break;
    }
    case 8: {
      // three soldiers crouched behind the west bank, peeking over; the gun on the crest (world.ts)
      [[HIDE[0] + 1.15, 43.6, "nervous"], [HIDE[0] + 1.0, 45.0, "stern"], [HIDE[0] + 1.2, 46.5, "grin"]].forEach(([x, z, e], k) => {
        const who: Who = { i: 1 + k, o: k === 2 ? MAJOR : k ? GUNNER : LOADER, okey: `h${k}` };
        out.places.push(person(cam, who, x as number, bankY(x as number, z as number) - 0.05, z as number, { side: false, mirror: false }, { mode: "sit", expr: e as Expr, blink: lidAt(t, 1 + k), facing: 1 }, {}));
      });
      // a thousand emus walk straight in: a broad column from the east to the water's edge
      const tt = t - 29.5;
      for (let i = 0; i < 260; i++) {
        const lane = (hh(i, 1) - 0.5) * 22, lag = (i / 260) * 70 + hh(i, 2) * 4;
        const xr = 99 - 6.0 * tt + lag * 0.6;  // walking -x
        const x = Math.max(83 + Math.abs(lane) * 0.35 + hh(i, 3) * 3, xr), z = 46 + lane;
        const arrived = x > xr + 0.01;
        emu(out, cam, 400 + i, x, arrived ? 0.4 : 0, z, -1, -lane * 0.02, arrived ? { mode: "drink", peck: q(0.7 + 0.3 * Math.sin(t * 2 + i), 6), expr: "neutral" } : { mode: "walk", phase: (t * 1.1 + hh(i, 4)) % 1, expr: "neutral" });
      }
      break;
    }
    case 9: {
      const shock = t >= 34.56 - LEAD;
      const who: Who = { i: 1, o: GUNNER, okey: "gun" };
      out.places.push(person(cam, who, HIDE[0] + 1.05, bankY(HIDE[0] + 1.05, HIDE[2] + 0.45) + 0.1, HIDE[2] + 0.45, { side: true, mirror: false }, {}, { mode: "stand", expr: shock ? "shock" : "stern", blink: shock ? 0 : lidAt(t, 1) }));
      const mx = HIDE[0] + 3.05, my = 1.86, mz = HIDE[2];
      for (const t0 of [33.83, 33.93, 34.03, 34.13, 34.23]) flash(out, t, t0, mx, my, mz, 0.5);
      if (t > 33.85) smoke(out, t, 33.9, mx - 0.2, my, mz, 0.7);
      if (shock) {
        smoke(out, t, 34.58, HIDE[0] + 1.95, my + 0.05, mz - 0.1, 0.8);
        const u = q((t - 34.56) * 1.3 % 1, 24);
        out.fx.push({ key: `creak${u}`, cw: 300, ch: 300, draw: (p) => fxCreak(p, u), x: HIDE[0] + 2.0, y: my + 0.3, z: mz - 0.1, w: 0.4, h: 0.4 });
      }
      // emus at the water lift their heads at the shots
      for (let i = 0; i < 40; i++) {
        const z = 40 + hh(i, 1) * 12, x = 82 + hh(i, 2) * 14, up = t > 33.9 + hh(i, 3) * 0.3;
        emu(out, cam, 700 + i, x, 0.4, z, -1, 0, up ? { mode: "stand", expr: "curious" } : { mode: "drink", peck: 0.9, expr: "neutral" });
      }
      break;
    }
    case 10: case 11: case 12: case 13: {
      const tr = truckAt(id, t);
      if (id <= 11) {
        // the crew on the truck bed: gunner standing at the gun, loader holding on; they ride the truck's bounce
        const by = 0.9 + tr.bounce * 1.6, jolt = id === 11 ? Math.abs(Math.sin(t * 17)) * 0.08 : 0;
        const ex: Expr = id === 10 ? "grin" : t < 40.5 - LEAD ? "grin" : t < 41.5 ? "shock" : "pained";
        out.places.push(person(cam, { i: 1, o: GUNNER, okey: "gun" }, tr.x - 2.25, by + jolt, tr.z + 0.15, { side: false, mirror: false }, { mode: "stand", expr: ex, blink: lidAt(t, 1), tilt: id === 11 ? q(12 * Math.sin(t * 13), 4) : 0 }, {}));
        out.places.push(person(cam, { i: 2, o: LOADER, okey: "ld" }, tr.x - 1.2, by + jolt * 0.6, tr.z - 0.45, { side: false, mirror: false }, { mode: "stand", expr: id === 10 ? "smile" : "nervous", blink: lidAt(t, 2), tilt: id === 11 ? q(-9 * Math.sin(t * 11 + 1), 4) : 0 }, {}));
        if (id === 11) {
          // wild bursts: flashes at the muzzle (gun swings with the bounce)
          for (let k = 0; k < 14; k++) flash(out, t, 40.2 + k * 0.15, tr.x - 0.4 + 0.3 * Math.sin(k), 2.15 + 0.4 * Math.sin(k * 2.3), tr.z - 0.6 + 0.3 * Math.cos(k * 1.7), 0.5);
          for (let k = 0; k < 10; k++) dust(out, t, 37 + k * 0.5, 1.4, truckAt(11, 37 + k * 0.5).x - 3, 0.3, -0.6, 3.2, k);
        }
      }
      if (id === 11) {
        for (let i = 0; i < 26; i++) {
          const x0 = tr.x - 10 + i * 1.9 + hh(i, 1) * 1.5, rel = 1.0 + 0.5 * hh(i, 2);
          const x = x0 + rel * (t - CHASE0), z = -6.4 - hh(i, 3) * 7;
          emu(out, cam, 800 + i, x, 0, z, 1, 0, { mode: "run", phase: (t * 2.3 + hh(i, 4)) % 1, expr: i % 4 === 0 ? "smug" : "neutral" }, { side: true });
          if (i % 2 === 0) dust(out, t, Math.floor(t * 4) / 4, 0.7, x - 1.5, 0.2, z, 1.6, i);
        }
        // the smug one right beside the gunner in the close-up, glancing back
        if (t > 41.4) emu(out, cam, 899, tr.x - 3.0, 0, -3.0, 1, 0, { mode: "run", phase: (t * 2.3) % 1, expr: "smug", look: -1 }, { side: true, mirror: false });
      }
      if (id === 12 || id === 13) {
        const hx = 31.2, hz = -9;
        if (id === 12) emu(out, cam, 950, hx, 0, hz, 1, 0, { mode: "flap", flap: q((t * 2.2) % 1, 30), expr: "neutral", look: 0.6 }, { side: true, mirror: false, scale: 1.05 });
        else {
          const go = 45.29 - LEAD, u = Math.max(0, t - go), x = hx + 7 * u * u + 2 * u;
          emu(out, cam, 950, x, 0, hz, 1, 0, u > 0 ? { mode: "run", phase: (u * 2.6) % 1, expr: "smug" } : { mode: "stand", expr: "smug", look: 0.8 }, { side: true, mirror: false, scale: 1.05 });
          if (u > 0) for (let k = 0; k < 5; k++) dust(out, t, go + k * 0.12, 0.9, hx + 7 * (k * 0.12) ** 2 + 2 * k * 0.12 - 0.6, 0.15, hz - 0.2, 1.4, k);
        }
      }
      break;
    }
    case 14: {
      for (let i = 0; i < 40; i++) {
        const x = -27 - i * 1.6 - hh(i, 1) * 1.2, z = -3.4 - hh(i, 2) * 0.8 - (i % 2) * 2.2;
        emu(out, cam, 1000 + i, x, 0, z, 0, 1, { mode: "stand", expr: i % 3 ? "neutral" : "smug", look: 0.5 }, { front: true });
      }
      const tr = truckAt(14, t);
      for (let k = 0; k < 8; k++) dust(out, t, 46.2 + k * 0.45, 1.6, truckAt(14, 46.2 + k * 0.45).x + 3, 0.3, 0.6, 3.6, k);
      void tr;
      break;
    }
    case 15: {
      const salute = t > 52.6 - LEAD && t < 55.6;
      const fo: FrontOpts = { mode: "stand", expr: t < 51.3 - LEAD ? "stern" : salute ? "smile_closed" : "smile", blink: lidAt(t, 3), facing: -1 };
      if (salute) fo.wave = 1;
      out.places.push(person(cam, { i: 3, o: MAJOR, okey: "maj" }, PEN_X, 0, -3.6, { side: false, mirror: false }, fo, {}));
      blob(out, PEN_X, 0, -3.6, 1.1);
      const nod = t > 53.6 ? q(0.5 * Math.sin((t - 53.6) * 7) * Math.exp(-(t - 53.6) * 1.5), 20) : 0;
      emu(out, cam, 960, PEN_X - 0.1, 0, -5.6, 0, 1, { mode: "stand", expr: "proud", nod, puff: t > 54.7 ? 0.8 : 0.2, look: -0.5 }, { front: true, scale: 1.08 });
      break;
    }
    case 16: {
      const no = [58.74, 59.95, 60.55];
      const k = no.filter((x) => t >= x - LEAD).length, slump = t > 61.76 - LEAD;
      const ex: Expr = k === 0 ? "smile" : slump ? "dazed" : k === 1 ? "nervous" : "pained";
      out.places.push(person(cam, { i: 10, o: FARMERS[0], okey: "f0" }, MAILBOX[0] - 0.6, 0, MAILBOX[2] + 0.35, { side: false, mirror: false }, { mode: "stand", expr: ex, blink: lidAt(t, 10), facing: 1, tilt: slump ? 6 : 0 }, {}));
      blob(out, MAILBOX[0] - 0.6, 0, MAILBOX[2] + 0.35);
      no.forEach((t0, n) => {
        const u = t - (t0 - LEAD);
        if (u < 0) return;
        const pop = Math.min(1, u / 0.12), gone = n < k - 1 ? (t - (no[n + 1] - LEAD)) : -1;
        if (gone > 0.9) return;
        const fall = Math.max(0, gone);
        out.fx.push({ key: `letter${n}`, cw: 400, ch: 520, draw: (p) => fxLetter(p, n), x: MAILBOX[0] - 0.05 + 0.12 * n - 0.6 * fall, y: 1.35 + 0.05 * n - 1.3 * fall * fall, z: MAILBOX[2] - 0.15 - 0.02 * n, w: 0.42 * pop, h: 0.55 * pop, rot: -0.12 + 0.1 * n + 3 * fall });
      });
      emu(out, cam, 970, MAILBOX[0] + 1.05, 0, MAILBOX[2] + 0.9, -1, 0, { mode: "peck", peck: q(0.35 + 0.25 * Math.abs(Math.sin(t * 3.1)), 8), expr: slump ? "smug" : "neutral" }, { side: true, mirror: true });
      break;
    }
    case 17: case 18: {
      const proud = id === 18 && t > 65.89 - LEAD;
      emu(out, cam, 990, ARMS[0] - 1.2, 0.84, ARMS[2] + 0.1, 0, 1, { mode: "stand", expr: "proud", hat: true, puff: proud ? q(smooth((t - 65.8) / 0.4), 10) : 0.3, look: id === 18 ? 0 : 0.4, blink: lidAt(t, 990) }, { front: true, scale: 0.82 });
      out.places.push({ key: `roo|${q(light2D(cam, false))}|${lidAt(t, 991)}`, x: ARMS[0] + 1.25, y: 0.84, z: ARMS[2] + 0.1, scale: 0.8, size: tier(cam.pos.distanceTo(tmp.set(ARMS[0] + 1.25, 1.6, ARMS[2]))), draw: (p) => kangaroo(p, light2D(cam, false), lidAt(t, 991)) });
      if (id === 18) {
        flock(out, cam, t, 160, ARMS[0], ARMS[2] - 40, 60, 30, 1100, (x, z) => Math.hypot(x - ARMS[0], z - ARMS[2]) < 6);
        flock(out, cam, t, 40, ARMS[0] + 10, ARMS[2] + 10, 25, 8, 1300, (x, z) => Math.hypot(x - ARMS[0], z - ARMS[2]) < 6 || z > -6);
        if (t > 65.89 - LEAD) burst(out, t, 65.89 - LEAD, ARMS[0] - 1.6, 2.6, ARMS[2] + 0.2, 0.7, "#fff3b0");
      }
      break;
    }
  }
  return out;
};
export { FPS, lin };
