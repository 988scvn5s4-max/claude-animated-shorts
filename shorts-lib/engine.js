// Shared engine for the 9:16 Three.js shorts.
// A story module calls boot({ title, endHTML, build, sfx, ... }). Everything is a pure function of
// time t, so a page plays live (click) or renders frame by frame (?render=1, see render.mjs).
// Narration and its timing come from ./audio/voice.mp3 and ./audio/lines.json (one entry per line:
// {text, sub, start, end, voice}); subtitles are shown automatically, *word* = red key word.
// story.speakers = { voiceId: { name, color } } labels dialogue lines spoken by another voice.
import * as THREE from 'three';
import { makeSfx } from './sfx.js';
export { THREE };

// ---------- math helpers ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const sss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/** impact shake: flips sign every frame and decays */
export const kick = (t, t0, amp, len = 0.35) => (t < t0 || t > t0 + len) ? 0 : amp * Math.exp(-(t - t0) * 9) * (Math.floor((t - t0) * 30) % 2 ? -1 : 1);
/** keys [[time, v1, v2, ...], ...] eased (smootherstep) between keys; keys must be sorted by time */
export function track(keys, t) {
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i], k = sss(a[0], b[0], t);
    if (Math.hypot(a[1] - b[1], a[2] - b[2], a[3] - b[3]) > 8) return (k < 0.5 ? a : b).slice(1);   // different set: hard cut, no fly-through
    return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); }
  return keys[keys.length - 1].slice(1);
}
/** camera keys from look-at targets: [[t, camX, camY, camZ, targetX, targetY, targetZ, fov], ...] -> track() keys (yaw unwrapped) */
export function lookKeys(list) {
  const out = list.slice().sort((a, b) => a[0] - b[0]).map(([t, cx, cy, cz, tx, ty, tz, fov]) => { const dx = tx - cx, dy = ty - cy, dz = tz - cz;
    return [t, cx, cy, cz, Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)), fov]; });
  for (let i = 1; i < out.length; i++) { while (out[i][4] - out[i - 1][4] > Math.PI) out[i][4] -= 2 * Math.PI; while (out[i][4] - out[i - 1][4] < -Math.PI) out[i][4] += 2 * Math.PI; }
  return sortKeys(out);
}
/** sort camera keys and drop near-duplicates so track() never sees time going backwards */
export const sortKeys = keys => keys.slice().sort((a, b) => a[0] - b[0]).filter((k, i, arr) => i === 0 || k[0] - arr[i - 1][0] > 0.02);

// ---------- textures / sprites ----------
export function canvasTex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.repeat.set(rep[0], rep[1]); tx.anisotropy = 8; return tx;
}
let _soft;
export function softTex() { return _soft ??= canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }); }
export function glow(color, sx, sy = sx, op = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color, transparent: true, opacity: op,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.set(sx, sy, 1); return s;
}
/** a flat plane with text drawn on it (signs, notes, posters) */
export function textPlane(lines, { w = 1, h = 0.5, px = 512, bg = '#e9e1cc', fg = '#1a1208', font = 'bold 64px Arial', lit = true, align = 'center', rot = 0 } = {}) {
  const ph = Math.round(px * h / w);
  const tex = canvasTex(px, ph, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.font = font; g.textAlign = align;
    g.textBaseline = 'middle'; g.save(); g.translate(W / 2, H / 2); g.rotate(rot);
    lines.forEach((l, i) => g.fillText(l, align === 'center' ? 0 : -W / 2 + 30, (i - (lines.length - 1) / 2) * parseInt(font.match(/(\d+)px/)[1]) * 1.15)); g.restore(); });
  const mat = lit ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }) : new THREE.MeshBasicMaterial({ map: tex });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
}
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
export function box(w, h, d, mat, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'string' ? std(mat) : mat); m.position.set(x, y, z);
  if (parent) parent.add(m); return m;
}

// ---------- blocky people ----------
export function person({ shirt = '#445', pants = '#223', skin = '#d9a787', hair = '#2a1d12', h = 1.0, coat = false, hat = false, hood = false,
  dress = false, longHair = false, shoes = '#1c1c1c', face = true } = {}) {
  const g = new THREE.Group(); const M = c => std(c);
  const legL = new THREE.Group(), legR = new THREE.Group();
  [legL, legR].forEach((leg, i) => { box(0.15, 0.85, 0.17, pants, 0, -0.425, 0, leg); box(0.16, 0.08, 0.28, shoes, 0, -0.86, 0.05, leg);
    leg.position.set(i ? 0.1 : -0.1, 0.9, 0); g.add(leg); });
  box(0.46, 0.62, 0.26, shirt, 0, 1.21, 0, g);
  if (coat || dress) box(0.5, 0.55, 0.3, shirt, 0, 0.66, 0, g);
  const armL = new THREE.Group(), armR = new THREE.Group();
  [armL, armR].forEach((arm, i) => { box(0.13, 0.6, 0.15, shirt, 0, -0.3, 0, arm); box(0.11, 0.1, 0.12, skin, 0, -0.64, 0, arm);
    arm.position.set(i ? 0.31 : -0.31, 1.5, 0); g.add(arm); });
  const head = new THREE.Group(); head.position.y = 1.53; g.add(head);
  box(0.27, 0.29, 0.27, skin, 0, 0.15, 0, head);
  box(0.29, 0.09, 0.29, hair, 0, 0.3, 0, head);
  if (longHair) box(0.31, 0.4, 0.1, hair, 0, 0.08, -0.13, head);
  if (face) { const eye = new THREE.MeshBasicMaterial({ color: '#111' });
    [-0.06, 0.06].forEach(x => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.01), eye); e.position.set(x, 0.17, 0.137); head.add(e); }); }
  if (hood) { box(0.36, 0.38, 0.36, shirt, 0, 0.17, -0.03, head); box(0.3, 0.3, 0.02, '#050505', 0, 0.14, 0.16, head); }
  if (hat) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.02, 24), M('#0b0b0d')); b.position.y = 0.32; head.add(b);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.17, 24), M('#0b0b0d')); c.position.y = 0.41; head.add(c); }
  g.scale.setScalar(h); g.userData = { legL, legR, armL, armR, head };
  return g;
}
export function walkPose(p, phase, amt = 1) {
  const s = Math.sin(phase) * 0.55 * amt, u = p.userData;
  u.legL.rotation.x = s; u.legR.rotation.x = -s; u.armL.rotation.x = -s * 0.8; u.armR.rotation.x = s * 0.8;
}

// ---------- falling particles (snow, dust, ash) around a point ----------
export function particles(scene, { n = 1200, size = 0.04, color = '#fff', box = 10, height = 6, fall = 0.6, drift = 0.25, seed = 17, opacity = 1 } = {}) {
  const base = new Float32Array(n * 4); { const r = rng(seed); for (let i = 0; i < n * 4; i++) base[i] = r(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: softTex(), size, transparent: true, depthWrite: false, color, opacity }));
  pts.frustumCulled = false; scene.add(pts);
  pts.userData.update = (t, cx = 0, cz = 0, cy = 0) => { const a = geo.attributes.position.array;
    for (let i = 0; i < n; i++) { const sp = 0.5 + base[i * 4 + 3];
      a[i * 3] = cx + ((base[i * 4] * box + Math.sin(t * sp + i) * 0.3 + t * drift) % box) - box / 2;
      a[i * 3 + 1] = cy + ((base[i * 4 + 1] * height - t * fall * sp) % height + height) % height;
      a[i * 3 + 2] = cz + base[i * 4 + 2] * box - box / 2; }
    geo.attributes.position.needsUpdate = true; };
  return pts;
}

// ---------- boot ----------
export async function boot(story) {
  const W = 1080, H = 1920;
  const RENDER = new URLSearchParams(location.search).has('render');
  if (RENDER) document.body.classList.add('render');
  const L = await (await fetch('./audio/lines.json')).json();
  const END = L[L.length - 1].end + (story.endDelay ?? 0.3);     // end card in
  const DUR = END + (story.endHold ?? 3.0);

  // DOM
  document.body.insertAdjacentHTML('afterbegin', `
  <div id="stage">
    <div class="layer" id="tint"></div><div class="layer" id="redflash"></div><div class="layer" id="vignette"></div>
    <div class="layer" id="grain"></div><div class="layer" id="flash"></div>
    <div id="title">${story.title}</div>
    <div id="hud"><div id="label"></div><div id="counter"></div></div>
    <div id="sub"></div>
    <div class="layer" id="black"></div>
    <div class="layer" id="end">${story.endHTML}</div>
  </div>
  <div id="start"><b>&#9654;</b>Click to play (with sound)<span>Press R to restart</span></div>`);
  const $ = id => document.getElementById(id);
  const stage = $('stage');
  const cache = {};
  const ui = {
    set(id, v) { if (cache[id] !== v) { $(id).style.opacity = v; cache[id] = v; } },
    css(id, prop, v) { const k = id + prop; if (cache[k] !== v) { $(id).style[prop] = v; cache[k] = v; } },
    label(text) { if (cache.label !== text) { $('label').innerHTML = text; cache.label = text; } },
    counter(text, cls = '') { if (cache.counter !== text) { $('counter').textContent = text; cache.counter = text; }
      if (cache.ccls !== cls) { $('counter').className = cls; cache.ccls = cls; } },
    pop(scale) { ui.css('counter', 'transform', `scale(${scale.toFixed(3)})`); },
  };

  // renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: RENDER });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = story.exposure ?? 1.1;
  stage.prepend(renderer.domElement);
  const fit = () => { const s = RENDER ? 1 : Math.min(innerWidth / W, innerHeight / H); stage.style.transform = `translate(-50%, -50%) scale(${s})`; };
  addEventListener('resize', fit); fit();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, W / H, 0.02, 400); camera.rotation.order = 'YXZ'; scene.add(camera);

  const ctx = { THREE, scene, camera, renderer, L, END, DUR, ui, s: i => L[i].start, e: i => L[i].end };
  const update = story.build(ctx);

  const fmt = s => s.replace(/\*(.+?)\*/g, '<span class="red">$1</span>');
  let lastSub = null;
  function renderAt(t) {
    t = clamp(t, 0, DUR);
    update(t);
    let html = '';
    for (let i = 0; i < L.length; i++) { const until = Math.min(i + 1 < L.length ? L[i + 1].start : END, L[i].end + 1.2);
      if (t >= L[i].start - 0.05 && t < until) { const who = story.speakers?.[L[i].voice];
        html = who ? `<div class="who" style="color:${who.color}">${who.name}</div><i>${fmt(L[i].sub)}</i>` : fmt(L[i].sub); } }
    if (t >= END || story.subs === false) html = '';
    if (html !== lastSub) { $('sub').innerHTML = html; lastSub = html; }
    ui.set('end', ss(END, END + 0.4, t));
    const keep = 1 - ss(END - 0.1, END + 0.15, t); ui.set('title', keep); ui.set('hud', story.hud === false ? 0 : keep);
    renderer.render(scene, camera);
  }

  // audio
  function buildAudio(actx, dest, voice, t0) {
    const master = actx.createDynamicsCompressor();
    master.threshold.value = -14; master.ratio.value = 4; master.attack.value = 0.005; master.release.value = 0.2; master.connect(dest);
    const S = makeSfx(actx, master, t0);
    story.sfx?.(S, ctx);
    const v = actx.createBufferSource(); v.buffer = voice; const vg = actx.createGain(); vg.gain.value = story.voiceGain ?? 1.15;
    v.connect(vg); vg.connect(master); v.start(t0);
  }
  let actx = null, startAt = 0, playing = false;
  async function play() {
    if (actx) await actx.close();
    actx = new AudioContext();
    const voice = await actx.decodeAudioData(await (await fetch('./audio/voice.mp3')).arrayBuffer());
    startAt = actx.currentTime + 0.15; buildAudio(actx, actx.destination, voice, startAt); playing = true;
  }
  if (RENDER) {
    window.DUR = DUR; window.renderAt = renderAt;
    window.renderAudio = async () => {
      const sr = 48000, oc = new OfflineAudioContext(2, Math.ceil(sr * DUR), sr);
      const voice = await oc.decodeAudioData(await (await fetch('./audio/voice.mp3')).arrayBuffer());
      buildAudio(oc, oc.destination, voice, 0); return wavBase64(await oc.startRendering());
    };
    renderAt(0); window.ready = true;
  } else {
    const start = $('start');
    start.addEventListener('click', () => { start.style.display = 'none'; play(); });
    addEventListener('keydown', e => { if (e.key === 'r' || e.key === 'R') { start.style.display = 'none'; play(); } });
    const loop = () => { const t = playing ? actx.currentTime - startAt : 0; renderAt(Math.max(t, 0)); if (playing && t > DUR) playing = false; requestAnimationFrame(loop); };
    loop();
  }
}

function wavBase64(buf) {
  const ch = buf.numberOfChannels, len = buf.length, out = new DataView(new ArrayBuffer(44 + len * ch * 2));
  const w = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); out.setUint32(4, 36 + len * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); out.setUint32(16, 16, true);
  out.setUint16(20, 1, true); out.setUint16(22, ch, true); out.setUint32(24, buf.sampleRate, true);
  out.setUint32(28, buf.sampleRate * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true);
  w(36, 'data'); out.setUint32(40, len * ch * 2, true);
  const data = []; for (let c = 0; c < ch; c++) data.push(buf.getChannelData(c));
  let o = 44; for (let i = 0; i < len; i++) for (let c = 0; c < ch; c++) { out.setInt16(o, clamp(data[c][i], -1, 1) * 32767, true); o += 2; }
  const bytes = new Uint8Array(out.buffer); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
