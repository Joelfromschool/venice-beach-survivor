// Chrono Lanza v2 — sprites are cut from the atlas built by build_art.py
import { RECTS, MARGIN } from './atlas.js?v=v2.0.0';
export { MARGIN };
const V = '?v=v2.0.0';
function load(src) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('art ' + src)); i.src = src + V; }); }
const [atlas, fair, forest, cathedral, title] = await Promise.all(['art/atlas.png', 'art/map_fair.png', 'art/map_forest.png', 'art/map_cathedral.png', 'art/title.png'].map(load));
export const ART = { fair, forest, cathedral, title };
const cache = new Map();
const CHAR = /^(pinco|pooh|bean|kaise|asmon|mogu|folk\d|kid|imp\d?|goblin\d?|guard\d?|boss)(_|$)/;
export function sprite(name, flip = false, tint = null) {
  const key = name + (flip ? '|f' : '') + (tint || '');
  if (cache.has(key)) return cache.get(key);
  const r = RECTS[name];
  if (!r) throw new Error('no sprite ' + name);
  const [x, y, w, h0] = r;
  const h = CHAR.test(name) ? h0 - 1 : h0;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  if (flip) { g.translate(w, 0); g.scale(-1, 1); }
  g.drawImage(atlas, x, y, w, h, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data;
  let top = 0;
  outer: for (; top < h; top++) for (let i = 0; i < w; i++) if (d[(top * w + i) * 4 + 3]) break outer;
  c.topPad = top; c.tall = h - top;
  if (tint) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = tint === 'white' ? 'rgba(255,255,255,0.85)' : tint === 'gold' ? 'rgba(255,210,80,0.55)' : 'rgba(255,70,70,0.55)';
    g.fillRect(0, 0, w, h);
  }
  cache.set(key, c);
  return c;
}
