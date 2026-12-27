import * as THREE from '../vendor/three.module.js';

export const DECK_Y = 0.20;
export const DECK_LEN = 1.48;
export function deckYAt(z) {
  const f = Math.max(-1, Math.min(1, z / (DECK_LEN / 2)));
  return DECK_Y + (Math.abs(f) > 0.72 ? Math.pow((Math.abs(f) - 0.72) / 0.28, 1.8) * 0.088 : 0);
}

export const RIDERS = [
  { id: 'zee', name: 'ZEE', ja: 'ゼー', deck: ['#1b1e28', '#ff3ea5', '#2ee6ff'], art: 'Z' },
  { id: 'asmon', name: 'ASMON', ja: 'アズモン', deck: ['#5e371d', '#ffcc33', '#24140c'], art: 'A' },
  { id: 'pinco', name: 'PINCO', ja: 'ピンコ', deck: ['#ff6fae', '#fff2f7', '#7a2350'], art: 'P' },
  { id: 'pooh', name: 'POOH', ja: 'プー', deck: ['#d92b2b', '#ffd54a', '#5a2410'], art: 'H' },
  { id: 'bean', name: 'MR BEAN', ja: 'ミスター・ビーン', deck: ['#3b9436', '#e9ff9a', '#17401a'], art: 'M' },
  { id: 'kaise', name: 'KAISE', ja: 'カイセ', deck: ['#3b3b4a', '#c9b8ff', '#15151f'], art: 'K' },
  { id: 'bronny', name: 'BRONNY', ja: 'ブロニー', deck: ['#1d2f6f', '#ff8a2a', '#0b1230'], art: '9' }
];

/* ---------- procedural Dreamcast-era canvas textures (matte, low specular, baked AO) ---------- */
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
const M = (c, rough = 0.88, metal = 0.0) => {
  const k = c + '_' + rough + '_' + metal;
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal }));
  return matCache.get(k);
};
const MT = (tex, rough = 0.90, metal = 0.0) => new THREE.MeshStandardMaterial({ map: tex, roughness: rough, metalness: metal });

/* Soft plush fleece/felt texture for Pinco & Pooh (no plastic sheen!) */
function plushTex(base, shade, hi) {
  return ctex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, hi); gr.addColorStop(0.55, base); gr.addColorStop(1, shade);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    noise(g, w, h, 4200, ['rgba(255,255,255,0.08)', 'rgba(0,0,0,0.07)'], 2);
    noise(g, w, h, 1400, ['rgba(255,255,255,0.05)', 'rgba(0,0,0,0.05)'], 4);
  });
}

/* Clean Dreamcast fabric textures: subtle vertical drape + fine weave + baked AO, NO ugly horizontal stripes */
function clothTex(base, shade, hi, kind) {
  return ctex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, hi); gr.addColorStop(0.45, base); gr.addColorStop(1, shade);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    noise(g, w, h, 2600, ['rgba(255,255,255,0.045)', 'rgba(0,0,0,0.06)'], 2);
    // subtle vertical drape shading (realistic THPS cloth)
    for (let x = 0; x < w; x += 32) {
      const vg = g.createLinearGradient(x, 0, x + 32, 0);
      vg.addColorStop(0, 'rgba(0,0,0,0.07)'); vg.addColorStop(0.5, 'rgba(255,255,255,0.03)'); vg.addColorStop(1, 'rgba(0,0,0,0.07)');
      g.fillStyle = vg; g.fillRect(x, 0, 32, h);
    }
    // subtle cuff/joint AO at top and bottom of limb segment
    const aoTop = g.createLinearGradient(0, 0, 0, 26);
    aoTop.addColorStop(0, 'rgba(0,0,0,0.16)'); aoTop.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = aoTop; g.fillRect(0, 0, w, 26);
    const aoBot = g.createLinearGradient(0, h - 26, 0, h);
    aoBot.addColorStop(0, 'rgba(0,0,0,0)'); aoBot.addColorStop(1, 'rgba(0,0,0,0.18)');
    g.fillStyle = aoBot; g.fillRect(0, h - 26, w, 26);

    if (kind === 'denim') {
      g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 1;
      for (let i = -h; i < w + h; i += 5) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
      g.strokeStyle = '#c89248'; g.lineWidth = 2.5; g.setLineDash([6, 4]);
      g.beginPath(); g.moveTo(14, 0); g.lineTo(14, h); g.moveTo(w - 14, 0); g.lineTo(w - 14, h); g.stroke();
      g.setLineDash([]);
    }
    if (kind === 'cargo') {
      // side cargo pockets with flap shadow & stitch
      for (const px of [18, w - 90]) {
        g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(px + 3, 74, 72, 82);
        g.fillStyle = base; g.fillRect(px, 70, 72, 80);
        g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 2.5; g.strokeRect(px, 70, 72, 80);
        g.fillStyle = shade; g.fillRect(px, 70, 72, 22);
        g.strokeRect(px, 70, 72, 22);
        g.fillStyle = 'rgba(0,0,0,0.24)'; g.fillRect(px, 92, 72, 6);
      }
    }
    if (kind === 'knit') {
      for (let x = 0; x < w; x += 8) {
        g.fillStyle = x % 16 === 0 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.07)';
        g.fillRect(x, 0, 3, h);
      }
    }
    if (kind === 'beanie') {
      for (let x = 0; x < w; x += 8) {
        g.fillStyle = x % 16 === 0 ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.07)';
        g.fillRect(x, 0, 4, h);
      }
      // cuff shadow
      const cg = g.createLinearGradient(0, h - 56, 0, h - 38);
      cg.addColorStop(0, 'rgba(0,0,0,0.26)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = cg; g.fillRect(0, h - 56, w, 18);
    }
  });
}

/* Front/back torso texture (u=0.5 is front -Z) */
function torsoTex(id) {
  return ctex(512, 256, (g, w, h) => {
    const pal = {
      zee: ['#258a3c', '#185e28', '#33a34c'],
      asmon: ['#f2f0ea', '#d6d2c8', '#fbfaf6'],
      pinco: ['#8b909a', '#686d78', '#a3a8b2'],
      pooh: ['#d62a2a', '#9c1919', '#ea4040'],
      kaise: ['#8c8e9a', '#686a76', '#a4a6b2'],
      bronny: ['#1f3b8c', '#12255e', '#2f53b5']
    }[id] || ['#888', '#555', '#aaa'];
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, pal[2]); gr.addColorStop(0.55, pal[0]); gr.addColorStop(1, pal[1]);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    noise(g, w, h, 3000, ['rgba(255,255,255,0.04)', 'rgba(0,0,0,0.06)'], 2);
    // side seam & under-arm AO shadows
    const s1 = g.createLinearGradient(w * 0.20, 0, w * 0.28, 0);
    s1.addColorStop(0, 'rgba(0,0,0,0)'); s1.addColorStop(0.5, 'rgba(0,0,0,0.16)'); s1.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = s1; g.fillRect(w * 0.20, 0, w * 0.08, h);
    const s2 = g.createLinearGradient(w * 0.72, 0, w * 0.80, 0);
    s2.addColorStop(0, 'rgba(0,0,0,0)'); s2.addColorStop(0.5, 'rgba(0,0,0,0.16)'); s2.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = s2; g.fillRect(w * 0.72, 0, w * 0.08, h);
    // collar shadow at top
    const colAO = g.createLinearGradient(0, 0, 0, 28);
    colAO.addColorStop(0, 'rgba(0,0,0,0.22)'); colAO.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = colAO; g.fillRect(0, 0, w, 28);

    const cx = w * 0.5;
    if (id === 'zee') {
      // ribbed bottom hem
      g.fillStyle = '#175925'; g.fillRect(0, h - 28, w, 28);
      for (let x = 0; x < w; x += 8) { g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(x, h - 28, 3, 28); }
      // front kangaroo pocket with AO shadow
      g.fillStyle = 'rgba(0,0,0,0.18)';
      g.beginPath(); g.moveTo(cx - 58, h - 28); g.lineTo(cx - 42, h - 88); g.lineTo(cx + 42, h - 88); g.lineTo(cx + 58, h - 28); g.closePath(); g.fill();
      g.fillStyle = '#1f7734'; g.strokeStyle = '#134d20'; g.lineWidth = 3.5;
      g.beginPath(); g.moveTo(cx - 54, h - 28); g.lineTo(cx - 40, h - 84); g.lineTo(cx + 40, h - 84); g.lineTo(cx + 54, h - 28); g.closePath(); g.fill(); g.stroke();
      // crisp yellow lightning bolt (matches cut_zee.jpg!)
      g.fillStyle = '#ffe02b'; g.strokeStyle = '#6b4200'; g.lineWidth = 3.5;
      g.beginPath();
      g.moveTo(cx + 12, 46); g.lineTo(cx - 22, 108); g.lineTo(cx - 1, 108);
      g.lineTo(cx - 17, 160); g.lineTo(cx + 26, 94); g.lineTo(cx + 5, 94); g.closePath();
      g.fill(); g.stroke();
      // white hoodie drawstrings with subtle shadow
      g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - 13, 14); g.quadraticCurveTo(cx - 17, 44, cx - 14, 68); g.moveTo(cx + 15, 14); g.quadraticCurveTo(cx + 19, 44, cx + 16, 68); g.stroke();
      g.strokeStyle = '#f5f5f0'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(cx - 14, 12); g.quadraticCurveTo(cx - 18, 42, cx - 15, 66); g.moveTo(cx + 14, 12); g.quadraticCurveTo(cx + 18, 42, cx + 15, 66); g.stroke();
    }
    if (id === 'asmon') {
      // clean loose white V-neck tee (NO grid lines!)
      g.fillStyle = '#e5b391'; g.strokeStyle = '#c8c4b8'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(cx - 32, 0); g.lineTo(cx, 66); g.lineTo(cx + 32, 0); g.closePath(); g.fill(); g.stroke();
      // subtle vertical drape folds
      for (const ox of [-38, -12, 18, 42]) {
        const fg = g.createLinearGradient(cx + ox - 8, 0, cx + ox + 8, 0);
        fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(0.5, 'rgba(0,0,0,0.06)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = fg; g.fillRect(cx + ox - 8, 70, 16, h - 75);
      }
    }
    if (id === 'pinco') {
      for (let x = 0; x < w; x += 9) { g.fillStyle = x % 18 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.1)'; g.fillRect(x, 0, 4, h); }
      g.fillStyle = '#626773'; g.fillRect(0, h - 22, w, 22);
    }
    if (id === 'pooh') {
      g.fillStyle = '#a81c1c'; g.fillRect(0, h - 16, w, 16);
      g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(0, h - 18); g.lineTo(w, h - 18); g.stroke();
    }
    if (id === 'kaise') {
      // cozy grey loungewear sweatshirt with kangaroo seam & ribbed hem
      g.fillStyle = '#686a76'; g.fillRect(0, h - 22, w, 22);
      g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(cx - 46, h - 24); g.lineTo(cx - 34, h - 76); g.lineTo(cx + 34, h - 76); g.lineTo(cx + 46, h - 24); g.stroke();
    }
    if (id === 'bronny') {
      // jersey mesh + trim + #9
      noise(g, w, h, 1800, ['rgba(0,0,0,0.10)', 'rgba(255,255,255,0.04)'], 3);
      g.strokeStyle = '#ff8a2a'; g.lineWidth = 10;
      g.beginPath(); g.arc(cx, 0, 42, 0.1, Math.PI - 0.1); g.stroke();
      g.fillStyle = '#ff8a2a'; g.fillRect(0, h - 14, w, 14);
      g.fillStyle = '#ffffff'; g.font = '900 108px "Arial Black", Impact'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.strokeStyle = '#ff8a2a'; g.lineWidth = 8; g.strokeText('9', cx, 134); g.fillText('9', cx, 134);
      g.font = '900 84px "Arial Black", Impact'; g.strokeText('9', w * 0.04, 134); g.fillText('9', w * 0.04, 134);
    }
  });
}

/* Illustrated, human-proportioned faces (almond eyes with lids, defined nose/mouth, beanie/bang AO) */
function faceTex(id) {
  return ctex(512, 256, (g, w, h) => {
    const skin = { zee: '#d89862', asmon: '#e5b391', kaise: '#f0c4a2', bronny: '#885334', pinco: '#ff8fbe', pooh: '#f2bc38' }[id] || '#e5b391';
    g.fillStyle = skin; g.fillRect(0, 0, w, h);
    const cx = w * 0.5;
    if (id === 'pinco' || id === 'pooh') {
      noise(g, w, h, 3600, ['rgba(255,255,255,0.07)', 'rgba(0,0,0,0.06)'], 2);
    } else {
      noise(g, w, h, 1400, ['rgba(255,255,255,0.03)', 'rgba(90,40,15,0.04)'], 2);
    }
    // subtle face contour AO (jaw shadow & warm mid-face)
    const gr = g.createRadialGradient(cx, h * 0.44, 16, cx, h * 0.52, 135);
    gr.addColorStop(0, 'rgba(255,242,225,0.12)'); gr.addColorStop(1, 'rgba(70,28,10,0.16)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);

    if (id === 'zee' || id === 'asmon' || id === 'kaise' || id === 'bronny') {
      // forehead AO under beanie brim / hair / headband
      const fAO = g.createLinearGradient(0, h * 0.14, 0, h * 0.34);
      fAO.addColorStop(0, 'rgba(45,20,8,0.28)'); fAO.addColorStop(1, 'rgba(45,20,8,0)');
      g.fillStyle = fAO; g.fillRect(cx - 95, h * 0.14, 190, h * 0.20);

      // human-proportioned almond eyes with upper eyelid crease & lash line (NOT huge round googly eyes!)
      for (const s of [-1, 1]) {
        const ex = cx + s * 32, ey = h * 0.47;
        // subtle eye socket shadow
        g.fillStyle = 'rgba(75,35,15,0.14)';
        g.beginPath(); g.ellipse(ex, ey - 2, 17, 11, 0, 0, 7); g.fill();
        // almond sclera
        g.fillStyle = '#faf8f4';
        g.beginPath();
        g.moveTo(ex - 16, ey + 1);
        g.quadraticCurveTo(ex, ey - 11.5, ex + 16, ey + 1);
        g.quadraticCurveTo(ex, ey + 9, ex - 16, ey + 1);
        g.closePath(); g.fill();
        // iris & pupil clipped cleanly inside almond
        g.save(); g.clip();
        g.fillStyle = id === 'asmon' ? '#4a3525' : '#241710';
        g.beginPath(); g.arc(ex - s * 1, ey, 7.2, 0, 7); g.fill();
        g.fillStyle = '#0d0907';
        g.beginPath(); g.arc(ex - s * 1, ey, 3.8, 0, 7); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(ex - s * 2.5, ey - 2.5, 2.2, 0, 7); g.fill();
        g.restore();
        // crisp upper lash line & subtle eyelid fold
        g.strokeStyle = '#181110'; g.lineWidth = id === 'kaise' ? 3.2 : 2.8; g.lineCap = 'round';
        g.beginPath(); g.moveTo(ex - 16, ey + 1); g.quadraticCurveTo(ex, ey - 11.5, ex + 16, ey + 1); g.stroke();
        g.strokeStyle = 'rgba(70,32,14,0.45)'; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(ex - 11, ey - 7); g.quadraticCurveTo(ex, ey - 13, ex + 11, ey - 7); g.stroke();
      }
      // eyebrows
      g.strokeStyle = id === 'asmon' ? '#4c2e19' : '#151216';
      g.lineWidth = id === 'zee' ? 6.5 : (id === 'kaise' ? 3.5 : 5);
      g.lineCap = 'round';
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(cx + s * 15, h * 0.375 + (id === 'zee' ? 3 : 0));
        g.quadraticCurveTo(cx + s * 33, h * 0.345, cx + s * 48, h * 0.365 - (id === 'zee' ? 3 : 0));
        g.stroke();
      }
      // nose bridge & under-nose shadow
      g.strokeStyle = 'rgba(85,40,18,0.42)'; g.lineWidth = 2.6;
      g.beginPath(); g.moveTo(cx + 2, h * 0.48); g.lineTo(cx - 2, h * 0.565); g.lineTo(cx + 5, h * 0.575); g.stroke();
      g.fillStyle = 'rgba(85,40,18,0.22)'; g.beginPath(); g.ellipse(cx, h * 0.585, 8, 3, 0, 0, 7); g.fill();
    }
    if (id === 'zee') {
      // confident skater grin matching cut_zee.jpg
      g.fillStyle = '#faf8f4'; g.strokeStyle = '#381a12'; g.lineWidth = 2.8;
      g.beginPath();
      g.moveTo(cx - 22, h * 0.655);
      g.quadraticCurveTo(cx, h * 0.685, cx + 24, h * 0.642);
      g.quadraticCurveTo(cx + 12, h * 0.745, cx - 16, h * 0.725);
      g.closePath(); g.fill(); g.stroke();
      // subtle lower lip shadow
      g.strokeStyle = 'rgba(95,45,22,0.35)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(cx - 10, h * 0.755); g.quadraticCurveTo(cx, h * 0.77, cx + 10, h * 0.755); g.stroke();
    }
    if (id === 'asmon') {
      // painted full brown beard & mustache (reinforced by sculpted 3D jaw beard)
      g.fillStyle = '#4c2e19';
      g.beginPath();
      g.moveTo(cx - 56, h * 0.54);
      g.quadraticCurveTo(cx - 50, h * 0.85, cx, h * 0.90);
      g.quadraticCurveTo(cx + 50, h * 0.85, cx + 56, h * 0.54);
      g.lineTo(cx + 38, h * 0.61);
      g.quadraticCurveTo(cx, h * 0.58, cx - 38, h * 0.61);
      g.closePath(); g.fill();
      noise(g, w, h, 450, ['rgba(255,255,255,0.06)', 'rgba(0,0,0,0.09)'], 2);
      // clear mouth inside beard
      g.fillStyle = '#cf8678'; g.strokeStyle = '#2d180c'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(cx, h * 0.675, 13, 4.5, 0, 0, 7); g.fill(); g.stroke();
    }
    if (id === 'kaise') {
      g.fillStyle = 'rgba(240,125,125,0.32)';
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 42, h * 0.57, 13, 7, 0, 0, 7); g.fill(); }
      g.strokeStyle = '#b44858'; g.lineWidth = 3.5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - 14, h * 0.665); g.quadraticCurveTo(cx, h * 0.705, cx + 14, h * 0.665); g.stroke();
    }
    if (id === 'bronny') {
      g.fillStyle = '#faf8f4'; g.strokeStyle = '#2a120a'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(cx - 18, h * 0.66); g.quadraticCurveTo(cx, h * 0.675, cx + 18, h * 0.66);
      g.quadraticCurveTo(cx, h * 0.73, cx - 18, h * 0.66); g.closePath(); g.fill(); g.stroke();
    }
    if (id === 'pooh') {
      // warm round bear eyes, gentle brows, rosy cheeks, happy smile
      for (const s of [-1, 1]) {
        g.fillStyle = '#1e130b'; g.beginPath(); g.ellipse(cx + s * 30, h * 0.43, 10, 12, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + s * 30 - 3, h * 0.41, 3.4, 0, 7); g.fill();
        g.strokeStyle = '#5a3412'; g.lineWidth = 3.5; g.lineCap = 'round';
        g.beginPath(); g.arc(cx + s * 30, h * 0.34, 12, Math.PI + 0.45, -0.45); g.stroke();
      }
      g.fillStyle = 'rgba(240,120,90,0.32)';
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 52, h * 0.56, 15, 9, 0, 0, 7); g.fill(); }
      g.strokeStyle = '#4a260a'; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.arc(cx, h * 0.62, 20, 0.22, Math.PI - 0.22); g.stroke();
    }
    if (id === 'pinco') {
      // expressive pink panther cat eyes
      for (const s of [-1, 1]) {
        const ex = cx + s * 32, ey = h * 0.41;
        g.fillStyle = '#fffde6'; g.beginPath(); g.ellipse(ex, ey, 16, 11, s * 0.14, 0, 7); g.fill();
        g.strokeStyle = '#5e1a3a'; g.lineWidth = 2.8; g.stroke();
        g.fillStyle = '#23141f'; g.beginPath(); g.ellipse(ex, ey, 5.5, 9, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - 2.5, ey - 3.5, 2.5, 0, 7); g.fill();
      }
    }
  });
}

/* Detailed canvas sneaker texture */
function shoeTex(upper, sole, stripe) {
  return ctex(256, 128, (g, w, h) => {
    g.fillStyle = upper; g.fillRect(0, 0, w, h);
    noise(g, w, h, 900, ['rgba(255,255,255,0.06)', 'rgba(0,0,0,0.08)'], 2);
    g.fillStyle = sole; g.fillRect(0, h - 26, w, 26);
    g.fillStyle = '#1a1a1f'; g.fillRect(0, h - 28, w, 4);
    g.strokeStyle = '#f4f4f0'; g.lineWidth = 5;
    for (let y = 26; y < 78; y += 14) { g.beginPath(); g.moveTo(w * 0.34, y); g.lineTo(w * 0.66, y); g.stroke(); }
    g.fillStyle = stripe; g.fillRect(10, 48, 44, 16); g.fillRect(w - 54, 48, 44, 16);
  });
}

/* Symmetrical dancer longboard griptape + maple center + graffiti accents for Zee */
function gripTexture(r) {
  return ctex(256, 512, (g, w, h) => {
    g.fillStyle = '#191b22'; g.fillRect(0, 0, w, h);
    noise(g, w, h, 5000, ['rgba(255,255,255,0.08)', 'rgba(0,0,0,0.22)'], 2);
    const wood = g.createLinearGradient(56, 0, w - 56, 0);
    wood.addColorStop(0, '#c28d54'); wood.addColorStop(0.5, '#dfb078'); wood.addColorStop(1, '#b67d43');
    g.fillStyle = wood; g.fillRect(58, 92, w - 116, h - 184);
    g.strokeStyle = 'rgba(80,45,15,0.22)'; g.lineWidth = 2;
    for (let x = 66; x < w - 62; x += 10) { g.beginPath(); g.moveTo(x, 92); g.lineTo(x, h - 92); g.stroke(); }
    if (r.id === 'zee') {
      // vibrant street graffiti art matching cut_zee.jpg
      const cols = ['#ff3ea5', '#2ee6ff', '#ffe02b', '#44e66f', '#ff6e27'];
      for (let i = 0; i < 16; i++) {
        g.fillStyle = cols[i % cols.length];
        g.beginPath(); g.ellipse(76 + ((i * 37) % 104), 116 + i * 19, 18 + (i % 3) * 8, 9, (i % 4) * 0.5, 0, 7); g.fill();
      }
      g.fillStyle = '#111'; g.font = '900 44px Impact'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeText('ZEE', w / 2, h / 2); g.fillText('ZEE', w / 2, h / 2);
    } else {
      g.fillStyle = r.deck[0]; g.fillRect(72, h / 2 - 44, w - 144, 88);
      g.fillStyle = r.deck[1]; g.beginPath(); g.arc(w / 2, h / 2, 32, 0, 7); g.fill();
      g.fillStyle = r.deck[2]; g.font = '900 40px "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r.art, w / 2, h / 2 + 2);
    }
    g.strokeStyle = r.deck[1]; g.lineWidth = 10;
    for (const s of [-1, 1]) {
      const y = s < 0 ? 74 : h - 74;
      g.beginPath(); g.moveTo(32, y - s * 22); g.lineTo(w / 2, y + s * 14); g.lineTo(w - 32, y - s * 22); g.stroke();
    }
    g.fillStyle = '#d8dde6';
    for (const y of [86, 108, h - 108, h - 86]) for (const x of [w / 2 - 14, w / 2 + 14]) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); }
  });
}

function bottomDeckTex(r) {
  return ctex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, r.deck[0]); gr.addColorStop(0.5, r.deck[1]); gr.addColorStop(1, r.deck[2]);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (r.id === 'zee') {
      g.fillStyle = '#181a24'; g.fillRect(16, 16, w - 32, h - 32);
      const cols = ['#ff3ea5', '#2ee6ff', '#ffe02b', '#44e66f', '#ff6e27'];
      for (let i = 0; i < 20; i++) {
        g.fillStyle = cols[i % cols.length];
        g.beginPath(); g.ellipse(46 + ((i * 53) % 164), 56 + i * 21, 24, 13, i * 0.6, 0, 7); g.fill();
      }
      g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 8; g.font = '900 58px Impact'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.strokeText('ZEE', w / 2, h / 2); g.fillText('ZEE', w / 2, h / 2);
    } else {
      g.fillStyle = 'rgba(255,255,255,0.18)';
      for (let y = 40; y < h; y += 64) g.fillRect(0, y, w, 14);
      g.fillStyle = '#fff'; g.font = '900 52px Impact'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(r.name, w / 2, h / 2);
    }
  });
}

const PLY_MAT = MT(ctex(16, 64, (g, w, h) => {
  const c = ['#e6c28f', '#8c5327', '#f0cfa0', '#c73a4a', '#e6c28f', '#7a4520', '#e6c28f'];
  c.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i * (h / 7), w, h / 7 + 1); });
}), 0.72);

/* ---------- shared primitives ---------- */
const BOX = new THREE.BoxGeometry(1, 1, 1);
const SPH = new THREE.SphereGeometry(1, 16, 12);
const CYL12 = new THREE.CylinderGeometry(1, 1, 1, 12);
const CONE = new THREE.ConeGeometry(1, 1, 10);

function part(parent, geo, mat, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, typeof mat === 'string' ? M(mat) : mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}

/* ---------- 46" symmetrical dancer longboard ---------- */
function makeBoard(r) {
  const g = new THREE.Group();
  const N = 22, LEN = DECK_LEN;
  const wAt = (f) => { const a = Math.abs(f); return a < 0.58 ? 0.205 : 0.205 * Math.cos(((a - 0.58) / 0.42) * 1.18); };
  const yAt = (f) => DECK_Y + (Math.abs(f) > 0.72 ? Math.pow((Math.abs(f) - 0.72) / 0.28, 1.8) * 0.088 : 0);

  function makeFace(layer) {
    const pos = [], uv = [], idx = [], th = layer ? -0.032 : 0;
    for (let i = 0; i <= N; i++) {
      const f = i / N * 2 - 1, z = f * LEN / 2, w = Math.abs(f) === 1 ? 0.075 : wAt(f), y = yAt(f) + th;
      pos.push(-w, y, z, w, y, z); uv.push(0, i / N, 1, i / N);
      if (i < N) { const k = i * 2; if (!layer) idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); else idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, MT(layer ? bottomDeckTex(r) : gripTexture(r), layer ? 0.58 : 0.94, 0.02));
    m.castShadow = true; m.receiveShadow = true; return m;
  }
  const topMesh = makeFace(0), botMesh = makeFace(1);
  g.add(topMesh, botMesh);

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

  const metalMat = M('#cfd5df', 0.32, 0.68), darkMetal = M('#68707e', 0.4, 0.58), bushMat = M(r.deck[1], 0.55, 0.02);
  const wheelMat = M(r.id === 'zee' ? '#f5e2a8' : r.deck[1], 0.48, 0.02);
  const hubMat = M(r.deck[2], 0.4, 0.2);
  const wheels = [];
  const wg = new THREE.CylinderGeometry(0.068, 0.068, 0.072, 18);
  const hg = new THREE.CylinderGeometry(0.032, 0.032, 0.076, 12);
  for (const z of [-0.52, 0.52]) {
    part(g, BOX, darkMetal, 0, DECK_Y - 0.066, z, 0.13, 0.022, 0.15);
    part(g, CYL12, bushMat, 0, DECK_Y - 0.095, z, 0.026, 0.048, 0.026, z < 0 ? 0.32 : -0.32, 0, 0);
    part(g, CYL12, metalMat, 0, DECK_Y - 0.11, z, 0.014, 0.07, 0.014, z < 0 ? 0.32 : -0.32, 0, 0);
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

/* ---------- IK limb helper with real joint spheres ---------- */
const UP = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _qy = new THREE.Quaternion();
function seg(parent, mat, r0, r1) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 12), typeof mat === 'string' ? M(mat) : mat);
  m.castShadow = true; m.receiveShadow = true; parent.add(m);
  const j = new THREE.Mesh(SPH, m.material); j.scale.setScalar(r1 * 1.03); j.castShadow = true; parent.add(j);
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

/* Athletic THPS-proportioned torso (waist taper + broad shoulders) */
function makeTorsoGeo(slim = 1, baggy = 1, hScale = 1) {
  const pts = [
    new THREE.Vector2(0.01, -0.02),
    new THREE.Vector2(0.145 * baggy, 0.0),
    new THREE.Vector2(0.150 * baggy, 0.09 * hScale),
    new THREE.Vector2(0.142 * slim * baggy, 0.21 * hScale),
    new THREE.Vector2(0.195 * slim, 0.38 * hScale),
    new THREE.Vector2(0.180 * slim, 0.46 * hScale),
    new THREE.Vector2(0.068, 0.49 * hScale),
    new THREE.Vector2(0.01, 0.49 * hScale)
  ];
  const g = new THREE.LatheGeometry(pts, 20);
  g.scale(1.08, 1, 0.68);
  g.computeVertexNormals();
  return g;
}

function makeHand(mat) {
  const g = new THREE.Group();
  part(g, BOX, mat, 0, 0, 0, 0.048, 0.068, 0.028);
  part(g, SPH, mat, 0, -0.036, 0, 0.024, 0.028, 0.016);
  part(g, BOX, mat, 0.028, -0.004, -0.01, 0.020, 0.036, 0.018, 0, 0, -0.5);
  return g;
}

function makeShoe(upper, sole, stripe, toeWhite = true) {
  const g = new THREE.Group();
  const sMat = MT(shoeTex(upper, sole, stripe), 0.86);
  part(g, BOX, sMat, 0, 0.046, -0.032, 0.112, 0.072, 0.235);
  part(g, BOX, M(sole, 0.82), 0, 0.012, -0.035, 0.122, 0.024, 0.258);
  if (toeWhite) part(g, SPH, M('#f2f2ec', 0.82), 0, 0.038, -0.140, 0.056, 0.034, 0.042);
  return g;
}

/* ---------- Heads (THPS 1/6.5–1/7 human proportions, soft plush for Pinco & Pooh) ---------- */
function makeHead(id) {
  const h = new THREE.Group();
  const isPlush = id === 'pinco' || id === 'pooh';
  const skinCol = { zee: '#d89862', asmon: '#e5b391', kaise: '#f0c4a2', bronny: '#885334', pinco: '#ff8fbe', pooh: '#f2bc38' }[id];
  const fMat = MT(faceTex(id), isPlush ? 0.96 : 0.88, 0.0);
  const headGeo = new THREE.SphereGeometry(1, 24, 18);
  headGeo.rotateY(Math.PI / 2);
  const skull = new THREE.Mesh(headGeo, fMat);
  skull.castShadow = true; skull.receiveShadow = true;

  if (id === 'zee') {
    skull.scale.set(0.118, 0.132, 0.122); h.add(skull);
    for (const s of [-1, 1]) part(h, SPH, M(skinCol, 0.88), s * 0.116, -0.008, 0.006, 0.019, 0.030, 0.016);
    part(h, CONE, M(skinCol, 0.88), 0, -0.012, -0.122, 0.014, 0.030, 0.016, -0.25, 0, 0);
    // messy spiky black hair poking out from front & sides under beanie (matches cut_zee.jpg!)
    const hair = M('#16141a', 0.92);
    const spikes = [
      [-0.082, 0.068, -0.098, 0.030, 0.078, 0.030, -0.62, 0, 0.72],
      [-0.030, 0.082, -0.112, 0.032, 0.084, 0.030, -0.72, 0, 0.24],
      [0.030, 0.082, -0.112, 0.032, 0.084, 0.030, -0.72, 0, -0.24],
      [0.082, 0.068, -0.098, 0.030, 0.078, 0.030, -0.62, 0, -0.72],
      [-0.116, 0.030, -0.036, 0.028, 0.068, 0.028, 0.1, 0, 1.05],
      [0.116, 0.030, -0.036, 0.028, 0.068, 0.028, 0.1, 0, -1.05],
      [-0.108, -0.002, 0.044, 0.030, 0.075, 0.034, 0.4, 0, 0.65],
      [0.108, -0.002, 0.044, 0.030, 0.075, 0.034, 0.4, 0, -0.65],
      [0, -0.014, 0.105, 0.086, 0.078, 0.040, 0.2, 0, 0]
    ];
    for (const sp of spikes) part(h, CONE, hair, ...sp);
    part(h, SPH, hair, 0, 0.008, 0.042, 0.118, 0.118, 0.098);
    // ribbed forest-green knit beanie tilted back
    const bMat = MT(clothTex('#258a3c', '#165824', '#34a34e', 'beanie'), 0.94);
    part(h, SPH, bMat, 0, 0.086, 0.026, 0.134, 0.112, 0.138, 0.24, 0, 0);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.030, 10, 24), bMat);
    cuff.position.set(0, 0.064, 0.012); cuff.rotation.x = Math.PI / 2 + 0.26; cuff.castShadow = true; h.add(cuff);
  } else if (id === 'asmon') {
    skull.scale.set(0.116, 0.134, 0.120); h.add(skull);
    for (const s of [-1, 1]) part(h, SPH, M(skinCol, 0.88), s * 0.114, -0.008, 0.006, 0.018, 0.030, 0.015);
    part(h, CONE, M(skinCol, 0.88), 0, -0.010, -0.120, 0.014, 0.032, 0.016, -0.22, 0, 0);
    // sculpted long straight center-parted brown hair (layered rounded locks, NOT a flat box!)
    const hair = MT(clothTex('#59351c', '#3d2210', '#6e4526', 'knit'), 0.90);
    const beard = MT(plushTex('#482914', '#301a0c', '#5b361c'), 0.94);
    // top crown with center part
    for (const s of [-1, 1]) {
      part(h, SPH, hair, s * 0.048, 0.082, 0.005, 0.082, 0.068, 0.118, 0, 0, -s * 0.24);
      // front-side straight locks framing face past shoulders
      part(h, CYL12, hair, s * 0.114, -0.085, 0.032, 0.028, 0.28, 0.044, 0.06, 0, -s * 0.06);
      part(h, CYL12, hair, s * 0.095, -0.11, 0.082, 0.036, 0.30, 0.044, 0.10, 0, -s * 0.04);
    }
    // layered back hair locks draping smoothly
    for (let i = -2; i <= 2; i++) {
      part(h, CYL12, hair, i * 0.044, -0.105, 0.096 - Math.abs(i) * 0.012, 0.036, 0.32, 0.038, 0.12, 0, -i * 0.03);
    }
    // sculpted full jaw beard keeping face & smile clearly readable
    part(h, SPH, beard, 0, -0.092, -0.056, 0.088, 0.062, 0.064);
    for (const s of [-1, 1]) part(h, SPH, beard, s * 0.076, -0.056, -0.048, 0.034, 0.054, 0.042);
  } else if (id === 'kaise') {
    skull.scale.set(0.112, 0.128, 0.116); h.add(skull);
    for (const s of [-1, 1]) part(h, SPH, M(skinCol, 0.88), s * 0.110, -0.008, 0.006, 0.016, 0.026, 0.014);
    part(h, CONE, M(skinCol, 0.88), 0, -0.012, -0.114, 0.012, 0.024, 0.013, -0.2, 0, 0);
    const hair = M('#16141c', 0.82);
    part(h, SPH, hair, 0, 0.044, 0.018, 0.128, 0.114, 0.126);
    for (const s of [-1, 1]) part(h, CYL12, hair, s * 0.110, -0.11, 0.024, 0.026, 0.32, 0.048, 0.05, 0, -s * 0.04);
    for (let i = -2; i <= 2; i++) part(h, CYL12, hair, i * 0.042, -0.14, 0.092 - Math.abs(i) * 0.01, 0.035, 0.38, 0.036, 0.09, 0, -i * 0.02);
    // wispy bangs
    for (let i = -3; i <= 3; i++) part(h, CONE, hair, i * 0.026, 0.068 - Math.abs(i) * 0.004, -0.106 + Math.abs(i) * 0.006, 0.009, 0.048, 0.009, Math.PI, 0, i * 0.1);
  } else if (id === 'bronny') {
    skull.scale.set(0.116, 0.132, 0.120); h.add(skull);
    for (const s of [-1, 1]) part(h, SPH, M(skinCol, 0.88), s * 0.114, -0.008, 0.006, 0.018, 0.028, 0.015);
    part(h, CONE, M(skinCol, 0.88), 0, -0.012, -0.118, 0.016, 0.026, 0.016, -0.2, 0, 0);
    const hair = M('#1b120c', 0.94);
    part(h, SPH, hair, 0, 0.056, 0.016, 0.124, 0.102, 0.124);
    for (let i = 0; i < 14; i++) part(h, SPH, hair, Math.cos(i * 2.4) * 0.076, 0.122 + (i % 3) * 0.008, Math.sin(i * 2.4) * 0.076 + 0.014, 0.034, 0.034, 0.034);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.018, 8, 24), M('#ff7a1c', 0.88));
    band.position.set(0, 0.058, 0.004); band.rotation.x = Math.PI / 2 - 0.12; h.add(band);
  } else if (id === 'pinco') {
    // Pink panther plush cat: pointed ears, cream snout, soft plush fabric
    skull.scale.set(0.175, 0.162, 0.162); h.add(skull);
    const pink = MT(plushTex('#ff8fbe', '#dc6a9c', '#ffabd0'), 0.96);
    const earIn = MT(plushTex('#ffd4e6', '#ebb5cc', '#ffe6f1'), 0.96);
    const cream = MT(plushTex('#fff4e4', '#e6d6c0', '#fffaf2'), 0.96);
    for (const s of [-1, 1]) {
      part(h, CONE, pink, s * 0.110, 0.178, 0.008, 0.058, 0.148, 0.042, 0, 0, -s * 0.34);
      part(h, CONE, earIn, s * 0.108, 0.170, -0.018, 0.034, 0.096, 0.018, 0, 0, -s * 0.34);
    }
    part(h, SPH, cream, 0, -0.038, -0.130, 0.092, 0.062, 0.074);
    part(h, SPH, M('#c23a6e', 0.88), 0, -0.014, -0.196, 0.026, 0.018, 0.015);
    for (const s of [-1, 1]) for (const k of [0, 1]) part(h, BOX, '#ffffff', s * 0.138, -0.028 - k * 0.028, -0.142, 0.105, 0.005, 0.005, 0, s * 0.35, s * (0.1 - k * 0.25));
  } else if (id === 'pooh') {
    // Golden-yellow plush bear: soft fleece texture, round ears, warm muzzle
    skull.scale.set(0.172, 0.160, 0.164); h.add(skull);
    const fur = MT(plushTex('#f2bc38', '#d49a20', '#fad266'), 0.96);
    const earIn = MT(plushTex('#d99b26', '#b87d14', '#e8b03a'), 0.96);
    for (const s of [-1, 1]) {
      part(h, SPH, fur, s * 0.136, 0.140, 0.016, 0.058, 0.058, 0.050);
      part(h, SPH, earIn, s * 0.132, 0.136, -0.020, 0.030, 0.030, 0.018);
    }
    part(h, SPH, MT(plushTex('#f7cd58', '#deb13a', '#ffe07d'), 0.96), 0, -0.036, -0.130, 0.076, 0.056, 0.062);
    part(h, SPH, M('#2b190e', 0.82), 0, -0.012, -0.188, 0.028, 0.020, 0.016);
  }
  return h;
}

export function makeRider(id) {
  const r = RIDERS.find((x) => x.id === id) || RIDERS[0];
  const root = new THREE.Group();
  const board = makeBoard(r);
  const body = new THREE.Group();
  const boardPivot = new THREE.Group(); boardPivot.add(board); root.add(boardPivot, body);
  const bean = id === 'bean', pooh = id === 'pooh', plush = id === 'pinco' || id === 'pooh';

  const pinkPlush = id === 'pinco' ? MT(plushTex('#ff8fbe', '#dc6a9c', '#ffabd0'), 0.96) : null;
  const poohPlush = id === 'pooh' ? MT(plushTex('#f2bc38', '#d49a20', '#fad266'), 0.96) : null;

  const mats = {
    zee: { skin: M('#d89862', 0.88), sleeve: MT(clothTex('#258a3c', '#185e28', '#33a34c', 'cloth'), 0.92), fore: MT(clothTex('#258a3c', '#185e28', '#33a34c', 'cloth'), 0.92), pants: MT(clothTex('#556134', '#3b4522', '#687442', 'cargo'), 0.93), shin: MT(clothTex('#556134', '#3b4522', '#687442', 'cargo'), 0.93), shoe: ['#1c1e24', '#f2f2ee', '#1c1e24', true] },
    asmon: { skin: M('#e5b391', 0.88), sleeve: MT(clothTex('#f2f0ea', '#d6d2c8', '#fbfaf6', 'cloth'), 0.91), fore: M('#e5b391', 0.88), pants: MT(clothTex('#385278', '#253854', '#4a6894', 'denim'), 0.92), shin: MT(clothTex('#385278', '#253854', '#4a6894', 'denim'), 0.92), shoe: ['#282830', '#eae8e0', '#333', true] },
    pinco: { skin: pinkPlush, sleeve: MT(clothTex('#8b909a', '#686d78', '#a3a8b2', 'knit'), 0.94), fore: pinkPlush, pants: MT(clothTex('#7a7f8a', '#5a5f6a', '#9398a3', 'knit'), 0.94), shin: pinkPlush, shoe: ['#ff8fbe', '#e670a0', '#c23a6e', false] },
    pooh: { skin: poohPlush, sleeve: MT(clothTex('#d62a2a', '#9c1919', '#ea4040', 'cloth'), 0.93), fore: poohPlush, pants: poohPlush, shin: poohPlush, shoe: ['#c93b2b', '#f4ead8', '#7a1f16', true] },
    bean: { skin: MT(plushTex('#7cc544', '#58992e', '#9be65e'), 0.88), sleeve: M('#7cc544', 0.88), fore: M('#7cc544', 0.88), pants: M('#58992e', 0.9), shin: M('#58992e', 0.9), shoe: ['#7a4a24', '#e8dec8', '#4a2a12', false] },
    kaise: { skin: M('#f0c4a2', 0.88), sleeve: MT(clothTex('#8c8e9a', '#686a76', '#a4a6b2', 'cloth'), 0.92), fore: MT(clothTex('#8c8e9a', '#686a76', '#a4a6b2', 'cloth'), 0.92), pants: MT(clothTex('#747582', '#565764', '#8b8c99', 'cloth'), 0.93), shin: MT(clothTex('#747582', '#565764', '#8b8c99', 'cloth'), 0.93), shoe: ['#e8e8ee', '#ffffff', '#b8b8c8', true] },
    bronny: { skin: M('#885334', 0.88), sleeve: M('#885334', 0.88), fore: M('#885334', 0.88), pants: M('#1f3b8c', 0.90), shin: M('#885334', 0.88), shoe: ['#ff7a1c', '#ffffff', '#1f3b8c', true] }
  }[id];

  const hips = new THREE.Group(), torso = new THREE.Group(), head = bean ? new THREE.Group() : makeHead(id);
  body.add(hips, torso, head);

  // Legs: Pooh has NO legs — floating shoes directly on the griptape!
  const legs = [0, 1].map(() => ({
    thigh: pooh ? null : seg(body, mats.pants, id === 'zee' ? 0.098 : 0.082, id === 'zee' ? 0.084 : 0.064),
    shin: pooh ? null : seg(body, mats.shin, id === 'zee' ? 0.080 : 0.062, id === 'zee' ? 0.064 : 0.048),
    foot: makeShoe(...mats.shoe)
  }));
  legs.forEach((l) => body.add(l.foot));

  // Arms: Mr Bean has NO arms!
  const arms = bean ? [] : [0, 1].map(() => ({
    up: seg(body, mats.sleeve, id === 'zee' ? 0.066 : 0.056, id === 'zee' ? 0.054 : 0.045),
    low: seg(body, mats.fore, id === 'zee' ? 0.052 : 0.044, id === 'zee' ? 0.042 : 0.036),
    hand: makeHand(mats.skin)
  }));
  arms.forEach((a) => body.add(a.hand));

  // Tail for Pinco (long curved plush pink panther tail)
  const tail = [];
  if (id === 'pinco') for (let i = 0; i < 26; i++) tail.push(part(body, SPH, pinkPlush, 0, 0, 0, 0.048 - i * 0.0005, 0.048 - i * 0.0005, 0.048 - i * 0.0005));

  if (!bean) {
    const slim = id === 'kaise' ? 0.86 : 1.0;
    const baggy = id === 'zee' ? 1.12 : (id === 'pooh' ? 1.18 : 1.0);
    const hScale = pooh ? 0.82 : (id === 'pinco' ? 0.90 : 1.0);
    const tMesh = new THREE.Mesh(makeTorsoGeo(slim, baggy, hScale), MT(torsoTex(id), plush ? 0.95 : 0.92));
    tMesh.castShadow = true; tMesh.receiveShadow = true;
    torso.add(tMesh);
    // real sculpted neck with subtle collar AO
    part(torso, CYL12, mats.skin, 0, 0.51 * hScale, 0, 0.044, 0.095, 0.044);
    part(hips, SPH, mats.pants, 0, 0, 0, 0.155 * baggy, 0.10, 0.118 * baggy);
    // shoulder caps for natural silhouette
    for (const s of [-1, 1]) part(torso, SPH, mats.sleeve, s * 0.185 * slim, 0.41 * hScale, 0, 0.068, 0.062, 0.062);

    if (id === 'zee') {
      // Green hood resting behind neck/shoulders
      const hMat = mats.sleeve;
      part(torso, SPH, hMat, 0, 0.44, 0.095, 0.155, 0.088, 0.105, 0.35, 0, 0);
      part(torso, SPH, '#154e22', 0, 0.43, 0.085, 0.10, 0.055, 0.068);
      // 3D cargo pockets + silver wallet chain on right hip!
      for (const s of [-1, 1]) part(hips, BOX, '#48542a', s * 0.158, -0.05, 0.01, 0.045, 0.11, 0.10);
      const chain = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.011, 6, 16, Math.PI), M('#d8e0ea', 0.28, 0.82));
      chain.position.set(0.154, -0.02, -0.02); chain.rotation.set(0, Math.PI / 2, Math.PI); hips.add(chain);
    }
    if (id === 'pooh') {
      // Chubby golden bear belly peeking beneath red shirt (NO money bag or pouch!)
      part(hips, SPH, poohPlush, 0, -0.01, -0.02, 0.195, 0.145, 0.175);
      part(hips, SPH, poohPlush, 0, 0.01, 0.15, 0.050, 0.050, 0.050);
    }
    if (id === 'kaise') part(torso, SPH, '#757783', 0, 0.44, 0.082, 0.125, 0.070, 0.078);
  } else {
    // Mr Bean: pea pod, ONE tooth, NO arms
    const podMat = MT(plushTex('#7fd141', '#5aa028', '#9ce65f'), 0.88);
    part(torso, SPH, podMat, 0, 0.30, 0.02, 0.215, 0.48, 0.185);
    part(torso, CONE, M('#4e9126', 0.88), 0.05, 0.82, 0.02, 0.060, 0.19, 0.060, 0, 0, -0.45);
    for (let i = 0; i < 3; i++) part(torso, SPH, M('#9ce35b', 0.86), 0, 0.04 + i * 0.23, -0.090, 0.138, 0.132, 0.115);
    for (const s of [-1, 1]) part(torso, SPH, M('#4e9126', 0.88), s * 0.185, 0.26, 0.03, 0.048, 0.42, 0.118);
    const face = new THREE.Group(); face.position.set(0, 0.43, -0.178); torso.add(face);
    for (const s of [-1, 1]) {
      part(face, SPH, '#faf8f4', s * 0.068, 0.075, -0.018, 0.038, 0.040, 0.028);
      part(face, SPH, '#1b1414', s * 0.068, 0.075, -0.042, 0.020, 0.022, 0.016);
    }
    part(face, SPH, '#3b1a14', 0, -0.042, -0.028, 0.080, 0.044, 0.020);
    part(face, BOX, '#ffffff', 0.012, -0.016, -0.048, 0.036, 0.036, 0.014); // ONE tooth
  }

  const v = () => new THREE.Vector3();
  const hipC = v(), chest = v(), knee = v(), elbow = v(), sh = v(), hipJ = v(), foot = v(), hand = v(), fwd = v(), right = v(), bend = v(), upv = v();
  const _w0 = v(), _w1 = v();

  function pose(p, t) {
    const yaw = p.yaw;
    fwd.set(Math.sin(yaw), 0, -Math.cos(yaw)); right.set(Math.cos(yaw), 0, Math.sin(yaw));
    const L = p.L, R = p.R;
    const footBase = Math.min(L[2], R[2]);
    // Pooh's body hovers just above his floating shoes (hipH=0.28 -> ~8-10cm clearance!)
    const hipH = pooh ? 0.28 : (id === 'pinco' ? 0.72 : p.hip);
    const hScale = pooh ? 0.82 : (id === 'pinco' ? 0.90 : 1.0);
    hipC.set((L[0] + R[0]) / 2 + p.lean * 0.5, DECK_Y + hipH + footBase * 0.85 - p.crouch * (pooh ? 0.45 : 0.92), (L[1] + R[1]) / 2);
    upv.set(p.lean * 0.85, 1, 0).addScaledVector(fwd, p.crouch * 0.75).normalize();
    hips.position.copy(hipC); hips.rotation.set(0, -yaw, 0);
    torso.position.copy(hipC);
    torso.quaternion.setFromUnitVectors(UP, upv).multiply(_qy.setFromAxisAngle(UP, -(bean ? yaw * 0.3 + p.head * 0.7 : yaw)));
    chest.copy(hipC).addScaledVector(upv, 0.40 * hScale);
    head.position.copy(hipC).addScaledVector(upv, (pooh ? 0.57 : (id === 'pinco' ? 0.62 : 0.64)));
    head.rotation.set(0, -p.head, -p.lean * 0.25, 'YXZ');

    const l1 = id === 'pinco' ? 0.39 : 0.46, l2 = id === 'pinco' ? 0.38 : 0.45;
    [L, R].forEach((f, i) => {
      const s = i ? 1 : -1, l = legs[i];
      const baseY = deckYAt(f[1]);
      foot.set(f[0], baseY + f[2], f[1]);
      l.foot.position.copy(foot); l.foot.rotation.y = -f[3];
      if (!pooh) {
        foot.y += 0.080;
        hipJ.copy(hipC).addScaledVector(right, s * 0.088);
        bend.copy(fwd).addScaledVector(right, s * 0.35);
        ik(knee, hipJ, foot, l1, l2, bend);
        span(l.thigh, hipJ, knee); span(l.shin, knee, foot);
      }
    });
    const a1 = pooh ? 0.24 : 0.30, a2 = pooh ? 0.23 : 0.29;
    const shOff = id === 'kaise' ? 0.175 : (pooh ? 0.185 : 0.20);
    arms.forEach((a, i) => {
      const s = i ? 1 : -1, h = i ? p.hr : p.hl;
      sh.copy(chest).addScaledVector(right, s * shOff).addScaledVector(upv, 0.01);
      hand.copy(sh).addScaledVector(right, s * h[0]).addScaledVector(fwd, h[2]); hand.y += h[1];
      bend.copy(fwd).multiplyScalar(-0.6).addScaledVector(right, s * 0.5); bend.y -= 0.7;
      ik(elbow, sh, hand, a1, a2, bend);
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

  /* Measure exact foot-sole-to-deck distances in boardPivot local space for automated QA */
  function footStats() {
    root.updateMatrixWorld(true);
    const out = legs.map((l) => {
      _w0.set(0, 0, -0.03);
      l.foot.localToWorld(_w0);
      _w1.copy(_w0);
      boardPivot.worldToLocal(_w1);
      const surfY = deckYAt(_w1.z) - DECK_Y;
      const dy = _w1.y - surfY;
      const onBoard = Math.abs(_w1.x) <= 0.23 && Math.abs(_w1.z) <= 0.74;
      return { x: +_w1.x.toFixed(3), y: +_w1.y.toFixed(3), z: +_w1.z.toFixed(3), dy: +dy.toFixed(4), onBoard };
    });
    return {
      L: out[0], R: out[1],
      maxGap: +Math.max(Math.abs(out[0].dy), Math.abs(out[1].dy)).toFixed(4),
      maxPosGap: +Math.max(0, out[0].dy, out[1].dy).toFixed(4),
      bothOnBoard: out[0].onBoard && out[1].onBoard
    };
  }

  return { root, body, board, boardPivot, pose, footStats, id, info: r };
}
