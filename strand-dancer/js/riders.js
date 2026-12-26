import * as THREE from '../vendor/three.module.js';

export const DECK_Y = 0.19;
export const RIDERS = [
  { id: 'asmon', name: 'ASMON', ja: 'アズモン', deck: ['#6b3f22', '#ffcc33', '#24140c'], art: 'A' },
  { id: 'pinco', name: 'PINCO', ja: 'ピンコ', deck: ['#ff6fae', '#fff2f7', '#7a2350'], art: 'P' },
  { id: 'biscuit', name: 'BISCUIT', ja: 'ビスケット', deck: ['#1f9c92', '#ffe0a0', '#0d3f46'], art: 'B' },
  { id: 'bean', name: 'MR BEAN', ja: 'ミスター・ビーン', deck: ['#3f9a3a', '#e9ff9a', '#17401a'], art: 'M' },
  { id: 'kaise', name: 'KAISE', ja: 'カイセ', deck: ['#3b3b4a', '#c9b8ff', '#15151f'], art: 'K' },
  { id: 'bronny', name: 'BRONNY', ja: 'ブロニー', deck: ['#1d2f6f', '#ff8a2a', '#0b1230'], art: '9' }
];

const mats = new Map();
const L = (c) => { if (!mats.has(c)) mats.set(c, new THREE.MeshPhongMaterial({ color: c, shininess: 12, specular: '#222222' })); return mats.get(c); };
const SPH = new THREE.SphereGeometry(1, 18, 14), BOX = new THREE.BoxGeometry(1, 1, 1), CONE = new THREE.ConeGeometry(1, 1, 12);
function mesh(parent, geo, color, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, L(color)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); m.castShadow = true; parent.add(m); return m;
}
const ball = (p, c, x, y, z, sx, sy = sx, sz = sx) => mesh(p, SPH, c, x, y, z, sx, sy, sz);

/* a limb segment: tapered tube stretched between two points */
const UP = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
function seg(parent, color, r0, r1) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 10), L(color)); m.castShadow = true; parent.add(m);
  const j = new THREE.Mesh(SPH, L(color)); j.scale.setScalar(r1); j.castShadow = true; parent.add(j);
  m.userData.joint = j; return m;
}
function span(m, a, b) { _d.subVectors(b, a); const len = _d.length() || 0.001; m.position.copy(a).addScaledVector(_d, 0.5); m.scale.set(1, len, 1); m.quaternion.setFromUnitVectors(UP, _d.multiplyScalar(1 / len)); m.userData.joint.position.copy(b); }
/* two-bone IK: returns the middle joint */
function ik(out, a, b, l1, l2, bend) {
  _d.subVectors(b, a); let dist = _d.length(); const max = l1 + l2 - 0.005;
  if (dist > max) { b.copy(a).addScaledVector(_d, max / dist); _d.subVectors(b, a); dist = max; }
  _d.multiplyScalar(1 / (dist || 0.001));
  const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * (dist || 0.001)), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const n = bend.clone().addScaledVector(_d, -bend.dot(_d)).normalize();
  return out.copy(a).addScaledVector(_d, x).addScaledVector(n, h);
}

/* ---------- 46in symmetrical dancer deck ---------- */
function deckTexture(r) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d');
  const [a, b, k] = r.deck;
  g.fillStyle = a; g.fillRect(0, 0, 128, 512);
  g.strokeStyle = 'rgba(0,0,0,.18)'; for (let x = 6; x < 128; x += 9) { g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, 170, x - 8, 340, x, 512); g.stroke(); }
  g.fillStyle = b; for (const y of [78, 434]) { g.beginPath(); g.moveTo(0, y - 26); g.lineTo(64, y + (y < 256 ? 16 : -16)); g.lineTo(128, y - 26); g.lineTo(128, y + 4); g.lineTo(64, y + (y < 256 ? 46 : -46)); g.lineTo(0, y + 4); g.fill(); }
  g.fillStyle = k; g.fillRect(16, 150, 96, 212); g.fillStyle = b; g.beginPath(); g.arc(64, 256, 40, 0, 7); g.fill();
  g.fillStyle = k; g.font = '900 56px "Arial Black", Impact'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r.art, 64, 260);
  g.fillStyle = b; for (const y of [176, 336]) g.fillRect(28, y - 5, 72, 10);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function makeBoard(r) {
  const g = new THREE.Group();
  const LEN = 1.5, W = 0.34, N = 22;
  const pos = [], uv = [], idx = [];
  const wAt = (f) => W / 2 * (1 - Math.pow(Math.abs(f), 6) * 0.55) * (1 - 0.1 * Math.cos(f * Math.PI / 2));
  const yAt = (f) => DECK_Y - 0.03 + (Math.abs(f) > 0.74 ? Math.pow((Math.abs(f) - 0.74) / 0.26, 1.6) * 0.085 : 0) + (1 - f * f) * -0.008;
  for (let layer = 0; layer < 2; layer++) {
    const base = pos.length / 3;
    for (let i = 0; i <= N; i++) { const f = i / N * 2 - 1, w = Math.abs(f) === 1 ? 0.07 : wAt(f); for (const s of [-1, 1]) { pos.push(s * w, yAt(f) + (layer ? -0.035 : 0), f * LEN / 2); uv.push((s + 1) / 2, i / N); } }
    for (let i = 0; i < N; i++) { const k = base + i * 2; if (!layer) idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); else idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const top = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ map: deckTexture(r), side: THREE.DoubleSide, shininess: 40 })); top.castShadow = true; g.add(top);
  // wooden rails
  const rail = [];
  for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const f0 = i / N * 2 - 1, f1 = (i + 1) / N * 2 - 1, w0 = Math.abs(f0) === 1 ? 0.07 : wAt(f0), w1 = Math.abs(f1) === 1 ? 0.07 : wAt(f1);
    const a = [s * w0, yAt(f0), f0 * LEN / 2], b = [s * w1, yAt(f1), f1 * LEN / 2], c = [a[0], a[1] - 0.035, a[2]], d = [b[0], b[1] - 0.035, b[2]]; rail.push(...a, ...c, ...b, ...b, ...c, ...d); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rail, 3)); rg.computeVertexNormals();
  g.add(new THREE.Mesh(rg, new THREE.MeshPhongMaterial({ color: '#e8b56a', side: THREE.DoubleSide })));
  const wheels = [];
  const wg = new THREE.CylinderGeometry(0.066, 0.066, 0.07, 16);
  for (const z of [-0.5, 0.5]) {
    mesh(g, BOX, '#c9d0da', 0, DECK_Y - 0.085, z, 0.34, 0.04, 0.07);
    mesh(g, BOX, '#8c93a0', 0, DECK_Y - 0.065, z, 0.12, 0.05, 0.12);
    for (const x of [-0.19, 0.19]) { const w = new THREE.Group(); w.position.set(x, 0.066, z); const t = new THREE.Mesh(wg, L(r.deck[1])); t.rotation.z = Math.PI / 2; t.castShadow = true; w.add(t); mesh(w, BOX, r.deck[2], 0, 0, 0, 0.074, 0.09, 0.022); g.add(w); wheels.push(w); }
  }
  g.userData.wheels = wheels;
  return g;
}

/* ---------- riders ---------- */
const STYLE = {
  asmon: { skin: '#eab795', shirt: '#f7f6f2', sleeve: '#f7f6f2', fore: '#eab795', pants: '#3d5578', shin: '#3d5578', shoe: '#26262c' },
  pinco: { skin: '#ff8fbe', shirt: '#8d929c', sleeve: '#8d929c', fore: '#ff8fbe', pants: '#7c818c', shin: '#ff8fbe', shoe: '#ff8fbe' },
  biscuit: { skin: '#a5653a', shirt: '#1f9c92', sleeve: '#1f9c92', fore: '#a5653a', pants: '#4b3f72', shin: '#a5653a', shoe: '#f4e9d0' },
  bean: { skin: '#7cc544', shirt: '#7cc544', sleeve: '#7cc544', fore: '#7cc544', pants: '#5da033', shin: '#5da033', shoe: '#7a4a24' },
  kaise: { skin: '#f2c6a4', shirt: '#9a9aa4', sleeve: '#9a9aa4', fore: '#9a9aa4', pants: '#76767f', shin: '#76767f', shoe: '#eeeeee' },
  bronny: { skin: '#8a5535', shirt: '#24408f', sleeve: '#8a5535', fore: '#8a5535', pants: '#24408f', shin: '#8a5535', shoe: '#ff7a1c' }
};
function eyes(h, y, z, dx, s = 0.026, color = '#1b1414') { for (const x of [-dx, dx]) { ball(h, '#ffffff', x, y, z + 0.012, s * 1.45, s * 1.35, s); ball(h, color, x, y, z - 0.008, s * 0.85, s, s * 0.8); ball(h, '#ffffff', x + 0.008, y + 0.01, z - 0.024, s * 0.28); } }
function smile(h, y, z, w, c = '#7a2a2a') { for (let i = -3; i <= 3; i++) ball(h, c, i * w / 6, y + (i * i) * 0.0022, z + Math.abs(i) * 0.004, 0.014, 0.01, 0.01); }

/* head is built around the origin, face toward -Z */
function makeHead(id) {
  const h = new THREE.Group(), S = STYLE[id];
  if (id === 'asmon' || id === 'kaise' || id === 'bronny') {
    ball(h, S.skin, 0, 0, 0, 0.165, 0.19, 0.165);
    for (const x of [-0.165, 0.165]) ball(h, S.skin, x, -0.01, 0.01, 0.028, 0.045, 0.025);
    eyes(h, 0.02, -0.147, 0.058);
    ball(h, S.skin, 0, -0.025, -0.165, 0.022, 0.032, 0.025);
  }
  if (id === 'asmon') {
    const hair = '#5a371d';
    ball(h, hair, 0, 0.065, 0.028, 0.185, 0.16, 0.18);
    for (const s of [-1, 1]) { mesh(h, SPH, hair, s * 0.085, 0.14, -0.075, 0.1, 0.05, 0.1, 0, 0, -s * 0.45); ball(h, hair, s * 0.165, -0.1, 0.045, 0.055, 0.27, 0.1); }
    ball(h, hair, 0, -0.14, 0.11, 0.17, 0.27, 0.075);
    ball(h, '#4a2c17', 0, -0.115, -0.09, 0.125, 0.095, 0.085); ball(h, '#4a2c17', 0, -0.068, -0.15, 0.075, 0.022, 0.03);
    for (const s of [-1, 1]) { ball(h, '#4a2c17', s * 0.11, -0.07, -0.085, 0.045, 0.08, 0.055); mesh(h, BOX, '#3f2614', s * 0.058, 0.07, -0.16, 0.062, 0.014, 0.012); }
    ball(h, '#b4655a', 0, -0.092, -0.172, 0.035, 0.012, 0.012);
  }
  if (id === 'kaise') {
    const hair = '#141218';
    ball(h, hair, 0, 0.055, 0.03, 0.188, 0.17, 0.18);
    for (const s of [-1, 1]) ball(h, hair, s * 0.165, -0.12, 0.04, 0.05, 0.3, 0.1);
    ball(h, hair, 0, -0.2, 0.11, 0.175, 0.36, 0.07);
    for (let i = -3; i <= 3; i++) mesh(h, SPH, hair, i * 0.04, 0.095 - Math.abs(i) * 0.004, -0.152 + Math.abs(i) * 0.008, 0.009, 0.058, 0.012, 0, 0, i * 0.12);
    smile(h, -0.085, -0.152, 0.07, '#b4505a'); for (const s of [-1, 1]) ball(h, '#f29a94', s * 0.095, -0.045, -0.133, 0.025, 0.015, 0.012);
  }
  if (id === 'bronny') {
    ball(h, '#1d130d', 0, 0.075, 0.02, 0.17, 0.14, 0.17);
    for (let i = 0; i < 16; i++) ball(h, '#1d130d', Math.cos(i * 2.4) * 0.1, 0.17 + (i % 3) * 0.012, Math.sin(i * 2.4) * 0.1 + 0.02, 0.05);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.022, 8, 24), L('#ff7a1c')); band.position.set(0, 0.08, 0.005); band.rotation.x = Math.PI / 2 - 0.12; h.add(band);
    smile(h, -0.085, -0.152, 0.08); for (const s of [-1, 1]) mesh(h, BOX, '#1d130d', s * 0.058, 0.06, -0.162, 0.058, 0.012, 0.012);
  }
  if (id === 'pinco') {
    const pink = '#ff8fbe';
    ball(h, pink, 0, 0.02, 0, 0.23, 0.21, 0.21);
    for (const s of [-1, 1]) { mesh(h, CONE, pink, s * 0.14, 0.23, 0.01, 0.075, 0.18, 0.05, 0, 0, -s * 0.35); mesh(h, CONE, '#ffd3e4', s * 0.137, 0.22, -0.026, 0.042, 0.12, 0.022, 0, 0, -s * 0.35); }
    ball(h, '#fff6e8', 0, -0.055, -0.165, 0.11, 0.075, 0.085);
    ball(h, '#c23a6e', 0, -0.022, -0.248, 0.03, 0.022, 0.018);
    eyes(h, 0.065, -0.192, 0.075, 0.03, '#2a1430'); smile(h, -0.09, -0.245, 0.07);
    for (const s of [-1, 1]) for (const k of [0, 1]) mesh(h, BOX, '#ffffff', s * 0.17, -0.04 - k * 0.035, -0.18, 0.13, 0.006, 0.006, 0, s * 0.35, s * (0.1 - k * 0.25));
  }
  if (id === 'biscuit') {
    const fur = '#a5653a';
    ball(h, fur, 0, 0.02, 0, 0.215, 0.2, 0.2);
    for (const s of [-1, 1]) { ball(h, fur, s * 0.18, 0.18, 0.02, 0.078); ball(h, '#f0c48c', s * 0.175, 0.175, -0.035, 0.044); }
    ball(h, '#f0c48c', 0, -0.055, -0.155, 0.105, 0.08, 0.085);
    ball(h, '#2c1a12', 0, -0.025, -0.242, 0.036, 0.026, 0.02);
    eyes(h, 0.052, -0.184, 0.072); smile(h, -0.095, -0.232, 0.075);
    ball(h, '#2f7d4f', 0, 0.16, 0.0, 0.17, 0.085, 0.17); mesh(h, BOX, '#2f7d4f', 0, 0.15, 0.2, 0.18, 0.022, 0.12);
  }
  return h;
}

export function makeRider(id) {
  const r = RIDERS.find((x) => x.id === id), S = STYLE[id];
  const root = new THREE.Group();
  const board = makeBoard(r);
  const body = new THREE.Group();
  const boardPivot = new THREE.Group(); boardPivot.add(board); root.add(boardPivot, body);
  const bean = id === 'bean';
  const hips = new THREE.Group(), torso = new THREE.Group(), head = bean ? new THREE.Group() : makeHead(id);
  body.add(hips, torso, head);
  const legs = [0, 1].map(() => ({ thigh: seg(body, S.pants, 0.092, 0.07), shin: seg(body, S.shin, 0.068, 0.052), foot: new THREE.Group() }));
  legs.forEach((l) => { body.add(l.foot); ball(l.foot, S.shoe, 0, 0.045, -0.04, 0.08, 0.06, 0.15); mesh(l.foot, BOX, id === 'pinco' ? '#e86fa0' : '#f4f1e8', 0, 0.012, -0.04, 0.135, 0.025, 0.26); });
  const arms = bean ? [] : [0, 1].map(() => ({ up: seg(body, S.sleeve, 0.065, 0.05), low: seg(body, S.fore, 0.048, 0.038), hand: ball(body, S.skin, 0, 0, 0, id === 'pinco' || id === 'biscuit' ? 0.07 : 0.055) }));
  const tail = [];
  if (id === 'pinco') for (let i = 0; i < 22; i++) tail.push(ball(body, '#ff8fbe', 0, 0, 0, 0.052 - i * 0.0006));
  if (id === 'biscuit') tail.push(ball(hips, '#a5653a', 0, 0, 0.17, 0.07));

  if (!bean) {
    const slim = id === 'kaise' ? 0.9 : 1, plush = id === 'biscuit' || id === 'pinco' ? 1.14 : 1;
    ball(hips, S.pants, 0, 0, 0, 0.17 * plush, 0.12, 0.13 * plush);
    ball(torso, S.shirt, 0, 0.14, 0, 0.175 * slim * plush, 0.2, 0.135 * plush);
    ball(torso, S.shirt, 0, 0.32, 0, 0.215 * slim, 0.16, 0.13);
    ball(torso, S.skin, 0, 0.47, 0, 0.065, 0.085, 0.065);
    if (id === 'asmon') { ball(torso, S.shirt, 0, 0.07, 0, 0.21, 0.17, 0.165); for (const s of [-1, 1]) mesh(torso, BOX, S.skin, s * 0.026, 0.385, -0.122, 0.038, 0.13, 0.012, -0.25, 0, -s * 0.42); }
    if (id === 'biscuit') mesh(torso, SPH, '#ffe0a0', 0, 0.17, 0, 0.208, 0.04, 0.165);
    if (id === 'kaise') ball(torso, '#86868f', 0, 0.43, 0.08, 0.13, 0.085, 0.08);
    if (id === 'bronny') { for (const [z, ry] of [[-0.137, 0], [0.137, Math.PI]]) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '900 104px "Arial Black", Impact'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff8a2a'; g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeText('9', 64, 68); g.fillText('9', 64, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(0, 0.24, z * 1.04); m.rotation.y = ry + Math.PI; torso.add(m); } }
  } else {
    // pea pod: one tooth, no arms
    ball(torso, '#84d444', 0, 0.28, 0.02, 0.23, 0.5, 0.2);
    mesh(torso, CONE, '#4f9228', 0.05, 0.83, 0.02, 0.07, 0.2, 0.07, 0, 0, -0.45);
    for (let i = 0; i < 3; i++) ball(torso, '#9be05a', 0, 0.02 + i * 0.25, -0.1, 0.14 + (i === 1 ? 0.015 : 0), 0.14, 0.12);
    for (const s of [-1, 1]) ball(torso, '#4f9228', s * 0.2, 0.25, 0.03, 0.055, 0.44, 0.13);
    const face = new THREE.Group(); face.position.set(0, 0.42, -0.19); torso.add(face);
    eyes(face, 0.1, -0.03, 0.075, 0.036);
    ball(face, '#3b1a14', 0, -0.045, -0.035, 0.085, 0.05, 0.02);
    mesh(face, BOX, '#ffffff', 0.012, -0.015, -0.056, 0.038, 0.04, 0.012);
  }

  const v = () => new THREE.Vector3();
  const hipC = v(), chest = v(), knee = v(), elbow = v(), sh = v(), hipJ = v(), foot = v(), hand = v(), fwd = v(), right = v(), bend = v(), upv = v();
  /* pose: {yaw,head,hip,lean,crouch,L:[x,z,y,yaw],R:[..],hl:[side,up,front],hr:[..],roll,pitch} */
  function pose(p, t) {
    const yaw = p.yaw;
    fwd.set(Math.sin(yaw), 0, -Math.cos(yaw)); right.set(Math.cos(yaw), 0, Math.sin(yaw));
    const L = p.L, R = p.R;
    const footBase = Math.min(L[2], R[2]);
    hipC.set((L[0] + R[0]) / 2 + p.lean * 0.55, DECK_Y + p.hip + footBase * 0.8 - p.crouch, (L[1] + R[1]) / 2);
    upv.set(p.lean * 0.9, 1, 0).addScaledVector(fwd, p.crouch * 0.9).normalize();
    hips.position.copy(hipC); hips.rotation.set(0, -yaw, 0);
    torso.position.copy(hipC); torso.quaternion.setFromUnitVectors(UP, upv).multiply(_qy.setFromAxisAngle(UP, -(bean ? yaw * 0.3 + p.head * 0.7 : yaw)));
    chest.copy(hipC).addScaledVector(upv, 0.34);
    head.position.copy(hipC).addScaledVector(upv, 0.66); head.rotation.set(0, -p.head, -p.lean * 0.3, 'YXZ');
    [L, R].forEach((f, i) => {
      const s = i ? 1 : -1, l = legs[i];
      foot.set(f[0], DECK_Y + f[2], f[1]);
      l.foot.position.copy(foot); l.foot.rotation.y = -f[3];
      foot.y += 0.085;
      hipJ.copy(hipC).addScaledVector(right, s * 0.09);
      bend.copy(fwd).addScaledVector(right, s * 0.35);
      ik(knee, hipJ, foot, 0.44, 0.44, bend);
      span(l.thigh, hipJ, knee); span(l.shin, knee, foot);
    });
    arms.forEach((a, i) => {
      const s = i ? 1 : -1, h = i ? p.hr : p.hl;
      sh.copy(chest).addScaledVector(right, s * (id === 'asmon' || id === 'bronny' ? 0.21 : 0.2)).addScaledVector(upv, 0.03);
      hand.copy(sh).addScaledVector(right, s * h[0]).addScaledVector(fwd, h[2]); hand.y += h[1];
      bend.copy(fwd).multiplyScalar(-0.6).addScaledVector(right, s * 0.5); bend.y -= 0.7;
      ik(elbow, sh, hand, 0.29, 0.29, bend);
      span(a.up, sh, elbow); span(a.low, elbow, hand); a.hand.position.copy(hand);
    });
    if (id === 'pinco') tail.forEach((m, i) => { const f = (i + 1) / tail.length; m.position.copy(hipC).addScaledVector(fwd, -0.12 - f * 0.42); m.position.x += Math.sin(t * 4 + f * 3) * 0.09 * f; m.position.y += -0.02 - Math.sin(f * 2.6) * 0.14 + f * f * 0.55; });
  }
  const _qy = new THREE.Quaternion();
  return { root, body, board, boardPivot, pose, id, info: r };
}
