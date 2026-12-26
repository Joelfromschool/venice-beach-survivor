import * as THREE from '../vendor/three.module.js';
import { STR, DIALOGUE } from './i18n.js?v=2.0.0';
import { AudioEngine, playVictory } from './audio.js?v=2.0.0';
import { MAKERS, animateChar, M, EM, mesh, box, cyl, sph, } from './models.js?v=2.0.0';
import { buildStation, buildGate, buildHall, buildCatwalk, buildBattleArena, makeChest, makeMateria, makeSavePoint, makeBomb, steamPuff } from './world.js?v=2.0.0';

const BUILD_VER = 'v2.0.0';
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const SAVE_KEY = 'lanza_vii_save_v1';
const OPT_KEY = 'lanza_vii_opts_v1';

const audio = new AudioEngine();
let lang = localStorage.getItem('lv7_lang') || 'en';
const t = (k) => STR[lang][k] ?? STR.en[k] ?? k;
const nm = (id) => STR[lang].names[id] || id;
const JA = () => lang === 'ja';

// ---------------- renderer ----------------
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 300);
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = camera.aspect < 0.8 ? 58 : camera.aspect < 1.2 ? 50 : 42;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

// ---------------- state ----------------
const opts = Object.assign({ atb: 'wait', speed: 1, cheat: false }, JSON.parse(localStorage.getItem(OPT_KEY) || '{}'));
function saveOpts() { localStorage.setItem(OPT_KEY, JSON.stringify(opts)); }

function newParty() {
  return {
    asmon: { id: 'asmon', lv: 7, hp: 340, maxhp: 340, mp: 34, maxmp: 34, atk: 32, mag: 16, limit: 0, materia: ['lightning'] },
    pinco: { id: 'pinco', lv: 6, hp: 310, maxhp: 310, mp: 30, maxmp: 30, atk: 28, mag: 15, limit: 0, materia: ['fire'] },
    pooh: { id: 'pooh', lv: 6, hp: 380, maxhp: 380, mp: 26, maxmp: 26, atk: 27, mag: 14, limit: 0, materia: [] },
    kaise: { id: 'kaise', lv: 6, hp: 260, maxhp: 260, mp: 52, maxmp: 52, atk: 20, mag: 26, limit: 0, materia: [] },
  };
}
function newState() {
  return { scene: 'station', flags: {}, party: newParty(), items: { potion: 3, ether: 1 }, gil: 0, exp: 0, ap: 0,
    battlesWon: 0, damageTaken: 0, startTime: Date.now(), escape: false, escapeLeft: 180, materiaOwned: ['lightning', 'fire'] };
}
let S = newState();
let mode = 'title';
let hasSave = !!localStorage.getItem(SAVE_KEY);

// ---------------- scene management ----------------
let field = null;
let fieldChars = {};
let player = null;
const followers = [];
let sceneRoot = new THREE.Scene();
const steamSprites = [];

function clearScene() { sceneRoot = new THREE.Scene(); steamSprites.length = 0; }
function addSteam(positions) {
  for (const p of positions || []) {
    for (let i = 0; i < 4; i++) {
      const s = steamPuff(); s.position.copy(p); s.userData = { base: p.clone(), life: Math.random(), size: 0.8 + Math.random() * 0.6 };
      s.scale.setScalar(0.5); sceneRoot.add(s); steamSprites.push(s);
    }
  }
}
function updateSteam(dt) {
  for (const s of steamSprites) {
    s.userData.life += dt * 0.35; if (s.userData.life > 1) s.userData.life -= 1;
    const l = s.userData.life; s.position.set(s.userData.base.x + Math.sin(l * 9 + s.id) * 0.3, s.userData.base.y + l * 3.2, s.userData.base.z);
    s.scale.setScalar(s.userData.size * (0.5 + l * 1.6)); s.material.opacity = 0.5 * (1 - l);
  }
}

const SCENE_BUILDERS = { station: buildStation, gate: buildGate, hall: buildHall, catwalk: () => buildCatwalk(false), core: () => buildCatwalk(true) };

function sceneContent(id) {
  const f = S.flags;
  const C = { npcs: [], exits: [], inter: [], triggers: [] };
  if (id === 'station') {
    if (!f.stationTalk && !S.escape) {
      C.npcs.push({ id: 'pinco', x: 1.2, z: 0.2, face: Math.PI }, { id: 'pooh', x: 2.8, z: -0.6, face: Math.PI }, { id: 'bean', x: -0.4, z: 1.0, face: 0.6 }, { id: 'kaise', x: 4.2, z: 0.6, face: -2.4 });
    } else {
      C.npcs.push({ id: 'bean', x: 8.6, z: 2.4, face: -1.2 }, { id: 'kaise', x: 6.8, z: 2.8, face: 3.14 });
    }
    if (!f.chestPotion) C.inter.push({ type: 'chest', id: 'chestPotion', x: -9.5, z: 3.0 });
    if (S.escape) C.exits.push({ to: 'finish', x: 0, z: -3.3 });
    else C.exits.push({ to: 'gate', x: 10.5, z: 3.6, spawn: { x: 0, z: 6.4 }, hidden: !f.guardsBeaten });
  } else if (id === 'gate') {
    if (!S.escape) C.npcs.push({ id: 'pinco', x: 1.6, z: -4.8, face: Math.PI }, { id: 'pooh', x: 3.4, z: -5.2, face: -2.6 }, { id: 'kaise', x: -2.2, z: -4.6, face: 2.6 }, { id: 'bean', x: -3.6, z: -3.0, face: 2.2 });
    else C.npcs.push({ id: 'kaise', x: -2.2, z: 3.0, face: 0 });
    C.exits.push({ to: 'station', x: 0, z: 8.4, spawn: { x: 9.2, z: 2.4 } });
    C.exits.push({ to: 'hall', x: 0, z: -6.6, spawn: { x: 0, z: 12.5 }, locked: !f.gateOpen });
    C.inter.push({ type: 'terminal', id: 'gateTerm', x: 3.6, z: -6.0 });
  } else if (id === 'hall') {
    if (!f.hallBanter && !S.escape) C.triggers.push({ id: 'hallBanter', z: 6 });
    if (!f.hallFight && !S.escape) C.triggers.push({ id: 'hallFight', z: 2.5 });
    C.exits.push({ to: 'gate', x: 0, z: 13.8, spawn: { x: 0, z: -5.2 } });
    C.exits.push({ to: 'catwalk', x: 0, z: -13.6, elevator: true, spawn: { x: 0, z: 10.2 }, locked: !f.hallFight && !S.escape });
    if (S.escape) C.npcs.push({ id: 'bean', x: 2.2, z: 10.5, face: 3.14 });
  } else if (id === 'catwalk') {
    if (!f.catwalkIntro) C.triggers.push({ id: 'catwalkIntro', z: 8 });
    C.inter.push({ type: 'save', id: 'save', x: -1.2, z: 2.0 });
    if (!f.materiaBolt) C.inter.push({ type: 'materia', id: 'materiaBolt', mat: 'lightning', x: 7.6, z: -9.0 });
    if (!f.materiaRestore) C.inter.push({ type: 'materia', id: 'materiaRestore', mat: 'restore', x: 1.2, z: -6.0 });
    C.exits.push({ to: 'hall', x: 0, z: 12.5, elevator: true, spawn: { x: 0, z: -12.2 } });
    C.exits.push({ to: 'core', x: 8.8, z: -9.0, spawn: { x: 0, z: 11.2 } });
    if (!S.escape && f.catwalkIntro && !f.catwalkFight) C.triggers.push({ id: 'catwalkFight', x: 4, z: -9 });
  } else if (id === 'core') {
    C.exits.push({ to: 'catwalk', x: 0, z: 13.4, spawn: { x: 7.2, z: -9.0 } });
    if (!f.bombSet) C.inter.push({ type: 'bombspot', id: 'bombspot', x: 0, z: -2.6 });
    if (!f.chestEther) C.inter.push({ type: 'chest', id: 'chestEther', x: -5.6, z: -1.0, item: 'ether' });
  }
  return C;
}

function loadField(id, spawn) {
  clearScene(); camera.clearViewOffset(); resize();
  S.scene = id;
  field = SCENE_BUILDERS[id]();
  sceneRoot.add(field.group);
  sceneRoot.fog = new THREE.Fog(field.fog[0], field.fog[1], field.fog[2]);
  sceneRoot.background = new THREE.Color(field.fog[0]);
  addSteam(field.steam);
  field.content = sceneContent(id);
  if (field.lasers) field.lasers.visible = id === 'gate' ? !S.flags.gateOpen : !(S.flags.hallFight || S.escape);
  if (id === 'gate' && field.door && S.flags.gateOpen) field.door.position.y = 4.6;
  fieldChars = {};
  for (const n of field.content.npcs) {
    const o = MAKERS[n.id](); o.position.set(n.x, 0, n.z); o.rotation.y = n.face || 0; o.userData.npc = n;
    o.scale.setScalar(1.3); sceneRoot.add(o); fieldChars[n.id] = o;
  }
  for (const it of field.content.inter) {
    let o;
    if (it.type === 'chest') o = makeChest(false);
    else if (it.type === 'materia') o = makeMateria(it.mat === 'restore' ? 0x66ff99 : 0xffee55);
    else if (it.type === 'save') o = makeSavePoint();
    else if (it.type === 'bombspot') { o = new THREE.Group(); const r = mesh(new THREE.TorusGeometry(0.7, 0.06, 6, 20), EM(0xffcc44, 0xffaa22, 1), 0, 0.05, 0, o); r.rotation.x = Math.PI / 2; }
    if (o) { o.position.x = it.x; o.position.z = it.z; if (it.type === 'materia') o.userData.float = true; sceneRoot.add(o); it.obj = o; }
  }
  if (id === 'core' && S.flags.bombSet) { const b = makeBomb(); b.position.set(0, 0, -3.6); sceneRoot.add(b); field.bomb = b; }
  exitGrace = 0.8;
  player = MAKERS.asmon(); player.scale.setScalar(1.3); sceneRoot.add(player);
  const sp = spawn || field.spawn; player.position.set(sp.x, 0, sp.z);
  let yaw = Math.PI; // default: looking up-screen into the area
  const door = field.content.exits.find((e) => Math.hypot(e.x - player.position.x, e.z - player.position.z) < 3.2);
  if (door) yaw = Math.atan2(player.position.x - door.x, player.position.z - door.z);
  player.rotation.y = yaw;
  const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), side = new THREE.Vector3(fwd.z, 0, -fwd.x);
  followers.length = 0;
  if (S.flags.stationTalk) {
    ['pinco', 'pooh'].forEach((fid, i) => {
      const fo = MAKERS[fid](); fo.scale.setScalar(1.3);
      fo.position.copy(player.position).addScaledVector(side, i ? 0.85 : -0.85).addScaledVector(fwd, -0.8 - i * 0.3);
      fo.rotation.y = yaw; sceneRoot.add(fo); followers.push({ obj: fo, id: fid });
    });
  }
  trail = []; for (let i = 30; i >= 0; i--) trail.push(player.position.clone().addScaledVector(fwd, -i * 0.3));
  path = []; pendingInteract = null;
  camTarget.copy(player.position);
  if (S.escape) { const l = new THREE.PointLight(0xff2020, 60, 30); l.position.set(0, 5, 0); field.alarmLight = l; field.group.add(l); }
  $('scene-label').textContent = t('scenes')[id];
  $('scene-label').classList.toggle('hidden', mode !== 'field');
  document.body.classList.toggle('alarm', !!S.escape);
  $('timer').classList.toggle('hidden', !S.escape);
}

let trail = [];

// ---------------- walkability ----------------
function walkable(x, z) {
  if (!field) return false;
  for (const w of field.walk) {
    if (w.circle) { if (Math.hypot(x - w.circle.x, z - w.circle.z) <= w.circle.r) return true; }
    else if (x >= w.x1 && x <= w.x2 && z >= w.z1 && z <= w.z2) return true;
  }
  return false;
}
function nearestWalkable(x, z) {
  if (walkable(x, z)) return { x, z };
  for (let r = 0.2; r < 8; r += 0.2) for (let a = 0; a < 24; a++) {
    const px = x + Math.cos(a / 24 * Math.PI * 2) * r, pz = z + Math.sin(a / 24 * Math.PI * 2) * r;
    if (walkable(px, pz)) return { x: px, z: pz };
  }
  return { x: field.spawn.x, z: field.spawn.z };
}

// ---------------- input ----------------
const keys = { up: false, down: false, left: false, right: false };
let path = [];
const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

canvas.addEventListener('pointerdown', (e) => {
  audio.init();
  if (mode === 'battle') { battleTap(e); return; }
  if (mode !== 'field' || dialogueOpen || overlayOpen || cineLock) return;
  const r = canvas.getBoundingClientRect();
  const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(sceneRoot.children, true);
  for (const h of hits) {
    let o = h.object;
    while (o) { if (o.userData && o.userData.npc) { const n = o.userData.npc; goInteract(() => talkNpc(n.id), n.x, n.z); ring(e); return; } o = o.parent; }
  }
  for (const it of field.content.inter) {
    const p = project(it.x, 0.6, it.z);
    if (Math.hypot(p.x - e.clientX, p.y - e.clientY) < 40) { goInteract(() => useInter(it), it.x, it.z); ring(e); return; }
  }
  const pt = new THREE.Vector3();
  if (raycaster.ray.intersectPlane(groundPlane, pt)) {
    const w = nearestWalkable(pt.x, pt.z);
    setPath(w.x, w.z); pendingInteract = null; ring(e);
  }
});
function ring(e) { const d = document.createElement('div'); d.className = 'tap-ring'; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; $('markers').appendChild(d); setTimeout(() => d.remove(), 520); }

let pendingInteract = null;
function goInteract(fn, x, z) {
  if (Math.hypot(player.position.x - x, player.position.z - z) < 1.9) { faceTo(player, x, z); fn(); return; }
  let best = null, bd = 1e9;
  for (let a = 0; a < 16; a++) { const px = x + Math.cos(a / 16 * Math.PI * 2) * 1.3, pz = z + Math.sin(a / 16 * Math.PI * 2) * 1.3; if (!walkable(px, pz)) continue; const d = Math.hypot(px - player.position.x, pz - player.position.z); if (d < bd) { bd = d; best = { x: px, z: pz }; } }
  const w = best || nearestWalkable(x, z);
  setPath(w.x, w.z); pendingInteract = { fn, x, z };
}
function turnToward(o, yaw, dt, rate = 14) { let d = yaw - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * Math.min(1, dt * rate); }
function faceTo(o, x, z) { if (Math.hypot(x - o.position.x, z - o.position.z) > 0.05) o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z); }

function setPath(x, z) {
  const sx = player.position.x, sz = player.position.z;
  if (lineClear(sx, sz, x, z)) { path = [{ x, z }]; return; }
  for (const c of [{ x, z: sz }, { x: sx, z }]) if (walkable(c.x, c.z) && lineClear(sx, sz, c.x, c.z) && lineClear(c.x, c.z, x, z)) { path = [c, { x, z }]; return; }
  const step = 0.5; const key = (a, b) => a + ',' + b;
  const start = [Math.round(sx / step), Math.round(sz / step)], goal = [Math.round(x / step), Math.round(z / step)];
  const q = [start], prev = new Map([[key(...start), null]]);
  let found = null, iter = 0;
  while (q.length && iter++ < 4000) {
    const cur = q.shift();
    if (cur[0] === goal[0] && cur[1] === goal[1]) { found = cur; break; }
    for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) {
      const n = [cur[0] + dx, cur[1] + dz]; const k = key(...n);
      if (prev.has(k) || !walkable(n[0] * step, n[1] * step)) continue;
      prev.set(k, cur); q.push(n);
    }
  }
  if (!found) { path = [{ x, z }]; return; }
  const pts = []; let c = found; while (c) { pts.push({ x: c[0] * step, z: c[1] * step }); c = prev.get(key(...c)); }
  pts.reverse();
  const simp = []; let i = 0;
  while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !lineClear(pts[i].x, pts[i].z, pts[j].x, pts[j].z)) j--; simp.push(pts[j]); i = j; }
  path = simp.length ? simp : [{ x, z }];
}
function lineClear(x1, z1, x2, z2) {
  const d = Math.hypot(x2 - x1, z2 - z1), n = Math.ceil(d / 0.2);
  for (let i = 0; i <= n; i++) { const k = n ? i / n : 0; if (!walkable(lerp(x1, x2, k), lerp(z1, z2, k))) return false; }
  return true;
}

document.querySelectorAll('#dpad button').forEach(b => {
  const d = b.dataset.d;
  const on = (e) => { e.preventDefault(); keys[d] = true; b.classList.add('on'); audio.init(); };
  const off = (e) => { e.preventDefault(); keys[d] = false; b.classList.remove('on'); };
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
});
$('act-btn').addEventListener('pointerdown', (e) => {
  e.preventDefault(); audio.init();
  if (dialogueOpen) { advanceDialogue(); return; }
  if (mode !== 'field' || overlayOpen || cineLock) return;
  interactNearest();
});
function interactNearest() {
  const px = player.position.x, pz = player.position.z; let best = null, bd = 2.4;
  for (const n of field.content.npcs) { const d = Math.hypot(px - n.x, pz - n.z); if (d < bd) { bd = d; best = () => talkNpc(n.id); } }
  for (const it of field.content.inter) { const d = Math.hypot(px - it.x, pz - it.z); if (d < bd) { bd = d; best = () => useInter(it); } }
  if (best) { audio.s('ok'); best(); }
}

// ---------------- projection & markers ----------------
const tmpV = new THREE.Vector3();
function project(x, y, z) {
  tmpV.set(x, y, z).project(camera);
  return { x: (tmpV.x + 1) / 2 * window.innerWidth, y: (1 - tmpV.y) / 2 * window.innerHeight, behind: tmpV.z > 1 };
}
function addMarker(layer, cls, x, y, z) {
  const p = project(x, y, z); if (p.behind || p.x < 16 || p.x > window.innerWidth - 16 || p.y < 40 || p.y > window.innerHeight - 40) return;
  const d = document.createElement('div'); d.className = 'marker ' + cls; d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; d.innerHTML = '<i></i>'; layer.appendChild(d);
}
let markerKey = '';
function updateMarkers() {
  const layer = $('markers');
  layer.querySelectorAll('.marker').forEach(m => m.remove());
  if (mode !== 'field' || !field || dialogueOpen || overlayOpen || cineLock) return;
  for (const n of field.content.npcs) addMarker(layer, 'gold', n.x, n.id === 'bean' ? 2.0 : 2.75, n.z);
  for (const it of field.content.inter) addMarker(layer, 'gold', it.x, it.type === 'save' ? 2.0 : it.type === 'bombspot' ? 0.9 : 1.6, it.z);
  for (const e of field.content.exits) if (!e.hidden) addMarker(layer, e.locked ? 'exit locked' : 'exit', e.x, 1.1, e.z);
}

// ---------------- dialogue ----------------
let dialogueOpen = false, dlgQueue = [], dlgCb = null, dlgTyping = null, dlgChoices = null;
function say(lines, cb, choices) {
  dlgQueue = lines.slice(); dlgCb = cb || null; dlgChoices = choices || null;
  dialogueOpen = true; $('dialogue').classList.remove('hidden');
  path = []; pendingInteract = null;
  showDlg();
}
function showDlg() {
  const line = dlgQueue[0];
  if (!line) { closeDialogue(); return; }
  const [sp, en, ja] = line;
  $('dlg-name').textContent = sp ? (STR[lang].names[sp] || (sp === 'guard' ? t('guard') : sp)) : '';
  const text = JA() ? ja : en;
  const el = $('dlg-text'); el.textContent = '';
  let i = 0; clearInterval(dlgTyping);
  dlgTyping = setInterval(() => { i += 1; el.textContent = text.slice(0, i); if (i >= text.length) { clearInterval(dlgTyping); dlgTyping = null; onLineDone(); } }, 18);
  $('dlg-choices').innerHTML = '';
  document.querySelector('.dlg-next').style.display = 'none';
}
function onLineDone() {
  if (dlgQueue.length === 1 && dlgChoices) {
    const c = $('dlg-choices'); c.innerHTML = '';
    dlgChoices.forEach((ch, idx) => { const b = document.createElement('button'); b.textContent = ch.label; if (idx === 0) b.classList.add('sel'); b.onclick = (e) => { e.stopPropagation(); audio.s('ok'); const f = ch.fn; dlgChoices = null; dlgQueue = []; closeDialogue(); f && f(); }; c.appendChild(b); });
  } else document.querySelector('.dlg-next').style.display = '';
}
function advanceDialogue() {
  if (!dialogueOpen) return;
  if (dlgTyping) { clearInterval(dlgTyping); dlgTyping = null; const line = dlgQueue[0]; $('dlg-text').textContent = JA() ? line[2] : line[1]; onLineDone(); return; }
  if (dlgChoices && dlgQueue.length === 1) return;
  audio.s('cursor');
  dlgQueue.shift(); showDlg();
}
function closeDialogue() {
  dialogueOpen = false; $('dialogue').classList.add('hidden');
  const cb = dlgCb; dlgCb = null; if (cb) cb();
}
$('dialogue').addEventListener('pointerdown', (e) => { if (e.target.closest('#dlg-choices')) return; e.preventDefault(); advanceDialogue(); });

// ---------------- interactions ----------------
function talkNpc(id) {
  const f = S.flags;
  const npc = fieldChars[id];
  if (npc && player) { faceTo(player, npc.position.x, npc.position.z); faceTo(npc, player.position.x, player.position.z); for (const fo of followers) faceTo(fo.obj, npc.position.x, npc.position.z); }
  if (S.scene === 'station' && !f.stationTalk && !S.escape) {
    say(DIALOGUE.stationIntro, () => {
      f.stationTalk = true;
      startBattle('guards', 'station', () => {
        f.guardsBeaten = true; loadField('station', { x: player.position.x, z: player.position.z });
        say([['', 'The way to the reactor gate is open — head up the stairs on the right!', 'リアクターゲートへの道が開いた。右の階段へ進もう！']]);
      });
    });
    return;
  }
  if (S.scene === 'gate' && !f.gateOpen) {
    say(DIALOGUE.gatePinco, () => { f.gateOpen = true; audio.s('door'); loadField('gate', { x: player.position.x, z: player.position.z }); });
    return;
  }
  const lines = {
    pinco: [['pinco', "Keep moving. The reactor's not going to bomb itself!", '進むぞ。リアクターは勝手に爆破できないからな！']],
    pooh: [['pooh', "I've got the bomb right here. Don't worry, I'm careful!", '爆弾はここにあるよ。大丈夫、慎重に扱うから！']],
    bean: [['bean', "Hee hee! Watch your step on the catwalks!", 'えへへ！通路の足元に気をつけてね！']],
    kaise: [['kaise', "I'm monitoring security channels. You're clear for now.", '警備チャンネルを監視中。今のところ問題なし。']],
  };
  if (S.escape && id === 'bean') { say(DIALOGUE.escapeBean); return; }
  say(lines[id] || lines.pinco);
}

function useInter(it) {
  const f = S.flags;
  if (it.type === 'chest') {
    if (f[it.id]) return;
    f[it.id] = true; if (it.obj) it.obj.userData.lid.rotation.x = -1.9;
    audio.s('chest');
    const item = it.item || 'potion'; S.items[item] = (S.items[item] || 0) + (item === 'potion' ? 2 : 1);
    say([['', t('gotItem')(JA() ? (item === 'potion' ? 'ポーション×2' : 'エーテル') : (item === 'potion' ? 'Potion x2' : 'Ether'))]]);
  } else if (it.type === 'materia') {
    f[it.id] = true; audio.s('chest');
    if (!S.materiaOwned.includes(it.mat)) S.materiaOwned.push(it.mat);
    const target = it.mat === 'restore' ? S.party.pooh : S.party.pinco;
    if (it.mat === 'lightning') { if (!S.party.pooh.materia.includes('lightning')) S.party.pooh.materia.push('lightning'); }
    else if (!target.materia.includes(it.mat)) target.materia.push(it.mat);
    if (it.obj) sceneRoot.remove(it.obj);
    field.content.inter = field.content.inter.filter(x => x !== it);
    const name = it.mat === 'restore' ? t('restore') : t('lightning');
    say([['', t('gotMateria')(name)], ...DIALOGUE.materiaInfo]);
  } else if (it.type === 'save') {
    audio.s('save');
    for (const p of Object.values(S.party)) { p.hp = p.maxhp; p.mp = p.maxmp; }
    say([['', JA() ? 'セーブポイント。HPとMPが全回復した！' : 'Save Point. HP and MP fully restored!'], ['', t('useSave')]], null, [
      { label: t('yes'), fn: () => { writeSave(); say([['', t('saved')]]); } }, { label: t('no') }]);
  } else if (it.type === 'terminal') {
    if (!f.gateOpen) talkNpc('pinco'); else say([['', JA() ? 'レーザーは解除されている。' : 'The laser grid is disabled.']]);
  } else if (it.type === 'bombspot') {
    if (f.bombSet) return;
    faceTo(player, 0, -3.6); for (const fo of followers) faceTo(fo.obj, 0, -3.6);
    say(DIALOGUE.coreIntro, () => {
      f.bombSet = true; audio.s('bomb');
      const b = makeBomb(); b.position.set(0, 0, -3.6); sceneRoot.add(b); field.bomb = b;
      field.content.inter = field.content.inter.filter(x => x !== it);
      setTimeout(() => {
        say(DIALOGUE.bossIntro, () => {
          startBattle('boss', 'core', () => {
            f.bossBeaten = true;
            say(DIALOGUE.bossWin, () => startEscape());
          });
        });
      }, 400);
    });
  }
}

function writeSave() {
  const data = { S, scene: S.scene, pos: { x: player.position.x, z: player.position.z } };
  localStorage.setItem(SAVE_KEY, JSON.stringify(data)); hasSave = true;
}

function checkTriggers() {
  if (!field || cineLock || dialogueOpen || overlayOpen) return;
  for (const tr of field.content.triggers) {
    const hit = tr.x !== undefined ? Math.hypot(player.position.x - tr.x, player.position.z - tr.z) < 2.2 : player.position.z < tr.z;
    if (!hit) continue;
    if (tr.id === 'hallBanter') { S.flags.hallBanter = true; say(DIALOGUE.hallBanter); }
    if (tr.id === 'hallFight') {
      S.flags.hallFight = true;
      startBattle('hall', 'hall', () => { loadField('hall', { x: player.position.x, z: player.position.z }); });
    }
    if (tr.id === 'catwalkIntro') { S.flags.catwalkIntro = true; say(DIALOGUE.catwalkIntro); }
    if (tr.id === 'catwalkFight') {
      S.flags.catwalkFight = true;
      startBattle('catwalk', 'catwalk', () => { loadField('catwalk', { x: player.position.x, z: player.position.z }); });
    }
  }
}

let cineLock = false;
let exitGrace = 0;
let lockMsgCd = 0;
function checkExits(dt) {
  lockMsgCd -= dt; exitGrace -= dt;
  if (exitGrace > 0) return;
  if (!field || cineLock || dialogueOpen || mode !== 'field' || overlayOpen) return;
  for (const e of field.content.exits) {
    if (e.hidden) continue;
    if (Math.hypot(player.position.x - e.x, player.position.z - e.z) < 1.1) {
      if (e.locked) {
        if (lockMsgCd <= 0) { lockMsgCd = 3; if (S.scene === 'gate') say(DIALOGUE.gateLocked); else say([['', t('locked')]]); }
        const dx = player.position.x - e.x, dz = player.position.z - e.z; const d = Math.hypot(dx, dz) || 1;
        player.position.x += dx / d * 1.3; player.position.z += dz / d * 1.3; path = [];
        return;
      }
      if (e.to === 'finish') { finishMission(); return; }
      transitionTo(e);
      return;
    }
  }
}
function fade(to, ms = 450) { return new Promise(res => { const f = $('fade'); f.style.transitionDuration = ms + 'ms'; f.style.opacity = to; setTimeout(res, ms); }); }
async function transitionTo(e) {
  cineLock = true; path = [];
  await fade(1, 350);
  if (e.elevator) {
    $('cine-cap').textContent = e.to === 'catwalk' ? t('elevatorDown') : (JA() ? '上昇中…' : 'Ascending...');
    $('cine-cap').classList.remove('hidden'); audio.s('door');
  }
  loadField(e.to, e.spawn);
  if (e.elevator) await new Promise(r => setTimeout(r, 900));
  $('cine-cap').classList.add('hidden');
  await fade(0, 350);
  cineLock = false;
  audio.play(S.escape ? 'escape' : 'field');
}

// ---------------- escape ----------------
function startEscape() {
  S.escape = true; S.escapeLeft = 180;
  loadField('core', { x: 0, z: 2 });
  audio.play('escape'); audio.s('alarm');
  $('timer-label').textContent = t('escape');
}
let alarmTick = 0;
function updateTimer(dt) {
  if (!S.escape || ended) return;
  if (mode !== 'field' && mode !== 'battle') return;
  if (overlayOpen) return;
  S.escapeLeft -= dt;
  alarmTick -= dt; if (alarmTick <= 0) { audio.s('alarm'); alarmTick = 1.6; }
  const s = Math.max(0, S.escapeLeft); const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  $('timer-val').textContent = String(m).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  $('timer').classList.toggle('low', s < 30);
  if (field && field.alarmLight && mode === 'field') field.alarmLight.intensity = 30 + 50 * (0.5 + 0.5 * Math.sin(performance.now() / 160));
  if (S.escapeLeft <= 0) timeUp();
}
let ended = false;
async function timeUp() {
  if (ended) return; ended = true; cineLock = true;
  audio.s('explosion'); audio.stop();
  closeTargetSafe();
  await fade(1, 800);
  showOverlay(`<h2>${t('timeUp')}</h2><div class="ov-actions"><button class="ov-btn" id="ov-retry">${t('retry')}</button></div>`);
  $('ov-retry').onclick = async () => { hideOverlay(); ended = false; S.escapeLeft = 180; battle = null; mode = 'field'; $('battle-ui').classList.add('hidden'); loadField('core', { x: 0, z: 2 }); showFieldHud(); audio.play('escape'); await fade(0); cineLock = false; };
}
function closeTargetSafe() { try { closeTarget(); } catch {} }
async function finishMission() {
  if (ended) return; ended = true; cineLock = true; S.escape = false;
  await fade(1, 600);
  audio.s('explosion');
  document.body.classList.remove('alarm'); $('timer').classList.add('hidden');
  const secs = Math.round((Date.now() - S.startTime) / 1000);
  const score = 100 - Math.min(40, Math.floor(S.damageTaken / 40)) - Math.max(0, Math.floor((secs - 420) / 30)) * 2;
  const grade = score >= 90 ? 'S' : score >= 75 ? 'A' : score >= 55 ? 'B' : 'C';
  const mm = String(Math.floor(secs / 60)).padStart(2, '0'), s2 = String(secs % 60).padStart(2, '0');
  localStorage.removeItem(SAVE_KEY); hasSave = false;
  playVictory(audio);
  showOverlay(`<h2>${t('missionComplete')}</h2><div class="small" style="text-align:center">${t('grade')}</div><div class="grade-big">${grade}</div>
   <div class="row" style="display:flex;justify-content:space-between"><span>${t('time')}</span><b>${mm}:${s2}</b></div>
   <div class="row" style="display:flex;justify-content:space-between"><span>${t('battles')}</span><b>${S.battlesWon}</b></div>
   <div class="row" style="display:flex;justify-content:space-between"><span>${t('damage')}</span><b>${S.damageTaken}</b></div>
   <div class="ov-actions"><button class="ov-btn" id="ov-replay">${t('replay')}</button><button class="ov-btn" id="ov-title">${t('toTitle')}</button></div>`);
  await fade(0, 600);
  $('ov-replay').onclick = () => { hideOverlay(); startNew(true); };
  $('ov-title').onclick = () => { hideOverlay(); showTitle(); };
}

// ---------------- overlay / menus ----------------
let overlayOpen = false;
function showOverlay(html) { overlayOpen = true; $('overlay-box').innerHTML = html; $('overlay').classList.remove('hidden'); }
function hideOverlay() { overlayOpen = false; $('overlay').classList.add('hidden'); }

function optionsHtml(fromTitle) {
  return `<h2>${t('optTitle')}</h2>
  <div class="opt-row"><span>${t('music')}</span><div class="btns"><button data-mute="0" class="${audio.muted ? '' : 'on'}">${t('on')}</button><button data-mute="1" class="${audio.muted ? 'on' : ''}">${t('off')}</button></div></div>
  <div class="opt-row"><span>${t('atb')}</span><div class="btns"><button data-atb="wait" class="${opts.atb === 'wait' ? 'on' : ''}">${t('wait')}</button><button data-atb="active" class="${opts.atb === 'active' ? 'on' : ''}">${t('active')}</button></div></div>
  <div class="opt-row"><span>${t('speed')}</span><div class="btns"><button data-spd="1" class="${opts.speed === 1 ? 'on' : ''}">1×</button><button data-spd="2" class="${opts.speed === 2 ? 'on' : ''}">2×</button></div></div>
  <div class="opt-row"><span>${t('lang')}</span><div class="btns"><button data-lang="en" class="${lang === 'en' ? 'on' : ''}">EN</button><button data-lang="ja" class="${lang === 'ja' ? 'on' : ''}">JA</button></div></div>
  <div class="opt-row"><span>${t('cheat')}</span><input class="cheat-in" id="cheat-in" maxlength="12" autocomplete="off" autocapitalize="characters"></div>
  <div id="cheat-msg" class="small">${opts.cheat ? t('cheatOk') : ''}</div>
  ${fromTitle ? `<div class="opt-row"><span>${t('reset')}</span><button class="ov-btn" id="reset-save">✕</button></div>` : ''}
  <div class="small" style="text-align:center;margin-top:8px">LANZA VII: Reactor One • ${BUILD_VER}</div>
  <div class="ov-actions"><button class="ov-btn" id="ov-close">${t('close')}</button></div>`;
}
function openOptions(fromTitle) {
  showOverlay(optionsHtml(fromTitle));
  const bx = $('overlay-box');
  bx.querySelectorAll('[data-mute]').forEach(b => b.onclick = () => { audio.init(); audio.setMuted(b.dataset.mute === '1'); openOptions(fromTitle); });
  bx.querySelectorAll('[data-atb]').forEach(b => b.onclick = () => { opts.atb = b.dataset.atb; saveOpts(); openOptions(fromTitle); });
  bx.querySelectorAll('[data-spd]').forEach(b => b.onclick = () => { opts.speed = +b.dataset.spd; saveOpts(); openOptions(fromTitle); });
  bx.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { lang = b.dataset.lang; localStorage.setItem('lv7_lang', lang); applyLang(); openOptions(fromTitle); if (fromTitle) renderTitleMenu(); });
  const ci = $('cheat-in');
  ci.addEventListener('input', () => { if (ci.value.trim().toUpperCase() === 'AMSABABY') { opts.cheat = true; saveOpts(); applyCheat(); $('cheat-msg').textContent = t('cheatOk'); audio.s('limit'); } });
  ci.addEventListener('change', () => { if (ci.value.trim() && ci.value.trim().toUpperCase() !== 'AMSABABY') $('cheat-msg').textContent = t('cheatBad'); });
  if ($('reset-save')) $('reset-save').onclick = () => { localStorage.removeItem(SAVE_KEY); hasSave = false; $('cheat-msg').textContent = t('resetDone'); renderTitleMenu(); };
  $('ov-close').onclick = () => { hideOverlay(); if (!fromTitle && mode === 'field') openMainMenu(); };
}
function applyCheat() {
  for (const p of Object.values(S.party)) { p.maxhp = Math.max(p.maxhp, 9999); p.hp = p.maxhp; p.maxmp = Math.max(p.maxmp, 999); p.mp = p.maxmp; p.limit = 100; }
  if (battle) updateBattleUI();
}
function applyLang() {
  $('menu-btn').textContent = t('menu');
  $('intro-skip').textContent = t('skip');
  if (field && mode === 'field') $('scene-label').textContent = t('scenes')[S.scene];
  $('timer-label').textContent = t('escape');
  document.documentElement.lang = lang;
}

let menuTab = 'party';
function orbHtml(m) { const c = m === 'lightning' ? '#ffe44d' : m === 'fire' ? '#ff5533' : '#66ff99'; return `<span class="orb" style="background:${c};color:${c}"></span>`; }
function matName(m) { return m === 'lightning' ? t('lightning') : m === 'fire' ? t('fireM') : t('restore'); }
function openMainMenu() {
  if (mode !== 'field') return;
  audio.s('ok');
  const P = S.party;
  let body = '';
  if (menuTab === 'party') {
    body = `<table class="ptable">${['asmon', 'pinco', 'pooh', 'kaise'].map(id => { const p = P[id]; return `<tr><td><b>${nm(id)}</b><br><span class="small">${t('lv')} ${p.lv}</span></td><td>${t('hp')} ${p.hp}/${p.maxhp}<br>${t('mp')} ${p.mp}/${p.maxmp}</td><td class="small">${p.materia.map(m => orbHtml(m)).join('')}</td></tr>`; }).join('')}</table>`;
  } else if (menuTab === 'materia') {
    body = `<div class="small" style="margin-bottom:6px">${JA() ? 'かけらをタップして装備する仲間を切り替え' : 'Tap a Shard to move it to the next party member'}</div>` +
      ['asmon', 'pinco', 'pooh'].map(id => `<div class="opt-row"><span>${nm(id)}</span><div class="btns" style="flex-wrap:wrap;justify-content:flex-end">${P[id].materia.length ? P[id].materia.map(m => `<button data-mv="${id}:${m}">${orbHtml(m)}${matName(m)}</button>`).join('') : '<span class="small">—</span>'}</div></div>`).join('');
  } else {
    body = `<div class="opt-row"><span>${t('potion')}</span><b>×${S.items.potion || 0}</b></div><div class="opt-row"><span>${t('ether')}</span><b>×${S.items.ether || 0}</b></div><div class="opt-row"><span>${t('gil')}</span><b>${S.gil}</b></div>`;
  }
  showOverlay(`<div class="tabs"><button class="ov-btn" data-tab="party">${t('party')}</button><button class="ov-btn" data-tab="materia">${t('materia')}</button><button class="ov-btn" data-tab="items">${t('items')}</button></div>${body}
   <div class="ov-actions"><button class="ov-btn" id="m-opt">${t('options')}</button><button class="ov-btn" id="m-title">${t('toTitle')}</button><button class="ov-btn" id="m-close">${t('close')}</button></div>`);
  $('overlay-box').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { menuTab = b.dataset.tab; openMainMenu(); });
  $('overlay-box').querySelectorAll('[data-mv]').forEach(b => b.onclick = () => {
    const [id, m] = b.dataset.mv.split(':'); const order = ['asmon', 'pinco', 'pooh'];
    const next = order[(order.indexOf(id) + 1) % 3]; P[id].materia = P[id].materia.filter(x => x !== m); if (!P[next].materia.includes(m)) P[next].materia.push(m); audio.s('cursor'); openMainMenu();
  });
  $('m-opt').onclick = () => openOptions(false);
  $('m-close').onclick = hideOverlay;
  $('m-title').onclick = () => { hideOverlay(); showTitle(); };
}
$('menu-btn').addEventListener('pointerdown', (e) => { e.preventDefault(); if (!dialogueOpen && !cineLock && !overlayOpen) openMainMenu(); });

// ---------------- title ----------------
function renderTitleMenu() {
  const m = document.querySelector('.title-menu');
  m.innerHTML = `<div class="mi sel" data-a="new">${t('newGame')}</div><div class="mi ${hasSave ? '' : 'disabled'}" data-a="cont">${t('cont')}</div><div class="mi" data-a="intro">${t('watchIntro')}</div><div class="mi" data-a="opt">${t('options')}</div>`;
  m.querySelectorAll('.mi').forEach(el => el.onclick = () => {
    audio.init(); const a = el.dataset.a;
    if (a === 'cont' && !hasSave) { audio.s('cancel'); return; }
    audio.s('ok');
    if (a === 'new') startNew(true);
    if (a === 'cont') continueGame();
    if (a === 'intro') playIntro(() => showTitle());
    if (a === 'opt') openOptions(true);
  });
}
let titleAngle = 0;
async function showTitle() {
  mode = 'title'; ended = false; cineLock = false; introActive = false;
  hideOverlay();
  $('battle-ui').classList.add('hidden'); $('menu-btn').classList.add('hidden'); $('dpad').classList.add('hidden'); $('act-btn').classList.add('hidden');
  $('timer').classList.add('hidden'); $('dialogue').classList.add('hidden'); dialogueOpen = false; $('intro').classList.add('hidden');
  document.body.classList.remove('alarm'); $('victory').classList.add('hidden');
  S = newState();
  loadField('station');
  player.rotation.y = 0.15; // title card: hero faces the viewer
  $('scene-label').classList.add('hidden');
  renderTitleMenu(); applyLang();
  $('title').classList.remove('hidden');
  await fade(0, 500);
  audio.play('title');
}
async function startNew(withIntro) {
  S = newState(); ended = false;
  if (opts.cheat) applyCheat();
  $('title').classList.add('hidden');
  if (withIntro) { await playIntro(); if (introObjs.after) { introObjs.after = null; } }
  await fade(1, 300);
  mode = 'field';
  loadField('station', { x: -1.5, z: -2.2 });
  faceTo(player, -2.5, 0);
  showFieldHud();
  await fade(0, 500);
  audio.play('field');
}
async function continueGame() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY));
    S = d.S; $('title').classList.add('hidden');
    await fade(1, 300);
    mode = 'field'; loadField(d.scene || S.scene, d.pos);
    showFieldHud(); await fade(0, 400); audio.play(S.escape ? 'escape' : 'field');
  } catch { startNew(true); }
}
function showFieldHud() {
  $('menu-btn').classList.remove('hidden'); $('dpad').classList.remove('hidden'); $('act-btn').classList.remove('hidden');
  $('scene-label').classList.remove('hidden');
}

// ---------------- intro cinematic ----------------
let introResolve = null, introT = 0, introActive = false, introObjs = {};
async function playIntro(after) {
  await fade(1, 300);
  $('title').classList.add('hidden');
  mode = 'intro'; introActive = true; introT = 0;
  clearScene();
  const g = new THREE.Group(); sceneRoot.add(g);
  sceneRoot.fog = new THREE.Fog(0x06121f, 45, 140); sceneRoot.background = new THREE.Color(0x030812);
  const stream = new THREE.Group(); g.add(stream);
  for (let i = 0; i < 160; i++) {
    const s = steamPuff(0x66ffbb); s.material.blending = THREE.AdditiveBlending; s.material.opacity = 0.7;
    const a = Math.random() * Math.PI * 2, r = Math.random() * 2.2;
    s.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 60, Math.sin(a) * r); s.scale.setScalar(0.8 + Math.random() * 1.5);
    s.userData.sp = 4 + Math.random() * 6; stream.add(s);
  }
  cyl(0.22, 0.28, 80, 10, EM(0xdffff4, 0x9dffdd, 1.6, { transparent: true, opacity: 0.85 }), 0, 0, 0, stream);
  cyl(0.55, 0.7, 80, 12, EM(0x66ffbb, 0x33ee99, 1.0, { transparent: true, opacity: 0.22, depthWrite: false }), 0, 0, 0, stream);
  const city = new THREE.Group(); g.add(city);
  cyl(34, 36, 2, 24, M(0x1a2630), 0, -1, 0, city);
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * Math.PI * 2, r = 8 + Math.random() * 24;
    const h = 5 + Math.random() * 16; const bw = 2 + Math.random() * 2.2; const bd = 2 + Math.random() * 2.2;
    const b = box(bw, h, bd, M(0x3a5670), Math.cos(a) * r, h / 2, Math.sin(a) * r, city);
    for (let yy = 1.2; yy < h - 0.6; yy += 1.3) {
      for (let k = 0; k < 3; k++) {
        if (Math.random() < 0.35) continue;
        const wx = b.position.x - bw * 0.3 + k * bw * 0.3;
        box(0.32, 0.42, 0.08, EM(0xffd27a, 0xffb84a, 1.6), wx, yy, b.position.z + bd / 2 + 0.03, city);
        box(0.08, 0.42, 0.32, EM(0xffc86a, 0xffa030, 1.4), b.position.x + bw / 2 + 0.03, yy, b.position.z - bd * 0.3 + k * bd * 0.3, city);
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + 0.3; const x = Math.cos(a) * 27, z = Math.sin(a) * 27;
    cyl(1.8, 2.6, 12, 8, M(0x22323c), x, 6, z, city); sph(1.3, EM(0x55ffaa, 0x22dd77, 1.3), x, 12.6, z, city, 8);
  }
  cyl(3.2, 4.6, 26, 10, M(0x3c5566), 0, 13, 0, city);
  for (let yy = 2; yy < 25; yy += 2.2) { const rad = 4.6 - yy * (1.4 / 26) + 0.06; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; if ((k + Math.floor(yy)) % 3 === 0) continue; const w = box(0.5, 0.6, 0.12, EM(0xffd27a, 0xffb84a, 1.5), Math.cos(a) * rad, yy, Math.sin(a) * rad, city); w.rotation.y = Math.PI / 2 - a; } } sph(3.2, EM(0x99ffdd, 0x44ffaa, 1.6), 0, 31.5, 0, city, 10);
  for (let yy = 3; yy < 28; yy += 3) { const rr = mesh(new THREE.TorusGeometry(5.2 - yy * 0.05, 0.12, 6, 16), EM(0x66ffcc, 0x33ee99, 1.3), 0, yy, 0, city); rr.rotation.x = Math.PI / 2; }
  city.visible = false;
  const st = buildStation(); g.add(st.group); st.group.visible = false;
  addSteam(st.steam);
  let train = null;
  st.group.traverse(c => { if (!train && c.isGroup && c.parent === st.group && c.children.length > 10) train = c; });
  const asmon = MAKERS.asmon(); st.group.add(asmon); asmon.visible = false;
  sceneRoot.add(new THREE.HemisphereLight(0xb8dcff, 0x405060, 2.6));
  const dl = new THREE.DirectionalLight(0xffffff, 1.0); dl.position.set(5, 10, 8); sceneRoot.add(dl);
  introObjs = { stream, city, st, train, asmon, after: after || null, horn: false, landed: false };
  $('intro').classList.remove('hidden'); $('intro-cap').style.opacity = 0;
  $('menu-btn').classList.add('hidden'); $('dpad').classList.add('hidden'); $('act-btn').classList.add('hidden'); $('scene-label').classList.add('hidden');
  await fade(0, 600);
  audio.play('intro');
  return new Promise(res => { introResolve = res; });
}
function endIntro() {
  if (!introActive) return; introActive = false;
  $('intro').classList.add('hidden');
  const r = introResolve; introResolve = null; if (r) r();
}
$('intro-skip').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); audio.s('cursor'); const after = introObjs.after; endIntro(); if (after) after(); });
function updateIntro(dt) {
  introT += dt; const T = introT; const O = introObjs;
  const cap = $('intro-cap');
  O.stream.children.forEach(s => { if (s.userData.sp) { s.position.y += s.userData.sp * dt; if (s.position.y > 30) s.position.y -= 60; } });
  if (T < 5) {
    O.stream.visible = true; O.city.visible = false; O.st.group.visible = false;
    camera.position.set(Math.sin(T * 0.3) * 9, T * 1.6 - 4, Math.cos(T * 0.3) * 9); camera.lookAt(0, T * 1.6 - 1, 0);
    cap.textContent = JA() ? STR.ja.intro1 : STR.en.intro1; cap.style.opacity = T > 0.8 && T < 4.5 ? 1 : 0;
  } else if (T < 11) {
    if (O.stream.visible) audio.s('steam');
    O.stream.visible = T < 6.5; O.city.visible = true; O.st.group.visible = false;
    const k = (T - 5) / 6;
    camera.position.set(Math.sin(k * 1.1) * (16 + k * 34), 46 - k * 16, Math.cos(k * 1.1) * (16 + k * 34)); camera.lookAt(0, 8 - k * 4, 0);
    cap.textContent = JA() ? STR.ja.intro2 : STR.en.intro2; cap.style.opacity = k > 0.2 && k < 0.9 ? 1 : 0;
  } else {
    O.city.visible = false; O.st.group.visible = true; O.stream.visible = false;
    const k = T - 11;
    if (!O.horn) { audio.s('train'); O.horn = true; }
    if (O.train) O.train.position.x = Math.min(0, -40 + k * 14);
    const stopped = O.train ? O.train.position.x >= 0 : true;
    const arrive = 40 / 14;
    O.asmon.visible = true;
    if (!stopped) { O.asmon.position.set((O.train ? O.train.position.x : 0) - 2, 3.0, -7); O.asmon.rotation.y = Math.PI / 2; animateChar(O.asmon, T, false, dt); }
    else {
      const j = clamp((k - arrive) / 1.0, 0, 1);
      O.asmon.position.set(-2 + j * 1.2, 3.0 - j * 3.0 + Math.sin(j * Math.PI) * 1.6, -7 + j * 4.6);
      O.asmon.rotation.y = 0.2;
      if (j >= 1 && !O.landed) { O.landed = true; audio.s('hit'); }
      animateChar(O.asmon, T, false, dt);
    }
    camera.position.set(8 - k * 0.25, 6.2, 3.6); camera.lookAt(-2.5, 1.6, -4.5);
    cap.style.opacity = 0;
    if (k > 6.2) { const after = O.after; endIntro(); if (after) after(); }
  }
}

// ---------------- field update ----------------
const camTarget = new THREE.Vector3();
let stepTimer = 0;
function updateField(dt, time) {
  if (!player) return;
  let moving = false;
  const speed = S.escape ? 5.2 : 4.2;
  if (!dialogueOpen && !overlayOpen && !cineLock && mode === 'field') {
    let dx = 0, dz = 0;
    if (keys.up) dz -= 1; if (keys.down) dz += 1; if (keys.left) dx -= 1; if (keys.right) dx += 1;
    if (dx || dz) {
      path = []; pendingInteract = null;
      const l = Math.hypot(dx, dz); dx /= l; dz /= l;
      const nx = player.position.x + dx * speed * dt, nz = player.position.z + dz * speed * dt;
      if (walkable(nx, nz)) player.position.set(nx, 0, nz);
      else if (walkable(nx, player.position.z)) player.position.x = nx;
      else if (walkable(player.position.x, nz)) player.position.z = nz;
      turnToward(player, Math.atan2(dx, dz), dt); moving = true;
    } else if (path.length) {
      const p = path[0]; const ddx = p.x - player.position.x, ddz = p.z - player.position.z; const d = Math.hypot(ddx, ddz);
      if (d < 0.12) { path.shift(); }
      else {
        const stp = Math.min(d, speed * dt);
        player.position.x += ddx / d * stp; player.position.z += ddz / d * stp;
        turnToward(player, Math.atan2(ddx, ddz), dt); moving = true;
      }
      if (!path.length && pendingInteract) {
        const pi = pendingInteract; pendingInteract = null;
        if (Math.hypot(player.position.x - pi.x, player.position.z - pi.z) < 2.8) { faceTo(player, pi.x, pi.z); pi.fn(); }
      }
    }
  }
  if (moving) { stepTimer -= dt; if (stepTimer <= 0) { audio.s('step'); stepTimer = 0.32; } }
  animateChar(player, time, moving, dt);
  const last = trail[trail.length - 1];
  if (!last || last.distanceTo(player.position) > 0.15) { trail.push(player.position.clone()); if (trail.length > 80) trail.shift(); }
  followers.forEach((f, i) => {
    const back = (i + 1) * 6; const idx = Math.max(0, trail.length - 1 - back);
    const tgt = trail[idx].clone();
    const nxt = trail[Math.min(trail.length - 1, idx + 2)], prv = trail[Math.max(0, idx - 2)];
    const dx = nxt.x - prv.x, dz = nxt.z - prv.z, dl = Math.hypot(dx, dz) || 1;
    const side = i === 0 ? -0.85 : 0.85; tgt.x += (-dz / dl) * side; tgt.z += (dx / dl) * side;
    if (field && !walkable(tgt.x, tgt.z)) { tgt.x -= (-dz / dl) * side; tgt.z -= (dx / dl) * side; }
    const d = f.obj.position.distanceTo(tgt);
    if (moving && d > 0.05) {
      const bx = f.obj.position.x, bz = f.obj.position.z; f.obj.position.lerp(tgt, Math.min(1, dt * 8));
      const mx = f.obj.position.x - bx, mz = f.obj.position.z - bz;
      if (Math.hypot(mx, mz) > 0.006) turnToward(f.obj, Math.atan2(mx, mz), dt, 16);
    }
    animateChar(f.obj, time + i, moving && d > 0.08, dt);
  });
  for (const o of Object.values(fieldChars)) animateChar(o, time + o.position.x, false, dt);
  for (const a of field.anim || []) { if (a.tick) a.tick(dt); else if (a.spin) a.obj.rotation.y += a.spin * dt; }
  for (const it of field.content.inter) if (it.obj && it.obj.userData.float) { it.obj.position.y = 0.8 + Math.sin(time * 2.5) * 0.15; it.obj.rotation.y += dt; }
  for (const it of field.content.inter) if (it.type === 'save' && it.obj) { it.obj.userData.core.rotation.y += dt * 1.5; it.obj.userData.core.position.y = 0.9 + Math.sin(time * 2) * 0.1; }
  if (field.bomb && field.bomb.userData.led) field.bomb.userData.led.visible = Math.sin(time * 8) > 0;
  updateSteam(dt);
  checkTriggers(); checkExits(dt);
  camTarget.lerp(player.position, Math.min(1, dt * 4));
  const c = field.cam; const dist = camera.aspect < 0.8 ? c.dist * 1.05 : c.dist;
  const dir = c.dir || 1;
  let cz = camTarget.z + dir * Math.cos(c.pitch) * dist;
  if (c.maxZ !== undefined) cz = Math.min(cz, c.maxZ);
  camera.position.set(camTarget.x + (c.dx || 0), c.look + Math.sin(c.pitch) * dist, cz);
  camera.lookAt(camTarget.x, c.look, camTarget.z - dir * 1.5);
  updateMarkers();
}

function updateTitle(dt, time) {
  titleAngle += dt * 0.08;
  camera.position.set(Math.sin(titleAngle) * 2 + 3, 12.5, 15 + Math.cos(titleAngle) * 0.8); camera.lookAt(-1, 0.5, -4);
  for (const o of Object.values(fieldChars)) animateChar(o, time + o.position.x, false, dt);
  if (player) animateChar(player, time, false, dt);
  updateSteam(dt);
}

// ---------------- battle ----------------
let battle = null;
const BATTLE_PARTY = ['asmon', 'pinco', 'pooh'];
function enemyDef(kind) {
  if (kind === 'guard') return { kind, name: t('guard'), hp: 110, atk: 16, exp: 18, ap: 2, gil: 25 };
  if (kind === 'drone') return { kind, name: t('drone'), hp: 90, atk: 14, exp: 16, ap: 2, gil: 20 };
  return { kind, name: t('bossName'), hp: 1250, atk: 34, exp: 180, ap: 18, gil: 350 };
}
async function startBattle(enc, arena, onWin) {
  cineLock = true; path = [];
  audio.s('encounter');
  const fl = $('flash'); fl.classList.remove('enc'); void fl.offsetWidth; fl.classList.add('enc');
  await new Promise(r => setTimeout(r, 700));
  await fade(1, 200);
  const fieldSnapshot = { scene: S.scene, pos: { x: player.position.x, z: player.position.z } };
  clearScene();
  const A = buildBattleArena(arena); sceneRoot.add(A.group);
  sceneRoot.fog = new THREE.Fog(A.fog[0], A.fog[1], A.fog[2]); sceneRoot.background = new THREE.Color(A.fog[0]);
  const enemies = [];
  // Party holds the front-right, enemies the back-left; both lines sit across one diagonal axis.
  const PARTY_C = new THREE.Vector3(2.3, 0, 1.9), FOE_C = new THREE.Vector3(-2.0, 0, -2.1);
  const axis = PARTY_C.clone().sub(FOE_C).normalize(), across = new THREE.Vector3(-axis.z, 0, axis.x);
  const slot = (c, lat, back) => c.clone().addScaledVector(across, lat).addScaledVector(axis, back);
  const addE = (kind, lat, back) => {
    const d = enemyDef(kind), obj = MAKERS[kind](), at = slot(FOE_C, lat, back);
    obj.position.copy(at); obj.rotation.order = 'YXZ'; if (kind === 'warden') obj.scale.setScalar(1.3); else obj.scale.setScalar(1.2);
    obj.rotation.y = Math.atan2(PARTY_C.x - at.x, PARTY_C.z - at.z); sceneRoot.add(obj);
    enemies.push({ ...d, maxhp: d.hp, obj, x: at.x, z: at.z, yaw: obj.rotation.y, atb: Math.random() * 30, alive: true, tailUp: false });
  };
  if (enc === 'guards') { addE('guard', -1.6, 0.6); addE('guard', 1.6, -0.6); }
  else if (enc === 'hall') { addE('drone', 0, -1.8); addE('guard', -1.7, 0.2); addE('guard', 1.7, 0.2); }
  else if (enc === 'catwalk') { addE('drone', -1.2, 0); addE('drone', 1.2, 0); }
  else { addE('warden', 0, -0.9); }
  const allies = [];
  BATTLE_PARTY.forEach((id, i) => {
    const obj = MAKERS[id](), at = slot(PARTY_C, (i - 1) * 2.3, (i - 1) * 0.8);
    obj.position.copy(at); obj.scale.setScalar(1.25); obj.rotation.order = 'YXZ';
    obj.rotation.y = Math.atan2(FOE_C.x - at.x, FOE_C.z - at.z); sceneRoot.add(obj);
    const P = obj.userData.parts;
    if (P.sword) { P.body.remove(P.sword); P.armR.add(P.sword); P.sword.position.set(0.04, -0.52, 0.12); P.sword.rotation.set(1.15, 0, -0.12); P.sword.scale.setScalar(0.85); }
    allies.push({ id, obj, x: at.x, z: at.z, yaw: obj.rotation.y, atb: 20 + i * 10, defending: false, p: S.party[id] });
  });
  // framing points: every actor's box (boss measured with its horn fully raised)
  for (const u of [...enemies, ...allies]) {
    const h = u.obj.userData.parts.tail, keep = u.kind === 'warden' ? h.rotation.x : 0;
    if (u.kind === 'warden') h.rotation.x = -0.75;
    u.obj.updateMatrixWorld(true);
    const bb = new THREE.Box3(); u.obj.traverse((m) => { if (m.isMesh && m.geometry.type !== 'PlaneGeometry') bb.expandByObject(m, true); });
    if (u.kind === 'warden') h.rotation.x = keep;
    u.h = bb.max.y; u.pts = [];
    for (const X of [bb.min.x, bb.max.x]) for (const Y of [0, bb.max.y + 0.25]) for (const Z of [bb.min.z, bb.max.z]) {
      // pull box corners in slightly: round silhouettes never reach them
      u.pts.push(new THREE.Vector3(u.x + (X - u.x) * 0.86, Y, u.z + (Z - u.z) * 0.86));
    }
  }
  if (opts.cheat) applyCheat();
  battle = { enc, arena, enemies, allies, onWin, fieldSnapshot, anims: A.anim, time: 0, intro: 1.6, busy: false, active: null, over: false, sub: null, vfx: [], warned: false };
  mode = 'battle';
  $('battle-ui').classList.remove('hidden'); $('menu-btn').classList.add('hidden'); $('dpad').classList.add('hidden'); $('act-btn').classList.add('hidden');
  $('scene-label').classList.add('hidden'); $('markers').querySelectorAll('.marker').forEach(m => m.remove());
  $('b-sub').classList.add('hidden'); $('victory').classList.add('hidden');
  updateBattleUI(); updateBattleTools();
  await fade(0, 300);
  audio.play(enc === 'boss' ? 'boss' : 'battle');
  cineLock = false;
}
function updateBattleTools() {
  $('b-mode').textContent = opts.atb === 'wait' ? t('wait') : t('active');
  $('b-speed').textContent = opts.speed + '×';
}
$('b-mode').onclick = () => { opts.atb = opts.atb === 'wait' ? 'active' : 'wait'; saveOpts(); updateBattleTools(); audio.s('cursor'); };
$('b-speed').onclick = () => { opts.speed = opts.speed === 1 ? 2 : 1; saveOpts(); updateBattleTools(); audio.s('cursor'); };

function updateBattleUI() {
  if (!battle) return;
  const pb = $('b-party');
  pb.innerHTML = `<div class="prow head"><span></span><span>${t('hp')}</span><span>${t('mp')}</span><span>${t('timeGauge')}</span><span>${t('limitGauge')}</span></div>` + battle.allies.map((a, i) => {
    const p = a.p, lim = p.limit >= 100;
    return `<div class="prow ${battle.active === i ? 'ready' : ''} ${p.hp <= 0 ? 'dead' : ''}"><div class="nm ${lim ? 'lim' : ''}">${nm(a.id)}</div>
     <div><span class="hpv ${p.hp < p.maxhp * 0.25 ? 'crit' : ''}">${p.hp}</span><small>/${p.maxhp}</small></div><div class="mp">${p.mp}</div>
     <div class="bar atb"><i style="width:${a.atb}%"></i></div><div class="bar lim ${lim ? 'full' : ''}"><i style="width:${p.limit}%"></i></div></div>`;
  }).join('');
  const cl = document.querySelector('.cmd-list');
  if (battle.active === null) { cl.innerHTML = `<div class="cmd wait">${t('attack')}</div><div class="cmd wait">${t('magic')}</div><div class="cmd wait">${t('item')}</div><div class="cmd wait">${t('defend')}</div>`; return; }
  const a = battle.allies[battle.active]; const lim = a.p.limit >= 100;
  cl.innerHTML = `<div class="cmd sel ${lim ? 'limit' : ''}" data-c="${lim ? 'limit' : 'attack'}">${lim ? t('limit') : t('attack')}</div><div class="cmd" data-c="magic">${t('magic')}</div><div class="cmd" data-c="item">${t('item')}</div><div class="cmd" data-c="defend">${t('defend')}</div>`;
  cl.querySelectorAll('.cmd').forEach(el => el.onclick = () => command(el.dataset.c));
}
function spellsFor(p) {
  const out = [];
  if (p.materia.includes('lightning')) out.push({ id: 'bolt', mp: 4 });
  if (p.materia.includes('fire')) out.push({ id: 'fire', mp: 4 });
  if (p.materia.includes('restore')) out.push({ id: 'cure', mp: 5 });
  return out;
}
function command(c) {
  if (!battle || battle.active === null || battle.busy) return;
  audio.s('ok');
  closeTarget();
  const a = battle.allies[battle.active];
  $('b-sub').classList.add('hidden'); battle.sub = null;
  if (c === 'attack' || c === 'limit') { openTarget('enemy', (idx) => playerAction(c, idx)); }
  else if (c === 'defend') { a.defending = true; a.atb = 0; battle.active = null; updateBattleUI(); }
  else if (c === 'magic') {
    const sp = spellsFor(a.p); const sub = $('b-sub'); sub.classList.remove('hidden');
    battle.sub = 'magic';
    if (!sp.length) { sub.innerHTML = `<div class="cmd disabled">${JA() ? 'かけらなし' : 'No Shards'}</div>`; return; }
    sub.innerHTML = sp.map((s, i) => `<div class="cmd ${i === 0 ? 'sel' : ''} ${a.p.mp < s.mp ? 'disabled' : ''}" data-s="${s.id}" data-mp="${s.mp}">${t(s.id)}<span class="cnt">${s.mp} MP</span></div>`).join('');
    sub.querySelectorAll('.cmd').forEach(el => el.onclick = (ev) => { ev.stopPropagation(); if (a.p.mp < +el.dataset.mp) { audio.s('cancel'); return; } const s = el.dataset.s; sub.classList.add('hidden'); battle.sub = null; openTarget(s === 'cure' ? 'ally' : 'enemy', (idx) => playerAction(s, idx)); });
  } else if (c === 'item') {
    const sub = $('b-sub'); sub.classList.remove('hidden'); battle.sub = 'item';
    sub.innerHTML = ['potion', 'ether'].map((s, i) => `<div class="cmd ${i === 0 ? 'sel' : ''} ${!S.items[s] ? 'disabled' : ''}" data-s="${s}">${t(s)}<span class="cnt">×${S.items[s] || 0}</span></div>`).join('');
    sub.querySelectorAll('.cmd').forEach(el => el.onclick = (ev) => { ev.stopPropagation(); const s = el.dataset.s; if (!S.items[s]) { audio.s('cancel'); return; } sub.classList.add('hidden'); battle.sub = null; openTarget('ally', (idx) => playerAction(s, idx)); });
  }
}
let targeting = null, targetEl = null, targetRing = null;
const topOf = (o) => project(o.obj.position.x, o.h + 0.1, o.obj.position.z);
function foeName(e) {
  const same = battle.enemies.filter((x) => x.kind === e.kind);
  const base = e.kind === 'warden' ? t('bossName') : t(e.kind);
  return same.length > 1 ? base + ' ' + 'ABC'[same.indexOf(e)] : base;
}
function openTarget(side, cb) {
  const list = side === 'enemy' ? battle.enemies : battle.allies;
  targeting = { side, cb, idx: Math.max(0, list.findIndex((o) => side === 'enemy' ? o.alive : true)) };
}
function closeTarget() { targeting = null; if (targetEl) targetEl.style.display = 'none'; if (targetRing) targetRing.visible = false; }
function updateTargetArrow() {
  if (!targeting || !battle) { if (targetEl) targetEl.style.display = 'none'; if (targetRing) targetRing.visible = false; return; }
  const list = targeting.side === 'enemy' ? battle.enemies : battle.allies, o = list[targeting.idx];
  if (!targetEl) { targetEl = document.createElement('div'); targetEl.id = 'target-tag'; targetEl.innerHTML = '<span></span><i></i>'; $('dmg-layer').appendChild(targetEl); }
  if (!targetRing || targetRing.parent !== sceneRoot) {
    targetRing = mesh(new THREE.RingGeometry(0.82, 1.02, 40), new THREE.MeshBasicMaterial({ color: 0xffdd44, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }), 0, 0.06, 0, sceneRoot);
    targetRing.rotation.x = -Math.PI / 2;
  }
  const p = topOf(o), name = targeting.side === 'enemy' ? foeName(o) : nm(o.id);
  const cx = clamp(p.x, 72, window.innerWidth - 72);
  targetEl.style.display = ''; targetEl.firstChild.textContent = name;
  targetEl.style.left = cx + 'px'; targetEl.style.top = Math.max(p.y, 108) + 'px';
  targetEl.lastChild.style.transform = 'translateX(' + (p.x - cx) + 'px)';
  targetRing.visible = true; targetRing.position.set(o.obj.position.x, 0.06, o.obj.position.z);
  targetRing.scale.setScalar((o.kind === 'warden' ? 2.4 : 0.85) * (1 + Math.sin(performance.now() / 140) * 0.06));
}
// one tap on a model picks it and confirms
function battleTap(e) {
  if (!battle || battle.over) return;
  if (targeting) {
    const list = targeting.side === 'enemy' ? battle.enemies : battle.allies;
    let best = -1, bd = 1e9;
    list.forEach((o, i) => {
      if (targeting.side === 'enemy' && !o.alive) return;
      const a = topOf(o), b = project(o.obj.position.x, 0, o.obj.position.z);
      const half = Math.max(38, (b.y - a.y) * (o.kind === 'warden' ? 0.75 : 0.4));
      if (Math.abs(e.clientX - a.x) > half || e.clientY < a.y - 44 || e.clientY > b.y + 24) return;
      const d = Math.hypot(e.clientX - b.x, e.clientY - (a.y + b.y) / 2);
      if (d < bd) { bd = d; best = i; }
    });
    if (best < 0) return;
    const cb = targeting.cb; audio.s('ok'); closeTarget(); cb(best); return;
  }
  if (battle.sub) { $('b-sub').classList.add('hidden'); battle.sub = null; audio.s('cancel'); }
}
function dmgNum(obj, text, cls = '', h = 2.4) {
  const p = project(obj.position.x, h, obj.position.z);
  const d = document.createElement('div'); d.className = 'dmg ' + cls; d.textContent = text; d.style.left = p.x + 'px'; d.style.top = p.y + 'px';
  $('dmg-layer').appendChild(d); setTimeout(() => d.remove(), 1000);
}
function banner(text, ms = 1200) { const b = $('b-banner'); b.textContent = text; b.classList.remove('hidden'); clearTimeout(banner._t); banner._t = setTimeout(() => b.classList.add('hidden'), ms); }

function tween(dur, fn) { return new Promise(res => { const t0 = performance.now(); const step = () => { const k = Math.min(1, (performance.now() - t0) / (dur * 1000 / (opts.speed === 2 ? 1.6 : 1))); fn(k); if (k < 1) requestAnimationFrame(step); else res(); }; step(); }); }
const sleep = (ms) => new Promise(r => setTimeout(r, ms / (opts.speed === 2 ? 1.6 : 1)));

function spawnVfx(kind, pos) {
  const g = new THREE.Group(); g.position.copy(pos); sceneRoot.add(g);
  if (kind === 'slash') {
    const arc = mesh(new THREE.TorusGeometry(1.0, 0.08, 4, 16, Math.PI * 1.2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 }), 0, 0, 0, g);
    arc.rotation.z = Math.random() * 3;
  } else if (kind === 'bolt') {
    for (let i = 0; i < 5; i++) { const b = cyl(0.05, 0.12, 6, 4, new THREE.MeshBasicMaterial({ color: 0xffffaa }), (Math.random() - .5) * 1.2, 3, (Math.random() - .5) * 1.2, g); b.rotation.z = (Math.random() - .5) * 0.5; }
    sph(1.0, new THREE.MeshBasicMaterial({ color: 0xaad4ff, transparent: true, opacity: 0.6 }), 0, 0.8, 0, g, 8);
  } else if (kind === 'fire') {
    for (let i = 0; i < 10; i++) { const s = steamPuff(i % 2 ? 0xff7020 : 0xffc040); s.material.blending = THREE.AdditiveBlending; s.position.set((Math.random() - .5) * 1.5, Math.random() * 1.8, (Math.random() - .5) * 1.5); s.scale.setScalar(1 + Math.random()); g.add(s); }
  } else if (kind === 'cure') {
    for (let i = 0; i < 12; i++) sph(0.08, new THREE.MeshBasicMaterial({ color: 0x88ffaa }), Math.cos(i) * 0.6, i * 0.15, Math.sin(i) * 0.6, g, 5);
  } else if (kind === 'laser') {
    g.userData.beam = cyl(0.12, 0.12, 1, 6, new THREE.MeshBasicMaterial({ color: 0x88ffee, transparent: true, opacity: 0.9 }), 0, 0, 0, g);
  }
  if (battle) battle.vfx.push({ g, life: 0, dur: kind === 'bolt' ? 0.6 : 0.5 });
  return g;
}

async function playerAction(kind, idx) {
  const B = battle; if (!B) return; const a = B.allies[B.active]; if (!a) return; const p = a.p;
  B.busy = true; B.active = null; updateBattleUI();
  a.obj.userData.attacking = true;
  const home = new THREE.Vector3(a.x, 0, a.z);
  if (kind === 'attack' || kind === 'limit') {
    const e = B.enemies[idx];
    const reach = e.kind === 'warden' ? 3.7 : 1.7, back = new THREE.Vector3(a.x - e.x, 0, a.z - e.z).normalize();
    const dest = new THREE.Vector3(e.x + back.x * reach, 0, e.z + back.z * reach);
    a.obj.rotation.y = Math.atan2(e.x - dest.x, e.z - dest.z);
    await tween(0.25, k => a.obj.position.lerpVectors(home, dest, k));
    const hits = kind === 'limit' ? (a.id === 'pooh' ? 1 : 3) : 1;
    if (kind === 'limit') { banner(limitName(a.id)); audio.s('limit'); p.limit = 0; B.zoom = { pos: e.obj.position.clone(), t: 0.9 }; }
    for (let h = 0; h < hits; h++) {
      audio.s(kind === 'limit' ? 'crit' : 'slash');
      const P = a.obj.userData.parts; if (P.armR) P.armR.rotation.x = -2.2;
      spawnVfx('slash', e.obj.position.clone().add(new THREE.Vector3((a.x - e.x) * 0.12, e.kind === 'warden' ? 1.6 : 1.1, (a.z - e.z) * 0.12)));
      let dmg = Math.round(p.atk * (kind === 'limit' ? 1.3 : 1.0) * (0.9 + Math.random() * 0.2) * (a.id === 'pooh' && kind === 'limit' ? 3.2 : 1));
      if (opts.cheat) dmg *= 3;
      hurtEnemy(e, dmg, kind === 'limit');
      await sleep(260);
      if (P.armR) P.armR.rotation.x = 0;
    }
    await tween(0.25, k => { a.obj.position.lerpVectors(dest, home, k); a.obj.position.y = Math.sin(k * Math.PI) * 0.7; });
    a.obj.rotation.y = a.yaw;
    if (kind !== 'limit') p.limit = Math.min(100, p.limit + 14);
    await bossCounterCheck(e, a);
  } else if (kind === 'bolt' || kind === 'fire') {
    const e = B.enemies[idx]; p.mp -= 4;
    banner(t(kind), 800); audio.s(kind);
    B.zoom = { pos: e.obj.position.clone(), t: 0.8 };
    spawnVfx(kind, e.obj.position.clone());
    await sleep(300);
    let dmg = Math.round(p.mag * (kind === 'bolt' && e.kind === 'warden' ? 3.4 : 2.6) * (0.9 + Math.random() * 0.2));
    if (opts.cheat) dmg *= 3;
    hurtEnemy(e, dmg, false);
    p.limit = Math.min(100, p.limit + 10);
    await sleep(400);
    await bossCounterCheck(e, a);
  } else if (kind === 'cure' || kind === 'potion' || kind === 'ether') {
    const al = B.allies[idx];
    if (kind === 'cure') { p.mp -= 5; audio.s('cure'); spawnVfx('cure', al.obj.position.clone()); const h = Math.min(Math.round(p.mag * 5 + 60), al.p.maxhp - al.p.hp); al.p.hp += h; dmgNum(al.obj, h, 'heal'); }
    if (kind === 'potion') { S.items.potion--; audio.s('cure'); spawnVfx('cure', al.obj.position.clone()); const h = Math.min(150, al.p.maxhp - al.p.hp); al.p.hp += h; dmgNum(al.obj, h, 'heal'); }
    if (kind === 'ether') { S.items.ether--; audio.s('cure'); const h = Math.min(30, al.p.maxmp - al.p.mp); al.p.mp += h; dmgNum(al.obj, h, 'heal'); }
    await sleep(600);
  }
  a.obj.position.copy(home);
  a.obj.userData.attacking = false;
  a.atb = 0; a.defending = false;
  B.busy = false;
  updateBattleUI();
  checkBattleEnd();
}
function limitName(id) { return id === 'asmon' ? t('crossSlash') : id === 'pinco' ? t('pantherRush') : id === 'pooh' ? t('blastCharge') : t('megaBeam'); }
function hurtEnemy(e, dmg, crit) {
  if (!e.alive) return;
  e.hp -= dmg; dmgNum(e.obj, dmg, crit ? 'crit' : '', e.kind === 'warden' ? 3.4 : 2.4);
  e.flash = 0.2;
  if (e.hp <= 0) { e.hp = 0; e.alive = false; e.dying = 0.8; }
}
async function bossCounterCheck(e, a) {
  if (e.kind !== 'warden' || !e.alive || !e.tailUp) return;
  banner(t('counter'), 1000); audio.s('laser');
  e.obj.updateMatrixWorld(true);
  const from = e.obj.userData.parts.muzzle.getWorldPosition(new THREE.Vector3());
  const beam = spawnVfx('laser', new THREE.Vector3());
  const to = a.obj.position.clone().add(new THREE.Vector3(0, 1, 0));
  const mid = from.clone().add(to).multiplyScalar(0.5); beam.position.copy(mid);
  const dir = to.clone().sub(from); beam.userData.beam.scale.y = dir.length(); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  await sleep(350);
  hurtAlly(a, Math.round(e.atk * 1.6));
  e.tailUp = false; e.tailTimer = 0;
  await sleep(500);
}
function hurtAlly(a, dmg) {
  if (opts.cheat) dmg = 0;
  if (a.defending) dmg = Math.round(dmg / 2);
  a.p.hp = Math.max(0, a.p.hp - dmg); S.damageTaken += dmg;
  dmgNum(a.obj, dmg, '', 2.6); audio.s('hit');
  a.p.limit = Math.min(100, a.p.limit + Math.round(dmg / a.p.maxhp * 120) + 6);
  a.hit = 0.3;
  updateBattleUI();
}

async function enemyTurn(e) {
  const B = battle; B.busy = true;
  const targets = B.allies.filter(a => a.p.hp > 0);
  if (!targets.length) { B.busy = false; return; }
  const a = targets[Math.floor(Math.random() * targets.length)];
  if (e.kind === 'warden') {
    e.turns = (e.turns || 0) + 1;
    if (!e.tailUp && e.turns % 3 === 0) {
      e.tailUp = true; e.tailTimer = 0; audio.s('alarm');
      banner(t('tailUp'), 1400);
      if (!B.warned) {
        B.warned = true; await sleep(900);
        await new Promise(res => { say([['pinco', STR.en.tailWarn, STR.ja.tailWarn]], res); });
      }
      await sleep(400);
      e.atb = 0; B.busy = false; return;
    }
    if (e.tailUp) {
      banner(t('counter'), 900); audio.s('laser');
      await sleep(300); hurtAlly(a, Math.round(e.atk * 1.3));
      await sleep(500); e.atb = 0; B.busy = false; checkBattleEnd(); return;
    }
  }
  const home = e.obj.position.clone();
  if (e.kind !== 'drone') {
    const gap = new THREE.Vector3(e.x - a.x, 0, e.z - a.z).normalize().multiplyScalar(e.kind === 'warden' ? 3.4 : 1.5);
    const dest = a.obj.position.clone().add(gap);
    e.moving = true; e.obj.rotation.y = Math.atan2(a.x - dest.x, a.z - dest.z);
    await tween(0.25, k => e.obj.position.lerpVectors(home, dest, k));
  } else { audio.s('laser'); }
  hurtAlly(a, Math.round(e.atk * (0.85 + Math.random() * 0.3)));
  await sleep(300);
  if (e.kind !== 'drone') await tween(0.25, k => e.obj.position.lerpVectors(e.obj.position.clone(), home, k));
  e.obj.position.copy(home); e.moving = false; e.obj.rotation.y = e.yaw;
  e.atb = 0; B.busy = false;
  checkBattleEnd();
}

function checkBattleEnd() {
  const B = battle; if (!B || B.over) return;
  if (B.enemies.every(e => !e.alive)) { B.over = true; setTimeout(winBattle, 900); }
  else if (B.allies.every(a => a.p.hp <= 0)) { B.over = true; setTimeout(loseBattle, 900); }
}
async function winBattle() {
  const B = battle; if (!B) return;
  closeTarget();
  playVictory(audio);
  const exp = B.enemies.reduce((s, e) => s + e.exp, 0), ap = B.enemies.reduce((s, e) => s + e.ap, 0), gil = B.enemies.reduce((s, e) => s + e.gil, 0);
  S.exp += exp; S.ap += ap; S.gil += gil; S.battlesWon++;
  B.allies.forEach(a => { if (a.p.hp > 0) a.victory = true; });
  const v = $('victory'); v.innerHTML = `<h3>${t('victory')}</h3><div class="row"><span>${t('exp')}</span><b>${exp}</b></div><div class="row"><span>${t('ap')}</span><b>${ap}</b></div><div class="row"><span>${t('gil')}</span><b>${gil}</b></div><div class="small" style="margin-top:8px">▼</div>`;
  v.classList.remove('hidden');
  await new Promise(res => { let done = false; const h = () => { if (done) return; done = true; v.removeEventListener('pointerdown', h); res(); }; setTimeout(() => v.addEventListener('pointerdown', h), 600); setTimeout(h, 5000); });
  v.classList.add('hidden');
  await fade(1, 300);
  const snap = B.fieldSnapshot, cb = B.onWin;
  battle = null; mode = 'field';
  $('battle-ui').classList.add('hidden'); $('b-banner').classList.add('hidden');
  loadField(snap.scene, snap.pos); showFieldHud();
  await fade(0, 300);
  audio.play(S.escape ? 'escape' : 'field');
  cb && cb();
}
async function loseBattle() {
  const B = battle; if (!B) return; audio.stop(); audio.s('fail');
  await fade(1, 600);
  showOverlay(`<h2>${t('gameOver')}</h2><div class="ov-actions"><button class="ov-btn" id="ov-rb">${t('retryBattle')}</button></div>`);
  $('ov-rb').onclick = async () => {
    hideOverlay();
    for (const p of Object.values(S.party)) { p.hp = p.maxhp; p.mp = p.maxmp; }
    const snap = B.fieldSnapshot, enc = B.enc, arena = B.arena, cb = B.onWin;
    battle = null; mode = 'field'; $('battle-ui').classList.add('hidden');
    loadField(snap.scene, snap.pos);
    startBattle(enc, arena, cb);
  };
}

const camDir = new THREE.Vector3(), camMid = new THREE.Vector3();
// fit every actor between the top banner and the command windows, at any aspect
function frameBattle(time) {
  const B = battle, W = window.innerWidth, H = window.innerHeight, portrait = W < H;
  const intro = clamp(B.intro / 1.6, 0, 1);
  const az = (portrait ? -0.86 : -0.82) + Math.sin(time * 0.22) * 0.045 + intro * 0.9;
  const pitch = (portrait ? 0.56 : 0.3) + intro * 0.2;
  camDir.set(Math.sin(az) * Math.cos(pitch), Math.sin(pitch), Math.cos(az) * Math.cos(pitch));
  const pts = [...B.enemies, ...B.allies].flatMap((u) => u.pts);
  new THREE.Box3().setFromPoints(pts).getCenter(camMid);
  const hud = $('b-bottom').getBoundingClientRect().top || H * 0.75;
  const safe = { l: 8, r: W - 8, t: portrait ? 138 : 62, b: hud - 8 };
  camera.fov = portrait ? 40 : 34; camera.clearViewOffset(); camera.updateProjectionMatrix();
  let dist = 20, cx = W / 2, cy = H / 2;
  for (let i = 0; i < 6; i++) {
    camera.position.copy(camMid).addScaledVector(camDir, dist); camera.lookAt(camMid); camera.updateMatrixWorld();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of pts) { const p = project(q.x, q.y, q.z); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    cx = (x0 + x1) / 2; cy = (y0 + y1) / 2;
    if (i < 5) dist *= Math.max((x1 - x0) / (safe.r - safe.l), (y1 - y0) / (safe.b - safe.t));
  }
  B.safe = safe;
  const z = B.zoom && B.zoom.t > 0 ? Math.min(1, B.zoom.t * 3) : 0;
  if (z) { // close-up cut for spells and limit breaks
    const at = B.zoom.pos.clone(); at.y += 1.2;
    camera.position.copy(at).addScaledVector(camDir, dist * (1 - 0.45 * z)); camera.lookAt(at); cx = W / 2; cy = H / 2;
  }
  if (sceneRoot.fog) { sceneRoot.fog.near = dist + 3; sceneRoot.fog.far = dist + 48; }
  camera.setViewOffset(W, H, cx - (safe.l + safe.r) / 2, cy - (safe.t + safe.b) / 2, W, H);
  camera.updateMatrixWorld();
}
function updateBattle(dt, time) {
  const B = battle; if (!B) return;
  B.time += dt;
  const spd = opts.speed;
  if (B.intro > 0) B.intro -= dt;
  const subOpen = !$('b-sub').classList.contains('hidden');
  const paused = B.busy || B.over || dialogueOpen || B.intro > 0 || ended || (opts.atb === 'wait' && B.active !== null && (subOpen || targeting));
  if (!paused) {
    for (const a of B.allies) {
      if (a.p.hp <= 0) continue;
      if (a.atb < 100) a.atb = Math.min(100, a.atb + dt * spd * 22);
    }
    if (B.active === null) { const i = B.allies.findIndex(a => a.p.hp > 0 && a.atb >= 100); if (i >= 0) { B.active = i; B.allies[i].defending = false; updateBattleUI(); } }
    else {
      const bars = $('b-party').querySelectorAll('.bar.atb i'); B.allies.forEach((a, i) => { if (bars[i]) bars[i].style.width = a.atb + '%'; });
    }
    if (B.active !== null) { const bars = $('b-party').querySelectorAll('.bar.atb i'); B.allies.forEach((a, i) => { if (bars[i]) bars[i].style.width = a.atb + '%'; }); }
    if (!B.busy) {
      for (const e of B.enemies) {
        if (!e.alive) continue;
        e.atb += dt * spd * (e.kind === 'warden' ? 11 : 13);
        if (e.atb >= 100) { e.atb = 100; enemyTurn(e); break; }
      }
    }
    if (opts.cheat) for (const a of B.allies) a.p.limit = 100;
  }
  // refresh atb bars cheaply
  const bars = $('b-party').querySelectorAll('.bar.atb i'); B.allies.forEach((a, i) => { if (bars[i]) bars[i].style.width = a.atb + '%'; });
  for (const e of B.enemies) {
    const P = e.obj.userData.parts;
    if (e.kind === 'warden') {
      const target = e.tailUp ? -0.75 : 0.12;
      P.tail.rotation.x = lerp(P.tail.rotation.x, target, Math.min(1, dt * 3));
      P.muzzle.scale.setScalar(e.tailUp ? 1.5 + Math.sin(time * 12) * 0.35 : 1);
      if (e.tailUp && !paused) { e.tailTimer = (e.tailTimer || 0) + dt; if (e.tailTimer > 9) { e.tailUp = false; banner(t('tailDown'), 1000); } }
    }
    if (e.dying !== undefined && e.dying > 0) { e.dying -= dt; e.obj.rotation.z = (0.8 - e.dying) * 1.6; e.obj.position.y = -Math.max(0, 0.8 - e.dying) * 1.5; if (e.dying <= 0) e.obj.visible = false; }
    if (e.flash > 0) { e.flash -= dt; if (!e.moving) e.obj.position.x = e.x + Math.sin(time * 60) * 0.08; } else if (e.alive && !e.moving) e.obj.position.x = e.x;
    if (e.alive) animateChar(e.obj, time, false, dt);
  }
  B.allies.forEach((a, i) => {
    animateChar(a.obj, time + i, false, dt);
    if (a.victory) { a.obj.userData.parts.body.position.y = Math.abs(Math.sin(time * 5)) * 0.25; }
    if (a.p.hp <= 0) a.obj.rotation.x = lerp(a.obj.rotation.x, -Math.PI / 2.2, dt * 5);
    if (!a.obj.userData.attacking) a.obj.position.z = a.hit > 0 ? a.z + Math.sin(time * 50) * 0.08 : a.z;
    if (a.hit > 0) a.hit -= dt;
    a.obj.userData.parts.body.rotation.x = a.defending ? 0.25 : 0;
  });
  for (const an of B.anims || []) { if (an.tick) an.tick(dt); else if (an.spin) an.obj.rotation.y += an.spin * dt; }
  for (const v of B.vfx) { v.life += dt; const k = v.life / v.dur; v.g.scale.setScalar(1 + k * 0.6); v.g.traverse(o => { if (o.material && o.material.transparent) o.material.opacity = Math.max(0, 0.9 * (1 - k)); }); if (k >= 1) sceneRoot.remove(v.g); }
  B.vfx = B.vfx.filter(v => v.life < v.dur);
  if (B.zoom && B.zoom.t > 0) B.zoom.t -= dt;
  frameBattle(time);
  updateTargetArrow();
}

// ---------------- main loop ----------------
let last = performance.now(), elapsed = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; elapsed += dt;
  try {
    if (mode === 'title') updateTitle(dt, elapsed);
    else if (mode === 'intro') { updateIntro(dt); updateSteam(dt); }
    else if (mode === 'field') updateField(dt, elapsed);
    else if (mode === 'battle') updateBattle(dt, elapsed);
    if (S.escape) updateTimer(dt);
    renderer.render(sceneRoot, camera);
  } catch (err) { if (!window.__err) { window.__err = String(err && err.stack || err); console.error(err); } }
}

async function checkUpdate() {
  try { const r = await fetch(`version.json?ts=${Date.now()}`); if (!r.ok) return; const d = await r.json();
    if (d && d.build && d.build !== BUILD_VER) { const b = $('update-banner'); b.textContent = t('updateBanner'); b.classList.remove('hidden'); b.onclick = () => location.reload(); } } catch {}
}

window.__framing = () => battle && { safe: battle.safe, units: [...battle.enemies, ...battle.allies].map((u) => { const q = u.pts.map((v) => project(v.x, v.y, v.z)); return [u.kind || u.id, Math.min(...q.map(p => p.x)) | 0, Math.max(...q.map(p => p.x)) | 0, Math.min(...q.map(p => p.y)) | 0, Math.max(...q.map(p => p.y)) | 0]; }) };
window.__facing = () => { const B = battle; if (!B) return null; const c = (l) => l.reduce((v, u) => v.add(u.obj.position), new THREE.Vector3()).divideScalar(l.length); const dot = (u, to) => { const f = new THREE.Vector3(0, 0, 1).applyQuaternion(u.obj.quaternion); const d = to.clone().sub(u.obj.position).setY(0).normalize(); return +f.setY(0).normalize().dot(d).toFixed(2); }; return { allies: B.allies.map((a) => dot(a, c(B.enemies))), enemies: B.enemies.map((e) => dot(e, c(B.allies))) }; };
window.__heading = () => ({ lead: +player.rotation.y.toFixed(2), followers: followers.map((f) => +f.obj.rotation.y.toFixed(2)) });
window.__cam = () => ({ p: camera.position.toArray().map(v=>+v.toFixed(1)), fov: camera.fov, kids: sceneRoot.children.length });
window.LV7 = {
  get state() { return S; }, get mode() { return mode; }, get battle() { return battle; },
  get player() { return player ? { x: player.position.x, z: player.position.z } : null; },
  skipIntro() { const a = introObjs.after; endIntro(); if (a) a(); },
  async goto(scene, spawn) { battle = null; S.escape = false; ended = false; dialogueOpen = false; cineLock = false; $('dialogue').classList.add('hidden'); $('battle-ui').classList.add('hidden'); $('victory').classList.add('hidden'); document.body.classList.remove('alarm'); $('title').classList.add('hidden'); $('intro').classList.add('hidden'); introActive = false; mode = 'field'; hideOverlay(); loadField(scene, spawn); showFieldHud(); $('fade').style.opacity = 0; },
  flag(k, v = true) { S.flags[k] = v; },
  fight(enc = 'guards', arena = 'station') { startBattle(enc, arena, () => {}); },
  escape() { startEscape(); },
  teleport(x, z) { player.position.set(x, 0, z); trail = []; for (let i = 30; i >= 0; i--) trail.push(player.position.clone().add(new THREE.Vector3(0, 0, i * 0.3))); followers.forEach(f => f.obj.position.copy(player.position)); camTarget.copy(player.position); },
  talk(id) { talkNpc(id); },
  advance() { advanceDialogue(); },
  setLimit() { for (const p of Object.values(S.party)) p.limit = 100; if (battle) updateBattleUI(); },
  tailUp() { if (battle) { const e = battle.enemies.find(e => e.kind === 'warden'); if (e) { e.tailUp = true; e.tailTimer = 0; } } },
  useInter(i = 0) { useInter(field.content.inter[i]); },
  inters() { return field.content.inter.map(i => i.type + ':' + i.id); },
};

applyLang();
checkUpdate();
fade(1, 0);
showTitle();
requestAnimationFrame(loop);
