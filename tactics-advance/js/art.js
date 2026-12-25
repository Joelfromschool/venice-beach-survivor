// Loads the pre-built pixel atlases and draws isometric pieces.
export const VQ = "?v=v2.0.1";
export const TW = 32, TH = 16, HS = 8;
const ORDER = ["pinco", "pooh", "bean", "babybean", "asmon", "kaise", "mogu", "kermit", "darkkermit", "pooping", "bronny", "bandit", "goblin", "imp", "knight", "mage", "boss"];
const TERR = "gfdcsnwlb";
export const PROPS = ["tree","pine","snowpine","bush","rock","snowrock","crate","barrel","lantern","pillar","banner","crystal","tuft","inn","stall","hall"];
export const img = {};
function load(name) {
  return new Promise((res) => {
    const i = new Image();
    i.onload = res; i.onerror = res;
    i.src = "art/" + name + ".png" + VQ;
    img[name] = i;
  });
}
export const ready = Promise.all(["sprites","portraits","tiles","sides","props","bg_meadow","bg_bridge","bg_snow","bg_ramparts","bg_lava","bg_woods"].map(load));

const cache = new Map();
export function spriteCanvas(id, view, frame, flip) {
  const key = id + "|" + view + "|" + frame + "|" + (flip ? 1 : 0);
  if (!cache.has(key)) {
    let r = ORDER.indexOf(id); if (r < 0) r = ORDER.indexOf("bandit");
    const c = document.createElement("canvas"); c.width = 32; c.height = 40;
    const x = c.getContext("2d");
    if (flip) { x.translate(32, 0); x.scale(-1, 1); }
    x.drawImage(img.sprites, ((view === "back" ? 3 : 0) + frame) * 32, r * 40, 32, 40, 0, 0, 32, 40);
    cache.set(key, c);
  }
  return cache.get(key);
}
const urls = new Map();
export function portraitURL(id) {
  if (!urls.has(id)) {
    let r = ORDER.indexOf(id); if (r < 0) r = ORDER.indexOf("bandit");
    const c = document.createElement("canvas"); c.width = 64; c.height = 64;
    c.getContext("2d").drawImage(img.portraits, r * 64, 0, 64, 64, 0, 0, 64, 64);
    urls.set(id, c.toDataURL());
  }
  return urls.get(id);
}
// (cx, cy) is the centre of the tile's top face. h = height steps; base adds a slab under ground level.
export function drawBlock(ctx, t, cx, cy, h, variant, base = 1) {
  const r = Math.max(0, TERR.indexOf(t));
  const sink = t === "w" || t === "l" ? 3 : 0;
  const y = cy + sink;
  const steps = h + base;
  for (let i = 0; i < steps; i++) {
    const off = i * HS - (i === steps - 1 ? sink : 0);
    ctx.drawImage(img.sides, (i === 0 ? 0 : 1) * 16, r * 16, 16, 16, cx - 16, y + off, 16, 16);
    ctx.drawImage(img.sides, (i === 0 ? 2 : 3) * 16, r * 16, 16, 16, cx, y + off, 16, 16);
  }
  ctx.drawImage(img.tiles, variant * 32, r * 16, 32, 16, cx - 16, y - 8, 32, 16);
}
export function drawProp(ctx, name, cx, cy) {
  const i = PROPS.indexOf(name);
  if (i >= 0) ctx.drawImage(img.props, i * 48, 0, 48, 64, cx - 24, cy - 56, 48, 64);
}
// integer-scaled "cover" backdrop in device pixels, anchored to the bottom
export function drawBackdrop(ctx, theme, cw, ch) {
  const b = img["bg_" + theme] || img.bg_meadow;
  if (!b || !b.width) return;
  const k = Math.max(1, Math.ceil(ch / b.height), cw > ch ? 3 : Math.ceil(cw / b.width));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  const w = b.width * k, h = b.height * k;
  const x0 = Math.round((cw - w) / 2), y0 = Math.round((ch - h) * (cw > ch ? 0.42 : 0.45));
  // wide screens: mirror the painting outwards instead of blowing it up
  const n = Math.ceil(Math.max(0, x0) / w);
  for (let i = -n; i <= n; i++) {
    ctx.save();
    if (i % 2) { ctx.translate(x0 + (i + 1) * w, y0); ctx.scale(-1, 1); ctx.drawImage(b, 0, 0, w, h); }
    else ctx.drawImage(b, x0 + i * w, y0, w, h);
    ctx.restore();
  }
  ctx.restore();
}
