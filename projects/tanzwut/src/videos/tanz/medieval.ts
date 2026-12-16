// Strasbourg, July 1518: half-timbered gable houses on red Vosges-sandstone ground floors, the cathedral's west front
// with its single north spire (the south spire was never built), a guild hall, the wooden dance stage, market stall,
// well, and — far off at SHRINE — the wooded Vosges hills with the little St. Vitus chapel. All painted on canvases
// and built from merged boxes / quads in the shared two-tone material (lam), so sun, shade and ink match the cast.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, tri } from "./build";
import { ctex, rng } from "./paint";

const TAU = Math.PI * 2;
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();
const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length) % a.length];
const blot = (g: CanvasRenderingContext2D, x: number, y: number, rad: number, rgb: string, a: number) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
};
const INK = "rgba(36,23,38,0.9)";

// ---------------- styles ----------------
export type HStyle = { plaster: string; timber: string; shutter: string; roof: string; stone: string };
export const HSTYLES: HStyle[] = [
  { plaster: "#efd9a8", timber: "#5a3424", shutter: "#3f7a52", roof: "#b9583f", stone: "#c8796a" }, // cream / dark oak
  { plaster: "#e7b27a", timber: "#4a2c22", shutter: "#2f5f8a", roof: "#a9503c", stone: "#bf7062" }, // apricot
  { plaster: "#d9e1d2", timber: "#6a3a2a", shutter: "#a8423a", roof: "#c2664a", stone: "#c27a6a" }, // pale sage
  { plaster: "#f0c9b0", timber: "#5c3426", shutter: "#355f4a", roof: "#9e4a38", stone: "#b8685a" }, // salmon
  { plaster: "#ecd88e", timber: "#4f2e22", shutter: "#8a3a3a", roof: "#b25a40", stone: "#c4786a" }, // ochre yellow
  { plaster: "#c9d9e8", timber: "#4a2e26", shutter: "#b8763a", roof: "#a85640", stone: "#c07466" }, // Alsace blue
  { plaster: "#f3e6cc", timber: "#7a3a2a", shutter: "#2f6a5a", roof: "#c06a48", stone: "#ca8070" }, // white / oxblood
];

// ---------------- painted facades ----------------
const PX = 64; // texels per metre
/** half-timber upper storeys + gable: w metres wide, `fl` storeys of 2.7 m, gable height rh. v = 0 at the jetty. */
export const timberTex = (si: number, w: number, fl: number, rh: number, windows = true) => {
  const st = HSTYLES[si % HSTYLES.length], key = `tim${si}_${w}_${fl}_${rh}_${windows ? 1 : 0}`;
  const hu = fl * 2.7, Wp = Math.round(w * PX), Hp = Math.round((hu + rh) * PX);
  return ctex(key, Wp, Hp, (g) => {
    const r = rng(si * 977 + w * 13 + fl * 7 + (windows ? 1 : 0));
    const Y = (m: number) => Hp - m * PX; // metres above the jetty -> canvas y
    g.fillStyle = st.plaster; g.fillRect(0, 0, Wp, Hp);
    for (let i = 0; i < 40; i++) blot(g, U(r, 0, Wp), U(r, 0, Hp), U(r, 20, 90), r() > 0.5 ? "255,250,235" : "150,120,90", 0.12);
    for (let i = 0; i < 400; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(90,60,40,0.07)"; g.fillRect(U(r, 0, Wp), U(r, 0, Hp), U(r, 2, 6), U(r, 2, 6)); }
    const bw = 0.2 * PX, T = st.timber;
    const beam = (x0: number, y0: number, x1: number, y1: number, w2 = bw) => {
      g.lineCap = "butt"; g.strokeStyle = T; g.lineWidth = w2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      g.strokeStyle = "rgba(255,230,200,0.12)"; g.lineWidth = w2 * 0.25; g.beginPath(); g.moveTo(x0 - 2, y0 - 2); g.lineTo(x1 - 2, y1 - 2); g.stroke();
    };
    const nb = Math.max(2, Math.round(w / 1.6)); // bays
    const bx = (i: number) => (i / nb) * Wp;
    for (let f = 0; f < fl; f++) {
      const y0 = Y(f * 2.7), y1 = Y((f + 1) * 2.7), sill = Y(f * 2.7 + 0.95), head = Y(f * 2.7 + 2.1);
      for (let i = 0; i < nb; i++) {
        const x0 = bx(i), x1 = bx(i + 1), win = windows && (i % 2 === (nb % 2 ? 1 : 0) || nb <= 3 ? i > 0 && i < nb - 1 || nb === 2 : false);
        if (win) {
          // window: sill + head rails, leaded diamond panes, painted shutters
          beam(x0, sill, x1, sill, bw * 0.8); beam(x0, head, x1, head, bw * 0.8);
          const wx0 = x0 + 0.18 * PX, wx1 = x1 - 0.18 * PX, wy0 = head + bw * 0.4, wy1 = sill - bw * 0.4;
          const gr = g.createLinearGradient(0, wy0, 0, wy1); gr.addColorStop(0, "#41506a"); gr.addColorStop(0.5, "#2a3348"); gr.addColorStop(1, "#4a5a70");
          g.fillStyle = gr; g.fillRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
          g.fillStyle = "rgba(220,235,255,0.18)"; g.beginPath(); g.moveTo(wx0, wy1); g.lineTo(wx0 + (wx1 - wx0) * 0.45, wy0); g.lineTo(wx0 + (wx1 - wx0) * 0.7, wy0); g.lineTo(wx0 + (wx1 - wx0) * 0.25, wy1); g.fill();
          g.strokeStyle = "rgba(30,28,30,0.55)"; g.lineWidth = 1.5;
          for (let d = -(wy1 - wy0); d < wx1 - wx0; d += 11) { g.beginPath(); g.moveTo(wx0 + d, wy1); g.lineTo(wx0 + d + (wy1 - wy0), wy0); g.moveTo(wx0 + d, wy0); g.lineTo(wx0 + d + (wy1 - wy0), wy1); g.stroke(); }
          g.strokeStyle = T; g.lineWidth = 5; g.strokeRect(wx0, wy0, wx1 - wx0, wy1 - wy0); g.beginPath(); g.moveTo((wx0 + wx1) / 2, wy0); g.lineTo((wx0 + wx1) / 2, wy1); g.stroke();
          const sw = (wx1 - wx0) * 0.42;
          for (const [sx, dir] of [[wx0 - sw, 1], [wx1, -1]] as const) {
            g.fillStyle = st.shutter; g.fillRect(sx, wy0 - 2, sw, wy1 - wy0 + 4);
            g.fillStyle = "rgba(255,245,220,0.75)";
            for (let k = 0; k < 3; k++) { const yy = wy0 + ((k + 0.5) / 3) * (wy1 - wy0); g.beginPath(); g.moveTo(sx + 3, yy + 7); g.lineTo(sx + sw / 2, yy - 5); g.lineTo(sx + sw - 3, yy + 7); g.lineTo(sx + sw - 3, yy + 13); g.lineTo(sx + sw / 2, yy + 1); g.lineTo(sx + 3, yy + 13); g.fill(); }
            g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(sx, wy0 - 2, sw, wy1 - wy0 + 4);
            void dir;
          }
          // little sill shelf shadow
          g.fillStyle = "rgba(40,20,20,0.25)"; g.fillRect(wx0 - 4, sill + bw * 0.4, wx1 - wx0 + 8, 6);
        } else {
          // closed panel: St Andrew's cross under the rail, "Mann" braces above
          const ym = sill;
          beam(x0, ym, x1, ym, bw * 0.8);
          beam(x0 + bw * 0.5, ym, x1 - bw * 0.5, y0 - bw * 0.5, bw * 0.75); beam(x1 - bw * 0.5, ym, x0 + bw * 0.5, y0 - bw * 0.5, bw * 0.75);
          if ((i + f) % 2) { beam(x0 + bw, y1 + bw, (x0 + x1) / 2, ym, bw * 0.75); beam(x1 - bw, y1 + bw, (x0 + x1) / 2, ym, bw * 0.75); }
          else { g.strokeStyle = T; g.lineWidth = bw * 0.7; g.beginPath(); g.moveTo(x0 + bw, ym - 4); g.quadraticCurveTo(x0 + bw, y1 + bw, (x0 + x1) / 2, y1 + bw); g.stroke(); g.beginPath(); g.moveTo(x1 - bw, ym - 4); g.quadraticCurveTo(x1 - bw, y1 + bw, (x0 + x1) / 2, y1 + bw); g.stroke(); }
        }
      }
      for (let i = 0; i <= nb; i++) beam(Math.min(Wp - bw / 2, Math.max(bw / 2, bx(i))), y0, Math.min(Wp - bw / 2, Math.max(bw / 2, bx(i))), y1);
      beam(0, y0 - bw / 2, Wp, y0 - bw / 2, bw * 1.3); // sill plate
      // carved rosettes on the corner posts
      for (const x of [bw / 2, Wp - bw / 2]) { g.fillStyle = "rgba(255,220,170,0.3)"; g.beginPath(); g.arc(x, (y0 + y1) / 2, bw * 0.3, 0, TAU); g.fill(); }
    }
    beam(0, Y(hu) + bw / 2, Wp, Y(hu) + bw / 2, bw * 1.3);
    // gable: king post, collar beams, braces, one small window, the hoist beam at the peak
    if (rh > 0.5) {
      const cx = Wp / 2, top = Y(hu + rh);
      beam(cx, Y(hu), cx, top + 10);
      for (const k of [0.45, 0.78]) { const yy = Y(hu + rh * k), half = (Wp / 2) * (1 - k); beam(cx - half, yy, cx + half, yy, bw * 0.85); }
      for (const s of [-1, 1]) beam(cx + s * Wp * 0.42, Y(hu), cx + s * Wp * 0.08, Y(hu + rh * 0.45), bw * 0.75);
      if (windows) {
        const yy0 = Y(hu + rh * 0.42), yy1 = Y(hu + rh * 0.12), ww = 0.55 * PX;
        g.fillStyle = "#2c3448"; g.fillRect(cx - ww - bw / 2, yy0, ww, yy1 - yy0); g.fillRect(cx + bw / 2, yy0, ww, yy1 - yy0);
        g.strokeStyle = T; g.lineWidth = 5; g.strokeRect(cx - ww - bw / 2, yy0, ww, yy1 - yy0); g.strokeRect(cx + bw / 2, yy0, ww, yy1 - yy0);
      }
      g.fillStyle = "#2c2230"; g.fillRect(cx - 0.35 * PX, Y(hu + rh * 0.86), 0.7 * PX, 0.5 * PX); // loft hatch
    }
    // eaves grime + weathering streaks
    const gr = g.createLinearGradient(0, Hp, 0, Hp - 0.8 * PX); gr.addColorStop(0, "rgba(60,40,30,0.22)"); gr.addColorStop(1, "rgba(60,40,30,0)");
    g.fillStyle = gr; g.fillRect(0, Hp - 0.8 * PX, Wp, 0.8 * PX);
    for (let i = 0; i < 10; i++) { const x = U(r, 0, Wp), y = U(r, 0, Hp * 0.8); const sg = g.createLinearGradient(0, y, 0, y + 60); sg.addColorStop(0, "rgba(90,70,50,0.12)"); sg.addColorStop(1, "rgba(90,70,50,0)"); g.fillStyle = sg; g.fillRect(x, y, 4, 60); }
  });
};
/** red-sandstone ground floor: ashlar courses, an arched oak door (door = metres from the left edge, or -1 for none), a shop opening */
export const stoneTex = (si: number, w: number, h: number, door: number, shop: boolean) => {
  const st = HSTYLES[si % HSTYLES.length], key = `stn${si}_${w}_${h}_${door}_${shop ? 1 : 0}`;
  const Wp = Math.round(w * PX), Hp = Math.round(h * PX);
  return ctex(key, Wp, Hp, (g) => {
    const r = rng(si * 331 + w * 17 + door * 5 + 3);
    g.fillStyle = st.stone; g.fillRect(0, 0, Wp, Hp);
    const ch = 0.42 * PX;
    for (let y = Hp, row = 0; y > -ch; y -= ch, row++) {
      let x = -(row % 2) * 0.45 * PX;
      while (x < Wp) {
        const bwid = U(r, 0.6, 1.1) * PX, c = new THREE.Color(st.stone).offsetHSL(U(r, -0.015, 0.015), U(r, -0.05, 0.05), U(r, -0.05, 0.05));
        g.fillStyle = "#" + c.getHexString(); g.fillRect(x + 2, y - ch + 2, bwid - 4, ch - 4);
        g.fillStyle = "rgba(255,235,220,0.14)"; g.fillRect(x + 2, y - ch + 2, bwid - 4, 4);
        g.fillStyle = "rgba(70,30,30,0.18)"; g.fillRect(x + 2, y - 6, bwid - 4, 4);
        x += bwid;
      }
    }
    g.strokeStyle = "rgba(80,40,40,0.35)"; g.lineWidth = 2;
    for (let y = Hp; y > 0; y -= ch) { g.beginPath(); g.moveTo(0, y); g.lineTo(Wp, y); g.stroke(); }
    if (door >= 0) {
      const dx = door * PX, dw = 1.25 * PX, dh = 2.35 * PX, x0 = dx - dw / 2;
      // voussoir arch
      g.fillStyle = "#a85a4e"; g.beginPath(); g.moveTo(x0 - 16, Hp); g.lineTo(x0 - 16, Hp - dh + dw / 2); g.arc(dx, Hp - dh + dw / 2, dw / 2 + 16, Math.PI, 0); g.lineTo(x0 + dw + 16, Hp); g.fill();
      g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
      g.fillStyle = "#5e3a24"; g.beginPath(); g.moveTo(x0, Hp); g.lineTo(x0, Hp - dh + dw / 2); g.arc(dx, Hp - dh + dw / 2, dw / 2, Math.PI, 0); g.lineTo(x0 + dw, Hp); g.fill();
      for (let k = 1; k < 6; k++) { g.strokeStyle = "rgba(30,15,10,0.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + (k * dw) / 6, Hp); g.lineTo(x0 + (k * dw) / 6, Hp - dh + 6); g.stroke(); }
      g.fillStyle = "#2a2226"; for (const yy of [0.25, 0.7]) g.fillRect(x0 + 4, Hp - dh * yy, dw * 0.7, 6);
      g.fillStyle = "#c9a04a"; g.beginPath(); g.arc(x0 + dw * 0.8, Hp - dh * 0.45, 5, 0, TAU); g.fill();
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, Hp); g.lineTo(x0, Hp - dh + dw / 2); g.arc(dx, Hp - dh + dw / 2, dw / 2, Math.PI, 0); g.lineTo(x0 + dw, Hp); g.stroke();
    }
    if (shop) {
      const sx = (door >= 0 && door < w / 2 ? w * 0.7 : w * 0.3) * PX, sw2 = 1.6 * PX, sy0 = Hp - 2.1 * PX, sy1 = Hp - 0.9 * PX;
      g.fillStyle = "#2b2328"; g.fillRect(sx - sw2 / 2, sy0, sw2, sy1 - sy0);
      g.fillStyle = "rgba(255,200,140,0.18)"; g.fillRect(sx - sw2 / 2 + 6, sy0 + 6, sw2 - 12, 20);
      g.fillStyle = "#8a5a36"; g.fillRect(sx - sw2 / 2 - 6, sy1, sw2 + 12, 12); // fold-down counter
      g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(sx - sw2 / 2, sy0, sw2, sy1 - sy0);
      g.fillStyle = "#a8423a"; g.fillRect(sx - sw2 / 2 - 8, sy0 - 18, sw2 + 16, 14); // awning board
    }
    const gr = g.createLinearGradient(0, Hp, 0, Hp - 0.6 * PX); gr.addColorStop(0, "rgba(50,30,25,0.35)"); gr.addColorStop(1, "rgba(50,30,25,0)");
    g.fillStyle = gr; g.fillRect(0, Hp - 0.6 * PX, Wp, 0.6 * PX);
  });
};
/** beaver-tail tiles (Biberschwanz), the Alsatian roof: rounded tile ends in staggered rows */
export const beaverTex = (col: string) => ctex("beaver" + col, 512, 512, (g) => {
  const r = rng(col.charCodeAt(1) * 7 + col.charCodeAt(3));
  g.fillStyle = new THREE.Color(col).offsetHSL(0, 0, -0.12).getStyle(); g.fillRect(0, 0, 512, 512);
  const tw = 32, th = 32;
  for (let row = 0; row < 512 / th + 1; row++) for (let i = -1; i < 512 / tw + 1; i++) {
    const x = i * tw + (row % 2) * tw / 2, y = row * th;
    const c = new THREE.Color(col).offsetHSL(U(r, -0.02, 0.02), U(r, -0.08, 0.06), U(r, -0.07, 0.06));
    g.fillStyle = "#" + c.getHexString();
    g.beginPath(); g.moveTo(x + 2, y - th); g.lineTo(x + 2, y + th * 0.55); g.arc(x + tw / 2, y + th * 0.55, tw / 2 - 2, Math.PI, 0, true); g.lineTo(x + tw - 2, y - th); g.fill();
    g.strokeStyle = "rgba(60,22,16,0.45)"; g.lineWidth = 2; g.beginPath(); g.arc(x + tw / 2, y + th * 0.55, tw / 2 - 2, Math.PI, 0, true); g.stroke();
    g.fillStyle = "rgba(255,230,210,0.12)"; g.fillRect(x + 5, y - th * 0.3, 4, th * 0.8);
  }
  for (let i = 0; i < 12; i++) blot(g, U(r, 0, 512), U(r, 0, 512), U(r, 30, 90), r() > 0.5 ? "70,80,40" : "60,40,30", 0.1); // moss / soot
});
const plasterTex = (si: number) => ctex("plaster" + si, 256, 256, (g) => {
  const st = HSTYLES[si % HSTYLES.length], r = rng(si + 91);
  g.fillStyle = st.plaster; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 20; i++) blot(g, U(r, 0, 256), U(r, 0, 256), U(r, 15, 60), r() > 0.5 ? "255,250,235" : "150,120,90", 0.12);
});

// ---------------- the gable house ----------------
const UB = new THREE.BoxGeometry(1, 1, 1);
export const ub = (b: Batch, mat: THREE.Material, m: THREE.Matrix4, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  b.add(UB, mat, m.clone().multiply(new THREE.Matrix4().compose(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), new THREE.Quaternion(), V(x1 - x0, y1 - y0, z1 - z0))));
export type HouseOpt = { door?: number; shop?: boolean; fl?: number; eaves?: boolean };
/** Alsatian gable-front house: facade at local +z (width w), depth d, stone ground floor 3 m, `fl` jettied timber storeys,
 *  steep gable roof (ridge along local z, pitch ~58 deg), beaver-tail tiles, eaves overhang, a dormer on each slope. */
export const gableHouse = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, si: number, o: HouseOpt = {}) => {
  const st = HSTYLES[si % HSTYLES.length], fl = o.fl ?? 2, g0 = 3.0, jet = 0.32, hu = fl * 2.7, rh = Math.round(w * 0.82 * 2) / 2;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const hw = w / 2, hd = d / 2, top = g0 + hu, zf = hd + jet;
  const door = o.door ?? Math.round(w * 0.3 * 2) / 2;
  const stoneM = lam(`stn${si}_${w}_${door}_${o.shop ? 1 : 0}`, () => ({ map: stoneTex(si, w, g0, door, !!o.shop) }));
  const sideStone = lam(`stnS${si}`, () => ({ map: stoneTex(si, 8, g0, -1, false) }));
  const timM = lam(`tim${si}_${w}_${fl}_${rh}`, () => ({ map: timberTex(si, w, fl, rh, true) }));
  const sideM = lam(`timS${si}_${fl}`, () => ({ map: timberTex(si, 8, fl, 0, false) }));
  const backM = lam(`timB${si}_${w}_${fl}_${rh}`, () => ({ map: timberTex(si, w, fl, rh, false) }));
  // ground floor (stone), front + back + sides
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, g0, hd), V(-hw, g0, hd)), stoneM, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, g0, -hd), V(hw, g0, -hd)), sideStone, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, g0, hd), V(-hw, g0, -hd)), sideStone, m, );
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, g0, -hd), V(hw, g0, hd)), sideStone, m);
  // jettied timber storeys: front projects by `jet`; front + gable as one texture (v from the jetty to the ridge)
  const vH = hu / (hu + rh);
  b.add(quad(V(-hw, g0, zf), V(hw, g0, zf), V(hw, top, zf), V(-hw, top, zf), 1, vH, 0, 0), timM, m);
  const gtri = new THREE.BufferGeometry();
  gtri.setAttribute("position", new THREE.Float32BufferAttribute([-hw, top, zf, hw, top, zf, 0, top + rh, zf], 3));
  gtri.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  gtri.setAttribute("uv", new THREE.Float32BufferAttribute([0, vH, 1, vH, 0.5, 1], 2));
  b.add(gtri, timM, m);
  b.add(quad(V(hw, g0, -hd), V(-hw, g0, -hd), V(-hw, top, -hd), V(hw, top, -hd), 1, vH), backM, m);
  const btri = new THREE.BufferGeometry();
  btri.setAttribute("position", new THREE.Float32BufferAttribute([hw, top, -hd, -hw, top, -hd, 0, top + rh, -hd], 3));
  btri.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, -1, 0, 0, -1, 0, 0, -1], 3));
  btri.setAttribute("uv", new THREE.Float32BufferAttribute([0, vH, 1, vH, 0.5, 1], 2));
  b.add(btri, backM, m);
  const sd = d + jet, su = sd / 8;
  b.add(quad(V(-hw, g0, -hd), V(-hw, g0, zf), V(-hw, top, zf), V(-hw, top, -hd), su, 1), sideM, m);
  b.add(quad(V(hw, g0, zf), V(hw, g0, -hd), V(hw, top, -hd), V(hw, top, zf), su, 1), sideM, m);
  // jetty beam + carved bracket ends + plinth step
  const oak = lam("oak" + st.timber, () => ({ color: st.timber }));
  ub(b, oak, m, -hw - 0.05, hw + 0.05, g0 - 0.22, g0 + 0.05, hd - 0.1, zf + 0.06);
  for (let k = 0; k <= Math.round(w / 1.6); k++) { const bx2 = -hw + (k / Math.round(w / 1.6)) * w; ub(b, oak, m, bx2 - 0.09, bx2 + 0.09, g0 - 0.45, g0 - 0.2, hd, zf); }
  ub(b, lam("sill" + si, () => ({ color: st.stone })), m, -hw - 0.04, hw + 0.04, -0.05, 0.18, hd - 0.05, hd + 0.12);
  // roof: two steep slopes with eaves overhang at the front (0.55 m) and sides (0.35 m)
  const roofM = lam("roof" + st.roof, () => ({ map: beaverTex(st.roof), side: THREE.DoubleSide }));
  const ov = 0.35, of = 0.55, slope = Math.hypot(hw + ov, rh), ru = (sd + of + 0.3) / 2.2, rv = slope / 2.2;
  const y0 = top - ov * (rh / hw), zb = -hd - 0.3, zt = zf + of;
  b.add(quad(V(-hw - ov, y0, zt), V(-hw - ov, y0, zb), V(0, top + rh, zb), V(0, top + rh, zt), ru, rv), roofM, m);
  b.add(quad(V(hw + ov, y0, zb), V(hw + ov, y0, zt), V(0, top + rh, zt), V(0, top + rh, zb), ru, rv), roofM, m);
  // barge boards along the front gable edge + ridge
  const bargeM = lam("barge" + st.timber, () => ({ color: st.timber }));
  for (const s of [-1, 1]) {
    const a = V(s * (hw + ov), y0, zt), c = V(0, top + rh, zt), len = a.distanceTo(c), ang = Math.atan2(c.y - a.y, -s * (c.x - a.x) || 1e-6);
    const bm = m.clone().multiply(new THREE.Matrix4().compose(V((a.x + c.x) / 2, (a.y + c.y) / 2 + 0.02, zt + 0.04), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), s * -ang), V(len, 0.24, 0.1)));
    b.add(UB, bargeM, bm);
  }
  ub(b, lam("ridge" + st.roof, () => ({ color: new THREE.Color(st.roof).offsetHSL(0, 0, -0.12).getStyle() })), m, -0.16, 0.16, top + rh - 0.12, top + rh + 0.14, zb, zt);
  // a dormer on one slope (little gabled box)
  const dz = -hd * 0.2, dxr = hw * 0.45, dy = top + rh * (1 - 0.45) - 0.4;
  const side = si % 2 ? 1 : -1, dm = m.clone().multiply(new THREE.Matrix4().makeTranslation(side * dxr, dy, dz)).multiply(new THREE.Matrix4().makeRotationY(side * Math.PI / 2));
  ub(b, lam("plasterM" + si, () => ({ map: plasterTex(si) })), dm, -0.55, 0.55, 0, 1.0, -0.6, 0.9);
  ub(b, lam("dwin", () => ({ color: "#2c3448" })), dm, -0.3, 0.3, 0.2, 0.8, 0.9, 0.92);
  b.add(quad(V(-0.75, 1.0, 1.0), V(-0.75, 1.0, -0.6), V(0, 1.55, -0.6), V(0, 1.55, 1.0), 0.8, 0.4), roofM, dm);
  b.add(quad(V(0.75, 1.0, -0.6), V(0.75, 1.0, 1.0), V(0, 1.55, 1.0), V(0, 1.55, -0.6), 0.8, 0.4), roofM, dm);
  b.add(tri(V(-0.55, 1.0, 0.9), V(0.55, 1.0, 0.9), V(0, 1.5, 0.9)), lam("plasterM" + si, () => ({ map: plasterTex(si) })), dm);
  // chimney
  const cxh = -side * hw * 0.35;
  ub(b, sideStone, m, cxh - 0.35, cxh + 0.35, top + rh * 0.4, top + rh * 0.62 + 1.2, -hd * 0.3 - 0.35, -hd * 0.3 + 0.35);
  ub(b, lam("chimCap", () => ({ color: "#7a6a62" })), m, cxh - 0.45, cxh + 0.45, top + rh * 0.62 + 1.2, top + rh * 0.62 + 1.34, -hd * 0.3 - 0.45, -hd * 0.3 + 0.45);
  return { top: top + rh, door: m.clone().multiply(new THREE.Matrix4().makeTranslation(-hw + door, 0, hd)) };
};

// ---------------- cobbles ----------------
export const cobbleTex = () => ctex("cobbleMed", 1024, 1024, (g) => {
  const r = rng(77);
  g.fillStyle = "#7a6248"; g.fillRect(0, 0, 1024, 1024);
  const n = 26, cs = 1024 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n + 1; x++) {
    const cx = x * cs + (y % 2) * cs / 2 + U(r, -3, 3), cy = y * cs + cs / 2 + U(r, -3, 3);
    const c = new THREE.Color(pick(r, ["#d2b48a", "#c4a47a", "#dcc096", "#b8966c", "#cfa88a", "#c9b08a"])).offsetHSL(0, 0, U(r, -0.05, 0.05));
    for (const ox of [0, -1024]) {
      g.fillStyle = "#" + c.getHexString(); g.strokeStyle = "rgba(50,38,32,0.85)"; g.lineWidth = 3;
      g.beginPath(); g.ellipse(cx + ox, cy, cs * 0.44 + U(r, -2, 2), cs * 0.42 + U(r, -2, 2), U(r, 0, 3), 0, TAU); g.fill(); g.stroke();
      g.fillStyle = "rgba(255,245,230,0.2)"; g.beginPath(); g.ellipse(cx + ox - 4, cy - 5, cs * 0.18, cs * 0.1, -0.3, 0, TAU); g.fill();
    }
  }
  for (let i = 0; i < 30; i++) blot(g, U(r, 0, 1024), U(r, 0, 1024), U(r, 40, 140), r() > 0.5 ? "60,50,40" : "220,200,170", 0.12);
});
export const dirtTex = () => ctex("dirtMed", 1024, 1024, (g) => {
  const r = rng(12);
  g.fillStyle = "#a88a62"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) blot(g, U(r, 0, 1024), U(r, 0, 1024), U(r, 40, 160), r() > 0.5 ? "190,160,110" : "120,95,65", 0.3);
  for (let i = 0; i < 1500; i++) { g.fillStyle = pick(r, ["rgba(90,70,50,0.4)", "rgba(230,210,170,0.4)"]); g.beginPath(); g.arc(U(r, 0, 1024), U(r, 0, 1024), U(r, 1, 3), 0, TAU); g.fill(); }
});
export const meadowTex = () => ctex("meadowMed", 1024, 1024, (g) => {
  const r = rng(31);
  g.fillStyle = "#7aa64a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 50; i++) blot(g, U(r, 0, 1024), U(r, 0, 1024), U(r, 60, 200), r() > 0.5 ? "150,190,90" : "80,120,50", 0.3);
  g.lineCap = "round";
  for (let i = 0; i < 4000; i++) { const x = U(r, 0, 1024), y = U(r, 0, 1024); g.strokeStyle = pick(r, ["rgba(70,120,40,0.5)", "rgba(160,200,100,0.5)", "rgba(200,190,110,0.4)"]); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(r, -2, 2), y - U(r, 4, 10)); g.stroke(); }
});

// ---------------- the cathedral (west front, single north spire) ----------------
const ROSE = "#c98a7a"; // Vosges sandstone, pink
/** west front facade texture: three gabled portals, the rose window, "harp-string" tracery, statues in niches */
const westTex = () => ctex("westFront", 2048, 4096, (g) => {
  const r = rng(5); g.scale(2, 2);
  const W = 1024, H = 2048; // 48 m x 66 m-ish
  g.fillStyle = ROSE; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) blot(g, U(r, 0, W), U(r, 0, H), U(r, 30, 140), r() > 0.5 ? "240,190,170" : "120,70,70", 0.15);
  // courses
  g.strokeStyle = "rgba(90,40,40,0.22)"; g.lineWidth = 2;
  for (let y = 0; y < H; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // buttress columns (vertical piers)
  const piers = [0, 300, 724, 1024];
  for (const x of piers) { g.fillStyle = "rgba(255,220,200,0.18)"; g.fillRect(x - 34, 0, 68, H); g.fillStyle = "rgba(90,40,40,0.25)"; g.fillRect(x + 18, 0, 16, H); }
  // harp-string tracery: thin free-standing rods over the whole facade
  g.strokeStyle = "rgba(255,230,215,0.55)"; g.lineWidth = 3;
  for (let x = 12; x < W; x += 18) { g.beginPath(); g.moveTo(x, 120); g.lineTo(x, H - 560); g.stroke(); }
  g.strokeStyle = "rgba(90,40,45,0.5)"; g.lineWidth = 2;
  for (let x = 20; x < W; x += 18) { g.beginPath(); g.moveTo(x, 120); g.lineTo(x, H - 560); g.stroke(); }
  // lancet heads row + gallery of apostles
  for (const yy of [140, 820, 1300]) for (let x = 0; x < W; x += 36) { g.strokeStyle = "rgba(255,230,215,0.6)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, yy + 40); g.quadraticCurveTo(x + 18, yy - 10, x + 36, yy + 40); g.stroke(); }
  for (let x = 40; x < W - 20; x += 64) { g.fillStyle = "#7a4848"; g.fillRect(x, 1340, 30, 70); g.fillStyle = "#e8c0b0"; g.beginPath(); g.arc(x + 15, 1350, 9, 0, TAU); g.fill(); g.fillRect(x + 8, 1360, 14, 45); }
  // rose window
  const rx = W / 2, ry = 980, R = 250;
  g.fillStyle = "#3a2a4a"; g.beginPath(); g.arc(rx, ry, R + 30, 0, TAU); g.fill();
  const rg = g.createRadialGradient(rx, ry, 20, rx, ry, R); rg.addColorStop(0, "#d9a83a"); rg.addColorStop(0.35, "#2a5aa8"); rg.addColorStop(0.7, "#8a2a4a"); rg.addColorStop(1, "#2a3a7a");
  g.fillStyle = rg; g.beginPath(); g.arc(rx, ry, R, 0, TAU); g.fill();
  g.strokeStyle = "#e8bfb0"; g.lineWidth = 7;
  for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; g.beginPath(); g.moveTo(rx + 40 * Math.cos(a), ry + 40 * Math.sin(a)); g.lineTo(rx + R * Math.cos(a), ry + R * Math.sin(a)); g.stroke(); }
  for (const rr of [40, 140, R]) { g.beginPath(); g.arc(rx, ry, rr, 0, TAU); g.stroke(); }
  for (let k = 0; k < 16; k++) { const a = ((k + 0.5) / 16) * TAU; g.beginPath(); g.arc(rx + 195 * Math.cos(a), ry + 195 * Math.sin(a), 34, 0, TAU); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(rx, ry, R + 30, 0, TAU); g.stroke();
  // pointed gable over the rose
  g.strokeStyle = "rgba(255,230,215,0.7)"; g.lineWidth = 8; g.beginPath(); g.moveTo(rx - 330, ry + 300); g.lineTo(rx, ry - 420); g.lineTo(rx + 330, ry + 300); g.stroke();
  // three portals with tympana and gables
  const portal = (cx: number, pw: number, ph: number) => {
    const base = H, top = base - ph;
    g.fillStyle = "#6a3a3e"; g.beginPath(); g.moveTo(cx - pw / 2 - 40, base); g.lineTo(cx - pw / 2 - 40, top + pw / 2); g.quadraticCurveTo(cx - pw / 2 - 40, top - 40, cx, top - 90); g.quadraticCurveTo(cx + pw / 2 + 40, top - 40, cx + pw / 2 + 40, top + pw / 2); g.lineTo(cx + pw / 2 + 40, base); g.fill();
    for (let k = 0; k < 4; k++) { g.strokeStyle = k % 2 ? "#b87a70" : "#e0a898"; g.lineWidth = 8; const s = 40 - k * 10; g.beginPath(); g.moveTo(cx - pw / 2 - s, base); g.lineTo(cx - pw / 2 - s, top + pw / 2); g.quadraticCurveTo(cx - pw / 2 - s, top - s, cx, top - 50 - s); g.quadraticCurveTo(cx + pw / 2 + s, top - s, cx + pw / 2 + s, top + pw / 2); g.lineTo(cx + pw / 2 + s, base); g.stroke(); }
    g.fillStyle = "#c88a7c"; g.beginPath(); g.moveTo(cx - pw / 2, top + pw / 2); g.quadraticCurveTo(cx - pw / 2, top, cx, top - 40); g.quadraticCurveTo(cx + pw / 2, top, cx + pw / 2, top + pw / 2); g.fill();
    for (let k = 0; k < 3; k++) { g.fillStyle = "#8a5050"; g.fillRect(cx - pw / 2 + 10, top + pw / 2 + k * 40 - 60, pw - 20, 6); }
    g.fillStyle = "#3a2420"; g.fillRect(cx - pw / 2, top + pw / 2, pw, ph - pw / 2);
    g.fillStyle = "#5a3424"; g.fillRect(cx - pw / 2 + 8, top + pw / 2 + 40, pw / 2 - 12, ph - pw / 2 - 40); g.fillRect(cx + 4, top + pw / 2 + 40, pw / 2 - 12, ph - pw / 2 - 40);
    g.fillStyle = "#c9a04a"; for (const yy of [0.5, 0.75]) { g.fillRect(cx - pw / 2 + 8, top + pw / 2 + 40 + (ph - pw / 2 - 40) * yy, pw - 16, 5); }
    g.fillStyle = "#e0b0a0"; g.fillRect(cx - 6, top + pw / 2, 12, ph - pw / 2); // trumeau
    // pointed gable above (wimperg)
    g.strokeStyle = "rgba(255,230,215,0.8)"; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - pw / 2 - 60, top + 40); g.lineTo(cx, top - 300); g.lineTo(cx + pw / 2 + 60, top + 40); g.stroke();
    g.fillStyle = "#f0c8b8"; g.beginPath(); g.arc(cx, top - 320, 14, 0, TAU); g.fill();
    // statues in the jambs
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const x = cx + s * (pw / 2 + 60 + k * 38); g.fillStyle = "#e5b8a8"; g.beginPath(); g.arc(x, base - 300, 11, 0, TAU); g.fill(); g.fillRect(x - 10, base - 290, 20, 110); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x - 10, base - 290, 20, 110); }
  };
  portal(W / 2, 200, 420); portal(150, 130, 320); portal(W - 150, 130, 320);
  // platform balustrade at the top
  g.fillStyle = "rgba(255,225,210,0.5)"; g.fillRect(0, 70, W, 14);
  for (let x = 0; x < W; x += 20) { g.fillStyle = "rgba(90,40,40,0.4)"; g.fillRect(x, 84, 6, 40); }
  // soot at the base
  const gr = g.createLinearGradient(0, H, 0, H - 300); gr.addColorStop(0, "rgba(60,30,30,0.3)"); gr.addColorStop(1, "rgba(60,30,30,0)"); g.fillStyle = gr; g.fillRect(0, H - 300, W, 300);
});
const towerTex = () => ctex("towerOct", 512, 1024, (g) => {
  const r = rng(9);
  g.fillStyle = ROSE; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 20; i++) blot(g, U(r, 0, 512), U(r, 0, 1024), U(r, 30, 100), r() > 0.5 ? "240,190,170" : "120,70,70", 0.15);
  // tall lancet openings with tracery (open belfry), dark interior
  for (const cx of [128, 384]) {
    g.fillStyle = "#2c1e2a"; g.beginPath(); g.moveTo(cx - 70, 940); g.lineTo(cx - 70, 200); g.quadraticCurveTo(cx - 70, 80, cx, 40); g.quadraticCurveTo(cx + 70, 80, cx + 70, 200); g.lineTo(cx + 70, 940); g.fill();
    g.strokeStyle = "#e8bfb0"; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, 60); g.lineTo(cx, 940); g.stroke();
    for (let y = 260; y < 940; y += 120) { g.beginPath(); g.moveTo(cx - 70, y); g.lineTo(cx + 70, y); g.stroke(); }
    g.beginPath(); g.arc(cx, 170, 40, 0, TAU); g.stroke();
  }
  g.strokeStyle = "rgba(255,230,215,0.6)"; g.lineWidth = 3;
  for (let x = 6; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); }
});
const spireTex = () => ctex("spireOpen", 512, 1024, (g) => {
  // the openwork spire: stacked stair turrets ("Treppentürmchen") and lattice, light shows through
  g.clearRect(0, 0, 512, 1024);
  g.fillStyle = ROSE;
  for (let row = 0; row < 16; row++) {
    const y = 1024 - row * 64, half = 256 * (1 - row / 17);
    g.fillRect(256 - half, y - 14, half * 2, 14);
    for (let k = -3; k <= 3; k++) { const x = 256 + (k / 3.5) * half; g.fillRect(x - 6, y - 64, 12, 64); }
    // small hexagonal turret profiles at the corners
    for (const s of [-1, 1]) { g.fillRect(256 + s * half - 18 - (s > 0 ? 18 : 0) + 18, y - 64, 18, 64); g.beginPath(); g.moveTo(256 + s * (half - 9) - 12, y - 64); g.lineTo(256 + s * (half - 9), y - 92); g.lineTo(256 + s * (half - 9) + 12, y - 64); g.fill(); }
  }
  g.fillRect(250, 0, 12, 60); g.fillRect(232, 26, 48, 10); // cross / finial
  g.strokeStyle = "rgba(60,30,35,0.8)"; g.lineWidth = 2;
  for (let row = 0; row < 16; row++) { const y = 1024 - row * 64, half = 256 * (1 - row / 17); g.strokeRect(256 - half, y - 14, half * 2, 14); }
});
export const cathedral = (root: THREE.Object3D, b: Batch, x: number, z: number) => {
  // west front faces +z; footprint: front 48 m wide, 66 m to the platform; nave behind
  const W = 48, H = 66, fz = z, m = new THREE.Matrix4().makeTranslation(x, 0, fz);
  const wf = lam("westFront", () => ({ map: westTex() }));
  const sand = lam("sandRose", () => ({ color: ROSE }));
  b.add(quad(V(-W / 2, 0, 0), V(W / 2, 0, 0), V(W / 2, H, 0), V(-W / 2, H, 0)), wf, m);
  ub(b, sand, m, -W / 2, W / 2, 0, H, -14, -0.05);                         // facade block (depth 14)
  // buttresses standing proud of the front
  for (const bx of [-W / 2, -W / 2 + 14.1, W / 2 - 14.1, W / 2]) ub(b, sand, m, bx - 1.2, bx + 1.2, 0, H - 4, -1, 1.6);
  // nave + choir behind (steep copper-green? no: in 1518 the nave roof was tiled) – long block with a roof
  const navM = lam("navWall", () => ({ color: "#c18476" }));
  ub(b, navM, m, -16, 16, 0, 32, -120, -14);
  const roofM = lam("cathRoof", () => ({ map: beaverTex("#8a5a4a"), side: THREE.DoubleSide }));
  b.add(quad(V(-17, 32, -14), V(-17, 32, -120), V(0, 48, -120), V(0, 48, -14), 40, 8), roofM, m);
  b.add(quad(V(17, 32, -120), V(17, 32, -14), V(0, 48, -14), V(0, 48, -120), 40, 8), roofM, m);
  ub(b, navM, m, -24, -16, 0, 18, -120, -14); ub(b, navM, m, 16, 24, 0, 18, -120, -14); // aisles
  // north tower octagon (left, x < 0) above the platform, then the openwork spire; the south side stops at the platform
  const tx = -W / 2 + 7.5, tz = -7;
  const oct = new THREE.CylinderGeometry(6.2, 6.6, 24, 8, 1, true).translate(0, H + 12, 0);
  b.add(oct, lam("towerOct", () => ({ map: towerTex() })), new THREE.Matrix4().makeTranslation(x + tx, 0, fz + tz).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)));
  // four stair turrets around the octagon
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + Math.PI / 4; ub(b, sand, new THREE.Matrix4().makeTranslation(x + tx + 7.2 * Math.cos(a), 0, fz + tz + 7.2 * Math.sin(a)), -1.1, 1.1, H, H + 24, -1.1, 1.1); }
  ub(b, sand, new THREE.Matrix4().makeTranslation(x + tx, 0, fz + tz), -7.5, 7.5, H + 23.5, H + 25, -7.5, 7.5);
  // spire: crossed alpha cards (openwork) + a slim solid core
  const sp = spireTex(), spM = new THREE.MeshLambertMaterial({ map: sp, alphaTest: 0.5, side: THREE.DoubleSide, color: "#ffffff" });
  const spH = 46;
  for (let k = 0; k < 4; k++) {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(13, spH), spM);
    pl.position.set(x + tx, H + 25 + spH / 2, fz + tz); pl.rotation.y = (k / 4) * Math.PI;
    pl.castShadow = true; root.add(pl);
  }
  b.add(new THREE.ConeGeometry(1.4, spH, 8).translate(0, H + 25 + spH / 2, 0), sand, new THREE.Matrix4().makeTranslation(x + tx, 0, fz + tz));
  // south platform: a low pitched cap (the unbuilt tower) + balustrade
  ub(b, sand, m, W / 2 - 15, W / 2, H, H + 3.5, -13, -1);
  return { spireTop: V(x + tx, H + 25 + spH, fz + tz) };
};

// ---------------- guild hall, stage, stall, well, cart ----------------
const hallTex = () => ctex("guildHall", 1024, 768, (g) => {
  const r = rng(41), W = 1024, H = 768; // 20 m x 15 m
  g.fillStyle = "#c97f6c"; g.fillRect(0, 0, W, H);
  for (let y = H; y > 0; y -= 22) for (let x = -(y / 22 % 2) * 30; x < W; x += 60) { g.fillStyle = "#" + new THREE.Color("#c97f6c").offsetHSL(0, U(r, -0.05, 0.05), U(r, -0.05, 0.05)).getHexString(); g.fillRect(x + 2, y - 20, 56, 18); }
  // two big arched doors at ground level (the doors themselves are 3D)
  for (const cx of [W * 0.3, W * 0.7]) { g.fillStyle = "#1c1418"; g.beginPath(); g.moveTo(cx - 80, H); g.lineTo(cx - 80, H - 160); g.arc(cx, H - 160, 80, Math.PI, 0); g.lineTo(cx + 80, H); g.fill(); g.strokeStyle = "#e9b8a4"; g.lineWidth = 10; g.stroke(); }
  // upper floor: tall mullioned windows
  for (let k = 0; k < 6; k++) { const cx = 90 + k * 168; g.fillStyle = "#2a3348"; g.fillRect(cx - 40, 200, 80, 170); g.strokeStyle = "#ecc4b2"; g.lineWidth = 8; g.strokeRect(cx - 40, 200, 80, 170); g.beginPath(); g.moveTo(cx, 200); g.lineTo(cx, 370); g.moveTo(cx - 40, 270); g.lineTo(cx + 40, 270); g.stroke(); g.fillStyle = "rgba(220,235,255,0.15)"; g.fillRect(cx - 36, 204, 30, 60); }
  // painted guild sign: a golden ring between them
  g.fillStyle = "#2f5f8a"; g.fillRect(W / 2 - 70, 420, 140, 110); g.strokeStyle = "#e0b84c"; g.lineWidth = 8; g.strokeRect(W / 2 - 70, 420, 140, 110);
  g.fillStyle = "#e0b84c"; g.beginPath(); g.arc(W / 2, 475, 32, 0, TAU); g.fill(); g.fillStyle = "#2f5f8a"; g.beginPath(); g.arc(W / 2, 475, 18, 0, TAU); g.fill();
  g.fillStyle = "rgba(255,230,210,0.35)"; g.fillRect(0, 395, W, 12); g.fillRect(0, 160, W, 10);
});
export const guildHall = (root: THREE.Object3D, b: Batch, x: number, z: number, yaw: number) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z), W = 20, H = 15, D = 14;
  b.add(quad(V(-W / 2, 0, D / 2), V(W / 2, 0, D / 2), V(W / 2, H, D / 2), V(-W / 2, H, D / 2)), lam("guildHall", () => ({ map: hallTex() })), m);
  const wall = lam("hallWall", () => ({ color: "#c47a68" }));
  ub(b, wall, m, -W / 2, W / 2, 0, H, -D / 2, D / 2 - 0.02);
  // stepped gable (Treppengiebel) on the front
  for (let k = 0; k < 6; k++) { const hw = W / 2 - k * 1.7; ub(b, wall, m, -hw, hw, H + k * 1.4, H + (k + 1) * 1.4, D / 2 - 0.6, D / 2); ub(b, lam("hallCope", () => ({ color: "#e5b2a0" })), m, -hw - 0.1, -hw + 0.5, H + (k + 1) * 1.4 - 0.05, H + (k + 1) * 1.4 + 0.15, D / 2 - 0.7, D / 2 + 0.1); ub(b, lam("hallCope", () => ({ color: "#e5b2a0" })), m, hw - 0.5, hw + 0.1, H + (k + 1) * 1.4 - 0.05, H + (k + 1) * 1.4 + 0.15, D / 2 - 0.7, D / 2 + 0.1); }
  const rM = lam("roof#a9503c", () => ({ map: beaverTex("#a9503c"), side: THREE.DoubleSide }));
  b.add(quad(V(-W / 2, H, -D / 2), V(-W / 2, H, D / 2 - 0.6), V(0, H + 8.4, D / 2 - 0.6), V(0, H + 8.4, -D / 2), 6, 6), rM, m);
  b.add(quad(V(W / 2, H, D / 2 - 0.6), V(W / 2, H, -D / 2), V(0, H + 8.4, -D / 2), V(0, H + 8.4, D / 2 - 0.6), 6, 6), rM, m);
  // steps in front
  for (let k = 0; k < 3; k++) ub(b, lam("stepStone", () => ({ color: "#b8786a" })), m, -W / 2 + 1, W / 2 - 1, 0, 0.6 - k * 0.2, D / 2, D / 2 + 0.5 + k * 0.5);
  // 3D door leaves (pivot at the hinge, opened per shot)
  const doors: THREE.Object3D[] = [];
  const dM = lam("hallDoor", () => ({ map: plankDoorTex() }));
  for (const cx of [-W * 0.2, W * 0.2]) for (const s of [-1, 1]) {
    const piv = new THREE.Group(), mesh = new THREE.Mesh(new THREE.BoxGeometry(1.55, 3.4, 0.12).translate(-s * 0.775, 1.7 + 0.6, 0), dM);
    mesh.castShadow = true; mesh.receiveShadow = true;
    piv.add(mesh); piv.position.set(cx + s * 1.55, 0, D / 2 + 0.05); piv.userData.s = s;
    const wrap = new THREE.Group(); wrap.applyMatrix4(m); wrap.add(piv); root.add(wrap); doors.push(piv);
  }
  return doors;
};
const plankDoorTex = () => ctex("plankDoor", 256, 512, (g) => {
  const r = rng(3);
  for (let k = 0; k < 5; k++) { g.fillStyle = "#" + new THREE.Color("#6a4028").offsetHSL(0, 0, U(r, -0.05, 0.05)).getHexString(); g.fillRect(k * 52, 0, 52, 512); g.fillStyle = "rgba(20,10,5,0.5)"; g.fillRect(k * 52, 0, 3, 512); }
  g.fillStyle = "#2a2226"; for (const y of [80, 400]) { g.fillRect(0, y, 256, 18); for (let x = 20; x < 256; x += 40) { g.fillStyle = "#8a8a90"; g.beginPath(); g.arc(x, y + 9, 5, 0, TAU); g.fill(); g.fillStyle = "#2a2226"; } }
});
/** the wooden dance stage built by the council: deck on posts, plank texture, steps, a bunting rope; planks appear with `build` 0..1 */
export const stage3D = (root: THREE.Object3D, x: number, z: number) => {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); root.add(grp);
  const pl = lam("stagePlank", () => ({ map: stagePlankTex() })), post = lam("stagePost", () => ({ color: "#8a5a36" }));
  const W = 9, D = 6, H = 1.3;
  const posts: THREE.Mesh[] = [], planks: THREE.Mesh[] = [];
  for (let i = 0; i <= 3; i++) for (let j = 0; j <= 2; j++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, H, 0.22).translate(0, H / 2, 0), post); p.position.set(-W / 2 + (i / 3) * W, 0, -D / 2 + (j / 2) * D); p.castShadow = p.receiveShadow = true; grp.add(p); posts.push(p); }
  const N = 18;
  for (let k = 0; k < N; k++) { const p = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.08, D / N - 0.02).translate(0, H, 0), pl); p.position.z = -D / 2 + (k + 0.5) * (D / N); p.castShadow = p.receiveShadow = true; grp.add(p); planks.push(p); }
  for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.36), pl); s.position.set(W / 2 + 0.2 + k * 0.36, H - 0.4 * (k + 1), 0); s.position.set(-W / 2 + 1.2, H - 0.42 * (k + 1), D / 2 + 0.2 + k * 0.36); s.castShadow = s.receiveShadow = true; grp.add(s); planks.push(s); }
  // a skirt of cloth around the deck front
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.9).translate(0, H - 0.45, D / 2 + 0.01), lam("stageCloth", () => ({ map: bannerStripeTex(), side: THREE.DoubleSide })));
  cloth.receiveShadow = true; grp.add(cloth);
  return { grp, posts, planks, cloth, H };
};
const stagePlankTex = () => ctex("stagePlank", 512, 64, (g) => {
  const r = rng(8); g.fillStyle = "#c49a62"; g.fillRect(0, 0, 512, 64);
  for (let i = 0; i < 60; i++) { g.strokeStyle = "rgba(120,80,40,0.35)"; g.lineWidth = 2; const y = U(r, 0, 64); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + U(r, -6, 6), 340, y + U(r, -6, 6), 512, y); g.stroke(); }
  g.fillStyle = "#5a3a20"; for (const x of [40, 470]) { g.beginPath(); g.arc(x, 32, 4, 0, TAU); g.fill(); }
});
const bannerStripeTex = () => ctex("bannerStripe", 512, 64, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#f2e6c8" : "#b8323a"; g.fillRect(k * 64, 0, 64, 64); } });
/** Strasbourg's flag: white field, red bend */
export const flagTex = () => ctex("flagStras", 256, 160, (g) => { g.fillStyle = "#f4f0e6"; g.fillRect(0, 0, 256, 160); g.fillStyle = "#c8323a"; g.beginPath(); g.moveTo(0, 0); g.lineTo(60, 0); g.lineTo(256, 130); g.lineTo(256, 160); g.lineTo(196, 160); g.lineTo(0, 30); g.fill(); });
export const stall = (b: Batch, x: number, z: number, yaw: number, cloth: string) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z), wood = lam("stallWood", () => ({ color: "#8a5a36" }));
  ub(b, wood, m, -1.5, 1.5, 0.85, 1.0, -0.6, 0.6);                                   // counter
  ub(b, lam("stallFront", () => ({ color: "#a06a40" })), m, -1.5, 1.5, 0, 0.85, 0.5, 0.6);
  for (const sx of [-1.45, 1.45]) for (const sz of [-0.55, 0.55]) ub(b, wood, m, sx - 0.05, sx + 0.05, 0, sz > 0 ? 2.3 : 2.6, sz - 0.05, sz + 0.05);
  const cl = lam("stallCloth" + cloth, () => ({ map: ctex("stripe" + cloth, 256, 256, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#f2e6c8" : cloth; g.fillRect(k * 32, 0, 32, 256); } }), side: THREE.DoubleSide }));
  b.add(quad(V(-1.6, 2.25, 0.8), V(1.6, 2.25, 0.8), V(1.6, 2.65, -0.65), V(-1.6, 2.65, -0.65)), cl, m);
  // loaves on the counter
  const loaf = lam("loaf", () => ({ color: "#b9773e" }));
  for (let k = 0; k < 7; k++) b.add(new THREE.SphereGeometry(1, 10, 8), loaf, m.clone().multiply(new THREE.Matrix4().compose(V(-1.2 + k * 0.4, 1.08, -0.1 + (k % 2) * 0.25), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), k), V(0.17, 0.1, 0.11))));
};
export const well = (b: Batch, x: number, z: number) => {
  const st = lam("wellStone", () => ({ color: "#b98272" }));
  b.add(new THREE.CylinderGeometry(1.2, 1.3, 0.9, 16, 1, true).translate(0, 0.45, 0), st, new THREE.Matrix4().makeTranslation(x, 0, z));
  b.add(new THREE.TorusGeometry(1.2, 0.12, 6, 20).rotateX(Math.PI / 2).translate(0, 0.9, 0), st, new THREE.Matrix4().makeTranslation(x, 0, z));
  b.add(new THREE.CircleGeometry(1.15, 16).rotateX(-Math.PI / 2).translate(0, 0.6, 0), lam("wellWater", () => ({ color: "#2a4a6a" })), new THREE.Matrix4().makeTranslation(x, 0, z));
  const wood = lam("stallWood", () => ({ color: "#8a5a36" }));
  for (const s of [-1, 1]) b.add(boxGeo(V(s * 1.15 - 0.08, 0.8, -0.08), V(s * 1.15 + 0.08, 2.9, 0.08)), wood, new THREE.Matrix4().makeTranslation(x, 0, z));
  b.add(boxGeo(V(-1.3, 2.75, -0.07), V(1.3, 2.9, 0.07)), wood, new THREE.Matrix4().makeTranslation(x, 0, z));
  b.add(quad(V(-1.5, 2.8, 0.9), V(1.5, 2.8, 0.9), V(1.5, 3.6, 0), V(-1.5, 3.6, 0), 2, 1), lam("roof#b9583f", () => ({ map: beaverTex("#b9583f"), side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(x, 0, z));
  b.add(quad(V(1.5, 2.8, -0.9), V(-1.5, 2.8, -0.9), V(-1.5, 3.6, 0), V(1.5, 3.6, 0), 2, 1), lam("roof#b9583f", () => ({ map: beaverTex("#b9583f"), side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(x, 0, z));
};
/** two-wheeled hay wagon (dancers ride in it in the mountains); returns the group + wheels */
export const cart = (root: THREE.Object3D) => {
  const grp = new THREE.Group(), body = new THREE.Group(); grp.add(body); root.add(grp);
  const wood = lam("cartWood", () => ({ color: "#9a6a40" })), dark = lam("cartDark", () => ({ color: "#5a3a24" }));
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number], par: THREE.Object3D = body) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  add(new THREE.BoxGeometry(3.4, 0.12, 1.7), wood, [0, 1.0, 0]);
  for (const s of [-1, 1]) { add(new THREE.BoxGeometry(3.4, 0.5, 0.08), wood, [0, 1.3, s * 0.85]); for (let k = 0; k < 6; k++) add(new THREE.BoxGeometry(0.07, 0.62, 0.1), dark, [-1.6 + k * 0.64, 1.3, s * 0.86]); }
  add(new THREE.BoxGeometry(0.08, 0.5, 1.7), wood, [-1.7, 1.3, 0]);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(2.6, 0.08, 0.08), dark, [2.9, 0.9, s * 0.45]); // shafts
  const wheels: THREE.Object3D[] = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(0.2, 0.62, s * 0.98); body.add(w); wheels.push(w);
    add(new THREE.TorusGeometry(0.6, 0.06, 6, 20), dark, [0, 0, 0], w);
    for (let k = 0; k < 6; k++) { const sp = add(new THREE.BoxGeometry(1.15, 0.05, 0.05), dark, [0, 0, 0], w); sp.rotation.z = (k / 6) * Math.PI; }
    add(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 8).rotateX(Math.PI / 2), dark, [0, 0, 0], w);
  }
  return { grp, body, wheels };
};

// ---------------- trees ----------------
const LEAVES = ["#5e9a42", "#4f8c3c", "#6aa84a", "#7ab052"];
export const linden = (b: Batch, x: number, z: number, h: number, seed: number, autumn = 0) => {
  const r = rng(seed), bark = lam("linBark", () => ({ color: "#6a5040" })), lobe = new THREE.SphereGeometry(1, 14, 10);
  b.add(new THREE.CylinderGeometry(0.03 * h, 0.05 * h, h * 0.5, 8).translate(0, h * 0.25, 0), bark, new THREE.Matrix4().makeTranslation(x, 0, z));
  for (let k = 0; k < 7; k++) {
    const a = r() * TAU, rr = U(r, 0, 0.22) * h, rad = h * U(r, 0.18, 0.26);
    const col = autumn ? pick(r, ["#c98a3a", "#d9a441", "#a8742a", "#7a9a3a"]) : pick(r, LEAVES);
    b.add(lobe, lam("leaf" + col, () => ({ color: col })), new THREE.Matrix4().compose(V(x + Math.cos(a) * rr, h * U(r, 0.55, 0.8), z + Math.sin(a) * rr), new THREE.Quaternion(), V(rad, rad * 0.85, rad)));
  }
};
export const fir = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  const r = rng(seed), col = pick(r, ["#2f6a48", "#2a5f44", "#3a7450", "#2c5a40"]), m = lam("fir" + col, () => ({ color: col }));
  b.add(new THREE.CylinderGeometry(0.04 * h, 0.06 * h, h * 0.3, 6).translate(0, h * 0.15, 0), lam("linBark", () => ({ color: "#6a5040" })), new THREE.Matrix4().makeTranslation(x, y, z));
  for (let k = 0; k < 3; k++) b.add(new THREE.ConeGeometry(h * (0.26 - k * 0.06), h * 0.42, 8).translate(0, h * (0.36 + k * 0.2), 0), m, new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(r() * TAU)));
};

// ---------------- Vosges hills + St. Vitus chapel ----------------
/** terrain height around the shrine (local coords relative to SHRINE): a valley rising to wooded ridges */
export const hillY = (x: number, z: number) => {
  const ridge = 0.0009 * (x * x) + 6 * Math.sin(z * 0.02) + 9 * Math.sin(x * 0.013 + 1.3) * Math.cos(z * 0.011);
  const knoll = 7 * Math.exp(-((x * x + z * z) / 900)); // the chapel sits on a knoll
  return Math.max(0, ridge) * 0.85 + knoll + 0.02 * z;
};
export const roadX = (z: number) => 6 * Math.sin(z * 0.03) - 6 + (z > -10 ? 0 : 0);
export const terrain = (root: THREE.Object3D, cx: number, cz: number) => {
  const S = 700, N = 140, g = new THREE.PlaneGeometry(S, S, N, N).rotateX(-Math.PI / 2), p = g.attributes.position;
  const col: number[] = [];
  const grass = new THREE.Color("#6d9e46"), road = new THREE.Color("#b49470"), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = hillY(x, z);
    p.setY(i, y);
    const onRoad = Math.abs(x - roadX(z)) < 2.4 && z > -240 && z < 0;
    c.copy(grass).offsetHSL(0.01 * Math.sin(x * 0.05), 0, 0.04 * Math.sin(z * 0.07 + x * 0.03));
    if (onRoad) c.copy(road);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, lam("terrain", () => ({ vertexColors: true, map: meadowTex() })));
  (g.attributes.uv as THREE.BufferAttribute).array.forEach((_v, i, a) => { (a as Float32Array)[i] = (a as Float32Array)[i] * 70; });
  m.position.set(cx, 0, cz); m.receiveShadow = true; root.add(m);
  // the road as its own strip slightly above the terrain (clean edges)
  const rg: number[] = [], ru: number[] = [];
  for (let z = -240; z < 2; z += 2) for (const [za, zb] of [[z, z + 2]]) {
    const xa = roadX(za), xb = roadX(zb);
    const pts = [[xa - 2.2, za], [xa + 2.2, za], [xb + 2.2, zb], [xa - 2.2, za], [xb + 2.2, zb], [xb - 2.2, zb]];
    for (const [px, pz] of pts) { rg.push(px, hillY(px, pz) + 0.06, pz); ru.push(px / 4.4, pz / 8); }
  }
  const rgeo = new THREE.BufferGeometry(); rgeo.setAttribute("position", new THREE.Float32BufferAttribute(rg, 3)); rgeo.setAttribute("uv", new THREE.Float32BufferAttribute(ru, 2)); rgeo.computeVertexNormals();
  const rm = new THREE.Mesh(rgeo, lam("dirtMed", () => ({ map: dirtTex() }))); rm.position.set(cx, 0, cz); rm.receiveShadow = true; root.add(rm);
  const b = new Batch(), r = rng(404);
  const clear: [number, number, number][] = [[22, -80, 16], [-24, -30, 12], [-6, -110, 8]];
  for (let i = 0; i < 900; i++) {
    const x = U(r, -330, 330), z = U(r, -330, 330);
    if (Math.abs(x - roadX(z)) < 6 || Math.hypot(x, z) < 22 || clear.some(([a, b2, rr]) => Math.hypot(x - a, z - b2) < rr)) continue;
    const y = hillY(x, z), dense = Math.abs(x) > 40 || z < -150 || z > 60;
    if (!dense && r() > 0.25) continue;
    fir(b, cx + x, y - 0.3, cz + z, U(r, 9, 16), i * 7 + 1);
  }
  for (let i = 0; i < 18; i++) { const a = r() * TAU, d = U(r, 24, 40); const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x - roadX(z)) < 5) continue; linden(b, cx + x, cz + z, U(r, 8, 11), 900 + i, 0); }
  b.build(root);
};
const chapelWall = () => ctex("chapelWall", 512, 512, (g) => {
  const r = rng(61); g.fillStyle = "#ecdcc0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 30; i++) blot(g, U(r, 0, 512), U(r, 0, 512), U(r, 20, 80), r() > 0.5 ? "255,250,235" : "150,120,90", 0.15);
  g.fillStyle = "#5a3424"; g.beginPath(); g.moveTo(206, 512); g.lineTo(206, 330); g.arc(256, 330, 50, Math.PI, 0); g.lineTo(306, 512); g.fill();
  g.strokeStyle = "#c98a7a"; g.lineWidth = 14; g.stroke();
  g.fillStyle = "#2a3a6a"; g.beginPath(); g.arc(256, 190, 46, 0, TAU); g.fill(); g.strokeStyle = "#c98a7a"; g.lineWidth = 10; g.stroke();
  g.strokeStyle = "#e8d0a0"; g.lineWidth = 4; for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI; g.beginPath(); g.moveTo(256 + 46 * Math.cos(a), 190 + 46 * Math.sin(a)); g.lineTo(256 - 46 * Math.cos(a), 190 - 46 * Math.sin(a)); g.stroke(); }
  // a painted saint over the door: St. Vitus with a palm
  g.fillStyle = "#c8a04a"; g.fillRect(226, 262, 60, 8);
});
export const chapel = (b: Batch, x: number, y: number, z: number, yaw: number) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const wM = lam("chapelWall", () => ({ map: chapelWall() })), plain = lam("chapelPlain", () => ({ color: "#ecdcc0" }));
  const W = 6, D = 9, H = 5.5, rh = 3.6;
  b.add(quad(V(-W / 2, 0, D / 2), V(W / 2, 0, D / 2), V(W / 2, H, D / 2), V(-W / 2, H, D / 2)), wM, m);
  ub(b, plain, m, -W / 2, W / 2, -1.5, H, -D / 2, D / 2 - 0.02);
  b.add(tri(V(-W / 2, H, D / 2), V(W / 2, H, D / 2), V(0, H + rh, D / 2)), plain, m);
  b.add(tri(V(W / 2, H, -D / 2), V(-W / 2, H, -D / 2), V(0, H + rh, -D / 2)), plain, m);
  const rM = lam("roof#8a4a3a", () => ({ map: beaverTex("#8a4a3a"), side: THREE.DoubleSide }));
  b.add(quad(V(-W / 2 - 0.4, H - 0.3, D / 2 + 0.4), V(-W / 2 - 0.4, H - 0.3, -D / 2 - 0.4), V(0, H + rh, -D / 2 - 0.4), V(0, H + rh, D / 2 + 0.4), 4, 2), rM, m);
  b.add(quad(V(W / 2 + 0.4, H - 0.3, -D / 2 - 0.4), V(W / 2 + 0.4, H - 0.3, D / 2 + 0.4), V(0, H + rh, D / 2 + 0.4), V(0, H + rh, -D / 2 - 0.4), 4, 2), rM, m);
  // little ridge turret with a bell
  ub(b, plain, m, -0.6, 0.6, H + rh - 0.5, H + rh + 1.4, D / 2 - 2.2, D / 2 - 1.0);
  b.add(new THREE.ConeGeometry(0.95, 1.8, 4).rotateY(Math.PI / 4).translate(0, H + rh + 2.3, D / 2 - 1.6), rM, m);
  ub(b, lam("cartDark", () => ({ color: "#5a3a24" })), m, -0.05, 0.05, H + rh + 3.2, H + rh + 4.0, D / 2 - 1.65, D / 2 - 1.55);
  ub(b, lam("cartDark", () => ({ color: "#5a3a24" })), m, -0.3, 0.3, H + rh + 3.6, H + rh + 3.7, D / 2 - 1.65, D / 2 - 1.55);
  // stone steps
  for (let k = 0; k < 3; k++) ub(b, lam("stepStone", () => ({ color: "#b8786a" })), m, -1.6, 1.6, -1.2, 0.05 - k * 0.22, D / 2, D / 2 + 0.6 + k * 0.6);
};

// ---------------- far countryside (seen from the aerial): Rhine plain fields, the Vosges on the horizon ----------------
export const farLand = (root: THREE.Object3D) => {
  const g = new THREE.BufferGeometry(), N = 160, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * TAU, west = Math.max(0, Math.cos(a + 0.4));
    const h = 8 + 60 * west ** 1.5 + 10 * Math.sin(a * 7 + 2) * west + 4 * Math.sin(a * 13);
    for (const [rr, y] of [[560, -1], [640, h * 0.6], [820, h]]) pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr);
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k, c = (i + 1) * 3 + k; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, lam("vosges", () => ({ color: "#6f8a6a", side: THREE.DoubleSide })));
  m.receiveShadow = false; root.add(m);
};
export const fieldsTex = () => ctex("fieldsMed", 1024, 1024, (g) => {
  const r = rng(55);
  g.fillStyle = "#86a44e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) { g.fillStyle = pick(r, ["#a8b45a", "#d2b860", "#6f9a44", "#c9a65a", "#8fb058", "#b8a050"]); g.save(); g.translate(U(r, 0, 1024), U(r, 0, 1024)); g.rotate(U(r, -0.3, 0.3)); g.fillRect(-U(r, 40, 120), -U(r, 30, 90), U(r, 80, 240), U(r, 60, 180)); g.restore(); }
  g.strokeStyle = "rgba(70,90,40,0.5)"; g.lineWidth = 3;
  for (let i = 0; i < 30; i++) { g.beginPath(); g.moveTo(U(r, 0, 1024), U(r, 0, 1024)); g.lineTo(U(r, 0, 1024), U(r, 0, 1024)); g.stroke(); }
});
export { blot, U, pick };
