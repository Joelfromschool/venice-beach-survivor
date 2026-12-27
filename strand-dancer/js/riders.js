import * as THREE from '../vendor/three.module.js';

export const DECK_Y = 0.20;
export const RIDERS = [
  { id: 'zee', name: 'ZEE', ja: 'ゼー', deck: ['#1b1e28', '#ff3ea5', '#2ee6ff'], art: 'Z' },
  { id: 'asmon', name: 'ASMON', ja: 'アズモン', deck: ['#5e371d', '#ffcc33', '#24140c'], art: 'A' },
  { id: 'pinco', name: 'PINCO', ja: 'ピンコ', deck: ['#ff6fae', '#fff2f7', '#7a2350'], art: 'P' },
  { id: 'pooh', name: 'POOH', ja: 'プー', deck: ['#d92b2b', '#ffd54a', '#5a2410'], art: 'H' },
  { id: 'bean', name: 'MR BEAN', ja: 'ミスター・ビーン', deck: ['#3b9436', '#e9ff9a', '#17401a'], art: 'M' },
  { id: 'kaise', name: 'KAISE', ja: 'カイセ', deck: ['#3b3b4a', '#c9b8ff', '#15151f'], art: 'K' },
  { id: 'bronny', name: 'BRONNY', ja: 'ブロニー', deck: ['#1d2f6f', '#ff8a2a', '#0b1230'], art: '9' }
];

/* ---------- procedural Dreamcast-era canvas textures ---------- */
function ctex(w, h, draw, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeatX > 1 || repeatY > 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeatX, repeatY); }
  return t;
}
function noise(g, w, h, n, cols, sz = 2) {
  let s = 41;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(r() * w, r() * h, sz, sz); }
}

const matCache = new Map();
const M = (c, rough = 0.72, metal = 0.04) => {
  const k = c + '_' + rough + '_' + metal;
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal }));
  return matCache.get(k);
};
const MT = (tex, rough = 0.78, metal = 0.03) => new THREE.MeshStandardMaterial({ map: tex, roughness: rough, metalness: metal });

/* Cloth / denim / knit / cargo textures */
function clothTex(base, shade, hi, kind) {
  return ctex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, hi); gr.addColorStop(0.5, base); gr.addColorStop(1, shade);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // woven grain
    noise(g, w, h, 2600, ['rgba(255,255,255,0.06)', 'rgba(0,0,0,0.08)'], 2);
    // cloth fold creases
    g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      g.beginPath(); g.moveTo(0, 32 + i * 38); g.quadraticCurveTo(w * 0.5, 20 + i * 38 + (i % 2 ? 18 : -14), w, 36 + i * 38); g.stroke();
    }
    if (kind === 'denim') {
      g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 1;
      for (let i = -h; i < w + h; i += 5) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
      g.strokeStyle = '#d49a4a'; g.lineWidth = 3; g.setLineDash([7, 4]);
      g.beginPath(); g.moveTo(12, 0); g.lineTo(12, h); g.moveTo(w - 12, 0); g.lineTo(w - 12, h); g.stroke();
      g.setLineDash([]);
    }
    if (kind === 'cargo') {
      g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 3;
      g.strokeRect(10, 60, 76, 84); g.strokeRect(w - 86, 60, 76, 84);
      g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(10, 60, 76, 18); g.fillRect(w - 86, 60, 76, 18);
    }
    if (kind === 'knit') {
      g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2;
      for (let x = 0; x < w; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    }
    if (kind === 'beanie') {
      for (let x = 0; x < w; x += 8) {
        g.fillStyle = x % 16 === 0 ? 'rgba(0,0,0,0.11)' : 'rgba(255,255,255,0.07)';
        g.fillRect(x, 0, 4, h);
      }
      g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, h - 42, w, 5);
    }
  });
}

/* Front/back torso shirt texture (UV wraps around cylinder/lathe: u=0.5 is front -Z if rotated properly) */
function torsoTex(id) {
  return ctex(512, 256, (g, w, h) => {
    const pal = {
      zee: ['#268c3e', '#1a662b', '#38a852'],
      asmon: ['#f2f1ec', '#d5d2c8', '#ffffff'],
      pinco: ['#8b909a', '#686d78', '#a4a9b3'],
      pooh: ['#d92b2b', '#9f1a1a', '#f04646'],
      kaise: ['#8f909c', '#6c6d78', '#a9aab5'],
      bronny: ['#213d8c', '#13265c', '#3256b8']
    }[id] || ['#888', '#555', '#aaa'];
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, pal[2]); gr.addColorStop(0.55, pal[0]); gr.addColorStop(1, pal[1]);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    noise(g, w, h, 3000, ['rgba(255,255,255,0.05)', 'rgba(0,0,0,0.07)'], 2);
    // fabric folds & side seam shadows
    g.fillStyle = 'rgba(0,0,0,0.12)';
    g.fillRect(w * 0.23, 0, 12, h); g.fillRect(w * 0.75, 0, 12, h);
    g.strokeStyle = 'rgba(0,0,0,0.14)'; g.lineWidth = 4;
    for (let y = 50; y < h; y += 44) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 14, w * 0.7, y - 12, w, y + 6); g.stroke(); }

    const cx = w * 0.5; // front center
    if (id === 'zee') {
      // ribbed bottom hem
      g.fillStyle = '#185c27'; g.fillRect(0, h - 26, w, 26);
      for (let x = 0; x < w; x += 8) { g.fillStyle = 'rgba(255,255,255,0.09)'; g.fillRect(x, h - 26, 3, 26); }
      // front kangaroo pocket
      g.fillStyle = '#1d7332'; g.strokeStyle = '#124a20'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(cx - 56, h - 28); g.lineTo(cx - 42, h - 86); g.lineTo(cx + 42, h - 86); g.lineTo(cx + 56, h - 28); g.closePath(); g.fill(); g.stroke();
      // yellow lightning bolt on chest!
      g.fillStyle = '#ffe02b'; g.strokeStyle = '#7a4d00'; g.lineWidth = 4;
      g.beginPath();
      g.moveTo(cx + 12, 42); g.lineTo(cx - 24, 106); g.lineTo(cx - 2, 106);
      g.lineTo(cx - 18, 162); g.lineTo(cx + 28, 92); g.lineTo(cx + 5, 92); g.closePath();
      g.fill(); g.stroke();
      // white drawstrings
      g.strokeStyle = '#f8f8f5'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - 14, 14); g.quadraticCurveTo(cx - 18, 44, cx - 15, 68); g.moveTo(cx + 14, 14); g.quadraticCurveTo(cx + 18, 44, cx + 15, 68); g.stroke();
      // back graphic subtle seam
      g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 3;
      g.strokeRect(w * 0.04, 24, w * 0.14, h - 60);
    }
    if (id === 'asmon') {
      // V-neck collar revealing skin
      g.fillStyle = '#eab795'; g.strokeStyle = '#cfccc2'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(cx - 34, 0); g.lineTo(cx, 68); g.lineTo(cx + 34, 0); g.closePath(); g.fill(); g.stroke();
      // subtle loose tee drape lines
      g.strokeStyle = 'rgba(0,0,0,0.09)'; g.lineWidth = 5;
      for (const ox of [-36, 0, 36]) { g.beginPath(); g.moveTo(cx + ox, 75); g.lineTo(cx + ox * 1.15, h - 10); g.stroke(); }
    }
    if (id === 'pinco') {
      // knit sweater ribs
      for (let x = 0; x < w; x += 9) { g.fillStyle = x % 18 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)'; g.fillRect(x, 0, 4, h); }
      g.fillStyle = '#686d78'; g.fillRect(0, h - 22, w, 22);
    }
    if (id === 'pooh') {
      // clean red crop shirt hem with subtle golden fur peeking at bottom
      g.fillStyle = '#b01e1e'; g.fillRect(0, h - 16, w, 16);
      g.strokeStyle = 'rgba(255,255,255,0.15)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(0, h - 18); g.lineTo(w, h - 18); g.stroke();
    }
    if (id === 'bronny') {
      // basketball jersey trim & #9 front and back
      g.fillStyle = '#ff8a2a'; g.fillRect(0, 0, w, 16); g.fillRect(0, h - 16, w, 16);
      g.font = '900 110px "Arial Black", Impact'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.fillStyle = '#ff8a2a';
      for (const x of [cx, 0, w]) { g.strokeText('9', x, h * 0.52); g.fillText('9', x, h * 0.52); }
    }
  });
}

/* Textured Dreamcast-style face map (mapped onto sphere with u=0.5 at front -Z) */
function faceTex(id) {
  return ctex(512, 256, (g, w, h) => {
    const skin = { zee: '#d99a64', asmon: '#eab795', kaise: '#f2c6a4', bronny: '#8a5535', pinco: '#ff8fbe', pooh: '#f2bc38' }[id] || '#eab795';
    g.fillStyle = skin; g.fillRect(0, 0, w, h);
    // warm face shading (cheek glow + jaw shadow)
    const cx = w * 0.5;
    const gr = g.createRadialGradient(cx, h * 0.45, 18, cx, h * 0.5, 140);
    gr.addColorStop(0, 'rgba(255,245,230,0.18)'); gr.addColorStop(1, 'rgba(80,30,10,0.18)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);

    if (id === 'zee' || id === 'asmon' || id === 'kaise' || id === 'bronny') {
      // eyes
      for (const s of [-1, 1]) {
        const ex = cx + s * 36, ey = h * 0.46;
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey, 18, 15, 0, 0, 7); g.fill();
        g.strokeStyle = '#1b1414'; g.lineWidth = 3.5; g.stroke();
        g.fillStyle = id === 'zee' ? '#23160f' : '#261a14'; g.beginPath(); g.arc(ex - s * 2, ey, 9.5, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - s * 5, ey - 4, 3.8, 0, 7); g.fill();
      }
      // eyebrows
      g.strokeStyle = id === 'asmon' ? '#4a2c17' : '#141114'; g.lineWidth = id === 'zee' ? 9 : 6; g.lineCap = 'round';
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(cx + s * 18, h * 0.35 + (id === 'zee' ? 4 : 0)); g.lineTo(cx + s * 56, h * 0.33 - (id === 'zee' ? 4 : 0)); g.stroke();
      }
      // nose bridge shadow
      g.strokeStyle = 'rgba(90,45,20,0.4)'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(cx, h * 0.48); g.lineTo(cx - 4, h * 0.57); g.lineTo(cx + 5, h * 0.58); g.stroke();
    }
    if (id === 'zee') {
      // confident white-toothed skater grin!
      g.fillStyle = '#fff'; g.strokeStyle = '#301410'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(cx - 32, h * 0.65); g.quadraticCurveTo(cx, h * 0.70, cx + 34, h * 0.63);
      g.quadraticCurveTo(cx + 16, h * 0.80, cx - 22, h * 0.75); g.closePath(); g.fill(); g.stroke();
    }
    if (id === 'asmon') {
      // full brown beard & mustache painted cleanly + reinforced by 3D beard mesh
      g.fillStyle = '#4a2c17';
      g.beginPath(); g.moveTo(cx - 64, h * 0.52); g.quadraticCurveTo(cx - 56, h * 0.86, cx, h * 0.92);
      g.quadraticCurveTo(cx + 56, h * 0.86, cx + 64, h * 0.52); g.lineTo(cx + 42, h * 0.60);
      g.quadraticCurveTo(cx, h * 0.56, cx - 42, h * 0.60); g.closePath(); g.fill();
      // smile peeking through beard
      g.fillStyle = '#d48a7e'; g.fillRect(cx - 14, h * 0.68, 28, 7);
    }
    if (id === 'kaise') {
      g.fillStyle = 'rgba(245,130,130,0.42)';
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 48, h * 0.58, 16, 9, 0, 0, 7); g.fill(); }
      g.strokeStyle = '#b44858'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.arc(cx, h * 0.63, 18, 0.25, Math.PI - 0.25); g.stroke();
    }
    if (id === 'bronny') {
      g.fillStyle = '#fff'; g.strokeStyle = '#2a120a'; g.lineWidth = 3;
      g.beginPath(); g.arc(cx, h * 0.64, 22, 0.15, Math.PI - 0.15); g.closePath(); g.fill(); g.stroke();
    }
    if (id === 'pooh') {
      // warm round bear eyes, happy smile, soft brows
      for (const s of [-1, 1]) {
        g.fillStyle = '#1f140c'; g.beginPath(); g.ellipse(cx + s * 32, h * 0.43, 11, 13, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + s * 32 - 3, h * 0.41, 4, 0, 7); g.fill();
        g.strokeStyle = '#5a3412'; g.lineWidth = 4; g.beginPath(); g.arc(cx + s * 32, h * 0.34, 14, Math.PI + 0.4, -0.4); g.stroke();
      }
      g.fillStyle = 'rgba(240,120,90,0.35)';
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 52, h * 0.56, 15, 10, 0, 0, 7); g.fill(); }
      g.strokeStyle = '#4a2410'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.arc(cx, h * 0.64, 22, 0.2, Math.PI - 0.2); g.stroke();
    }
    if (id === 'pinco') {
      for (const s of [-1, 1]) {
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx + s * 32, h * 0.42, 16, 18, 0, 0, 7); g.fill();
        g.fillStyle = '#281430'; g.beginPath(); g.arc(cx + s * 32, h * 0.42, 9, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + s * 32 - 3, h * 0.39, 3.5, 0, 7); g.fill();
      }
    }
  });
}

/* Sneaker texture with canvas upper, laces & vulcanized sole stripe */
function shoeTex(upper, sole, stripe) {
  return ctex(256, 128, (g, w, h) => {
    g.fillStyle = upper; g.fillRect(0, 0, w, h);
    noise(g, w, h, 800, ['rgba(255,255,255,0.06)', 'rgba(0,0,0,0.08)'], 2);
    // vulcanized sole along bottom
    g.fillStyle = sole; g.fillRect(0, h - 34, w, 34);
    g.fillStyle = stripe; g.fillRect(0, h - 22, w, 5);
    // laces across top
    g.fillStyle = '#f5f5f5';
    for (let y = 18; y < 74; y += 14) g.fillRect(w * 0.38, y, w * 0.24, 5);
    // side canvas stitching
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.setLineDash([4, 4]);
    g.strokeRect(10, 12, w - 20, h - 50);
  });
}

/* ---------- 46" symmetrical dancer longboard with griptape, layered maple plies, graffiti art & detailed trucks ---------- */
function gripTexture(r) {
  return ctex(256, 1024, (g, w, h) => {
    // grainy black griptape
    g.fillStyle = '#202128'; g.fillRect(0, 0, w, h);
    noise(g, w, h, 9000, ['#2c2d36', '#16171c', '#363842'], 2);
    // dancer center clear-grip graphic window showing wood + deck accent
    const [a, b, k] = r.deck;
    g.fillStyle = '#d9a460';
    g.fillRect(44, 240, w - 88, 544);
    g.strokeStyle = 'rgba(110,60,20,0.28)'; g.lineWidth = 3;
    for (let x = 50; x < w - 44; x += 12) { g.beginPath(); g.moveTo(x, 240); g.bezierCurveTo(x + 6, 420, x - 6, 620, x, 784); g.stroke(); }
    // accent chevrons on kicks
    g.fillStyle = b;
    for (const y of [130, 894]) {
      g.beginPath(); g.moveTo(20, y - 24); g.lineTo(w / 2, y + (y < 512 ? 22 : -22)); g.lineTo(w - 20, y - 24);
      g.lineTo(w - 20, y + 6); g.lineTo(w / 2, y + (y < 512 ? 52 : -52)); g.lineTo(20, y + 6); g.fill();
    }
    // center emblem / graffiti splash
    if (r.id === 'zee') {
      const cols = ['#ff3ea5', '#2ee6ff', '#ffe02b', '#44e85c'];
      for (let i = 0; i < 14; i++) {
        g.fillStyle = cols[i % 4];
        g.beginPath(); g.ellipse(65 + ((i * 53) % 126), 270 + i * 36, 22 + (i % 3) * 14, 14 + (i % 2) * 10, i * 0.7, 0, 7); g.fill();
      }
    } else {
      g.fillStyle = a; g.fillRect(58, 360, w - 116, 304);
      g.fillStyle = b; g.beginPath(); g.arc(w / 2, 512, 56, 0, 7); g.fill();
    }
    g.fillStyle = k; g.font = '900 84px "Arial Black", Impact'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 8; g.strokeStyle = '#fff'; g.strokeText(r.art, w / 2, 516); g.fillText(r.art, w / 2, 516);
    // truck bolt holes
    g.fillStyle = '#c8d0dc';
    for (const y of [200, 232, 792, 824]) for (const x of [104, 152]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  });
}

function bottomDeckTex(r) {
  return ctex(256, 1024, (g, w, h) => {
    const [a, b, k] = r.deck;
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 2;
    for (let x = 8; x < w; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    if (r.id === 'zee') {
      // authentic graffiti deck bottom matching cut_zee.jpg!
      const cols = ['#ff3ea5', '#2ee6ff', '#ffe02b', '#4ce85c', '#a855ff'];
      for (let i = 0; i < 28; i++) {
        g.fillStyle = cols[i % 5];
        g.beginPath(); g.ellipse(30 + ((i * 71) % 196), 40 + i * 34, 24 + (i % 4) * 14, 14 + (i % 3) * 12, i * 0.6, 0, 7); g.fill();
      }
      g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2);
      g.font = '900 120px "Arial Black", Impact'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 18; g.strokeStyle = '#12101c'; g.strokeText('VENICE ZEE', 0, 0);
      g.lineWidth = 8; g.strokeStyle = '#fff'; g.strokeText('VENICE ZEE', 0, 0);
      g.fillStyle = '#ffe02b'; g.fillText('VENICE ZEE', 0, 0); g.restore();
    } else {
      g.fillStyle = b; g.fillRect(28, 180, w - 56, h - 360);
      g.fillStyle = k; g.font = '900 120px "Arial Black", Impact'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(r.art, w / 2, h / 2);
    }
  });
}

function plyEdgeTex() {
  return ctex(128, 64, (g, w, h) => {
    const cols = ['#e8c084', '#c9924c', '#5e3518', '#e8c084', '#c9924c', '#2b5e42', '#e8c084'];
    const bh = h / cols.length;
    cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * bh, w, bh + 1); });
  }, 6, 1);
}
const PLY_MAT = MT(plyEdgeTex(), 0.65);

const SPH = new THREE.SphereGeometry(1, 20, 16);
const BOX = new THREE.BoxGeometry(1, 1, 1);
const CONE = new THREE.ConeGeometry(1, 1, 12);
const CYL12 = new THREE.CylinderGeometry(1, 1, 1, 12);
function part(parent, geo, mat, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, typeof mat === 'string' ? M(mat) : mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}

export function makeBoard(r) {
  const g = new THREE.Group();
  const LEN = 1.54, W = 0.35, N = 24;
  const wAt = (f) => W / 2 * (1 - Math.pow(Math.abs(f), 6) * 0.56) * (1 - 0.08 * Math.cos(f * Math.PI / 2));
  const yAt = (f) => DECK_Y - 0.028 + (Math.abs(f) > 0.73 ? Math.pow((Math.abs(f) - 0.73) / 0.27, 1.55) * 0.09 : 0) + (1 - f * f) * -0.009;

  function makeFace(layer) {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const f = i / N * 2 - 1, w = Math.abs(f) === 1 ? 0.075 : wAt(f);
      for (const s of [-1, 1]) { pos.push(s * w, yAt(f) + (layer ? -0.032 : 0), f * LEN / 2); uv.push((s + 1) / 2, i / N); }
    }
    for (let i = 0; i < N; i++) {
      const k = i * 2;
      if (!layer) idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      else idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, MT(layer ? bottomDeckTex(r) : gripTexture(r), layer ? 0.45 : 0.92, 0.04));
    m.castShadow = true; m.receiveShadow = true; return m;
  }
  const topMesh = makeFace(0);
  const botMesh = makeFace(1);
  g.add(topMesh, botMesh);

  // layered maple wood plies along edge
  const rail = [], ruv = [];
  for (let i = 0; i < N; i++) for (const s of [-1, 1]) {
    const f0 = i / N * 2 - 1, f1 = (i + 1) / N * 2 - 1;
    const w0 = Math.abs(f0) === 1 ? 0.075 : wAt(f0), w1 = Math.abs(f1) === 1 ? 0.075 : wAt(f1);
    const a = [s * w0, yAt(f0), f0 * LEN / 2], b = [s * w1, yAt(f1), f1 * LEN / 2];
    const c = [a[0], a[1] - 0.032, a[2]], d = [b[0], b[1] - 0.032, b[2]];
    if (s > 0) { rail.push(...a, ...c, ...b, ...b, ...c, ...d); ruv.push(i / N, 1, i / N, 0, (i + 1) / N, 1, (i + 1) / N, 1, i / N, 0, (i + 1) / N, 0); }
    else { rail.push(...a, ...b, ...c, ...b, ...d, ...c); ruv.push(i / N, 1, (i + 1) / N, 1, i / N, 0, (i + 1) / N, 1, (i + 1) / N, 0, i / N, 0); }
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.Float32BufferAttribute(rail, 3));
  rg.setAttribute('uv', new THREE.Float32BufferAttribute(ruv, 2));
  rg.computeVertexNormals();
  g.add(new THREE.Mesh(rg, PLY_MAT));

  // detailed reverse-kingpin trucks + urethane wheels with hubs
  const metalMat = M('#d4dae3', 0.28, 0.72), darkMetal = M('#6e7684', 0.35, 0.65), bushMat = M(r.deck[1], 0.45, 0.05);
  const wheelMat = M(r.id === 'zee' ? '#f5e2a8' : r.deck[1], 0.38, 0.05);
  const hubMat = M(r.deck[2], 0.3, 0.3);
  const wheels = [];
  const wg = new THREE.CylinderGeometry(0.068, 0.068, 0.072, 18);
  const hg = new THREE.CylinderGeometry(0.032, 0.032, 0.076, 12);
  for (const z of [-0.52, 0.52]) {
    // baseplate
    part(g, BOX, darkMetal, 0, DECK_Y - 0.066, z, 0.13, 0.022, 0.15);
    // kingpin & bushings
    part(g, CYL12, bushMat, 0, DECK_Y - 0.095, z, 0.026, 0.048, 0.026, z < 0 ? 0.32 : -0.32, 0, 0);
    part(g, CYL12, metalMat, 0, DECK_Y - 0.11, z, 0.014, 0.07, 0.014, z < 0 ? 0.32 : -0.32, 0, 0);
    // hanger & axle
    part(g, BOX, metalMat, 0, DECK_Y - 0.125, z, 0.33, 0.034, 0.046);
    part(g, CYL12, darkMetal, 0, 0.068, z, 0.012, 0.42, 0.012, 0, 0, Math.PI / 2);
    for (const x of [-0.195, 0.195]) {
      const w = new THREE.Group(); w.position.set(x, 0.068, z);
      const t = new THREE.Mesh(wg, wheelMat); t.rotation.z = Math.PI / 2; t.castShadow = true; w.add(t);
      const h = new THREE.Mesh(hg, hubMat); h.rotation.z = Math.PI / 2; w.add(h);
      part(w, BOX, r.deck[2], 0, 0, 0, 0.078, 0.088, 0.018);
      g.add(w); wheels.push(w);
    }
  }
  g.userData.wheels = wheels;
  g.userData.topMesh = topMesh;
  return g;
}

/* ---------- IK limb helper ---------- */
const UP = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _qy = new THREE.Quaternion();
function seg(parent, mat, r0, r1) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 12), typeof mat === 'string' ? M(mat) : mat);
  m.castShadow = true; m.receiveShadow = true; parent.add(m);
  const j = new THREE.Mesh(SPH, m.material); j.scale.setScalar(r1 * 1.02); j.castShadow = true; parent.add(j);
  m.userData.joint = j; return m;
}
function span(m, a, b) {
  _d.subVectors(b, a); const len = _d.length() || 0.001;
  m.position.copy(a).addScaledVector(_d, 0.5); m.scale.set(1, len, 1);
  m.quaternion.setFromUnitVectors(UP, _d.multiplyScalar(1 / len));
  m.userData.joint.position.copy(b);
}
function ik(out, a, b, l1, l2, bend) {
  _d.subVectors(b, a); let dist = _d.length(); const max = l1 + l2 - 0.005;
  if (dist > max) { b.copy(a).addScaledVector(_d, max / dist); _d.subVectors(b, a); dist = max; }
  _d.multiplyScalar(1 / (dist || 0.001));
  const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * (dist || 0.001)), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const n = bend.clone().addScaledVector(_d, -bend.dot(_d)).normalize();
  return out.copy(a).addScaledVector(_d, x).addScaledVector(n, h);
}

/* Sculpted tapered torso geometry (replaces snowman spheres!) */
function makeTorsoGeo(slim = 1, baggy = 1) {
  const pts = [
    new THREE.Vector2(0.01, -0.02),
    new THREE.Vector2(0.155 * baggy, 0.0),
    new THREE.Vector2(0.17 * baggy, 0.08),
    new THREE.Vector2(0.165 * slim * baggy, 0.20),
    new THREE.Vector2(0.195 * slim, 0.34),
    new THREE.Vector2(0.175 * slim, 0.43),
    new THREE.Vector2(0.075, 0.46),
    new THREE.Vector2(0.01, 0.46)
  ];
  const g = new THREE.LatheGeometry(pts, 20);
  g.scale(1.06, 1, 0.72);
  // LatheGeometry phi=PI (u=0.5) already faces -Z (front chest)!
  g.computeVertexNormals();
  return g;
}

/* Sculpted hand with palm + thumb + finger mitt */
function makeHand(mat) {
  const g = new THREE.Group();
  part(g, BOX, mat, 0, 0, 0, 0.055, 0.075, 0.032);
  part(g, SPH, mat, 0, -0.042, 0, 0.028, 0.032, 0.018);
  part(g, BOX, mat, 0.032, -0.005, -0.012, 0.024, 0.042, 0.02, 0, 0, -0.5);
  return g;
}

/* Detailed sneaker with canvas upper, white rubber toe cap & sole */
function makeShoe(upper, sole, stripe, toeWhite = true) {
  const g = new THREE.Group();
  const sMat = MT(shoeTex(upper, sole, stripe), 0.7);
  part(g, BOX, sMat, 0, 0.048, -0.035, 0.125, 0.078, 0.24);
  part(g, BOX, M(sole, 0.65), 0, 0.012, -0.038, 0.135, 0.024, 0.268);
  if (toeWhite) part(g, SPH, M('#f4f4f0', 0.6), 0, 0.042, -0.145, 0.062, 0.038, 0.045);
  return g;
}

/* ---------- Heads ---------- */
function makeHead(id) {
  const h = new THREE.Group();
  const skinCol = { zee: '#d99a64', asmon: '#eab795', kaise: '#f2c6a4', bronny: '#8a5535', pinco: '#ff8fbe', pooh: '#f2bc38' }[id];
  const fMat = MT(faceTex(id), 0.62);
  const headGeo = new THREE.SphereGeometry(1, 24, 18);
  headGeo.rotateY(Math.PI / 2); // puts u=0.5 directly on -Z face!
  const skull = new THREE.Mesh(headGeo, fMat);
  skull.castShadow = true; skull.receiveShadow = true;

  if (id === 'zee') {
    skull.scale.set(0.165, 0.185, 0.165); h.add(skull);
    for (const s of [-1, 1]) part(h, SPH, skinCol, s * 0.162, -0.01, 0.01, 0.026, 0.042, 0.022);
    part(h, SPH, skinCol, 0, -0.018, -0.162, 0.02, 0.028, 0.022);
    // messy spiky black hair poking out from front & sides under beanie!
    const hair = M('#16141a', 0.85);
    const spikes = [
      [-0.11, 0.09, -0.13, 0.045, 0.11, 0.045, -0.6, 0, 0.7],
      [-0.04, 0.11, -0.15, 0.048, 0.12, 0.045, -0.7, 0, 0.25],
      [0.04, 0.11, -0.15, 0.048, 0.12, 0.045, -0.7, 0, -0.25],
      [0.11, 0.09, -0.13, 0.045, 0.11, 0.045, -0.6, 0, -0.7],
      [-0.16, 0.04, -0.05, 0.04, 0.095, 0.04, 0.1, 0, 1.05],
      [0.16, 0.04, -0.05, 0.04, 0.095, 0.04, 0.1, 0, -1.05],
      [-0.15, 0.0, 0.06, 0.045, 0.11, 0.05, 0.4, 0, 0.65],
      [0.15, 0.0, 0.06, 0.045, 0.11, 0.05, 0.4, 0, -0.65],
      [0, -0.02, 0.145, 0.12, 0.11, 0.055, 0.2, 0, 0]
    ];
    for (const sp of spikes) part(h, CONE, hair, ...sp);
    // solid dark hair cap on back/sides of head under beanie
    part(h, SPH, hair, 0, 0.01, 0.055, 0.165, 0.165, 0.135);
    // green ribbed knit beanie tilted back (signature silhouette from front AND behind!)
    const bMat = MT(clothTex('#268c3e', '#185e28', '#38ab53', 'beanie'), 0.88);
    const dome = part(h, SPH, bMat, 0, 0.115, 0.032, 0.185, 0.155, 0.188, 0.24, 0, 0);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.042, 10, 24), bMat);
    cuff.position.set(0, 0.088, 0.015); cuff.rotation.x = Math.PI / 2 + 0.26; cuff.castShadow = true; h.add(cuff);
    dome.castShadow = true;
  } else if (id === 'asmon') {
    skull.scale.set(0.162, 0.188, 0.162); h.add(skull);
    for (const s of [-1, 1]) part(h, SPH, skinCol, s * 0.16, -0.01, 0.01, 0.024, 0.042, 0.02);
    part(h, SPH, skinCol, 0, -0.018, -0.16, 0.02, 0.03, 0.022);
    // long straight center-parted brown hair + full beard
    const hair = M('#59351c', 0.82), beard = M('#452713', 0.86);
    part(h, SPH, hair, 0, 0.07, 0.025, 0.182, 0.15, 0.175);
    for (const s of [-1, 1]) {
      part(h, SPH, hair, s * 0.082, 0.145, -0.068, 0.095, 0.048, 0.095, 0, 0, -s * 0.42);
      part(h, BOX, hair, s * 0.162, -0.11, 0.075, 0.052, 0.34, 0.10, 0, 0, -s * 0.05);
    }
    part(h, BOX, hair, 0, -0.14, 0.125, 0.30, 0.38, 0.085);
    // sculpted 3D beard around jaw (keeps face readable!)
    part(h, SPH, beard, 0, -0.125, -0.078, 0.125, 0.088, 0.085);
    for (const s of [-1, 1]) part(h, SPH, beard, s * 0.105, -0.075, -0.07, 0.048, 0.075, 0.055);
  } else if (id === 'kaise') {
    skull.scale.set(0.158, 0.182, 0.158); h.add(skull);
    for (const s of [-1, 1]) part(h, SPH, skinCol, s * 0.156, -0.01, 0.01, 0.022, 0.038, 0.018);
    const hair = M('#15131a', 0.72);
    part(h, SPH, hair, 0, 0.06, 0.025, 0.182, 0.162, 0.178);
    for (const s of [-1, 1]) part(h, BOX, hair, s * 0.158, -0.14, 0.032, 0.05, 0.40, 0.115);
    part(h, BOX, hair, 0, -0.19, 0.122, 0.30, 0.48, 0.078);
    // wispy bangs
    for (let i = -3; i <= 3; i++) part(h, CONE, hair, i * 0.038, 0.092 - Math.abs(i) * 0.005, -0.148 + Math.abs(i) * 0.008, 0.012, 0.065, 0.012, Math.PI, 0, i * 0.1);
  } else if (id === 'bronny') {
    skull.scale.set(0.162, 0.185, 0.162); h.add(skull);
    for (const s of [-1, 1]) part(h, SPH, skinCol, s * 0.16, -0.01, 0.01, 0.024, 0.04, 0.02);
    const hair = M('#1b120c', 0.9);
    part(h, SPH, hair, 0, 0.075, 0.02, 0.172, 0.142, 0.172);
    for (let i = 0; i < 14; i++) part(h, SPH, hair, Math.cos(i * 2.4) * 0.105, 0.168 + (i % 3) * 0.012, Math.sin(i * 2.4) * 0.105 + 0.02, 0.048, 0.048, 0.048);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.164, 0.024, 8, 24), M('#ff7a1c', 0.75));
    band.position.set(0, 0.08, 0.005); band.rotation.x = Math.PI / 2 - 0.12; h.add(band);
  } else if (id === 'pinco') {
    skull.scale.set(0.225, 0.205, 0.205); h.add(skull);
    const pink = M('#ff8fbe', 0.8), earIn = M('#ffd3e4', 0.85);
    for (const s of [-1, 1]) {
      part(h, CONE, pink, s * 0.138, 0.228, 0.01, 0.074, 0.185, 0.052, 0, 0, -s * 0.34);
      part(h, CONE, earIn, s * 0.135, 0.218, -0.024, 0.042, 0.12, 0.022, 0, 0, -s * 0.34);
    }
    part(h, SPH, '#fff6e8', 0, -0.05, -0.162, 0.112, 0.076, 0.088);
    part(h, SPH, '#c23a6e', 0, -0.02, -0.244, 0.032, 0.022, 0.018);
    for (const s of [-1, 1]) for (const k of [0, 1]) part(h, BOX, '#ffffff', s * 0.17, -0.035 - k * 0.035, -0.175, 0.13, 0.006, 0.006, 0, s * 0.35, s * (0.1 - k * 0.25));
  } else if (id === 'pooh') {
    skull.scale.set(0.215, 0.20, 0.205); h.add(skull);
    const fur = M('#f2bc38', 0.82), earIn = M('#d99b26', 0.85);
    for (const s of [-1, 1]) {
      part(h, SPH, fur, s * 0.168, 0.175, 0.02, 0.072, 0.072, 0.062);
      part(h, SPH, earIn, s * 0.164, 0.17, -0.025, 0.038, 0.038, 0.022);
    }
    // cute golden muzzle & warm dark nose
    part(h, SPH, '#f7cd58', 0, -0.045, -0.16, 0.092, 0.068, 0.075);
    part(h, SPH, '#2b190e', 0, -0.015, -0.232, 0.034, 0.024, 0.02);
  }
  return h;
}

export function makeRider(id) {
  const r = RIDERS.find((x) => x.id === id) || RIDERS[0];
  const root = new THREE.Group();
  const board = makeBoard(r);
  const body = new THREE.Group();
  const boardPivot = new THREE.Group(); boardPivot.add(board); root.add(boardPivot, body);
  const bean = id === 'bean', pooh = id === 'pooh';

  const mats = {
    zee: { skin: M('#d99a64', 0.65), sleeve: MT(clothTex('#268c3e', '#1a662b', '#38a852', 'cloth'), 0.85), fore: MT(clothTex('#268c3e', '#1a662b', '#38a852', 'cloth'), 0.85), pants: MT(clothTex('#556134', '#3d4723', '#697542', 'cargo'), 0.88), shin: MT(clothTex('#556134', '#3d4723', '#697542', 'cargo'), 0.88), shoe: ['#1c1e24', '#f2f2ee', '#1c1e24', true] },
    asmon: { skin: M('#eab795', 0.65), sleeve: MT(clothTex('#f2f1ec', '#d5d2c8', '#ffffff', 'cloth'), 0.84), fore: M('#eab795', 0.65), pants: MT(clothTex('#385278', '#253854', '#4a6894', 'denim'), 0.85), shin: MT(clothTex('#385278', '#253854', '#4a6894', 'denim'), 0.85), shoe: ['#282830', '#eae8e0', '#333', true] },
    pinco: { skin: M('#ff8fbe', 0.78), sleeve: MT(clothTex('#8b909a', '#686d78', '#a4a9b3', 'knit'), 0.88), fore: M('#ff8fbe', 0.78), pants: MT(clothTex('#7a7f8a', '#5a5f6a', '#9398a3', 'knit'), 0.88), shin: M('#ff8fbe', 0.78), shoe: ['#ff8fbe', '#e670a0', '#c23a6e', false] },
    pooh: { skin: M('#f2bc38', 0.8), sleeve: M('#d92b2b', 0.82), fore: M('#f2bc38', 0.8), pants: M('#f2bc38', 0.8), shin: M('#f2bc38', 0.8), shoe: ['#c93b2b', '#f4ead8', '#7a1f16', true] },
    bean: { skin: M('#7cc544', 0.7), sleeve: M('#7cc544', 0.7), fore: M('#7cc544', 0.7), pants: M('#58992e', 0.75), shin: M('#58992e', 0.75), shoe: ['#7a4a24', '#e8dec8', '#4a2a12', false] },
    kaise: { skin: M('#f2c6a4', 0.65), sleeve: MT(clothTex('#8f909c', '#6c6d78', '#a9aab5', 'cloth'), 0.85), fore: MT(clothTex('#8f909c', '#6c6d78', '#a9aab5', 'cloth'), 0.85), pants: MT(clothTex('#767682', '#575763', '#8c8c99', 'cloth'), 0.86), shin: MT(clothTex('#767682', '#575763', '#8c8c99', 'cloth'), 0.86), shoe: ['#e8e8ee', '#ffffff', '#b8b8c8', true] },
    bronny: { skin: M('#8a5535', 0.65), sleeve: M('#8a5535', 0.65), fore: M('#8a5535', 0.65), pants: M('#213d8c', 0.8), shin: M('#8a5535', 0.65), shoe: ['#ff7a1c', '#ffffff', '#213d8c', true] }
  }[id];

  const hips = new THREE.Group(), torso = new THREE.Group(), head = bean ? new THREE.Group() : makeHead(id);
  body.add(hips, torso, head);

  // Legs: Pooh has NO legs — floating shoes directly on the board!
  const legs = [0, 1].map(() => ({
    thigh: pooh ? null : seg(body, mats.pants, id === 'zee' ? 0.105 : 0.088, id === 'zee' ? 0.088 : 0.068),
    shin: pooh ? null : seg(body, mats.shin, id === 'zee' ? 0.085 : 0.066, id === 'zee' ? 0.066 : 0.052),
    foot: makeShoe(...mats.shoe)
  }));
  legs.forEach((l) => body.add(l.foot));

  // Arms: Mr Bean has NO arms!
  const arms = bean ? [] : [0, 1].map(() => ({
    up: seg(body, mats.sleeve, id === 'zee' ? 0.072 : 0.062, id === 'zee' ? 0.058 : 0.048),
    low: seg(body, mats.fore, id === 'zee' ? 0.056 : 0.048, id === 'zee' ? 0.044 : 0.038),
    hand: makeHand(mats.skin)
  }));
  arms.forEach((a) => body.add(a.hand));

  // Tail for Pinco (long curved pink panther tail)
  const tail = [];
  if (id === 'pinco') for (let i = 0; i < 20; i++) tail.push(part(body, SPH, '#ff8fbe', 0, 0, 0, 0.05 - i * 0.0007, 0.05 - i * 0.0007, 0.05 - i * 0.0007));

  if (!bean) {
    const slim = id === 'kaise' ? 0.88 : 1.0;
    const baggy = id === 'zee' ? 1.12 : (id === 'pooh' ? 1.18 : 1.0);
    const tMesh = new THREE.Mesh(makeTorsoGeo(slim, baggy), MT(torsoTex(id), 0.82));
    tMesh.castShadow = true; tMesh.receiveShadow = true;
    torso.add(tMesh);
    part(torso, CYL12, mats.skin, 0, 0.48, 0, 0.056, 0.08, 0.056);
    part(hips, SPH, mats.pants, 0, 0, 0, 0.165 * baggy, 0.11, 0.125 * baggy);

    if (id === 'zee') {
      // Prominent green hood resting behind neck/shoulders (unmistakable from behind!)
      const hMat = mats.sleeve;
      part(torso, SPH, hMat, 0, 0.42, 0.105, 0.165, 0.095, 0.115, 0.35, 0, 0);
      part(torso, SPH, '#165224', 0, 0.41, 0.095, 0.11, 0.06, 0.075);
      // 3D chunky cargo pockets on hips + silver wallet chain on right hip!
      for (const s of [-1, 1]) part(hips, BOX, '#48542a', s * 0.165, -0.06, 0.01, 0.05, 0.12, 0.11);
      const chain = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.009, 6, 16, Math.PI), M('#d8e0ea', 0.25, 0.85));
      chain.position.set(0.155, -0.02, 0.02); chain.rotation.set(0, Math.PI / 2, Math.PI); hips.add(chain);
    }
    if (id === 'pooh') {
      // Chubby golden bear belly peeking softly beneath the red shirt (NO money bag or pouch!)
      part(hips, SPH, '#f2bc38', 0, -0.02, -0.02, 0.21, 0.16, 0.185);
      part(hips, SPH, '#f2bc38', 0, 0.0, 0.16, 0.055, 0.055, 0.055); // cute bear tail
    }
    if (id === 'kaise') part(torso, SPH, '#7b7c87', 0, 0.42, 0.09, 0.135, 0.075, 0.085);
  } else {
    // Mr Bean: pea pod, ONE tooth, NO arms
    part(torso, SPH, '#7fd141', 0, 0.30, 0.02, 0.225, 0.50, 0.195);
    part(torso, CONE, '#4e9126', 0.05, 0.84, 0.02, 0.065, 0.20, 0.065, 0, 0, -0.45);
    for (let i = 0; i < 3; i++) part(torso, SPH, '#9ce35b', 0, 0.04 + i * 0.24, -0.095, 0.145, 0.14, 0.12);
    for (const s of [-1, 1]) part(torso, SPH, '#4e9126', s * 0.195, 0.26, 0.03, 0.052, 0.44, 0.125);
    const face = new THREE.Group(); face.position.set(0, 0.44, -0.185); torso.add(face);
    for (const s of [-1, 1]) {
      part(face, SPH, '#fff', s * 0.072, 0.08, -0.02, 0.042, 0.044, 0.03);
      part(face, SPH, '#1b1414', s * 0.072, 0.08, -0.045, 0.022, 0.025, 0.018);
    }
    part(face, SPH, '#3b1a14', 0, -0.045, -0.03, 0.085, 0.048, 0.02);
    part(face, BOX, '#ffffff', 0.012, -0.018, -0.052, 0.038, 0.038, 0.014); // single tooth
  }

  const v = () => new THREE.Vector3();
  const hipC = v(), chest = v(), knee = v(), elbow = v(), sh = v(), hipJ = v(), foot = v(), hand = v(), fwd = v(), right = v(), bend = v(), upv = v();

  function pose(p, t) {
    const yaw = p.yaw;
    fwd.set(Math.sin(yaw), 0, -Math.cos(yaw)); right.set(Math.cos(yaw), 0, Math.sin(yaw));
    const L = p.L, R = p.R;
    const footBase = Math.min(L[2], R[2]);
    const hipH = pooh ? 0.42 : p.hip;
    hipC.set((L[0] + R[0]) / 2 + p.lean * 0.55, DECK_Y + hipH + footBase * 0.8 - p.crouch * (pooh ? 0.65 : 1), (L[1] + R[1]) / 2);
    upv.set(p.lean * 0.9, 1, 0).addScaledVector(fwd, p.crouch * 0.85).normalize();
    hips.position.copy(hipC); hips.rotation.set(0, -yaw, 0);
    torso.position.copy(hipC);
    torso.quaternion.setFromUnitVectors(UP, upv).multiply(_qy.setFromAxisAngle(UP, -(bean ? yaw * 0.3 + p.head * 0.7 : yaw)));
    chest.copy(hipC).addScaledVector(upv, 0.35);
    head.position.copy(hipC).addScaledVector(upv, 0.66);
    head.rotation.set(0, -p.head, -p.lean * 0.28, 'YXZ');

    [L, R].forEach((f, i) => {
      const s = i ? 1 : -1, l = legs[i];
      foot.set(f[0], DECK_Y + f[2], f[1]);
      l.foot.position.copy(foot); l.foot.rotation.y = -f[3];
      if (!pooh) {
        foot.y += 0.085;
        hipJ.copy(hipC).addScaledVector(right, s * 0.092);
        bend.copy(fwd).addScaledVector(right, s * 0.35);
        ik(knee, hipJ, foot, 0.44, 0.44, bend);
        span(l.thigh, hipJ, knee); span(l.shin, knee, foot);
      }
    });
    arms.forEach((a, i) => {
      const s = i ? 1 : -1, h = i ? p.hr : p.hl;
      sh.copy(chest).addScaledVector(right, s * (id === 'zee' || id === 'asmon' ? 0.185 : 0.18)).addScaledVector(upv, 0.02);
      hand.copy(sh).addScaledVector(right, s * h[0]).addScaledVector(fwd, h[2]); hand.y += h[1];
      bend.copy(fwd).multiplyScalar(-0.6).addScaledVector(right, s * 0.5); bend.y -= 0.7;
      ik(elbow, sh, hand, 0.29, 0.29, bend);
      span(a.up, sh, elbow); span(a.low, elbow, hand);
      a.hand.position.copy(hand); a.hand.rotation.y = -yaw;
    });
    if (id === 'pinco') tail.forEach((m, i) => {
      const f = (i + 1) / tail.length;
      m.position.copy(hipC).addScaledVector(fwd, -0.12 - f * 0.44);
      m.position.x += Math.sin(t * 4 + f * 3) * 0.09 * f;
      m.position.y += -0.02 - Math.sin(f * 2.6) * 0.14 + f * f * 0.56;
    });
  }
  return { root, body, board, boardPivot, pose, id, info: r };
}
