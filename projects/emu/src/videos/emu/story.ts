// Timeline of "The War Australia Lost to Birds" (the Emu War, Western Australia, November 1932).
// Shots are timed to the narration (voice/words.json); camera grammar from the bridge short: smootherstep glides,
// every hold creeps in, cuts on big jumps, 7-frame flip kicks on impacts, no hand-held float.
// World: ground y = 0. x east, z north. A dirt road runs along x (|z| < 2.4), a wire fence at z = -4.5 and the
// wheat field south of it; the farmhouse, windmill and tank north of the road; a farm dam north-east at DAM.
export const FPS = 30;
export const TOTAL = 2070;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- places ----------------
export const FENCE_Z = -4.5;
export const NEST: V3 = [10, 0, -22];          // day-one gun nest in the wheat, gun facing south (-z)
export const HOUSE: V3 = [-18, 0, 22];         // farmhouse (front faces the road)
export const MILL: V3 = [-3, 0, 31];           // windmill pump
export const TANK: V3 = [-29, 0, 15];
export const MAILBOX: V3 = [-10, 0, 3.3];
export const DAM: V3 = [70, 0, 45];            // farm dam (pond with an earth bank)
export const DAM_R = 12;
export const HIDE: V3 = [51.0, 0, 45];         // soldiers crouched behind the dam's west bank, gun facing east
/** height of the dam's earth bank at (x, z) (same profile as props.ts dam()) */
export const bankY = (x: number, z: number) => {
  const rr = Math.hypot(x - 70, z - 45), u = (rr - (12 - 0.6)) / 7.5;
  if (u < 0 || u > 1) return 0;
  return Math.max(0, -0.6 + 2.2 * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (u < 0.72 ? 1 : 1 - (u - 0.72) / 0.28));
};
export const ARMS: V3 = [40, 0, -30];          // coat-of-arms tableau (shield on a sandstone plinth)
export const PEN_X = -20;                       // the major meets an emu across the fence

// ---------------- story physics ----------------
/** the army truck: x along the road (faces +x when its speed is > 0), bounce (m) and pitch (rad) */
export type TruckState = { x: number; z: number; yaw: number; bounce: number; pitch: number; roll: number; on: boolean; gun: boolean; dust: number };
const bumpy = (t: number, k: number) => k * (0.6 * Math.sin(t * 23.1) * Math.sin(t * 5.3) + 0.4 * Math.sin(t * 37.7 + 1.3));
export const CHASE0 = 37.0;
export const truckX = (t: number) => 20 + 9.5 * (t - CHASE0) - 0.6 * (t - CHASE0) ** 2 * 0.0;
export const truckAt = (id: number, t: number): TruckState => {
  const off: TruckState = { x: 0, z: 0, yaw: 0, bounce: 0, pitch: 0, roll: 0, on: false, gun: false, dust: 0 };
  if (id === 6) { // arrives from the east, brakes to a stop at x = 4 by 21.6 s
    const u = clamp01((t - 20.27) / 1.4), x = 4 + 30 * (1 - easeOut(u));
    const v = u < 1 ? 1 - u : 0;
    return { x, z: -0.6, yaw: Math.PI, bounce: 0.03 * Math.sin(t * 19) * v, pitch: u > 0.75 && u < 1 ? -0.03 * Math.sin((u - 0.75) / 0.25 * Math.PI) : 0, roll: 0, on: true, gun: false, dust: v };
  }
  if (id === 10) return { x: 20, z: -0.6, yaw: 0, bounce: 0, pitch: 0, roll: 0, on: true, gun: true, dust: 0 };
  if (id === 11 || id === 12 || id === 13) {
    const x = truckX(t);
    return { x, z: -0.6, yaw: 0, bounce: Math.abs(bumpy(t, 0.16)), pitch: bumpy(t + 0.4, 0.05), roll: bumpy(t + 1.1, 0.04), on: true, gun: true, dust: 1 };
  }
  if (id === 14) { // drives away west into the sunset
    const x = -34 - 7 * (t - 46.17);
    return { x, z: 0.6, yaw: Math.PI, bounce: Math.abs(bumpy(t, 0.05)), pitch: 0, roll: 0, on: true, gun: true, dust: 1 };
  }
  return off;
};
/** fence collapse in shot 4 (0 standing .. 1 flat) for posts with x in [FALL_X0, FALL_X1] */
export const FALL_X0 = -9, FALL_X1 = 1;
export const FENCE_T = 14.95;
export const fenceFall = (t: number, x: number) => {
  if (x < FALL_X0 || x > FALL_X1) return 0;
  const d = (x - FALL_X0) / (FALL_X1 - FALL_X0) * 0.25; // a ripple along the fence
  const u = (t - FENCE_T - d) / 0.35;
  return u <= 0 ? 0 : Math.min(1, u * u) ;
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 168, light: "day" },          // hook: soldiers + machine gun vs. birds
  { id: 2, a: 168, b: 207, light: "day" },        // "And lost." emu in a slouch hat
  { id: 3, a: 207, b: 360, light: "day", sunAz: 120 }, // the farm, the veteran farmer
  { id: 4, a: 360, b: 480, light: "day" },        // twenty thousand emus arrive, eat, flatten the fence
  { id: 5, a: 480, b: 608, light: "day", sunAz: 110 }, // the farmers: "Machine guns."
  { id: 6, a: 608, b: 760, light: "day" },        // the army arrives: Major Meredith, gunners, guns, rounds
  { id: 7, a: 760, b: 885, light: "day" },        // day one: the flock splits up
  { id: 8, a: 885, b: 1000, light: "golden", sunAz: 160, sunEl: 12 }, // day three: ambush at the dam
  { id: 9, a: 1000, b: 1060, light: "golden", sunAz: 120, sunEl: 12 }, // the gun fires... and jams
  { id: 10, a: 1060, b: 1110, light: "day" },     // gun on a truck
  { id: 11, a: 1110, b: 1281, light: "day" },     // the chase
  { id: 12, a: 1281, b: 1335, light: "day" },     // "Luckily, emus can't fly."
  { id: 13, a: 1335, b: 1385, light: "day" },     // "Unluckily, they don't need to."
  { id: 14, a: 1385, b: 1505, light: "golden" },  // the army pulls out
  { id: 15, a: 1505, b: 1680, light: "golden", sunAz: -60, sunEl: 9 }, // the major's verdict
  { id: 16, a: 1680, b: 1880, light: "day", sunAz: 100 }, // three more requests, three refusals
  { id: 17, a: 1880, b: 1968, light: "golden", sunAz: 145, sunEl: 16 }, // the coat of arms
  { id: 18, a: 1968, b: TOTAL, light: "golden", sunAz: 145, sunEl: 16 }, // "Undefeated."
];
export const XFADE: Record<number, number> = { 8: 8, 10: 6, 14: 10, 16: 8, 17: 10 };
export const FLASH_AT = 207;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const [NX, , NZ] = NEST;
const TX = (f: number) => truckX(T(f));
/** the 'don't need to' emu's run (shot 13): starts on 'need' (45.29 s, 2-frame lead) */
export const runX = (t: number) => { const u = Math.max(0, t - (45.29 - 2 / FPS)); return 31.2 + 7 * u * u + 2 * u; };

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: (f) => dolly([NX - 4.5, 2.1, NZ - 22], [NX, 1.0, NZ], pushK(f, 0, 0.0028), { fov: 38 }) },      // emus in the foreground, the nest beyond
    { f: 70, cut: true, s: (f) => dolly([NX - 0.6, 1.35, NZ - 4.9], [NX, 1.1, NZ + 0.2], pushK(f, 70, 0.0025), { fov: 38, roll: -0.03 }) }, // MS of the crew
    { f: 126, cut: true, s: (f) => dolly([NX - 1.6, 1.6, NZ - 9.0], [NX - 0.6, 1.45, NZ], pushK(f, 126, 0.002, 0.005, 30), { fov: 36, roll: 0.035 }) }, // emu CU, crew soft behind
  ],
  2: [{ f: 168, s: (f) => dolly([NX - 0.9, 1.15, NZ - 6.6], [NX, 0.95, NZ], pushK(f, 168, 0.003), { fov: 40 }) }],
  3: [
    { f: 207, s: (f) => { const u = glide((f - 207) / 60); return { pos: [36 - 6 * u, 24 - 8 * u, -52 + 4 * u], look: [-10, 2 - u, 14], fov: 42 }; } },
    { f: 261, cut: true, s: (f) => dolly([-5.6, 1.55, -11.6], [-6, 1.42, -6.6], pushK(f, 261, 0.0025), { fov: 38, roll: 0.03 }) },
    { f: 318, cut: true, s: (f) => zoom([1, 0.95, -15], [-13, 3.2, 20], 42, pushK(f, 318, 0.0018)) },
  ],
  4: [
    { f: 360, s: (f) => zoom([0, 2.0, 4], [0, 1.4, -60], 40, pushK(f, 360, 0.0022)) },
    { f: 390, cut: true, s: (f) => dolly([21, 1.05, -35.5], [16, 0.7, -44], pushK(f, 390, 0.0025), { fov: 40 }) },
    { f: 436, cut: true, s: (f) => dolly([-15.5, 0.9, -1.4], [-4, 0.75, -5.2], pushK(f, 436, 0.002, 0.005, 26), { fov: 42, roll: -0.03 }) },
  ],
  5: [
    { f: 480, s: (f) => dolly([-13.6, 1.6, 5.2], [-13.6, 1.45, 12.4], pushK(f, 480, 0.0022), { fov: 40 }) },
    { f: 528, dur: 26, s: (f) => dolly([-13.2, 1.62, 7.6], [-13.6, 1.5, 12.4], pushK(f, 528, 0.002), { fov: 38, roll: -0.035 }) },
    { f: 580, cut: true, s: (f) => dolly([-13.75, 1.72, 10.1], [-13.6, 1.7, 12.5], pushK(f, 580, 0.002, 0.006, 30), { fov: 36, roll: 0.04 }) },
  ],
  6: [
    { f: 608, s: (f) => dolly([-6, 1.0, -3.6], [10, 1.5, -0.4], pushK(f, 608, 0.002), { fov: 42 }) },
    { f: 638, cut: true, s: (f) => dolly([0.0, 1.62, -6.2], [1.9, 1.55, -2.7], pushK(f, 638, 0.0025, 0.005, 30), { fov: 36 }) },
    { f: 660, cut: true, s: (f) => dolly([1.6, 1.4, -9.4], [3.9, 1.05, -3.2], pushK(f, 660, 0.002), { fov: 42 }) },
    { f: 690, dur: 26, s: (f) => dolly([3.2, 1.15, -7.0], [4.0, 0.85, -3.6], pushK(f, 690, 0.002), { fov: 40, roll: 0.03 }) },
    { f: 724, cut: true, s: (f) => dolly([7.4, 1.75, -1.1], [5.4, 0.5, -3.5], pushK(f, 724, 0.003, 0.006, 30), { fov: 38, roll: -0.03 }) },
  ],
  7: [
    { f: 760, s: (f) => dolly([NX - 2, 21, NZ + 14], [NX - 2, 0, NZ - 42], pushK(f, 760, 0.0016), { fov: 44 }) },
    { f: 830, cut: true, s: (f) => dolly([1.0, 1.3, -24.5], [7.0, 0.9, -62], pushK(f, 830, 0.002), { fov: 42, roll: 0.035 }) },
  ],
  8: [
    { f: 885, s: (f) => zoom([HIDE[0] - 13, 3.4, HIDE[2] - 0.5], [84, 1.0, 46.5], 42, pushK(f, 885, 0.0018)) },
    { f: 945, cut: true, s: (f) => zoom([HIDE[0] + 0.5, 2.0, HIDE[2] + 0.3], [92, 1.45, 46.5], 36, pushK(f, 945, 0.0025)) },
  ],
  9: [
    { f: 1000, s: (f) => dolly([HIDE[0] + 1.9, 2.3, HIDE[2] - 4.6], [HIDE[0] + 1.95, 1.7, HIDE[2] + 0.2], pushK(f, 1000, 0.0025), { fov: 38 }) },
    { f: 1036, cut: true, s: (f) => dolly([HIDE[0] + 1.25, 2.1, HIDE[2] - 2.0], [HIDE[0] + 0.85, 1.95, HIDE[2] + 0.4], pushK(f, 1036, 0.002, 0.006, 24), { fov: 34, roll: 0.04 }) },
  ],
  10: [{ f: 1060, s: (f) => dolly([17.2, 2.1, 5.6], [19.4, 1.55, -0.2], pushK(f, 1060, 0.0035), { fov: 40, roll: -0.03 }) }],
  11: [
    { f: 1110, s: (f) => ({ pos: [TX(f) + 3.5, 1.35, -15.5], look: [TX(f) + 3.5, 1.4, 0], fov: 44 }) },
    { f: 1212, cut: true, s: (f) => ({ pos: [TX(f) - 0.6, 2.7, -4.1], look: [TX(f) - 2.0, 2.0, 0.0], fov: 40, roll: 0.03 }) },
    { f: 1250, cut: true, s: (f) => ({ pos: [TX(f) + 1.3, 2.75, -2.7], look: [TX(f) - 2.3, 2.3, 0.0], fov: 36, roll: -0.04 }) },
  ],
  12: [{ f: 1281, s: (f) => dolly([31, 1.35, -13.4], [31.2, 1.15, -9], pushK(f, 1281, 0.0028), { fov: 38 }) }],
  13: [
    { f: 1335, s: (f) => dolly([31, 1.25, -13.6], [31.4, 1.0, -9], pushK(f, 1335, 0.002), { fov: 40 }) },
    { f: 1350, dur: 12, s: (f) => { const e = runX(T(f)) - 31.2; return dolly([31 + 0.5 * e, 1.2, -13.8], [31.4 + 0.85 * e, 1.0, -9], pushK(f, 1350, 0.0015), { fov: 42, roll: 0.035 }); } },
  ],
  14: [{ f: 1381, s: (f) => zoom([-22, 1.45, -2.0], [-62, 1.5, 0.6], 40, pushK(f, 1381, 0.0018)) }],
  15: [
    { f: 1500, s: (f) => dolly([PEN_X + 7.8, 1.6, -4.6], [PEN_X, 1.3, -4.6], pushK(f, 1500, 0.0018), { fov: 36 }) },
    { f: 1626, cut: true, s: (f) => dolly([PEN_X + 1.9, 1.62, -3.0], [PEN_X - 0.05, 1.55, -3.75], pushK(f, 1626, 0.002, 0.005, 30), { fov: 36, roll: -0.035 }) },
  ],
  16: [
    { f: 1676, s: (f) => dolly([MAILBOX[0] + 0.5, 1.5, -1.6], [MAILBOX[0] - 0.3, 1.3, MAILBOX[2]], pushK(f, 1676, 0.002), { fov: 40 }) },
    { f: 1826, dur: 26, s: (f) => dolly([MAILBOX[0] - 0.2, 1.55, 0.1], [MAILBOX[0] - 0.5, 1.45, MAILBOX[2] + 0.3], pushK(f, 1826, 0.0025), { fov: 38, roll: 0.035 }) },
  ],
  17: [{ f: 1875, s: (f) => dolly([ARMS[0], 1.45, ARMS[2] + 8.6], [ARMS[0], 1.6, ARMS[2]], pushK(f, 1875, 0.0028), { fov: 40 }) }],
  18: [
    { f: 1968, s: (f) => dolly([ARMS[0] - 0.9, 2.2, ARMS[2] + 3.4], [ARMS[0] - 1.15, 2.1, ARMS[2]], pushK(f, 1968, 0.003, 0.006, 26), { fov: 36 }) },
    { f: 2004, cut: true, s: (f) => { const u = glide((f - 2004) / 66); return { pos: [ARMS[0] - 0.9 + 4 * u, 2.2 + 13 * u, ARMS[2] + 3.4 + 17 * u], look: [ARMS[0] - 1.15 + 1.2 * u, 2.1 - 1.4 * u, ARMS[2] - 12 * u], fov: 36 + 6 * u }; } },
  ],
};

// impacts: the image kicks, flipping sign every frame, decaying over 7 f
const KICKS: [number, number][] = [[5.23, 0.35], [FENCE_T + 0.08, 1.0], [19.42, 0.6], [21.6, 0.5], [33.83, 0.4], [34.0, 0.4], [34.17, 0.4], [34.56, 0.9],
  [40.62, 0.9], [40.98, 1.1], [41.3, 0.8], [41.72, 1.0], [42.1, 0.8], [58.74, 0.8], [59.95, 0.8], [60.55, 0.9], [65.89, 0.5]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 6 },                                         // emus near, nest mid: mild
  { f: 70, cInf: 13, focus: () => [NX, 1.3, NZ + 0.2] },     // MS crew
  { f: 126, cInf: 12, focus: () => [NX - 0.85, 1.5, NZ - 6.6] }, // emu CU
  { f: 168, cInf: 12, focus: () => [NX - 0.6, 1.2, NZ - 3.9] },   // hat emu
  { f: 207, cInf: 0 },                                       // aerial farm
  { f: 261, cInf: 13 },                                      // farmer MS
  { f: 318, cInf: 4 },
  { f: 360, cInf: 0 },
  { f: 390, cInf: 11 },
  { f: 436, cInf: 7 },
  { f: 480, cInf: 10 },
  { f: 580, cInf: 14 },
  { f: 608, cInf: 0 },
  { f: 638, cInf: 13 },
  { f: 660, cInf: 8 },
  { f: 760, cInf: 0 },
  { f: 830, cInf: 4 },
  { f: 885, cInf: 0 },
  { f: 945, cInf: 6 },
  { f: 1000, cInf: 13 },
  { f: 1036, cInf: 15 },
  { f: 1060, cInf: 8 },
  { f: 1110, cInf: 5 },
  { f: 1212, cInf: 9 },
  { f: 1250, cInf: 12 },
  { f: 1281, cInf: 13 },
  { f: 1335, cInf: 10 },
  { f: 1385, cInf: 4 },
  { f: 1505, cInf: 10 },
  { f: 1626, cInf: 14 },
  { f: 1680, cInf: 10 },
  { f: 1880, cInf: 8 },
  { f: 1968, cInf: 14 },
  { f: 2004, dur: 40, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const FOREGROUND: { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number }[] = [];
export { add, rolled };
