// Timeline of "The Dancing Plague of 1518" (Strasbourg, July – September 1518).
// Shots are timed to the Andrew narration (voice placed +0.25 s: line 1 starts at 0.5 s). Camera grammar as in the
// emu short: smootherstep glides, every hold creeps in, cuts on big jumps, short flip kicks on impacts.
// World: ground y = 0, x east, z south. The cathedral square (Münsterplatz) spans x -20..20, z -26..18, the cathedral's
// west front at z = -26 (spire on the north tower, x < 0). The lane (Troffea's street) runs south from the square,
// x -3..3, z 18..90. The guild hall closes the square's east side; the council's stage stands in front of it.
// SHRINE is a separate valley far away (the Vosges near Saverne) with the St. Vitus chapel on a knoll.
export const FPS = 30;
export const TOTAL = 2265;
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
export const CATH_Z = -26;
export const TDOOR: V3 = [-3, 0, 41.5];        // Frau Troffea's door (west side of the lane, facing +x)
export const TSPOT: V3 = [0, 0, 41];           // where she dances
export const STAGE: V3 = [10, 0, -6];          // deck 9 x 6 m, 1.3 m high
export const STAGE_H = 1.34;
export const HALL: V3 = [27, 0, -8];           // guild hall, front at x = 20 facing -x
export const STALL: V3 = [-17, 0, 6];          // baker's stall facing +x
export const STALL2: V3 = [-17, 0, -6];        // an empty stall (shot 34)
export const WELL: V3 = [-8, 0, 8];
export const SHRINE: V3 = [3000, 0, 0];        // the Vosges valley (local coords around it)

// ---------------- key voice times (video seconds) ----------------
export const VT = {
  dance: 6.95, noMusic: 7.84, noReason: 8.9, doesntStop: 10.67, hours: 11.79, feet: 13.31, keeps: 14.53, week: 15.84,
  summer: 19.09, hundreds: 21.4, squares: 22.36, heat: 23.87, begging: 25.18, still: 26.15, physicians: 27.44, diagnosis: 29.87,
  hotBlood: 31.3, cure: 32.28, more: 33.21, dancing: 33.99, council: 34.83, stage: 37.11, hired: 38.59, pipers: 40.78,
  drummers: 41.75, pro: 42.73, it: 44.52, didNot: 45.02, joined: 46.14, collapsed: 47.54, uturn: 49.4, music: 51.39, banned: 53.01,
  mountains: 53.84, shrine: 56.03, shoes: 57.67, red: 58.35, slowly: 59.46, sept: 60.25, faded: 61.27, today: 62.9, hysteria: 65.74,
  bread: 67.0, breaking: 68.1, allWe: 69.85, oneSummer: 70.68, stras: 72.24, end: 73.83,
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number; sun?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 112, light: "day", sunAz: 120, sunEl: 40 },    // aerial: Strasbourg, July 1518
  { id: 2, a: 112, b: 235, light: "day", sunAz: 110 },             // Frau Troffea steps out ... and starts to dance
  { id: 3, a: 235, b: 352, light: "day", sunAz: 100 },             // no music, no reason, doesn't stop
  { id: 4, a: 352, b: 378, light: "day", sunAz: 80 },              // hours ...
  { id: 5, a: 378, b: 399, light: "golden", sunAz: 120, sunEl: 10 }, // ... become days
  { id: 6, a: 399, b: 436, light: "day", sunAz: 120 },             // her feet bleed
  { id: 7, a: 436, b: 475, light: "day", sunAz: 110 },             // she keeps dancing
  { id: 8, a: 475, b: 572, light: "day", sunAz: 120 },             // within a week, thirty
  { id: 9, a: 572, b: 628, light: "day", sunAz: 110 },             // the chronicler
  { id: 10, a: 628, b: 671, light: "day", sunAz: 110, sunEl: 52 }, // hundreds
  { id: 11, a: 671, b: 815, light: "day", sunAz: 100 },            // squares, heat, begging, still dancing
  { id: 12, a: 815, b: 885, light: "day", sunAz: 110 },            // the physicians arrive
  { id: 13, a: 885, b: 960, light: "day", sunAz: 120 },            // diagnosis: hot blood
  { id: 14, a: 960, b: 995, light: "day", sunAz: 120 },            // their cure?
  { id: 15, a: 995, b: 1040, light: "day", sunAz: 120 },           // more. dancing.
  { id: 16, a: 1040, b: 1103, light: "day", sunAz: 130 },          // guild halls opened
  { id: 17, a: 1103, b: 1148, light: "day", sunAz: 110 },          // a wooden stage
  { id: 18, a: 1148, b: 1213, light: "day", sunAz: 110 },          // musicians hired
  { id: 19, a: 1213, b: 1243, light: "day", sunAz: 120 },          // pipers
  { id: 20, a: 1243, b: 1272, light: "day", sunAz: 120 },          // drummers
  { id: 21, a: 1272, b: 1336, light: "day", sunAz: 120 },          // professional dancers
  { id: 22, a: 1336, b: 1376, light: "day", sunAz: 110 },          // it ... did not help
  { id: 23, a: 1376, b: 1420, light: "day", sunAz: 110 },          // more people joined
  { id: 24, a: 1420, b: 1480, light: "day", sunAz: 110 },          // collapsed from exhaustion
  { id: 25, a: 1480, b: 1542, light: "day", sunAz: 110 },          // the U-turn: the herald
  { id: 26, a: 1542, b: 1608, light: "day", sunAz: 120 },          // music and dancing in public: banned
  { id: 27, a: 1608, b: 1680, light: "day", sunAz: 120, sunEl: 30 }, // up into the mountains
  { id: 28, a: 1680, b: 1720, light: "day", sunAz: 120, sunEl: 30 }, // the shrine of St. Vitus
  { id: 29, a: 1720, b: 1786, light: "day", sunAz: 120, sunEl: 30 }, // little red shoes
  { id: 30, a: 1786, b: 1880, light: "golden", sunAz: 120, sunEl: 12 }, // by September it faded away
  { id: 31, a: 1880, b: 1955, light: "golden", sunAz: 150, sunEl: 10 }, // to this day, no one knows
  { id: 32, a: 1955, b: 1992, light: "day", sunAz: 110 },          // mass hysteria?
  { id: 33, a: 1992, b: 2027, light: "day", sunAz: 120 },          // poisoned bread?
  { id: 34, a: 2027, b: 2090, light: "golden", sunAz: 120, sunEl: 12 }, // a city at its breaking point?
  { id: 35, a: 2090, b: TOTAL, light: "golden", sunAz: 130, sunEl: 12 }, // for one summer ... couldn't stop dancing
];
export const XFADE: Record<number, number> = { 5: 8, 27: 10, 30: 10, 31: 10, 35: 10 };
export const FLASH_AT = -100;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story physics ----------------
/** Troffea in the lane (shot 2): steps out of her door, walks to the middle, stands, starts to sway */
export const troffeaWalk = (t: number): { x: number; z: number; walk: number; out: boolean } => {
  const u = clamp01((t - 4.0) / 1.5);
  return { x: lin([[0, TDOOR[0] + 0.2], [1, TSPOT[0]]], smooth(u)), z: lin([[0, TDOOR[2]], [1, TSPOT[2]]], smooth(u)), walk: u > 0 && u < 1 ? 1 : 0, out: t > 3.9 };
};
/** dance energy of Troffea in shot 2 (ramps on "starts to dance") */
export const tEnergy = (t: number) => smooth((t - 6.3) / 0.9);
/** cart on the mountain road (shot 27/28), z along the road (local to SHRINE) */
export const cartZ = (id: number, t: number) => id === 27 ? -122 + 7.5 * (t - VT.mountains) : id === 28 ? -18 + 9 * (1 - easeOut((t - 56.0) / 1.3)) : -9;
export const stageBuild = (id: number, t: number) => id < 17 ? 0 : id > 17 ? 1 : clamp01((t - 37.0) / 1.3);
export const hallOpen = (id: number, t: number) => id < 16 ? 0 : id > 16 ? 1 : smooth((t - 35.3) / 0.9);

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
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
/** crane between two framings over [f0, f0 + n] */
const crane = (f: number, f0: number, n: number, p0: V3, l0: V3, p1: V3, l1: V3, fov0 = 40, fov1 = 40): Shot => {
  const u = glide((f - f0) / n);
  return { pos: lerp3(p0, p1, u), look: lerp3(l0, l1, u), fov: fov0 + (fov1 - fov0) * u };
};
const [SX, , SZ] = SHRINE;
import { hillY, roadX } from "./medieval";
export const SH = (x: number, z: number, dy = 0): V3 => [SX + x, hillY(x, z) + dy, SZ + z];

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => crane(f, 0, 118, [-95, 95, 160], [-4, 52, -30], [-70, 62, 118], [-8, 40, -28], 44, 42) }],
  2: [
    { f: 112, s: (f) => dolly([1.7, 1.55, 49.5], [-1.2, 1.5, 39.0], pushK(f, 112, 0.0022), { fov: 40 }) },
    { f: 190, cut: true, s: (f) => dolly([0.35, 1.42, 44.6], [0, 1.28, 41], pushK(f, 190, 0.0025, 0.005, 30), { fov: 36, roll: -0.02 }) },
  ],
  3: [
    { f: 235, s: (f) => dolly([-1.4, 1.6, 47.0], [0.9, 1.2, 40.2], pushK(f, 235, 0.002), { fov: 38 }) },
    { f: 320, cut: true, s: (f) => { const u = (f - 320) / 32; return { pos: [1.2 + 0.8 * Math.sin(u * 1.2), 5.2 - 0.3 * u, 45.0 + 0.3 * u], look: [0, 0.8, 41], fov: 40, roll: 0.12 * u }; } },
  ],
  4: [{ f: 352, s: (f) => dolly([0.4, 2.0, 31.5], [0, 1.2, 43], pushK(f, 352, 0.0015), { fov: 40 }) }],
  5: [{ f: 374, s: (f) => dolly([0.4, 2.0, 31.5], [0, 1.2, 43], pushK(f, 352, 0.0015), { fov: 40 }) }],
  6: [{ f: 399, s: (f) => dolly([0.55, 0.32, 43.0], [0, 0.22, 41], pushK(f, 399, 0.003), { fov: 34, roll: 0.02 }) }],
  7: [{ f: 436, s: (f) => dolly([0.5, 1.6, 43.1], [0, 1.5, 41], pushK(f, 436, 0.003), { fov: 36, roll: -0.025 }) }],
  8: [{ f: 475, s: (f) => crane(f, 475, 97, [0.6, 1.8, 36.5], [0, 1.4, 22], [0.6, 4.6, 38.5], [0, 0.9, 20], 42, 42) }],
  9: [{ f: 572, s: (f) => dolly([-4.3, 1.85, 17.2], [-2.1, 1.3, 9.0], pushK(f, 572, 0.0022), { fov: 38 }) }],
  10: [{ f: 628, s: (f) => crane(f, 628, 60, [8, 17, 17], [0, 0, -6], [7, 14, 14], [0, 0.5, -7], 46, 46) }],
  11: [
    { f: 671, s: (f) => dolly([-2.5, 1.55, 8.5], [0, 1.4, -6], pushK(f, 671, 0.004), { fov: 40 }) },
    { f: 716, cut: true, s: (f) => dolly([0.6, 0.55, 3.1], [-0.6, 2.2, -1.2], pushK(f, 716, 0.002), { fov: 40, roll: 0.03 }) },
    { f: 755, cut: true, s: (f) => dolly([2.5, 1.55, 2.4], [1.8, 1.45, 0.0], pushK(f, 755, 0.003), { fov: 36 }) },
    { f: 785, cut: true, s: (f) => crane(f, 785, 40, [3.2, 1.6, 4.8], [1.8, 1.4, 0], [4.5, 2.2, 8.5], [1.5, 1.3, -2], 38, 40) },
  ],
  12: [{ f: 815, s: (f) => dolly([0.8, 1.55, 6.0], [0, 1.5, 17], pushK(f, 815, 0.002), { fov: 40 }) }],
  13: [
    { f: 885, s: (f) => dolly([1.0, 1.6, 8.6], [0, 1.75, 12], pushK(f, 885, 0.002), { fov: 36 }) },
    { f: 936, cut: true, s: (f) => dolly([0.4, 1.68, 9.9], [0, 1.68, 12], pushK(f, 936, 0.002, 0.005, 20), { fov: 34, roll: 0.03 }) },
  ],
  14: [{ f: 960, s: (f) => dolly([-0.45, 1.66, 9.9], [0, 1.64, 12], pushK(f, 960, 0.002), { fov: 34, roll: -0.03 }) }],
  15: [
    { f: 995, s: (f) => dolly([-0.3, 1.66, 10.1], [0, 1.66, 12], pushK(f, 995, 0.003, 0.008, 20), { fov: 34 }) },
    { f: 1019, cut: true, s: (f) => dolly([0.25, 1.7, 9.7], [0, 1.65, 12], pushK(f, 1019, 0.004, 0.01, 18), { fov: 36, roll: 0.05 }) },
  ],
  16: [{ f: 1040, s: (f) => dolly([9.2, 1.9, -2.6], [20, 2.4, -4.9], pushK(f, 1040, 0.0025), { fov: 42 }) }],
  17: [{ f: 1103, s: (f) => dolly([4.4, 2.5, 4.0], [9.6, 1.1, -4.5], pushK(f, 1103, 0.0025), { fov: 40 }) }],
  18: [{ f: 1148, s: (f) => dolly([6.4, 1.62, 0.2], [9.2, 1.5, -2.2], pushK(f, 1148, 0.0022), { fov: 38 }) }],
  19: [{ f: 1213, s: (f) => dolly([8.75, 2.95, -2.6], [8.5, 2.75, -5], pushK(f, 1213, 0.003, 0.006, 20), { fov: 36, roll: 0.04 }) }],
  20: [{ f: 1243, s: (f) => dolly([10.75, 2.9, -2.65], [10.5, 2.65, -5], pushK(f, 1243, 0.003, 0.006, 20), { fov: 36, roll: -0.04 }) }],
  21: [{ f: 1272, s: (f) => crane(f, 1272, 64, [10, 2.2, 3.0], [10, 2.4, -3.8], [10, 2.5, 1.8], [10, 2.45, -3.8], 40, 40) }],
  22: [{ f: 1336, s: (f) => dolly([-8, 8, 15], [5, 0.8, -6], pushK(f, 1336, 0.0012), { fov: 42 }) }],
  23: [{ f: 1376, s: (f) => dolly([2.6, 1.7, 9.5], [0, 1.3, 24], pushK(f, 1376, 0.002), { fov: 36 }) }],
  24: [{ f: 1420, s: (f) => dolly([-1.0, 1.35, 5.4], [-2, 0.85, 2], pushK(f, 1420, 0.002, 0.006, 22), { fov: 38 }) }],
  25: [{ f: 1480, s: (f) => dolly([16.4, 1.9, -6.6], [19.6, 1.85, -8.0], pushK(f, 1480, 0.002), { fov: 38 }) }],
  26: [
    { f: 1542, s: (f) => dolly([9.6, 2.5, 3.2], [9.6, 2.3, -5.0], pushK(f, 1542, 0.002), { fov: 40 }) },
    { f: 1587, cut: true, s: (f) => dolly([18.35, 2.2, -7.6], [19.55, 1.95, -8.15], pushK(f, 1587, 0.002, 0.008, 18), { fov: 34, roll: 0.04 }) },
  ],
  27: [{ f: 1603, s: (f) => crane(f, 1603, 77, SH(24, -82, 10), SH(-6, -114, 1.5), SH(20, -76, 8), SH(-6, -102, 1.5), 42, 40) }],
  28: [{ f: 1680, s: (f) => dolly(SH(-24, -30, 3), SH(-2, 2, 3.5), pushK(f, 1680, 0.002), { fov: 44 }) }],
  29: [
    { f: 1720, s: (f) => dolly(SH(-1.6, -7.6, 1.7), SH(-0.4, -4.6, 1.15), pushK(f, 1720, 0.003), { fov: 36 }) },
    { f: 1755, cut: true, s: (f) => dolly(SH(-0.9, -9.9, 0.95), SH(-0.6, -6.5, 0.8), pushK(f, 1755, 0.003), { fov: 36, roll: 0.02 }) },
  ],
  30: [{ f: 1781, s: (f) => crane(f, 1781, 99, SH(-6, -18, 1.5), SH(1, -6, 1.0), SH(-4.5, -15, 1.3), SH(1, -6, 0.8), 40, 38) }],
  31: [{ f: 1875, s: (f) => crane(f, 1875, 80, [-2, 1.3, 15], [6, 1.6, -6], [0.5, 4.5, 8], [0, 24, -26], 42, 44) }],
  32: [{ f: 1955, s: (f) => ({ ...dolly([1.0, 1.55, 3.0], [0.3, 1.5, -1.0], pushK(f, 1955, 0.004)), fov: 34, roll: 0.05 * Math.sin(T(f) * 3) }) }],
  33: [{ f: 1992, s: (f) => dolly([-15.3, 1.42, 6.6], [-17.4, 1.3, 6.0], pushK(f, 1992, 0.003), { fov: 36, roll: -0.03 }) }],
  34: [{ f: 2022, s: (f) => dolly([-3.4, 1.6, 13.2], [-8.4, 0.8, 8.0], pushK(f, 2022, 0.0018), { fov: 44 }) }],
  35: [
    { f: 2085, s: (f) => dolly([0.6, 0.5, 44.2], [0, 0.45, 41], pushK(f, 2085, 0.0025), { fov: 34 }) },
    { f: 2140, cut: true, s: (f) => crane(f, 2140, 125, [0.3, 1.6, 45.5], [0, 1.4, 38], [0.3, 36, 58], [-2, 12, -16], 40, 44) },
  ],
};

// impacts: the image kicks, flipping sign every frame, decaying over 7 f
const KICKS: [number, number][] = [[VT.more, 0.6], [VT.dancing, 0.9], [VT.banned, 1.1], [VT.collapsed + 0.4, 0.6], [VT.stage + 0.3, 0.3], [VT.stage + 0.7, 0.3], [VT.stage + 1.1, 0.3]];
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
  { f: 0, cInf: 0 }, { f: 112, cInf: 5 }, { f: 190, cInf: 12 }, { f: 235, cInf: 9, focus: () => [0, 1.2, 41] }, { f: 320, cInf: 3 },
  { f: 352, cInf: 4 }, { f: 399, cInf: 14 }, { f: 436, cInf: 13 }, { f: 475, cInf: 4 }, { f: 572, cInf: 9, focus: () => [-3.6, 1.45, 15.2] },
  { f: 628, cInf: 0 }, { f: 671, cInf: 6 }, { f: 716, cInf: 8 }, { f: 755, cInf: 13 }, { f: 785, cInf: 8 }, { f: 815, cInf: 6, focus: () => [0, 1.5, 13] },
  { f: 885, cInf: 11 }, { f: 936, cInf: 14 }, { f: 1040, cInf: 5 }, { f: 1103, cInf: 5 }, { f: 1148, cInf: 9 }, { f: 1213, cInf: 14 },
  { f: 1272, cInf: 9 }, { f: 1336, cInf: 0 }, { f: 1376, cInf: 5 }, { f: 1420, cInf: 11 }, { f: 1480, cInf: 9 }, { f: 1542, cInf: 8 },
  { f: 1587, cInf: 15 }, { f: 1608, cInf: 0 }, { f: 1680, cInf: 3 }, { f: 1720, cInf: 12 }, { f: 1786, cInf: 6 }, { f: 1880, cInf: 2 },
  { f: 1955, cInf: 13 }, { f: 1992, cInf: 13 }, { f: 2027, cInf: 7 }, { f: 2090, cInf: 14 }, { f: 2140, cInf: 3 }, { f: 2180, dur: 40, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
