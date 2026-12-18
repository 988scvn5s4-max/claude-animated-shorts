// node render.mjs <ep> <outfile|stills> [w h] [from to] [step]
// Serves werkstatt/, opens engine/index.html in headless Chromium, renders frames, pipes JPEGs to ffmpeg.
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [ep, outArg, w = '720', h = '1280', from = '0', to = '-1', step = '1'] = process.argv.slice(2);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.otf': 'font/otf' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
}).listen(0);
const port = server.address().port;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'] });
const page = await browser.newPage({ viewport: { width: 400, height: 400 } });
page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !m.text().includes('GPU stall')) console.log('[page]', m.text().slice(0, 300)); });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${port}/engine/index.html?ep=${ep}&w=${w}&h=${h}`);
await page.waitForFunction(() => window.ready || window.initError, null, { timeout: 120000 });
const err = await page.evaluate(() => window.initError); if (err) { console.log(err); process.exit(1); }
const info = await page.evaluate(() => window.TL);
const f0 = +from, f1 = +to < 0 ? info.frames - 1 : +to, st = +step;
let list = null;
if (from === 'lines') { const tl = JSON.parse(fs.readFileSync(`${ROOT}/build/${ep}/timeline.json`)); list = tl.lines.map(l => Math.round(((l.start + l.end) / 2) * tl.fps)); }
let ff = null;
if (outArg.endsWith('.mp4')) {
  ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', outArg], { stdio: ['pipe', 'inherit', 'inherit'] });
}
const t0 = Date.now(); let n = 0;
for (const f of (list || Array.from({ length: Math.floor((f1 - f0) / st) + 1 }, (_, k) => f0 + k * st))) {
  const url = await page.evaluate(f => window.renderFrame(f, 0.93), f);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  if (ff) { if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  else fs.writeFileSync(`${outArg}${String(f).padStart(5, '0')}.jpg`, buf);
  n++;
  if (n % 50 === 0) console.log(`frame ${f}/${f1}  ${((Date.now() - t0) / n).toFixed(0)} ms/frame`);
}
if (ff) { ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
console.log(`done ${n} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
await browser.close(); server.close();
