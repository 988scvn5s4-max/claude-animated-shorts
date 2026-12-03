// Render a short to MP4 (1080x1920, 30 fps) with its full sound mix.
//   node shorts-lib/render.mjs <folder>                   -> <folder>/out/<folder>.mp4
//   node shorts-lib/render.mjs <folder> --stills 0,5,10   -> <folder>/out/still_<t>.jpg
// Needs playwright (Chromium) and ffmpeg. Serves the repo root so ../shorts-lib imports work.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NAME = process.argv[2]; if (!NAME) { console.error('usage: node shorts-lib/render.mjs <folder> [--stills t1,t2]'); process.exit(1); }
const OUT = path.join(ROOT, NAME, 'out'); fs.mkdirSync(OUT, { recursive: true });
const FPS = 30;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
}).listen(0);

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error') console.error('page:', m.text()); });
page.on('pageerror', e => console.error('page error:', e.message));
await page.goto(`http://localhost:${server.address().port}/${NAME}/index.html?render=1`);
await page.waitForFunction('window.ready === true', null, { timeout: 60000 });
const DUR = await page.evaluate(() => window.DUR);

const si = process.argv.indexOf('--stills');
if (si > 0) {
  for (const t of process.argv[si + 1].split(',').map(Number)) {
    await page.evaluate(t => window.renderAt(t), t);
    await page.screenshot({ path: path.join(OUT, `still_${t.toFixed(2)}.jpg`), quality: 85, type: 'jpeg' });
  }
} else {
  const wav = path.join(OUT, 'mix.wav');
  fs.writeFileSync(wav, Buffer.from(await page.evaluate(() => window.renderAudio()), 'base64'));
  const part = path.join(OUT, NAME + '.part.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
    '-af', 'loudnorm=I=-15:TP=-3:LRA=11,alimiter=limit=0.63:level=false', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', part],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(DUR * FPS);
  for (let f = 0; f < n; f++) {
    await page.evaluate(t => window.renderAt(t), f / FPS);
    const jpg = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(jpg)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`${NAME}: frame ${f}/${n}`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
  fs.renameSync(part, path.join(OUT, NAME + '.mp4')); fs.unlinkSync(wav);
  console.log(`done: ${NAME}/out/${NAME}.mp4 (${DUR.toFixed(1)} s)`);
}
await browser.close(); server.close();
