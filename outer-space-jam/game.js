// Outer Space Jam — relaxed synthwave rail shooter (Three.js r160)
import * as THREE from "./vendor/three.module.js";
import { audio } from "./audio.js";

const BUILD_VER = "v1.0.1";
const SAVE_KEY = "osj_save_v1";

// ---------------- i18n ----------------
const STR = {
  en: {
    tagline: "A CHILLED SYNTHWAVE RAIL SHOOTER",
    start: "START FLIGHT", stages: "STAGE SELECT", endless: "ENDLESS JAM", options: "OPTIONS",
    arSky: "AR SKY", arOn: "AR SKY ON", how: "HOW TO PLAY", home: "Home",
    howTitle: "HOW TO FLY",
    how1: "Drag & hold to glide the lock-on reticle over enemies — chain up to 8 locks, each one ringing a higher note.",
    how2: "Release to launch a volley of curved homing lasers.",
    how3: "Quick tap fires twin pulse bolts — shoot down incoming energy orbs.",
    how4: "Fill the Overdrive Nova with big lock-on chains, then tap NOVA to clear the sky.",
    how5: "Tap AR SKY and point your phone at the night sky — the real sky becomes your background.",
    gotIt: "LET'S JAM",
    stageSel: "STAGE SELECT", locked: "LOCKED", best: "BEST",
    s1: "Nebula Boulevard", s1d: "Glowing rings, diamond drones & crystal comets",
    s2: "Saturn Synth Rings", s2d: "Star-rays, prism turrets & gentle meteor waves",
    s3: "Midnight Leviathan", s3d: "The cosmic space whale — multi-lock its glowing nodes",
    sE: "Endless Jam", sEd: "Drift forever through every cosmic groove",
    score: "SCORE", shield: "SHIELD", combo: "CHAIN", nova: "NOVA", wave: "WAVE",
    paused: "PAUSED", resume: "RESUME", quit: "QUIT TO TITLE",
    clear: "STAGE CLEAR", gameover: "FLIGHT OVER", retry: "RETRY", next: "NEXT STAGE", title: "TITLE",
    maxChain: "MAX CHAIN", locks: "LOCKS", accuracy: "ACCURACY", time: "TIME", newBest: "NEW BEST!",
    language: "Language", music: "Music", sfx: "Sound FX", on: "ON", off: "OFF",
    gyro: "Gyro Sky Parallax", dimmer: "Night-Sky Dimmer", skin: "Ship Skin",
    cheatCode: "Cheat Code", cheatPlaceholder: "Enter code", applyCode: "APPLY",
    cheatOk: "CHEAT ACTIVATED: God Shield · Unlimited Nova · All Stages & Skins", cheatBad: "Invalid code",
    resetSave: "RESET PROGRESS", resetConfirm: "TAP AGAIN TO CONFIRM",
    arDenied: "Camera unavailable — cruising in Synthwave Space Mode",
    arStart: "AR Sky Mode: your real sky is the background",
    bossWarn: "WARNING", bossName: "MIDNIGHT LEVIATHAN",
    bossIn: "LEVIATHAN APPROACHING",
    updateBanner: "A new version is available — tap to update",
    optionsTitle: "OPTIONS", back: "BACK", endlessOver: "JAM OVER",
    skinCyan: "Neon Drift", skinMag: "Magenta Mirage", skinGold: "Solar Gold",
    godOn: "GOD", hintDrag: "Drag & hold to lock on · release to fire · tap for pulse",
    stageWord: "STAGE",
  },
  ja: {
    tagline: "チルなシンセウェイヴ・レールシューター",
    start: "フライト開始", stages: "ステージ選択", endless: "エンドレスジャム", options: "オプション",
    arSky: "AR スカイ", arOn: "AR スカイ ON", how: "あそびかた", home: "ホーム",
    howTitle: "そうじゅう方法",
    how1: "画面をドラッグしたままロックオンサイトを敵に重ねると、最大8体までロック。ロックごとに音階が上がります。",
    how2: "指をはなすと、カーブを描くホーミングレーザーを一斉発射！",
    how3: "すばやくタップするとツインパルスを発射。飛んでくるエネルギーオーブを撃ち落とそう。",
    how4: "大きなロックオンチェーンでオーバードライブ・ノヴァをためて、NOVAボタンで空を一掃！",
    how5: "「AR スカイ」をタップして夜空にスマホを向けると、本物の空が背景になります。",
    gotIt: "ジャム開始",
    stageSel: "ステージ選択", locked: "ロック中", best: "ベスト",
    s1: "ネビュラ・ブールバード", s1d: "光るリング、ダイヤ型ドローン、クリスタル彗星",
    s2: "サターン・シンセリング", s2d: "スターレイ、プリズム砲台、ゆるやかな流星群",
    s3: "ミッドナイト・リヴァイアサン", s3d: "宇宙クジラ — 光るノードをマルチロックせよ",
    sE: "エンドレスジャム", sEd: "宇宙のグルーヴをどこまでも漂おう",
    score: "スコア", shield: "シールド", combo: "チェーン", nova: "ノヴァ", wave: "ウェーブ",
    paused: "ポーズ", resume: "再開", quit: "タイトルへ",
    clear: "ステージクリア", gameover: "フライト終了", retry: "リトライ", next: "次のステージ", title: "タイトル",
    maxChain: "最大チェーン", locks: "ロック数", accuracy: "命中率", time: "タイム", newBest: "ベスト更新！",
    language: "言語", music: "音楽", sfx: "効果音", on: "オン", off: "オフ",
    gyro: "ジャイロ空パララックス", dimmer: "夜空の暗さ", skin: "シップスキン",
    cheatCode: "チートコード", cheatPlaceholder: "コードを入力", applyCode: "適用",
    cheatOk: "チート有効：ゴッドシールド・ノヴァ無限・全ステージ＆スキン解放", cheatBad: "コードが違います",
    resetSave: "進行状況をリセット", resetConfirm: "もう一度タップで確定",
    arDenied: "カメラを使用できません — シンセウェイヴ宇宙モードで飛行します",
    arStart: "ARスカイモード：本物の空が背景になります",
    bossWarn: "警告", bossName: "ミッドナイト・リヴァイアサン",
    bossIn: "リヴァイアサン接近中",
    updateBanner: "新しいバージョンがあります — タップで更新",
    optionsTitle: "オプション", back: "もどる", endlessOver: "ジャム終了",
    skinCyan: "ネオンドリフト", skinMag: "マゼンタミラージュ", skinGold: "ソーラーゴールド",
    godOn: "ゴッド", hintDrag: "ドラッグでロックオン · はなして発射 · タップでパルス",
    stageWord: "ステージ",
  },
};
let lang = localStorage.getItem("osj_lang") || ((navigator.language || "").startsWith("ja") ? "ja" : "en");
const t = (k) => (STR[lang] && STR[lang][k]) || STR.en[k] || k;

// ---------------- save ----------------
function loadSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) return Object.assign(defaults(), s); } catch {}
  return defaults();
}
function defaults() { return { unlocked: 1, best: {}, endlessBest: 0, skin: "cyan", cheat: false, dim: 15, gyro: false, seenHow: false }; }
let save = loadSave();
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {} };

const SKINS = {
  cyan: { body: 0x19e6ff, wing: 0xff3fd8, glow: 0x7df9ff, name: "skinCyan" },
  magenta: { body: 0xff4fd8, wing: 0x8a5cff, glow: 0xff9bea, name: "skinMag" },
  gold: { body: 0xffc94a, wing: 0xff6a3d, glow: 0xffe49a, name: "skinGold" },
};

// ---------------- DOM ----------------
const $ = (s) => document.querySelector(s);
const canvas = $("#gl");
const ui = $("#ui");

// ---------------- renderer ----------------
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 600);
camera.position.set(0, 0.6, 9);

let W = 1, H = 1;
function resize() {
  W = window.innerWidth; H = window.innerHeight;
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  // keep horizontal view reasonable in portrait
  camera.fov = W < H ? 70 : 58;
  camera.updateProjectionMatrix();
  buildBackdropSize();
}
window.addEventListener("resize", resize);
window.addEventListener("orientationchange", () => setTimeout(resize, 200));

// ---------------- textures ----------------
function canvasTex(size, draw) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  draw(c.getContext("2d"), size);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
const glowTex = canvasTex(128, (g, s) => {
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.2, "rgba(255,255,255,0.7)");
  r.addColorStop(0.5, "rgba(255,255,255,0.18)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, s, s);
});
const ringTex = canvasTex(128, (g, s) => {
  g.strokeStyle = "rgba(255,255,255,1)"; g.lineWidth = 6; g.shadowColor = "#fff"; g.shadowBlur = 10;
  g.beginPath(); g.arc(s / 2, s / 2, s / 2 - 12, 0, Math.PI * 2); g.stroke();
});
const starTex = canvasTex(64, (g, s) => {
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.3, "rgba(255,255,255,0.5)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, s, s);
});

function glowSprite(color, scale, opacity = 1) {
  const m = new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  const s = new THREE.Sprite(m); s.scale.set(scale, scale, 1); return s;
}

// ---------------- backdrop (space mode) ----------------
const backdrop = new THREE.Group();
scene.add(backdrop);

const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: {
    top: { value: new THREE.Color(0x05021a) }, mid: { value: new THREE.Color(0x2a0a4a) },
    hor: { value: new THREE.Color(0xff3f9a) }, nebA: { value: new THREE.Color(0x7a2bff) }, nebB: { value: new THREE.Color(0x00c8ff) },
    uTime: { value: 0 },
  },
  vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);}",
  fragmentShader: `
    varying vec3 vP; uniform vec3 top, mid, hor, nebA, nebB; uniform float uTime;
    float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
    float noise(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
      return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
    float fbm(vec3 p){ float v=0.0,a=0.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.1; a*=0.5;} return v; }
    void main(){
      vec3 d = normalize(vP); float h = d.y;
      vec3 col = mix(hor, mid, smoothstep(-0.05, 0.28, h));
      col = mix(col, top, smoothstep(0.22, 0.85, h));
      float n = fbm(d * 3.0 + vec3(uTime * 0.01, 0.0, 0.0));
      float n2 = fbm(d * 5.0 - vec3(0.0, uTime*0.008, 0.0));
      float band = smoothstep(0.42, 0.8, n) * smoothstep(-0.1, 0.5, h);
      col += nebA * band * 0.55;
      col += nebB * smoothstep(0.5, 0.85, n2) * 0.25 * smoothstep(0.0, 0.6, h);
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), skyMat);
backdrop.add(sky);

// stars
function makeStars(count, spread, size, color) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = spread * (0.6 + Math.random() * 0.4);
    const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th); pos[i * 3 + 1] = Math.abs(r * Math.cos(ph)) * 0.9 - 20; pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ size, map: starTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  return new THREE.Points(g, m);
}
const stars = makeStars(1400, 330, 2.2, 0xffffff);
const stars2 = makeStars(300, 320, 4.5, 0xffb3f0);
backdrop.add(stars, stars2);

// sun
const sunMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uTime: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);}",
  fragmentShader: `
    varying vec2 vUv; uniform float uTime;
    void main(){
      vec2 p = vUv - 0.5; float r = length(p) * 2.0;
      if (r > 1.0) discard;
      vec3 col = mix(vec3(1.0, 0.95, 0.55), vec3(1.0, 0.25, 0.65), smoothstep(0.0, 1.0, vUv.y) * 0.9 + 0.1);
      col = mix(vec3(1.0,0.85,0.4), col, smoothstep(0.15, 0.9, 1.0 - vUv.y));
      // stripes in lower half
      float y = vUv.y;
      if (y < 0.5) {
        float f = fract(y * 22.0 + uTime * 0.15);
        float thick = 0.25 + (0.5 - y) * 1.1;
        if (f < thick) discard;
      }
      float edge = smoothstep(1.0, 0.96, r);
      gl_FragColor = vec4(col, edge);
    }`,
});
const sun = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), sunMat);
sun.position.set(0, 16, -260);
backdrop.add(sun);
const sunGlow = glowSprite(0xff4fa8, 230, 0.55); sunGlow.position.set(0, 14, -262); backdrop.add(sunGlow);

// grid floor & ceiling

function makeGrid(color, y) {
  const pts = [];
  const halfW = 220, zNear = 30, zFar = -300;
  for (let x = -halfW; x <= halfW; x += 10) { pts.push(x, y, zNear, x, y, zFar); }
  for (let z = zNear; z >= zFar; z -= 10) { pts.push(-halfW, y, z, halfW, y, z); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { color: { value: new THREE.Color(color) }, opacity: { value: 0.75 }, fogNear: { value: -40 }, fogFar: { value: -230 } },
    vertexShader: "varying float vZ; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vZ = wp.z; gl_Position = projectionMatrix * viewMatrix * wp; }",
    fragmentShader: "varying float vZ; uniform vec3 color; uniform float opacity; uniform float fogNear; uniform float fogFar; void main(){ float f = smoothstep(fogFar, fogNear, vZ); gl_FragColor = vec4(color, opacity * f); }",
  });
  const l = new THREE.LineSegments(g, m); l.userData.y = y; return l;
}
function makeFloor(y) {
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: "varying float vZ; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vZ = wp.z; gl_Position = projectionMatrix * viewMatrix * wp; }",
    fragmentShader: "varying float vZ; void main(){ float f = smoothstep(-260.0, -30.0, vZ); vec3 c = mix(vec3(0.10,0.02,0.22), vec3(0.03,0.01,0.09), f); gl_FragColor = vec4(c, 0.55 + 0.35 * f); }",
  });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(460, 340), m);
  p.rotation.x = -Math.PI / 2; p.position.set(0, y - 0.05, -135);
  return p;
}
const floorPlane = makeFloor(-16);
backdrop.add(floorPlane);

const gridFloor = makeGrid(0xff3fd8, -16);
const gridCeil = makeGrid(0x2ad8ff, 60);
gridCeil.material.uniforms.opacity.value = 0.14;
backdrop.add(gridFloor, gridCeil);

// distant mountains (wireframe silhouettes)
function makeMountains(color, z, y, h, seed) {
  const pts = []; const shape = [];
  let x = -240;
  let i = 0;
  while (x <= 240) {
    const hh = y + h * (0.35 + 0.65 * Math.abs(Math.sin(x * 0.037 + seed) * Math.sin(x * 0.011 + seed * 2)));
    shape.push([x, hh]); x += 12; i++;
  }
  for (let k = 0; k < shape.length - 1; k++) {
    pts.push(shape[k][0], shape[k][1], z, shape[k + 1][0], shape[k + 1][1], z);
    pts.push(shape[k][0], shape[k][1], z, shape[k][0], y - 10, z);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
  return new THREE.LineSegments(g, m);
}
backdrop.add(makeMountains(0x9b5cff, -250, -16, 26, 1.3));
backdrop.add(makeMountains(0x3fd8ff, -280, -16, 40, 4.1));

// stage-specific decor: planet for stage 2
const planet = new THREE.Group();
{
  const p = new THREE.Mesh(new THREE.SphereGeometry(26, 32, 24), new THREE.MeshBasicMaterial({ color: 0x3a1466 }));
  const wire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(26.2, 18, 12)), new THREE.LineBasicMaterial({ color: 0xff7ae0, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending }));
  const ring = new THREE.Mesh(new THREE.RingGeometry(32, 46, 80), new THREE.MeshBasicMaterial({ color: 0x66e8ff, transparent: true, opacity: 0.28, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.rotation.x = Math.PI / 2.3;
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(48, 50, 80), new THREE.MeshBasicMaterial({ color: 0xffc94a, transparent: true, opacity: 0.5, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring2.rotation.x = Math.PI / 2.3;
  planet.add(p, wire, ring, ring2);
  planet.position.set(70, 48, -230);
  planet.visible = false;
}
backdrop.add(planet);

function buildBackdropSize() {}

// speed streaks (used in both modes, subtle)
const streakCount = 90;
const streakGeo = new THREE.BufferGeometry();
const streakPos = new Float32Array(streakCount * 6);
const streaks = [];
for (let i = 0; i < streakCount; i++) streaks.push({ x: (Math.random() - 0.5) * 70, y: (Math.random() - 0.5) * 50, z: -Math.random() * 160, l: 1.5 + Math.random() * 3 });
streakGeo.setAttribute("position", new THREE.BufferAttribute(streakPos, 3));
const streakLines = new THREE.LineSegments(streakGeo, new THREE.LineBasicMaterial({ color: 0xbff6ff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
scene.add(streakLines);

// ---------------- neon helpers ----------------
function neonSolid(geo, color, opacity = 0.92) {
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity }));
}
function edges(geo, color, opacity = 1, angle = 12) {
  return new THREE.LineSegments(new THREE.EdgesGeometry(geo, angle), new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
}
function darkFill(geo, opacity = 0.85) {
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x0b0420, transparent: true, opacity }));
}

// ---------------- player ship: synthwave star-dragon cruiser ----------------
const ship = new THREE.Group();
scene.add(ship);
const shipParts = { body: [], wings: [], glow: [] };
function buildShip(skinKey) {
  while (ship.children.length) { ship.children.pop(); }
  shipParts.body = []; shipParts.wings = []; shipParts.glow = [];
  const sk = SKINS[skinKey] || SKINS.cyan;
  const body = new THREE.Group();
  ship.add(body);
  ship.userData.body = body;
  const hull = new THREE.MeshBasicMaterial({ color: 0x2a1460 });
  const hull2 = new THREE.MeshBasicMaterial({ color: 0x3a1c7a });
  const line = (color, op = 1) => new THREE.LineBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
  const skinBody = new THREE.Color(sk.body), skinWing = new THREE.Color(sk.wing);

  // ---- dragon body (the cruiser IS the star-dragon): segmented spine along z
  const segN = 6;
  for (let i = 0; i < segN; i++) {
    const u = i / (segN - 1);
    const r = 0.62 - u * 0.22;
    const geo = new THREE.SphereGeometry(r, 10, 8);
    geo.scale(1, 0.8, 1.25);
    const m = new THREE.Mesh(geo, i % 2 ? hull2 : hull);
    m.position.set(0, 0.05 + Math.sin(u * Math.PI) * 0.05, 1.3 - i * 0.62);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), line(sk.body, 0.55));
    e.position.copy(m.position); e.scale.copy(m.scale);
    body.add(m, e);
    // dorsal spine plate
    const sp = new THREE.ConeGeometry(0.1, 0.42, 4);
    const spm = new THREE.Mesh(sp, new THREE.MeshBasicMaterial({ color: sk.wing }));
    spm.position.set(0, m.position.y + r * 0.8 + 0.12, m.position.z);
    spm.rotation.x = -0.5;
    body.add(spm);
  }

  // ---- neck rising forward and head
  const neck = new THREE.Group(); body.add(neck); ship.userData.neck = neck;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.1, -2.2), new THREE.Vector3(0, 0.45, -2.9), new THREE.Vector3(0, 0.95, -3.4), new THREE.Vector3(0, 1.15, -4.0),
  ]);
  const neckGeo = new THREE.TubeGeometry(curve, 14, 0.26, 7, false);
  neck.add(new THREE.Mesh(neckGeo, hull), new THREE.LineSegments(new THREE.WireframeGeometry(neckGeo), line(sk.body, 0.45)));
  for (let i = 0; i < 4; i++) {
    const pt = curve.getPoint(0.15 + i * 0.22);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 4), new THREE.MeshBasicMaterial({ color: sk.wing }));
    c.position.set(0, pt.y + 0.3, pt.z); c.rotation.x = -0.7;
    neck.add(c);
  }
  // head
  const head = new THREE.Group(); head.position.set(0, 1.2, -4.25); neck.add(head);
  const skullGeo = new THREE.SphereGeometry(0.42, 10, 8); skullGeo.scale(0.85, 0.8, 1.25);
  head.add(new THREE.Mesh(skullGeo, hull2), new THREE.LineSegments(new THREE.EdgesGeometry(skullGeo, 25), line(sk.glow, 0.9)));
  const snoutGeo = new THREE.ConeGeometry(0.26, 1.0, 6); snoutGeo.rotateX(-Math.PI / 2); snoutGeo.scale(1, 0.7, 1);
  const snout = new THREE.Mesh(snoutGeo, hull); snout.position.set(0, -0.06, -0.85);
  const snoutE = new THREE.LineSegments(new THREE.EdgesGeometry(snoutGeo), line(sk.body, 0.9)); snoutE.position.copy(snout.position);
  head.add(snout, snoutE);
  for (const sd of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.95, 5), new THREE.MeshBasicMaterial({ color: sk.wing }));
    horn.position.set(sd * 0.22, 0.3, 0.35); horn.rotation.x = 1.25; horn.rotation.z = sd * -0.4;
    head.add(horn);
    const horn2 = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.55, 5), new THREE.MeshBasicMaterial({ color: sk.glow }));
    horn2.position.set(sd * 0.3, 0.05, 0.3); horn2.rotation.x = 1.6; horn2.rotation.z = sd * -0.9;
    head.add(horn2);
    const eyeC = glowSprite(sk.wing, 0.75, 0.9); eyeC.position.set(sd * 0.3, 0.08, -0.35); head.add(eyeC);
    const eye = glowSprite(0xffffff, 0.32, 1); eye.position.copy(eyeC.position); head.add(eye);
  }

  // ---- wings: big dragon membranes
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0.4, 0.1);
  wingShape.quadraticCurveTo(2.4, 1.5, 5.2, 1.9);
  wingShape.quadraticCurveTo(4.6, 0.9, 4.3, 0.2);
  wingShape.quadraticCurveTo(3.6, -0.2, 3.2, -0.7);
  wingShape.quadraticCurveTo(2.4, -0.6, 1.9, -1.1);
  wingShape.quadraticCurveTo(1.1, -0.9, 0.4, -1.4);
  wingShape.closePath();
  const wingGeo = new THREE.ShapeGeometry(wingShape);
  const wingFill = new THREE.MeshBasicMaterial({ color: skinWing.clone().multiplyScalar(0.32), transparent: true, opacity: 0.88, side: THREE.DoubleSide });
  for (const sd of [-1, 1]) {
    const pivot = new THREE.Group();
    const wg = new THREE.Group();
    const fill = new THREE.Mesh(wingGeo, wingFill);
    const eg = new THREE.LineSegments(new THREE.EdgesGeometry(wingGeo), line(sk.wing, 1));
    const ribPts = [];
    for (const [tx, ty] of [[5.0, 1.6], [4.6, 0.1], [3.6, -0.45], [2.3, -0.9], [0.4, -1.2]]) {
      ribPts.push(new THREE.Vector3(0.6, -0.1, 0.01), new THREE.Vector3(tx, ty, 0.01));
    }
    // leading edge bone glow
    const lead = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0.4, 0.2, 0.02), new THREE.Vector3(2.2, 1.15, 0.02), new THREE.Vector3(2.2, 1.15, 0.02), new THREE.Vector3(5.0, 1.6, 0.02)]);
    const ribs = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ribPts), line(sk.body, 0.8));
    wg.add(fill, eg, ribs, new THREE.LineSegments(lead, line(sk.glow, 1)));
    wg.rotation.x = -Math.PI / 2;
    wg.scale.set(sd * 0.62, 0.7, 1);
    wg.position.set(sd * 0.35, 0.1, -0.6);
    pivot.rotation.x = -0.55; // tilt membranes up so they face the chase camera
    pivot.rotation.z = sd * 0.22; // gentle dihedral
    pivot.add(wg);
    const tip = glowSprite(sk.wing, 1.3, 0.9); tip.position.set(sd * 5.3, 0.1, -2.2); pivot.add(tip);
    body.add(pivot);
    shipParts.wings.push(pivot);
  }

  // ---- tail trailing back (toward camera) but low, with a fin
  const tailCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.05, 1.6), new THREE.Vector3(0, 0.0, 2.6), new THREE.Vector3(0, 0.1, 3.5)]);
  const tailGeo = new THREE.TubeGeometry(tailCurve, 8, 0.16, 6, false);
  body.add(new THREE.Mesh(tailGeo, hull), new THREE.LineSegments(new THREE.WireframeGeometry(tailGeo), line(sk.body, 0.5)));
  const fl = new THREE.Shape(); fl.moveTo(0, 0); fl.lineTo(-0.6, 0.9); fl.lineTo(-0.9, 0.1); fl.lineTo(-0.6, -0.9); fl.closePath();
  const flGeo = new THREE.ShapeGeometry(fl);
  const flm = new THREE.Mesh(flGeo, wingFill);
  const fle = new THREE.LineSegments(new THREE.EdgesGeometry(flGeo), line(sk.wing));
  flm.rotation.x = -Math.PI / 2; fle.rotation.x = -Math.PI / 2;
  flm.position.set(0, 0.1, 3.4); fle.position.copy(flm.position);
  body.add(flm, fle);

  // rider saddle glow (small cockpit crystal)
  const canGeo = new THREE.OctahedronGeometry(0.28, 0); canGeo.scale(1, 0.8, 1.6);
  const can = new THREE.Mesh(canGeo, new THREE.MeshBasicMaterial({ color: sk.glow, transparent: true, opacity: 0.9 }));
  can.position.set(0, 0.62, -0.4); body.add(can);
  const canG = glowSprite(sk.glow, 1.4, 0.6); canG.position.copy(can.position); body.add(canG);

  // ---- thruster glow beneath the tail (synthwave engine)
  for (const sd of [-1, 1]) {
    const eg = glowSprite(sk.glow, 1.5, 0.9); eg.position.set(sd * 0.45, -0.25, 1.9); body.add(eg); shipParts.glow.push(eg);
    const core = glowSprite(0xffffff, 0.6, 1); core.position.set(sd * 0.45, -0.25, 1.85); body.add(core);
  }
  const aura = glowSprite(sk.body, 6, 0.16); aura.position.set(0, 0, 0); body.add(aura);
}

buildShip(save.skin);
ship.position.set(0, -2.6, -1.5);
ship.scale.setScalar(0.72);

// engine trails
const trailCount = 48;
const trailGeo = new THREE.BufferGeometry();
const trailPos = new Float32Array(trailCount * 6);
trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
const trailPts = new THREE.LineSegments(trailGeo, new THREE.LineBasicMaterial({ color: 0x9ff8ff, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
scene.add(trailPts);
const trailData = Array.from({ length: trailCount }, (_, i) => ({ life: 0, x: 0, y: 0, z: 0, side: i % 2 ? 0.42 : -0.42 }));

// ---------------- game state ----------------
const G = {
  mode: "title", // title | play | pause | result
  stage: 1, endless: false,
  time: 0, stageTime: 0,
  score: 0, shield: 100,
  chain: 0, maxChain: 0, chainTimer: 0,
  nova: 0,
  locksMade: 0, shotsFired: 0, hits: 0,
  wave: 1,
  spawnIdx: 0, timeline: [],
  boss: null, bossIntro: 0,
  over: false, ended: false,
  god: false, infNova: false,
  shake: 0,
  flash: 0,
  slowmo: 1,
};

const enemies = [];
const orbs = [];
const bolts = [];
const missiles = [];
const particles = [];
const rings = [];
const fx = [];

// reticle
const ret = { x: 195, y: 360, tx: 0, ty: 0, active: false, visible: false };
const locks = []; // enemies locked in current drag

// ---------------- enemy construction ----------------
const PAL = {
  cyan: 0x3ff0ff, magenta: 0xff45d8, gold: 0xffd15a, violet: 0xa56bff, lime: 0x9dff6b, orange: 0xff8a3d, white: 0xffffff,
};

function makeDiamondDrone() {
  const g = new THREE.Group();
  const geo = new THREE.OctahedronGeometry(1.0, 0); geo.scale(1, 1.35, 1);
  g.add(darkFill(geo, 0.8), edges(geo, PAL.cyan, 1));
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), new THREE.MeshBasicMaterial({ color: PAL.magenta }));
  g.add(core);
  const gl = glowSprite(PAL.cyan, 3.4, 0.55); g.add(gl);
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.035, 6, 40), new THREE.MeshBasicMaterial({ color: PAL.magenta, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.9 }));
  orbit.rotation.x = 1.2; g.add(orbit); g.userData.orbit = orbit;
  g.userData.spin = core;
  return { group: g, radius: 1.2, hp: 1, score: 100, color: PAL.cyan };
}
function makeRingGate() {
  const g = new THREE.Group();
  const t1 = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.12, 8, 48), new THREE.MeshBasicMaterial({ color: PAL.gold }));
  const t2 = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.05, 6, 40), new THREE.MeshBasicMaterial({ color: PAL.magenta, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending }));
  const t3 = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.03, 6, 48), new THREE.MeshBasicMaterial({ color: PAL.cyan, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending }));
  g.add(t1, t2, t3);
  const gl = glowSprite(PAL.gold, 4.6, 0.4); g.add(gl);
  g.userData.orbit = t2; g.userData.orbit2 = t3;
  return { group: g, radius: 1.7, hp: 2, score: 200, color: PAL.gold };
}
function makeComet() {
  const g = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(0.8, 0);
  g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1a3a66, transparent: true, opacity: 0.9 })), edges(geo, PAL.cyan, 1, 1));
  const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 0), new THREE.MeshBasicMaterial({ color: 0xdffcff })); g.add(inner);
  g.add(glowSprite(0x7fe8ff, 3.2, 0.7));
  const tail = glowSprite(PAL.violet, 2.2, 0.5); tail.position.z = -1.6; tail.scale.set(1.6, 1.6, 1); g.add(tail);
  const tail2 = glowSprite(PAL.magenta, 1.6, 0.35); tail2.position.z = -3.0; g.add(tail2);
  g.userData.spin = g;
  return { group: g, radius: 1.0, hp: 1, score: 150, color: 0x7fe8ff };
}
function makeStarRay() {
  const g = new THREE.Group();
  const sh = new THREE.Shape();
  sh.moveTo(0, 1.3); sh.lineTo(2.4, -0.2); sh.lineTo(1.2, -0.5); sh.lineTo(0.5, -1.3); sh.lineTo(0, -0.8); sh.lineTo(-0.5, -1.3); sh.lineTo(-1.2, -0.5); sh.lineTo(-2.4, -0.2); sh.closePath();
  const geo = new THREE.ShapeGeometry(sh);
  const fill = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x120a30, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  const eg = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: PAL.violet, blending: THREE.AdditiveBlending }));
  g.add(fill, eg);
  const spine = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 1.2, 0.01), new THREE.Vector3(0, -0.8, 0.01)]);
  g.add(new THREE.Line(spine, new THREE.LineBasicMaterial({ color: PAL.cyan, blending: THREE.AdditiveBlending })));
  const core = glowSprite(PAL.magenta, 1.4, 0.9); g.add(core);
  g.add(glowSprite(PAL.violet, 4.5, 0.35));
  g.rotation.x = -0.25;
  return { group: g, radius: 1.6, hp: 2, score: 220, color: PAL.violet };
}
function makePrismTurret() {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(0.9, 0.9, 1.6, 3, 1);
  g.add(darkFill(geo, 0.85), edges(geo, PAL.lime, 1));
  const top = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshBasicMaterial({ color: PAL.gold }));
  top.position.y = 1.1; g.add(top);
  const base = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.05, 6, 30), new THREE.MeshBasicMaterial({ color: PAL.cyan, blending: THREE.AdditiveBlending }));
  base.rotation.x = Math.PI / 2; base.position.y = -0.9; g.add(base);
  g.add(glowSprite(PAL.lime, 3.8, 0.4));
  g.userData.spin = g; g.userData.top = top;
  return { group: g, radius: 1.3, hp: 3, score: 300, color: PAL.lime };
}
function makeMeteor() {
  const g = new THREE.Group();
  const geo = new THREE.DodecahedronGeometry(0.95, 0);
  g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x2a1030 })), edges(geo, PAL.orange, 1, 1));
  const cracks = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(0.97, 0)), new THREE.LineBasicMaterial({ color: 0xffd15a, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending }));
  g.add(cracks);
  g.add(glowSprite(PAL.orange, 3.2, 0.45));
  g.userData.spin = g;
  return { group: g, radius: 1.1, hp: 2, score: 180, color: PAL.orange };
}

// decorative fly-through rings
function spawnDecorRing(z = -170) {
  const g = new THREE.Group();
  const col = [PAL.cyan, PAL.magenta, PAL.gold][Math.floor(Math.random() * 3)];
  const r = 9 + Math.random() * 4;
  const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 6, 72), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
  const t2 = new THREE.Mesh(new THREE.TorusGeometry(r + 0.6, 0.03, 6, 72), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
  g.add(t, t2);
  // tick marks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), new THREE.MeshBasicMaterial({ color: col, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.8 }));
    tick.position.set(Math.cos(a) * (r + 0.3), Math.sin(a) * (r + 0.3), 0); tick.rotation.z = a; g.add(tick);
  }
  g.position.set((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 3 + 1, z);
  g.userData.spin = (Math.random() - 0.5) * 0.3;
  scene.add(g); rings.push(g);
}

// ---------------- boss: midnight leviathan ----------------
function makeLeviathan() {
  // Side-profile cosmic whale cruising across the sky, built along X (head at +X)
  const g = new THREE.Group();
  const inner = new THREE.Group();
  g.add(inner);
  const bodyMat = new THREE.MeshBasicMaterial({ color: 0x3b1d80, transparent: true, opacity: 0.95 });
  const line = (color, op = 1) => new THREE.LineBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
  const segs = [];
  // body profile: lathe along X
  const profile = [];
  const L = 22;
  for (let i = 0; i <= 24; i++) {
    const u = i / 24; // 0 tail -> 1 head
    const x = -L / 2 + u * L;
    let r;
    if (u < 0.18) r = 0.45 + u * 4.0;
    else r = 1.2 + Math.sin(((u - 0.18) / 0.82) * Math.PI * 0.82) * 2.9;
    if (u > 0.86) r *= 1.02;
    profile.push(new THREE.Vector2(Math.max(0.2, r), x));
  }
  const bodyGeo = new THREE.LatheGeometry(profile, 18);
  bodyGeo.rotateZ(-Math.PI / 2); // lathe axis Y -> X
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.scale.set(1, 0.86, 1);
  inner.add(body);
  const wire = new THREE.LineSegments(new THREE.WireframeGeometry(bodyGeo), line(0x9b6bff, 0.32));
  wire.scale.copy(body.scale);
  inner.add(wire);
  segs.push(body);
  // belly glow stripes
  for (let k = 0; k < 3; k++) {
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const u = 0.12 + (i / 30) * 0.8;
      const x = -L / 2 + u * L;
      const r = (Math.sin(Math.pow(u, 0.75) * Math.PI) * 3.4 + 0.25) * (u > 0.78 ? 1 + (u - 0.78) * 0.9 : 1);
      pts.push(new THREE.Vector3(x, -r * 0.86 * Math.cos(0.25 + k * 0.22) - 0.02, r * Math.sin(0.25 + k * 0.22) + 0.05));
    }
    const lg = new THREE.BufferGeometry().setFromPoints(pts);
    inner.add(new THREE.Line(lg, line(k === 1 ? 0x5ff4ff : 0xff5fe0, 0.85)));
  }
  // glowing circuit lines along the flank
  for (let k = 0; k < 2; k++) {
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const u = 0.1 + (i / 30) * 0.82;
      const x = -L / 2 + u * L;
      const r = (Math.sin(Math.pow(u, 0.75) * Math.PI) * 3.4 + 0.25) * (u > 0.78 ? 1 + (u - 0.78) * 0.9 : 1);
      const a = 1.25 + k * 0.35;
      pts.push(new THREE.Vector3(x, r * 0.86 * Math.cos(a - Math.PI / 2) * 0.6 + 0.6 - k * 0.6, r * 0.98));
    }
    inner.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), line(0x5ff4ff, 0.5)));
  }
  // jaw line
  const jawPts = [];
  for (let i = 0; i <= 16; i++) {
    const u = 0.8 + (i / 16) * 0.2;
    const x = -L / 2 + u * L;
    jawPts.push(new THREE.Vector3(x, -1.2 - (u - 0.8) * 2, 3.2 * (1 - (u - 0.8) * 3) + 0.6));
  }
  inner.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(jawPts), line(0x5ff4ff, 0.9)));
  // eye
  const eye = glowSprite(0xfff1a8, 2.4, 1); eye.position.set(7.6, 0.9, 3.0); inner.add(eye);
  const eyeCore = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffd15a })); eyeCore.position.set(7.6, 0.9, 3.05); inner.add(eyeCore);
  const eye2 = glowSprite(0xfff1a8, 1.6, 0.7); eye2.position.set(7.6, 0.9, -3.0); inner.add(eye2);

  // pectoral fins
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0); finShape.quadraticCurveTo(-2, -1.5, -6.5, -3.2); finShape.quadraticCurveTo(-3.5, -3.4, -0.5, -1.6); finShape.closePath();
  const finGeo = new THREE.ShapeGeometry(finShape);
  for (const sd of [1, -1]) {
    const fin = new THREE.Mesh(finGeo, new THREE.MeshBasicMaterial({ color: 0x1a0a40, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    const fe = new THREE.LineSegments(new THREE.EdgesGeometry(finGeo), line(0xff4fe0, 0.95));
    fin.position.set(4.5, -1.6, sd * 2.4); fe.position.copy(fin.position);
    fin.rotation.x = sd * 0.55; fe.rotation.x = sd * 0.55;
    inner.add(fin, fe);
  }
  // tail flukes (horizontal, at -X)
  const flukeShape = new THREE.Shape();
  flukeShape.moveTo(0, 0); flukeShape.quadraticCurveTo(-2.5, 1.2, -5.2, 4.6); flukeShape.quadraticCurveTo(-3.6, 1.6, -2.2, 0.2); flukeShape.lineTo(-2.2, -0.2); flukeShape.quadraticCurveTo(-3.6, -1.6, -5.2, -4.6); flukeShape.quadraticCurveTo(-2.5, -1.2, 0, 0); flukeShape.closePath();
  const flukeGeo = new THREE.ShapeGeometry(flukeShape);
  const fluke = new THREE.Mesh(flukeGeo, new THREE.MeshBasicMaterial({ color: 0x1a0a40, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  const flukeE = new THREE.LineSegments(new THREE.EdgesGeometry(flukeGeo), line(0x5ff4ff, 0.95));
  fluke.rotation.x = -Math.PI / 2; flukeE.rotation.x = -Math.PI / 2;
  fluke.position.set(-L / 2 + 0.3, 0.2, 0); flukeE.position.copy(fluke.position);
  inner.add(fluke, flukeE);
  // dorsal fin
  const dorShape = new THREE.Shape(); dorShape.moveTo(0, 0); dorShape.quadraticCurveTo(-1.5, 2.2, -3.6, 2.6); dorShape.quadraticCurveTo(-2.2, 1.0, -2.6, 0); dorShape.closePath();
  const dorGeo = new THREE.ShapeGeometry(dorShape);
  const dor = new THREE.LineSegments(new THREE.EdgesGeometry(dorGeo), line(0xff4fe0, 0.9));
  dor.position.set(-2.5, 2.6, 0); inner.add(dor);

  const aura = glowSprite(0x8a5cff, 36, 0.3); aura.position.set(0, 0, -1); inner.add(aura);
  const aura2 = glowSprite(0xff4fe0, 18, 0.18); aura2.position.set(2, -1, 0); inner.add(aura2);

  // weak-point nodes along the back & flank, facing camera
  const nodes = [];
  const nodePos = [
    [7.2, 2.6, 1.2], [4.2, 3.3, 1.6], [1.2, 3.5, 1.8], [-1.8, 3.3, 1.8], [-4.8, 2.7, 1.5], [2.6, 0.2, 3.4], [-3.2, 0.0, 3.3],
  ];
  for (const [x, y, z] of nodePos) {
    const n = new THREE.Group();
    const cGeo = new THREE.OctahedronGeometry(0.9, 0);
    const crystal = new THREE.Mesh(cGeo, new THREE.MeshBasicMaterial({ color: 0xff5fe0 }));
    crystal.scale.y = 1.6;
    const ce = new THREE.LineSegments(new THREE.EdgesGeometry(cGeo), line(0xffffff, 0.95));
    ce.scale.y = 1.6;
    const gl = glowSprite(0xff5fe0, 4.6, 0.9);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.05, 6, 32), new THREE.MeshBasicMaterial({ color: 0xffd15a, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.95 }));
    n.add(crystal, ce, gl, halo);
    n.position.set(x, y, z);
    inner.add(n);
    nodes.push({ group: n, crystal, halo, hp: 3, maxHp: 3, alive: true, boss: true, radius: 1.5 });
  }
  scene.add(g);
  return { group: g, inner, segs, nodes, hp: nodes.length, maxHp: nodes.length, t: 0, fireT: 4, phase: 0, dying: 0 };
}

// ---------------- spawning ----------------
const MAKERS = { diamond: makeDiamondDrone, ring: makeRingGate, comet: makeComet, ray: makeStarRay, turret: makePrismTurret, meteor: makeMeteor };

function spawnEnemy(type, x, y, opts = {}) {
  const mk = MAKERS[type]();
  const e = {
    type, group: mk.group, radius: mk.radius, hp: mk.hp, maxHp: mk.hp, score: mk.score, color: mk.color,
    alive: true, locked: false, lockIdx: -1,
    x, y, z: opts.z ?? -100,
    speed: opts.speed ?? 7.5,
    t: Math.random() * 10,
    motion: opts.motion || "drift",
    amp: opts.amp ?? 2.5,
    freq: opts.freq ?? 0.6,
    baseX: x, baseY: y,
    fireT: opts.fire ?? (type === "turret" ? 3.2 : type === "diamond" ? 5.5 : 99),
    hitFlash: 0,
    scale: opts.scale ?? 2.1,
  };
  e.group.position.set(x, y, e.z);
  e.group.scale.setScalar(e.scale);
  scene.add(e.group);
  enemies.push(e);
  return e;
}

function buildTimeline(stage) {
  const tl = [];
  const add = (time, type, x, y, opts) => tl.push({ time, type, x, y, opts });
  if (stage === 1) {
    // Nebula Boulevard ~ 80s
    let T = 3;
    const lanes = [[-6, 3], [0, 5], [6, 3], [-3, -1], [3, -1], [0, 1], [-7, 0], [7, 0]];
    for (let w = 0; w < 9; w++) {
      const n = 2 + Math.floor(w / 3);
      for (let i = 0; i < n; i++) {
        const [x, y] = lanes[(w * 3 + i * 2) % lanes.length];
        const type = w >= 2 && i === n - 1 ? "ring" : (w >= 4 && i === 0 ? "comet" : "diamond");
        add(T + i * 1.1, type, x + (Math.random() - 0.5), y + (Math.random() - 0.5), { motion: type === "comet" ? "swoop" : "drift", speed: type === "comet" ? 9 : 7 });
      }
      T += 7.5;
    }
    tl.duration = T + 8;
  } else if (stage === 2) {
    let T = 3;
    for (let w = 0; w < 10; w++) {
      const n = 3 + Math.floor(w / 4);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + w;
        const x = Math.cos(a) * 7, y = Math.sin(a) * 4 + 1.5;
        const type = i === 0 && w % 2 === 1 ? "turret" : i === n - 1 && w % 3 === 2 ? "meteor" : (w % 2 ? "ray" : "diamond");
        add(T + i * 0.9, type, x, y, { motion: type === "ray" ? "wave" : type === "meteor" ? "fall" : "drift", speed: type === "meteor" ? 8.5 : 6.8 });
      }
      T += 7.2;
    }
    tl.duration = T + 8;
  } else if (stage === 3) {
    let T = 3;
    for (let w = 0; w < 4; w++) {
      for (let i = 0; i < 3; i++) {
        const x = -6 + i * 6, y = 2 + ((w + i) % 3) * 1.5;
        add(T + i * 1.0, ["diamond", "ray", "comet"][(w + i) % 3], x, y, { motion: "drift", speed: 7 });
      }
      T += 6.5;
    }
    tl.bossAt = T + 2;
    tl.duration = Infinity;
  }
  tl.sort((a, b) => a.time - b.time);
  return tl;
}

let endlessSpawnT = 0;
function endlessSpawn(dt) {
  endlessSpawnT -= dt;
  if (endlessSpawnT > 0) return;
  const lvl = Math.min(6, Math.floor(G.stageTime / 25));
  endlessSpawnT = Math.max(1.6, 3.2 - lvl * 0.25);
  const types = ["diamond", "ring", "comet", "ray", "turret", "meteor"];
  const type = types[Math.floor(Math.random() * Math.min(types.length, 3 + lvl))];
  const x = (Math.random() - 0.5) * 15, y = (Math.random() - 0.3) * 8;
  spawnEnemy(type, x, y, { motion: type === "ray" ? "wave" : type === "comet" ? "swoop" : type === "meteor" ? "fall" : "drift", speed: 6.8 + lvl * 0.35 });
  G.wave = lvl + 1;
}

// ---------------- projectiles ----------------
function spawnOrb(from, target, speed = 7, color = PAL.orange) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending }));
  const gl = glowSprite(color, 3.2, 0.9);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.03, 6, 24), new THREE.MeshBasicMaterial({ color, blending: THREE.AdditiveBlending, transparent: true }));
  g.add(core, shell, gl, halo);
  g.position.copy(from);
  scene.add(g);
  const dir = target.clone().sub(from).normalize().multiplyScalar(speed);
  orbs.push({ group: g, vel: dir, halo, alive: true, color });
}

function firePulse() {
  const target = screenToWorld(ret.x, ret.y, -40);
  for (const s of [-1, 1]) {
    const from = ship.localToWorld(new THREE.Vector3(s * 1.6, 0, -1));
    const g = new THREE.Group();
    const bolt = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 1.3, 4, 8), new THREE.MeshBasicMaterial({ color: 0xdffcff }));
    bolt.rotation.x = Math.PI / 2;
    const gl = glowSprite(PAL.cyan, 1.8, 0.9);
    g.add(bolt, gl);
    g.position.copy(from);
    scene.add(g);
    const dir = target.clone().sub(from).normalize();
    bolts.push({ group: g, vel: dir.multiplyScalar(70), alive: true });
  }
  G.shotsFired++;
  audio.sfx("pulse");
}

function launchVolley() {
  if (!locks.length) return;
  const n = locks.length;
  audio.sfx("launch", n);
  locks.forEach((e, i) => {
    const from = ship.localToWorld(new THREE.Vector3(i % 2 ? 1.4 : -1.4, 0, -1));
    const color = [PAL.cyan, PAL.magenta, PAL.gold, 0x9dff6b][i % 4];
    const curve = new THREE.Group();
    const maxPts = 28;
    const pos = new Float32Array(maxPts * 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setDrawRange(0, 0);
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
    const line2 = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
    const head = glowSprite(color, 2.2, 1);
    const headCore = glowSprite(0xffffff, 0.9, 1);
    const beads = [];
    for (let b = 0; b < maxPts; b++) { const sp = glowSprite(color, 1.2, 0); curve.add(sp); beads.push(sp); }
    curve.add(line, line2, head, headCore);
    scene.add(curve);
    const side = (i % 2 ? 1 : -1) * (3 + (i % 3) * 1.5);
    missiles.push({ beads, group: curve, line, geo, head, headCore, target: e, from: from.clone(), t: 0, delay: i * 0.07, dur: 0.75, side, lift: 2 + (i % 3), color, hist: [], chainIdx: i, maxPts });
  });
  // chain scoring
  G.chain += n;
  G.chainTimer = 4;
  G.maxChain = Math.max(G.maxChain, n);
  if (!G.infNova && !save.cheat) G.nova = Math.min(100, G.nova + (n >= 4 ? n * 7 : n * 3));
  locks.forEach(e => { e.locked = false; });
  locks.length = 0;
  updateNovaHud();
}

function explode(pos, color, size = 1, chainIdx = 0) {
  audio.sfx("explode", chainIdx);
  const count = Math.floor(18 * size);
  for (let i = 0; i < count; i++) {
    const s = glowSprite(i % 3 === 0 ? 0xffffff : color, 0.5 + Math.random() * 0.6 * size, 1);
    s.position.copy(pos);
    scene.add(s);
    const v = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar((4 + Math.random() * 8) * size);
    particles.push({ s, v, life: 0.7 + Math.random() * 0.5, max: 1.2 });
  }
  // shock ring
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.position.copy(pos);
  scene.add(ring);
  fx.push({ m: ring, life: 0.6, max: 0.6, grow: 7 * size });
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(0.8, 0.9, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring2.position.copy(pos);
  scene.add(ring2);
  fx.push({ m: ring2, life: 0.45, max: 0.45, grow: 4.5 * size });
  const flash = glowSprite(color, 3 * size, 1); flash.position.copy(pos); scene.add(flash);
  fx.push({ m: flash, life: 0.3, max: 0.3, grow: 3 * size, sprite: true });
}

function novaBlast() {
  if (!(G.nova >= 100 || G.infNova || save.cheat)) return;
  if (!G.infNova && !save.cheat) G.nova = 0;
  audio.sfx("nova");
  G.flash = 1; G.shake = 0.6;
  const origin = ship.position.clone();
  const wave = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), new THREE.MeshBasicMaterial({ color: 0xff7ae8, transparent: true, opacity: 1, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  wave.position.copy(origin);
  scene.add(wave);
  fx.push({ m: wave, life: 1.2, max: 1.2, grow: 60 });
  const wave2 = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), new THREE.MeshBasicMaterial({ color: 0x6ff6ff, transparent: true, opacity: 1, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  wave2.position.copy(origin);
  scene.add(wave2);
  fx.push({ m: wave2, life: 1.0, max: 1.0, grow: 45 });
  let k = 0;
  for (const e of enemies) {
    if (!e.alive || e.z > 4) continue;
    setTimeout(() => { if (e.alive) damageEnemy(e, 99, k++); }, 150 + k * 60);
  }
  for (const o of orbs) { if (o.alive) { explode(o.group.position, o.color, 0.6); killOrb(o); } }
  if (G.boss) {
    for (const n of G.boss.nodes) if (n.alive) damageNode(n, 2);
  }
  showBanner("OVERDRIVE NOVA", "nova");
  updateNovaHud();
}

// ---------------- damage ----------------
function damageEnemy(e, dmg, chainIdx = 0) {
  if (!e.alive) return;
  e.hp -= dmg; e.hitFlash = 0.15;
  if (e.hp <= 0) {
    e.alive = false;
    const mult = 1 + Math.floor(G.chain / 4) * 0.5;
    const pts = Math.round(e.score * mult);
    G.score += pts;
    explode(e.group.position, e.color, e.type === "ring" ? 1.4 : 1, chainIdx);
    floatText(e.group.position, "+" + pts, e.color);
    scene.remove(e.group);
    const li = locks.indexOf(e); if (li >= 0) locks.splice(li, 1);
  } else {
    audio.sfx("orbpop");
  }
}
function damageNode(n, dmg) {
  if (!n.alive) return;
  n.hp -= dmg;
  if (n.hp <= 0) {
    n.alive = false;
    n.group.visible = false;
    G.score += 500 * (1 + Math.floor(G.chain / 4));
    explode(n.group.getWorldPosition(new THREE.Vector3()), 0xff5fe0, 1.8);
    floatText(n.group.getWorldPosition(new THREE.Vector3()), "+500", PAL.gold);
    G.boss.hp--;
    const li = locks.indexOf(n); if (li >= 0) locks.splice(li, 1);
    if (G.boss.hp <= 0) killBoss();
  } else {
    audio.sfx("orbpop");
    n.crystal.material.color.set(n.hp === 2 ? 0xff9bea : 0xffffff);
  }
}
function killBoss() {
  const b = G.boss; if (!b || b.dying) return;
  b.dying = 0.001;
  G.score += 5000;
  audio.sfx("clear");
}
function killOrb(o) { o.alive = false; scene.remove(o.group); }

function hurtPlayer(amount) {
  if (G.god || save.cheat) { G.shake = 0.2; return; }
  G.shield -= amount;
  G.shake = 0.5; G.flash = 0.5;
  G.chain = 0;
  audio.sfx("hit");
  if (G.shield <= 0) { G.shield = 0; endGame(false); }
}

// ---------------- projection helpers ----------------
const _v = new THREE.Vector3();
function worldToScreen(pos) {
  _v.copy(pos).project(camera);
  return { x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, z: _v.z };
}
function screenToWorld(sx, sy, z) {
  const ndc = new THREE.Vector3((sx / W) * 2 - 1, -(sy / H) * 2 + 1, 0.5);
  ndc.unproject(camera);
  const dir = ndc.sub(camera.position).normalize();
  const dist = (z - camera.position.z) / dir.z;
  return camera.position.clone().add(dir.multiplyScalar(dist));
}

// ---------------- floating text & banners ----------------
const floatLayer = $("#floats");
function floatText(pos, text, color) {
  const p = worldToScreen(pos);
  const el = document.createElement("div");
  el.className = "float-txt"; el.textContent = text;
  el.style.left = p.x + "px"; el.style.top = p.y + "px";
  el.style.color = "#" + new THREE.Color(color).getHexString();
  floatLayer.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
let bannerTimer = null;
function showBanner(text, cls = "", sub = "") {
  const b = $("#banner");
  b.innerHTML = `<div class="banner-main">${text}</div>${sub ? `<div class="banner-sub">${sub}</div>` : ""}`;
  b.className = "banner show " + cls;
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { b.className = "banner"; }, 2400);
}

// ---------------- HUD ----------------
function updateNovaHud() {
  const n = $("#nova-btn");
  const v = (G.infNova || save.cheat) ? 100 : G.nova;
  n.style.setProperty("--p", v + "%");
  n.classList.toggle("ready", v >= 100);
}
function updateHud() {
  $("#hud-score").textContent = String(Math.floor(G.score)).padStart(6, "0");
  $("#hud-shield-fill").style.width = G.shield + "%";
  $("#hud-shield-fill").classList.toggle("low", G.shield < 30);
  const c = $("#hud-chain");
  c.textContent = G.chain > 0 ? "×" + G.chain : "×0";
  c.classList.toggle("hot", G.chain >= 4);
  if (G.boss) {
    $("#boss-bar").classList.remove("hidden");
    $("#boss-fill").style.width = (G.boss.hp / G.boss.maxHp * 100) + "%";
  } else $("#boss-bar").classList.add("hidden");
  $("#hud-stage").textContent = G.endless ? `${t("wave")} ${G.wave}` : `${t("stageWord")} ${G.stage}`;
}

// ---------------- lock-on overlay (2D canvas for crisp reticle) ----------------
const ov = $("#overlay");
const octx = ov.getContext("2d");
function resizeOverlay() { ov.width = Math.floor(W * Math.min(devicePixelRatio, 2)); ov.height = Math.floor(H * Math.min(devicePixelRatio, 2)); }
const _ro = window.addEventListener("resize", resizeOverlay);

function lockables() {
  const list = [];
  for (const e of enemies) if (e.alive && e.z < 2 && e.z > -140) list.push(e);
  if (G.boss && !G.boss.dying) for (const n of G.boss.nodes) if (n.alive) list.push(n);
  for (const o of orbs) if (o.alive) list.push(o);
  return list;
}
function targetPos(o) { return o.group.getWorldPosition(new THREE.Vector3()); }
function targetRadiusPx(o) {
  const p = targetPos(o);
  const a = worldToScreen(p);
  const b = worldToScreen(p.clone().add(new THREE.Vector3(o.radius || 1.2, 0, 0)));
  return Math.max(26, Math.hypot(b.x - a.x, b.y - a.y) * 1.25);
}

function tryLock() {
  if (locks.length >= 8) return;
  for (const o of lockables()) {
    if (o.locked || locks.includes(o)) continue;
    const p = worldToScreen(targetPos(o));
    if (p.z > 1) continue;
    const d = Math.hypot(p.x - ret.x, p.y - ret.y);
    if (d < targetRadiusPx(o) + 14) {
      o.locked = true;
      locks.push(o);
      G.locksMade++;
      audio.sfx("lock", locks.length - 1);
      o.lockAnim = 0;
    }
  }
}

function drawOverlay(time) {
  const dpr = Math.min(devicePixelRatio, 2);
  octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  octx.clearRect(0, 0, W, H);
  if (G.mode !== "play" && G.mode !== "pause") return;

  // target brackets for lockable enemies (subtle)
  for (const o of lockables()) {
    const p = worldToScreen(targetPos(o));
    if (p.z > 1 || p.x < -40 || p.x > W + 40 || p.y < -40 || p.y > H + 40) continue;
    const r = targetRadiusPx(o);
    const locked = locks.includes(o);
    octx.save();
    octx.translate(p.x, p.y);
    if (locked) {
      const idx = locks.indexOf(o);
      o.lockAnim = Math.min(1, (o.lockAnim || 0) + 0.12);
      const k = 1 + (1 - o.lockAnim) * 0.8;
      octx.rotate(time * 0.0015);
      octx.strokeStyle = "#ff4fe0"; octx.lineWidth = 2.5;
      octx.shadowColor = "#ff4fe0"; octx.shadowBlur = 12;
      const rr = r * k;
      for (let i = 0; i < 4; i++) {
        octx.rotate(Math.PI / 2);
        octx.beginPath(); octx.arc(0, 0, rr, 0.25, Math.PI / 2 - 0.25); octx.stroke();
      }
      octx.rotate(-time * 0.0015);
      octx.fillStyle = "#fff"; octx.font = "700 12px Orbitron, sans-serif"; octx.textAlign = "center";
      octx.shadowColor = "#ff4fe0";
      octx.fillText(String(idx + 1), 0, -rr - 6);
    } else {
      octx.strokeStyle = "rgba(120,240,255,0.55)"; octx.lineWidth = 1.5;
      const s = r * 0.9, l = s * 0.35;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        octx.beginPath(); octx.moveTo(sx * s, sy * s - sy * l); octx.lineTo(sx * s, sy * s); octx.lineTo(sx * s - sx * l, sy * s); octx.stroke();
      }
    }
    octx.restore();
  }

  // laser sight lines from reticle to locked targets
  if (locks.length) {
    octx.save();
    octx.strokeStyle = "rgba(255,90,230,0.55)"; octx.lineWidth = 1.2; octx.setLineDash([4, 6]);
    for (const o of locks) {
      const p = worldToScreen(targetPos(o));
      octx.beginPath(); octx.moveTo(ret.x, ret.y); octx.lineTo(p.x, p.y); octx.stroke();
    }
    octx.restore();
  }

  // reticle
  if (ret.visible) {
    octx.save();
    octx.translate(ret.x, ret.y);
    const hot = locks.length > 0;
    const col = hot ? "#ff5fe6" : "#6ff6ff";
    octx.strokeStyle = col; octx.shadowColor = col; octx.shadowBlur = 14;
    octx.lineWidth = 2.5;
    octx.beginPath(); octx.arc(0, 0, 26, 0, Math.PI * 2); octx.stroke();
    octx.lineWidth = 1.2;
    octx.beginPath(); octx.arc(0, 0, 34, 0, Math.PI * 2); octx.stroke();
    // rotating ticks
    octx.save(); octx.rotate(time * 0.001);
    for (let i = 0; i < 8; i++) { octx.rotate(Math.PI / 4); octx.beginPath(); octx.moveTo(0, -34); octx.lineTo(0, -40); octx.stroke(); }
    octx.restore();
    octx.lineWidth = 2;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      octx.beginPath(); octx.moveTo(dx * 10, dy * 10); octx.lineTo(dx * 22, dy * 22); octx.stroke();
    }
    octx.fillStyle = "#fff"; octx.beginPath(); octx.arc(0, 0, 2.5, 0, Math.PI * 2); octx.fill();
    if (hot) {
      octx.fillStyle = "#fff"; octx.font = "800 14px Orbitron, sans-serif"; octx.textAlign = "center";
      octx.fillText(locks.length + "/8", 0, 56);
    }
    octx.restore();
  }
}

// ---------------- input ----------------
let pointer = null;
const TAP_MS = 220, TAP_DIST = 14;
function onDown(e) {
  if (G.mode !== "play") return;
  if (e.target.closest("button, input, a, .panel")) return;
  audio.init();
  const x = e.clientX, y = e.clientY;
  pointer = { id: e.pointerId, sx: x, sy: y, t: performance.now(), moved: false, ox: ret.x - x, oy: ret.y - y };
  ret.active = true; ret.visible = true;
  // if first touch, jump reticle near finger but above it
  if (!ret.placed) { ret.x = x; ret.y = y - 50; ret.placed = true; pointer.ox = 0; pointer.oy = -50; }
  ret.tx = x + pointer.ox; ret.ty = y + pointer.oy;
  try { canvas.setPointerCapture(e.pointerId); } catch {}
  e.preventDefault();
}
function onMove(e) {
  if (!pointer || e.pointerId !== pointer.id || G.mode !== "play") return;
  const dx = e.clientX - pointer.sx, dy = e.clientY - pointer.sy;
  if (Math.hypot(dx, dy) > TAP_DIST) pointer.moved = true;
  ret.tx = e.clientX + pointer.ox; ret.ty = e.clientY + pointer.oy;
  e.preventDefault();
}
function onUp(e) {
  if (!pointer || e.pointerId !== pointer.id) return;
  const dt = performance.now() - pointer.t;
  ret.active = false;
  if (G.mode === "play") {
    if (!pointer.moved && dt < TAP_MS && locks.length === 0) firePulse();
    else if (locks.length) launchVolley();
    else if (pointer.moved) { /* drag with no locks: nothing */ }
    else firePulse();
  }
  pointer = null;
}
canvas.addEventListener("pointerdown", onDown);
window.addEventListener("pointermove", onMove, { passive: false });
window.addEventListener("pointerup", onUp);
window.addEventListener("pointercancel", onUp);
document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("dblclick", (e) => e.preventDefault());

// ---------------- AR ----------------
const arVideo = $("#ar-video");
const arDim = $("#ar-dim");
let arOn = false;
let gyroOn = false;
const gyro = { x: 0, y: 0, tx: 0, ty: 0, base: null };

async function enableAR() {
  if (arOn) { disableAR(); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast(t("arDenied")); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    arVideo.srcObject = stream;
    arVideo.setAttribute("playsinline", ""); arVideo.muted = true;
    await arVideo.play().catch(() => {});
    arOn = true;
    document.body.classList.add("ar");
    backdrop.visible = false;
    applyDim();
    updateARButtons();
    toast(t("arStart"));
    if (save.gyro) enableGyro();
  } catch (err) {
    toast(t("arDenied"));
  }
}
function disableAR() {
  arOn = false;
  document.body.classList.remove("ar");
  backdrop.visible = true;
  const s = arVideo.srcObject; if (s) s.getTracks().forEach(tr => tr.stop());
  arVideo.srcObject = null;
  updateARButtons();
}
function applyDim() { arDim.style.opacity = arOn ? (save.dim / 100) : 0; }
function updateARButtons() {
  document.querySelectorAll(".ar-btn").forEach(b => {
    b.classList.toggle("on", arOn);
    b.querySelector(".ar-lbl").textContent = arOn ? t("arOn") : t("arSky");
  });
}
async function enableGyro() {
  try {
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      const r = await DeviceOrientationEvent.requestPermission();
      if (r !== "granted") return false;
    }
    if (!gyroOn) { window.addEventListener("deviceorientation", onOrient); gyroOn = true; }
    return true;
  } catch { return false; }
}
function disableGyro() { if (gyroOn) window.removeEventListener("deviceorientation", onOrient); gyroOn = false; gyro.tx = gyro.ty = 0; gyro.base = null; }
function onOrient(e) {
  if (e.beta == null) return;
  if (!gyro.base) gyro.base = { beta: e.beta, gamma: e.gamma || 0 };
  const landscape = W > H;
  let dx = ((e.gamma || 0) - gyro.base.gamma);
  let dy = (e.beta - gyro.base.beta);
  if (landscape) { const tmp = dx; dx = dy; dy = -tmp; }
  gyro.tx = THREE.MathUtils.clamp(dx / 35, -1, 1);
  gyro.ty = THREE.MathUtils.clamp(dy / 35, -1, 1);
}

let toastTimer = null;
function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
}

// ---------------- flow ----------------
function clearWorld() {
  for (const e of enemies) scene.remove(e.group);
  enemies.length = 0;
  for (const o of orbs) scene.remove(o.group);
  orbs.length = 0;
  for (const b of bolts) scene.remove(b.group);
  bolts.length = 0;
  for (const m of missiles) scene.remove(m.group);
  missiles.length = 0;
  for (const p of particles) scene.remove(p.s);
  particles.length = 0;
  for (const f of fx) scene.remove(f.m);
  fx.length = 0;
  for (const r of rings) scene.remove(r);
  rings.length = 0;
  if (G.boss) { scene.remove(G.boss.group); G.boss = null; }
  locks.length = 0;
  floatLayer.innerHTML = "";
}

function startStage(stage, endless = false) {
  clearWorld();
  Object.assign(G, { mode: "play", stage, endless, time: 0, stageTime: 0, score: 0, shield: 100, chain: 0, maxChain: 0, chainTimer: 0, nova: (save.cheat ? 100 : 0), locksMade: 0, shotsFired: 0, hits: 0, wave: 1, spawnIdx: 0, over: false, ended: false, shake: 0 });
  G.timeline = endless ? [] : buildTimeline(stage);
  endlessSpawnT = 1.5;
  planet.visible = stage === 2 && !arOn ? true : stage === 2;
  setStagePalette(endless ? 1 + Math.floor(Math.random() * 3) : stage);
  ret.x = W / 2; ret.y = H * 0.42; ret.tx = ret.x; ret.ty = ret.y; ret.visible = true; ret.placed = false;
  showScreen("hud");
  audio.init();
  audio.playBgm(stage === 3 && !endless ? "stage" : "stage");
  updateNovaHud(); updateHud();
  const hint = $("#hint");
  hint.textContent = t("hintDrag"); hint.classList.add("show");
  setTimeout(() => hint.classList.remove("show"), 5200);
  const names = { 1: t("s1"), 2: t("s2"), 3: t("s3") };
  showBanner(endless ? t("sE") : names[stage], "stage", endless ? "" : `${t("stageWord")} ${stage}`);
  for (let i = 0; i < 3; i++) spawnDecorRing(-60 - i * 50);
}

function setStagePalette(stage) {
  const u = skyMat.uniforms;
  if (stage === 1) {
    u.top.value.set(0x05021a); u.mid.value.set(0x2a0a4a); u.hor.value.set(0xff3f9a); u.nebA.value.set(0x7a2bff); u.nebB.value.set(0x00c8ff);
    gridFloor.material.uniforms.color.value.set(0xff3fd8); sun.position.x = 0; sunMat.uniforms.uTime.value = 0;
  } else if (stage === 2) {
    u.top.value.set(0x02061f); u.mid.value.set(0x0a1f55); u.hor.value.set(0xffb347); u.nebA.value.set(0x2b6bff); u.nebB.value.set(0xff7a3d);
    gridFloor.material.uniforms.color.value.set(0x3fd8ff);
  } else {
    u.top.value.set(0x02010c); u.mid.value.set(0x16063a); u.hor.value.set(0x8a3dff); u.nebA.value.set(0xff2bd6); u.nebB.value.set(0x3d5cff);
    gridFloor.material.uniforms.color.value.set(0x9b5cff);
  }
  planet.visible = stage === 2;
}

function endGame(won) {
  if (G.ended) return;
  G.ended = true;
  G.mode = "result";
  const key = G.endless ? "endless" : "s" + G.stage;
  const prev = G.endless ? save.endlessBest : (save.best[key] || 0);
  const newBest = G.score > prev;
  if (newBest) { if (G.endless) save.endlessBest = G.score; else save.best[key] = G.score; }
  if (won && !G.endless && G.stage < 3) save.unlocked = Math.max(save.unlocked, G.stage + 1);
  if (won && G.stage === 3) save.unlocked = 3;
  persist();
  audio.sfx(won ? "clear" : "over");
  const title = G.endless ? t("endlessOver") : won ? t("clear") : t("gameover");
  const rank = !won ? "—" : G.shield >= 90 && G.maxChain >= 6 ? "S" : G.shield >= 60 ? "A" : G.shield >= 30 ? "B" : "C";
  const acc = G.shotsFired + G.locksMade ? Math.round(((G.hits) / Math.max(1, G.shotsFired + G.locksMade)) * 100) : 0;
  const mm = Math.floor(G.stageTime / 60), ss = Math.floor(G.stageTime % 60);
  $("#result").innerHTML = `
    <div class="panel result-panel ${won ? "won" : "lost"}">
      <div class="res-title">${title}</div>
      <div class="res-rank">${rank}</div>
      <div class="res-score">${String(Math.floor(G.score)).padStart(6, "0")}</div>
      ${newBest ? `<div class="res-best">${t("newBest")}</div>` : ""}
      <div class="res-grid">
        <div><span>${t("maxChain")}</span><b>×${G.maxChain}</b></div>
        <div><span>${t("locks")}</span><b>${G.locksMade}</b></div>
        <div><span>${t("shield")}</span><b>${Math.round(G.shield)}%</b></div>
        <div><span>${t("time")}</span><b>${mm}:${String(ss).padStart(2, "0")}</b></div>
      </div>
      <div class="res-actions">
        ${won && !G.endless && G.stage < 3 ? `<button class="btn primary" data-act="next">${t("next")}</button>` : ""}
        <button class="btn" data-act="retry">${t("retry")}</button>
        <button class="btn ghost" data-act="title">${t("title")}</button>
      </div>
    </div>`;
  $("#result").classList.remove("hidden");
  $("#hud").classList.add("hidden");
  $("#result").querySelectorAll("button").forEach(b => b.onclick = () => {
    audio.sfx("tap");
    const a = b.dataset.act;
    $("#result").classList.add("hidden");
    if (a === "next") startStage(G.stage + 1);
    else if (a === "retry") startStage(G.stage, G.endless);
    else goTitle();
  });
}

function goTitle() {
  G.mode = "title";
  clearWorld();
  planet.visible = false;
  setStagePalette(1);
  showScreen("title");
  audio.playBgm("title");
  renderTitle();
}

function showScreen(name) {
  for (const id of ["title", "hud", "stages", "options", "how", "pause"]) $("#" + id).classList.add("hidden");
  if (name === "hud") $("#hud").classList.remove("hidden");
  else $("#" + name).classList.remove("hidden");
  if (name === "pause") $("#hud").classList.remove("hidden");
}

// ---------------- UI rendering ----------------
function renderTitle() {
  const el = $("#title");
  el.innerHTML = `
    <div class="title-top">
      <a class="icon-btn home-btn" href="../" aria-label="${t("home")}">⌂</a>
      <div class="title-top-right">
        <button class="icon-btn ar-btn ${arOn ? "on" : ""}" id="title-ar"><span class="ar-ico">📷</span><span class="ar-lbl">${arOn ? t("arOn") : t("arSky")}</span></button>
        <button class="icon-btn" id="title-lang">${lang === "ja" ? "EN" : "日本語"}</button>
      </div>
    </div>
    <div class="title-center">
      <div class="logo-wrap">
        <div class="logo-sun"></div>
        <h1 class="logo"><span>OUTER</span><span>SPACE</span><span class="jam">JAM</span></h1>
      </div>
      <div class="tagline">${t("tagline")}</div>
      <div class="menu">
        <button class="btn primary big" data-act="start">▶ ${t("start")}</button>
        <div class="menu-row">
          <button class="btn" data-act="stages">${t("stages")}</button>
          <button class="btn" data-act="endless">∞ ${t("endless")}</button>
        </div>
        <div class="menu-row">
          <button class="btn ghost" data-act="how">${t("how")}</button>
          <button class="btn ghost" data-act="options">⚙ ${t("options")}</button>
        </div>
      </div>
    </div>
    <div class="title-foot">LANZAGAMES · ${BUILD_VER}</div>`;
  el.querySelector("#title-ar").onclick = () => { audio.init(); enableAR(); };
  el.querySelector("#title-lang").onclick = () => { lang = lang === "ja" ? "en" : "ja"; localStorage.setItem("osj_lang", lang); audio.sfx("tap"); renderTitle(); };
  el.querySelectorAll("[data-act]").forEach(b => b.onclick = () => {
    audio.init(); audio.sfx("tap");
    const a = b.dataset.act;
    if (a === "start") { if (!save.seenHow) { renderHow(() => startStage(Math.min(save.unlocked, 3) === 3 && save.best.s3 ? 1 : 1)); } else startStage(1); }
    else if (a === "stages") renderStages();
    else if (a === "endless") startStage(1, true);
    else if (a === "how") renderHow();
    else if (a === "options") renderOptions();
  });
}

function renderHow(after) {
  showScreen("how");
  const el = $("#how");
  el.innerHTML = `
    <div class="panel how-panel">
      <div class="panel-title">${t("howTitle")}</div>
      <div class="how-list">
        <div><i class="how-ico">◎</i><span>${t("how1")}</span></div>
        <div><i class="how-ico">➤</i><span>${t("how2")}</span></div>
        <div><i class="how-ico">⋮</i><span>${t("how3")}</span></div>
        <div><i class="how-ico">✸</i><span>${t("how4")}</span></div>
        <div><i class="how-ico">📷</i><span>${t("how5")}</span></div>
      </div>
      <button class="btn primary" id="how-ok">${after ? t("gotIt") : t("back")}</button>
    </div>`;
  el.querySelector("#how-ok").onclick = () => {
    audio.sfx("tap");
    save.seenHow = true; persist();
    el.classList.add("hidden");
    if (after) after(); else { showScreen("title"); renderTitle(); }
  };
}

function renderStages() {
  showScreen("stages");
  const el = $("#stages");
  const unlocked = save.cheat ? 3 : save.unlocked;
  const rows = [1, 2, 3].map(n => {
    const locked = n > unlocked;
    return `<button class="stage-card s${n} ${locked ? "locked" : ""}" data-stage="${n}" ${locked ? "disabled" : ""}>
      <div class="stage-num">0${n}</div>
      <div class="stage-info"><div class="stage-name">${t("s" + n)}</div><div class="stage-desc">${t("s" + n + "d")}</div></div>
      <div class="stage-best">${locked ? "🔒 " + t("locked") : t("best") + "<br><b>" + String(save.best["s" + n] || 0).padStart(6, "0") + "</b>"}</div>
    </button>`;
  }).join("");
  el.innerHTML = `
    <div class="panel stages-panel">
      <div class="panel-title">${t("stageSel")}</div>
      ${rows}
      <button class="stage-card endless" data-stage="e">
        <div class="stage-num">∞</div>
        <div class="stage-info"><div class="stage-name">${t("sE")}</div><div class="stage-desc">${t("sEd")}</div></div>
        <div class="stage-best">${t("best")}<br><b>${String(save.endlessBest || 0).padStart(6, "0")}</b></div>
      </button>
      <button class="btn ghost" id="stages-back">${t("back")}</button>
    </div>`;
  el.querySelectorAll(".stage-card").forEach(b => b.onclick = () => {
    audio.sfx("tap");
    if (b.dataset.stage === "e") startStage(1, true); else startStage(+b.dataset.stage);
  });
  el.querySelector("#stages-back").onclick = () => { audio.sfx("tap"); showScreen("title"); renderTitle(); };
}

let resetArmed = false;
function renderOptions() {
  showScreen("options");
  const el = $("#options");
  const skinUnlocked = (k) => k === "cyan" || save.cheat || (k === "magenta" ? (save.best.s1 || 0) > 0 : (save.best.s3 || 0) > 0);
  el.innerHTML = `
    <div class="panel opt-panel">
      <div class="panel-title">${t("optionsTitle")}</div>
      <div class="opt-row"><span>${t("language")}</span><button class="btn small" id="o-lang">${lang === "ja" ? "日本語" : "English"}</button></div>
      <div class="opt-row"><span>${t("music")}</span><button class="btn small ${audio.bgmOn ? "on" : ""}" id="o-bgm">${audio.bgmOn ? t("on") : t("off")}</button></div>
      <div class="opt-row"><span>${t("sfx")}</span><button class="btn small ${audio.sfxOn ? "on" : ""}" id="o-sfx">${audio.sfxOn ? t("on") : t("off")}</button></div>
      <div class="opt-row"><span>${t("gyro")}</span><button class="btn small ${save.gyro ? "on" : ""}" id="o-gyro">${save.gyro ? t("on") : t("off")}</button></div>
      <div class="opt-row col"><span>${t("dimmer")} <b id="o-dim-v">${save.dim}%</b></span><input type="range" id="o-dim" min="0" max="50" step="1" value="${save.dim}"></div>
      <div class="opt-row col"><span>${t("skin")}</span><div class="skins">
        ${Object.keys(SKINS).map(k => `<button class="skin ${save.skin === k ? "sel" : ""} ${skinUnlocked(k) ? "" : "locked"}" data-skin="${k}"><i style="background:#${SKINS[k].body.toString(16).padStart(6, "0")}"></i>${skinUnlocked(k) ? t(SKINS[k].name) : "🔒"}</button>`).join("")}
      </div></div>
      <div class="opt-row col"><span>${t("cheatCode")}</span><div class="cheat-row"><input id="o-cheat" type="text" placeholder="${t("cheatPlaceholder")}" autocomplete="off" autocapitalize="characters"><button class="btn small" id="o-apply">${t("applyCode")}</button></div><div id="o-cheat-msg" class="cheat-msg">${save.cheat ? t("cheatOk") : ""}</div></div>
      <a class="btn ghost full" href="../">⌂ ${t("home")} (LANZAGAMES)</a>
      <button class="btn danger full" id="o-reset">${resetArmed ? t("resetConfirm") : t("resetSave")}</button>
      <div class="opt-ver">OUTER SPACE JAM · ${BUILD_VER}</div>
      <button class="btn primary full" id="o-back">${t("back")}</button>
    </div>`;
  el.querySelector("#o-lang").onclick = () => { lang = lang === "ja" ? "en" : "ja"; localStorage.setItem("osj_lang", lang); renderOptions(); };
  el.querySelector("#o-bgm").onclick = () => { audio.init(); audio.setBgm(!audio.bgmOn); renderOptions(); };
  el.querySelector("#o-sfx").onclick = () => { audio.setSfx(!audio.sfxOn); audio.sfx("tap"); renderOptions(); };
  el.querySelector("#o-gyro").onclick = async () => {
    if (!save.gyro) { const ok = await enableGyro(); save.gyro = ok || !(typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function"); }
    else { save.gyro = false; disableGyro(); }
    persist(); renderOptions();
  };
  el.querySelector("#o-dim").oninput = (e) => { save.dim = +e.target.value; $("#o-dim-v").textContent = save.dim + "%"; applyDim(); persist(); };
  el.querySelectorAll(".skin").forEach(b => b.onclick = () => {
    const k = b.dataset.skin; if (b.classList.contains("locked")) return;
    save.skin = k; persist(); buildShip(k); audio.sfx("tap"); renderOptions();
  });
  el.querySelector("#o-apply").onclick = () => {
    const v = (el.querySelector("#o-cheat").value || "").trim().toUpperCase();
    const msg = el.querySelector("#o-cheat-msg");
    if (v === "AMSABABY") { save.cheat = true; save.unlocked = 3; persist(); audio.sfx("clear"); msg.textContent = t("cheatOk"); msg.className = "cheat-msg ok"; setTimeout(renderOptions, 900); }
    else { audio.sfx("hit"); msg.textContent = t("cheatBad"); msg.className = "cheat-msg bad"; }
  };
  el.querySelector("#o-reset").onclick = () => {
    if (!resetArmed) { resetArmed = true; renderOptions(); }
    else { resetArmed = false; localStorage.removeItem(SAVE_KEY); save = defaults(); buildShip(save.skin); goTitle(); }
  };
  el.querySelector("#o-back").onclick = () => { audio.sfx("tap"); resetArmed = false; showScreen("title"); renderTitle(); };
}

function renderPause() {
  const el = $("#pause");
  el.innerHTML = `
    <div class="panel pause-panel">
      <div class="panel-title">${t("paused")}</div>
      <button class="btn primary full" data-act="resume">${t("resume")}</button>
      <button class="btn ar-btn full ${arOn ? "on" : ""}" data-act="ar"><span class="ar-ico">📷</span><span class="ar-lbl">${arOn ? t("arOn") : t("arSky")}</span></button>
      <label class="pause-dim">${t("dimmer")} <input type="range" min="0" max="50" value="${save.dim}" id="p-dim"></label>
      <button class="btn ghost full" data-act="quit">${t("quit")}</button>
    </div>`;
  el.querySelector('[data-act="resume"]').onclick = () => { G.mode = "play"; el.classList.add("hidden"); };
  el.querySelector('[data-act="ar"]').onclick = () => { enableAR().then(() => renderPause()); };
  el.querySelector("#p-dim").oninput = (e) => { save.dim = +e.target.value; applyDim(); persist(); };
  el.querySelector('[data-act="quit"]').onclick = () => { el.classList.add("hidden"); goTitle(); };
}

function renderHud() {
  $("#hud").innerHTML = `
    <div class="hud-top">
      <div class="hud-left">
        <div class="hud-stage" id="hud-stage"></div>
        <div class="hud-score" id="hud-score">000000</div>
        <div class="hud-shield"><span id="hud-shield-lbl">${t("shield")}</span><div class="bar"><div id="hud-shield-fill"></div></div></div>
      </div>
      <div class="hud-right">
        <button class="icon-btn ar-btn ${arOn ? "on" : ""}" id="hud-ar"><span class="ar-ico">📷</span><span class="ar-lbl">${arOn ? t("arOn") : t("arSky")}</span></button>
        <button class="icon-btn" id="hud-pause" aria-label="pause">❚❚</button>
      </div>
    </div>
    <div class="boss-bar hidden" id="boss-bar"><span>${t("bossName")}</span><div class="bar"><div id="boss-fill"></div></div></div>
    <div class="hud-bottom">
      <div class="hud-chain-box"><span>${t("combo")}</span><b id="hud-chain">×0</b></div>
      <button class="nova-btn" id="nova-btn"><span class="nova-fill"></span><span class="nova-lbl">${t("nova")}</span></button>
    </div>
    <div class="hint" id="hint"></div>`;
  $("#hud-ar").onclick = () => { audio.init(); enableAR(); };
  $("#hud-pause").onclick = () => { if (G.mode === "play") { G.mode = "pause"; pointer = null; ret.active = false; renderPause(); $("#pause").classList.remove("hidden"); } };
  $("#nova-btn").onclick = () => { if (G.mode === "play") novaBlast(); };
}

// ---------------- update ----------------
let decorT = 0;
function update(dt, time) {
  const speed = 22; // world scroll speed
  skyMat.uniforms.uTime.value = time * 0.001;
  sunMat.uniforms.uTime.value = time * 0.001;

  // grid scroll
  gridFloor.position.z = (gridFloor.position.z + speed * dt) % 10;
  gridCeil.position.z = (gridCeil.position.z + speed * dt) % 10;
  stars.rotation.z += dt * 0.005;

  // streaks
  for (let i = 0; i < streakCount; i++) {
    const s = streaks[i];
    s.z += speed * 1.6 * dt;
    if (s.z > 12) { s.z = -160; s.x = (Math.random() - 0.5) * 70; s.y = (Math.random() - 0.5) * 50; }
    streakPos[i * 6] = s.x; streakPos[i * 6 + 1] = s.y; streakPos[i * 6 + 2] = s.z;
    streakPos[i * 6 + 3] = s.x; streakPos[i * 6 + 4] = s.y; streakPos[i * 6 + 5] = s.z - s.l;
  }
  streakGeo.attributes.position.needsUpdate = true;
  streakLines.material.opacity = arOn ? 0.18 : 0.35;

  // decor rings
  decorT -= dt;
  if (decorT <= 0 && G.mode !== "result") { decorT = 3.2; spawnDecorRing(); }
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i];
    r.position.z += speed * dt;
    r.rotation.z += r.userData.spin * dt;
    if (r.position.z > 14) { scene.remove(r); rings.splice(i, 1); }
  }

  // reticle smoothing
  ret.x += (ret.tx - ret.x) * Math.min(1, dt * 18);
  ret.y += (ret.ty - ret.y) * Math.min(1, dt * 18);
  ret.x = THREE.MathUtils.clamp(ret.x, 20, W - 20);
  ret.y = THREE.MathUtils.clamp(ret.y, 70, H - 40);

  // gyro parallax
  gyro.x += (gyro.tx - gyro.x) * Math.min(1, dt * 3);
  gyro.y += (gyro.ty - gyro.y) * Math.min(1, dt * 3);

  // ship follows reticle
  const nx = (ret.x / W - 0.5) * 2, ny = (ret.y / H - 0.5) * 2;
  const aspect = W / H;
  const targetX = nx * (aspect < 1 ? 3.2 : 6.5);
  const targetY = -ny * 3.2 - 1.4;
  const px = ship.position.x;
  ship.position.x += (targetX - ship.position.x) * Math.min(1, dt * 3.2);
  ship.position.y += (targetY - ship.position.y) * Math.min(1, dt * 3.2);
  ship.position.y += Math.sin(time * 0.0016) * 0.004;
  const vx = (ship.position.x - px) / Math.max(dt, 0.001);
  const body = ship.userData.body;
  body.rotation.z += (THREE.MathUtils.clamp(-vx * 0.08, -0.7, 0.7) - body.rotation.z) * Math.min(1, dt * 4);
  body.rotation.y += (THREE.MathUtils.clamp(-vx * 0.03, -0.4, 0.4) - body.rotation.y) * Math.min(1, dt * 4);
  body.rotation.x = Math.sin(time * 0.0012) * 0.04;
  shipParts.wings.forEach((w, i) => { w.rotation.z = Math.sin(time * 0.0022 + i) * 0.08 * (i ? -1 : 1); });
  if (ship.userData.neck) ship.userData.neck.rotation.x = Math.sin(time * 0.0018) * 0.06;
  shipParts.glow.forEach((g, i) => { const k = 1.4 + Math.sin(time * 0.02 + i) * 0.25; g.scale.set(k, k, 1); });

  // engine trail
  for (let i = 0; i < trailCount; i++) {
    const tr = trailData[i];
    tr.life -= dt;
    if (tr.life <= 0) {
      tr.life = 0.35 + Math.random() * 0.25;
      const wp = ship.localToWorld(new THREE.Vector3(tr.side, -0.08, 1.9));
      tr.x = wp.x; tr.y = wp.y; tr.z = wp.z;
    }
    tr.z += 16 * dt;
    trailPos[i * 6] = tr.x; trailPos[i * 6 + 1] = tr.y; trailPos[i * 6 + 2] = tr.z;
    trailPos[i * 6 + 3] = tr.x; trailPos[i * 6 + 4] = tr.y; trailPos[i * 6 + 5] = tr.z - 1.2 * (tr.life / 0.5);
  }
  trailGeo.attributes.position.needsUpdate = true;
  trailPts.visible = ship.visible;

  // hide the dragon on menu screens so it never covers the logo
  ship.visible = !(G.mode === "title");
  trailPts.visible = ship.visible;

  // camera
  const camX = ship.position.x * 0.25 + gyro.x * 2.2;
  const camY = 0.6 + ship.position.y * 0.12 + gyro.y * 1.8;
  camera.position.x += (camX - camera.position.x) * Math.min(1, dt * 3);
  camera.position.y += (camY - camera.position.y) * Math.min(1, dt * 3);
  if (G.shake > 0) {
    G.shake -= dt;
    camera.position.x += (Math.random() - 0.5) * G.shake * 0.6;
    camera.position.y += (Math.random() - 0.5) * G.shake * 0.6;
  }
  camera.lookAt(camera.position.x * 0.6 + gyro.x * 3, 0.4 + gyro.y * 3, -20);
  camera.rotation.z = -body.rotation.z * 0.15;

  if (G.mode !== "play") {
    // idle: enemies none; title ambience
    updateFx(dt);
    return;
  }

  G.time += dt; G.stageTime += dt;

  // timeline spawns
  if (!G.endless) {
    const tl = G.timeline;
    while (G.spawnIdx < tl.length && tl[G.spawnIdx].time <= G.stageTime) {
      const s = tl[G.spawnIdx++];
      spawnEnemy(s.type, s.x, s.y, s.opts);
    }
    if (G.stage === 3 && tl.bossAt && !G.boss && !G.bossDone && G.stageTime >= tl.bossAt) spawnBoss();
    if (G.stage !== 3 && G.stageTime > tl.duration && enemies.length === 0 && missiles.length === 0) endGame(true);
    if (G.stage === 3 && G.bossDone && !G.boss && missiles.length === 0) {
      G.bossClearT = (G.bossClearT || 0) + dt;
      if (G.bossClearT > 2.5) endGame(true);
    }
  } else endlessSpawn(dt);

  // chain timer
  if (G.chainTimer > 0) { G.chainTimer -= dt; if (G.chainTimer <= 0) G.chain = 0; }

  // lock while dragging
  if (ret.active) tryLock();

  // enemies
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (!e.alive) { enemies.splice(i, 1); continue; }
    e.t += dt;
    e.z += e.speed * dt;
    let x = e.baseX, y = e.baseY;
    if (e.motion === "drift") { x += Math.sin(e.t * e.freq) * e.amp; y += Math.cos(e.t * e.freq * 0.7) * e.amp * 0.4; }
    else if (e.motion === "wave") { x += Math.sin(e.t * 0.9) * 3.5; y += Math.sin(e.t * 1.8) * 1.2; e.group.rotation.z = Math.cos(e.t * 0.9) * 0.35; }
    else if (e.motion === "swoop") { x += Math.sin(e.t * 1.2) * 4; y += Math.sin(e.t * 0.6) * 2; }
    else if (e.motion === "fall") { y -= e.t * 0.4; x += Math.sin(e.t) * 1.0; }
    e.x = x; e.y = y;
    e.group.position.set(x, y, e.z);
    const ud = e.group.userData;
    if (e.type === "diamond") { e.group.rotation.y += dt * 0.8; if (ud.orbit) ud.orbit.rotation.z += dt * 1.5; }
    if (e.type === "ring") { if (ud.orbit) ud.orbit.rotation.z += dt * 1.2; if (ud.orbit2) ud.orbit2.rotation.z -= dt * 0.8; e.group.rotation.z += dt * 0.3; }
    if (e.type === "comet") e.group.rotation.z += dt * 1.4, e.group.rotation.x += dt * 0.7;
    if (e.type === "turret") { e.group.rotation.y += dt * 0.6; }
    if (e.type === "meteor") { e.group.rotation.x += dt * 0.9; e.group.rotation.y += dt * 0.6; }
    if (e.hitFlash > 0) e.hitFlash -= dt;

    // fire orbs
    if (e.fireT < 90 && e.z > -90 && e.z < -25) {
      e.fireT -= dt;
      if (e.fireT <= 0) {
        e.fireT = e.type === "turret" ? 4.2 : 6.5;
        spawnOrb(e.group.position.clone(), ship.position.clone().add(new THREE.Vector3(0, 0, 0)), 6.5 + Math.random() * 1.5, e.type === "turret" ? PAL.lime : PAL.orange);
      }
    }
    // passed player
    if (e.z > 8) {
      e.alive = false; scene.remove(e.group);
      const li = locks.indexOf(e); if (li >= 0) { locks.splice(li, 1); }
      enemies.splice(i, 1);
    }
  }

  // boss
  if (G.boss) updateBoss(dt, time);

  // orbs
  for (let i = orbs.length - 1; i >= 0; i--) {
    const o = orbs[i];
    if (!o.alive) { orbs.splice(i, 1); continue; }
    o.group.position.addScaledVector(o.vel, dt);
    o.halo.rotation.x += dt * 2; o.halo.rotation.y += dt * 1.5;
    const p = o.group.position;
    if (p.z > ship.position.z - 0.8) {
      const d = p.distanceTo(ship.position);
      if (d < 2.2) { hurtPlayer(12); explode(p, o.color, 0.8); }
      killOrb(o); orbs.splice(i, 1); continue;
    }
    if (p.z > 14) { killOrb(o); orbs.splice(i, 1); }
  }

  // bolts
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    b.group.position.addScaledVector(b.vel, dt);
    const p = b.group.position;
    let hit = false;
    for (const o of orbs) {
      if (o.alive && p.distanceTo(o.group.position) < 1.3) { explode(o.group.position, o.color, 0.6); killOrb(o); G.score += 50; floatText(o.group.position, "+50", PAL.gold); audio.sfx("orbpop"); hit = true; G.hits++; break; }
    }
    if (!hit) for (const e of enemies) {
      if (e.alive && p.distanceTo(e.group.position) < e.radius + 0.5) { damageEnemy(e, 1); hit = true; G.hits++; break; }
    }
    if (!hit && G.boss && !G.boss.dying) for (const n of G.boss.nodes) {
      if (n.alive && p.distanceTo(n.group.getWorldPosition(new THREE.Vector3())) < 1.6) { damageNode(n, 1); hit = true; G.hits++; break; }
    }
    if (hit || p.z < -170) { scene.remove(b.group); bolts.splice(i, 1); }
  }

  // missiles
  for (let i = missiles.length - 1; i >= 0; i--) {
    const m = missiles[i];
    if (m.delay > 0) { m.delay -= dt; m.group.visible = false; continue; }
    m.group.visible = true;
    m.t += dt / m.dur;
    const tgtAlive = m.target.alive !== false && (m.target.boss ? m.target.alive : m.target.alive);
    const tp = m.target.group ? targetPos(m.target) : m.from;
    const k = Math.min(1, m.t);
    const ease = k * k * (3 - 2 * k);
    // quadratic bezier with side control
    const ctrl = m.from.clone().lerp(tp, 0.5).add(new THREE.Vector3(m.side, m.lift, 0));
    const p = bez(m.from, ctrl, tp, ease);
    m.hist.push(p.clone());
    if (m.hist.length > m.maxPts) m.hist.shift();
    const arr = m.geo.attributes.position.array;
    m.hist.forEach((h, j) => { arr[j * 3] = h.x; arr[j * 3 + 1] = h.y; arr[j * 3 + 2] = h.z; });
    m.geo.attributes.position.needsUpdate = true;
    m.geo.setDrawRange(0, m.hist.length);
    m.head.position.copy(p); m.headCore.position.copy(p);
    if (m.beads) m.beads.forEach((sp, j) => {
      if (j < m.hist.length) { sp.position.copy(m.hist[j]); const f = (j + 1) / m.hist.length; sp.material.opacity = 0.25 + 0.7 * f; const sc = 0.5 + 1.3 * f; sp.scale.set(sc, sc, 1); }
      else sp.material.opacity = 0;
    });
    if (k >= 1) {
      const tg = m.target;
      if (tg.alive) {
        if (tg.boss) damageNode(tg, 2);
        else if (tg.vel) { explode(tg.group.position, tg.color, 0.6); killOrb(tg); G.score += 50; }
        else damageEnemy(tg, tg.maxHp >= 3 ? 2 : tg.maxHp, m.chainIdx);
        G.hits++;
      }
      scene.remove(m.group);
      missiles.splice(i, 1);
    }
  }

  updateFx(dt);
  updateHud();
}

function bez(a, b, c, t) {
  const u = 1 - t;
  return new THREE.Vector3(
    u * u * a.x + 2 * u * t * b.x + t * t * c.x,
    u * u * a.y + 2 * u * t * b.y + t * t * c.y,
    u * u * a.z + 2 * u * t * b.z + t * t * c.z);
}

function updateFx(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.s.position.addScaledVector(p.v, dt);
    p.v.multiplyScalar(1 - dt * 1.5);
    p.s.material.opacity = Math.max(0, p.life / p.max);
    if (p.life <= 0) { scene.remove(p.s); particles.splice(i, 1); }
  }
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i];
    f.life -= dt;
    const k = 1 - f.life / f.max;
    const s = 1 + k * f.grow;
    f.m.scale.set(s, s, s);
    if (!f.sprite) { f.m.lookAt(camera.position); }
    f.m.material.opacity = Math.max(0, 1 - k);
    if (f.life <= 0) { scene.remove(f.m); fx.splice(i, 1); }
  }
  if (G.flash > 0) {
    G.flash -= dt * 2;
    $("#flash").style.opacity = Math.max(0, G.flash) * 0.6;
  }
}

function spawnBoss() {
  G.boss = makeLeviathan();
  G.boss.group.position.set(0, 3, -120);
  G.boss.group.scale.setScalar(0.9);
  audio.sfx("boss");
  audio.playBgm("boss");
  showBanner(t("bossWarn"), "warn", t("bossIn"));
}
function updateBoss(dt, time) {
  const b = G.boss;
  b.t += dt;
  if (b.dying) {
    b.dying += dt;
    if (Math.random() < 0.3) {
      const p = b.group.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 20));
      explode(p, [PAL.magenta, PAL.cyan, PAL.gold][Math.floor(Math.random() * 3)], 1.6);
    }
    b.group.rotation.z += dt * 0.4;
    b.group.position.y -= dt * 1.5;
    if (b.dying > 3) { scene.remove(b.group); G.boss = null; G.bossDone = true; G.bossClearT = 0; }
    return;
  }
  // approach then cruise
  const cruiseZ = -34;
  if (b.group.position.z < cruiseZ) b.group.position.z += 16 * dt;
  b.group.position.x = Math.sin(b.t * 0.25) * 6;
  b.group.position.y = 3 + Math.sin(b.t * 0.4) * 1.5;
  b.group.rotation.y = Math.sin(b.t * 0.2) * 0.18;
  b.inner.rotation.z = Math.sin(b.t * 0.5) * 0.05;
  b.inner.position.y = Math.sin(b.t * 0.7) * 0.5;
  b.group.rotation.z = Math.sin(b.t * 0.3) * 0.08;
  // body undulation
  b.group.rotation.z = Math.sin(b.t * 0.35) * 0.06;
  b.nodes.forEach((n, i) => {
    if (!n.alive) return;
    n.crystal.rotation.y += dt * 1.2;
    n.halo.rotation.z += dt;
    n.halo.rotation.x = Math.sin(time * 0.001 + i) * 0.8;
    const k = 1 + Math.sin(time * 0.004 + i) * 0.08;
    n.group.scale.setScalar(k);
  });
  if (b.group.position.z >= cruiseZ - 5) {
    b.fireT -= dt;
    if (b.fireT <= 0) {
      b.fireT = 3.6;
      const from = b.group.position.clone().add(new THREE.Vector3(8, -1.5, 2));
      spawnOrb(from, ship.position.clone(), 6, PAL.magenta);
      if (b.hp <= 3) spawnOrb(from.clone().add(new THREE.Vector3(3, 0, 0)), ship.position.clone().add(new THREE.Vector3(-1.5, 0, 0)), 6.5, PAL.violet);
    }
  }
}

// ---------------- main loop ----------------
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (G.mode === "pause") dt = 0;
  update(dt, now);
  renderer.render(scene, camera);
  drawOverlay(now);
}
resize(); resizeOverlay();
renderHud();
goTitle();
requestAnimationFrame(loop);

// ---------------- update check ----------------
async function checkUpdate() {
  try {
    const r = await fetch("version.json?ts=" + Date.now());
    if (!r.ok) return;
    const d = await r.json();
    if (d && d.build && d.build !== BUILD_VER) {
      const b = $("#update-banner");
      b.textContent = t("updateBanner");
      b.classList.remove("hidden");
      b.onclick = () => location.reload();
    }
  } catch {}
}
checkUpdate();
setInterval(checkUpdate, 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { checkUpdate(); if (audio.ctx && audio.ctx.state === "suspended") audio.ctx.resume(); } });

// QA hooks
window.__osj = {
  G, startStage, endGame, novaBlast, enableAR, spawnBoss,
  get locks() { return locks; }, enemies, orbs,
  setRet(x, y) { ret.x = ret.tx = x; ret.y = ret.ty = y; ret.visible = true; },
  lockAll() { ret.active = true; tryLock(); ret.active = false; },
  lockVisible(n = 5) {
    const list = lockables().filter(o => { const p = worldToScreen(targetPos(o)); return p.z < 1 && p.x > 20 && p.x < W - 20 && p.y > 80 && p.y < H - 120; });
    for (const o of list.slice(0, n)) {
      const p = worldToScreen(targetPos(o));
      ret.x = ret.tx = p.x; ret.y = ret.ty = p.y; ret.visible = true;
      tryLock();
    }
  },
  launchVolley,
  previewAR(on) {
    arOn = on; document.body.classList.toggle("ar", on); backdrop.visible = !on; applyDim(); updateARButtons();
    if (on) { document.body.style.background = "radial-gradient(ellipse at 50% 20%, #1b2447 0%, #0a1028 45%, #03050d 100%)"; }
    else document.body.style.background = "";
  },
  forceBoss() { if (!G.boss) { G.bossDone = false; spawnBoss(); G.boss.group.position.z = -36; } },
  skipTo(sec) { G.stageTime = sec; },
};
