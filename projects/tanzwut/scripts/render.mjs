// usage: node scripts/render.mjs <compId> <out.mp4> [from] [to] [scale] [concurrency]
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [id, out, from = "0", to = "", scale = "1", conc = "3"] = process.argv.slice(2);
const chromiumOptions = { gl: process.env.GL || "swangle" };
const browserExecutable = process.env.BX || undefined;
const serveUrl = process.env.SERVE || await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id, chromiumOptions, browserExecutable });
const last = to === "" ? composition.durationInFrames - 1 : Number(to);
const t0 = Date.now();
let lastLog = 0;
await renderMedia({
  composition, serveUrl, codec: "h264", crf: 15, outputLocation: out, frameRange: [Number(from), last], scale: Number(scale),
  concurrency: Number(conc), chromiumOptions, browserExecutable, timeoutInMilliseconds: 600000, x264Preset: "slow", pixelFormat: "yuv420p",
  onProgress: ({ renderedFrames }) => { const n = Date.now(); if (n - lastLog > 30000) { lastLog = n; console.log(`${renderedFrames}/${last - Number(from) + 1} frames, ${((n - t0) / 1000).toFixed(0)} s`); } },
});
console.log("done", ((Date.now() - t0) / 1000).toFixed(0), "s");
