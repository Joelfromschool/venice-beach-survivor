import * as THREE from '../vendor/three.module.js';

// ---------- shared helpers ----------
const matCache = new Map();
export function M(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.68, metalness: 0.08, ...o }));
  return matCache.get(key);
}
export function EM(color, emissive, intensity = 1, o = {}) {
  return new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: intensity, roughness: 0.5, ...o });
}
export function mesh(geo, mat, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (parent) parent.add(m); return m;
}
export const box = (w, h, d, mat, x, y, z, p) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p);
export const cyl = (rt, rb, h, seg, mat, x, y, z, p) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, p);
export const sph = (r, mat, x, y, z, p, seg = 8) => mesh(new THREE.SphereGeometry(r, seg * 2, Math.max(6, seg * 1.5 | 0)), mat, x, y, z, p);

const blobTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 2, 32, 32, 30); grd.addColorStop(0, 'rgba(0,0,0,0.55)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
})();
export function blobShadow(r = 0.6) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.02; return m;
}

function eyes(g, y, z, dx, r = 0.045, color = 0x101018) {
  for (const s of [-1, 1]) { const e = sph(r, M(color), s * dx, y, z, g, 6); e.scale.z = 0.6; }
}

// rounded box for character parts (softer silhouettes than raw cubes)
function roundGeo(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d, 5, 5, 5), r = Math.min(w, h, d) * 0.42;
  const P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    c.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z)));
    v.sub(c).normalize(); N.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); P.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
const cbox = (w, h, d, mat, x, y, z, p) => mesh(roundGeo(w, h, d), mat, x, y, z, p);

// AXIS CONVENTION: every character and enemy faces local +Z (eyes, nose, chest, weapon).
// Back hair, stowed weapons and tails sit at local -Z. Turn a model with rotation.y = atan2(dx, dz).

// ---------- CAST ----------
// Returns a group with userData.parts for animation: {body, legL, legR, armL, armR, head}
function rig() {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  root.add(blobShadow(0.55));
  root.userData.parts = { body };
  return root;
}
function limb(parent, mat, w, h, x, y, z = 0) {
  const pivot = new THREE.Group(); pivot.position.set(x, y, z); parent.add(pivot);
  const m = cbox(w, h, w * 1.05, mat, 0, -h / 2, 0, pivot); return pivot;
}

export function makeAsmon() {
  const root = rig(); const P = root.userData.parts; const B = P.body;
  const skin = M(0xf1c9a0), hair = M(0x6b4526), hairD = M(0x54351c), shirt = M(0xf4f2ec), pants = M(0x2c3b5c), boot = M(0x2a1d14);
  P.legL = limb(B, pants, 0.24, 0.5, -0.17, 0.62); P.legR = limb(B, pants, 0.24, 0.5, 0.17, 0.62);
  cbox(0.27, 0.16, 0.34, boot, 0, -0.46, 0.04, P.legL); cbox(0.27, 0.16, 0.34, boot, 0, -0.46, 0.04, P.legR);
  // torso: loose white tee
  const torso = cbox(0.66, 0.62, 0.4, shirt, 0, 0.92, 0, B);
  cbox(0.7, 0.12, 0.43, shirt, 0, 0.66, 0, B);
  // V neck skin
  const v = mesh(new THREE.ConeGeometry(0.13, 0.26, 3), skin, 0, 1.12, 0.2, B); v.rotation.x = Math.PI; v.rotation.y = Math.PI;
  cbox(0.2, 0.12, 0.2, skin, 0, 1.27, 0, B); // neck
  // arms
  P.armL = limb(B, skin, 0.18, 0.52, -0.42, 1.18); P.armR = limb(B, skin, 0.18, 0.52, 0.42, 1.18);
  cbox(0.22, 0.22, 0.26, shirt, 0, -0.08, 0, P.armL); cbox(0.22, 0.22, 0.26, shirt, 0, -0.08, 0, P.armR); // sleeves
  // head
  const H = new THREE.Group(); H.position.set(0, 1.62, 0); B.add(H); P.head = H;
  const head = sph(0.36, skin, 0, 0, 0, H, 10); head.scale.set(1, 1.05, 0.95);
  eyes(H, 0.04, 0.32, 0.13, 0.045);
  // beard: full beard covering jaw + cheeks
  const beard = sph(0.35, hair, 0, -0.21, 0.07, H, 10); beard.scale.set(0.96, 0.56, 0.9);
  const must = cbox(0.26, 0.06, 0.06, hairD, 0, -0.07, 0.35, H);
  cbox(0.12, 0.05, 0.05, skin, 0, -0.14, 0.37, H); // mouth hint
  // long straight center-parted hair: cap + two side curtains + back curtain
  const cap = sph(0.39, hair, 0, 0.14, -0.1, H, 10);
  mesh(new THREE.ConeGeometry(0.055, 0.13, 8), skin, 0, -0.01, 0.36, H).rotation.x = Math.PI / 2; cap.scale.set(1.02, 0.85, 1.0);
  for (const s of [-1, 1]) {
    const side = cbox(0.12, 0.95, 0.5, hair, s * 0.36, -0.28, -0.06, H);
    const front = cbox(0.1, 0.56, 0.12, hair, s * 0.31, -0.02, 0.22, H); front.rotation.z = s * 0.08;
    cbox(0.14, 0.04, 0.05, hairD, s * 0.13, 0.13, 0.33, H).rotation.z = s * 0.12;
    const top = cbox(0.2, 0.1, 0.5, hairD, s * 0.12, 0.4, 0.02, H); top.rotation.z = -s * 0.15;
  }
  cbox(0.66, 1.0, 0.16, hair, 0, -0.3, -0.34, H);
  // original notched cleaver with a teal channel: stowed on the back, drawn in battle
  const SW = new THREE.Group(); SW.position.set(0.05, 1.05, -0.34); SW.rotation.z = -0.55; B.add(SW); P.sword = SW;
  const sh = new THREE.Shape(); sh.moveTo(-0.1, -0.15); sh.lineTo(-0.16, 1.25); sh.lineTo(-0.02, 1.62); sh.lineTo(0.05, 1.3); sh.lineTo(0.24, 1.48); sh.lineTo(0.2, 0.75); sh.lineTo(0.09, 0.62); sh.lineTo(0.2, 0.48); sh.lineTo(0.14, -0.15); sh.closePath();
  const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }); bg.translate(0, 0, -0.025);
  mesh(bg, M(0xb4bec9, { metalness: 0.75, roughness: 0.3 }), 0, 0, 0, SW);
  cbox(0.05, 0.95, 0.09, EM(0x3fd6c0, 0x1a9a88, 0.9), -0.01, 0.5, 0, SW);
  cbox(0.42, 0.1, 0.12, M(0x8a6a34, { metalness: 0.6 }), 0, -0.2, 0, SW);
  cbox(0.09, 0.36, 0.09, M(0x3a2a1e), 0, -0.43, 0, SW);
  root.userData.kind = 'asmon';
  return root;
}

export function makePinco() {
  const root = rig(); const P = root.userData.parts; const B = P.body;
  const pink = M(0xf58fb0), pinkD = M(0xd96d93), cream = M(0xfbe3cf), gi = M(0x8d8a86), red = M(0xd8262c), band = M(0xc8202a);
  P.legL = limb(B, pink, 0.22, 0.42, -0.16, 0.5); P.legR = limb(B, pink, 0.22, 0.42, 0.16, 0.5);
  cbox(0.58, 0.56, 0.4, gi, 0, 0.78, 0, B);
  cbox(0.6, 0.1, 0.42, M(0x2b2b30), 0, 0.56, 0, B); // belt
  // tail
  const tail = new THREE.Group(); tail.position.set(0, 0.6, -0.2); B.add(tail); P.tail = tail;
  const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [0.12, -0.12, -0.32], [0.36, 0.02, -0.55], [0.44, 0.4, -0.52], [0.3, 0.64, -0.4]].map((q) => new THREE.Vector3(...q)));
  mesh(new THREE.TubeGeometry(curve, 24, 0.065, 8), pink, 0, 0, 0, tail); sph(0.085, pinkD, 0.3, 0.64, -0.4, tail, 6);
  P.armL = limb(B, gi, 0.18, 0.36, -0.38, 1.0); P.armR = limb(B, gi, 0.18, 0.36, 0.38, 1.0);
  for (const a of [P.armL, P.armR]) { const gl = sph(0.19, red, 0, -0.42, 0.04, a, 8); gl.scale.set(1, 1.05, 1.1); }
  const H = new THREE.Group(); H.position.set(0, 1.38, 0); B.add(H); P.head = H;
  const head = sph(0.4, pink, 0, 0, 0, H, 10); head.scale.set(1.05, 0.95, 0.95);
  for (const s of [-1, 1]) { const ear = mesh(new THREE.ConeGeometry(0.15, 0.34, 4), pink, s * 0.27, 0.46, 0, H); ear.rotation.set(0, Math.PI / 4, -s * 0.28); const inner = mesh(new THREE.ConeGeometry(0.08, 0.22, 4), M(0xf7b8cc), s * 0.27, 0.45, 0.08, H); inner.rotation.set(0, Math.PI / 4, -s * 0.28); }
  const snout = sph(0.2, cream, 0, -0.12, 0.32, H, 8); snout.scale.set(1.25, 0.75, 0.7);
  sph(0.06, M(0x1a1a1a), 0, -0.06, 0.47, H, 6);
  eyes(H, 0.08, 0.36, 0.15, 0.05, 0x1b3a2a);
  // red headband + knot tails
  const hb = cyl(0.41, 0.41, 0.1, 12, band, 0, 0.2, 0, H);
  cbox(0.1, 0.26, 0.05, band, -0.42, 0.08, -0.12, H).rotation.z = 0.4;
  cbox(0.08, 0.2, 0.05, band, -0.46, 0.2, -0.2, H).rotation.z = -0.6;
  root.userData.kind = 'pinco';
  return root;
}

export function makePooh() {
  const root = rig(); const P = root.userData.parts; const B = P.body;
  const yel = M(0xf6c945), yelD = M(0xd9a62c), red = M(0xd8302a), nose = M(0x3a2416);
  P.legL = limb(B, yel, 0.24, 0.34, -0.18, 0.4); P.legR = limb(B, yel, 0.24, 0.34, 0.18, 0.4);
  const belly = sph(0.46, red, 0, 0.78, 0, B, 10); belly.scale.set(1, 0.95, 0.85);
  cbox(0.7, 0.16, 0.62, red, 0, 0.5, 0, B);
  P.armL = limb(B, yel, 0.18, 0.42, -0.46, 1.0); P.armR = limb(B, yel, 0.18, 0.42, 0.46, 1.0);
  // demolitions tool belt + satchel of charges (no money bag)
  const belt = cyl(0.44, 0.44, 0.1, 12, M(0x4a3526), 0, 0.56, 0, B); belt.scale.z = 0.86;
  const H = new THREE.Group(); H.position.set(0, 1.48, 0); B.add(H); P.head = H;
  sph(0.42, yel, 0, 0, 0, H, 10);
  for (const s of [-1, 1]) { sph(0.13, yel, s * 0.3, 0.36, -0.02, H, 8); sph(0.07, yelD, s * 0.3, 0.36, 0.06, H, 6); }
  const muz = sph(0.2, M(0xf9dc7a), 0, -0.12, 0.34, H, 8); muz.scale.set(1.1, 0.8, 0.7);
  sph(0.07, nose, 0, -0.05, 0.5, H, 6);
  eyes(H, 0.1, 0.38, 0.15, 0.05);
  cbox(0.12, 0.03, 0.03, nose, 0, -0.2, 0.47, H);
  root.userData.kind = 'pooh';
  return root;
}

export function makeBean() {
  // armless green bean, white headband, one tooth
  const root = rig(); const P = root.userData.parts; const B = P.body;
  const grn = M(0x6cc04a), grnD = M(0x4f9a35);
  for (const s of [-1, 1]) { const f = sph(0.13, grnD, s * 0.16, 0.08, 0.06, B, 7); f.scale.set(1.2, 0.6, 1.5); }
  P.legL = new THREE.Group(); P.legR = new THREE.Group();
  const body = sph(0.42, grn, 0, 0.62, 0, B, 10); body.scale.set(0.9, 1.35, 0.85);
  // headband
  const hb = cyl(0.39, 0.4, 0.1, 12, M(0xf6f6f2), 0, 0.98, 0, B); hb.scale.z = 0.95;
  const knot = cbox(0.1, 0.1, 0.08, M(0xf6f6f2), 0.36, 0.98, -0.12, B);
  cbox(0.08, 0.26, 0.04, M(0xeeeeea), 0.44, 0.86, -0.16, B).rotation.z = -0.3;
  cbox(0.07, 0.2, 0.04, M(0xeeeeea), 0.4, 0.9, -0.22, B).rotation.z = 0.5;
  // happy closed eyes (arcs approximated by dark thin boxes angled)
  for (const s of [-1, 1]) { const e = cbox(0.12, 0.03, 0.03, M(0x17300f), s * 0.14, 0.78, 0.35, B); e.rotation.z = s * 0.35; }
  const mouth = sph(0.12, M(0x1d120c), 0, 0.56, 0.33, B, 8); mouth.scale.set(1.2, 0.8, 0.4);
  cbox(0.07, 0.08, 0.03, M(0xffffff), 0, 0.6, 0.38, B); // one tooth
  P.head = B;
  root.userData.kind = 'bean';
  return root;
}

export function makeKaise() {
  const root = rig(); const P = root.userData.parts; const B = P.body;
  const skin = M(0xf6d6bd), hair = M(0x14141a), grey = M(0xa9adb3), greyD = M(0x8d9198), pants = M(0x2c2d35), shoe = M(0xe8e8ea);
  P.legL = limb(B, pants, 0.2, 0.56, -0.14, 0.64); P.legR = limb(B, pants, 0.2, 0.56, 0.14, 0.64);
  cbox(0.22, 0.1, 0.3, shoe, 0, -0.52, 0.04, P.legL); cbox(0.22, 0.1, 0.3, shoe, 0, -0.52, 0.04, P.legR);
  cbox(0.56, 0.66, 0.36, grey, 0, 0.96, 0, B);
  cbox(0.58, 0.1, 0.38, greyD, 0, 0.66, 0, B);
  cbox(0.16, 0.1, 0.16, skin, 0, 1.32, 0, B);
  P.armL = limb(B, grey, 0.17, 0.56, -0.36, 1.24); P.armR = limb(B, grey, 0.17, 0.56, 0.36, 1.24);
  sph(0.09, skin, 0, -0.58, 0, P.armL, 6); sph(0.09, skin, 0, -0.58, 0, P.armR, 6);
  const H = new THREE.Group(); H.position.set(0, 1.66, 0); B.add(H); P.head = H;
  const head = sph(0.34, skin, 0, 0, 0, H, 10); head.scale.set(0.95, 1.05, 0.95);
  eyes(H, 0.02, 0.31, 0.12, 0.045, 0x2a2030);
  const cap = sph(0.37, hair, 0, 0.12, -0.1, H, 10); cap.scale.set(1.02, 0.88, 1.0);
  // wispy bangs
  for (let i = -2; i <= 2; i++) { const bng = cbox(0.07, 0.16 + (i % 2 ? 0.04 : 0), 0.06, hair, i * 0.1, 0.25, 0.3, H); bng.rotation.z = i * 0.08; }
  for (const s of [-1, 1]) cbox(0.1, 1.05, 0.42, hair, s * 0.33, -0.36, -0.05, H);
  cbox(0.62, 1.15, 0.14, hair, 0, -0.4, -0.3, H);
  root.userData.kind = 'kaise';
  return root;
}

// ---------- ENEMIES ----------
export function makeGuard() {
  const root = rig(); const P = root.userData.parts; const B = P.body;
  const uni = M(0x2f4a78), uniD = M(0x22365a), skin = M(0xe0b48e), helm = M(0x4b5d78), boot = M(0x1a1c22);
  P.legL = limb(B, uniD, 0.22, 0.55, -0.15, 0.62); P.legR = limb(B, uniD, 0.22, 0.55, 0.15, 0.62);
  cbox(0.25, 0.14, 0.34, boot, 0, -0.5, 0.04, P.legL); cbox(0.25, 0.14, 0.34, boot, 0, -0.5, 0.04, P.legR);
  cbox(0.6, 0.66, 0.38, uni, 0, 0.94, 0, B);
  cbox(0.62, 0.3, 0.4, M(0x3c3f48), 0, 1.02, 0, B); // vest
  cbox(0.62, 0.08, 0.4, boot, 0, 0.64, 0, B);
  P.armL = limb(B, uni, 0.17, 0.52, -0.39, 1.22); P.armR = limb(B, uni, 0.17, 0.52, 0.39, 1.22);
  const H = new THREE.Group(); H.position.set(0, 1.56, 0); B.add(H); P.head = H;
  sph(0.3, skin, 0, 0, 0, H, 8);
  const hm = sph(0.33, helm, 0, 0.08, -0.02, H, 8); hm.scale.y = 0.75;
  cbox(0.5, 0.11, 0.12, EM(0x7fe8ff, 0x2aa8d8, 1.1), 0, 0.02, 0.27, H); // visor
  for (const s of [-1, 1]) { const pad = sph(0.17, M(0x62718c, { metalness: 0.5, roughness: 0.35 }), s * 0.4, 1.24, 0, B, 8); pad.scale.set(1.1, 0.75, 1.1); }
  cbox(0.34, 0.36, 0.16, M(0x2a303a), 0, 0.98, -0.26, B);
  // rifle
  const R = new THREE.Group(); R.position.set(0.0, -0.5, 0.2); P.armR.add(R);
  cbox(0.08, 0.1, 0.9, M(0x2a2d33), 0, 0, 0.1, R); cbox(0.06, 0.2, 0.1, M(0x4a3526), 0, -0.1, -0.1, R);
  root.userData.kind = 'guard';
  return root;
}

export function makeDrone() {
  const root = new THREE.Group(); const B = new THREE.Group(); root.add(B);
  root.add(blobShadow(0.5));
  const body = sph(0.42, M(0x8a9099), 0, 1.1, 0, B, 8); body.scale.y = 0.8;
  cyl(0.44, 0.44, 0.1, 10, M(0x4b5158), 0, 1.1, 0, B);
  const eye = sph(0.14, EM(0xff3020, 0xff2010, 1.2), 0, 1.1, 0.36, B, 8);
  const rotor = new THREE.Group(); rotor.position.set(0, 1.55, 0); B.add(rotor);
  cbox(1.3, 0.03, 0.1, M(0x30343a), 0, 0, 0, rotor); cbox(0.1, 0.03, 1.3, M(0x30343a), 0, 0, 0, rotor);
  cyl(0.04, 0.04, 0.2, 6, M(0x30343a), 0, 1.45, 0, B);
  for (const s of [-1, 1]) { const gun = cyl(0.05, 0.05, 0.5, 6, M(0x30343a), s * 0.42, 0.95, 0.2, B); gun.rotation.x = Math.PI / 2; }
  root.userData.parts = { body: B, rotor, legL: new THREE.Group(), legR: new THREE.Group(), hover: true };
  root.userData.kind = 'drone';
  return root;
}

// Original boss: Brasshorn, a horned beetle war engine. Its horn is a rail cannon that lifts to charge. Faces +Z.
export function makeWarden() {
  const root = new THREE.Group(); const B = new THREE.Group(); root.add(B);
  root.add(blobShadow(2.3));
  const bronze = M(0xb0702c, { metalness: 0.68, roughness: 0.36 }), bronzeD = M(0x70401c, { metalness: 0.65, roughness: 0.45 }),
    iron = M(0x39414c, { metalness: 0.7, roughness: 0.42 }), ivory = M(0xd9d2bc, { metalness: 0.45, roughness: 0.3 }), verd = M(0x2f7a70, { metalness: 0.5, roughness: 0.5 });
  const core = EM(0x7dffd0, 0x22ee99, 1.6), red = EM(0xff5a30, 0xff2a10, 1.8);
  const ball = (r, mat, x, y, z, sx, sy, sz, p = B) => { const m = sph(r, mat, x, y, z, p, 10); m.scale.set(sx, sy, sz); return m; };
  ball(1.1, iron, 0, 1.25, -0.2, 1.05, 0.62, 1.35);                       // belly
  for (const s of [-1, 1]) {                                              // split wing-case armour
    const shell = mesh(new THREE.SphereGeometry(1.18, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), bronze, s * 0.13, 1.35, -0.45, B); shell.scale.set(1, 0.92, 1.3); shell.rotation.z = -s * 0.1;
    for (let i = 0; i < 4; i++) sph(0.07, ivory, s * 0.95, 1.66 - (i === 0 || i === 3 ? 0.12 : 0), 0.35 - i * 0.48, B, 6);
    const vent = cyl(0.14, 0.18, 0.8, 8, iron, s * 0.55, 2.2, -1.15, B); vent.rotation.x = -0.6;
    ball(0.11, core, s * 0.55, 2.53, -1.38, 1, 0.5, 1);
  }
  cbox(0.16, 0.12, 2.3, core, 0, 2.3, -0.45, B);                          // glowing core seam
  ball(0.82, bronzeD, 0, 1.55, 0.95, 1.25, 0.8, 0.85);                    // thorax
  ball(0.56, iron, 0, 1.25, 1.7, 1.15, 0.85, 1);                          // head
  for (const s of [-1, 1]) { const eye = cbox(0.36, 0.14, 0.14, red, s * 0.3, 1.36, 2.2, B); eye.rotation.z = s * 0.28; }
  for (const s of [-1, 1]) { const t = mesh(new THREE.ConeGeometry(0.12, 0.62, 6), ivory, s * 0.34, 0.95, 2.28, B); t.rotation.set(1.9, 0, s * 0.45); }
  // horn cannon (pivot at the brow)
  const horn = new THREE.Group(); horn.position.set(0, 1.62, 1.85); B.add(horn);
  const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 0.3, 0.6], [0, 0.72, 1.0], [0, 1.25, 1.12]].map((q) => new THREE.Vector3(...q)));
  mesh(new THREE.TubeGeometry(curve, 20, 0.2, 10), bronze, 0, 0, 0, horn);
  for (const [y, z] of [[0.3, 0.6], [0.72, 1.0]]) { const r = mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 18), verd, 0, y, z, horn); r.rotation.x = 0.85; }
  for (const s of [-1, 1]) { const pr = mesh(new THREE.ConeGeometry(0.13, 0.55, 6), ivory, s * 0.22, 1.42, 1.14, horn); pr.rotation.z = -s * 0.45; }
  const muzzle = ball(0.19, core, 0, 1.36, 1.14, 1, 1, 1, horn);
  // six jointed legs; the front pair carry pile-driver fists
  const legs = [];
  const seg = (p, from, to, r, mat) => { const a = new THREE.Vector3(...from), d = new THREE.Vector3(...to).sub(a); const m = cyl(r * 0.75, r, d.length(), 8, mat, 0, 0, 0, p); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); sph(r * 1.25, iron, ...to, p, 6); return m; };
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const L = new THREE.Group(); L.position.set(s * 0.85, 1.15, 0.85 - i * 0.85); B.add(L); legs.push(L);
    const zk = i === 0 ? 0.45 : i === 2 ? -0.45 : 0;
    seg(L, [0, 0, 0], [s * 0.75, 0.42, zk * 0.6], 0.17, bronzeD);
    seg(L, [s * 0.75, 0.42, zk * 0.6], [s * 1.12, -0.95, zk * 1.3], 0.14, iron);
    if (i === 0) { cbox(0.52, 0.42, 0.62, bronze, s * 1.14, -0.86, zk * 1.3 + 0.12, L); cbox(0.4, 0.12, 0.08, ivory, s * 1.14, -0.86, zk * 1.3 + 0.45, L); }
    else { const claw = mesh(new THREE.ConeGeometry(0.12, 0.34, 6), ivory, s * 1.16, -1.06, zk * 1.3, L); claw.rotation.x = Math.PI; }
  }
  root.userData.parts = { body: B, tail: horn, muzzle, legs, legL: new THREE.Group(), legR: new THREE.Group() };
  root.userData.kind = 'warden';
  return root;
}

export const MAKERS = { asmon: makeAsmon, pinco: makePinco, pooh: makePooh, bean: makeBean, kaise: makeKaise, guard: makeGuard, drone: makeDrone, warden: makeWarden };

// walk animation
export function animateChar(obj, t, moving, dt) {
  const P = obj.userData.parts; if (!P) return;
  const ph = t * (moving ? 11 : 2.2);
  if (P.hover) { P.body.position.y = Math.sin(t * 3) * 0.12; if (P.rotor) P.rotor.rotation.y += dt * 25; return; }
  if (obj.userData.kind === 'warden') {
    P.body.position.y = Math.sin(t * 2) * 0.05;
    P.legs.forEach((L, i) => { L.rotation.x = Math.sin(t * (moving ? 8 : 2) + i) * 0.12; });
    return;
  }
  const amp = moving ? 0.7 : 0.05;
  if (P.legL) P.legL.rotation.x = Math.sin(ph) * amp;
  if (P.legR) P.legR.rotation.x = -Math.sin(ph) * amp;
  if (P.armL && !obj.userData.attacking) P.armL.rotation.x = -Math.sin(ph) * amp * 0.7;
  if (P.armR && !obj.userData.attacking) P.armR.rotation.x = Math.sin(ph) * amp * 0.7;
  P.body.position.y = moving ? Math.abs(Math.sin(ph)) * 0.06 : Math.sin(ph) * 0.015;
  if (P.tail) P.tail.rotation.y = Math.sin(t * 3) * 0.4;
  if (obj.userData.kind === 'bean') P.body.rotation.z = Math.sin(ph) * (moving ? 0.12 : 0.03);
}
