import * as THREE from '../vendor/three.module.js';
import { buildWorld, Batch, cx, gy, tangent, ZONES, END } from './world.js?v=1.1.1';
import { RIDERS, makeRider, DECK_Y } from './riders.js?v=1.1.1';
import * as A from './audio.js?v=1.1.1';
import { STR } from './i18n.js?v=1.1.1';

const VERSION = '1.1.1';
const $ = (id) => document.getElementById(id);
const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (p) => p * p * (3 - 2 * p);
const bell = (p) => Math.sin(PI * clamp(p, 0, 1));

/* ---------- save ---------- */
const save = Object.assign({ best: 0, goals: {}, lang: (navigator.language || '').startsWith('ja') ? 'ja' : 'en', rider: 0, music: true, sfx: true, track: 0, cheat: false, moon: false, gold: false }, (() => { try { return JSON.parse(localStorage.getItem('strand-dancer') || '{}'); } catch { return {}; } })());
if (save.rider >= RIDERS.length || save.rider < 0) save.rider = 0;
const store = () => { try { localStorage.setItem('strand-dancer', JSON.stringify(save)); } catch {} };
const t = (k) => STR[save.lang][k];

/* ---------- renderer, Dreamcast golden-hour lighting & rim light ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#f4c49a', 95, 520);
const camera = new THREE.PerspectiveCamera(64, 1, 0.1, 2500);
scene.add(new THREE.HemisphereLight('#c4e0ff', '#c99666', 1.45));
const sun = new THREE.DirectionalLight('#ffd599', 2.25);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0005;
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 70 });
scene.add(sun, sun.target);
// Strong Dreamcast-era rim light for crisp character silhouettes
const rim = new THREE.DirectionalLight('#ff9b6a', 1.15);
scene.add(rim, rim.target);

const sunDir = new THREE.Vector3(-0.27, 0.17, -0.95).normalize();
const sky = new THREE.Mesh(new THREE.SphereGeometry(1400, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, depthWrite: false,
  uniforms: { s: { value: sunDir } },
  vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform vec3 s; varying vec3 v; void main(){ vec3 d=normalize(v); float h=max(d.y,0.); vec3 c=mix(vec3(.99,.78,.54),vec3(.97,.56,.54),smoothstep(0.,.10,h)); c=mix(c,vec3(.44,.58,.88),smoothstep(.07,.26,h)); c=mix(c,vec3(.10,.30,.68),smoothstep(.25,.75,h)); float a=max(dot(d,s),0.); c+=vec3(1.,.74,.32)*pow(a,42.)*.35; c=mix(c,vec3(1.,.97,.82),smoothstep(.9991,.9995,a)); gl_FragColor=vec4(c,1.); }' }));
sky.renderOrder = -10; scene.add(sky);
const flares = [];
{ const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  var dotTex = new THREE.CanvasTexture(c);
  for (const [k, sc, col, o] of [[1, 0.14, '#ffd27a', 0.35], [0.62, 0.035, '#ff9ad0', 0.25], [0.4, 0.055, '#8fe8ff', 0.18], [0.15, 0.02, '#fff3a0', 0.3]]) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: col, opacity: o, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.userData = { k, sc }; scene.add(s); flares.push(s); } }
const world = buildWorld(scene);

/* ---------- course objects ---------- */
const at = (d, u, y = 0, out = new THREE.Vector3()) => { const a = tangent(d); return out.set(cx(d) + u * Math.cos(a), gy(d) + y, -d + u * Math.sin(a)); };
const place = (o, d, u, y = 0) => { at(d, u, y, o.position); o.rotation.y = -tangent(d); scene.add(o); return o; };
const GATES = [[95, -1.4], [150, 1.5], [255, 1.2], [345, -1.5], [455, 1.6], [545, -1.3], [665, 1.3], [750, -1.2], [910, 1.0]].map(([d, u]) => ({ d, u }));
const KICKERS = [[118, 0.2], [300, -1.6], [505, -0.2], [600, 1.8], [722, 1.6], [975, -1.0]].map(([d, u]) => ({ d, u }));
const BUMPS = [72, 205, 330, 420, 575, 700, 860].map((d) => ({ d }));
const LETTERS = [['D', 48, 0, 1.2], ['A', 208, -1.6, 1.3], ['N', 402, 1.4, 1.2], ['C', 602, 1.8, 2.3], ['E', 788, 0, 1.2]].map(([ch, d, u, h]) => ({ ch, d, u, h }));
const SHELL = { d: 981, u: -1.0, h: 2.5 };
const flatMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
for (const g of GATES) {
  const b = new Batch();
  for (const s of [-1.3, 1.3]) { for (let i = 0; i < 5; i++) b.add('cyl', i % 2 ? '#ffffff' : '#ff4fa0', s, 0.25 + i * 0.5, 0, 0.16, 0.5, 0.16); for (let k = 0; k < 6; k++) b.add('cone', '#35b24a', s + Math.cos(k) * 0.3, 2.62, Math.sin(k) * 0.3, 0.16, 0.8, 0.08, Math.sin(k) * 1.4, 0, -Math.cos(k) * 1.4); b.add('sph', '#ffd23f', s, 2.66, 0, 0.26, 0.26, 0.26); }
  const grp = new THREE.Group(); grp.add(b.mesh(flatMat));
  const flag = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.09, 0.05), new THREE.MeshBasicMaterial({ color: '#2ff0e4' })); flag.position.y = 2.5; grp.add(flag);
  const line = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.35), new THREE.MeshBasicMaterial({ color: '#2ff0e4', transparent: true, opacity: 0.6 })); line.rotation.x = -PI / 2; line.position.y = 0.04; grp.add(line);
  g.flag = flag; g.line = line; place(grp, g.d, g.u);
}
for (const k of KICKERS) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(2.2, 0); s.lineTo(2.2, 0.55); s.quadraticCurveTo(1.2, 0.08, 0, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: false }); geo.rotateY(PI / 2); geo.translate(-1.2, 0, 2.2);
  const b = new Batch(); b.add(geo, '#c4813f', 0, 0, 0, 1, 1, 1).add('box', '#ffd23f', 0, 0.56, 0.05, 2.44, 0.07, 0.1).add('box', '#e8387a', -1.22, 0.04, 1.1, 0.07, 0.08, 2.2).add('box', '#e8387a', 1.22, 0.04, 1.1, 0.07, 0.08, 2.2);
  const m = b.mesh(flatMat); m.receiveShadow = true; place(m, k.d, k.u);
}
for (const bp of BUMPS) { const b = new Batch(); for (let i = 0; i < 16; i++) b.add('cyl', i % 2 ? '#22202c' : '#ffd23f', -4.2 + i * 0.56, 0.03, 0, 0.2, 0.56, 0.2, 0, 0, PI / 2); place(b.mesh(flatMat), bp.d, 0); }
function badge(ch, bg) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.beginPath(); g.arc(64, 64, 58, 0, TAU); g.fillStyle = bg; g.fill(); g.lineWidth = 9; g.strokeStyle = '#fff'; g.stroke();
  g.font = '900 78px "Arial Black", Impact'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#2a1050'; g.strokeText(ch, 64, 69); g.fillStyle = '#ffe24a'; g.fillText(ch, 64, 69);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }));
}
for (const l of LETTERS) l.mesh = place(badge(l.ch, '#e8387a'), l.d, l.u, l.h);
{ const g = new THREE.Group(); const gold = new THREE.MeshStandardMaterial({ color: '#ffd23f', emissive: '#7a5200', roughness: 0.25, metalness: 0.7 });
  for (let i = -3; i <= 3; i++) { const rib = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.62, 8), gold); rib.position.set(Math.sin(i * 0.33) * 0.3, Math.cos(i * 0.33) * 0.3 - 0.05, 0); rib.rotation.z = PI - i * 0.33; g.add(rib); }
  const hinge = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), gold); hinge.position.y = -0.08; g.add(hinge);
  SHELL.mesh = place(g, SHELL.d, SHELL.u, SHELL.h); }

/* ---------- effects ---------- */
const marks = []; { const mm = new THREE.MeshBasicMaterial({ color: '#3d342d', transparent: true, opacity: 0.38, depthWrite: false }); const mg = new THREE.PlaneGeometry(0.06, 0.55); mg.rotateX(-PI / 2); for (let i = 0; i < 160; i++) { const m = new THREE.Mesh(mg, mm); m.visible = false; scene.add(m); marks.push(m); } }
let markI = 0;
const parts = []; for (let i = 0; i < 90; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); parts.push({ s, v: new THREE.Vector3(), life: 0, max: 1 }); }
let partI = 0;
function puff(pos, color, n, spread, size, up = 1, grav = 4) {
  for (let i = 0; i < n; i++) { const p = parts[partI = (partI + 1) % parts.length]; p.s.position.copy(pos); p.v.set((Math.random() - 0.5) * spread, Math.random() * up, (Math.random() - 0.5) * spread); p.life = p.max = 0.45 + Math.random() * 0.4; p.s.material.color.set(color); p.s.scale.setScalar(size); p.g = grav; p.s.visible = true; }
}

/* ---------- riders ---------- */
let rider = null;
function setRider(i) {
  save.rider = (i + RIDERS.length) % RIDERS.length; store();
  if (rider) scene.remove(rider.root);
  rider = makeRider(RIDERS[save.rider].id); scene.add(rider.root); applyGold();
  $('ridername').textContent = save.lang === 'ja' ? RIDERS[save.rider].ja : RIDERS[save.rider].name;
}
function applyGold() {
  const deck = rider.board.userData.topMesh.material;
  const on = save.cheat && save.gold;
  deck.color.set(on ? '#ffd23f' : '#ffffff'); deck.emissive.set(on ? '#6a4800' : '#000000');
}

/* ---------- retuned trick points (High Score 25,000 / Pro Score 75,000) ---------- */
const DANCE = {
  n: ['Cross-Step', 'クロスステップ', 180, 0.72, 0, 0], u: ['Boardwalk', 'ボードウォーク', 280, 1.05, 0, 0], d: ['Pirouette', 'ピルエット', 320, 0.85, 0, 0], l: ['Peter Pan', 'ピーターパン', 240, 0.82, 0.24, 0], r: ['Lookback', 'ルックバック', 240, 0.8, 0, 0],
  ul: ['180 Step', '180ステップ', 220, 0.65, 0, 0], ur: ['180 Step', '180ステップ', 220, 0.65, 0, 0], dl: ['G-Turn', 'Gターン', 360, 0.9, 0, 0], dr: ['G-Turn', 'Gターン', 360, 0.9, 0, 0]
};
const FREE = {
  n: ['Pop Shuvit', 'ポップショービット', 280, 0.62, 0.28, 0.48, 'shuv'], u: ['No-Comply 180', 'ノーコンプライ180', 420, 0.78, 0.22, 0.55, 'nocomply'], d: ['Tiger Claw', 'タイガークロー', 650, 1.0, 0.16, 0, 'claw'], l: ['Aero Grab', 'エアログラブ', 520, 0.86, 0.30, 0.92, 'grab'], r: ['Ghost Ride Kickflip', 'ゴーストライドフリップ', 600, 0.92, 0.28, 0.58, 'flip'],
  ul: ['Bigspin', 'ビッグスピン', 560, 0.82, 0.28, 0.52, 'bigspin'], ur: ['Bigspin', 'ビッグスピン', 560, 0.82, 0.28, 0.52, 'bigspin'], dl: ['Hippie Jump', 'ヒッピージャンプ', 340, 0.74, 0.30, 0, 'hippie'], dr: ['Hippie Jump', 'ヒッピージャンプ', 340, 0.74, 0.30, 0, 'hippie']
};
const SPEC = {
  n: ['Golden Hour Pirouette', 'ゴールデンアワー・ピルエット', 1800, 1.45, 0.24, 0.92, 'gold'], u: ['Pier 360 Tiger Claw', '桟橋360タイガークロー', 2400, 1.55, 0.18, 0, 'pierclaw'],
  l: ['Venice Ghost Ride', 'ベニス・ゴーストライド', 2000, 1.5, 0.26, 0.62, 'ghost'], d: ['Muscle Beach Boardwalk', 'マッスルビーチ・ウォーク', 2000, 1.75, 0, 0, 'muscle']
};
SPEC.r = SPEC.l; SPEC.ul = SPEC.ur = SPEC.u; SPEC.dl = SPEC.dr = SPEC.d;
const tname = (d) => d[save.lang === 'ja' ? 1 : 0];

/* ---------- distinct trick animations (grounded on-board footwork & tight low hops) ---------- */
const YAW = 0.98, FY = 1.4;
const base = () => ({ yaw: YAW, head: 0.14, hip: 0.84, lean: 0, crouch: 0.08, L: [0, -0.30, 0, FY - 0.15], R: [0, 0.30, 0, FY], hl: [0.28, -0.34, 0.12], hr: [0.28, -0.34, -0.02] });
function steps(P, keys, p, lift = 0.032) {
  let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], f = ease(clamp((p - a[0]) / (b[0] - a[0]), 0, 1));
  P.L[0] = lerp(a[1], b[1], f); P.L[1] = lerp(a[2], b[2], f); P.R[0] = lerp(a[3], b[3], f); P.R[1] = lerp(a[4], b[4], f);
  const dL = Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  const dR = Math.abs(a[3] - b[3]) + Math.abs(a[4] - b[4]);
  // Only the stepping foot skims just above the griptape (<= 3.5 cm); stance foot stays planted!
  if (dL > 0.02 && dL >= dR) P.L[2] += bell(f) * lift;
  else if (dR > 0.02) P.R[2] += bell(f) * lift;
}
const mix = (arr, to, w) => { for (let i = 0; i < 3; i++) arr[i] = lerp(arr[i], to[i], w); };
const hold = (p, a = 0.18, b = 0.82) => p < a ? ease(p / a) : p > b ? ease((1 - p) / (1 - b)) : 1;
function claw(P, B, p, spins) {
  const fly = hold(clamp((p - 0.12) / 0.76, 0, 1), 0.26, 0.74);
  if (p < 0.2) B.rx = 0.42 * bell(p / 0.2);
  // Pop board cleanly into catching hand at rider's side (never blocking face/chest!)
  B.y = fly * 0.46; B.x = -fly * 0.34; B.z = fly * 0.08; B.rz = fly * 0.55; B.ry = TAU * spins * ease(clamp((p - 0.18) / 0.64, 0, 1));
  mix(P.hr, [0.46, -0.04, 0.14], fly); mix(P.hl, [0.48, 0.18, -0.14], fly);
  P.crouch += 0.14 * bell(p); P.R[1] = lerp(0.30, 0.08, fly);
}
function animate(P, B, kind, p, side) {
  const w = hold(p);
  switch (kind) {
    case 'Cross-Step':
      // On-board cross-step: one foot always planted, stepping foot skims <= 3.5 cm over griptape
      steps(P, [
        [0, 0, -0.30, 0, 0.30],
        [0.26, 0, -0.30, side * 0.12, -0.52],
        [0.52, -side * 0.08, 0.16, side * 0.12, -0.52],
        [0.76, -side * 0.08, 0.16, 0, 0.30],
        [1, 0, -0.30, 0, 0.30]
      ], p, 0.034);
      mix(P.hl, [0.56, 0.04, 0.18], w); mix(P.hr, [0.50, -0.14, -0.20], w); P.yaw += Math.sin(p * TAU) * 0.34 * side; P.crouch += 0.06 * w; break;
    case 'Boardwalk':
      // On-board alternating nose-to-tail walk: strictly one foot moves per beat, <= 3.5 cm skim!
      steps(P, [
        [0, 0, -0.30, 0, 0.30],
        [0.16, 0, -0.30, 0.11, -0.06],
        [0.32, -0.08, -0.54, 0.11, -0.06],
        [0.48, -0.08, -0.54, 0.09, -0.32],
        [0.64, -0.04, -0.14, 0.09, -0.32],
        [0.82, -0.04, -0.14, 0, 0.30],
        [1, 0, -0.30, 0, 0.30]
      ], p, 0.034);
      mix(P.hl, [0.54, 0.06 + Math.sin(p * 16) * 0.16, 0.08], w); mix(P.hr, [0.54, 0.06 - Math.sin(p * 16) * 0.16, -0.08], w); P.yaw += Math.sin(p * TAU * 2) * 0.28; P.crouch += 0.05 * w; break;
    case 'Peter Pan':
      // Low 24-28 cm mid-air hop + crisp scissor foot switch directly over the deck!
      { const hop = bell(p);
        P.L[0] = -0.10 * hop; P.L[1] = lerp(-0.30, 0.30, hop); P.L[2] += hop * 0.03;
        P.R[0] = 0.11 * hop; P.R[1] = lerp(0.30, -0.30, hop); P.R[2] += hop * 0.04;
        mix(P.hl, [0.52, 0.24, 0.18], hop); mix(P.hr, [0.54, 0.12, -0.18], hop);
        P.crouch += 0.14 * hop; P.yaw -= 0.42 * hop; P.lean += 0.08 * hop; break; }
    case 'Pirouette':
      // On-board 360 pivot: feet step close to center and spin planted on griptape
      steps(P, [
        [0, 0, -0.30, 0, 0.30],
        [0.14, 0, -0.12, 0, 0.30],
        [0.26, 0, -0.12, 0, 0.12],
        [0.74, 0, -0.12, 0, 0.12],
        [0.86, 0, -0.30, 0, 0.12],
        [1, 0, -0.30, 0, 0.30]
      ], p, 0.028);
      { const s = TAU * ease(p); P.yaw += s; P.head += s; P.L[3] += s; P.R[3] += s; }
      mix(P.hl, [0.56, 0.06, 0], w); mix(P.hr, [0.18, 0.50, 0.10], w); break;
    case 'Lookback':
      // On-board wide stance + over-the-shoulder lookback
      steps(P, [
        [0, 0, -0.30, 0, 0.30],
        [0.18, 0.06, 0.20, 0, 0.30],
        [0.34, 0.06, 0.20, 0.08, -0.26],
        [0.68, 0.06, 0.20, 0.08, -0.26],
        [0.84, 0.06, 0.20, 0, 0.30],
        [1, 0, -0.30, 0, 0.30]
      ], p, 0.032);
      P.yaw += 1.45 * w; P.head += 2.6 * w; mix(P.hl, [0.52, 0.04, -0.22], w); mix(P.hr, [0.36, 0.32, 0.12], w); break;
    case '180 Step':
      // On-board alternating switch-stance pivot
      steps(P, [
        [0, 0, -0.30, 0, 0.30],
        [0.24, 0, -0.30, 0.12, -0.04],
        [0.48, 0.05, 0.28, 0.12, -0.04],
        [0.62, 0.05, 0.28, 0, -0.28],
        [0.80, 0.05, 0.28, 0, 0.30],
        [1, 0, -0.30, 0, 0.30]
      ], p, 0.032);
      P.yaw -= 1.96 * w; P.L[3] -= 2.8 * w; P.R[3] -= 2.8 * w; mix(P.hl, [0.50, -0.06, 0.10], w); mix(P.hr, [0.50, -0.06, 0.10], w); break;
    case 'G-Turn':
      // On-board 360 nose pivot (body rotates WITH B.ry in drawRider so feet stay locked to deck!)
      steps(P, [
        [0, 0, -0.30, 0, 0.30],
        [0.16, 0, -0.50, 0, 0.30],
        [0.30, 0, -0.50, 0, 0.12],
        [0.72, 0, -0.50, 0, 0.12],
        [0.86, 0, -0.50, 0, 0.30],
        [1, 0, -0.30, 0, 0.30]
      ], p, 0.028);
      B.ry = TAU * ease(p); B.rx = -0.08 * w;
      P.L[2] += -P.L[1] * Math.sin(B.rx); P.R[2] += -P.R[1] * Math.sin(B.rx);
      P.crouch += 0.22 * w;
      mix(P.hl, [0.54, -0.08, 0.10], w); mix(P.hr, [0.54, -0.22, 0], w); break;
    case 'shuv':
      B.ry = PI * ease(clamp((p - 0.12) / 0.72, 0, 1)); P.L[2] += bell(p) * 0.04; P.R[2] += bell(p) * 0.04; P.crouch += 0.16 * bell(p);
      mix(P.hl, [0.52, 0.04, 0.12], w); mix(P.hr, [0.52, 0.04, 0], w); break;
    case 'nocomply':
      { const q = hold(p, 0.2, 0.76); P.L[0] = 0.20 * q; P.L[2] = -0.10 * q; B.y = 0.08 * bell((p - 0.18) / 0.7); B.ry = PI * ease(clamp((p - 0.2) / 0.56, 0, 1)); B.rx = 0.28 * bell(p / 0.6); P.crouch += 0.12 * w; P.yaw -= 0.45 * w; mix(P.hl, [0.50, 0.12, 0], w); mix(P.hr, [0.44, -0.16, 0.20], w); break; }
    case 'claw': claw(P, B, p, 1); break;
    case 'grab':
      P.crouch += 0.28 * bell(p); B.rz = 0.36 * bell(p); mix(P.hr, [0.14, -0.58, 0.22], hold(p, 0.24, 0.76)); mix(P.hl, [0.46, 0.34, -0.10], w); break;
    case 'flip':
      // Tight kickflip right underneath the rider's feet (~15-22 cm gap, never far away!)
      { const q = hold(p, 0.18, 0.8); P.L[0] = 0.06 * q; P.R[0] = -0.06 * q; P.L[2] += bell(p) * 0.05; P.R[2] += bell(p) * 0.05;
        B.rz = TAU * ease(clamp((p - 0.14) / 0.72, 0, 1)); B.y += 0.04 * bell(p); P.crouch += 0.18 * bell(p);
        mix(P.hl, [0.52, 0.14, 0], w); mix(P.hr, [0.52, 0.14, 0], w); break; }
    case 'bigspin':
      { const s = ease(clamp((p - 0.1) / 0.8, 0, 1)); B.ry = TAU * s; P.yaw += PI * s; P.head += PI * s; P.L[3] += PI * s; P.R[3] += PI * s; P.L[2] += bell(p) * 0.04; P.R[2] += bell(p) * 0.04; P.crouch += 0.18 * bell(p); mix(P.hl, [0.50, 0.04, 0.10], w); mix(P.hr, [0.50, 0.04, 0.10], w); break; }
    case 'hippie':
      // Low 30-32 cm hippie jump with deep knee tuck directly over rolling deck
      P.L[2] += bell(p) * 0.02; P.R[2] += bell(p) * 0.02; P.crouch += 0.28 * bell(p); mix(P.hl, [0.42, 0.30, 0.14], w); mix(P.hr, [0.42, 0.30, 0.14], w); break;
    case 'gold':
      { const s = TAU * 3 * ease(p); P.yaw += s; P.head += s; P.L[3] += s; P.R[3] += s; B.ry = -TAU * ease(p); P.R[2] += 0.08 * w; P.R[1] = lerp(0.30, -0.04, w); mix(P.hl, [0.22, 0.50, 0], w); mix(P.hr, [0.54, 0.12, 0], w); break; }
    case 'pierclaw':
      claw(P, B, p, 3); { const s = TAU * ease(p); P.yaw += s; P.head += s; P.L[3] += s; P.R[3] += s; } break;
    case 'ghost':
      { const q = hold(p, 0.2, 0.8); P.L[0] = 0.08 * q; P.R[0] = -0.08 * q; P.L[2] += bell(p) * 0.05; P.R[2] += bell(p) * 0.05; B.rz = TAU * 2 * ease(clamp((p - 0.18) / 0.64, 0, 1)); B.ry = TAU * ease(p); B.y = 0.05 * q; P.crouch += 0.16 * q; mix(P.hl, [0.48, 0.22, 0.10], q); mix(P.hr, [0.44, 0.30, 0.10], q); break; }
    case 'muscle':
      animate(P, B, 'Boardwalk', (p * 1.6) % 1, side); { const q = hold(clamp((p - 0.55) / 0.45, 0, 1), 0.3, 0.8); mix(P.hl, [0.42, 0.26, 0.02], q); mix(P.hr, [0.42, 0.26, 0.02], q); P.yaw = lerp(P.yaw, 0.15, q); } break;
  }
}

/* ---------- game state ---------- */
let mode = 'title', career = true, clock = 0, time = 120, paused = false;
const P = {}, stick = { x: 0, y: 0 };
let S, combo, goals, seen;
const GOAL_KEYS = ['g_hi', 'g_pro', 'g_dance', 'g_gates', 'g_line', 'g_wheel'];
function reset() {
  Object.assign(P, { d: 8, u: 0, psi: 0, v: 7, y: 0, vy: 0, state: 'ride', trick: null, queue: null, carve: 0, lastSide: 0, pumpT: 0, spin: 0, big: false, popHeld: 0, bal: 0, balV: 0, manT: 0, manType: 'manual', bailT: 0, wobble: 0, camYaw: tangent(8), camSide: 0 });
  S = { score: 0, dispScore: 0, special: 0, ready: false, readyT: 0, letters: 0, gates: 0, bestCombo: 0, shell: false, zone: -1, loops: 0, calcT: 0, nameT: 0 };
  combo = null; goals = {}; seen = {}; time = 120;
  for (const l of LETTERS) { l.got = false; l.mesh.visible = true; }
  for (const g of GATES) { g.got = false; g.flag.material.color.set('#2ff0e4'); g.line.material.color.set('#2ff0e4'); }
  for (const npc of world.traffic) { npc.hitCd = 0; npc.passed = false; }
  SHELL.mesh.visible = true;
  marks.forEach((m) => m.visible = false);
  [...$('letters').children].forEach((e) => e.classList.remove('on'));
  $('trickname').textContent = $('chain').textContent = $('calc').textContent = '';
  updateGoalUI();
}

/* ---------- HUD helpers ---------- */
let bannerT, zoneT, trackT;
function banner(title, sub) { const b = $('banner'); b.innerHTML = '<div>' + title + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; b.classList.add('show'); clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove('show'), 2000); }
function zoneCard(text) { const z = $('zonecard'); z.textContent = text; z.classList.add('show'); clearTimeout(zoneT); zoneT = setTimeout(() => z.classList.remove('show'), 2200); }
function trackToast() { const e = $('track'); e.textContent = '♪ ' + (save.track + 1) + '. ' + A.TRACKS[save.track]; e.classList.add('show'); clearTimeout(trackT); trackT = setTimeout(() => e.classList.remove('show'), 2600); }
function updateGoalUI() {
  const n = GOAL_KEYS.filter((k) => goals[k]).length;
  $('goalchip').textContent = t('goals') + ' ' + n + '/6';
  $('goallist').innerHTML = goalItems(goals);
}
const goalItems = (g) => GOAL_KEYS.concat('g_shell').map((k) => '<li class="' + (g[k] ? 'done' : '') + '">' + t(k) + '</li>').join('');
function goal(k) {
  if (goals[k] || !career && (k === 'g_hi' || k === 'g_pro')) return;
  goals[k] = true; save.goals[k] = true; store(); updateGoalUI();
  banner(t('goalDone'), t(k)); A.sfx('goal');
}

/* ---------- combo & retuned repetition decay ---------- */
function addItem(name, pts, kind, key) {
  if (!combo) combo = { items: [], base: 0, dance: 0, grace: 1.4, mult: 0, count: {} };
  const ck = key || name, used = combo.count[ck] = (combo.count[ck] || 0) + 1;
  if (used <= (kind === 'minor' ? 1 : 2)) combo.mult = Math.min(16, combo.mult + 1);
  if (key) { const n = seen[key] = (seen[key] || 0) + 1; pts = Math.round(pts * [1, 0.72, 0.48, 0.30, 0.18][Math.min(n - 1, 4)]); }
  combo.items.push(name); combo.base += pts; combo.grace = 1.4;
  if (kind === 'dance') combo.dance++;
  A.sfx('combo', combo.items.length);
  if (kind !== 'minor' && kind !== 'spec') { if (!S.ready) S.special = Math.min(1, S.special + 0.13); }
  showCombo(name, kind === 'spec', kind === 'dance');
}
function showCombo(name, sp, isDance) {
  const n = $('trickname'); n.textContent = name + (combo && combo.dance > 1 && isDance ? '  ×' + combo.dance + ' ' + (save.lang === 'ja' ? 'ライン' : 'LINE') : ''); n.className = sp ? 'sp' : ''; S.nameT = 2;
  $('chain').textContent = combo.items.slice(-5).join(' + ');
}
function bank() {
  if (!combo) return;
  const pts = Math.round(combo.base) * Math.max(1, combo.mult) * (save.cheat ? 2 : 1);
  S.score += pts; S.bestCombo = Math.max(S.bestCombo, pts);
  if (combo.dance >= 5) goal('g_line');
  $('calc').className = 'banked'; $('calc').textContent = '+' + pts.toLocaleString(); S.calcT = 1.6;
  if (combo.items.length > 1) A.sfx('bank');
  combo = null;
  if (S.score >= 30000) goal('g_hi');
  if (S.score >= 80000) goal('g_pro');
}
function bail(msg) {
  if (P.state === 'bail') return;
  P.state = 'bail'; P.bailT = 0; P.trick = null; P.queue = null; P.spin = 0; combo = null; S.special = 0; S.ready = false; P.popHeld = 0;
  const n = $('trickname'); n.textContent = msg || t('bail'); n.className = 'bad'; S.nameT = 1.2; $('chain').textContent = ''; $('calc').textContent = '';
  A.sfx('bail'); puff(rider.root.position.clone().setY(rider.root.position.y + 0.8), '#fff36b', 14, 3, 0.22, 3);
  if (navigator.vibrate) navigator.vibrate(60);
}

/* ---------- actions ---------- */
function dir() {
  if (Math.hypot(stick.x, stick.y) < 0.42) return 'n';
  const a = Math.atan2(stick.y, stick.x), k = Math.round(a / (PI / 4));
  return ({ 0: 'r', 1: 'ur', 2: 'u', 3: 'ul', 4: 'l', '-4': 'l', '-3': 'dl', '-2': 'd', '-1': 'dr' })[k];
}
function startTrick(type, d) {
  const def = (type === 'dance' ? DANCE : type === 'free' ? FREE : SPEC)[d];
  if (P.state === 'manual') { P.state = 'ride'; }
  P.trick = { type, def, t: 0, dur: def[3], kind: type === 'dance' ? def[0] : def[6], side: P.carve < -0.1 ? -1 : 1, y0: 0 };
  let name = tname(def);
  if (def[0] === 'Cross-Step') name = (P.trick.side > 0 ? 'FS ' : 'BS ') + name;
  P.trick.name = name;
  if (P.state === 'air') P.vy = Math.max(P.vy, 2.6);
  if (combo) combo.grace = 1.4;
  $('trickname').textContent = name; $('trickname').className = type === 'spec' ? 'sp' : ''; S.nameT = 3;
  if (type === 'spec') { A.sfx('special'); if (!save.cheat) { S.ready = false; S.special = 0.55; } S.punch = 1; }
  else A.sfx(type === 'free' ? 'pop' : 'clack');
}
function press(type) {
  if (mode !== 'play' || paused || P.state === 'bail') return;
  if (type === 'spec' && !S.ready) return;
  const d = dir();
  if (P.trick) { P.queue = { type, d }; return; }
  startTrick(type, d);
}
function popDown() {
  if (mode !== 'play' || paused || P.state === 'bail') return;
  P.popHeld = 1;
  if (P.state === 'manual') { P.state = 'ride'; ollie(); }
  else if (P.state === 'ride' && !P.trick) {
    if (Math.abs(stick.y) > 0.5 && Math.abs(stick.y) > Math.abs(stick.x) * 0.8) startManual(stick.y > 0);
    else ollie();
  }
}
function ollie() { P.state = 'air'; P.vy = save.cheat && save.moon ? 5.6 : 4.3; P.big = false; P.airT = 0; A.sfx('pop'); addItem(t('ollie'), 80, 'minor', 'ollie'); }
function startManual(nose) {
  P.state = 'manual'; P.manType = nose ? 'nose' : 'manual'; P.bal = (Math.random() - 0.5) * 0.24; P.balV = 0; P.manT = 0;
  addItem(t(P.manType), 200, 'trick', P.manType); A.sfx('clack');
}
function land() {
  P.y = 0; P.vy = 0; P.state = 'ride';
  A.sfx('land'); puff(rider.root.position, '#f3e6cf', 6, 2, 0.28, 0.8, 1);
  if (P.trick && P.trick.type !== 'dance') { if (P.trick.t / P.trick.dur < 0.55) return bail(); }
  if (P.big) {
    const half = Math.round(P.spin / PI), off = Math.abs(P.spin - half * PI);
    if (off > 1.0) return bail();
    if (half) addItem(t('spin') + ' ' + Math.abs(half) * 180, Math.abs(half) * 280, 'trick', 'spin');
  }
  P.spin = 0; P.big = false;
  if (Math.abs(stick.x) > 0.55 && combo) { addItem(t('revert'), 80, 'minor', 'revert'); combo.grace = 1.9; puff(rider.root.position, '#ffffff', 5, 2.5, 0.2, 0.5, 1); }
  if (P.popHeld && Math.abs(stick.x) <= 0.55 && !P.trick) startManual(stick.y > 0.4);
  else if (Math.abs(stick.y) > 0.7 && Math.abs(stick.x) < 0.4 && combo && !P.trick) startManual(stick.y > 0);
}

/* ---------- update ---------- */
function update(dt) {
  if (career && time > 0) { time = Math.max(0, time - dt); if (!time) A.sfx('goal'); }
  if (career && !time && !combo && !P.trick && P.state === 'ride') return finish();
  const pd = P.d;
  if (P.state === 'bail') {
    P.bailT += dt; P.v = Math.max(1.5, P.v - dt * 9); P.y = Math.max(0, P.y - dt * 4);
    if (P.bailT > 0.85) { P.state = 'ride'; P.v = 6.5; P.y = 0; P.psi = 0; $('trickname').textContent = ''; }
  }
  const steer = P.state === 'bail' ? 0 : stick.x * (P.state === 'manual' ? 0.55 : 1);
  const target = steer * 0.56;
  P.psi += (target - P.psi) * Math.min(1, dt * (P.state === 'air' ? 1.2 : 4.2));
  P.carve += (clamp(steer * 0.75 + (target - P.psi) * 1.3, -1, 1) - P.carve) * Math.min(1, dt * 8);
  const side = stick.x > 0.45 ? 1 : stick.x < -0.45 ? -1 : 0;
  P.pumpT += dt;
  if (side && side !== P.lastSide) { if (P.lastSide && P.pumpT < 1.6 && P.state === 'ride') { P.v = Math.min(14.5, P.v + 1.5); if (!S.ready) S.special = Math.min(1, S.special + 0.035); puff(rider.root.position, '#dff6ff', 4, 2, 0.16, 0.4, 1); } P.lastSide = side; P.pumpT = 0; }
  if (P.state !== 'bail') P.v += (9 - P.v) * dt * (P.v < 9 ? 0.55 : 0.16);
  P.d += P.v * Math.cos(P.psi) * dt;
  P.u += P.v * Math.sin(P.psi) * dt;
  const half = P.d > 800 ? 4.5 : 3.9;
  if (Math.abs(P.u) > half) { P.u = Math.sign(P.u) * half; if (Math.abs(P.psi) > 0.2) A.sfx('bump'); P.psi *= -0.25; }

  if (P.state === 'air') {
    const g = save.cheat && save.moon ? 7 : 12.5;
    P.airT += dt; P.vy -= g * dt; P.y += P.vy * dt;
    if (P.big) P.spin += (Math.abs(stick.x) > 0.3 ? stick.x : 0) * 6.2 * dt * (P.airT > 0.12 ? 1 : 0);
    if (P.big && Math.abs(stick.x) <= 0.3) P.spin += (Math.round(P.spin / PI) * PI - P.spin) * Math.min(1, dt * 7);
    if (P.y <= 0 && P.vy < 0) land();
  }
  if (P.state === 'manual') {
    P.manT += dt;
    P.balV += (P.bal * (1.5 + P.manT * 0.45) + Math.sin(clock * 3.1) * 0.35 + Math.sin(clock * 7.3) * 0.2) * dt;
    if (P.manT > 0.45) P.balV += stick.y * 3.4 * dt;
    P.balV *= Math.pow(0.35, dt); P.bal += P.balV * dt;
    if (combo) combo.base += 110 * dt;
    if (!S.ready) S.special = Math.min(1, S.special + 0.06 * dt);
    if (Math.abs(P.bal) > 1) bail();
  }
  if (P.trick) {
    const k = P.trick; k.t += dt;
    if (k.type === 'spec' && Math.random() < 0.8) puff(rider.root.position.clone().setY(rider.root.position.y + 0.4 + Math.random()), ['#ffd23f', '#fff36b', '#ff9ad0'][(Math.random() * 3) | 0], 1, 1.4, 0.24, 0.6, 0.5);
    if (k.t >= k.dur) {
      P.trick = null;
      if (k.type === 'spec') { addItem(k.name, k.def[2], 'spec', k.kind); if (P.d > 870 && P.d < 1050) goal('g_wheel'); }
      else addItem(k.name, k.def[2], k.type === 'dance' ? 'dance' : 'trick', k.def[0]);
      if (k.type !== 'dance' && P.state === 'ride') { A.sfx('land'); puff(rider.root.position, '#f3e6cf', 4, 2, 0.24, 0.6, 1); }
      if (P.queue) { const q = P.queue; P.queue = null; if (q.type !== 'spec' || S.ready) startTrick(q.type, q.d); }
    }
  }
  if (save.cheat) { S.special = 1; S.ready = true; }
  else if (S.special >= 1 && !S.ready) { S.ready = true; S.readyT = 14; A.sfx('special'); banner(t('ready')); }
  else if (S.ready) { S.readyT -= dt; if (S.readyT <= 0) { S.ready = false; S.special = 0.7; } }
  else if (!combo) S.special = Math.max(0, S.special - dt * 0.012);

  if (combo && P.state === 'ride' && !P.trick) { combo.grace -= dt * (Math.abs(stick.x) > 0.6 ? 0.6 : 1); if (combo.grace <= 0) bank(); }

  // course objects & busy Strand dynamic obstacles
  const cross = (o) => pd < o.d && P.d >= o.d;
  const height = P.y + jumpY();
  for (const k of KICKERS) if (cross({ d: k.d + 0.1 }) && Math.abs(P.u - k.u) < 1.45 && P.state !== 'bail' && height < 0.6) { P.state = 'air'; P.vy = save.cheat && save.moon ? 7.4 : 6.6; P.y = 0.55; P.big = true; P.airT = 0; P.spin = 0; P.v = Math.min(14.5, P.v + 0.8); A.sfx('pop'); addItem(t('kick'), 280, 'trick', 'kick'); }
  for (const b of BUMPS) if (cross(b) && P.state !== 'bail') { if (height > 0.12) addItem(t('nice'), 120, 'minor', 'bump'); else { P.wobble = 0.5; P.v = Math.max(5, P.v - 1.2); A.sfx('bump'); } }
  for (const g of GATES) if (cross(g) && !g.got && Math.abs(P.u - g.u) < 1.3 && P.state !== 'bail') { g.got = true; S.gates++; g.flag.material.color.set('#ffe24a'); g.line.material.color.set('#ffe24a'); addItem(t('gate') + ' ' + Math.min(S.gates, 5) + '/5', 350, 'minor'); A.sfx('letter', S.gates); if (S.gates >= 5) goal('g_gates'); }
  LETTERS.forEach((l, i) => { if (!l.got && Math.abs(P.d - l.d) < 1.1 && Math.abs(P.u - l.u) < 1.15 && Math.abs(height + 1.1 - l.h) < 1.25) { l.got = true; l.mesh.visible = false; S.letters++; $('letters').children[i].classList.add('on'); A.sfx('letter', i); S.score += 500; puff(l.mesh.position, '#ffe24a', 12, 3, 0.22, 2.5); if (S.letters === 5) goal('g_dance'); } });
  if (!S.shell && Math.abs(P.d - SHELL.d) < 1.2 && Math.abs(P.u - SHELL.u) < 1.2 && height > 0.6) { S.shell = true; SHELL.mesh.visible = false; S.score += 5000; goals.g_shell = save.goals.g_shell = true; store(); updateGoalUI(); banner(t('shell'), '+5,000'); A.sfx('goal'); }

  // Dynamic Strand crowd weaving & soft bump bail
  if (P.state !== 'bail') {
    for (const npc of world.traffic) {
      if (npc.hitCd > 0) continue;
      const dd = Math.abs(P.d - npc.d), du = Math.abs(P.u - npc.u);
      if (dd < 0.78 && du < 0.62 && height < 0.75) {
        npc.hitCd = 2.2;
        P.u += (P.u >= npc.u ? 0.5 : -0.5);
        bail(t('bumpCrowd'));
      } else if (dd < 1.0 && du >= 0.62 && du < 1.35 && !npc.passed) {
        npc.passed = true; S.score += 150;
        if (combo) addItem(t('closeCall'), 150, 'minor', 'close');
      } else if (dd > 8 && npc.passed) npc.passed = false;
    }
  }

  if (P.d > END) { P.d = 2; P.loops++; fade(); for (const g of GATES) if (!g.got) g.flag.material.color.set('#2ff0e4'); banner(t('back')); }
  let z = 0; ZONES.forEach((q, i) => { if (P.d >= q[0]) z = i; });
  if (z !== S.zone) { S.zone = z; zoneCard(t(ZONES[z][1])); }

  if (P.state === 'ride' && Math.abs(P.carve) > 0.34) { S.markAcc = (S.markAcc || 0) + P.v * dt; if (S.markAcc > 0.4) { S.markAcc = 0; for (const s of [-0.19, 0.19]) { const m = marks[markI = (markI + 1) % marks.length]; at(P.d - 0.4, P.u + s, 0.035, m.position); m.rotation.y = -(tangent(P.d) + P.psi); m.visible = true; } } }
  A.setRoll(P.v, Math.abs(P.carve), P.state === 'ride' && mode === 'play');
  if (P.state === 'ride' && P.v > 11.5 && Math.random() < dt * 14) puff(at(P.d - 0.8, P.u + (Math.random() - 0.5), 0.2), '#fff', 1, 0.5, 0.1, 0.2, 0);
}
const jumpY = () => P.trick && P.trick.def[4] ? bell(P.trick.t / P.trick.dur) * P.trick.def[4] : 0;
function fade() { const f = $('fade'); f.style.transition = 'none'; f.style.opacity = 1; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transition = ''; f.style.opacity = 0; })); }

/* ---------- draw rider ---------- */
let idleT = 0;
function drawRider(dt) {
  const pose = base(), B = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
  const title = mode === 'title';
  if (title) {
    idleT += dt; const c = idleT % 4.2; const seq = Math.floor(idleT / 4.2) % 3;
    if (c > 1.6 && c < 2.7) animate(pose, B, ['Cross-Step', 'Peter Pan', 'Boardwalk'][seq], (c - 1.6) / 1.1, 1);
    pose.yaw += 0.15; pose.head = 0.28 + Math.sin(idleT * 0.8) * 0.12;
  }
  const carve = title ? Math.sin(clock * 1.4) * 0.15 : P.carve;
  pose.lean += carve * 0.2; pose.crouch += Math.abs(carve) * 0.1 + Math.sin(clock * 5) * 0.008;
  pose.hl[1] += carve * 0.2 + Math.sin(clock * 2.3) * 0.03; pose.hr[1] -= carve * 0.2;
  if (!title && P.trick) { animate(pose, B, P.trick.kind, clamp(P.trick.t / P.trick.dur, 0, 1), P.trick.side); if (!['Pirouette', 'G-Turn', 'gold', 'pierclaw', 'Lookback', 'bigspin'].includes(P.trick.kind)) pose.head += 0.55 * P.camSide; }
  if (!title && P.state === 'air' && !P.trick) { const w = clamp(P.y * 2.5, 0, 1); pose.crouch += 0.2 * w; mix(pose.hl, [0.55, 0.05, 0.05], w); mix(pose.hr, [0.55, 0.05, 0], w); }
  if (!title && P.state === 'manual') { const nose = P.manType === 'nose'; B.rx = (nose ? -1 : 1) * (0.18 + P.bal * 0.06); if (nose) { pose.L[1] = -0.54; pose.R[1] = 0.08; } else { pose.R[1] = 0.54; pose.L[1] = -0.08; } pose.L[2] += -pose.L[1] * Math.sin(B.rx); pose.R[2] += -pose.R[1] * Math.sin(B.rx); mix(pose.hl, [0.54, 0.02 + P.bal * 0.28, 0.05], 1); mix(pose.hr, [0.54, 0.02 - P.bal * 0.28, 0], 1); pose.crouch += 0.1; }
  if (P.wobble > 0) { P.wobble -= dt; pose.lean += Math.sin(clock * 30) * 0.12 * P.wobble; }

  const jy = title ? 0 : jumpY(), air = title ? 0 : P.y;
  const follow = P.trick ? P.trick.def[5] : 0;
  const d = title ? 40 : P.d, u = title ? 0 : P.u;
  const yaw = tangent(d) + (title ? 0 : P.psi);
  at(d, u, 0, rider.root.position);
  rider.root.rotation.y = -yaw - (title ? 0 : P.spin);
  rider.board.position.set(0, 0, 0); rider.board.rotation.set(0, 0, 0);
  rider.boardPivot.position.set(B.x, air + jy * follow + B.y + DECK_Y, B.z);
  rider.boardPivot.rotation.set(B.rx, B.ry, B.rz - carve * 0.17, 'YXZ');
  rider.board.position.y = -DECK_Y;
  if (B.rx) rider.boardPivot.position.y += Math.abs(Math.sin(B.rx)) * 0.5;
  const wy = !title && B.rx && (P.state === 'manual' || (P.trick && P.trick.kind === 'G-Turn')) ? Math.abs(Math.sin(B.rx)) * 0.5 : 0;
  rider.body.position.set(0, air + jy + wy, 0); rider.body.rotation.set(0, !title && P.trick && P.trick.kind === 'G-Turn' ? B.ry : 0, 0);
  if (!title && P.state === 'bail') {
    const p = clamp(P.bailT / 0.85, 0, 1), q = Math.min(1, p * 2.2);
    rider.body.rotation.set(-q * TAU * 0.9, 0, q * 0.7); rider.body.position.set(q * 0.5, bell(q) * 0.8 + q * 0.25, -q * 0.6);
    rider.boardPivot.rotation.z = Math.min(1, p * 3) * PI * 2.1; rider.boardPivot.position.set(-q * 0.6, DECK_Y + bell(q) * 0.5, -q);
    if (p > 0.82 && Math.floor(P.bailT * 30) % 2) rider.body.visible = false; else rider.body.visible = true;
  } else rider.body.visible = true;
  rider.pose(pose, clock);
  for (const w of rider.board.userData.wheels) w.rotation.x -= (title ? 0 : P.v) * dt / 0.068;
}

/* ---------- dynamic 3/4 side dance camera ---------- */
const camT = new THREE.Vector3(), look = new THREE.Vector3(), tmp = new THREE.Vector3();
let W = 0, H = 0, camSnap = true;
function resize() { W = $('app').clientWidth; H = $('app').clientHeight; renderer.setSize(W, H, false); camera.aspect = W / H; camSnap = true; }
function drawCamera(dt) {
  const port = H > W;
  if (mode === 'title') {
    const d = 40, off = tangent(d) + (port ? 0.40 : 0.52), dist = port ? 3.65 : 3.25;
    at(d, 0, 0, tmp); camT.set(tmp.x + Math.sin(off) * dist, tmp.y + 1.62, tmp.z - Math.cos(off) * dist);
    camera.position.copy(camT); look.set(tmp.x, tmp.y + 1.06, tmp.z); camera.fov = port ? 50 : 42;
    camera.lookAt(look);
    camera.setViewOffset(W, H, port ? 0 : W * 0.02, port ? (H < 640 ? H * 0.05 : H * 0.025) : 0, W, H);
  } else {
    const yaw = tangent(P.d) + P.psi * 0.35;
    P.camYaw += (yaw - P.camYaw) * Math.min(1, dt * 5);
    if (camSnap) P.camYaw = yaw;
    const wantSide = (P.trick || P.state === 'manual') ? 1 : 0;
    P.camSide += (wantSide - P.camSide) * Math.min(1, dt * (wantSide ? 5.5 : 3.2));
    if (camSnap) P.camSide = wantSide;

    // 3/4 front-side dance camera pulled back & up so full rider, full board, face & Strand ahead are cleanly framed
    const orbit = lerp(0.18, port ? 1.62 : 1.52, P.camSide);
    const ang = P.camYaw - orbit;
    const dist = lerp(port ? 4.25 : 3.85, port ? 4.85 : 4.35, P.camSide) - bell(S.punch || 0) * 0.35;
    const camH = lerp(port ? 2.65 : 2.25, port ? 2.25 : 2.02, P.camSide);
    at(P.d, P.u, 0, tmp);
    camT.set(tmp.x - Math.sin(ang) * dist, tmp.y + camH + P.y * 0.4, tmp.z + Math.cos(ang) * dist);
    camT.y = Math.max(camT.y, gy(P.d - dist) + 1.25);
    if (camSnap) camera.position.copy(camT); else camera.position.lerp(camT, Math.min(1, dt * 12));
    const ahead = lerp(3.6, port ? 0.22 : 0.65, P.camSide);
    look.set(tmp.x + Math.sin(P.camYaw) * ahead, tmp.y + lerp(0.95, 0.90, P.camSide) + P.y * 0.45, tmp.z - Math.cos(P.camYaw) * ahead);
    camera.lookAt(look);
    camera.fov = (port ? 62 : 50) + (P.v - 9) * 0.6;
    camera.setViewOffset(W, H, 0, port ? H * 0.045 : H * 0.02, W, H);
  }
  camSnap = false;
  camera.updateProjectionMatrix();
  sky.position.copy(camera.position);
  const center = rider.root.position;
  sun.target.position.copy(center); sun.position.copy(center).add(tmp.set(-14, 20, 9));
  rim.target.position.copy(center); rim.position.copy(center).add(tmp.set(12, 7, -14));
  camera.updateMatrixWorld();
  const sp = tmp.copy(camera.position).addScaledVector(sunDir, 100).project(camera);
  const vis = sp.z < 1 && Math.abs(sp.x) < 1.3 && Math.abs(sp.y) < 1.3;
  for (const f of flares) { f.visible = vis; if (vis) { const k = f.userData.k; f.position.set(sp.x * k, sp.y * k, 0.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(10).add(camera.position); f.scale.setScalar(f.userData.sc * 10); } }
}

/* ---------- HUD draw with ticking score & clear live pending combo ---------- */
const bc = $('balance').getContext('2d');
let hudCache = '';
function drawHud(dt) {
  if (S.dispScore < S.score) S.dispScore = Math.min(S.score, S.dispScore + Math.max(40, (S.score - S.dispScore) * Math.min(1, dt * 10)));
  const sc = Math.round(S.dispScore).toLocaleString();
  if (sc !== hudCache) { $('score').textContent = sc; hudCache = sc; }
  $('best').textContent = t('best') + ' ' + save.best.toLocaleString();
  const tm = $('timer');
  if (career) { const s = Math.ceil(time); tm.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); tm.classList.toggle('low', s <= 10); } else { tm.textContent = '∞'; tm.classList.remove('low'); }
  tm.classList.toggle('inf', !career);
  $('special').firstElementChild.style.width = (S.special * 100) + '%';
  $('special').classList.toggle('ready', S.ready); $('b-special').classList.toggle('ready', S.ready);
  if (combo) {
    const pend = Math.round(combo.base) * Math.max(1, combo.mult) * (save.cheat ? 2 : 1);
    $('calc').className = '';
    $('calc').textContent = Math.round(combo.base).toLocaleString() + ' × ' + Math.max(1, combo.mult) + '  (+' + pend.toLocaleString() + ')';
    S.calcT = 0;
  } else if (S.calcT > 0) { S.calcT -= dt; if (S.calcT <= 0) { $('calc').textContent = ''; $('chain').textContent = ''; } }
  if (S.nameT > 0) { S.nameT -= dt; if (S.nameT <= 0 && !combo) $('trickname').textContent = ''; }
  const man = P.state === 'manual';
  $('balance').classList.toggle('hidden', !man);
  if (man) {
    bc.clearRect(0, 0, 88, 360);
    const curve = (f) => [30 + Math.cos(f * 1.15) * 28, 180 - f * 160];
    bc.lineCap = 'round';
    const seg = (a, b, col, lw) => { bc.strokeStyle = col; bc.lineWidth = lw; bc.beginPath(); for (let i = 0; i <= 12; i++) { const q = curve(lerp(a, b, i / 12)); if (i) bc.lineTo(q[0], q[1]); else bc.moveTo(q[0], q[1]); } bc.stroke(); };
    seg(-1, 1, '#14102c', 26); seg(-1, -0.6, '#ff4438', 16); seg(0.6, 1, '#ff4438', 16); seg(-0.6, -0.25, '#ffb21f', 16); seg(0.25, 0.6, '#ffb21f', 16); seg(-0.25, 0.25, '#46e07a', 16);
    const q = curve(clamp(P.bal, -1, 1)); bc.fillStyle = '#fff'; bc.strokeStyle = '#14102c'; bc.lineWidth = 6; bc.beginPath(); bc.arc(q[0], q[1], 15, 0, TAU); bc.fill(); bc.stroke();
  }
}

/* ---------- flow ---------- */
function start(isCareer) {
  A.unlock(); A.playTrack(save.track); trackToast();
  career = isCareer; reset(); mode = 'play'; paused = false; camSnap = true;
  $('title').classList.add('hidden'); $('modal').classList.add('hidden'); $('hud').classList.remove('hidden'); $('goallist').classList.add('hidden');
  if (!save.seenHow) { save.seenHow = true; store(); open('how'); }
}
function toTitle() { mode = 'title'; paused = false; combo = null; A.setRoll(0, 0, false); $('hud').classList.add('hidden'); $('modal').classList.add('hidden'); $('title').classList.remove('hidden'); $('banner').classList.remove('show'); $('zonecard').classList.remove('show'); rider.body.visible = true; camSnap = true; }
function finish() {
  mode = 'over'; A.setRoll(0, 0, false); S.dispScore = S.score;
  const isBest = S.score > save.best; if (isBest) { save.best = Math.round(S.score); store(); }
  S.isBest = isBest; open('over');
}
function langApply() {
  document.documentElement.lang = save.lang;
  document.querySelectorAll('[data-i]').forEach((e) => e.textContent = t(e.dataset.i));
  if (rider) $('ridername').textContent = save.lang === 'ja' ? RIDERS[save.rider].ja : RIDERS[save.rider].name;
  if (S) updateGoalUI();
}
let view = null;
function open(v) {
  view = v;
  if (mode === 'play') paused = true;
  if (paused) A.setRoll(0, 0, false);
  const box = $('box');
  const tog = (id, on, label) => '<div class="row"><span>' + label + '</span><button class="btn ' + (on ? 'on' : '') + '" data-a="' + id + '">' + (on ? t('on') : t('off')) + '</button></div>';
  let h = '';
  if (v === 'options' || v === 'pause') {
    h = '<h2>' + t(v === 'pause' ? 'pause' : 'options') + '</h2>';
    if (v === 'pause') {
      h += '<button class="btn wide hot" data-a="close">' + t('resume') + '</button><div class="zones" style="margin-top:7px"><button class="btn" data-a="restart">' + t('restart') + '</button><button class="btn" data-a="quit">' + t('quit') + '</button></div><button class="btn wide" data-a="how">' + t('how') + '</button>';
      if (!career) h += '<div style="font-size:11px;margin:8px 0 4px">' + t('zones') + '</div><div class="zones">' + ZONES.map((z, i) => '<button class="btn" data-a="zone' + i + '">' + t(z[1]) + '</button>').join('') + '</div>';
    }
    h += tog('music', save.music, t('music')) + tog('sfx', save.sfx, t('sfx'));
    h += '<div class="row"><span>' + t('track') + '</span><button class="btn" data-a="track" style="flex:1;max-width:240px">♪ ' + (save.track + 1) + '. ' + A.TRACKS[save.track] + '</button></div>';
    h += '<div class="row"><span>' + t('lang') + '</span><button class="btn" data-a="lang">' + (save.lang === 'en' ? 'English → 日本語' : '日本語 → English') + '</button></div>';
    h += '<div class="row"><input id="cheat" maxlength="12" autocapitalize="characters" autocomplete="off" placeholder="' + t('cheat') + '" value="' + (save.cheat ? 'AMSABABY' : '') + '"><button class="btn" data-a="cheat">' + t('enter') + '</button></div><div id="cheatmsg">' + (save.cheat ? t('cheatOk') : '') + '</div>';
    if (save.cheat) h += tog('moon', save.moon, t('moon')) + tog('gold', save.gold, t('gold'));
    if (v === 'options') h += '<button class="btn wide hot" data-a="close">' + t('close') + '</button>';
  } else if (v === 'how') {
    h = '<h2>' + t('how') + '</h2><dl>' + t('howBody').map((r) => '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>').join('') + '</dl><button class="btn wide hot" data-a="close">' + t('close') + '</button>';
  } else if (v === 'over') {
    h = '<h2>' + t('over') + '</h2><div>' + t('score') + '</div><div class="bigscore">' + Math.round(S.score).toLocaleString() + '</div>' + (S.isBest ? '<div style="color:#7dff9a">' + t('newBest') + '</div>' : '') + '<div style="font-size:12px">' + t('bestCombo') + ': ' + S.bestCombo.toLocaleString() + '</div><ul>' + goalItems(goals) + '</ul><button class="btn wide hot" data-a="restart">' + t('again') + '</button><button class="btn wide" data-a="quit">' + t('quit') + '</button>';
  }
  box.innerHTML = h; box.scrollTop = 0; $('modal').classList.remove('hidden');
}
function closeModal() { $('modal').classList.add('hidden'); view = null; paused = false; }
$('box').addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  A.unlock(); A.sfx('ui'); const a = b.dataset.a;
  if (a === 'close') return closeModal();
  if (a === 'restart') return start(career);
  if (a === 'quit') return toTitle();
  if (a === 'how') return open('how');
  if (a.startsWith('zone')) { const i = +a.slice(4); P.d = ZONES[i][0] + 8; P.u = 0; P.psi = 0; P.y = 0; P.state = 'ride'; P.trick = null; combo = null; S.zone = -1; camSnap = true; fade(); return closeModal(); }
  if (a === 'music') { save.music = !save.music; A.setMusic(save.music); }
  if (a === 'sfx') { save.sfx = !save.sfx; A.setSfx(save.sfx); }
  if (a === 'track') { save.track = (save.track + 1) % 3; A.playTrack(save.track); trackToast(); }
  if (a === 'lang') { save.lang = save.lang === 'en' ? 'ja' : 'en'; langApply(); }
  if (a === 'moon') save.moon = !save.moon;
  if (a === 'gold') { save.gold = !save.gold; applyGold(); }
  if (a === 'cheat') {
    if ($('cheat').value.trim().toUpperCase() === 'AMSABABY') { save.cheat = true; save.gold = true; applyGold(); A.sfx('special'); }
    else { $('cheatmsg').textContent = t('cheatBad'); return; }
  }
  store(); open(view);
});

/* ---------- touch ---------- */
let stickId = null;
const zone = $('stickzone'), stickEl = $('stick'), knob = $('knob');
function moveStick(e) {
  const r = stickEl.getBoundingClientRect(); const R = r.width * 0.42;
  let x = (e.clientX - (r.left + r.width / 2)) / R, y = -(e.clientY - (r.top + r.height / 2)) / R;
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  stick.x = Math.abs(x) < 0.12 ? 0 : x; stick.y = Math.abs(y) < 0.12 ? 0 : y;
  knob.style.transform = 'translate(' + x * R * 0.75 + 'px,' + -y * R * 0.75 + 'px)';
}
zone.addEventListener('pointerdown', (e) => { e.preventDefault(); A.unlock(); stickId = e.pointerId; try { zone.setPointerCapture(stickId); } catch {} moveStick(e); });
zone.addEventListener('pointermove', (e) => { if (e.pointerId === stickId) moveStick(e); });
const endStick = (e) => { if (e.pointerId !== stickId) return; stickId = null; stick.x = stick.y = 0; knob.style.transform = ''; };
zone.addEventListener('pointerup', endStick); zone.addEventListener('pointercancel', endStick);
for (const [id, down, up] of [['b-dance', () => press('dance')], ['b-free', () => press('free')], ['b-special', () => press('spec')], ['b-pop', popDown, () => { P.popHeld = 0; }]]) {
  const b = $(id);
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); A.unlock(); b.classList.add('down'); try { b.setPointerCapture(e.pointerId); } catch {} down(); });
  const rel = () => { b.classList.remove('down'); if (up) up(); };
  b.addEventListener('pointerup', rel); b.addEventListener('pointercancel', rel);
}
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (!e.target.closest('#box')) e.preventDefault(); }, { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());
$('gear').onclick = () => { A.unlock(); if (!$('modal').classList.contains('hidden')) { if (view !== 'over') closeModal(); return; } open(mode === 'play' ? 'pause' : 'options'); };
$('goalchip').onclick = () => $('goallist').classList.toggle('hidden');
$('goallist').onclick = () => $('goallist').classList.add('hidden');
$('prev').onclick = () => { A.unlock(); A.sfx('ui'); setRider(save.rider - 1); };
$('next').onclick = () => { A.unlock(); A.sfx('ui'); setRider(save.rider + 1); };
$('go-career').onclick = () => start(true);
$('go-free').onclick = () => start(false);
$('go-how').onclick = () => open('how');
$('go-opt').onclick = () => open('options');
document.addEventListener('visibilitychange', () => { if (document.hidden) { stick.x = stick.y = 0; A.setRoll(0, 0, false); if (mode === 'play' && !paused) open('pause'); } });
window.addEventListener('resize', resize);

/* ---------- loop ---------- */
let last = performance.now();
function step(dt, draw = true) {
  if (!paused) {
    clock += dt;
    if (mode === 'play') update(dt);
    drawRider(dt);
    for (const p of parts) if (p.life > 0) { p.life -= dt; p.v.y -= p.g * dt; p.s.position.addScaledVector(p.v, dt); p.s.material.opacity = Math.max(0, p.life / p.max); if (p.life <= 0) p.s.visible = false; }
    LETTERS.forEach((l, i) => { l.mesh.rotation.y = -tangent(l.d) + Math.sin(clock * 2.4 + i) * 0.75; l.mesh.position.y = gy(l.d) + l.h + Math.sin(clock * 3 + i) * 0.08; });
    SHELL.mesh.rotation.y = clock * 2;
  }
  world.update(clock, dt, mode === 'title' ? 40 : P.d);
  drawCamera(dt);
  if (mode === 'play') drawHud(dt);
  if (draw) renderer.render(scene, camera);
}
let frozen = false;
function frame(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!frozen) step(dt); requestAnimationFrame(frame); }

reset(); resize(); setRider(save.rider); langApply();
A.setMusic(save.music); A.setSfx(save.sfx);
requestAnimationFrame(frame);

async function checkVersion() { try { const r = await fetch('version.json?ts=' + Date.now(), { cache: 'no-store' }); const d = await r.json(); if (d.version && d.version !== VERSION) { const b = $('update'); b.classList.remove('hidden'); b.onclick = () => { location.href = location.pathname + '?v=' + d.version; }; } } catch {} }
checkVersion(); document.addEventListener('visibilitychange', () => { if (!document.hidden) checkVersion(); });

window.__game = { P, stick, press, popDown, popUp: () => { P.popHeld = 0; }, start, open, close: closeModal, setRider, step: (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) step(dt, i === n - 1); }, sim: (dt = 1 / 60) => step(dt, false), freeze: (v) => { frozen = v; }, state: () => ({ mode, paused, S, combo, goals, time }), jump: (d, u = 0) => { P.d = d; P.u = u; P.psi = 0; S.zone = -1; camSnap = true; }, footStats: () => rider.footStats(), info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles }) };
