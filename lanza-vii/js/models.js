import * as THREE from '../vendor/three.module.js';

// ---------- shared helpers ----------
const matCache = new Map();
export function M(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshLambertMaterial({ color, flatShading: true, ...o }));
  return matCache.get(key);
}
export function EM(color, emissive, intensity = 1, o = {}) {
  return new THREE.MeshLambertMaterial({ color, emissive, emissiveIntensity: intensity, flatShading: true, ...o });
}
export function mesh(geo, mat, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (parent) parent.add(m); return m;
}
export const box = (w, h, d, mat, x, y, z, p) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p);
export const cyl = (rt, rb, h, seg, mat, x, y, z, p) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, p);
export const sph = (r, mat, x, y, z, p, seg = 8) => mesh(new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)), mat, x, y, z, p);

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
  const m = box(w, h, w * 1.05, mat, 0, -h / 2, 0, pivot); return pivot;
}

export function makeAsmon() {
  const root = rig(); const P = root.userData.parts; const B = P.body;
  const skin = M(0xf1c9a0), hair = M(0x6b4526), hairD = M(0x54351c), shirt = M(0xf4f2ec), pants = M(0x4a3426), boot = M(0x2a1d14);
  P.legL = limb(B, pants, 0.24, 0.5, -0.17, 0.62); P.legR = limb(B, pants, 0.24, 0.5, 0.17, 0.62);
  box(0.27, 0.16, 0.34, boot, 0, -0.46, 0.04, P.legL); box(0.27, 0.16, 0.34, boot, 0, -0.46, 0.04, P.legR);
  // torso: loose white tee
  const torso = box(0.66, 0.62, 0.4, shirt, 0, 0.92, 0, B);
  box(0.7, 0.12, 0.43, shirt, 0, 0.66, 0, B);
  // V neck skin
  const v = mesh(new THREE.ConeGeometry(0.13, 0.26, 3), skin, 0, 1.12, 0.2, B); v.rotation.x = Math.PI; v.rotation.y = Math.PI;
  box(0.2, 0.12, 0.2, skin, 0, 1.27, 0, B); // neck
  // arms
  P.armL = limb(B, skin, 0.18, 0.52, -0.42, 1.18); P.armR = limb(B, skin, 0.18, 0.52, 0.42, 1.18);
  box(0.22, 0.22, 0.26, shirt, 0, -0.08, 0, P.armL); box(0.22, 0.22, 0.26, shirt, 0, -0.08, 0, P.armR); // sleeves
  // head
  const H = new THREE.Group(); H.position.set(0, 1.62, 0); B.add(H); P.head = H;
  const head = sph(0.36, skin, 0, 0, 0, H, 10); head.scale.set(1, 1.05, 0.95);
  eyes(H, 0.04, 0.32, 0.13, 0.045);
  // beard: full beard covering jaw + cheeks
  const beard = sph(0.35, hair, 0, -0.12, 0.05, H, 10); beard.scale.set(1.0, 0.82, 0.92);
  const must = box(0.26, 0.06, 0.06, hairD, 0, -0.07, 0.35, H);
  box(0.12, 0.05, 0.05, skin, 0, -0.14, 0.37, H); // mouth hint
  // long straight center-parted hair: cap + two side curtains + back curtain
  const cap = sph(0.39, hair, 0, 0.1, -0.03, H, 10); cap.scale.set(1.02, 0.85, 1.0);
  for (const s of [-1, 1]) {
    const side = box(0.12, 0.95, 0.5, hair, s * 0.36, -0.28, -0.06, H);
    const front = box(0.17, 0.5, 0.12, hair, s * 0.2, 0.02, 0.3, H); front.rotation.z = s * 0.12;
    const top = box(0.2, 0.1, 0.5, hairD, s * 0.12, 0.4, 0.02, H); top.rotation.z = -s * 0.15;
  }
  box(0.66, 1.0, 0.16, hair, 0, -0.3, -0.34, H);
  // Buster greatsword on back
  const SW = new THREE.Group(); SW.position.set(0.05, 1.05, -0.3); SW.rotation.z = -0.55; SW.rotation.x = 0.1; B.add(SW); P.sword = SW;
  const blade = box(0.34, 1.9, 0.07, M(0x9aa3ad), 0, 0.75, 0, SW);
  box(0.1, 1.8, 0.085, M(0xc9d1d8), -0.1, 0.75, 0, SW);
  box(0.36, 0.12, 0.1, M(0x5b4632), 0, -0.22, 0, SW);
  box(0.09, 0.36, 0.09, M(0x3a2a1e), 0, -0.45, 0, SW);
  for (const yy of [0.35, 0.95]) { const hole = cyl(0.05, 0.05, 0.09, 8, M(0x3b4148), 0.06, yy, 0, SW); hole.rotation.x = Math.PI / 2; }
  root.userData.kind = 'asmon';
  return root;
}

export function makePinco() {
  const root = rig(); const P = root.userData.parts; const B = P.body;
  const pink = M(0xf58fb0), pinkD = M(0xd96d93), cream = M(0xfbe3cf), gi = M(0x8d8a86), red = M(0xd8262c), band = M(0xc8202a);
  P.legL = limb(B, pink, 0.22, 0.42, -0.16, 0.5); P.legR = limb(B, pink, 0.22, 0.42, 0.16, 0.5);
  box(0.58, 0.56, 0.4, gi, 0, 0.78, 0, B);
  box(0.6, 0.1, 0.42, M(0x2b2b30), 0, 0.56, 0, B); // belt
  // tail
  const tail = new THREE.Group(); tail.position.set(0, 0.6, -0.2); B.add(tail); P.tail = tail;
  for (let i = 0; i < 6; i++) { const a = i * 0.5; sph(0.08, i % 2 ? pinkD : pink, 0.25 + Math.sin(a) * 0.18, i * 0.1, -0.15 - i * 0.08, tail, 6); }
  P.armL = limb(B, gi, 0.18, 0.36, -0.38, 1.0); P.armR = limb(B, gi, 0.18, 0.36, 0.38, 1.0);
  for (const a of [P.armL, P.armR]) { const gl = sph(0.19, red, 0, -0.42, 0.04, a, 8); gl.scale.set(1, 1.05, 1.1); }
  const H = new THREE.Group(); H.position.set(0, 1.38, 0); B.add(H); P.head = H;
  const head = sph(0.4, pink, 0, 0, 0, H, 10); head.scale.set(1.05, 0.95, 0.95);
  for (const s of [-1, 1]) { const ear = sph(0.14, pink, s * 0.28, 0.34, 0, H, 8); sph(0.08, M(0xf7b8cc), s * 0.28, 0.35, 0.07, H, 6); }
  const snout = sph(0.2, cream, 0, -0.12, 0.32, H, 8); snout.scale.set(1.25, 0.75, 0.7);
  sph(0.06, M(0x1a1a1a), 0, -0.06, 0.47, H, 6);
  eyes(H, 0.08, 0.36, 0.15, 0.05, 0x1b3a2a);
  // red headband + knot tails
  const hb = cyl(0.41, 0.41, 0.1, 12, band, 0, 0.2, 0, H);
  box(0.1, 0.26, 0.05, band, -0.42, 0.08, -0.12, H).rotation.z = 0.4;
  box(0.08, 0.2, 0.05, band, -0.46, 0.2, -0.2, H).rotation.z = -0.6;
  root.userData.kind = 'pinco';
  return root;
}

export function makePooh() {
  const root = rig(); const P = root.userData.parts; const B = P.body;
  const yel = M(0xf6c945), yelD = M(0xd9a62c), red = M(0xd8302a), nose = M(0x3a2416);
  P.legL = limb(B, yel, 0.24, 0.34, -0.18, 0.4); P.legR = limb(B, yel, 0.24, 0.34, 0.18, 0.4);
  const belly = sph(0.46, red, 0, 0.78, 0, B, 10); belly.scale.set(1, 0.95, 0.85);
  box(0.7, 0.16, 0.62, red, 0, 0.5, 0, B);
  P.armL = limb(B, yel, 0.18, 0.42, -0.46, 1.0); P.armR = limb(B, yel, 0.18, 0.42, 0.46, 1.0);
  // demolitions tool belt + satchel of charges (no money bag)
  const belt = cyl(0.44, 0.44, 0.1, 12, M(0x4a3526), 0, 0.56, 0, B); belt.scale.z = 0.86;
  box(0.16, 0.18, 0.1, M(0x6b4a2e), 0.3, 0.5, 0.3, B);
  const H = new THREE.Group(); H.position.set(0, 1.48, 0); B.add(H); P.head = H;
  sph(0.42, yel, 0, 0, 0, H, 10);
  for (const s of [-1, 1]) { sph(0.13, yel, s * 0.3, 0.36, -0.02, H, 8); sph(0.07, yelD, s * 0.3, 0.36, 0.06, H, 6); }
  const muz = sph(0.2, M(0xf9dc7a), 0, -0.12, 0.34, H, 8); muz.scale.set(1.1, 0.8, 0.7);
  sph(0.07, nose, 0, -0.05, 0.5, H, 6);
  eyes(H, 0.1, 0.38, 0.15, 0.05);
  box(0.12, 0.03, 0.03, nose, 0, -0.2, 0.47, H);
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
  const knot = box(0.1, 0.1, 0.08, M(0xf6f6f2), 0.36, 0.98, -0.12, B);
  box(0.08, 0.26, 0.04, M(0xeeeeea), 0.44, 0.86, -0.16, B).rotation.z = -0.3;
  box(0.07, 0.2, 0.04, M(0xeeeeea), 0.4, 0.9, -0.22, B).rotation.z = 0.5;
  // happy closed eyes (arcs approximated by dark thin boxes angled)
  for (const s of [-1, 1]) { const e = box(0.12, 0.03, 0.03, M(0x17300f), s * 0.14, 0.78, 0.35, B); e.rotation.z = s * 0.35; }
  const mouth = sph(0.12, M(0x1d120c), 0, 0.56, 0.33, B, 8); mouth.scale.set(1.2, 0.8, 0.4);
  box(0.07, 0.08, 0.03, M(0xffffff), 0, 0.6, 0.38, B); // one tooth
  P.head = B;
  root.userData.kind = 'bean';
  return root;
}

export function makeKaise() {
  const root = rig(); const P = root.userData.parts; const B = P.body;
  const skin = M(0xf6d6bd), hair = M(0x14141a), grey = M(0xa9adb3), greyD = M(0x8d9198), pants = M(0x2c2d35), shoe = M(0xe8e8ea);
  P.legL = limb(B, pants, 0.2, 0.56, -0.14, 0.64); P.legR = limb(B, pants, 0.2, 0.56, 0.14, 0.64);
  box(0.22, 0.1, 0.3, shoe, 0, -0.52, 0.04, P.legL); box(0.22, 0.1, 0.3, shoe, 0, -0.52, 0.04, P.legR);
  box(0.56, 0.66, 0.36, grey, 0, 0.96, 0, B);
  box(0.58, 0.1, 0.38, greyD, 0, 0.66, 0, B);
  box(0.16, 0.1, 0.16, skin, 0, 1.32, 0, B);
  P.armL = limb(B, grey, 0.17, 0.56, -0.36, 1.24); P.armR = limb(B, grey, 0.17, 0.56, 0.36, 1.24);
  sph(0.09, skin, 0, -0.58, 0, P.armL, 6); sph(0.09, skin, 0, -0.58, 0, P.armR, 6);
  const H = new THREE.Group(); H.position.set(0, 1.66, 0); B.add(H); P.head = H;
  const head = sph(0.34, skin, 0, 0, 0, H, 10); head.scale.set(0.95, 1.05, 0.95);
  eyes(H, 0.02, 0.31, 0.12, 0.045, 0x2a2030);
  const cap = sph(0.37, hair, 0, 0.08, -0.04, H, 10); cap.scale.set(1.02, 0.88, 1.0);
  // wispy bangs
  for (let i = -2; i <= 2; i++) { const bng = box(0.07, 0.2 + (i % 2 ? 0.05 : 0), 0.06, hair, i * 0.1, 0.2, 0.31, H); bng.rotation.z = i * 0.08; }
  for (const s of [-1, 1]) box(0.1, 1.05, 0.42, hair, s * 0.33, -0.36, -0.05, H);
  box(0.62, 1.15, 0.14, hair, 0, -0.4, -0.3, H);
  root.userData.kind = 'kaise';
  return root;
}

// ---------- ENEMIES ----------
export function makeGuard() {
  const root = rig(); const P = root.userData.parts; const B = P.body;
  const uni = M(0x2f4a78), uniD = M(0x22365a), skin = M(0xe0b48e), helm = M(0x4b5d78), boot = M(0x1a1c22);
  P.legL = limb(B, uniD, 0.22, 0.55, -0.15, 0.62); P.legR = limb(B, uniD, 0.22, 0.55, 0.15, 0.62);
  box(0.25, 0.14, 0.34, boot, 0, -0.5, 0.04, P.legL); box(0.25, 0.14, 0.34, boot, 0, -0.5, 0.04, P.legR);
  box(0.6, 0.66, 0.38, uni, 0, 0.94, 0, B);
  box(0.62, 0.3, 0.4, M(0x3c3f48), 0, 1.02, 0, B); // vest
  box(0.62, 0.08, 0.4, boot, 0, 0.64, 0, B);
  P.armL = limb(B, uni, 0.17, 0.52, -0.39, 1.22); P.armR = limb(B, uni, 0.17, 0.52, 0.39, 1.22);
  const H = new THREE.Group(); H.position.set(0, 1.56, 0); B.add(H); P.head = H;
  sph(0.3, skin, 0, 0, 0, H, 8);
  const hm = sph(0.33, helm, 0, 0.08, -0.02, H, 8); hm.scale.y = 0.75;
  box(0.5, 0.08, 0.12, M(0x1b2230), 0, 0.02, 0.27, H); // visor
  // rifle
  const R = new THREE.Group(); R.position.set(0.0, -0.5, 0.2); P.armR.add(R);
  box(0.08, 0.1, 0.9, M(0x2a2d33), 0, 0, 0.1, R); box(0.06, 0.2, 0.1, M(0x4a3526), 0, -0.1, -0.1, R);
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
  box(1.3, 0.03, 0.1, M(0x30343a), 0, 0, 0, rotor); box(0.1, 0.03, 1.3, M(0x30343a), 0, 0, 0, rotor);
  cyl(0.04, 0.04, 0.2, 6, M(0x30343a), 0, 1.45, 0, B);
  for (const s of [-1, 1]) { const gun = cyl(0.05, 0.05, 0.5, 6, M(0x30343a), s * 0.42, 0.95, 0.2, B); gun.rotation.x = Math.PI / 2; }
  root.userData.parts = { body: B, rotor, legL: new THREE.Group(), legR: new THREE.Group(), hover: true };
  root.userData.kind = 'drone';
  return root;
}

export function makeScorpion() {
  const root = new THREE.Group(); const B = new THREE.Group(); root.add(B);
  root.add(blobShadow(2.2));
  const steel = M(0x6d7680), steelD = M(0x454c55), brass = M(0x9a7a3a), dark = M(0x2b2f35);
  // body
  const body = sph(1.3, steel, 0, 1.3, 0, B, 8); body.scale.set(1.1, 0.7, 1.4);
  box(1.8, 0.5, 1.2, steelD, 0, 1.75, -0.2, B);
  // head
  const head = box(1.2, 0.7, 0.9, steel, 0, 1.2, 1.6, B);
  for (const s of [-1, 1]) sph(0.12, EM(0xff4030, 0xff2010, 1.4), s * 0.35, 1.35, 2.05, B, 6);
  // claws
  const claws = [];
  for (const s of [-1, 1]) {
    const C = new THREE.Group(); C.position.set(s * 1.3, 1.0, 1.2); B.add(C); claws.push(C);
    const arm = box(0.4, 0.4, 1.2, steelD, s * 0.3, 0, 0.4, C); arm.rotation.y = s * 0.4;
    const claw = box(0.8, 0.55, 1.0, brass, s * 0.7, 0, 1.2, C);
    const p1 = mesh(new THREE.ConeGeometry(0.22, 0.9, 4), steel, s * 0.55, 0.1, 2.0, C); p1.rotation.x = Math.PI / 2;
    const p2 = mesh(new THREE.ConeGeometry(0.2, 0.8, 4), steel, s * 0.95, -0.05, 1.95, C); p2.rotation.x = Math.PI / 2;
  }
  // legs
  const legs = [];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const L = new THREE.Group(); L.position.set(s * 1.1, 1.2, 0.7 - i * 0.7); B.add(L); legs.push(L);
    const up = box(1.1, 0.22, 0.22, steelD, s * 0.55, 0.25, 0, L); up.rotation.z = s * 0.5;
    const lo = box(0.2, 1.0, 0.2, dark, s * 1.05, -0.35, 0, L); lo.rotation.z = -s * 0.25;
  }
  // tail
  const tail = new THREE.Group(); tail.position.set(0, 1.6, -1.5); B.add(tail);
  const segs = [];
  let parent = tail;
  for (let i = 0; i < 5; i++) {
    const S = new THREE.Group(); S.position.set(0, i === 0 ? 0 : 0.55, i === 0 ? 0 : -0.1); parent.add(S); segs.push(S);
    const seg = sph(0.42 - i * 0.04, i % 2 ? steelD : steel, 0, 0.25, 0, S, 7); seg.scale.y = 1.2;
    parent = S;
  }
  const cannon = new THREE.Group(); cannon.position.set(0, 0.6, 0); parent.add(cannon);
  const cn = cyl(0.3, 0.38, 1.0, 8, brass, 0, 0.3, 0.2, cannon); cn.rotation.x = Math.PI / 2.4;
  const muzzle = cyl(0.18, 0.18, 0.1, 8, EM(0x66ffcc, 0x33ffaa, 1.2), 0, 0.62, 0.62, cannon); muzzle.rotation.x = Math.PI / 2.4;
  tail.rotation.x = -0.9;
  root.userData.parts = { body: B, tail, segs, cannon, claws, legs, legL: new THREE.Group(), legR: new THREE.Group() };
  root.userData.kind = 'scorpion';
  root.userData.tailUp = false;
  return root;
}

export const MAKERS = { asmon: makeAsmon, pinco: makePinco, pooh: makePooh, bean: makeBean, kaise: makeKaise, guard: makeGuard, drone: makeDrone, scorpion: makeScorpion };

// walk animation
export function animateChar(obj, t, moving, dt) {
  const P = obj.userData.parts; if (!P) return;
  const ph = t * (moving ? 11 : 2.2);
  if (P.hover) { P.body.position.y = Math.sin(t * 3) * 0.12; if (P.rotor) P.rotor.rotation.y += dt * 25; return; }
  if (obj.userData.kind === 'scorpion') {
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
