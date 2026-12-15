import { Pen, emuSide, emuFront, kangaroo, bodyFront, bodySide, fxFlash, fxLetter, fxShield, fxDust, Outfit, INK } from "../../src/videos/emu/toon";
const SOLD: Outfit = { jacket: "#9a8458", pants: "#7a6844", boots: "#4a3526", hat: "slouch", belt: "#c9b48a", buttons: "#c9a64a" };
const MAJ: Outfit = { jacket: "#8f7d55", pants: "#6f5f40", boots: "#3a2a1e", hat: "peaked", buttons: "#e0b84c", moustache: "#5a3b26", build: "stout", medal: true };
const FARM: Outfit = { jacket: "#6f8fb3", pants: "#5a4632", boots: "#4a3526", hat: "brim", braces: "#6b4a2a", medal: true, skin: "#f1c9a3" };
const cells: [string, (p: Pen) => void][] = [
  ["emu walk", (p) => emuSide(p, { mode: "walk", phase: 0.2 })],
  ["emu run", (p) => emuSide(p, { mode: "run", phase: 0.3, expr: "smug" })],
  ["emu peck", (p) => emuSide(p, { mode: "peck", peck: 1 })],
  ["emu flap", (p) => emuSide(p, { mode: "flap", flap: 0.1, expr: "neutral" })],
  ["emu front", (p) => emuFront(p, { mode: "stand", expr: "smug" })],
  ["emu hat", (p) => emuFront(p, { mode: "stand", expr: "proud", hat: true, puff: 1 })],
  ["emu shock", (p) => emuSide(p, { mode: "stand", expr: "shock", hat: true })],
  ["kangaroo", (p) => kangaroo(p)],
  ["soldier", (p) => bodyFront(p, SOLD, { mode: "stand", expr: "stern" })],
  ["soldier side", (p) => bodySide(p, SOLD, { mode: "stand", expr: "grin" })],
  ["major", (p) => bodyFront(p, MAJ, { mode: "stand", expr: "stern", facing: 1 })],
  ["farmer", (p) => bodyFront(p, FARM, { mode: "stand", expr: "grin" })],
];
const W = 300, H = 500;
const root = document.body; root.style.cssText = "margin:0;background:#9cc3e6;display:flex;flex-wrap:wrap;width:" + 6 * W + "px";
for (const [name, fn] of cells) {
  const c = document.createElement("canvas"); c.width = W; c.height = H; c.style.outline = "1px solid #fff";
  const g = c.getContext("2d")!; g.fillStyle = "#d6b98a"; g.fillRect(0, H * 0.97, W, H); g.scale(W / 600, H / 1000); fn(new Pen(g));
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#000"; g.font = "14px sans-serif"; g.fillText(name, 6, 16);
  root.appendChild(c);
}
const fx: ((p: Pen) => void)[] = [(p) => fxFlash(p, 0), (p) => fxLetter(p, 1), (p) => fxShield(p), (p) => fxDust(p, 0.3)];
for (const fn of fx) { const c = document.createElement("canvas"); c.width = 300; c.height = 300; const g = c.getContext("2d")!; g.scale(0.5, 0.5); fn(new Pen(g)); root.appendChild(c); }
(window as any).done = true;
