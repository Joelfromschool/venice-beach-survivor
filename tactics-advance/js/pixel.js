
// Procedural crisp pixel-art chibi sprites for Honeyvale Tactics Advance.
// Every sprite is drawn on an integer pixel grid with flat colors and a 1px dark outline.

export function makeGrid(w, h) {
  const g = { w, h, d: new Array(w * h).fill(null) };
  g.set = (x, y, c) => { x |= 0; y |= 0; if (c && x >= 0 && y >= 0 && x < w && y < h) g.d[y * w + x] = c; };
  g.get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? null : g.d[y * w + x];
  g.rect = (x, y, ww, hh, c) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) g.set(x + i, y + j, c); };
  g.ellipse = (cx, cy, rx, ry, c) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) g.set(x, y, c);
      }
  };
  g.tri = (pts, c) => { // polygon fill
    let ys = pts.map(p => p[1]); let y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5; const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) g.set(x, y, c);
    }
  };
  g.line = (x0, y0, x1, y1, c, t = 1) => {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy;
    for (;;) {
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) g.set(x0 + i, y0 + j, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  };
  return g;
}

export function outline(g, col = "#1b1424") {
  const add = [];
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if (g.get(x, y)) continue;
    if (g.get(x - 1, y) || g.get(x + 1, y) || g.get(x, y - 1) || g.get(x, y + 1)) add.push([x, y]);
  }
  for (const [x, y] of add) g.d[y * g.w + x] = col;
}

export function gridToCanvas(g, scale = 1, flip = false) {
  const c = document.createElement("canvas");
  c.width = g.w * scale; c.height = g.h * scale;
  const ctx = c.getContext("2d");
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const col = g.d[y * g.w + x]; if (!col) continue;
    ctx.fillStyle = col;
    const dx = flip ? (g.w - 1 - x) : x;
    ctx.fillRect(dx * scale, y * scale, scale, scale);
  }
  return c;
}

const O = "#1b1424";

// ---------- character painters ----------
// Each returns a grid. view: "front" | "back". frame: 0 idle, 1 step.
