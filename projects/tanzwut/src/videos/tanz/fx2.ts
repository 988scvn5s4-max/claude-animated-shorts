// Extra 2D pieces for the dancing plague: sweat drops, blood spots on the cobbles, the council's wax seal, a rye ear
// with ergot spurs, autumn leaves, heat shimmer strokes, and a draught horse in side view (same ink + flat paint).
import { Pen, INK, mix, shade } from "./toon";
type P2 = [number, number];
const TAU = Math.PI * 2;

/** a sweat drop flying off (canvas 120 x 160) */
export const fxSweat = (p: Pen) => {
  p.poly([[60, 14], [92, 92], [88, 118], [60, 140], [32, 118], [28, 92]], "#a8dcff", 7);
  p.ell(50, 100, 8, 14, "#ffffff", 0);
};
/** cartoon blood spots on cobbles (flat card, 256 x 256) */
export const fxBlood = (p: Pen, n: number) => {
  const pts: [number, number, number][] = [[70, 90, 18], [150, 70, 12], [120, 160, 22], [190, 150, 10], [60, 180, 9], [200, 210, 14]];
  for (const [x, y, r] of pts.slice(0, n)) { p.ell(x, y, r, r * 0.8, "#9a1e2a", 3); p.ell(x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.2, "#d0505a", 0); }
};
/** the council's wax seal slammed onto the proclamation (canvas 400 x 400), t 0..1 after the hit */
export const fxSeal = (p: Pen, t: number) => {
  const c = 200, k = 1 + 0.25 * Math.max(0, 1 - t * 4);
  const blob: P2[] = [];
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, r = (120 + 14 * Math.sin(i * 2.7) + 8 * Math.cos(i * 5.1)) * k; blob.push([c + r * Math.cos(a), c + r * Math.sin(a)]); }
  p.poly(blob, "#b8262e", 9);
  p.ell(c, c, 88 * k, 88 * k, "#d0343c", 5);
  p.ell(c, c, 88 * k, 88 * k, null, 3);
  // Strasbourg arms in the wax: a bend
  p.g.save(); p.clip(blobPts(c, c, 70 * k), () => { p.band([[c - 90 * k, c - 70 * k], [c + 90 * k, c + 70 * k]], "#8a141c", 34 * k, 3); }); p.g.restore();
  p.ell(c - 34 * k, c - 40 * k, 20 * k, 10 * k, "rgba(255,200,200,0.5)", 0, 0, 360, -30);
};
const blobPts = (cx: number, cy: number, r: number): P2[] => { const o: P2[] = []; for (let i = 0; i < 32; i++) { const a = (i / 32) * TAU; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; };
/** a rye ear with black ergot spurs (canvas 300 x 600) */
export const fxRye = (p: Pen) => {
  p.stroke([[150, 590], [150, 300]], 10, INK); p.stroke([[150, 590], [150, 300]], 6, "#c9a85a");
  for (let i = 0; i < 12; i++) {
    const y = 300 - i * 20, s = i % 2 ? 1 : -1, x = 150 + s * 18;
    p.ell(x, y, 16, 26, "#d9b864", 5, 0, 360, s * 25);
    p.stroke([[x + s * 6, y - 22], [x + s * 30, y - 90]], 3, "#b89a50");
    if (i === 3 || i === 6 || i === 8) p.poly([[x - 9, y - 8], [x + s * 40, y - 62], [x + s * 46, y - 52], [x + 9, y + 6]], "#2a1a22", 5); // ergot sclerotium
  }
};
/** an autumn leaf (canvas 160 x 160) */
export const fxLeaf = (p: Pen, k: number) => {
  const col = ["#d9822a", "#c9a43a", "#b8542a"][k % 3];
  const pts: P2[] = [[80, 14], [118, 46], [140, 90], [104, 120], [80, 146], [56, 120], [20, 90], [42, 46]];
  p.poly(pts, col, 6); p.stroke([[80, 146], [80, 30]], 3); p.stroke([[80, 100], [112, 76]], 2); p.stroke([[80, 100], [48, 76]], 2);
};
/** heat shimmer strokes rising (canvas 300 x 300), t 0..1 cycling */
export const fxHeat = (p: Pen, t: number) => {
  for (let k = 0; k < 3; k++) {
    const x = 70 + k * 80, y0 = 260 - ((t * 200 + k * 60) % 200);
    const pts: P2[] = []; for (let i = 0; i <= 10; i++) pts.push([x + 14 * Math.sin(i * 0.9 + k), y0 - i * 10]);
    p.stroke(pts, 9, "rgba(255,250,230,0.8)");
  }
};
/** draught horse in side view facing screen-right, inside the 600 x 1000 card (used at scale ~2); phase = walk cycle */
export const horseSide = (p: Pen, phase: number, col = "#8a5a3a", light = -2.1) => {
  const sole = 975, u = 1, two = TAU;
  void light;
  const dark = shade(col, 0.72), mane = mix(col, INK, 0.6);
  const by = 700, bx = 290; // body centre
  const legs: [number, number, number][] = [[bx + 120, 0, 1], [bx + 95, 0.5, 0], [bx - 110, 0.25, 1], [bx - 135, 0.75, 0]];
  for (const [lx, ph, near] of legs) {
    const s = Math.sin(two * (phase + ph)), lift = Math.max(0, -s) * 40, fx = lx + 34 * s;
    const kx = (lx + fx) / 2 + 10, ky = 860 - lift * 0.6;
    const c = near ? col : dark;
    p.stroke([[lx, by + 50], [kx, ky], [fx, sole - 18 - lift]], 34 + 10, INK);
    p.stroke([[lx, by + 50], [kx, ky], [fx, sole - 18 - lift]], 34, c);
    p.ell(fx + 4, sole - 14 - lift, 24, 16, "#3a2a26", 6); // hoof + feathering
    p.ell(fx, sole - 34 - lift, 22, 10, "#efe4cc", 4);
  }
  const body: P2[] = [];
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; body.push([bx + 175 * Math.cos(a) + 8 * Math.sin(2 * a), by + 92 * Math.sin(a) - 10 * Math.cos(a)]); }
  p.gradFill(body, col, dark, -2.1);
  p.poly(body, null, 10);
  // neck + head
  const neck: P2[] = [[bx + 120, by - 70], [bx + 210, by - 220], [bx + 250, by - 250], [bx + 285, by - 220], [bx + 230, by - 120], [bx + 175, by - 10]];
  p.poly(neck, col, 10);
  const head: P2[] = [[bx + 225, by - 255], [bx + 270, by - 290], [bx + 330, by - 230], [bx + 352, by - 165], [bx + 330, by - 145], [bx + 280, by - 175]];
  p.poly(head, col, 10);
  p.ell(bx + 300, by - 245, 8, 8, INK, 0); // eye
  p.poly([[bx + 232, by - 282], [bx + 246, by - 320], [bx + 258, by - 280]], col, 8); // ear
  p.band([[bx + 150, by - 60], [bx + 215, by - 225], [bx + 250, by - 270]], mane, 26, 6, "round"); // mane
  p.band([[bx - 175, by - 40], [bx - 215, by + 40], [bx - 205, by + 160]], mane, 30, 6, "round"); // tail
  // harness: collar + traces
  p.ell(bx + 175, by - 70, 34, 80, "#6a3a22", 8, 0, 360, 25);
  p.band([[bx + 150, by + 10], [bx - 60, by + 20]], "#3a2a22", 10, 3);
};
