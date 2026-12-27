import * as THREE from '../vendor/three.module.js';

/* ---------- route maths ---------- */
export const END = 1060;
export const PIER0 = 800, DECK_H = 2.6;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const cx = (d) => Math.sin(d / 70) * 2.6 * (1 - sm(650, 730, d)) - 58 * sm(690, 860, d);
export const gy = (d) => DECK_H * sm(PIER0 - 6, PIER0 + 30, d);
export const tangent = (d) => Math.atan2(cx(d + 1) - cx(d - 1), 2);
export const ZONES = [[0, 'z_skate'], [180, 'z_muscle'], [390, 'z_life'], [690, 'z_santa'], [800, 'z_pier']];

/* ---------- procedural Dreamcast-era textures ---------- */
function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const speckle = (g, w, h, n, cols, sz = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(rnd() * w, rnd() * h, sz, sz); } };

export function textSprite(text, fg, bg, w = 512, h = 128, border = '#fff') {
  return canvas(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = border; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
    let s = h * 0.56; g.font = '900 ' + s + 'px "Arial Black", Impact, sans-serif';
    while (g.measureText(text).width > w - 40) { s -= 3; g.font = '900 ' + s + 'px "Arial Black", Impact, sans-serif'; }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 9; g.strokeStyle = '#14122a'; g.strokeText(text, w / 2, h / 2 + 3);
    g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 3);
  });
}

/* Detailed Strand concrete: cracks, stains, expansion joints, tire & urethane scuffs */
const pathTex = () => canvas(512, 1024, (g, w, h) => {
  g.fillStyle = '#bab3a6'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 8000, ['#a9a194', '#ccc5b8', '#989083', '#d8d2c6'], 2);
  // weathered oil / salt / coffee stains
  for (let i = 0; i < 16; i++) {
    const gr = g.createRadialGradient(rnd() * w, rnd() * h, 4, rnd() * w, rnd() * h, 30 + rnd() * 55);
    gr.addColorStop(0, 'rgba(65,55,44,0.16)'); gr.addColorStop(1, 'rgba(65,55,44,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
  // expansion joints with beveled edge shadow
  for (let y = 0; y < h; y += 256) {
    g.fillStyle = '#6f685d'; g.fillRect(0, y, w, 5);
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(0, y + 5, w, 2);
  }
  // hairline concrete cracks
  g.strokeStyle = 'rgba(55,48,40,0.45)'; g.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    let x = 40 + rnd() * (w - 80), y = rnd() * h;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 44; y += 14 + rnd() * 26; g.lineTo(x, y); }
    g.stroke();
  }
  // urethane & bike tire carve marks
  g.strokeStyle = 'rgba(42,36,32,0.15)'; g.lineWidth = 4;
  for (let i = 0; i < 10; i++) {
    const x = 60 + rnd() * (w - 120), y = rnd() * h;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 30, y + 70, x - 30, y + 140, x + 10, y + 210); g.stroke();
  }
  // painted crisp edge lines & double yellow center dashes
  g.fillStyle = '#f5f2e8'; g.fillRect(18, 0, 12, h); g.fillRect(w - 30, 0, 12, h);
  g.fillStyle = '#ffc11a';
  for (let y = 32; y < h; y += 256) { g.fillRect(w / 2 - 14, y, 9, 154); g.fillRect(w / 2 + 5, y, 9, 154); }
  // skater stencil & lane arrow
  g.strokeStyle = '#f5f2e8'; g.fillStyle = '#f5f2e8'; g.lineWidth = 10; g.lineCap = 'round';
  g.save(); g.translate(384, 340);
  g.beginPath(); g.arc(0, -70, 17, 0, 7); g.fill();
  g.beginPath(); g.moveTo(0, -48); g.lineTo(-6, 6); g.lineTo(-34, 50); g.moveTo(-6, 6); g.lineTo(30, 46); g.moveTo(-40, -22); g.lineTo(0, -36); g.lineTo(40, -16); g.stroke();
  g.fillRect(-52, 62, 104, 9); for (const x of [-30, 30]) { g.beginPath(); g.arc(x, 80, 9, 0, 7); g.fill(); }
  g.restore();
  g.beginPath(); g.moveTo(128, 690); g.lineTo(175, 760); g.lineTo(145, 760); g.lineTo(145, 850); g.lineTo(111, 850); g.lineTo(111, 760); g.lineTo(81, 760); g.closePath(); g.fill();
});

/* Weathered pier planks with wood grain, gaps & nail heads */
const plankTex = () => canvas(512, 512, (g, w, h) => {
  const cols = ['#ae7945', '#9c683a', '#ba8652', '#8f5f35', '#a5713f'];
  for (let y = 0, i = 0; y < h; y += 32, i++) {
    g.fillStyle = cols[(i * 3) % 5]; g.fillRect(0, y, w, 32);
    g.strokeStyle = 'rgba(70,40,18,0.18)'; g.lineWidth = 2;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(0, y + 7 + k * 9); g.bezierCurveTo(w * 0.3, y + 5 + k * 9, w * 0.7, y + 10 + k * 9, w, y + 7 + k * 9); g.stroke(); }
    g.fillStyle = '#4c301a'; g.fillRect(0, y, w, 3); g.fillRect((i * 173) % w, y, 3, 32);
    g.fillStyle = '#312013'; for (const x of [16, w - 20, ((i * 173) % w) + 8]) g.fillRect(x, y + 13, 5, 5);
  }
  speckle(g, w, h, 2400, ['#7f502a', '#cca06e'], 2);
  g.fillStyle = '#ffd23c'; for (let y = 30; y < h; y += 170) g.fillRect(w / 2 - 6, y, 12, 92);
});

/* Golden beach sand with wind ripples & footprints */
const sandTex = () => canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#edd092'; g.fillRect(0, 0, w, h);
  // wind ripples
  for (let y = 0; y < h; y += 18) {
    g.strokeStyle = y % 36 === 0 ? 'rgba(186,142,74,0.22)' : 'rgba(255,244,210,0.26)';
    g.lineWidth = 5; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= w; x += 64) g.quadraticCurveTo(x + 32, y + (x % 128 ? 5 : -5), x + 64, y);
    g.stroke();
  }
  speckle(g, w, h, 5000, ['#dfba72', '#fae2aa', '#cfa662'], 2);
  // beach footprints
  g.fillStyle = 'rgba(155,112,56,0.25)';
  for (let i = 0; i < 24; i++) {
    const x = rnd() * w, y = rnd() * h, a = rnd() * 3;
    g.save(); g.translate(x, y); g.rotate(a);
    g.beginPath(); g.ellipse(0, 0, 5, 11, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(9, 14, 5, 11, 0, 0, 7); g.fill(); g.restore();
  }
});

/* Ringed fibrous palm bark texture */
const barkTex = () => canvas(128, 256, (g, w, h) => {
  g.fillStyle = '#8b623d'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) {
    g.fillStyle = y % 32 === 0 ? '#6e4a2c' : '#a4784d'; g.fillRect(0, y, w, 6);
    g.fillStyle = 'rgba(30,18,8,0.35)'; g.fillRect(0, y + 6, w, 2);
  }
  speckle(g, w, h, 900, ['#5a3a20', '#b88a5e'], 2);
});

/* Detailed architectural facade texture for houses & shops (stucco, windows with reflections, trim) */
function facadeTex(wallCol, trimCol, style) {
  return canvas(256, 256, (g, w, h) => {
    g.fillStyle = wallCol; g.fillRect(0, 0, w, h);
    if (style === 'clapboard') {
      for (let y = 0; y < h; y += 14) { g.fillStyle = 'rgba(0,0,0,0.1)'; g.fillRect(0, y, w, 2); }
    } else if (style === 'brick') {
      g.fillStyle = 'rgba(0,0,0,0.14)';
      for (let y = 0; y < h; y += 16) { g.fillRect(0, y, w, 2); for (let x = (y % 32 ? 0 : 16); x < w; x += 32) g.fillRect(x, y, 2, 16); }
    } else {
      speckle(g, w, h, 1800, ['rgba(255,255,255,0.08)', 'rgba(0,0,0,0.07)'], 2);
    }
    // cornice & base trim
    g.fillStyle = trimCol; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 18, w, 18);
    // upper windows with glass reflection & mullions
    for (const wx of [34, 152]) {
      g.fillStyle = trimCol; g.fillRect(wx - 6, 40, 72, 74);
      const wg = g.createLinearGradient(wx, 46, wx + 60, 108);
      wg.addColorStop(0, '#4fa8d8'); wg.addColorStop(0.5, '#1d4d78'); wg.addColorStop(1, '#102740');
      g.fillStyle = wg; g.fillRect(wx, 46, 60, 62);
      g.strokeStyle = 'rgba(255,255,255,0.38)'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(wx + 8, 98); g.lineTo(wx + 44, 52); g.stroke();
      g.fillStyle = trimCol; g.fillRect(wx + 28, 46, 4, 62); g.fillRect(wx, 75, 60, 4);
    }
    // lower storefront glass or doorway
    g.fillStyle = '#241e33'; g.fillRect(26, 148, 204, 90);
    g.fillStyle = 'rgba(255,220,145,0.22)'; g.fillRect(34, 156, 188, 74);
    g.strokeStyle = trimCol; g.lineWidth = 5; g.strokeRect(26, 148, 204, 90);
    g.fillStyle = trimCol; g.fillRect(126, 148, 5, 90);
  });
}

function graffiti(word, a, b, c) {
  return canvas(512, 160, (g, w, h) => {
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    // concrete wall grain behind paint
    speckle(g, w, h, 1400, ['rgba(0,0,0,0.12)', 'rgba(255,255,255,0.08)'], 2);
    for (let i = 0; i < 20; i++) { g.fillStyle = [b, c, '#2ee6d6', '#ff4fa0', '#ffe53b'][i % 5]; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 14 + rnd() * 52, 10 + rnd() * 32, rnd() * 3, 0, 7); g.fill(); }
    g.save(); g.translate(w / 2, h / 2); g.rotate(-0.04); g.transform(1, 0, -0.18, 1, 0, 0);
    let s = 104; g.font = '900 ' + s + 'px "Arial Black", Impact'; while (g.measureText(word).width > w - 60) g.font = '900 ' + (s -= 4) + 'px "Arial Black", Impact';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = '#141028'; g.strokeText(word, 0, 0);
    g.lineWidth = 10; g.strokeStyle = '#fff'; g.strokeText(word, 0, 0);
    const gr = g.createLinearGradient(0, -50, 0, 50); gr.addColorStop(0, c); gr.addColorStop(1, b);
    g.fillStyle = gr; g.fillText(word, 0, 0); g.restore();
  });
}

/* ---------- merged vertex-colour geometry builder ---------- */
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
const G = {
  box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 8), cone: new THREE.ConeGeometry(0.5, 1, 8),
  sph: new THREE.IcosahedronGeometry(0.5, 1), roof: new THREE.CylinderGeometry(0.577, 0.577, 1, 3)
};
export class Batch {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(geo, color, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    _m.compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    let g = (typeof geo === 'string' ? G[geo] : geo); g = g.index ? g.toNonIndexed() : g.clone();
    g.applyMatrix4(_m); _c.set(color);
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) { this.p.push(p[i], p[i + 1], p[i + 2]); this.n.push(n[i], n[i + 1], n[i + 2]); this.c.push(_c.r, _c.g, _c.b); }
    g.dispose(); return this;
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat || new THREE.MeshLambertMaterial({ vertexColors: true }));
    m.receiveShadow = true; return m;
  }
}

/* ---------- Ambient & dynamic Strand crowd actors ---------- */
function makeNpcMesh(kind, shirtCol, pantsCol) {
  const g = new THREE.Group();
  const M = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78 });
  const skin = M(['#e8b892', '#c88c60', '#8d5a3c', '#f0c8a4'][(rnd() * 4) | 0]);
  const shirt = M(shirtCol), pants = M(pantsCol), hair = M(['#221a16', '#5a3a1e', '#c89a42', '#141218'][(rnd() * 4) | 0]);
  const add = (geo, mat, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m;
  };
  const legL = add(G.cyl, pants, -0.11, 0.42, 0, 0.16, 0.76, 0.16);
  const legR = add(G.cyl, pants, 0.11, 0.42, 0, 0.16, 0.76, 0.16);
  add(G.box, shirt, 0, 1.06, 0, 0.44, 0.56, 0.28);
  add(G.sph, skin, 0, 1.54, 0, 0.34, 0.38, 0.34);
  add(G.sph, hair, 0, 1.66, 0.03, 0.37, 0.24, 0.36);
  const armL = add(G.cyl, skin, -0.3, 1.04, 0, 0.12, 0.54, 0.12, 0, 0, -0.2);
  const armR = add(G.cyl, skin, 0.3, 1.04, 0, 0.12, 0.54, 0.12, 0, 0, 0.2);
  g.userData = { legL, legR, armL, armR, kind };

  if (kind === 'cyclist') {
    const frame = M(['#e63946', '#1d9bf0', '#ffb703', '#2ec4b6'][(rnd() * 4) | 0]);
    const tire = M('#1f2229');
    for (const z of [-0.62, 0.62]) {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 16), tire);
      w.position.set(0, 0.34, z); w.rotation.y = Math.PI / 2; g.add(w);
    }
    add(G.box, frame, 0, 0.55, 0, 0.07, 0.08, 1.25);
    add(G.cyl, frame, 0, 0.78, -0.5, 0.06, 0.62, 0.06, 0.22, 0, 0);
    add(G.box, M('#ddd'), 0, 1.04, -0.52, 0.68, 0.05, 0.05);
    armL.position.set(-0.26, 1.06, -0.26); armL.rotation.x = 0.85;
    armR.position.set(0.26, 1.06, -0.26); armR.rotation.x = 0.85;
  } else if (kind === 'skater') {
    add(G.box, M('#d49a56'), 0, 0.09, 0, 0.26, 0.04, 0.96);
    for (const z of [-0.32, 0.32]) add(G.cyl, M('#ff4fa0'), 0, 0.045, z, 0.09, 0.30, 0.09, 0, 0, Math.PI / 2);
  } else if (kind === 'blader') {
    for (const x of [-0.11, 0.11]) add(G.box, M('#2ee6ff'), x, 0.06, 0, 0.11, 0.11, 0.34);
  } else if (kind === 'dogwalker') {
    const dog = new THREE.Group(); dog.position.set(0.75, 0, -0.5);
    const fur = M(['#c98a4b', '#4a3220', '#e8d8c0'][(rnd() * 3) | 0]);
    const da = (geo, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, fur); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; dog.add(m); return m; };
    da(G.box, 0, 0.32, 0, 0.24, 0.24, 0.52); da(G.sph, 0, 0.48, -0.28, 0.24, 0.22, 0.26);
    for (const [x, z] of [[-0.09, -0.18], [0.09, -0.18], [-0.09, 0.18], [0.09, 0.18]]) da(G.cyl, x, 0.14, z, 0.07, 0.28, 0.07);
    const tail = da(G.cyl, 0, 0.44, 0.28, 0.05, 0.22, 0.05); tail.rotation.x = -0.6;
    g.add(dog); g.userData.dog = dog; g.userData.dogTail = tail;
    add(G.box, M('#e63946'), 0.48, 0.65, -0.25, 0.025, 0.025, 0.85, 0.4, -0.7, 0);
  } else if (kind === 'performer') {
    // street guitarist / juggler with bright props!
    const balls = [];
    for (let i = 0; i < 3; i++) {
      const b = add(G.sph, M(['#ff4fa0', '#ffe02b', '#2ee6ff'][i]), 0, 1.8, -0.35, 0.16, 0.16, 0.16);
      balls.push(b);
    }
    g.userData.balls = balls;
  }
  return g;
}

/* ---------- the world ---------- */
export function buildWorld(scene) {
  seed = 11;
  const anim = [];
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0.02 });
  const chunks = new Map();
  const B = (d) => { const k = Math.floor((d + 100) / 70); if (!chunks.has(k)) chunks.set(k, new Batch()); return chunks.get(k); };
  const flat = (tex, rough = 0.88) => new THREE.MeshStandardMaterial({ map: tex, roughness: rough, metalness: 0.02, side: THREE.DoubleSide });
  const sign = (tex, w, h, x, y, d, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); m.position.set(x, y, -d); m.rotation.y = ry; scene.add(m); return m; };

  // Strand concrete + Pier wooden plank ribbons
  function ribbon(d0, d1, half, yOff, tex, vLen, off = 0) {
    const pos = [], uv = [], idx = [], nor = [];
    const n = Math.ceil((d1 - d0) / 2);
    for (let i = 0; i <= n; i++) {
      const d = d0 + (d1 - d0) * i / n, a = tangent(d), ox = Math.cos(a), oz = Math.sin(a);
      for (const s of [-1, 1]) { pos.push(cx(d) + (s * half + off) * ox, gy(d) + yOff, -d + (s * half + off) * oz); uv.push(s < 0 ? 0 : 1, d / vLen); nor.push(0, 1, 0); }
      if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    tex.wrapT = THREE.RepeatWrapping;
    const m = new THREE.Mesh(g, flat(tex, 0.9)); m.receiveShadow = true; scene.add(m); return m;
  }
  ribbon(-80, PIER0, 4.6, 0.08, pathTex(), 14);
  ribbon(PIER0, END + 160, 5.2, 0.02, plankTex(), 8);

  // Textured beach sand (west) and town ground (east)
  const sand = sandTex(); sand.wrapS = sand.wrapT = THREE.RepeatWrapping; sand.repeat.set(20, 300);
  const beach = new THREE.Mesh(new THREE.PlaneGeometry(130, 2100), new THREE.MeshStandardMaterial({ map: sand, roughness: 0.95 }));
  beach.rotation.x = -Math.PI / 2; beach.position.set(19, -0.03, -900); beach.receiveShadow = true; scene.add(beach);
  const town = new THREE.Mesh(new THREE.PlaneGeometry(400, 2100), new THREE.MeshStandardMaterial({ color: '#c8a67c', roughness: 0.95 }));
  town.rotation.x = -Math.PI / 2; town.position.set(284, -0.03, -900); scene.add(town);

  // Animated Pacific Ocean with rolling swells, foam lines & golden-hour specular glints
  const uni = { t: { value: 0 }, sunDir: { value: new THREE.Vector3(-0.27, 0.17, -0.95).normalize() } };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 2600, 84, 300), new THREE.ShaderMaterial({
    uniforms: uni, fog: false,
    vertexShader: 'uniform float t; varying vec3 w; varying vec3 nrm; void main(){ vec3 p=position; vec4 wp=modelMatrix*vec4(p,1.); float h1=sin(wp.x*.28+t*1.8)*.18+sin(wp.z*.19+t*1.15)*.14; wp.y+=h1; w=wp.xyz; float dx=cos(wp.x*.28+t*1.8)*.08; float dz=cos(wp.z*.19+t*1.15)*.06; nrm=normalize(vec3(-dx,1.,-dz)); gl_Position=projectionMatrix*viewMatrix*wp; }',
    fragmentShader: 'uniform float t; uniform vec3 sunDir; varying vec3 w; varying vec3 nrm; void main(){ float e=-26.-w.x+sin(w.z*.07+t*.65)*1.8; vec3 deep=vec3(.02,.29,.58), shal=vec3(.07,.78,.76); vec3 c=mix(shal,deep,smoothstep(0.,62.,e)); float wave=sin(w.x*.55+t*2.1+sin(w.z*.09)*3.); c+=smoothstep(.90,1.,wave)*.24*smoothstep(95.,4.,e); float foam=smoothstep(3.6,0.,e)+smoothstep(.76,1.,sin(e*.95+t*2.3))*smoothstep(18.,3.,e)*.85; c=mix(c,vec3(.98,.99,1.),clamp(foam,0.,1.)); vec3 V=normalize(cameraPosition-w); vec3 H=normalize(sunDir+V); float spec=pow(max(dot(nrm,H),0.),64.)*1.2; float sparkle=step(.975,sin(w.x*2.1+t*3.2)*sin(w.z*1.7-t*2.4))*smoothstep(180.,8.,length(w-cameraPosition)); c+=vec3(1.,.86,.58)*(spec+sparkle*.65); float far=smoothstep(150.,520.,length(w-cameraPosition)); c=mix(c,vec3(.98,.77,.60),far); gl_FragColor=vec4(c,1.); }'
  }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(-376, -0.22, -900); scene.add(sea);

  /* Textured Palm Trees (curved fibrous trunks + swaying shaded fronds) */
  const bark = barkTex(); bark.wrapS = bark.wrapT = THREE.RepeatWrapping; bark.repeat.set(1, 3);
  const barkMat = new THREE.MeshStandardMaterial({ map: bark, roughness: 0.92 });
  const trunkGeos = [0, 1, 2].map((k) => {
    const lean = (k - 1) * 1.1;
    const pts = []; for (let i = 0; i <= 7; i++) { const f = i / 7; pts.push(new THREE.Vector3(lean * f * f, f * 7.5, 0)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const g = new THREE.TubeGeometry(curve, 10, 0.21, 7, false);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const f = pos.getY(i) / 7.5; const sc = 1.15 - f * 0.45; pos.setX(i, (pos.getX(i) - lean * f * f) * sc + lean * f * f); pos.setZ(i, pos.getZ(i) * sc); }
    g.computeVertexNormals(); return { g, lean };
  });
  const frondGeo = (() => {
    const s = []; const N = 6;
    const pt = (i, side) => { const f = i / N, w = Math.sin(Math.PI * Math.min(0.95, f + 0.06)) * (i % 2 ? 0.36 : 0.58); return [side * w, f * 1.15 - f * f * 1.75, f * 3.1]; };
    for (let i = 0; i < N; i++) for (const side of [-1, 1]) {
      const a = pt(i, side), b = pt(i + 1, side), c = [0, (i / N) * 1.15 - (i / N) ** 2 * 1.75 + 0.08, (i / N) * 3.1], e = [0, ((i + 1) / N) * 1.15 - ((i + 1) / N) ** 2 * 1.75 + 0.08, ((i + 1) / N) * 3.1];
      const t = side < 0 ? [c, a, e, a, b, e] : [a, c, b, c, e, b]; for (const v of t) s.push(...v);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(s, 3)); g.computeVertexNormals(); return g;
  })();
  const crownMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: THREE.DoubleSide });
  const crownGeos = [0, 1, 2].map(() => {
    const b = new Batch();
    for (let i = 0; i < 10; i++) b.add(frondGeo, ['#2d9a3e', '#44ba4c', '#237c34'][i % 3], 0, 0, 0, 1, 1, 1, -rnd() * 0.3, i / 10 * 6.283 + rnd() * 0.35, 0);
    b.add('sph', '#6f4b23', 0, -0.1, 0, 0.62, 0.62, 0.62); return b.mesh(crownMat).geometry;
  });
  function palm(x, d, h = 7.5) {
    const k = (rnd() * 3) | 0, sc = h / 7.5;
    const tr = new THREE.Mesh(trunkGeos[k].g, barkMat);
    tr.position.set(x, 0, -d); tr.scale.set(sc, sc, sc); tr.castShadow = true; scene.add(tr);
    const c = new THREE.Mesh(crownGeos[(rnd() * 3) | 0], crownMat);
    c.position.set(x + trunkGeos[k].lean * sc, h, -d); c.scale.setScalar(0.9 + sc * 0.12);
    const ph = rnd() * 6; scene.add(c);
    anim.push((t) => { c.rotation.z = Math.sin(t * 1.3 + ph) * 0.06; c.rotation.x = Math.sin(t * 0.9 + ph) * 0.05; });
  }

  /* Lifeguard towers, umbrellas, volleyball, textured houses & storefronts with balconies/awnings */
  function tower(x, d, num) {
    const b = B(d);
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add('cyl', '#e9eef2', x + i * 1.1, 1, -d + j * 1.1, 0.18, 2.1, 0.18, j * 0.1, 0, -i * 0.1);
    b.add('box', '#dfe7ee', x, 2.1, -d, 3.5, 0.22, 3.5).add('box', '#2e9ee0', x, 3.1, -d, 2.55, 1.85, 2.45).add('box', '#fff', x, 4.14, -d, 3.4, 0.22, 3.4).add('box', '#2e9ee0', x, 4.32, -d, 2.65, 0.18, 2.65)
      .add('box', '#132e4d', x + 1.29, 3.3, -d, 0.05, 0.72, 1.75).add('box', '#132e4d', x, 3.3, -d + 1.24, 1.65, 0.72, 0.05)
      .add('box', '#c9d3dc', x + 2.75, 1.05, -d, 3.25, 0.12, 1.05, 0, 0, -0.68).add('box', '#ff4438', x - 1.42, 3.0, -d + 1.26, 0.22, 0.92, 0.14);
    sign(textSprite(String(num), '#fff', '#146cb8', 128, 96), 0.92, 0.68, x, 2.62, d - 1.26);
  }
  function umbrella(x, d) {
    const b = B(d), c = ['#ff5b4d', '#ffd23f', '#2fd0c8', '#ff7ac0', '#4f7bff'][(rnd() * 5) | 0];
    b.add('cyl', '#eee', x, 0.92, -d, 0.08, 1.84, 0.08).add('cone', c, x, 1.94, -d, 2.35, 0.56, 2.35).add('cone', '#fff', x, 2.08, -d, 1.0, 0.3, 1.0).add('box', c, x + 1.05, 0.04, -d + 0.4, 0.92, 0.05, 1.92, 0, rnd(), 0);
  }
  function person(x, d, shirt, y = 0) {
    const b = B(d), skin = ['#f0c39a', '#c98d62', '#8d5a3c'][(rnd() * 3) | 0];
    b.add('cyl', '#33405e', x - 0.13, y + 0.4, -d, 0.2, 0.8, 0.2).add('cyl', '#33405e', x + 0.13, y + 0.4, -d, 0.2, 0.8, 0.2).add('cyl', shirt, x, y + 1.1, -d, 0.55, 0.65, 0.4).add('sph', skin, x, y + 1.66, -d, 0.42, 0.45, 0.42).add('sph', '#3a2416', x, y + 1.78, -d, 0.45, 0.3, 0.45).add('cyl', skin, x - 0.38, y + 1.12, -d, 0.13, 0.65, 0.13, 0, 0, -0.35).add('cyl', skin, x + 0.38, y + 1.12, -d, 0.13, 0.65, 0.13, 0, 0, 0.35);
  }
  function volleyball(x, d) {
    const b = B(d); for (const s of [-4, 4]) b.add('cyl', '#f2f2f2', x, 1.3, -d + s, 0.14, 2.6, 0.14);
    b.add('box', '#fff', x, 2.5, -d, 0.05, 0.1, 8).add('box', '#fff', x, 1.6, -d, 0.05, 0.06, 8);
    for (let i = -4; i <= 4; i += 0.5) b.add('box', '#e8e8e8', x, 2.05, -d + i, 0.02, 0.9, 0.025);
    b.add('sph', '#ffe14a', x + 1.5, 3, -d + 1, 0.35, 0.35, 0.35); person(x - 2.2, d - 2, '#ff6a3d'); person(x + 2.2, d + 2, '#2fc6a8');
  }

  const PASTEL = ['#f0937a', '#f2c86b', '#76cfc4', '#8eb4eb', '#e899c2', '#b3d97c', '#f2e4cc'];
  const facadeMats = [
    flat(facadeTex('#f0937a', '#fff6e8', 'stucco')), flat(facadeTex('#f2c86b', '#ffffff', 'clapboard')),
    flat(facadeTex('#76cfc4', '#fffaf0', 'stucco')), flat(facadeTex('#8eb4eb', '#ffffff', 'clapboard')),
    flat(facadeTex('#d98472', '#f4ead8', 'brick')), flat(facadeTex('#f2e4cc', '#3b6a94', 'stucco'))
  ];
  const SHOPS = ['SUNSET SHADES', 'TACO TIDE', 'BOARD SHACK', 'LANZA SURF CO', 'HONEY SCOOPS', 'PALM READS', 'WAVE TEES', 'VENICE SKATES'];
  const shopTex = SHOPS.map((s, i) => textSprite(s, ['#ffe14a', '#fff', '#8ffcff'][i % 3], ['#e0465a', '#146c8c', '#7a3fb0', '#1c8a55'][i % 4]));

  function house(x, d, idx) {
    const b = B(d), h = 4.4 + rnd() * 3.2, w = 6.6 + rnd() * 2.4;
    const fm = facadeMats[idx % facadeMats.length];
    const body = new THREE.Mesh(new THREE.BoxGeometry(6.2, h, w), fm);
    body.position.set(x, h / 2, -d); body.castShadow = true; body.receiveShadow = true; scene.add(body);
    b.add('roof', ['#b84c35', '#425e82', '#7a4f38'][idx % 3], x, h + 1.0, -d, 6.5, w + 0.6, 2.3, -Math.PI / 2, 0, 0);
    // balcony with railing on upper floor
    b.add('box', '#ece6da', x - 3.6, h * 0.52, -d, 1.1, 0.16, w * 0.72)
     .add('box', '#2a3342', x - 4.1, h * 0.52 + 0.48, -d, 0.08, 0.08, w * 0.72);
    for (let k = -2; k <= 2; k++) b.add('box', '#2a3342', x - 4.1, h * 0.52 + 0.25, -d + k * (w * 0.16), 0.06, 0.48, 0.06);
  }

  function shop(x, d, i) {
    const b = B(d), h = 4.6 + (i % 3) * 0.8;
    const body = new THREE.Mesh(new THREE.BoxGeometry(5.4, h, 8.8), facadeMats[(i + 2) % facadeMats.length]);
    body.position.set(x, h / 2, -d); body.castShadow = true; body.receiveShadow = true; scene.add(body);
    b.add('box', '#fff', x, h + 0.18, -d, 5.7, 0.34, 9.1);
    for (let k = 0; k < 8; k++) b.add('box', k % 2 ? '#fff' : ['#ff4f6d', '#1fb5b0', '#ff9f1c'][i % 3], x - 3.3, 2.65, -d - 3.5 + k, 1.4, 0.12, 1.0, 0, 0, 0.32);
    sign(shopTex[i % 8], 7.2, 1.25, x - 2.8, 3.65, d, -Math.PI / 2);
  }

  /* Iconic overhead arch signs (original wording & Dreamcast-crisp design) */
  function veniceArch(d) {
    const x = cx(d), y = gy(d), b = B(d);
    for (const s of [-6.0, 6.0]) {
      b.add('cyl', '#2c3d59', x + s, y + 3.8, -d, 0.36, 7.6, 0.36)
       .add('cyl', '#ff7a2a', x + s, y + 0.5, -d, 0.56, 1.0, 0.56);
    }
    const t = canvas(1024, 300, (g) => {
      g.strokeStyle = '#2c3d59'; g.lineWidth = 18;
      g.beginPath(); g.moveTo(40, 220); g.quadraticCurveTo(512, 20, 984, 220); g.stroke();
      g.strokeStyle = '#ffd23f'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(40, 232); g.quadraticCurveTo(512, 34, 984, 232); g.stroke();
      // hanging neon-style VENICE letters
      const word = 'VENICE';
      g.font = '900 112px "Arial Black", Impact'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 0; i < word.length; i++) {
        const lx = 175 + i * 135;
        g.fillStyle = '#182442'; g.fillRect(lx - 48, 128, 96, 118);
        g.strokeStyle = '#ffd23f'; g.lineWidth = 6; g.strokeRect(lx - 48, 128, 96, 118);
        g.fillStyle = '#fff5d6'; g.fillText(word[i], lx, 190);
      }
      g.fillStyle = '#ff4f7a'; g.fillRect(312, 250, 400, 40);
      g.fillStyle = '#fff'; g.font = '900 26px "Arial Black", sans-serif'; g.fillText('STRAND BOARDWALK', 512, 272);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 3.7), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.2, side: THREE.DoubleSide }));
    m.position.set(x, y + 6.9, -d); m.rotation.y = -tangent(d); scene.add(m);
  }

  function pierArch(d) {
    const x = cx(d), y = gy(d), b = B(d);
    for (const s of [-5.8, 5.8]) {
      b.add('cyl', '#1f4f78', x + s, y + 3.0, -d, 0.52, 6.0, 0.52)
       .add('box', '#fff6dc', x + s, y + 6.05, -d, 0.72, 0.24, 0.72);
    }
    const t = canvas(1024, 420, (g) => {
      g.lineCap = 'round';
      const arc = (col, lw, r) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.ellipse(512, 396, r, r * 0.66, 0, Math.PI, 2 * Math.PI); g.stroke(); };
      arc('#1f4f78', 156, 424); arc('#fff6dc', 120, 424);
      const word = 'SANTA MONICA', R = 424;
      g.fillStyle = '#d6322b'; g.font = '900 72px "Arial Black", Impact'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 0; i < word.length; i++) {
        const a = Math.PI * (1.16 + 0.68 * i / (word.length - 1)), X = 512 + Math.cos(a) * R, Y = 396 + Math.sin(a) * R * 0.66;
        g.save(); g.translate(X, Y); g.rotate(Math.atan2(Math.cos(a) * 0.66, -Math.sin(a))); g.fillText(word[i], 0, 0); g.restore();
      }
      g.fillStyle = '#144c6b'; g.fillRect(262, 270, 500, 126);
      g.strokeStyle = '#ffd23f'; g.lineWidth = 10; g.strokeRect(267, 275, 490, 116);
      g.fillStyle = '#ffd23f'; g.font = '900 68px "Arial Black", Impact'; g.fillText('OCEAN PIER', 512, 336);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 5.4), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide }));
    m.position.set(x, y + 6.4, -d); m.rotation.y = -tangent(d); scene.add(m);
  }

  // Distant Malibu hills & warm skyline
  const hills = new Batch();
  for (let i = 0; i < 26; i++) hills.add('cone', ['#8c6e9e', '#a97e96', '#7a6694'][i % 3], -90 + i * 17 + rnd() * 9, 0, -1500 - rnd() * 80, 70 + rnd() * 70, 30 + rnd() * 55, 40);
  for (let i = 0; i < 50; i++) hills.add('box', ['#d99a8a', '#b98aa4', '#e8b88a'][i % 3], 60 + rnd() * 70, 0, -i * 24, 9, 8 + rnd() * 18, 10);
  const hm = hills.mesh(new THREE.MeshBasicMaterial({ vertexColors: true })); scene.add(hm);

  // Continuous palms & concrete curb
  for (let d = -40; d < 790; d += 12) { palm(cx(d) + 6.1 + rnd() * 1.4, d, 6.5 + rnd() * 3.0); if (rnd() < 0.55) palm(cx(d) - 7.5 - rnd() * 5, d + 5, 5.8 + rnd() * 2.8); }
  for (let d = -40; d < 780; d += 6) B(d).add('box', '#d6c6a8', cx(d) + 4.95, 0.12, -d, 0.30, 0.24, 5.5, 0, -tangent(d), 0);

  // VENICE SKATEPARK + VENICE ARCH SIGN
  veniceArch(66);
  const tags = [graffiti('VENICE', '#3b2a6b', '#ff5c8a', '#ffd23f'), graffiti('STRAND', '#0e6b74', '#ff8a2a', '#fff36b'), graffiti('DANCE', '#8a2350', '#27d3ff', '#c8ff5a'), graffiti('FLOW', '#1d3f8f', '#2fe08a', '#ffffff'), graffiti('ZEE', '#b8481e', '#8c4bff', '#ffe14a')];
  let ti = 0;
  for (let d = 6; d < 180; d += 16) { const x = cx(d) + 9.2; B(d).add('box', '#cfc8bc', x + 0.3, 1.5, -d, 0.5, 3, 9); sign(tags[ti++ % 5], 9, 2.8, x, 1.5, d, -Math.PI / 2); }
  const qp = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(3, 0); s.lineTo(3, 2); s.quadraticCurveTo(2.6, 0.1, 0, 0); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 8 }); })();
  for (let d = 20; d < 170; d += 38) { B(d).add(qp, '#9fb0c0', cx(d) - 12, 0, -d - 3, 1, 1, 6, 0, Math.PI, 0).add(qp, '#b7c3cf', cx(d) - 20, 0, -d + 3, 1, 1, 6).add('cyl', '#ff9f1c', cx(d) - 15, 2.02, -d, 0.12, 6, 0.12, Math.PI / 2, 0, 0).add('box', '#8d99a6', cx(d) - 16, 0.05, -d, 9, 0.1, 9); person(cx(d) - 16.5, d, '#ffd23f'); person(cx(d) + 7.3, d + 9, '#ff4f6d'); }
  sign(textSprite('VENICE SKATEPARK', '#ffe14a', '#20305e'), 7, 1.75, cx(38) - 9, 4.2, 38, 0.35);
  B(38).add('cyl', '#555', cx(38) - 12, 1.7, -38.1, 0.2, 3.4, 0.2).add('cyl', '#555', cx(38) - 6, 1.7, -38.1, 0.2, 3.4, 0.2);

  // MUSCLE BEACH + detailed storefronts
  for (let d = 190, i = 0; d < 390; d += 11, i++) shop(cx(d) + 11.6, d, i);
  for (let d = 196; d < 372; d += 22) {
    const x = cx(d) - 10.5, b = B(d), col = ['#2a6ae0', '#e23b3b', '#f2b51d'][(d / 22 | 0) % 3];
    b.add('box', '#3c4658', x, 0.06, -d, 8, 0.12, 9);
    for (const s of [-2.5, 0, 2.5]) b.add('cyl', col, x + 2.5, 1.6, -d + s, 0.16, 3.2, 0.16);
    b.add('cyl', '#d7dde4', x + 2.5, 3.15, -d, 0.1, 5.2, 0.1, Math.PI / 2, 0, 0).add('cyl', '#222', x - 0.5, 0.75, -d, 0.07, 2.4, 0.07, Math.PI / 2, 0, 0).add('cyl', col, x - 0.5, 0.75, -d - 1.1, 0.8, 0.14, 0.8, Math.PI / 2, 0, 0).add('cyl', col, x - 0.5, 0.75, -d + 1.1, 0.8, 0.14, 0.8, Math.PI / 2, 0, 0).add('box', '#8b2f2f', x - 0.5, 0.45, -d, 0.6, 0.2, 2);
    person(x + 1, d + 2, '#ff8a2a'); person(x - 2, d - 2.5, '#1fb5b0');
  }
  const arch = (label, d, col, w = 11, y = 5.4) => { const x = cx(d), g = gy(d); B(d).add('cyl', col, x - w / 2, g + y / 2, -d, 0.4, y, 0.4).add('cyl', col, x + w / 2, g + y / 2, -d, 0.4, y, 0.4); sign(textSprite(label, '#fff', col, 1024, 160), w, w * 0.16, x, g + y + 0.4, d); };
  arch('MUSCLE BEACH', 196, '#1d4fb8');

  // LIFEGUARD MILE: towers, volleyball, umbrellas, detailed houses with balconies
  for (let d = 90, n = 17; d < 780; d += 85) tower(cx(d) - 14, d, n++);
  for (let d = 400; d < 690; d += 46) volleyball(cx(d) - 22, d);
  for (let d = 380; d < 780; d += 7) if (rnd() < 0.6) umbrella(cx(d) - 9 - rnd() * 14, d);
  for (let d = -30, i = 0; d < 190; d += 14, i++) house(cx(d) + 18, d, i);
  for (let d = 396, i = 0; d < 780; d += 11, i++) house(cx(d) + 13.5, d, i + 3);
  arch('LIFEGUARD MILE', 394, '#1a93c9');
  arch('SANTA MONICA BEACH', 692, '#0f8f7a');

  // SANTA MONICA PIER + ICONIC ARCHED ENTRANCE SIGN + FERRIS WHEEL + COASTER
  const px = (d, off) => cx(d) + off / Math.cos(tangent(d));
  for (let d = PIER0; d < END + 160; d += 6) {
    const b = B(d), h = gy(d), ry = -tangent(d);
    for (const s of [-1, 1]) {
      b.add('cyl', '#6b4a30', px(d, s * 4.8), h / 2 - 1, -d, 0.55, h + 2, 0.55)
       .add('box', '#f4efe2', px(d, s * 5.35), h + 1.0, -d, 0.14, 0.14, 6.6, 0, ry, 0)
       .add('box', '#f4efe2', px(d, s * 5.35), h + 0.55, -d, 0.08, 0.08, 6.6, 0, ry, 0)
       .add('box', '#e5ddcc', px(d, s * 5.35), h + 0.55, -d, 0.2, 1.1, 0.2);
    }
    const rx = Math.atan2(gy(d + 3) - gy(d - 3), 6); b.add('box', '#7a5436', cx(d), h - 0.32, -d, 10.6, 0.36, 6.4, rx, ry, 0);
    if (d % 24 === 8) for (const s of [-1, 1]) b.add('cyl', '#1f4d46', px(d, s * 5.6), h + 2, -d, 0.16, 4, 0.16).add('sph', '#fff2b0', px(d, s * 5.6), h + 4.1, -d, 0.5, 0.6, 0.5);
  }
  pierArch(PIER0 + 26);

  const WD = 1000, wx = cx(WD) + 11.5, wy = DECK_H;
  { const b = B(WD);
    b.add('box', '#9a6a40', cx(WD) + 19, wy - 0.3, -WD, 28, 0.4, 110);
    for (let i = -50; i <= 50; i += 10) for (const o of [10, 22, 33]) b.add('cyl', '#6b4a30', cx(WD) + o, 0.2, -WD + i, 0.6, 4.6, 0.6);
    for (let i = 0; i < 6; i++) { const d = 866 + i * 13, x = cx(d) + 10.5; B(d).add('box', PASTEL[i], x, DECK_H + 1.3, -d, 3.4, 2.6, 5).add('cone', i % 2 ? '#e23b3b' : '#1a93c9', x, DECK_H + 3.4, -d, 5.2, 1.8, 6.6, 0, 0.78, 0); sign(shopTex[(i + 4) % 8], 4.4, 0.75, x - 1.75, DECK_H + 2.15, d, -Math.PI / 2); person(cx(d) + 7, d + 4, PASTEL[(i + 2) % 6], DECK_H); } }
  const wheel = new THREE.Group(); wheel.position.set(wx - 1, wy + 15, -(WD + 6)); wheel.rotation.y = -0.2; scene.add(wheel);
  { const b = new Batch(), R = 12.5;
    for (const z of [-0.8, 0.8]) for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283; b.add('box', '#ff5a4f', Math.cos(a) * R, Math.sin(a) * R, z, 0.3, 2.5, 0.3, 0, 0, a); b.add('box', '#fff', Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6, z, 0.15, 1.55, 0.15, 0, 0, a); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; b.add('box', '#f4f0ff', Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0, R, 0.14, 0.14, 0, 0, a); }
    b.add('cyl', '#2b6fd0', 0, 0, 0, 2.4, 2.2, 2.4, Math.PI / 2, 0, 0);
    wheel.add(b.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, emissive: '#2a1418', roughness: 0.5 })));
    const bulbs = new Batch(); for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; bulbs.add('sph', ['#fff27a', '#7af6ff', '#ff86d0'][i % 3], Math.cos(a) * R, Math.sin(a) * R, 1.05, 0.5, 0.5, 0.5); }
    wheel.add(bulbs.mesh(new THREE.MeshBasicMaterial({ vertexColors: true })));
    const cars = [];
    for (let i = 0; i < 12; i++) { const c = new Batch(); const col = ['#ffd23f', '#e23b3b', '#2bb3e8', '#43c96b'][i % 4]; c.add('box', col, 0, -1.3, 0, 1.8, 1.1, 1.4).add('cone', '#fff', 0, -0.3, 0, 2.2, 0.6, 1.8).add('box', '#333', 0, -0.4, 0, 0.1, 1, 0.1); const m = c.mesh(mat); wheel.add(m); cars.push(m); }
    anim.push((t) => { wheel.rotation.z = t * 0.14; cars.forEach((c, i) => { const a = i / 12 * 6.283; c.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); c.rotation.z = -wheel.rotation.z; }); });
    const legs = B(WD); for (const s of [-1, 1]) for (const z of [-2, 2]) legs.add('box', '#e9e4f4', wx - 1 + s * 4.3, wy + 7.4, -(WD + 6) + z, 0.55, 17, 0.55, 0, -0.2, s * 0.52); }
  { const pts = []; for (let i = 0; i <= 40; i++) { const f = i / 40, d = 890 + f * 165; pts.push(new THREE.Vector3(cx(d) + 21 + Math.sin(f * 9) * 4, DECK_H + 3.5 + Math.abs(Math.sin(f * 8.5)) * 9 * (1 - f * 0.4), -d)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 0.3, 6), new THREE.MeshStandardMaterial({ color: '#ffd23f', roughness: 0.4 })); scene.add(tube);
    for (let i = 0; i <= 50; i++) { const p = curve.getPointAt(i / 50); B(-p.z).add('box', '#f4f0e4', p.x, (p.y + DECK_H) / 2, p.z, 0.22, p.y - DECK_H, 0.22); } }
  arch('END OF THE LINE', END + 40, '#c2410c', 10, 4.6);

  for (const b of chunks.values()) scene.add(b.mesh(mat));

  /* ---------- Busy Strand: dynamic moving traffic + street performers + seagulls ---------- */
  const traffic = [];
  const kinds = ['cyclist', 'skater', 'blader', 'jogger', 'dogwalker'];
  const shirts = ['#ff595e', '#1982c4', '#ffca3a', '#8ac926', '#ff6fae', '#2ec4b6', '#ffffff'];
  for (let i = 0; i < 20; i++) {
    const kind = kinds[i % kinds.length];
    const dir = (i % 3 === 0) ? -1 : 1; // some oncoming in opposite lane, some riding north
    const lane = dir > 0 ? (1.8 + (i % 2) * 0.9) : -(1.9 + (i % 2) * 0.8);
    const speed = kind === 'cyclist' ? 5.6 : kind === 'skater' ? 4.4 : kind === 'blader' ? 4.0 : kind === 'jogger' ? 2.8 : 1.5;
    const mesh = makeNpcMesh(kind, shirts[i % shirts.length], '#2b3a55');
    scene.add(mesh);
    traffic.push({ mesh, kind, d: 28 + i * 44, u: lane, dir, speed, phase: rnd() * 6, hitCd: 0, passed: false });
  }
  // Street performers on the boardwalk edge (juggling!)
  const performers = [];
  for (const pd of [76, 240, 355, 875]) {
    const pm = makeNpcMesh('performer', '#ff4fa0', '#23203b');
    const a = tangent(pd);
    pm.position.set(cx(pd) + 5.7 * Math.cos(a), gy(pd), -pd + 5.7 * Math.sin(a));
    pm.rotation.y = -a - Math.PI / 2;
    scene.add(pm); performers.push(pm);
  }

  // Clouds & circling seagulls
  const cl = new Batch(); for (let i = 0; i < 26; i++) { const x = -300 + rnd() * 600, y = 70 + rnd() * 60, z = -200 - rnd() * 1400; for (let k = 0; k < 5; k++) cl.add('sph', k % 2 ? '#ffe3cf' : '#fff4ea', x + k * 9 - 18, y + rnd() * 3, z, 18, 6 + rnd() * 4, 10); }
  const cm = cl.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); scene.add(cm);
  const gulls = new THREE.Group(); scene.add(gulls);
  for (let i = 0; i < 12; i++) {
    const g = new THREE.Group(); const wm = new THREE.MeshBasicMaterial({ color: '#fff' });
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.25), wm), r = l.clone(); l.position.x = -0.42; r.position.x = 0.42;
    g.add(l, r); g.position.set(-14 - rnd() * 26, 8 + rnd() * 9, -i * 22); gulls.add(g);
    anim.push((t) => { const f = Math.sin(t * 6.5 + i) * 0.52; l.rotation.z = -f; r.rotation.z = f; g.position.x += Math.sin(t * 0.7 + i) * 0.02; });
  }

  return {
    traffic,
    update(t, dt, d) {
      uni.t.value = t;
      anim.forEach((f) => f(t));
      cm.position.z = -d * 0.7; gulls.position.z = -d * 0.8; hm.position.z = Math.max(-200, -d * 0.2) + 200;
      for (const npc of traffic) {
        if (npc.hitCd > 0) npc.hitCd -= dt;
        npc.d += npc.dir * npc.speed * dt;
        if (npc.d > END - 20) npc.d = 35;
        if (npc.d < 30) npc.d = END - 30;
        const a = tangent(npc.d), sway = Math.sin(t * 1.4 + npc.phase) * 0.22;
        const u = npc.u + sway;
        npc.mesh.position.set(cx(npc.d) + u * Math.cos(a), gy(npc.d), -npc.d + u * Math.sin(a));
        npc.mesh.rotation.y = -a + (npc.dir < 0 ? Math.PI : 0);
        const uD = npc.mesh.userData, freq = npc.kind === 'jogger' ? 9 : npc.kind === 'blader' ? 4.5 : 5;
        if (npc.kind !== 'cyclist' && npc.kind !== 'skater') {
          const sw = Math.sin(t * freq + npc.phase) * 0.55;
          uD.legL.rotation.x = sw; uD.legR.rotation.x = -sw;
          uD.armL.rotation.x = -sw * 0.8; uD.armR.rotation.x = sw * 0.8;
        }
        if (uD.dogTail) uD.dogTail.rotation.z = Math.sin(t * 14 + npc.phase) * 0.5;
      }
      for (const pm of performers) {
        const balls = pm.userData.balls;
        balls.forEach((b, i) => {
          const ph = t * 4.2 + i * 2.094;
          b.position.set(Math.cos(ph) * 0.42, 1.55 + Math.abs(Math.sin(ph)) * 0.85, -0.36);
        });
      }
    }
  };
}
