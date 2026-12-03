// Render the page to an MP4 (1920x1080, 30 fps) with its full sound mix.
//   node render.mjs                -> out/thin-ice.mp4
//   node render.mjs --stills 0,1.5,3 -> out/still_<t>.jpg (quick look checks)
//   add --vertical for the 9:16 version (1080x1920) -> out/thin-ice-vertical.mp4
// Needs: playwright (Chromium) and ffmpeg.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'out'); fs.mkdirSync(OUT, { recursive: true });
const FPS = 30, DUR = 27.0;
const VERT = process.argv.includes('--vertical');
const NAME = VERT ? 'thin-ice-vertical' : 'thin-ice';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: VERT ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error') console.error('page:', m.text()); });
page.on('pageerror', e => console.error('page error:', e.message));
await page.goto(`http://localhost:${port}/index.html?render=1${VERT ? '&vertical' : ''}`);
await page.waitForFunction('window.ready === true', null, { timeout: 60000 });

const si = process.argv.indexOf('--stills');
if (si > 0) {
  for (const t of process.argv[si + 1].split(',').map(Number)) {
    await page.evaluate(t => window.renderAt(t), t);
    await page.screenshot({ path: path.join(OUT, `${VERT ? 'v' : ''}still_${t.toFixed(2)}.jpg`), quality: 85, type: 'jpeg' });
  }
} else {
  // 1) sound mix, rendered offline in the page
  const b64 = await page.evaluate(() => window.renderAudio());
  const wav = path.join(OUT, NAME + '.mix.wav'); fs.writeFileSync(wav, Buffer.from(b64, 'base64'));
  // 2) frames piped into ffmpeg, then muxed with the mix
  const part = path.join(OUT, NAME + '.part.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-af', 'loudnorm=I=-15:TP=-3:LRA=11,alimiter=limit=0.63:level=false', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', part],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(DUR * FPS);
  for (let f = 0; f < n; f++) {
    await page.evaluate(t => window.renderAt(t), f / FPS);
    const jpg = await page.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(jpg)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 60 === 0) console.log(`frame ${f}/${n}`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
  fs.renameSync(part, path.join(OUT, NAME + '.mp4'));
  console.log(`done: out/${NAME}.mp4`);
}
await browser.close(); server.close();
