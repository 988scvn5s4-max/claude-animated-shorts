// Karaoke captions like the reference: max 3 words, white with black outline, spoken word yellow.
const cache = new Map();

function chunksFor(line) {
  if (cache.has(line.i)) return cache.get(line.i);
  const out = []; let cur = [];
  for (const w of line.words) {
    const txt = cur.map(x => x.w).join(' ') + ' ' + w.w;
    if (cur.length >= 3 || (cur.length && txt.length > 17)) { out.push(cur); cur = []; }
    cur.push(w);
    if (/[.!?]$/.test(w.w)) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  const res = out.map((ws, k) => ({ ws, s: ws[0].s - 0.04, e: (out[k + 1] ? out[k + 1][0].s - 0.04 : line.end + 0.18) }));
  cache.set(line.i, res); return res;
}

export function drawCaptions(g, W, H, tl, t) {
  const line = tl.lines.find(l => t >= l.start - 0.05 && t <= l.end + 0.2);
  if (!line) return;
  const ch = chunksFor(line).find(c => t >= c.s && t < c.e);
  if (!ch) return;
  const size = Math.round(W * 0.078);
  g.font = `800 ${size}px Inter`;
  g.textBaseline = 'middle'; g.lineJoin = 'round';
  const gap = size * 0.28;
  const widths = ch.ws.map(w => g.measureText(w.w).width);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (ch.ws.length - 1);
  let x = (W - total) / 2; const y = H * 0.6;
  // active word: the last one that has started
  let act = 0; ch.ws.forEach((w, k) => { if (t >= w.s - 0.03) act = k; });
  // pop-in scale for a new chunk
  const pop = Math.min(1, (t - ch.s) / 0.08);
  g.save(); g.translate(W / 2, y); g.scale(0.9 + 0.1 * pop, 0.9 + 0.1 * pop); g.translate(-W / 2, -y);
  ch.ws.forEach((w, k) => {
    g.lineWidth = size * 0.2; g.strokeStyle = '#000';
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = size * 0.12; g.shadowOffsetY = size * 0.05;
    g.strokeText(w.w, x, y);
    g.shadowColor = 'transparent';
    g.fillStyle = k === act ? '#ffd31a' : '#ffffff';
    g.fillText(w.w, x, y);
    x += widths[k] + gap;
  });
  g.restore();
}
