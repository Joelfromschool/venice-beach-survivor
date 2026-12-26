import * as THREE from '../vendor/three.module.js';
import { M, EM, mesh, box, cyl, sph } from './models.js?v=2.0.0';

// Procedural canvas textures for crisp industrial detail (no AI art)
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const k = 3; // draw at 3x for crisp detail on retina phones, then weather it
  const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); draw(g, w, h);
  for (let i = 0; i < w * h / 14; i++) { g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.12)'; g.fillRect(Math.random() * w, Math.random() * h, Math.random() * 1.4, Math.random() * 1.4); }
  for (let i = 0; i < 9; i++) { const x = Math.random() * w, y = Math.random() * h, l = 5 + Math.random() * h * 0.3, gr = g.createLinearGradient(x, y, x, y + l); gr.addColorStop(0, 'rgba(95,52,22,0.32)'); gr.addColorStop(1, 'rgba(95,52,22,0)'); g.fillStyle = gr; g.fillRect(x, y, 1 + Math.random() * 2, l); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const TEX = {
  plate: canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#3a4650'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#232c33'; g.lineWidth = 3;
    for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
    g.fillStyle = '#5a6873';
    for (let x = 8; x < w; x += 64) for (let y = 8; y < h; y += 64) { for (const [dx, dy] of [[0,0],[44,0],[0,44],[44,44]]) { g.beginPath(); g.arc(x+dx, y+dy, 2.5, 0, 7); g.fill(); } }
    g.fillStyle = 'rgba(255,255,255,0.04)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random()*w, Math.random()*h, 6, 2);
  }),
  grate: canvasTex(64, 64, (g, w, h) => {
    g.fillStyle = '#1d252b'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#46535c';
    for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 3, h);
    for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 3);
  }),
  concrete: canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#5b6168'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${Math.random() > .5 ? 255 : 0},${Math.random() > .5 ? 255 : 0},${Math.random() > .5 ? 255 : 0},0.05)`; g.fillRect(Math.random()*w, Math.random()*h, 3, 3); }
    g.strokeStyle = '#3d4248'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w/2, 0); g.lineTo(w/2, h); g.stroke();
    g.fillStyle = '#c9a83a'; g.fillRect(0, h - 10, w, 5);
  }),
  wall: canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#2c3a44'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#344550'; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 28);
    g.strokeStyle = '#1a242b'; g.lineWidth = 2; for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#1a242b'; for (let x = 6; x < w; x += 32) for (let y = 6; y < h; y += 32) { g.fillRect(x, y, 3, 3); g.fillRect(x + 20, y + 20, 3, 3); }
    g.fillStyle = '#b8902e'; g.fillRect(0, h - 14, w, 6);
  }),
  hazard: canvasTex(64, 16, (g, w, h) => {
    g.fillStyle = '#d6a820'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1b';
    for (let x = -16; x < w + 16; x += 16) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 8, 0); g.lineTo(x + 16, 0); g.lineTo(x + 8, h); g.fill(); }
  }),
  brick: canvasTex(128, 64, (g, w, h) => {
    g.fillStyle = '#3b3532'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a423d';
    for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < w; x += 32) g.fillRect(x + 1, y + 1, 30, 14);
  }),
};
function lam(map, color = 0xffffff, rx, ry) { const m = map.clone(); m.needsUpdate = true; if (rx) m.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ map: m, bumpMap: m, bumpScale: 2.2, color, roughness: 0.62, metalness: 0.22 }); }

function sidingTex() {
  return canvasTex(128, 64, (g, w, h) => {
    g.fillStyle = '#7a3430'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x, 0, 1.5, h); g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(x + 1.5, 0, 1, h); }
    g.fillStyle = '#c8a04a'; g.fillRect(0, h - 14, w, 3); g.fillStyle = '#33363d'; g.fillRect(0, 0, w, 7);
    g.fillStyle = '#d8c9a0'; for (let x = 4; x < w; x += 8) { g.fillRect(x, 3, 1.5, 1.5); g.fillRect(x, h - 6, 1.5, 1.5); }
  });
}

// ---------- atmosphere ----------
const beamTex = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 128; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 128); return new THREE.CanvasTexture(c); })();
export function lightShaft(p, x, y, z, color, h = 5, r = 1.6, opacity = 0.22) {
  return mesh(new THREE.CylinderGeometry(0.12, r, h, 20, 1, true), new THREE.MeshBasicMaterial({ map: beamTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), x, y - h / 2, z, p);
}
export function motes(p, anim, color, n = 140, spread = 24, height = 9) {
  const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([(Math.random() - 0.5) * spread, Math.random() * height, (Math.random() - 0.5) * spread], i * 3);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.09, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
  pts.frustumCulled = false; p.add(pts);
  anim.push({ obj: pts, tick: (dt) => { for (let i = 1; i < n * 3; i += 3) { pos[i] += dt * (0.25 + (i % 7) * 0.07); if (pos[i] > height) pos[i] = 0; } geo.attributes.position.needsUpdate = true; } });
}
// reactor heart: plasma column inside counter-spinning containment rings
export function reactorCore(p, anim, x, y, z) {
  const add = (r, o) => mesh(new THREE.CylinderGeometry(r, r, 18, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x55ffc0, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false }), x, y + 4, z, p);
  add(0.22, 0.55); add(0.6, 0.16); add(1.2, 0.06);
  for (let i = 0; i < 3; i++) {
    const tilt = new THREE.Group(); tilt.position.set(x, y, z); tilt.rotation.x = Math.PI / 2 + (i - 1) * 0.42; p.add(tilt);
    const ring = new THREE.Group(); tilt.add(ring);
    const r = 2.5 + i * 0.55;
    mesh(new THREE.TorusGeometry(r, 0.13, 10, 56), new THREE.MeshStandardMaterial({ color: 0x8a7444, metalness: 0.8, roughness: 0.35 }), 0, 0, 0, ring);
    for (let k = 0; k < 8; k++) box(0.34, 0.34, 0.34, EM(0x7dffd0, 0x22ee99, 1.4), Math.cos(k / 8 * 6.283) * r, Math.sin(k / 8 * 6.283) * r, 0, ring);
    anim.push({ obj: ring, tick: (dt) => { ring.rotation.z += dt * (i % 2 ? -0.7 : 0.5); } });
  }
}

export function skyDome(top, bottom) {
  const geo = new THREE.SphereGeometry(120, 16, 12);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color(top) }, bottom: { value: new THREE.Color(bottom) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);} ',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(vP.y/80.0, 0.0, 1.0); gl_FragColor = vec4(mix(bottom, top, pow(h, 0.7)), 1.0);} ',
  });
  return new THREE.Mesh(geo, mat);
}

function pipe(p, x, y, z, len, r, axis = 'x', color = 0x5c6b74) {
  const m = cyl(r, r, len, 8, M(color), x, y, z, p);
  if (axis === 'x') m.rotation.z = Math.PI / 2; if (axis === 'z') m.rotation.x = Math.PI / 2;
  return m;
}
function railing(p, x1, z1, x2, z2, y = 0, color = 0x8a949c) {
  const len = Math.hypot(x2 - x1, z2 - z1); const ang = Math.atan2(z2 - z1, x2 - x1);
  const g = new THREE.Group(); g.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); g.rotation.y = -ang; p.add(g);
  box(len, 0.07, 0.07, M(color), 0, 1.0, 0, g); box(len, 0.05, 0.05, M(color), 0, 0.55, 0, g);
  const n = Math.max(1, Math.round(len / 1.5));
  for (let i = 0; i <= n; i++) box(0.08, 1.0, 0.08, M(color), -len / 2 + (len * i) / n, 0.5, 0, g);
  return g;
}
function lamp(p, x, y, z, color = 0xffb347, intensity = 1) {
  box(0.5, 0.18, 0.3, M(0x22282d), x, y, z, p);
  const l = box(0.4, 0.06, 0.22, EM(color, color, intensity), x, y - 0.11, z, p);
  return l;
}
export function steamPuff(color = 0xdde8ea) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 2, 32, 32, 30); grd.addColorStop(0, 'rgba(255,255,255,0.8)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.5, depthWrite: false, color }));
  return s;
}

export function makeChest(open = false) {
  const g = new THREE.Group();
  box(0.8, 0.5, 0.55, M(0x7a4e28), 0, 0.25, 0, g);
  const lid = new THREE.Group(); lid.position.set(0, 0.5, -0.27); g.add(lid);
  box(0.82, 0.22, 0.57, M(0x8d5c30), 0, 0.1, 0.27, lid);
  box(0.84, 0.08, 0.06, M(0xd8b24a), 0, 0.3, 0, g); box(0.12, 0.16, 0.04, M(0xd8b24a), 0, 0.45, 0.29, g);
  if (open) lid.rotation.x = -1.9;
  g.userData.lid = lid;
  return g;
}
export function makeMateria(color) {
  const g = new THREE.Group();
  const s = sph(0.22, new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.6, shininess: 90, transparent: true, opacity: 0.92 }), 0, 0, 0, g, 12);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamPuff().material.map, color, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(1.2); g.add(glow);
  return g;
}
export function makeSavePoint() {
  const g = new THREE.Group();
  const ring = mesh(new THREE.TorusGeometry(0.6, 0.05, 6, 24), EM(0x66ffee, 0x33ddcc, 1), 0, 0.04, 0, g); ring.rotation.x = Math.PI / 2;
  const core = mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshPhongMaterial({ color: 0x88ffee, emissive: 0x33eecc, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 }), 0, 0.9, 0, g);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamPuff().material.map, color: 0x66ffdd, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(2.2); glow.position.y = 0.9; g.add(glow);
  g.userData.core = core;
  return g;
}
export function makeBomb() {
  const g = new THREE.Group();
  box(0.9, 0.6, 0.6, M(0x5a4a32), 0, 0.3, 0, g);
  box(0.92, 0.1, 0.62, M(0x3a3020), 0, 0.45, 0, g);
  const led = sph(0.07, EM(0xff2020, 0xff0000, 1.5), 0.25, 0.62, 0.2, g, 6);
  box(0.3, 0.16, 0.02, EM(0x66ff66, 0x22cc22, 1), -0.15, 0.35, 0.31, g);
  g.userData.led = led;
  return g;
}

// City skyline silhouette with lit windows
function skyline(p, z, baseY, spread, color = 0x0d1a24) {
  for (let i = 0; i < 26; i++) {
    const x = -spread + (i / 25) * spread * 2 + (Math.random() - 0.5) * 2;
    const h = 4 + Math.random() * 14, w = 2 + Math.random() * 3;
    box(w, h, 3, M(color), x, baseY + h / 2, z - Math.random() * 6, p);
    for (let yy = baseY + 1; yy < baseY + h - 0.6; yy += 1.4) for (let k = -1; k <= 1; k++) if (Math.random() > 0.35) box(0.34, 0.42, 0.05, EM(0xffd27a, 0xffb040, 1.3), x + k * w * 0.28, yy, z + 1.55, p);
  }
}

// ---------------- SCENES ----------------
// Each builder returns { group, walk, spawn, npcs, exits, interact, cam, lights, anim:[], steam:[] }
export function buildStation() {
  const g = new THREE.Group(); const anim = [], steam = [];
  g.add(skyDome(0x02060f, 0x123040));
  // ground far below platform (city)
  const far = mesh(new THREE.PlaneGeometry(200, 200), M(0x0a141c), 0, -8, 0, g); far.rotation.x = -Math.PI / 2;
  skyline(g, -26, -1, 40, 0x1a2c3c);
  skyline(g, -40, -8, 60, 0x08121a);
  // distant reactors glowing
  for (const x of [-22, 18, 34]) { cyl(1.6, 2.4, 9, 8, M(0x1a2a33), x, -3, -34, g); sph(1.2, EM(0x55ffaa, 0x22dd77, 1.2), x, 2, -34, g, 8); }
  // platform
  const plat = box(26, 1.2, 9, lam(TEX.concrete, 0xffffff, 8, 3), 0, -0.6, 0, g);
  // edge hazard strip
  box(26, 0.02, 0.5, lam(TEX.hazard, 0xffffff, 20, 1), 0, 0.01, -4.2, g);
  // tracks
  const bed = box(40, 0.6, 5, M(0x1c1f22), 0, -1.3, -7, g);
  for (let x = -20; x < 20; x += 0.9) box(0.3, 0.15, 4.2, M(0x3a2c22), x, -0.95, -7, g);
  for (const z of [-8.2, -5.8]) box(40, 0.18, 0.12, M(0x8c9298), 0, -0.8, z, g);
  // train
  const train = new THREE.Group(); g.add(train); train.position.set(0, 0, -7);
  for (let i = 0; i < 3; i++) {
    const cx = -4 + i * 7.2;
    const car = box(6.8, 3.2, 3.2, lam(sidingTex(), 0xffffff, 3, 1), cx, 1.0, 0, train);
    for (const bx of [-2.2, 2.2]) box(2.0, 0.35, 2.7, M(0x23262b, { metalness: 0.6 }), cx + bx, -0.65, 0, train);
    box(5.6, 0.22, 1.6, M(0x4a515a, { metalness: 0.6 }), cx, 3.1, 0, train);
    box(6.9, 0.5, 3.3, M(0x2c2f36), cx, 2.75, 0, train); // roof
    box(6.85, 0.25, 3.25, M(0xc9a24a), cx, 0.1, 0, train);
    for (let w = 0; w < 4; w++) box(1.0, 0.9, 0.05, EM(0xffd58a, 0xffb050, 0.8), cx - 2.4 + w * 1.6, 1.5, 1.62, train);
    box(0.9, 2.2, 0.06, M(0x3a1c1c), cx + 2.9, 0.8, 1.62, train);
    for (const wx of [-2.2, 2.2]) for (const wz of [-1.1, 1.1]) { const wh = cyl(0.5, 0.5, 0.2, 10, M(0x15171a), cx + wx, -0.9, wz, train); wh.rotation.x = Math.PI / 2; }
  }
  { // engine nose with headlamps and cow-catcher
    const nose = box(1.6, 2.5, 3.0, M(0x3a3f49, { metalness: 0.65, roughness: 0.4 }), 14.6, 0.75, 0, train);
    const slope = box(1.2, 1.1, 3.0, M(0x6a2c28, { metalness: 0.5 }), 14.45, 2.2, 0, train); slope.rotation.z = -0.55;
    for (const wz of [-0.9, 0.9]) { sph(0.2, EM(0xfff2c0, 0xffdd88, 2.2), 15.42, 1.2, wz, train, 8); const sh = lightShaft(train, 18.4, 4.2, wz, 0xffe6a0, 6, 0.9, 0.2); sh.position.set(18.4, 1.2, wz); sh.rotation.z = Math.PI / 2; }
    const guard = box(0.8, 0.6, 3.2, lam(TEX.hazard, 0xffffff, 3, 1), 15.3, -0.35, 0, train); guard.rotation.z = 0.5;
  }
  // overhead steel truss and lamp light
  for (const z of [-4.0]) { box(24, 0.16, 0.16, M(0x55626c, { metalness: 0.6 }), 0, 5.05, z, g); box(24, 0.12, 0.12, M(0x55626c, { metalness: 0.6 }), 0, 4.45, z, g); for (let x = -11.5; x < 12; x += 1) { const d = box(0.07, 0.82, 0.07, M(0x46525b), x, 4.75, z, g); d.rotation.z = (Math.round(x) % 2 ? 0.7 : -0.7); } }
  for (const x of [-7, 0, 7]) lightShaft(g, x, 4.75, -3.7, 0xffb860, 4.7, 1.9, 0.18);
  motes(g, anim, 0x66ffc8, 70, 30, 8);
  // station roof & pillars
  for (const x of [-10, -3.5, 3.5, 10]) { box(0.45, 5, 0.45, M(0x3b4750), x, 2.5, -4.0, g); box(0.7, 0.3, 0.7, M(0x2a333a), x, 0.15, -4.0, g); }
  // roof: open glass canopy strips (kept thin so the camera above never gets blocked)
  for (const x of [-7, 0, 7]) lamp(g, x, 4.85, -3.9, 0xffc070);
  // sign
  const signTex = canvasTex(256, 64, (gg) => { gg.fillStyle = '#0b2a4a'; gg.fillRect(0, 0, 256, 64); gg.strokeStyle = '#d8e4ee'; gg.lineWidth = 4; gg.strokeRect(3, 3, 250, 58); gg.fillStyle = '#ffffff'; gg.font = 'bold 30px sans-serif'; gg.textAlign = 'center'; gg.fillText('SECTOR 1', 128, 42); });
  const sign = mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }), -6.2, 3.6, -3.75, g); box(0.1, 1.2, 0.1, M(0x22282d), -7.4, 4.5, -3.8, g); box(0.1, 1.2, 0.1, M(0x22282d), -5.0, 4.5, -3.8, g);
  // benches, crates
  box(2.2, 0.12, 0.6, M(0x6b4a2e), -7, 0.5, 2.6, g); for (const x of [-7.9, -6.1]) box(0.1, 0.5, 0.5, M(0x333), x, 0.25, 2.6, g);
  box(0.9, 0.9, 0.9, M(0x6e5a3a), 8.5, 0.45, 3.2, g); box(0.8, 0.8, 0.8, M(0x5e4c30), 9.4, 0.4, 3.4, g);
  // back wall with stairs exit (right)
  box(9.0, 1.1, 0.5, lam(TEX.brick, 0xffffff, 3, 1), -7.8, 0.55, 4.6, g); box(9.0, 1.1, 0.5, lam(TEX.brick, 0xffffff, 3, 1), 7.2, 0.55, 4.6, g);
  const stairs = new THREE.Group(); stairs.position.set(10.5, 0, 4.3); g.add(stairs);
  for (let i = 0; i < 5; i++) box(2.6, 0.25, 0.5, M(0x6a7078), 0, 0.12 + i * 0.25, -i * 0.0 + 0.0, stairs);
  box(2.8, 3, 0.2, M(0x0a0f14), 10.5, 1.9, 4.32, g);
  // steam vents
  for (const x of [-11, 5]) { cyl(0.25, 0.3, 0.6, 8, M(0x4a555c), x, 0.3, -3.6, g); steam.push(new THREE.Vector3(x, 0.7, -3.6)); }
  const key = new THREE.DirectionalLight(0xbfd4ff, 1.4); key.position.set(-6, 12, 8); g.add(key);
  g.add(new THREE.HemisphereLight(0x6f9fbf, 0x2a2018, 1.1));
  const warm = new THREE.PointLight(0xffb060, 30, 20); warm.position.set(0, 4, 1); g.add(warm);
  return { group: g, anim, steam, fog: [0x0a1a26, 25, 70],
    walk: [{ x1: -12, x2: 12, z1: -3.8, z2: 4.1 }], spawn: { x: -1, z: -2 },
    cam: { pitch: 0.62, dist: 14, look: 1.0 } };
}

export function buildGate() {
  const g = new THREE.Group(); const anim = [], steam = [];
  g.add(skyDome(0x030810, 0x0e2630));
  const far = mesh(new THREE.PlaneGeometry(200, 200), M(0x0a141a), 0, -6, 0, g); far.rotation.x = -Math.PI / 2;
  skyline(g, -30, -6, 40);
  // yard floor
  box(22, 1, 18, lam(TEX.plate, 0xb0b8be, 8, 6), 0, -0.5, 0, g);
  // reactor building facade at back
  box(20, 12, 2, lam(TEX.wall, 0xffffff, 6, 4), 0, 6, -9, g);
  cyl(4, 5, 10, 10, M(0x2e3e48), 0, 16, -11, g);
  sph(2.2, EM(0x55ffaa, 0x22dd77, 1.0), 0, 21.5, -11, g, 8);
  for (const x of [-7, 7]) { pipe(g, x, 6, -7.8, 12, 0.45, 'y', 0x6b5a3a); }
  pipe(g, 0, 9.5, -7.8, 18, 0.4, 'x', 0x6b5a3a);
  // big gate door
  const door = new THREE.Group(); door.position.set(0, 0, -7.9); g.add(door);
  box(4.4, 5, 0.3, M(0x4d5a64), 0, 2.5, 0, door);
  box(0.08, 5, 0.34, M(0x202830), 0, 2.5, 0, door);
  box(4.6, 0.3, 0.4, lam(TEX.hazard, 0xffffff, 6, 1), 0, 5.1, 0, door);
  // laser grid in front of door
  const lasers = new THREE.Group(); g.add(lasers);
  for (let i = 0; i < 7; i++) box(5.2, 0.05, 0.05, EM(0xff3040, 0xff1020, 1.5, { transparent: true, opacity: 0.85 }), 0, 0.5 + i * 0.65, -7.4, lasers);
  for (const x of [-2.7, 2.7]) { box(0.3, 5.2, 0.3, M(0x333c44), x, 2.6, -7.4, g); sph(0.12, EM(0xff3030, 0xff0000, 1.2), x, 5.3, -7.4, g, 6); }
  // terminal
  const term = new THREE.Group(); term.position.set(3.6, 0, -6.6); g.add(term);
  box(0.8, 1.2, 0.6, M(0x3a4650), 0, 0.6, 0, term); const scr = box(0.6, 0.4, 0.05, EM(0x44ff88, 0x22cc66, 1), 0, 1.0, 0.31, term); scr.rotation.x = -0.4;
  // side walls / fences
  for (const s of [-1, 1]) { box(0.5, 3, 18, lam(TEX.wall, 0xffffff, 6, 1), s * 11, 1.5, 0, g); }
  box(9, 3, 0.5, lam(TEX.wall, 0xffffff, 3, 1), -6.5, 1.5, 9, g); box(9, 3, 0.5, lam(TEX.wall, 0xffffff, 3, 1), 6.5, 1.5, 9, g);
  
  for (const x of [-6, 6]) lamp(g, x, 6, -7.6, 0xffb347);
  for (const x of [-8, 8]) { box(1.2, 1.2, 1.2, M(0x6e5a3a), x, 0.6, 5, g); }
  steam.push(new THREE.Vector3(-5, 0.2, -6)); steam.push(new THREE.Vector3(6, 0.2, 2));
  for (const x of [-6, 6]) lightShaft(g, x, 5.9, -7.3, 0xffb860, 5.9, 2.2, 0.22);
  for (const x of [-9.3, 9.3]) { pipe(g, x, 0.5, -1, 15, 0.32, 'z', 0x7a5636); pipe(g, x, 1.2, -1, 15, 0.18, 'z', 0x4f6a70); for (let z = -6; z <= 6; z += 3) box(0.8, 1.6, 0.25, M(0x313b42, { metalness: 0.6 }), x, 0.8, z, g); }
  motes(g, anim, 0x66ffc8, 90, 22, 9);
  const key = new THREE.DirectionalLight(0xbfd4ff, 1.2); key.position.set(5, 12, 8); g.add(key);
  g.add(new THREE.HemisphereLight(0x6f9fbf, 0x202830, 1.0));
  const gl = new THREE.PointLight(0x55ffaa, 20, 18); gl.position.set(0, 12, -8); g.add(gl);
  return { group: g, anim, steam, fog: [0x081820, 22, 60], door, lasers,
    walk: [{ x1: -10, x2: 10, z1: -6.8, z2: 8.5 }], spawn: { x: 0, z: 6.2 },
    cam: { pitch: 0.66, dist: 16, look: 1.2 } };
}

export function buildHall() {
  const g = new THREE.Group(); const anim = [], steam = [];
  // interior corridor
  box(10, 1, 30, lam(TEX.plate, 0xb8c0c6, 4, 10), 0, -0.5, 0, g);
  for (const s of [-1, 1]) {
    box(0.6, 6, 30, lam(TEX.wall, 0xffffff, 10, 2), s * 5.2, 3, 0, g);
    pipe(g, s * 4.7, 4.6, 0, 30, 0.25, 'z', 0x7a6a48);
    pipe(g, s * 4.7, 3.9, 0, 30, 0.18, 'z', 0x4f6a70);
  }
  box(10, 0.4, 30, M(0x1d262c), 0, 6, 0, g);
  for (let z = -12; z <= 12; z += 6) { lamp(g, 0, 5.8, z, 0x9fe8ff, 0.9); }
  // laser doors midway
  const lasers = new THREE.Group(); g.add(lasers);
  for (let i = 0; i < 8; i++) box(9.6, 0.05, 0.05, EM(0xff3040, 0xff1020, 1.5, { transparent: true, opacity: 0.85 }), 0, 0.4 + i * 0.65, -1, lasers);
  for (const s of [-1, 1]) box(0.4, 5.4, 0.5, M(0x333c44), s * 4.8, 2.7, -1, g);
  const term = new THREE.Group(); term.position.set(4.2, 0, 0.4); g.add(term);
  box(0.7, 1.2, 0.6, M(0x3a4650), 0, 0.6, 0, term); box(0.5, 0.36, 0.05, EM(0x44ff88, 0x22cc66, 1), 0, 1.0, -0.31, term);
  // elevator at far end
  const elev = new THREE.Group(); elev.position.set(0, 0, -14.6); g.add(elev);
  box(4.4, 4.6, 0.3, M(0x59656e), 0, 2.3, 0, elev);
  box(0.06, 4.6, 0.34, M(0x1d242a), 0, 2.3, 0, elev);
  box(4.8, 0.3, 0.4, lam(TEX.hazard, 0xffffff, 6, 1), 0, 4.7, 0, elev);
  sph(0.12, EM(0x44ff88, 0x22cc66, 1.2), 2.6, 2.4, 0.1, elev, 6);
  box(10, 6, 0.5, lam(TEX.wall, 0xffffff, 4, 2), 0, 3, -15, g);
  
  for (let z = -10; z <= 10; z += 5) box(10, 0.02, 0.6, lam(TEX.hazard, 0xffffff, 12, 1), 0, 0.01, z + 2.5, g);
  steam.push(new THREE.Vector3(-4.2, 0.2, 6));
  for (let z = -12; z <= 12; z += 6) { lightShaft(g, 0, 5.7, z, 0x9fe8ff, 5.7, 2.1, 0.13); for (const s of [-1, 1]) { box(0.35, 6, 0.5, M(0x3d4a54, { metalness: 0.6 }), s * 4.8, 3, z + 3, g); box(0.06, 0.1, 3.6, EM(0x44ffaa, 0x22dd77, 1.3), s * 4.86, 1.5, z, g); } box(10, 0.3, 0.4, M(0x33404a, { metalness: 0.6 }), 0, 5.7, z + 3, g); }
  motes(g, anim, 0x9fe8ff, 50, 9, 5);
  g.add(new THREE.HemisphereLight(0x9fd0e0, 0x202830, 1.1));
  const key = new THREE.DirectionalLight(0xcfe6ff, 1.0); key.position.set(3, 10, 6); g.add(key);
  return { group: g, anim, steam, fog: [0x0a1820, 18, 45], lasers,
    walk: [{ x1: -4.4, x2: 4.4, z1: -14, z2: 14 }], spawn: { x: 0, z: 12.5 },
    cam: { pitch: 0.30, dist: 12, look: 1.6 } };
}


// lower industrial deck behind the near edge so the camera never stares into a flat green void
function lowerWorks(root, z0, y = -5.2) {
  const g = new THREE.Group(); g.position.y = y + 5.2; root.add(g);
  box(26, 0.6, 16, lam(TEX.plate, 0x9aa6ae, 8, 5), 0, y, z0 + 8, g);
  for (const x of [-9, -4.5, 4.5, 9]) {
    box(1.0, 5, 1.0, M(0x3c4a52), x, -2.6, z0 + 2.5, g);
    box(1.4, 0.4, 1.4, M(0x2c363c), x, -4.7, z0 + 2.5, g);
  }
  for (const [x, c, r] of [[-7, 0x6b5a3a, 0.55], [-5.4, 0x4f6a70, 0.35], [6, 0x6b5a3a, 0.5], [7.6, 0x7a4a3a, 0.3]]) pipe(g, x, -4.2, z0 + 8, 16, r, 'z', c);
  pipe(g, 0, -3.6, z0 + 6, 24, 0.45, 'x', 0x5a6a72);
  for (const x of [-3, 3]) { box(1.6, 1.8, 1.4, M(0x46545c), x, -4.0, z0 + 4.5, g); box(1.2, 0.12, 0.06, EM(0xffb347, 0xff9020, 1.1), x, -3.6, z0 + 5.22, g); }
  for (const x of [-10, 10]) { const l = sph(0.22, EM(0xffc266, 0xffa030, 1.3), x, -3.4, z0 + 3, g, 6); }
  // support trusses under the walkway
  for (const s of [-1, 1]) { const b = box(0.25, 0.25, 7, M(0x55636b), s * 2.2, -2.6, z0 - 3, g); b.rotation.x = 0.7; }
}

export function buildCatwalk(core = false) {
  const g = new THREE.Group(); const anim = [], steam = [];
  g.add(skyDome(0x010a08, 0x06301f));
  // reactor shaft walls
  const wall = cyl(22, 22, 50, 16, lam(TEX.wall, 0x99aaaa, 12, 6), 0, 0, 0, g); wall.material.side = THREE.BackSide;
  // central reactor column
  const col = cyl(3.2, 3.6, 40, 12, M(0x33444a), 0, -2, -14, g);
  for (let y = -18; y < 18; y += 4) { const r = mesh(new THREE.TorusGeometry(3.7, 0.18, 6, 16), M(0x6b5a3a), 0, y, -14, g); r.rotation.x = Math.PI / 2; }
  for (let y = -16; y < 16; y += 4) { const r = mesh(new THREE.TorusGeometry(3.75, 0.08, 6, 16), EM(0x55ffaa, 0x22ee88, 1.3), 0, y + 2, -14, g); r.rotation.x = Math.PI / 2; anim.push({ obj: r, spin: 0.3 }); }
  // mako pool far below
  const pool = mesh(new THREE.CircleGeometry(22, 24), EM(0x0c6a44, 0x064a2c, 0.55, { transparent: true, opacity: 0.9 }), 0, -16, 0, g); pool.rotation.x = -Math.PI / 2; anim.push({ obj: pool, pulse: true });
  // catwalks
  const cw = lam(TEX.grate, 0xd0d8dc, 6, 10);
  if (!core) {
    box(5, 0.3, 22, cw, 0, -0.15, 0, g);
    box(12, 0.3, 4.5, cw, 3.5, -0.15, -9, g);
    railing(g, -2.5, 11, -2.5, -6.7); railing(g, 2.5, 11, 2.5, -11.2);
    railing(g, -2.5, -6.7, -2.5, -11.2);
    railing(g, -2.5, -11.2, 9.5, -11.2); railing(g, 9.5, -11.2, 9.5, -6.7); railing(g, 2.5, -6.7, 9.5, -6.7);
    // elevator platform at near end
    box(5.4, 0.4, 3, M(0x4a555c), 0, -0.2, 11.5, g);
    lowerWorks(g, 12.6, -2.6);
    for (const s of [-1, 1]) box(0.2, 8, 0.2, M(0x6b5a3a), s * 2.7, 4, 12.8, g);
    // pipes
    pipe(g, -6, 3, 0, 24, 0.4, 'z', 0x6b5a3a); pipe(g, 6.5, -2, 2, 24, 0.5, 'z', 0x4f6a70);
    steam.push(new THREE.Vector3(-4, 0.2, 3)); steam.push(new THREE.Vector3(4, -0.5, -4));
  } else {
    // core chamber: circular platform around core
    const plat = cyl(8.5, 8.8, 0.4, 20, lam(TEX.grate, 0xd0d8dc, 6, 6), 0, -0.2, -2, g);
    box(4.5, 0.3, 10, cw, 0, -0.15, 9, g);
    // core: big pulsing emerald crystal assembly
    const coreG = new THREE.Group(); coreG.position.set(0, 0, -6.5); g.add(coreG);
    cyl(2.6, 3.0, 1.2, 10, M(0x3a4a50), 0, 0.6, 0, coreG);
    const crystal = mesh(new THREE.OctahedronGeometry(1.9, 0), new THREE.MeshPhongMaterial({ color: 0x66ffbb, emissive: 0x22ee88, emissiveIntensity: 1.0, transparent: true, opacity: 0.88, flatShading: true }), 0, 3.2, 0, coreG);
    crystal.scale.y = 1.6;
    const inner = mesh(new THREE.OctahedronGeometry(1.0, 0), EM(0xdffff0, 0xaaffee, 1.5), 0, 3.2, 0, coreG); inner.scale.y = 1.6;
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.78; pipe(coreG, Math.cos(a) * 2.6, 3, Math.sin(a) * 2.6, 6, 0.18, 'y', 0x6b5a3a); }
    const ring = mesh(new THREE.TorusGeometry(2.8, 0.12, 6, 20), EM(0x66ffcc, 0x33ffaa, 1.2), 0, 4.5, 0, coreG); ring.rotation.x = Math.PI / 2;
    anim.push({ obj: crystal, spin: 0.4, pulse: true }); anim.push({ obj: ring, spin: -0.6 });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamPuff().material.map, color: 0x55ffaa, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.scale.setScalar(9); glow.position.set(0, 3.2, 0); coreG.add(glow); anim.push({ obj: glow, pulse: true });
    g.userData.core = coreG;
    // railings around platform
    for (let i = 0; i < 20; i++) {
      const a1 = (i / 20) * Math.PI * 2, a2 = ((i + 1) / 20) * Math.PI * 2;
      const mid = (a1 + a2) / 2; const dz = Math.sin(mid);
      if (dz > 0.86 && Math.abs(Math.cos(mid)) < 0.4) continue; // opening to catwalk
      railing(g, Math.cos(a1) * 8.3, -2 + Math.sin(a1) * 8.3, Math.cos(a2) * 8.3, -2 + Math.sin(a2) * 8.3);
    }
    railing(g, -2.25, 6.5, -2.25, 14); railing(g, 2.25, 6.5, 2.25, 14);
    lowerWorks(g, 13.6, -2.6);
    steam.push(new THREE.Vector3(-5, 0, 0)); steam.push(new THREE.Vector3(5.5, 0, -3));
  }
  motes(g, anim, 0x7dffc0, 200, 30, 11);
  if (core) { reactorCore(g, anim, 0, 3.2, -6.5); lightShaft(g, 0, 11, -6.5, 0x66ffbb, 11, 4, 0.16); }
  else { reactorCore(g, anim, 0, -3, -14); for (const [x, z] of [[-5, -4], [6, 3]]) lightShaft(g, x, 8, z, 0x55ffaa, 16, 2.4, 0.14); }
  const mk = new THREE.PointLight(0x44ffaa, 80, 40); mk.position.set(0, core ? 4 : -6, core ? -6 : 0); g.add(mk);
  g.add(new THREE.HemisphereLight(0x66ccaa, 0x0a2018, 0.9));
  const key = new THREE.DirectionalLight(0xbfe0ff, 0.8); key.position.set(4, 12, 10); g.add(key);
  const amber = new THREE.PointLight(0xffa040, 25, 20); amber.position.set(0, 5, 8); g.add(amber);
  return { group: g, anim, steam, fog: [0x04241a, 16, 48], lights: { mk, amber },
    walk: core ? [{ x1: -2.0, x2: 2.0, z1: 5.5, z2: 13.5 }, { circle: { x: 0, z: -2, r: 7.8 } }] : [{ x1: -2.1, x2: 2.1, z1: -10.8, z2: 12.6 }, { x1: -2.1, x2: 9.0, z1: -10.8, z2: -7.0 }],
    spawn: core ? { x: 0, z: 12.5 } : { x: 0, z: 11.5 },
    cam: { pitch: 0.62, dist: core ? 17 : 15, look: 1.0 } };
}

export function buildBattleArena(kind) {
  const g = new THREE.Group(); const anim = [];
  if (kind === 'station') {
    g.add(skyDome(0x02060f, 0x123040));
    skyline(g, -26, -6, 40);
    const fl = mesh(new THREE.CircleGeometry(16, 24), lam(TEX.concrete, 0xffffff, 6, 6), 0, 0, 0, g); fl.rotation.x = -Math.PI / 2;
    box(30, 3, 3.2, M(0x5a2a2a), 0, 1.5, -9, g);
    for (let w = 0; w < 10; w++) box(1.2, 0.9, 0.05, EM(0xffd58a, 0xffb050, 0.8), -13 + w * 2.8, 2.0, -7.35, g);
    box(30, 3.1, 3.1, lam(sidingTex(), 0xffffff, 12, 1), 0, 1.5, -9.1, g); box(30, 0.35, 3.4, M(0x2c2f36, { metalness: 0.6 }), 0, 3.2, -9, g);
    for (let w = 0; w < 10; w++) box(1.2, 0.9, 0.05, EM(0xffd58a, 0xffb050, 0.8), -13 + w * 2.8, 2.0, -7.45, g);
    const strip = mesh(new THREE.PlaneGeometry(30, 0.5), lam(TEX.hazard, 0xffffff, 30, 1), 0, 0.01, -6.4, g); strip.rotation.x = -Math.PI / 2;
    for (const x of [-8, 7]) { box(0.35, 6, 0.35, M(0x46525b, { metalness: 0.6 }), x, 3, -5.6, g); lamp(g, x, 6, -5.2, 0xffb860); lightShaft(g, x, 5.9, -5.2, 0xffb860, 5.9, 2.4, 0.22); }
    motes(g, anim, 0x66ffc8, 80, 24, 8);
  } else if (kind === 'hall') {
    const fl = mesh(new THREE.CircleGeometry(16, 24), lam(TEX.plate, 0xb8c0c6, 6, 6), 0, 0, 0, g); fl.rotation.x = -Math.PI / 2;
    const wall = cyl(15, 15, 14, 16, lam(TEX.wall, 0xffffff, 10, 2), 0, 7, 0, g); wall.material.side = THREE.BackSide;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; if (-0.75 * Math.cos(a) + 0.66 * Math.sin(a) > 0) continue; lamp(g, Math.cos(a) * 12, 6, Math.sin(a) * 12, 0x9fe8ff); lightShaft(g, Math.cos(a) * 11, 6, Math.sin(a) * 11, 0x9fe8ff, 6, 2, 0.13); }
    for (const y of [0.4]) { const r = mesh(new THREE.TorusGeometry(14.5, 0.3, 8, 48), M(0x7a5636, { metalness: 0.6 }), 0, y, 0, g); r.rotation.x = Math.PI / 2; }
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; if (-0.75 * Math.cos(a) + 0.66 * Math.sin(a) > 0.1) continue; box(0.6, 8, 0.6, M(0x313d46, { metalness: 0.6 }), Math.cos(a) * 14, 4, Math.sin(a) * 14, g); box(0.1, 3, 0.1, EM(0x44ffaa, 0x22dd77, 1.2), Math.cos(a + 0.19) * 14.3, 2.4, Math.sin(a + 0.19) * 14.3, g); }
    motes(g, anim, 0x9fe8ff, 60, 20, 7);
  } else {
    g.add(skyDome(0x010a08, 0x06301f));
    const wall = cyl(18, 18, 30, 16, lam(TEX.wall, 0x99aaaa, 12, 4), 0, 5, 0, g); wall.material.side = THREE.BackSide;
    const fl = cyl(13, 13.5, 0.4, 20, lam(TEX.grate, 0xd0d8dc, 8, 8), 0, -0.2, 0, g);
    const pool = mesh(new THREE.RingGeometry(13.5, 20, 24), EM(0x0d5a3a, 0x07402a, 0.7), 0, -3, 0, g); pool.rotation.x = -Math.PI / 2;
    if (kind === 'core') {
      cyl(2.4, 2.8, 1.2, 10, M(0x3a4a50), 0, 0.6, -9, g);
      const c = mesh(new THREE.OctahedronGeometry(1.8, 0), new THREE.MeshPhongMaterial({ color: 0x66ffbb, emissive: 0x22ee88, emissiveIntensity: 1, transparent: true, opacity: 0.88, flatShading: true }), 0, 3.2, -9, g); c.scale.y = 1.6; anim.push({ obj: c, spin: 0.4 });
    } else {
      cyl(3, 3.4, 26, 12, M(0x33444a), 0, 8, -12, g);
    }
    const mk = new THREE.PointLight(0x44ffaa, 90, 40); mk.position.set(0, 5, -6); g.add(mk);
    reactorCore(g, anim, 0, 3.2, -10); motes(g, anim, 0x7dffc0, 170, 24, 9);
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; railing(g, Math.cos(a) * 12.4, Math.sin(a) * 12.4, Math.cos(a + 0.262) * 12.4, Math.sin(a + 0.262) * 12.4); }
    const hz = mesh(new THREE.RingGeometry(11.7, 12.2, 48), M(0xc99b22), 0, 0.02, 0, g); hz.rotation.x = -Math.PI / 2;
  }
  g.add(new THREE.HemisphereLight(0xa0d0e0, 0x20302a, 1.2));
  const key = new THREE.DirectionalLight(0xffffff, 1.3); key.position.set(5, 12, 8); g.add(key);
  const rim = new THREE.DirectionalLight(0x88bbff, 0.9); rim.position.set(6, 6, -8); g.add(rim);
  const fill = new THREE.DirectionalLight(0xffe2c4, 1.3); fill.position.set(-8, 7, 6); g.add(fill);
  return { group: g, anim, fog: kind === 'station' ? [0x0a1a26, 22, 60] : [0x06241a, 20, 50] };
}
