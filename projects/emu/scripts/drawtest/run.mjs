import { build } from "esbuild"; import { createRequire } from 'node:module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'); import fs from "node:fs";
await build({ entryPoints: ["scripts/drawtest/entry.ts"], bundle: true, outfile: "out/drawtest.js", format: "iife", logLevel: "error" });
fs.writeFileSync("out/drawtest.html", `<html><body><script src="drawtest.js"></script></body></html>`);
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1800, height: 1200 } });
pg.on("pageerror", (e) => console.log("ERR", e.message));
await pg.goto("file://" + process.cwd() + "/out/drawtest.html"); await pg.waitForFunction(() => window.done, null, { timeout: 10000 });
await pg.screenshot({ path: process.argv[2] || "out/drawtest.png", fullPage: true }); await b.close();
