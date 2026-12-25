// Chrono Lanza — first chapter vertical slice
import { sprite } from './sprites.js';
import * as AU from './audio.js';

const BUILD = 'v1.0.0';
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const TS = 16;

// ---------------- i18n ----------------
let lang = 'en';
try { lang = localStorage.getItem('cl_lang') || ((navigator.language || '').startsWith('ja') ? 'ja' : 'en'); } catch {}
const L = {
 en: {
  title:'CHRONO LANZA', sub:'Chapter 1 · The Honeyvale Grand Fair', newGame:'New Game', cont:'Continue', options:'Options',
  home:'Home', tapStart:'Tap to start', langName:'日本語', music:'Music', on:'ON', off:'OFF', back:'Back',
  dpad:'Touch D-Pad', cheat:'Cheat Code', cheatPh:'Enter code', cheatOk:'AMSABABY! Max HP/MP, all Techs & Dual Techs, 999 Silver Points & 9999 Gold!',
  cheatBad:'That code did nothing.', update:'New version available — tap to update',
  attack:'Attack', tech:'Tech', item:'Item', dual:'Dual Tech', speed:'Speed', auto:'AUTO', manual:'MANUAL',
  cyclone:'Cyclone', cycloneD:'Spin slash: hits foes around the target', flame:'Flame Toss', flameD:'Fireball that pierces foes in a line',
  bolt:'Bolt Shot', boltD:'Crossbow bolt: heavy single hit', heal:'Mend', healD:'Restore HP to one ally',
  frogslash:'Frog Slash', frogslashD:'Knightly slash: heavy damage',
  firewhirl:'Fire Whirl', firewhirlD:'Pinco + Pooh: flaming cyclone hits every foe',
  xstrike:'X-Strike', xstrikeD:'Pinco + Mr Bean: crossing slashes',
  sparkarrow:'Spark Bolt', sparkarrowD:'Pooh + Kaise: lightning bolt',
  tonic:'Honey Tonic', ether:'Mint Drop', items:'Items', mp:'MP', hp:'HP',
  silver:'Silver Pts', gold:'Gold', target:'Choose a target', notEnough:'Not enough MP!',
  victory:'Victory!', gotGold:'Gold', gotSp:'Silver Pts',
  bellTitle:'TEST OF STRENGTH', bellHint:'Tap when the marker is in the gold zone!', bellGo:'Tap to swing!',
  chugTitle:'SODA CHUG', chugHint:'Tap fast to chug the soda before time runs out!', time:'Time',
  tries:'Swing', result:'Result', prize:'Prize', again:'Play Again', leave:'Leave', perfect:'PERFECT!', great:'Great!', good:'Good!', weak:'Weak...',
  spWon:'Silver Points won', shop:'Prize Booth', buy:'Buy', sold:'Not enough Silver Points', bought:'Got',
  chapter:'Chapter 1 Complete!', stats:'Adventure Record', battles:'Battles won', duals:'Dual Techs used', steps:'Steps',
  replay:'Play Again', toTitle:'Title', era1000:'Honeyvale Grand Fair — 1000 AD', era600:'Mistwood Forest — 600 AD',
  pause:'Menu', save:'Saved', resume:'Resume', saveGame:'Save', quit:'Title Screen',
  gameover:'The party has fallen...', retry:'Try Again', bossWarn:'Iron Chancellor begins to spin! Physical attacks will be countered!',
  aoeWarn:'Iron Chancellor is charging a shockwave!', counter:'Counter!', miss:'Miss', level:'Lv',
  interact:'A', fairDone:'',
 },
 ja: {
  title:'クロノ・ランザ', sub:'第1章 ・ ハニーヴェイル大博覧会', newGame:'はじめから', cont:'つづきから', options:'オプション',
  home:'ホーム', tapStart:'タップしてスタート', langName:'English', music:'音楽', on:'オン', off:'オフ', back:'もどる',
  dpad:'タッチ十字キー', cheat:'チートコード', cheatPh:'コードを入力', cheatOk:'AMSABABY発動！HP/MP最大、全技・連携技解放、シルバーポイント999＆9999ゴールド！',
  cheatBad:'何も起きなかった。', update:'新しいバージョンがあります — タップで更新',
  attack:'たたかう', tech:'わざ', item:'アイテム', dual:'連携技', speed:'速度', auto:'オート', manual:'マニュアル',
  cyclone:'サイクロン', cycloneD:'回転斬り：ターゲットの周りの敵を攻撃', flame:'フレイムトス', flameD:'直線上の敵を貫く火の玉',
  bolt:'ボルトショット', boltD:'クロスボウの一撃：単体に大ダメージ', heal:'ヒール', healD:'味方ひとりのHPを回復',
  frogslash:'フロッグスラッシュ', frogslashD:'騎士の斬撃：大ダメージ',
  firewhirl:'ファイアワール', firewhirlD:'ピンコ＋プー：炎の竜巻で敵全体を攻撃',
  xstrike:'クロススラッシュ', xstrikeD:'ピンコ＋ビーン：交差する斬撃',
  sparkarrow:'スパークボルト', sparkarrowD:'プー＋カイセ：稲妻の一撃',
  tonic:'ハチミツドリンク', ether:'ミントドロップ', items:'アイテム', mp:'MP', hp:'HP',
  silver:'シルバー', gold:'ゴールド', target:'ターゲットを選んでね', notEnough:'MPが足りない！',
  victory:'勝利！', gotGold:'ゴールド', gotSp:'シルバー',
  bellTitle:'ちからくらべ', bellHint:'マーカーが金色のエリアに来たらタップ！', bellGo:'タップでスイング！',
  chugTitle:'ソーダ早飲み', chugHint:'時間内に連打してソーダを飲み干そう！', time:'残り',
  tries:'回目', result:'結果', prize:'賞品', again:'もう一回', leave:'やめる', perfect:'パーフェクト！', great:'すごい！', good:'いいね！', weak:'うーん…',
  spWon:'シルバーポイント獲得', shop:'景品交換所', buy:'交換', sold:'シルバーポイントが足りない', bought:'手に入れた',
  chapter:'第1章 クリア！', stats:'冒険の記録', battles:'勝利した戦い', duals:'連携技の回数', steps:'歩数',
  replay:'もう一度あそぶ', toTitle:'タイトル', era1000:'ハニーヴェイル大博覧会 — 1000年', era600:'ミストウッドの森 — 600年',
  pause:'メニュー', save:'セーブしました', resume:'もどる', saveGame:'セーブ', quit:'タイトルへ',
  gameover:'パーティは倒れてしまった…', retry:'やり直す', bossWarn:'アイアン・チャンセラーが回転し始めた！物理攻撃は反撃される！',
  aoeWarn:'アイアン・チャンセラーが衝撃波をためている！', counter:'カウンター！', miss:'ミス', level:'Lv',
  interact:'A',
 }
};
const t = (k) => (L[lang] && L[lang][k]) || L.en[k] || k;
const tx = (o) => (o && typeof o === 'object') ? (o[lang] || o.en) : o;

// ---------------- characters ----------------
const CHARS = {
 pinco: { name:{en:'Pinco', ja:'ピンコ'}, maxhp:120, maxmp:14, atk:16, spd:1.0, techs:['cyclone'] },
 pooh:  { name:{en:'Pooh', ja:'プー'}, maxhp:100, maxmp:18, atk:12, spd:0.92, techs:['flame'] },
 bean:  { name:{en:'Mr Bean', ja:'ミスター・ビーン'}, maxhp:150, maxmp:12, atk:19, spd:0.85, techs:['frogslash'] },
 kaise: { name:{en:'Kaise', ja:'カイセ'}, maxhp:105, maxmp:20, atk:13, spd:0.95, techs:['bolt','heal'] },
};
const TECHS = {
 cyclone:{mp:2, pow:1.5, kind:'circle', r:26},
 flame:{mp:2, pow:1.6, kind:'line'},
 bolt:{mp:3, pow:2.2, kind:'single'},
 heal:{mp:3, pow:0, kind:'heal'},
 frogslash:{mp:2, pow:2.0, kind:'single'},
};
const DUALS = [
 {id:'firewhirl', pair:['pinco','pooh'], mp:4, pow:2.4},
 {id:'xstrike', pair:['pinco','bean'], mp:4, pow:3.0},
 {id:'sparkarrow', pair:['pooh','kaise'], mp:4, pow:2.6},
];

// ---------------- state ----------------
const G = {
 screen:'title', map:'fair', px:0, py:0, dir:'d', moving:false, walkT:0,
 party:['pinco'], followers:[], flags:{}, silver:0, gold:0, items:{tonic:3, ether:1},
 stats:{battles:0, duals:0, steps:0, time:0},
 showDpad:false, speed:1, auto:false, cheat:false,
 dlg:null, cut:null, battle:null, mini:null, fade:0, fadeDir:0, banner:null, bannerT:0,
 cam:{x:0,y:0}, shake:0, time:0, menu:null, warp:null, ending:null, over:false,
 unlockedDuals:false,
};
const partyState = {};
function resetParty() {
  for (const k in CHARS) partyState[k] = { hp: CHARS[k].maxhp, mp: CHARS[k].maxmp, lv: 1 };
}
resetParty();

// ---------------- maps ----------------
// legend: . grass, , flower grass, : cobble, = dirt path, T tree, t bush, f fence, W building wall, R roof,
// F fountain, B bell tower, S stall, M strength bell, D soda stand, P telepod, C chest, # stone wall, ~ water,
// c cathedral pillar, r carpet, s stone floor, X cathedral door, ^ cliff/forest edge
function mkMap(w, h, fill) { return Array.from({length:h}, () => Array(w).fill(fill)); }
function rect(m, x, y, w, h, c) { for (let j=y;j<y+h;j++) for (let i=x;i<x+w;i++) if (m[j] && i>=0 && i<m[j].length) m[j][i]=c; }
function buildFair() {
  const W=26, H=44; const m = mkMap(W,H,'.');
  // grass variation
  for (let y=0;y<H;y++) for (let x=0;x<W;x++) if ((x*7+y*13)%11===0) m[y][x]=',';
  // outer trees
  rect(m,0,0,W,2,'T'); rect(m,0,0,2,H,'T'); rect(m,W-2,0,2,H,'T'); rect(m,0,H-1,W,1,'f');
  // entrance gap at bottom
  rect(m,11,H-1,4,1,':');
  // main cobble plaza
  rect(m,4,6,18,34,':');
  // paths
  rect(m,11,4,4,38,':');
  // bell tower at top center
  rect(m,10,1,6,4,'R'); m[4][12]='B'; m[4][13]='B';
  // fountain center
  rect(m,11,19,4,3,'F');
  // stalls left/right
  rect(m,4,10,4,3,'S'); rect(m,18,10,4,3,'S');
  rect(m,4,28,4,3,'D'); rect(m,18,28,4,3,'S');
  // strength bell
  rect(m,18,16,3,3,'M');
  // telepod platform north
  rect(m,9,6,8,3,'='); rect(m,12,6,2,2,'P');
  // trees inside corners
  for (const [x,y] of [[3,5],[22,5],[3,40],[22,40],[3,24],[22,24],[3,14],[22,36]]) m[y][x]='T';
  for (const [x,y] of [[6,37],[19,37],[8,15],[17,23],[7,24]]) m[y][x]='t';
  // prize booth
  rect(m,5,33,3,2,'S');
  return m;
}
function buildForest() {
  const W=24, H=52; const m = mkMap(W,H,'.');
  for (let y=0;y<H;y++) for (let x=0;x<W;x++) if ((x*5+y*3)%7===0) m[y][x]=',';
  // dense trees everywhere except path
  for (let y=0;y<H;y++) for (let x=0;x<W;x++) {
    const edge = x<3 || x>W-4;
    if (edge) m[y][x]='T';
  }
  rect(m,0,0,W,2,'T');
  // winding path from bottom to top
  const path = [];
  for (let y=H-1;y>=3;y--) {
    const cx = 12 + Math.round(Math.sin(y*0.28)*4);
    for (let x=cx-2;x<=cx+2;x++) m[y][x]='=';
    path.push([cx,y]);
  }
  // clearings
  rect(m,5,40,6,5,'.'); rect(m,14,30,6,5,'.'); rect(m,4,20,6,5,'.');
  // scattered trees near path edges
  for (let y=4;y<H-2;y+=3) for (let x=3;x<W-3;x++) {
    if (m[y][x]!=='=' && (x*3+y*7)%5===0 && m[y][x]!=='T') m[y][x]='T';
  }
  // bushes
  for (let y=5;y<H-2;y+=4) for (let x=3;x<W-3;x++) if (m[y][x]==='.' && (x+y*2)%6===0) m[y][x]='t';
  // cathedral gate at top
  rect(m,8,0,8,3,'#'); rect(m,11,1,2,2,'X');
  rect(m,9,3,6,2,'s');
  // pond
  rect(m,16,44,4,3,'~');
  return m;
}
function buildCathedral() {
  const W=20, H=34; const m = mkMap(W,H,'s');
  rect(m,0,0,W,2,'#'); rect(m,0,0,2,H,'#'); rect(m,W-2,0,2,H,'#'); rect(m,0,H-1,W,1,'#');
  rect(m,9,H-1,2,1,'s');
  // carpet
  rect(m,8,3,4,H-4,'r');
  // pillars
  for (let y=6;y<H-3;y+=6) { m[y][4]='c'; m[y][5]='c'; m[y][14]='c'; m[y][15]='c'; }
  // altar top
  rect(m,7,2,6,2,'#');
  // side windows markers handled in draw
  return m;
}
const MAPS = {
 fair: { tiles: buildFair(), w:26, h:44, bgm:'fair', era:'era1000' },
 forest: { tiles: buildForest(), w:24, h:52, bgm:'forest', era:'era600' },
 cathedral: { tiles: buildCathedral(), w:20, h:34, bgm:'forest', era:'era600' },
};
const SOLID = new Set(['T','t','f','W','R','F','B','S','M','D','P','#','~','c','X']);

// NPCs and objects per map
const NPCS = {
 fair: [
  {id:'asmon', spr:'asmon', x:19.5, y:20.2, name:{en:'Asmon',ja:'アズモン'}},
  {id:'soda', spr:'folk2', x:6, y:32.2, name:{en:'Soda Seller',ja:'ソーダ売り'}},
  {id:'mogu', spr:'mogu', x:3.0, y:33.5, name:{en:'Mogu Mogu',ja:'モグモグ'}},
  {id:'prize', spr:'folk4', x:6.5, y:36.2, name:{en:'Prize Booth',ja:'景品交換所'}},
  {id:'kaise', spr:'kaise_d', x:13, y:23.4, name:{en:'Kaise',ja:'カイセ'}, hideIf:'kaiseFollow'},
  {id:'pooh', spr:'pooh_d', x:13, y:9.3, name:{en:'Pooh',ja:'プー'}, hideIf:'warped'},
  {id:'f1', spr:'folk1', x:8.5, y:26, wander:true},
  {id:'f2', spr:'folk3', x:16.5, y:33, wander:true},
  {id:'f3', spr:'kid', x:9, y:14.5, wander:true},
  {id:'f4', spr:'folk2', x:17, y:13, wander:true},
  {id:'f5', spr:'folk4', x:10, y:36},
 ],
 forest: [
  {id:'bean', spr:'bean_d', x:12, y:27, name:{en:'Mr Bean',ja:'ミスター・ビーン'}, hideIf:'beanJoined'},
 ],
 cathedral: [
  {id:'kaiseCap', spr:'kaise_u', x:10, y:4.2, name:{en:'Kaise',ja:'カイセ'}, hideIf:'rescued'},
 ],
};

// enemy groups (on-map)
const ENEMY_DEF = {
 imp:{spr:'imp', name:{en:'Red Imp',ja:'レッドインプ'}, hp:42, atk:9, spd:0.75, gold:12, sp:1, exp:1},
 goblin:{spr:'goblin', name:{en:'Moss Goblin',ja:'モスゴブリン'}, hp:60, atk:11, spd:0.62, gold:16, sp:1, exp:1},
 guard:{spr:'guard', name:{en:'Iron Guard',ja:'アイアンガード'}, hp:85, atk:14, spd:0.7, gold:24, sp:2, exp:1},
 boss:{spr:'boss', name:{en:'Iron Chancellor',ja:'アイアン・チャンセラー'}, hp:620, atk:18, spd:0.8, gold:200, sp:10, exp:1, boss:true},
};
const GROUPS = {
 forest: [
  {id:'g1', members:[['imp',9,44],['imp',13,43]]},
  {id:'g2', members:[['goblin',15,36],['imp',17,35],['imp',14,34]]},
  {id:'g3', members:[['goblin',8,31],['goblin',10,30]]},
  {id:'g4', members:[['imp',7,22],['imp',9,21],['goblin',6,23]]},
  {id:'g5', members:[['goblin',14,15],['imp',16,14],['goblin',13,13]]},
  {id:'g6', members:[['imp',11,9],['goblin',13,8]]},
 ],
 cathedral: [
  {id:'c1', members:[['guard',6,26],['guard',13,25]]},
  {id:'c2', members:[['guard',7,17],['guard',12,17],['imp',10,16]]},
  {id:'c3', members:[['guard',6,10],['guard',13,10]]},
  {id:'boss', members:[['boss',10,7]], boss:true},
 ],
};
let enemies = [];
function spawnEnemies(map) {
  enemies = [];
  const gs = GROUPS[map] || [];
  for (const g of gs) {
    if (G.flags['dead_' + g.id]) continue;
    if (g.boss && !G.flags.beanJoined) continue;
    g.members.forEach(([type,x,y], i) => {
      const d = ENEMY_DEF[type];
      enemies.push({ gid:g.id, type, spr:d.spr, x:x*TS+8, y:y*TS+12, hx:x*TS+8, hy:y*TS+12, hp:d.hp, maxhp:d.hp, boss:!!d.boss, wt:Math.random()*3, face:1, dead:false, hurt:0, atb:Math.random()*0.4, state:'idle', ox:0 });
    });
  }
}

// ---------------- helpers ----------------
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const dist = (a,b,c,d)=>Math.hypot(a-c,b-d);
function tileAt(map, tx, ty) { const m = MAPS[map]; if (tx<0||ty<0||tx>=m.w||ty>=m.h) return 'T'; return m.tiles[ty][tx]; }
function solidAt(map, x, y) {
  // feet box
  for (const [ox,oy] of [[-5,0],[5,0],[-5,-4],[5,-4]]) {
    const tx = Math.floor((x+ox)/TS), ty = Math.floor((y+oy)/TS);
    if (SOLID.has(tileAt(map, tx, ty))) return true;
  }
  for (const n of NPCS[map] || []) {
    if (n.hideIf && G.flags[n.hideIf]) continue;
    if (n.gone) continue;
    const nx = n.cx ?? n.x*TS+8, ny = n.cy ?? n.y*TS+12;
    if (Math.abs(nx-x) < 10 && Math.abs(ny-y) < 8) return true;
  }
  return false;
}

// ---------------- view ----------------
let VW = 176, VH = 320, SCALE = 2, OX = 0, OY = 0;
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const portrait = h >= w;
  VW = portrait ? 208 : 320;
  VH = Math.round(VW * h / w);
  if (!portrait && VH < 150) { VH = 150; VW = Math.round(VH * w / h); }
  // integer scale in device pixels when possible
  // fill the screen; nearest-neighbor keeps pixels crisp
  SCALE = (w * dpr) / VW;
  OX = Math.round((cv.width - VW * SCALE) / 2); OY = Math.round((cv.height - VH * SCALE) / 2);
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize);
resize();

// ---------------- input ----------------
const keys = { up:false, down:false, left:false, right:false };
let tapTarget = null;
const uiButtons = []; // rebuilt each frame: {x,y,w,h,id,data}
function addBtn(x,y,w,h,id,data) { uiButtons.push({x,y,w,h,id,data}); }
function screenToLogical(e) {
  const r = cv.getBoundingClientRect();
  const dpr = cv.width / r.width;
  return { x: ((e.clientX - r.left) * dpr - OX) / SCALE, y: ((e.clientY - r.top) * dpr - OY) / SCALE };
}
let ptrDown = null;
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); AU.audioReady();
  const p = screenToLogical(e);
  ptrDown = p;
  // dpad press
  if (G.showDpad && G.screen === 'play' && !G.dlg && !G.battle?.menu) {
    const d = dpadHit(p);
    if (d) { keys[d] = true; ptrDown.dpad = d; return; }
    if (aBtnHit(p)) { ptrDown.a = true; return; }
  }
}, {passive:false});
cv.addEventListener('pointermove', (e) => {
  if (!ptrDown) return;
  const p = screenToLogical(e);
  if (ptrDown.dpad) { const d = dpadHit(p); for (const k in keys) keys[k] = false; if (d) { keys[d] = true; ptrDown.dpad = d; } }
  ptrDown.moved = ptrDown.moved || dist(p.x,p.y,ptrDown.x,ptrDown.y) > 6;
});
cv.addEventListener('pointerup', (e) => {
  if (!ptrDown) return;
  const p = screenToLogical(e);
  const wasDpad = ptrDown.dpad, wasA = ptrDown.a;
  for (const k in keys) keys[k] = false;
  ptrDown = null;
  if (wasDpad) return;
  if (wasA) { interact(); return; }
  handleTap(p);
});
cv.addEventListener('pointercancel', () => { ptrDown = null; for (const k in keys) keys[k] = false; });
document.addEventListener('touchmove', (e) => e.preventDefault(), {passive:false});

function dpadGeom() { const s = 18; const cx = 34, cy = VH - 44; return {s, cx, cy}; }
function dpadHit(p) {
  const {s, cx, cy} = dpadGeom();
  const dx = p.x - cx, dy = p.y - cy;
  if (Math.abs(dx) > s*1.7 || Math.abs(dy) > s*1.7) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}
function aBtnHit(p) { const cx = VW - 28, cy = VH - 44; return dist(p.x,p.y,cx,cy) < 17; }

function handleTap(p) {
  // UI buttons topmost first
  for (let i = uiButtons.length - 1; i >= 0; i--) {
    const b = uiButtons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { onButton(b.id, b.data); return; }
  }
  if (G.screen === 'title') return;
  if (G.dlg) { advanceDlg(); return; }
  if (G.mini) { miniTap(p); return; }
  if (G.ending || G.over) return;
  if (G.warp) return;
  if (G.cut) return;
  if (G.battle) { battleTap(p); return; }
  if (G.screen === 'play') {
    // tap world: if tapped near npc/object and close, interact; else walk
    const wx = p.x + G.cam.x, wy = p.y + G.cam.y;
    for (const n of NPCS[G.map] || []) {
      if (n.hideIf && G.flags[n.hideIf]) continue;
      const nx = n.cx ?? n.x*TS+8, ny = n.cy ?? n.y*TS+12;
      if (Math.abs(wx-nx) < 11 && wy < ny+4 && wy > ny-26) {
        if (dist(G.px, G.py, nx, ny) < 30) { talkTo(n); return; }
        tapTarget = { x: nx, y: ny + 16, npc: n };
        return;
      }
    }
    tapTarget = { x: wx, y: wy };
  }
}

// ---------------- dialogue ----------------
function say(lines, done) {
  G.dlg = { lines: lines.slice(), i: 0, ch: 0, done };
  tapTarget = null;
  AU.sfx('blip');
}
function advanceDlg() {
  const d = G.dlg; if (!d) return;
  const line = d.lines[d.i];
  const text = tx(line.text !== undefined ? line.text : line);
  if (d.ch < text.length) { d.ch = text.length; return; }
  d.i++; d.ch = 0;
  if (d.i >= d.lines.length) { G.dlg = null; const f = d.done; if (f) f(); }
  else AU.sfx('blip');
}
const DL = (who, en, ja) => ({ who, text:{en, ja} });

// ---------------- story ----------------
function startNewGame() {
  G.flags = {}; G.party = ['pinco']; G.silver = 0; G.gold = 0; G.items = {tonic:3, ether:1};
  G.stats = {battles:0, duals:0, steps:0, time:0}; resetParty();
  G.screen = 'play'; G.ending = null; G.over = false; G.battle = null; G.mini = null; G.warp = null; G.menu = null;
  enterMap('fair', 13, 41, 'u');
  AU.playBgm('fair');
  showBanner(t('era1000'));
  say([
    DL('pinco', "What a beautiful day! The Honeyvale Grand Fair only comes once a millennium.", "なんていい天気なんだ！ハニーヴェイル大博覧会は千年に一度しか開かれないんだ。"),
    DL(null, "Explore the fair! Try the Test of Strength bell and the Soda Chug to earn Silver Points. Tap to walk, or use the D-Pad from the menu.", "博覧会を探検しよう！ちからくらべの鐘やソーダ早飲みでシルバーポイントを集めよう。タップで歩くか、メニューの十字キーを使ってね。"),
  ]);
}
function enterMap(map, tx_, ty_, dir) {
  G.map = map; G.px = tx_*TS+8; G.py = ty_*TS+12; G.dir = dir || 'd';
  tapTarget = null; G.followers = []; G.dlg = null;
  G.trail = [];
  const back = dir === 'u' ? 1 : dir === 'd' ? -1 : 0;
  for (let i = 12; i >= 0; i--) G.trail.push({ x: G.px + (dir === 'l' ? i*4 : dir === 'r' ? -i*4 : 0), y: G.py + back * i * 4 + (back === 0 ? i*4 : 0), dir: dir || 'd' });
  spawnEnemies(map);
  updateCam(true);
  AU.playBgm(MAPS[map].bgm);
}
function showBanner(s) { G.banner = s; G.bannerT = 2.6; }

function talkTo(n) {
  faceToward(n.cx ?? n.x*TS+8, n.cy ?? n.y*TS+12);
  switch (n.id) {
    case 'asmon':
      say([DL('asmon', "Hey. I'm Asmon, the fair's strongman. Think you can ring the bell? Step up and test your strength!", "よう。俺はアズモン、この博覧会の力自慢だ。あの鐘を鳴らせると思うか？力試しに挑戦してみろ！")], () => openMini('bell'));
      break;
    case 'soda':
      say([DL('soda', "Fresh honey soda! Care for a chugging contest? Drink it all before time runs out!", "できたてのハニーソーダだよ！早飲み勝負はどう？時間内に飲み干してね！")], () => openMini('chug'));
      break;
    case 'mogu':
      say([DL('mogu', "Mogu mogu! ...Mogu is happy you came to the fair. Mogu dug this nice mound all morning.", "モグモグ！…モグは博覧会に来てくれてうれしいモグ。朝からずっとこのいい盛り土を掘ったモグ。")]);
      break;
    case 'prize': {
      openShop(); break;
    }
    case 'kaise': kaiseScene(); break;
    case 'pooh': poohScene(); break;
    case 'bean': beanScene(); break;
    case 'kaiseCap':
      say([DL('kaise', "Pinco! Is that you? I'm all right... please be careful!", "ピンコ！あなたなの？私は大丈夫…気をつけて！")]);
      break;
    default: {
      const lines = [
        ["The bell tower is a thousand years old, they say!", "あの鐘楼は千年もの歴史があるんだって！"],
        ["Did you see the inventor's demonstration? It's up north!", "発明家の実験、見た？北のほうでやってるよ！"],
        ["I won a stuffed Mogu at the prize booth!", "景品交換所でモグのぬいぐるみをもらったよ！"],
        ["Honey candy! Get your honey candy!", "ハニーキャンディはいかが！"],
      ];
      const l = lines[Math.floor(Math.random()*lines.length)];
      say([DL(null, l[0], l[1])]);
    }
  }
}
function faceToward(x, y) {
  const dx = x - G.px, dy = y - G.py;
  if (Math.abs(dx) > Math.abs(dy)) G.dir = dx > 0 ? 'r' : 'l'; else G.dir = dy > 0 ? 'd' : 'u';
}
function interact() {
  if (G.dlg) { advanceDlg(); return; }
  if (G.screen !== 'play' || G.battle || G.cut || G.mini) return;
  const fx = G.px + (G.dir==='l'?-14:G.dir==='r'?14:0), fy = G.py + (G.dir==='u'?-14:G.dir==='d'?14:0);
  let best = null, bd = 26;
  for (const n of NPCS[G.map] || []) {
    if (n.hideIf && G.flags[n.hideIf]) continue;
    const nx = n.cx ?? n.x*TS+8, ny = n.cy ?? n.y*TS+12;
    const d = Math.min(dist(fx, fy, nx, ny), dist(G.px, G.py, nx, ny));
    if (d < bd) { bd = d; best = n; }
  }
  if (best) talkTo(best);
}

function kaiseScene() {
  if (G.flags.metKaise) return;
  G.flags.metKaise = true;
  G.cut = { type:'bump', t:0 };
}
function poohScene() {
  if (!G.flags.metKaise) {
    say([DL('pooh', "Hi hi! I'm Pooh, genius inventor! My Telepod is almost ready. Go enjoy the fair first, hehe!", "やっほー！ぼくは天才発明家のプー！テレポッドはもうすぐ完成だよ。まずは博覧会を楽しんでおいで、へへ！")]);
    return;
  }
  if (G.flags.warped) return;
  say([
    DL('pooh', "Pinco! And you brought a friend! Welcome to the amazing Telepod!", "ピンコ！お友だちも連れてきたんだね！すごいテレポッドへようこそ！"),
    DL('kaise', "A Telepod? What does it do?", "テレポッド？何ができるの？"),
    DL('pooh', "Stand on the left pad, and it zaps you to the right pad! Totally safe. Probably!", "左の台に乗ると、右の台までピューンと転送するんだ！ぜったい安全。たぶんね！"),
    DL('kaise', "I'll try it! It looks like fun.", "私がやってみる！楽しそう。"),
  ], () => { G.cut = { type:'telepod', t:0, phase:0 }; });
}
function beanScene() {
  say([
    DL('bean', "Halt, travelers! ...Oh, you don't look like the Chancellor's iron soldiers.", "止まれ、旅の者よ！…おや、そなたらは宰相の鉄の兵士ではないようだな。"),
    DL('pooh', "Chancellor? We're looking for our friend Kaise! She has long black hair and a glowing pendant.", "宰相？ぼくたちは友だちのカイセを探してるんだ！長い黒髪で、光るペンダントを持ってるよ。"),
    DL('bean', "The maiden with the pendant! The Iron Chancellor seized her and carried her to the cathedral. He believes her pendant holds the old royal power.", "ペンダントの娘御か！アイアン・チャンセラーが彼女を捕らえ、大聖堂へ連れ去ったのだ。ペンダントに古の王家の力が宿ると信じているのだ。"),
    DL('pinco', "Then we're going to the cathedral. Will you help us?", "なら大聖堂へ行く。手を貸してくれるか？"),
    DL('bean', "On my honor as a knight! I shall fight beside you. Follow the path north!", "騎士の誇りにかけて！共に戦おう。北の道を進むのだ！"),
  ], () => { G.flags.beanJoined = true; if (!G.party.includes('bean')) G.party.push('bean'); spawnEnemies('forest'); AU.sfx('win'); showBanner(lang==='ja' ? 'ミスター・ビーンが仲間になった！' : 'Mr Bean joined the party!'); });
}

// ---------------- cutscenes ----------------
function updateCut(dt) {
  const c = G.cut; if (!c) return;
  c.t += dt;
  if (c.type === 'bump') {
    if (c.t < 0.6) { G.dir = 'u'; G.py -= dt*30; G.walkT += dt*8; }
    else if (!c.said) {
      c.said = true; AU.sfx('bump'); G.shake = 4;
      say([
        DL('kaise', "Oof! Oh no, are you all right? I'm so sorry, I wasn't looking!", "きゃっ！あら、大丈夫？ごめんなさい、よそ見をしていて！"),
        DL(null, "A silver pendant falls to the cobblestones and glints in the sun.", "銀のペンダントが石畳に落ち、日の光できらりと輝いた。"),
        DL('pinco', "Here, you dropped this. It's beautiful.", "ほら、落としものだよ。きれいなペンダントだね。"),
        DL('kaise', "Thank you! It's a family heirloom. I'm Kaise. Are you enjoying the fair?", "ありがとう！家に伝わる宝物なの。私はカイセ。博覧会、楽しんでる？"),
        DL('pinco', "I'm Pinco! Want to look around together?", "ぼくはピンコ！一緒に見て回らない？"),
        DL('kaise', "I'd love to! I heard there's an inventor's demonstration up north.", "ぜひ！北のほうで発明家の実験があるって聞いたの。"),
      ], () => { G.cut = null; if (!G.party.includes('kaise')) G.party.push('kaise'); G.flags.kaiseFollow = true; showBanner(lang==='ja' ? 'カイセが一緒に歩くことに！' : 'Kaise will walk with you!'); });
    }
  } else if (c.type === 'telepod') {
    if (c.phase === 0) { // kaise walks onto pad
      c.phase = 1;
    }
    if (c.t > 1.2 && !c.flash) { c.flash = true; AU.sfx('warp'); }
    if (c.t > 2.6 && !c.said) {
      c.said = true; G.flags.kaiseGone = true;
      say([
        DL('pooh', "Wh-what?! The pendant reacted with my Telepod! She didn't go to the other pad... she vanished!", "な、なに！？ペンダントがぼくのテレポッドと反応した！？反対の台に行かずに…消えちゃった！"),
        DL('pinco', "Kaise! Where did she go?", "カイセ！どこへ行ったんだ？"),
        DL('pooh', "Look, the pendant left a time ripple. It pulled her back through the ages... to 600 AD!", "見て、ペンダントが時の波紋を残してる。彼女は時代をさかのぼって…600年へ引っぱられたんだ！"),
        DL('pinco', "Then send me after her!", "ならぼくも送ってくれ！"),
        DL('pooh', "I'm coming too! It's my invention, after all. Step onto the pad!", "ぼくも行くよ！ぼくの発明だもんね。台に乗って！"),
      ], () => { G.cut = null; startWarp(); });
    }
  } else if (c.type === 'arrive') {
    if (c.t > 0.8 && !c.said) {
      c.said = true;
      showBanner(t('era600'));
      say([
        DL('pooh', "We made it! This is Mistwood Forest... 400 years in the past.", "着いたよ！ここはミストウッドの森…400年前の時代だ。"),
        DL('pinco', "Kaise must be somewhere nearby. Let's search the forest.", "カイセはこの近くにいるはず。森を探そう。"),
        DL(null, "Monsters roam these woods. Battles begin right here on the map — no battle screen! When your ATB gauge fills, choose an action.", "この森には魔物がうろついている。戦いはこのマップ上でそのまま始まる！ATBゲージがたまったら行動を選ぼう。"),
      ], () => { G.cut = null; });
    }
  } else if (c.type === 'rescue') {
    if (c.t > 0.5 && !c.said) {
      c.said = true;
      G.flags.rescued = true;
      say([
        DL('kaise', "You came for me! Thank you, everyone.", "助けに来てくれたのね！みんな、ありがとう。"),
        DL('bean', "My lady, you are safe now. The Chancellor's spell is broken.", "姫君、もう安心ですぞ。宰相の呪縛は解けました。"),
        DL('pooh', "The pendant is glowing again! I think it can open a gate back home.", "ペンダントがまた光ってる！これで家に帰るゲートを開けると思う。"),
        DL('pinco', "Then let's go home — together.", "じゃあ、みんなで帰ろう。"),
      ], () => { G.cut = null; G.ending = { t: 0 }; AU.playBgm('ending'); AU.sfx('win'); saveGame(); });
    }
  }
}
function startWarp() {
  G.warp = { t: 0 };
  AU.playBgm('warp'); AU.sfx('warp');
  G.party = ['pinco','pooh'];
}
function updateWarp(dt) {
  const w = G.warp; if (!w) return;
  w.t += dt;
  if (w.t > 5.2 && !w.done) {
    w.done = true; G.warp = null; G.flags.warped = true; G.flags.kaiseFollow = false;
    enterMap('forest', 12, 49, 'u');
    G.cut = { type:'arrive', t:0 };
  }
}

// ---------------- minigames ----------------
function openMini(kind) {
  if (kind === 'bell') G.mini = { kind, phase:'ready', tries:0, score:0, pos:0, spd:1.1, dir:1, results:[] };
  else G.mini = { kind, phase:'ready', taps:0, time:6, goal:28 };
}
function miniTap(p) {
  const m = G.mini; if (!m) return;
  if (m.phase !== 'play') return;
  if (m.kind === 'bell') {
    const d = Math.abs(m.pos - 0.5);
    let pts = d < 0.05 ? 3 : d < 0.13 ? 2 : d < 0.24 ? 1 : 0;
    m.results.push(pts); m.score += pts; m.tries++;
    m.phase = 'hit'; m.hitT = 0; m.last = pts;
    AU.sfx(pts >= 2 ? 'bell' : 'bump');
  } else {
    m.taps++; AU.sfx('blip');
  }
}
function updateMini(dt) {
  const m = G.mini; if (!m) return;
  if (m.kind === 'bell') {
    if (m.phase === 'play') { m.pos += m.dir * m.spd * dt; if (m.pos > 1) { m.pos = 1; m.dir = -1; } if (m.pos < 0) { m.pos = 0; m.dir = 1; } }
    if (m.phase === 'hit') { m.hitT += dt; if (m.hitT > 1.0) { if (m.tries >= 3) { finishMini(); } else { m.phase = 'play'; m.spd += 0.35; } } }
  } else {
    if (m.phase === 'play') { m.time -= dt; if (m.time <= 0 || m.taps >= m.goal) finishMini(); }
  }
}
function finishMini() {
  const m = G.mini;
  let sp = 0;
  if (m.kind === 'bell') sp = m.score * 3;
  else sp = m.taps >= m.goal ? 15 : m.taps >= m.goal * 0.7 ? 9 : m.taps >= m.goal * 0.4 ? 4 : 1;
  m.won = sp; G.silver += sp; m.phase = 'done';
  G.flags['played_' + m.kind] = true;
  AU.sfx('coin');
}

// shop
function openShop() { G.menu = 'shop'; }

// ---------------- save ----------------
function saveGame() {
  try {
    localStorage.setItem('cl_save', JSON.stringify({ flags:G.flags, party:G.party, silver:G.silver, gold:G.gold, items:G.items, stats:G.stats, map:G.map, px:G.px, py:G.py, ps:partyState, cheat:G.cheat }));
  } catch {}
}
function hasSave() { try { return !!localStorage.getItem('cl_save'); } catch { return false; } }
function loadGame() {
  try {
    const s = JSON.parse(localStorage.getItem('cl_save')); if (!s) return;
    Object.assign(G.flags, s.flags); G.flags = s.flags || {}; G.party = s.party; G.silver = s.silver; G.gold = s.gold; G.items = s.items; G.stats = s.stats; G.cheat = !!s.cheat;
    if (s.ps) Object.assign(partyState, s.ps);
    G.screen = 'play'; G.ending = null;
    enterMap(s.map, 0, 0, 'd'); G.px = s.px; G.py = s.py;
    showBanner(t(MAPS[s.map].era));
  } catch {}
}

// ---------------- buttons ----------------
function onButton(id, data) {
  if (id === 'homeLink') { location.href = '../'; return; }
  if (id === 'miniTapArea') { miniTap(); return; }
  AU.sfx('blip');
  switch (id) {
    case 'start': AU.audioReady(); G.screen = 'titlemenu'; AU.playBgm('title'); break;
    case 'new': startNewGame(); break;
    case 'cont': loadGame(); break;
    case 'options': G.menu = 'options'; G.menuFrom = G.screen; break;
    case 'back': G.menu = null; break;
    case 'lang': lang = lang === 'en' ? 'ja' : 'en'; try { localStorage.setItem('cl_lang', lang); } catch {} break;
    case 'music': AU.setMuted(!AU.isMuted()); break;
    case 'dpad': G.showDpad = !G.showDpad; break;
    case 'cheat': {
      const v = prompt(t('cheatPh'));
      if (v && v.trim().toUpperCase() === 'AMSABABY') {
        G.cheat = true; G.unlockedDuals = true;
        for (const k in partyState) { partyState[k].hp = 999; partyState[k].mp = 99; }
        for (const k in CHARS) { CHARS[k].maxhp = 999; CHARS[k].maxmp = 99; }
        G.silver = 999; G.gold = 9999; G.items.tonic = 99; G.items.ether = 99;
        alert(t('cheatOk'));
      } else if (v) alert(t('cheatBad'));
      break;
    }
    case 'menubtn': G.menu = 'pause'; break;
    case 'save': saveGame(); G.menu = null; showBanner(t('save')); break;
    case 'quit': G.menu = null; G.screen = 'titlemenu'; G.battle = null; AU.playBgm('title'); break;
    case 'miniStart': G.mini.phase = 'play'; break;
    case 'miniAgain': openMini(G.mini.kind); G.mini.phase = 'play'; break;
    case 'miniLeave': G.mini = null; break;
    case 'buy': {
      const cost = data.cost; if (G.silver < cost) { showBanner(t('sold')); AU.sfx('cancel'); break; }
      G.silver -= cost; G.items[data.item]++; AU.sfx('coin'); showBanner(t('bought') + ' ' + t(data.item) + '!'); break;
    }
    case 'shopLeave': G.menu = null; break;
    case 'speed': G.speed = G.speed === 1 ? 2 : 1; break;
    case 'auto': G.auto = !G.auto; break;
    case 'cmd': battleCmd(data); break;
    case 'tech': battlePickTech(data); break;
    case 'itemPick': battlePickItem(data); break;
    case 'dualPick': battlePickDual(data); break;
    case 'battleBack': G.battle.menu = 'cmd'; G.battle.pending = null; break;
    case 'target': battleChooseTarget(data); break;
    case 'replay': startNewGame(); break;
    case 'toTitle': G.ending = null; G.screen = 'titlemenu'; AU.playBgm('title'); break;
    case 'retry': G.over = false; for (const k of G.party) { partyState[k].hp = CHARS[k].maxhp; partyState[k].mp = CHARS[k].maxmp; } G.battle = null; spawnEnemies(G.map); break;
  }
}

// ---------------- movement ----------------
function updatePlayer(dt) {
  if (G.screen !== 'play' || G.dlg || G.cut || G.mini || G.menu || G.warp || G.ending) { G.moving = false; return; }
  if (G.battle && G.battle.phase !== 'fight') { }
  const inBattle = !!G.battle;
  let dx = 0, dy = 0;
  if (!inBattle) {
    if (keys.left) dx -= 1; if (keys.right) dx += 1; if (keys.up) dy -= 1; if (keys.down) dy += 1;
    if (dx || dy) tapTarget = null;
    else if (tapTarget) {
      const tx_ = tapTarget.x, ty_ = tapTarget.y;
      const d = dist(G.px, G.py, tx_, ty_);
      if (d < 3) { const n = tapTarget.npc; tapTarget = null; if (n) talkTo(n); }
      else { dx = (tx_ - G.px) / d; dy = (ty_ - G.py) / d; }
    }
  }
  const spd = 62;
  G.moving = false;
  if (dx || dy) {
    const len = Math.hypot(dx, dy); dx /= len; dy /= len;
    const nx = G.px + dx * spd * dt, ny = G.py + dy * spd * dt;
    let moved = false;
    if (!solidAt(G.map, nx, G.py)) { G.px = nx; moved = true; }
    if (!solidAt(G.map, G.px, ny)) { G.py = ny; moved = true; }
    if (!moved && tapTarget) { G.stuck = (G.stuck || 0) + dt; if (G.stuck > 0.35) { tapTarget = null; G.stuck = 0; } } else G.stuck = 0;
    if (moved) {
      G.moving = true; G.walkT += dt * 9; G.stats.steps += dt * 4;
      if (Math.abs(dx) > Math.abs(dy)) G.dir = dx > 0 ? 'r' : 'l'; else G.dir = dy > 0 ? 'd' : 'u';
      G.trail = G.trail || [];
      const last = G.trail[G.trail.length - 1];
      if (!last || dist(last.x, last.y, G.px, G.py) > 3) { G.trail.push({ x: G.px, y: G.py, dir: G.dir }); if (G.trail.length > 80) G.trail.shift(); }
    }
  }
  if (inBattle) return;
  checkTriggers();
}
function trailAt(back) {
  const tr = G.trail || [];
  let acc = 0;
  for (let i = tr.length - 1; i > 0; i--) {
    acc += dist(tr[i].x, tr[i].y, tr[i-1].x, tr[i-1].y);
    if (acc >= back) return tr[i-1];
  }
  return tr[0] || { x: G.px, y: G.py + back, dir: 'd' };
}
function followersList() {
  return G.party.slice(1);
}
function checkTriggers() {
  const tx_ = Math.floor(G.px / TS), ty_ = Math.floor(G.py / TS);
  if (G.map === 'fair') {
    // bump Kaise automatically
    if (!G.flags.metKaise) {
      const k = NPCS.fair.find(n => n.id === 'kaise');
      if (dist(G.px, G.py, k.x*TS+8, k.y*TS+12) < 20) kaiseScene();
    }
    if (ty_ >= 43) { /* exit blocked */ }
  }
  if (G.map === 'forest') {
    if (tileAt('forest', tx_, ty_) === 's' || ty_ <= 3) {
      if (G.flags.beanJoined) { enterMap('cathedral', 10, 32, 'u'); showBanner(lang==='ja' ? 'ミストウッド大聖堂 — 600年' : 'Mistwood Cathedral — 600 AD'); }
      else { G.py = 4.2*TS; tapTarget = null; say([DL('pooh', "The cathedral gate is guarded. Let's look around the forest first!", "大聖堂の門は見張られてる。まずは森を探してみよう！")]); }
    }
  }
  if (G.map === 'cathedral') {
    if (ty_ >= 33) { enterMap('forest', 12, 5, 'd'); }
  }
  // enemy encounter
  if ((G.map === 'forest' || G.map === 'cathedral') && !G.battle) {
    for (const e of enemies) {
      if (e.dead) continue;
      if (e.boss && !G.flags.beanJoined) continue;
      if (dist(G.px, G.py, e.x, e.y) < (e.boss ? 52 : 40)) { startBattle(e.gid); break; }
    }
  }
}

// ---------------- battle ----------------
function startBattle(gid) {
  const group = enemies.filter(e => e.gid === gid && !e.dead);
  if (!group.length) return;
  tapTarget = null;
  const boss = group.some(e => e.boss);
  const b = { gid, foes: group, phase:'intro', t:0, menu:null, actor:null, pending:null, fx:[], nums:[], log:null, logT:0, boss, bossPhase:1, spin:false, spinT:0, aoe:null, queue:[] };
  G.battle = b;
  // party battle positions: around player
  const members = G.party;
  b.party = members.map((id, i) => {
    const ang = [Math.PI*0.5, Math.PI*0.85, Math.PI*0.15, Math.PI*1.3][i];
    return { id, x: G.px + Math.cos(ang) * 0 , y: G.py, atb: 0.2 + i*0.05, state:'idle', anim:0, tx:0, ty:0 };
  });
  // place party south of enemies centroid
  const cx = group.reduce((s,e)=>s+e.x,0)/group.length, cy = group.reduce((s,e)=>s+e.y,0)/group.length;
  b.party.forEach((p, i) => {
    const offs = (VH > VW ? [[0, 40], [-26, 62], [26, 62], [0, 84]] : [[0, 22], [-22, 32], [22, 32], [0, 40]])[i];
    p.x = cx + offs[0]; p.y = cy + offs[1] + (boss ? (VH > VW ? 10 : 4) : 0);
    // keep inside map
    p.x = clamp(p.x, 3*TS, (MAPS[G.map].w-3)*TS);
    p.y = clamp(p.y, 3*TS, (MAPS[G.map].h-1)*TS - 4);
  });
  G.px = b.party[0].x; G.py = b.party[0].y;
  AU.playBgm(boss ? 'boss' : 'battle');
  AU.sfx('bump');
  if (boss) blog(lang==='ja' ? 'アイアン・チャンセラーが立ちはだかる！' : 'The Iron Chancellor blocks the way!');
}
function blog(s) { if (G.battle) { G.battle.log = s; G.battle.logT = 2.2; } }
function alive(b) { return b.party.filter(p => partyState[p.id].hp > 0); }
function liveFoes(b) { return b.foes.filter(e => !e.dead); }

function updateBattle(dt) {
  const b = G.battle; if (!b) return;
  const sdt = dt * G.speed;
  b.t += sdt;
  if (b.logT > 0) b.logT -= dt;
  for (const f of b.fx) f.t += sdt;
  b.fx = b.fx.filter(f => f.t < f.dur);
  for (const n of b.nums) { n.t += dt; n.y -= dt * 14; }
  b.nums = b.nums.filter(n => n.t < 0.9);
  for (const e of b.foes) { if (e.hurt > 0) e.hurt -= dt; e.wt += sdt * 4; }
  for (const p of b.party) { p.anim += sdt; if (p.lunge > 0) p.lunge -= sdt * 3; }

  if (b.phase === 'intro') {
    if (b.t > 0.7) { b.phase = 'fight'; }
    return;
  }
  if (b.phase === 'won') {
    if (b.t > 0.4 && !b.rewards) {
      b.rewards = true;
      let g = 0, sp = 0;
      for (const e of b.foes) { g += ENEMY_DEF[e.type].gold; sp += ENEMY_DEF[e.type].sp; }
      G.gold += g; G.silver += sp; b.gotG = g; b.gotSp = sp;
      G.stats.battles++;
      G.flags['dead_' + b.gid] = true;
      AU.sfx('win');
    }
    if (b.t > 3.0 || b.skip) {
      const boss = b.boss;
      G.battle = null;
      AU.playBgm(MAPS[G.map].bgm);
      for (const k of G.party) { partyState[k].hp = Math.min(CHARS[k].maxhp, partyState[k].hp + Math.round(CHARS[k].maxhp*0.15)); }
      if (boss) { G.cut = { type:'rescue', t:0 }; }
      saveGame();
    }
    return;
  }
  if (b.phase === 'lost') return;
  if (b.phase !== 'fight') return;

  // ATB
  const paused = !!b.menu && !G.auto;
  if (!paused && !b.busy) {
    for (const p of alive(b)) {
      if (p.atb < 1) { const was = p.atb; p.atb = Math.min(1, p.atb + sdt * 0.32 * CHARS[p.id].spd); if (was < 1 && p.atb >= 1) AU.sfx('ready'); }
    }
    for (const e of liveFoes(b)) {
      e.atb += sdt * 0.2 * ENEMY_DEF[e.type].spd * (e.boss ? 1.15 : 1);
    }
  }
  // boss mechanics
  if (b.boss) {
    const boss = b.foes[0];
    if (!boss.dead) {
      const frac = boss.hp / boss.maxhp;
      if (frac < 0.66 && b.bossPhase === 1) { b.bossPhase = 2; b.spin = true; b.spinT = 7; blog(t('bossWarn')); }
      if (b.spin) { b.spinT -= sdt; if (b.spinT <= 0) { b.spin = false; blog(lang==='ja' ? '回転が止まった！' : 'The spinning stopped!'); } }
      if (frac < 0.33 && b.bossPhase === 2) { b.bossPhase = 3; }
      if (b.bossPhase >= 2 && !b.aoe) { b.aoeTimer = (b.aoeTimer ?? 6) - sdt; if (b.aoeTimer <= 0) { b.aoe = { t: 0, x: boss.x, y: boss.y + 30, r: b.bossPhase === 3 ? 60 : 44 }; b.aoeTimer = 8; blog(t('aoeWarn')); AU.sfx('fire'); } }
      if (b.aoe) {
        b.aoe.t += sdt;
        if (b.aoe.t > 1.8) {
          for (const p of alive(b)) if (dist(p.x, p.y, b.aoe.x, b.aoe.y) < b.aoe.r) damageParty(p, Math.round(ENEMY_DEF.boss.atk * 1.1));
          b.fx.push({ type:'shock', x:b.aoe.x, y:b.aoe.y, r:b.aoe.r, t:0, dur:0.5 });
          G.shake = 6; b.aoe = null;
        }
      }
    }
  }
  // choose actor
  if (!b.menu && !b.busy) {
    const ready = alive(b).find(p => p.atb >= 1);
    if (ready) {
      if (G.auto) autoAct(ready);
      else { b.actor = ready; b.menu = 'cmd'; }
    }
  }
  // enemy actions
  if (!b.busy) {
    for (const e of liveFoes(b)) {
      if (e.atb >= 1) { e.atb = 0; enemyAct(e); break; }
    }
  }
  // enemies wander slightly
  for (const e of liveFoes(b)) { e.ox = Math.sin(e.wt * 0.5) * 3; }
  // check end
  if (!liveFoes(b).length && b.phase === 'fight' && !b.busy) { b.phase = 'won'; b.t = 0; b.menu = null; }
  if (!alive(b).length && b.phase === 'fight') { b.phase = 'lost'; G.over = true; AU.sfx('lose'); AU.stopBgm(); }
}
function damageParty(p, dmg) {
  const st = partyState[p.id];
  st.hp = Math.max(0, st.hp - dmg);
  G.battle.nums.push({ x: p.x, y: p.y - 26, v: dmg, t: 0, col: '#ff8a8a' });
  AU.sfx('hit');
}
function damageFoe(e, dmg, crit) {
  e.hp -= dmg; e.hurt = 0.25;
  G.battle.nums.push({ x: e.x + e.ox, y: e.y - (e.boss ? 30 : 20), v: dmg, t: 0, col: crit ? '#ffe066' : '#ffffff' });
  if (e.hp <= 0) { e.dead = true; e.hp = 0; }
}
function enemyAct(e) {
  const b = G.battle;
  const ps = alive(b); if (!ps.length) return;
  const target = ps[Math.floor(Math.random() * ps.length)];
  b.busy = true;
  const d = ENEMY_DEF[e.type];
  setTimeout(() => {}, 0);
  b.fx.push({ type:'lungeE', e, t:0, dur:0.35 });
  setTimeout(() => {
    if (G.battle !== b) return;
    damageParty(target, Math.round(d.atk * (0.85 + Math.random()*0.3)));
    b.busy = false;
  }, 350 / G.speed);
}
function perform(p, fn, delay) {
  const b = G.battle;
  b.busy = true; b.menu = null;
  p.lunge = 1;
  setTimeout(() => { if (G.battle !== b) return; fn(); }, (delay || 250) / G.speed);
  setTimeout(() => { if (G.battle !== b) return; b.busy = false; b.actor = null; }, ((delay || 250) + 450) / G.speed);
}
function physDamage(p, mult) { return Math.round(CHARS[p.id].atk * mult * (0.9 + Math.random()*0.2)); }
function doAttack(p, e) {
  const b = G.battle;
  perform(p, () => {
    if (e.dead) e = liveFoes(b)[0]; if (!e) return;
    AU.sfx('slash');
    b.fx.push({ type:'slash', x:e.x, y:e.y-10, t:0, dur:0.3 });
    if (e.boss && b.spin) { damageParty(p, Math.round(ENEMY_DEF.boss.atk * 0.8)); blog(t('counter')); return; }
    damageFoe(e, physDamage(p, 1)); AU.sfx('hit');
  });
  p.atb = 0;
}
function doTech(p, tech, e) {
  const b = G.battle;
  const T = TECHS[tech];
  if (partyState[p.id].mp < T.mp) { showBanner(t('notEnough')); return; }
  partyState[p.id].mp -= T.mp; p.atb = 0;
  blog(tx(CHARS[p.id].name) + ' — ' + t(tech) + '!');
  perform(p, () => {
    if (T.kind === 'heal') {
      const ally = e;
      const st = partyState[ally.id];
      const amt = 45 + Math.round(Math.random()*10);
      st.hp = Math.min(CHARS[ally.id].maxhp, st.hp + amt);
      b.nums.push({ x: ally.x, y: ally.y - 26, v: '+' + amt, t: 0, col: '#8dff9a' });
      b.fx.push({ type:'heal', x:ally.x, y:ally.y-10, t:0, dur:0.7 });
      AU.sfx('heal'); return;
    }
    if (!e || e.dead) e = liveFoes(b)[0]; if (!e) return;
    let targets = [e];
    if (T.kind === 'circle') { targets = liveFoes(b).filter(f => dist(f.x, f.y, e.x, e.y) <= T.r + (f.boss ? 10 : 0)); b.fx.push({ type:'cyclone', x:e.x, y:e.y-8, t:0, dur:0.6 }); AU.sfx('cyclone'); }
    else if (T.kind === 'line') {
      // line from caster through target
      const dx = e.x - p.x, dy = e.y - p.y, len = Math.hypot(dx, dy) || 1;
      const ux = dx/len, uy = dy/len;
      targets = liveFoes(b).filter(f => { const rx = f.x - p.x, ry = f.y - p.y; const proj = rx*ux + ry*uy; const perp = Math.abs(rx*uy - ry*ux); return proj > 0 && perp < 13; });
      if (!targets.includes(e)) targets.push(e);
      b.fx.push({ type:'fire', x1:p.x, y1:p.y-10, x2:p.x + ux*Math.max(len+30, 90), y2:p.y-10 + uy*Math.max(len+30, 90), t:0, dur:0.5 }); AU.sfx('fire');
    } else { b.fx.push({ type: tech === 'bolt' ? 'bolt' : 'slash', x:e.x, y:e.y-10, x1:p.x, y1:p.y-12, t:0, dur:0.35 }); AU.sfx(tech === 'bolt' ? 'slash' : 'slash'); }
    if (e.boss && b.spin && T.kind === 'single' && tech !== 'bolt') { damageParty(p, Math.round(ENEMY_DEF.boss.atk * 0.8)); blog(t('counter')); return; }
    for (const f of targets) damageFoe(f, physDamage(p, T.pow));
  }, 300);
}
function doItem(p, item, target) {
  const b = G.battle;
  if (G.items[item] <= 0) return;
  G.items[item]--; p.atb = 0;
  perform(p, () => {
    if (item === 'tonic') { const st = partyState[target.id]; st.hp = Math.min(CHARS[target.id].maxhp, st.hp + 60); b.nums.push({ x: target.x, y: target.y-26, v:'+60', t:0, col:'#8dff9a' }); }
    else { const st = partyState[target.id]; st.mp = Math.min(CHARS[target.id].maxmp, st.mp + 10); b.nums.push({ x: target.x, y: target.y-26, v:'+10 MP', t:0, col:'#8ac6ff' }); }
    b.fx.push({ type:'heal', x:target.x, y:target.y-10, t:0, dur:0.7 }); AU.sfx('heal');
  });
}
function availableDuals(b) {
  const ready = alive(b).filter(p => p.atb >= 1).map(p => p.id);
  return DUALS.filter(d => d.pair.every(id => ready.includes(id) && G.party.includes(id)));
}
function doDual(p, d, e) {
  const b = G.battle;
  const users = d.pair.map(id => b.party.find(q => q.id === id));
  if (users.some(u => partyState[u.id].mp < d.mp / 2)) { showBanner(t('notEnough')); return; }
  users.forEach(u => { partyState[u.id].mp -= d.mp / 2; u.atb = 0; });
  G.stats.duals++;
  b.logT = 0;
  b.dualBanner = { name: t(d.id), t: 0 };
  perform(p, () => {
    AU.sfx('dual'); G.shake = 7;
    if (d.id === 'firewhirl') {
      const foes = liveFoes(b);
      const cx = foes.reduce((s,f)=>s+f.x,0)/(foes.length||1), cy = foes.reduce((s,f)=>s+f.y,0)/(foes.length||1);
      b.fx.push({ type:'firewhirl', x:cx, y:cy-8, t:0, dur:0.9 });
      foes.forEach(f => damageFoe(f, physDamage(p, d.pow)));
    } else if (d.id === 'xstrike') {
      if (!e || e.dead) e = liveFoes(b)[0]; if (!e) return;
      b.fx.push({ type:'xstrike', x:e.x, y:e.y-10, t:0, dur:0.6 });
      damageFoe(e, physDamage(p, d.pow), true);
    } else {
      if (!e || e.dead) e = liveFoes(b)[0]; if (!e) return;
      b.fx.push({ type:'spark', x:e.x, y:e.y-10, t:0, dur:0.6 });
      liveFoes(b).filter(f => dist(f.x,f.y,e.x,e.y) < 30 || f === e).forEach(f => damageFoe(f, physDamage(p, d.pow)));
    }
  }, 500);
}
function autoAct(p) {
  const b = G.battle;
  b.actor = p;
  const foes = liveFoes(b); if (!foes.length) return;
  const duals = availableDuals(b).filter(d => d.pair.includes(p.id));
  if (duals.length) { doDual(p, duals[0], foes[0]); return; }
  // heal if ally low
  const low = alive(b).find(q => partyState[q.id].hp < CHARS[q.id].maxhp * 0.4);
  if (low && p.id === 'kaise' && partyState.kaise.mp >= 3) { doTech(p, 'heal', low); return; }
  if (low && G.items.tonic > 0 && partyState[low.id].hp < CHARS[low.id].maxhp * 0.3) { doItem(p, 'tonic', low); return; }
  const tech = CHARS[p.id].techs.find(tk => TECHS[tk].kind !== 'heal' && partyState[p.id].mp >= TECHS[tk].mp);
  // pick target: for cyclone choose foe with most neighbors
  let target = foes[0];
  if (tech === 'cyclone') { let best = -1; for (const f of foes) { const n = foes.filter(o => dist(o.x,o.y,f.x,f.y) <= 26).length; if (n > best) { best = n; target = f; } } }
  if (tech && Math.random() < 0.7) doTech(p, tech, target);
  else doAttack(p, foes.reduce((a, c) => c.hp < a.hp ? c : a, foes[0]));
}
function battleCmd(cmd) {
  const b = G.battle; if (!b || !b.actor) return;
  if (cmd === 'attack') { b.pending = { type:'attack' }; b.menu = 'target'; }
  else if (cmd === 'tech') b.menu = 'tech';
  else if (cmd === 'item') b.menu = 'item';
  else if (cmd === 'dual') b.menu = 'dual';
}
function battlePickTech(tech) {
  const b = G.battle;
  if (partyState[b.actor.id].mp < TECHS[tech].mp) { showBanner(t('notEnough')); AU.sfx('cancel'); return; }
  b.pending = { type:'tech', tech };
  b.menu = TECHS[tech].kind === 'heal' ? 'ally' : 'target';
}
function battlePickItem(item) {
  const b = G.battle;
  if (G.items[item] <= 0) { AU.sfx('cancel'); return; }
  b.pending = { type:'item', item };
  b.menu = 'ally';
}
function battlePickDual(id) {
  const b = G.battle;
  const d = DUALS.find(x => x.id === id);
  b.pending = { type:'dual', d };
  if (d.id === 'firewhirl') { doDual(b.actor, d, null); return; }
  b.menu = 'target';
}
function battleChooseTarget(data) {
  const b = G.battle; if (!b || !b.pending || !b.actor) return;
  const pd = b.pending; b.pending = null;
  if (pd.type === 'attack') doAttack(b.actor, data);
  else if (pd.type === 'tech') doTech(b.actor, pd.tech, data);
  else if (pd.type === 'item') doItem(b.actor, pd.item, data);
  else if (pd.type === 'dual') doDual(b.actor, pd.d, data);
}
function battleTap(p) {
  const b = G.battle;
  if (b.phase === 'won') { b.skip = true; return; }
  if (b.menu === 'target') {
    const wx = p.x + G.cam.x, wy = p.y + G.cam.y;
    let best = null, bd = 22;
    for (const e of liveFoes(b)) { const d = dist(wx, wy, e.x + e.ox, e.y - 8); if (d < bd) { bd = d; best = e; } }
    if (best) { AU.sfx('ok'); battleChooseTarget(best); }
  } else if (b.menu === 'ally') {
    const wx = p.x + G.cam.x, wy = p.y + G.cam.y;
    let best = null, bd = 22;
    for (const q of alive(b)) { const d = dist(wx, wy, q.x, q.y - 8); if (d < bd) { bd = d; best = q; } }
    if (best) { AU.sfx('ok'); battleChooseTarget(best); }
  }
}

// ---------------- camera ----------------
function updateCam(snap) {
  const m = MAPS[G.map];
  let cx = G.px, cy = G.py;
  if (G.battle) {
    const b = G.battle;
    const pts = [...b.party, ...b.foes.filter(e=>!e.dead)];
    cx = pts.reduce((s,p)=>s+p.x,0)/pts.length; cy = pts.reduce((s,p)=>s+p.y,0)/pts.length - 6;
  }
  const mw = m.w*TS, mh = m.h*TS;
  const hudH = G.battle ? battleHudH() : 0;
  let tx = cx - VW/2, ty = cy - (VH - hudH)/2;
  tx = mw <= VW ? (mw - VW)/2 : clamp(tx, 0, mw - VW);
  ty = mh <= VH - hudH ? (mh - (VH - hudH))/2 : clamp(ty, 0, mh - (VH - hudH));
  if (G.battle) {
    const topLimit = (G.battle.boss ? 48 : 32);
    let minTop = 1e9;
    for (const e of G.battle.foes) if (!e.dead) minTop = Math.min(minTop, e.y - (e.boss ? 54 : 22));
    for (const p of G.battle.party) minTop = Math.min(minTop, p.y - 28);
    if (minTop - ty < topLimit) ty = minTop - topLimit;
    if (mh > VH - hudH) ty = clamp(ty, Math.min(0, minTop - topLimit), mh - (VH - hudH));
    else ty = Math.min(ty, minTop - topLimit);
    // keep the party's feet above the battle HUD
    let maxFoot = -1e9;
    for (const p of G.battle.party) maxFoot = Math.max(maxFoot, p.y + 4);
    const viewH = VH - hudH;
    if (maxFoot - ty > viewH - 2) ty = maxFoot - (viewH - 2);
  }
  if (snap) { G.cam.x = tx; G.cam.y = ty; }
  else { G.cam.x += (tx - G.cam.x) * 0.15; G.cam.y += (ty - G.cam.y) * 0.15; }
}
function battleHudH() { return VH > VW ? 118 : 62; }

// ================= RENDERING =================
function px(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
function hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; }

function drawGrass(x, y, tx, ty, dark) {
  const base = dark ? '#2f7a38' : '#4eae42';
  px(x, y, 16, 16, base);
  const h1 = hash(tx, ty);
  // mottled patches
  if (h1 > 0.55) px(x + ((h1*9)|0), y + ((hash(ty, tx+2)*9)|0), 5, 3, dark ? '#3a8c40' : '#62c250');
  if (h1 < 0.28) px(x + 6, y + 8, 6, 4, dark ? '#276830' : '#429638');
  const blade = dark ? '#4aa84a' : '#78d05c';
  const shade = dark ? '#1e5424' : '#347e2e';
  px(x + 2 + ((h1*10)|0), y + 3, 1, 3, blade);
  px(x + 3 + ((h1*10)|0), y + 4, 1, 2, blade);
  px(x + 10, y + 9 + ((hash(ty+1,tx)*4)|0), 1, 3, shade);
  px(x + 12, y + 10, 2, 1, blade);
  px(x + 5, y + 13, 1, 2, shade);
  if (dark && hash(tx+4, ty+9) > 0.7) px(x + 8, y + 6, 2, 1, '#6a5a38'); // leaf litter
}
function drawFlowers(x, y, tx, ty, dark) {
  drawGrass(x, y, tx, ty, dark);
  const cols = ['#ff6f91', '#ffe066', '#ffffff', '#c58cff'];
  const c = cols[(tx * 3 + ty) % 4];
  px(x+4, y+5, 2, 2, c); px(x+5, y+6, 1, 1, '#fff4a8');
  px(x+10, y+10, 2, 2, cols[(tx + ty*2) % 4]);
}
function drawCobble(x, y, tx, ty) {
  px(x, y, 16, 16, '#9a8060');
  const off = (ty % 2) * 4;
  for (let j = 0; j < 2; j++) for (let i = -1; i < 3; i++) {
    const sx = x + i * 8 + off - 2 + ((hash(tx+i, ty+j) * 2) | 0), sy = y + j * 8;
    const v = hash(tx*2+i, ty*3+j);
    const base = v > 0.66 ? '#e2d0b0' : v > 0.33 ? '#d2bc98' : '#c4ac88';
    px(sx + 1, sy + 1, 6, 6, base);
    px(sx + 1, sy + 1, 6, 1, '#f0e4cc');
    px(sx + 1, sy + 1, 1, 5, '#ead8b8');
    px(sx + 1, sy + 6, 6, 1, '#8a7054');
    px(sx + 6, sy + 2, 1, 4, '#a89070');
    if (v > 0.86) px(sx + 3, sy + 3, 2, 1, '#b89a74');
  }
  // occasional moss fleck
  if (hash(tx+11, ty+7) > 0.82) { px(x + 2, y + 12, 2, 1, '#7a9a4a'); px(x + 3, y + 13, 1, 1, '#5a7a32'); }
}
function drawDirt(x, y, tx, ty) {
  px(x, y, 16, 16, '#c9a46a');
  px(x + ((hash(tx,ty)*12)|0), y + ((hash(ty,tx+1)*12)|0), 2, 1, '#b08a52');
  px(x + 4 + ((hash(tx+9,ty)*8)|0), y + 9, 3, 1, '#dcbb82');
  px(x + ((hash(tx+2,ty+4)*14)|0), y + 13, 1, 1, '#9a7642');
}
function drawStoneFloor(x, y, tx, ty) {
  px(x, y, 16, 16, '#5a5870');
  const off = (ty % 2) * 8;
  px(x, y, 16, 1, '#3e3c52'); px(x + off, y, 1, 16, '#3e3c52'); px(x + ((off+8)%16), y, 1, 16, '#3e3c52');
  px(x + 1, y + 1, 6, 1, '#6e6c86');
  if (hash(tx, ty) > 0.7) px(x + 9, y + 9, 3, 2, '#4c4a62');
}
function drawCarpet(x, y, tx, ty) {
  px(x, y, 16, 16, '#9c2236');
  px(x, y, 2, 16, '#d8a840'); px(x+14, y, 2, 16, '#d8a840');
  px(x+2, y, 1, 16, '#6e1424'); px(x+13, y, 1, 16, '#6e1424');
  if (ty % 2 === 0) { px(x+7, y+6, 2, 4, '#c8404f'); px(x+6, y+7, 4, 2, '#c8404f'); }
}
function drawWater(x, y, tx, ty, time) {
  px(x, y, 16, 16, '#2f6fc4');
  const o = Math.floor(time * 3 + tx) % 8;
  px(x + o, y + 4, 4, 1, '#7fb4ee');
  px(x + ((o + 5) % 10), y + 11, 5, 1, '#5a96de');
}
function drawTree(x, y, tx, ty, time, dark) {
  const sway = Math.round(Math.sin(time * 1.6 + tx * 0.7 + ty) * 1);
  // bigger canopy that overlaps neighbors
  const ox = x - 4, oy = y - 12;
  px(ox+6, oy+30, 16, 4, 'rgba(0,0,0,0.2)');
  px(ox+11, oy+22, 5, 12, '#6a3e1e'); px(ox+11, oy+22, 2, 12, '#8a5630'); px(ox+15, oy+24, 1, 9, '#4a2a14');
  const L = dark ? ['#143e1c', '#1f5e28', '#2f7e34', '#4aa044', '#6cbc58'] : ['#1d5a24', '#2e7c30', '#46a03c', '#6cc44e', '#9ae070'];
  const blobs = [
    [4, 8, 20, 16, 0], [1, 12, 26, 10, 0], [7, 3, 14, 8, 1],
    [5, 10, 18, 12, 1], [2, 14, 24, 7, 1],
    [8, 6, 10, 8, 2], [4, 13, 8, 6, 2], [15, 12, 7, 5, 2],
    [9, 5, 5, 4, 3], [6, 11, 4, 3, 3], [16, 9, 3, 3, 4],
  ];
  for (const [bx, by, bw, bh, ci] of blobs) px(ox + bx + sway, oy + by, bw, bh, L[ci]);
  // outline
  px(ox + sway, oy + 12, 1, 9, L[0]); px(ox + 27 + sway, oy + 12, 1, 9, L[0]);
  px(ox + 6 + sway, oy + 2, 12, 1, L[0]);
  if (!dark && hash(tx, ty) > 0.6) { px(ox + 8 + sway, oy + 16, 2, 2, '#e8506a'); px(ox + 18 + sway, oy + 12, 2, 2, '#ffd24a'); }
}
function drawBush(x, y, dark) {
  px(x+2, y+12, 12, 2, 'rgba(0,0,0,0.15)');
  px(x+1, y+6, 14, 7, dark ? '#256a2c' : '#348a34');
  px(x+3, y+4, 10, 3, dark ? '#2f7e34' : '#46a840');
  px(x+4, y+5, 4, 2, dark ? '#4aa044' : '#6cc85a');
  px(x+9, y+8, 3, 2, '#e8506a');
}
function drawFence(x, y) {
  drawGrass(x, y, 0, 0, false);
  px(x, y+5, 16, 2, '#e8d8b0'); px(x, y+10, 16, 2, '#e8d8b0');
  px(x+2, y+2, 3, 12, '#f4e8c8'); px(x+10, y+2, 3, 12, '#f4e8c8');
  px(x+2, y+2, 3, 1, '#fff'); px(x+10, y+2, 3, 1, '#fff');
}
function drawRoof(x, y, tx, ty) {
  // bell tower roof / stone
  px(x, y, 16, 16, '#8a8fa8');
  px(x, y+14, 16, 2, '#5c6078');
  px(x, y, 16, 2, '#b8bdd4');
  for (let j = 0; j < 2; j++) px(x, y + 4 + j*5, 16, 1, '#6c7090');
}
function drawWallStone(x, y, tx, ty) {
  px(x, y, 16, 16, '#6a6880');
  px(x, y, 16, 1, '#8a88a0');
  px(x, y+7, 16, 1, '#4a4860'); px(x, y+15, 16, 1, '#4a4860');
  px(x + ((ty%2)*8), y, 1, 7, '#4a4860'); px(x + (((ty+1)%2)*8), y+8, 1, 7, '#4a4860');
}
function drawPillar(x, y) {
  px(x+3, y+1, 10, 15, '#9a98b0');
  px(x+3, y+1, 3, 15, '#c2c0d6');
  px(x+11, y+1, 2, 15, '#6a6880');
  px(x+1, y, 14, 3, '#b0aec6'); px(x+1, y+13, 14, 3, '#b0aec6');
  px(x+1, y+15, 14, 1, '#5a5870');
}

// big objects drawn as overlays when top-left tile
function drawFountain(x, y, time) {
  // round stone basin, 4x3 tiles
  const cx = x + 32, cy = y + 28;
  const ell = (rx, ry, col, yoff=0) => {
    for (let yy = -ry; yy <= ry; yy++) {
      const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (yy*yy)/(ry*ry))));
      px(cx - hw, cy + yy + yoff, hw*2, 1, col);
    }
  };
  ell(31, 18, 'rgba(0,0,0,0.18)', 3);
  ell(30, 17, '#6e6a80');
  ell(28, 15, '#c8c4d6');
  ell(27, 14, '#eeecf4', -1);
  ell(24, 12, '#8a869c');
  ell(22, 11, '#2f6fc0');
  ell(20, 9, '#3f86d8');
  const o = Math.floor(time*4) % 8;
  px(cx - 14 + o, cy - 3, 7, 1, '#bfe0ff');
  px(cx + 4 - o/2, cy + 4, 8, 1, '#8ec0f0');
  px(cx - 6, cy + 1, 5, 1, '#d8f0ff');
  // pedestal
  px(cx - 5, cy - 16, 10, 18, '#b8b4c8');
  px(cx - 5, cy - 16, 3, 18, '#e4e2ee');
  px(cx + 3, cy - 16, 2, 18, '#8a869c');
  px(cx - 9, cy - 8, 18, 4, '#d0ccdc');
  px(cx - 9, cy - 8, 18, 1, '#f4f2fa');
  px(cx - 7, cy - 18, 14, 4, '#c8c4d6');
  // jets
  const j = Math.floor(time*7) % 4;
  px(cx - 2, cy - 26 - (j%2), 4, 9, '#c8e8ff');
  px(cx - 1, cy - 28 - (j%2), 2, 3, '#ffffff');
  px(cx - 12, cy - 14 + j, 2, 6, '#9fd0ff');
  px(cx + 10, cy - 14 + ((j+2)%4), 2, 6, '#9fd0ff');
  px(cx - 16, cy - 6 + (j%3), 2, 2, '#e8f6ff');
  px(cx + 14, cy - 4 + ((j+1)%3), 2, 2, '#e8f6ff');
  if (Math.floor(time*5) % 2) { px(cx - 16, cy - 2, 1, 3, '#fff'); px(cx - 17, cy - 1, 3, 1, '#fff'); }
  else { px(cx + 15, cy + 2, 1, 3, '#fff'); px(cx + 14, cy + 3, 3, 1, '#fff'); }
}
function drawBellTower(x, y, time) {
  // spans x-2..x+4 tiles? drawn from tile (12,4) anchor left
  const bx = x - 32;
  px(bx+8, y-62, 80, 62, '#d8c8a8');
  px(bx+8, y-62, 6, 62, '#efe2c6'); px(bx+82, y-62, 6, 62, '#a8946e');
  // roof
  for (let i = 0; i < 14; i++) px(bx + 4 + i*3, y - 64 - i*2, 88 - i*6, 2, i % 3 === 0 ? '#b8402e' : '#d8543a');
  px(bx+44, y-96, 4, 6, '#f0c840');
  // arch with bell
  px(bx+34, y-52, 28, 30, '#5a4a3a');
  px(bx+36, y-50, 24, 28, '#3a2e26');
  const sw = Math.round(Math.sin(time*2)*1);
  px(bx+42+sw, y-44, 12, 10, '#f0c840'); px(bx+40+sw, y-35, 16, 3, '#d8a828'); px(bx+46+sw, y-32, 4, 2, '#a87a18');
  // clock
  px(bx+40, y-20, 16, 14, '#f8f0dc'); px(bx+47, y-17, 1, 5, '#333'); px(bx+47, y-13, 4, 1, '#333');
  // banner
  px(bx+14, y-40, 10, 26, '#e04858'); px(bx+16, y-36, 6, 2, '#ffe080');
  px(bx+72, y-40, 10, 26, '#3a78d8'); px(bx+74, y-36, 6, 2, '#ffe080');
}
function drawStall(x, y, tint, time) {
  // 4x3 or 3x2
  px(x+2, y+16, 60, 28, '#a8743e');
  px(x+2, y+16, 60, 3, '#c89058');
  px(x+6, y+24, 52, 14, '#7a4e26');
  // goods
  for (let i = 0; i < 5; i++) px(x+10 + i*10, y+26, 6, 6, ['#ff6f91','#ffe066','#7ad0ff','#9be06a','#ff9a4a'][i]);
  // canopy stripes
  for (let i = 0; i < 8; i++) {
    const c = i % 2 ? '#fff4e0' : tint;
    px(x + i*8, y, 8, 14, c);
    px(x + i*8 + 1, y+14, 6, 3, c);
  }
  px(x, y, 64, 2, '#ffffff');
  px(x+2, y+17, 2, 27, '#6a4220'); px(x+60, y+17, 2, 27, '#6a4220');
}
function drawSodaStand(x, y, time) {
  px(x+2, y+16, 60, 28, '#3a78b8');
  px(x+6, y+24, 52, 14, '#2a5888');
  for (let i = 0; i < 4; i++) { px(x+12 + i*12, y+24, 6, 10, '#bfe8ff'); px(x+13 + i*12, y+27, 4, 6, '#ff7aa8'); }
  for (let i = 0; i < 8; i++) { const c = i % 2 ? '#ffffff' : '#4aa8e8'; px(x + i*8, y, 8, 14, c); px(x + i*8 + 1, y+14, 6, 3, c); }
  px(x+24, y-8, 16, 8, '#ffe066'); px(x+26, y-6, 12, 1, '#c89020');
}
function drawStrengthBell(x, y, time) {
  // 3x3
  px(x+18, y+4, 8, 40, '#8a5a30'); px(x+18, y+4, 2, 40, '#a8743e');
  px(x+8, y+40, 30, 6, '#6a4220');
  px(x+10, y+2, 26, 4, '#c8402e');
  const ring = Math.floor(time*6) % 2;
  px(x+14, y+6, 18, 12, '#f0c840'); px(x+12, y+16, 22, 4, '#d8a828'); px(x+21, y+20, 4, 2, '#a87a18');
  px(x+16, y+8, 3, 6, '#fff0a0');
  // bell top marker
  px(x+20, y-4, 6, 6, '#e04858');
}
function drawTelepod(x, y, time) {
  // two pads
  for (const ox of [-22, 18]) {
    px(x+ox, y+8, 20, 10, '#7a8098');
    px(x+ox+2, y+9, 16, 7, '#a8b0c8');
    px(x+ox+5, y+11, 10, 3, '#5ad0f0');
  }
  // machine
  px(x-2, y-18, 20, 26, '#c8ccd8');
  px(x-2, y-18, 3, 26, '#eef0f6');
  px(x+2, y-14, 12, 8, '#2a3a6a');
  const bl = Math.floor(time*4) % 2;
  px(x+4, y-12, 3, 3, bl ? '#6aff8a' : '#2a8a3a'); px(x+9, y-12, 3, 3, bl ? '#ff6a6a' : '#8a2a2a');
  px(x+6, y-24, 2, 6, '#888'); px(x+5, y-27, 4, 3, '#ff5050');
  // energy arc
  if (Math.floor(time*6) % 3 === 0) { px(x-14, y+4, 3, 1, '#9ff0ff'); px(x+16, y+2, 3, 1, '#9ff0ff'); }
}
function drawDoor(x, y) {
  px(x-8, y-26, 32, 42, '#3a2a22');
  px(x-4, y-22, 24, 38, '#6a4226');
  px(x-4, y-22, 24, 2, '#8a5a36');
  px(x+6, y-22, 2, 38, '#3a2a22');
  px(x+2, y-6, 2, 2, '#f0c840'); px(x+10, y-6, 2, 2, '#f0c840');
  // arch stones
  px(x-12, y-30, 40, 5, '#8a88a0');
}

function drawTile(ch, x, y, tx, ty, map, time) {
  const dark = map === 'forest';
  switch (ch) {
    case '.': drawGrass(x, y, tx, ty, dark); break;
    case ',': drawFlowers(x, y, tx, ty, dark); break;
    case ':': drawCobble(x, y, tx, ty); break;
    case '=': drawDirt(x, y, tx, ty); break;
    case 's': drawStoneFloor(x, y, tx, ty); break;
    case 'r': drawCarpet(x, y, tx, ty); break;
    case '~': drawWater(x, y, tx, ty, time); break;
    case 'T': drawGrass(x, y, tx, ty, dark); break;
    case 't': drawGrass(x, y, tx, ty, dark); drawBush(x, y, dark); break;
    case 'f': drawFence(x, y); break;
    case 'R': drawRoof(x, y, tx, ty); break;
    case '#': if (map === 'forest') drawGrass(x, y, tx, ty, true); drawWallStone(x, y, tx, ty); break;
    case 'c': drawStoneFloor(x, y, tx, ty); break;
    case 'X': drawGrass(x, y, tx, ty, true); break;
    case 'F': case 'B': case 'S': case 'D': case 'M': case 'P': drawCobble(x, y, tx, ty); break;
    default: drawGrass(x, y, tx, ty, dark);
  }
}

function drawMap(time) {
  const m = MAPS[G.map];
  const x0 = Math.floor(G.cam.x / TS) - 1, y0 = Math.floor(G.cam.y / TS) - 1;
  const x1 = Math.ceil((G.cam.x + VW) / TS) + 1, y1 = Math.ceil((G.cam.y + VH) / TS) + 1;
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const sx = tx*TS - G.cam.x, sy = ty*TS - G.cam.y;
    if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) {
      if (G.map === 'cathedral') drawWallStone(sx, sy, tx, ty); else drawGrass(sx, sy, tx, ty, G.map === 'forest');
      continue;
    }
    drawTile(m.tiles[ty][tx], sx, sy, tx, ty, G.map, time);
  }
  if (G.map === 'fair') {
    // stone ring inlay around the bell fountain
    const cx = 13*TS - G.cam.x, cy = 20.5*TS - G.cam.y;
    for (let a = 0; a < 48; a++) {
      const ang = a / 48 * Math.PI * 2;
      const rx = Math.round(cx + Math.cos(ang) * 46), ry = Math.round(cy + Math.sin(ang) * 28);
      px(rx, ry, 2, 2, a % 2 ? '#c4a070' : '#ead8b0');
    }
  }
  // cathedral windows & decor
  if (G.map === 'cathedral') {
    for (let ty = 4; ty < m.h - 2; ty += 6) {
      for (const tx of [0, m.w - 2]) {
        const sx = tx*TS - G.cam.x, sy = ty*TS - G.cam.y;
        px(sx + 10, sy, 12, 26, '#2a2840');
        const cols = ['#e04858', '#4a78e0', '#f0c840', '#5ac86a'];
        px(sx + 12, sy + 2, 8, 20, cols[(ty/6|0) % 4]);
        px(sx + 15, sy + 2, 2, 20, '#ffffff');
        px(sx + 12, sy + 10, 8, 2, '#ffffff');
      }
    }
  }
}

// decorations & tall objects: returns list of drawables with y-sort
function tallObjects(time) {
  const m = MAPS[G.map];
  const list = [];
  const x0 = Math.floor(G.cam.x / TS) - 3, y0 = Math.floor(G.cam.y / TS) - 2;
  const x1 = Math.ceil((G.cam.x + VW) / TS) + 3, y1 = Math.ceil((G.cam.y + VH) / TS) + 7;
  for (let ty = Math.max(0, y0); ty <= Math.min(m.h-1, y1); ty++) for (let tx = Math.max(0, x0); tx <= Math.min(m.w-1, x1); tx++) {
    const ch = m.tiles[ty][tx];
    const sx = tx*TS - G.cam.x, sy = ty*TS - G.cam.y;
    if (ch === 'T') list.push({ y: ty*TS + 16, draw: () => drawTree(sx, sy - 4, tx, ty, time, G.map === 'forest') });
    else if (ch === 'c') list.push({ y: ty*TS + 16, draw: () => drawPillar(sx, sy) });
    else if (ch === 'F' && m.tiles[ty][tx-1] !== 'F' && m.tiles[ty-1]?.[tx] !== 'F') list.push({ y: ty*TS + 46, draw: () => drawFountain(sx, sy, time) });
    else if (ch === 'B' && m.tiles[ty][tx-1] !== 'B') list.push({ y: ty*TS + 2, draw: () => drawBellTower(sx, sy, time) });
    else if (ch === 'S' && m.tiles[ty][tx-1] !== 'S' && m.tiles[ty-1]?.[tx] !== 'S') {
      const tint = (tx > 12) ? '#e04858' : '#f0a030';
      const w = (m.tiles[ty][tx+3] === 'S') ? 64 : 48;
      list.push({ y: ty*TS + 44, draw: () => drawStallW(sx, sy, tint, time, w) });
    }
    else if (ch === 'D' && m.tiles[ty][tx-1] !== 'D' && m.tiles[ty-1]?.[tx] !== 'D') list.push({ y: ty*TS + 44, draw: () => drawSodaStand(sx, sy, time) });
    else if (ch === 'M' && m.tiles[ty][tx-1] !== 'M' && m.tiles[ty-1]?.[tx] !== 'M') list.push({ y: ty*TS + 46, draw: () => drawStrengthBell(sx, sy, time) });
    else if (ch === 'P' && m.tiles[ty][tx-1] !== 'P' && m.tiles[ty-1]?.[tx] !== 'P') list.push({ y: ty*TS + 18, draw: () => drawTelepod(sx + 8, sy, time) });
    else if (ch === 'X' && m.tiles[ty][tx-1] !== 'X') list.push({ y: ty*TS + 16, draw: () => drawDoor(sx, sy + 16) });
  }

  if (G.map === 'fair') {
    // flower beds, hedges and lamp posts around the plaza edges
    for (const [bx, by] of [[3, 9], [22, 9], [3, 18], [22, 30], [3, 36], [22, 14], [8, 41], [17, 41], [3, 27]]) {
      const sx = bx*TS - G.cam.x, sy = by*TS - G.cam.y;
      list.push({ y: by*TS + 15, draw: () => {
        px(sx, sy + 2, 16, 12, '#8a6a44'); px(sx + 1, sy + 3, 14, 10, '#4f9a3c');
        const cols = ['#ff5a7a', '#ffe066', '#ffffff', '#c88cff'];
        for (let i = 0; i < 4; i++) { const fx = sx + 2 + (i % 2) * 7, fy = sy + 4 + Math.floor(i / 2) * 5; px(fx, fy, 3, 3, cols[(i + bx) % 4]); px(fx + 1, fy + 1, 1, 1, '#fff6b0'); }
      }});
    }
    for (const [bx, by] of [[7, 17], [18, 17], [7, 31], [18, 36], [9, 24], [16, 24]]) {
      const sx = bx*TS - G.cam.x, sy = by*TS - G.cam.y;
      list.push({ y: by*TS + 16, draw: () => {
        px(sx + 7, sy - 18, 2, 32, '#3a3a4a'); px(sx + 7, sy - 18, 1, 32, '#6a6a7a');
        px(sx + 4, sy - 26, 8, 9, '#3a3a4a'); px(sx + 5, sy - 25, 6, 7, '#ffe58a'); px(sx + 6, sy - 24, 2, 3, '#fffbe0');
        px(sx + 5, sy + 13, 6, 2, '#3a3a4a');
      }});
    }
    // picnic tables
    for (const [bx, by] of [[8, 20], [17, 20], [8, 35]]) {
      const sx = bx*TS - G.cam.x, sy = by*TS - G.cam.y;
      list.push({ y: by*TS + 14, draw: () => {
        px(sx + 1, sy + 12, 14, 2, 'rgba(0,0,0,0.15)');
        px(sx, sy + 3, 16, 6, '#c89058'); px(sx, sy + 3, 16, 1, '#e8b878'); px(sx + 2, sy + 9, 2, 4, '#7a4e26'); px(sx + 12, sy + 9, 2, 4, '#7a4e26');
        px(sx + 6, sy + 1, 4, 4, '#ff6f91');
      }});
    }
  }
  if (G.map === 'fair') {
    for (const [bx, by, col] of [[8, 22, '#e04858'], [16, 22, '#3a78d8'], [8, 32, '#f0a030'], [16, 33, '#8a4ad0'], [8, 14, '#e04858'], [16, 14, '#3a78d8']]) {
      const sx = bx*TS - G.cam.x, sy = by*TS - G.cam.y;
      list.push({ y: by*TS + 28, draw: () => {
        px(sx+2, sy+26, 28, 3, 'rgba(0,0,0,0.16)');
        for (let i = 0; i < 8; i++) px(sx + i*2, sy + 14 - i*2, 32 - i*4, 2, i % 2 ? '#fff4e0' : col);
        px(sx+3, sy+14, 26, 12, '#fff4e0');
        px(sx+3, sy+14, 26, 2, '#e8dcc4');
        px(sx+12, sy+17, 8, 9, '#6a4a30');
        px(sx+15, sy-2, 1, 4, '#fff');
        px(sx+13, sy-5, 6, 4, col);
      }});
    }
  }
  // balloons & banners in fair
  if (G.map === 'fair') {
    for (const [bx, by, col] of [[5, 20, '#ff5a6a'], [21, 22, '#4a8cff'], [6, 8, '#ffd040'], [20, 7, '#7ad06a'], [4, 31, '#c87aff']]) {
      const sx = bx*TS - G.cam.x, sy = by*TS - G.cam.y + Math.round(Math.sin(time*1.5 + bx) * 2);
      list.push({ y: by*TS + 16, draw: () => {
        px(sx+7, sy+2, 1, 14, '#eee');
        px(sx+3, sy-8, 9, 10, col); px(sx+4, sy-10, 7, 2, col); px(sx+4, sy+2, 7, 2, col);
        px(sx+5, sy-7, 2, 3, 'rgba(255,255,255,0.6)');
        px(sx+6, sy+4, 3, 1, col);
      }});
    }
    // pennant strings across plaza
    for (const yy of [12, 25]) {
      const sy = yy*TS - G.cam.y;
      list.push({ y: yy*TS - 30, draw: () => {
        for (let x = 2*TS; x < 24*TS; x += 1) {
          const sx = x - G.cam.x; const sag = Math.round(Math.sin((x / (22*TS)) * Math.PI) * 6);
          if (x % 1 === 0) px(sx, sy - 26 + sag, 1, 1, '#f8f0dc');
          if (x % 10 === 0) { const c = ['#ff5a6a','#ffd040','#4a8cff','#7ad06a'][(x/10|0) % 4]; const wv = Math.round(Math.sin(time*3 + x) ); px(sx, sy - 25 + sag, 6, 5 + wv, c); px(sx+1, sy - 20 + sag + wv, 4, 2, c); }
        }
      }});
    }
  }
  return list;
}
function drawStallW(x, y, tint, time, w) {
  px(x+2, y+16, w-4, 28, '#a8743e');
  px(x+2, y+16, w-4, 3, '#c89058');
  px(x+6, y+24, w-12, 14, '#7a4e26');
  for (let i = 0; i < Math.floor((w-16)/10); i++) px(x+10 + i*10, y+26, 6, 6, ['#ff6f91','#ffe066','#7ad0ff','#9be06a','#ff9a4a'][i % 5]);
  const n = Math.ceil(w / 8);
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? '#fff4e0' : tint;
    px(x + i*8, y, 8, 14, c);
    px(x + i*8 + 1, y+14, 6, 3, c);
  }
  px(x, y, w, 2, '#ffffff');
}

function charSprite(id, dir, frame, pose) {
  if (pose === 'atk' && id === 'pinco') return sprite('pinco_atk', dir === 'l');
  let base = id;
  let flip = false;
  if (dir === 'u') base += '_u';
  else if (dir === 'l' || dir === 'r') { base += '_s'; flip = dir === 'l'; }
  else base += '_d';
  if (frame && (dir === 'd')) {
    if (id === 'pinco') base = frame === 1 ? 'pinco_d2' : 'pinco_d3';
    else if (id === 'pooh') base = 'pooh_d2';
    else if (id === 'kaise') base = 'kaise_d2';
  }
  return sprite(base, flip);
}
function drawActorScaled(img, x, y, sc) {
  const w = img.width * sc, h = img.height * sc;
  const sx = Math.round(x - G.cam.x - w / 2), sy = Math.round(y - G.cam.y - h + 2);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(sx + 6, Math.round(y - G.cam.y) - 1, w - 12, 3);
  ctx.drawImage(img, sx, sy, w, h);
}
function drawActor(img, x, y, opt = {}) {
  const sx = Math.round(x - G.cam.x - img.width / 2), sy = Math.round(y - G.cam.y - img.height + 2 + (opt.dy || 0));
  // shadow
  if (!opt.noShadow) { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(sx + 3, Math.round(y - G.cam.y) - 1, img.width - 6, 2); }
  ctx.drawImage(img, sx, sy);
  return { sx, sy };
}

function drawWorld(time) {
  drawMap(time);
  const list = tallObjects(time);
  // npcs
  for (const n of NPCS[G.map] || []) {
    if (n.hideIf && G.flags[n.hideIf]) continue;
    const nx = n.cx ?? n.x*TS + 8, ny = n.cy ?? n.y*TS + 12;
    let img;
    if (n.id === 'kaise') img = sprite('kaise_d');
    else img = sprite(n.spr);
    list.push({ y: ny, draw: () => {
      const bob = n.id === 'mogu' ? 0 : (n.wander ? Math.round(Math.sin(time*2 + n.x) * 0.6) : 0);
      drawActor(img, nx, ny, { dy: bob });
      if (n.id === 'kaise' && !G.flags.metKaise) drawMark(nx, ny - img.height - 4, time);
      if (n.id === 'pooh' && G.flags.metKaise && !G.flags.warped) drawMark(nx, ny - img.height - 4, time);
      if (n.id === 'bean') drawMark(nx, ny - img.height - 4, time);
    }});
  }
  // enemies on map
  if (!G.battle || G.battle.phase === 'intro') {
    for (const e of enemies) {
      if (e.dead) continue;
      list.push({ y: e.y, draw: () => {
        const fr = Math.floor(e.wt) % 2;
        const nm = (e.spr !== 'boss' && fr && hasAnim(e.spr)) ? e.spr + '2' : e.spr;
        drawActor(sprite(nm, e.face < 0), e.x, e.y + Math.round(Math.sin(e.wt) * 1));
      }});
    }
  }
  // followers
  if (G.screen === 'play' && !G.battle) {
    const fl = followersList();
    fl.forEach((id, i) => {
      const p = trailAt(24 * (i + 1));
      const fr = G.moving ? (Math.floor(G.walkT) % 2) : 0;
      list.push({ y: p.y, draw: () => drawActor(charSprite(id, p.dir || 'd', fr), p.x, p.y + (id === 'pooh' ? Math.round(Math.sin(time*4 + i)*1) : 0)) });
    });
    // player
    const fr = G.moving ? (Math.floor(G.walkT) % 2 ? 1 : 2) : 0;
    list.push({ y: G.py, draw: () => drawActor(charSprite('pinco', G.dir, fr), G.px, G.py) });
  }
  if (G.battle) {
    const b = G.battle;
    for (const e of b.foes) {
      list.push({ y: e.y, draw: () => {
        if (e.dead) { ctx.globalAlpha = 0.0; }
        const fr = Math.floor(e.wt) % 2;
        const nm = (e.spr !== 'boss' && fr && hasAnim(e.spr)) ? e.spr + '2' : e.spr;
        let img = sprite(nm, false, e.hurt > 0 ? 'white' : null);
        if (e.dead) { ctx.globalAlpha = Math.max(0, 0.6 - (e.fadeT || 0)); }
        const spin = e.boss && b.spin ? Math.round(Math.sin(time * 30) * 2) : 0;
        if (e.boss) drawActorScaled(img, e.x + e.ox + spin, e.y, 2);
        else drawActor(img, e.x + e.ox + spin, e.y);
        ctx.globalAlpha = 1;
        if (e.boss && b.spin) { // spin ring
          ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 1;
          for (let k = 0; k < 3; k++) { const a = time*10 + k*2.1; px(e.x + Math.cos(a)*20 - G.cam.x, e.y - 12 + Math.sin(a)*8 - G.cam.y, 2, 2, '#ffe066'); }
        }
        // target cursor
        if ((b.menu === 'target') && !e.dead) {
          const bob = Math.round(Math.sin(time*6)*2);
          const cx = e.x + e.ox - G.cam.x, cy = e.y - img.height - 6 + bob - G.cam.y;
          px(cx-3, cy, 7, 2, '#ffe066'); px(cx-2, cy+2, 5, 2, '#ffe066'); px(cx-1, cy+4, 3, 2, '#ffe066'); px(cx, cy+6, 1, 1, '#ffe066');
        }
      }});
    }
    for (const p of b.party) {
      list.push({ y: p.y, draw: () => {
        const dead = partyState[p.id].hp <= 0;
        const lunge = p.lunge > 0 ? -Math.round(p.lunge * 6) : 0;
        const img = charSprite(p.id, 'd', 0, p.lunge > 0.5 ? 'atk' : null);
        ctx.globalAlpha = dead ? 0.5 : 1;
        drawActor(img, p.x, p.y + lunge, { dy: dead ? 3 : Math.round(Math.sin(p.anim*3)*0.8) });
        ctx.globalAlpha = 1;
        if (b.menu === 'ally') { const cx = p.x - G.cam.x, cy = p.y - img.height - 6 - G.cam.y; px(cx-3, cy, 7, 2, '#8dff9a'); px(cx-2, cy+2, 5, 2, '#8dff9a'); px(cx-1, cy+4, 3, 2, '#8dff9a'); }
        if (b.actor === p && b.menu) { px(p.x - G.cam.x - 6, p.y - G.cam.y + 2, 12, 1, '#ffe066'); }
      }});
    }
    // aoe warning
    if (b.aoe) {
      const a = b.aoe;
      list.push({ y: -9999, draw: () => {
        const cx = a.x - G.cam.x, cy = a.y - G.cam.y;
        const blink = Math.floor(a.t * 8) % 2;
        ctx.fillStyle = blink ? 'rgba(255,80,60,0.45)' : 'rgba(255,140,60,0.3)';
        for (let yy = -a.r; yy <= a.r; yy++) { const hw = Math.round(Math.sqrt(Math.max(0, a.r*a.r*0.5 - yy*yy)) ); ctx.fillRect(Math.round(cx - hw), Math.round(cy + yy*0.7), hw*2, 1); }
      }});
    }
  }
  // telepod cutscene kaise
  if (G.cut && G.cut.type === 'telepod' && !G.flags.kaiseGone) {
    const tp = { x: 12*TS + 8 - 22 + 10, y: 6*TS + 20 };
    list.push({ y: tp.y, draw: () => { if (G.cut.t < 2.0) drawActor(sprite('kaise_u'), tp.x, tp.y); } });
    if (G.cut.flash) {
      list.push({ y: 99999, draw: () => {
        const sx = tp.x - G.cam.x, sy = tp.y - G.cam.y;
        for (let i = 0; i < 12; i++) { const a = time*6 + i; px(sx + Math.cos(a)*10, sy - 12 + Math.sin(a)*14, 2, 2, i%2 ? '#9ff0ff' : '#ffffff'); }
      }});
    }
  }
  list.sort((a, b) => a.y - b.y);
  for (const o of list) o.draw();
  if (G.map === 'forest' && !G.battle) {
    ctx.globalAlpha = 0.10;
    for (let i = 0; i < 5; i++) {
      const mx = ((time * 8 + i * 70) % (VW + 80)) - 40;
      const my = 40 + i * 46 + Math.sin(time + i) * 4;
      px(mx, my, 54, 6, '#e8f4ff'); px(mx + 10, my - 3, 32, 3, '#e8f4ff');
    }
    ctx.globalAlpha = 1;
  }
  if (G.battle) drawFx(time);
  // tap marker
  if (tapTarget && !G.battle) {
    const sx = tapTarget.x - G.cam.x, sy = tapTarget.y - G.cam.y;
    const r = 3 + Math.round(Math.sin(time*8)*1.5);
    px(sx - r, sy, r*2, 1, 'rgba(255,255,255,0.8)'); px(sx, sy - r/2, 1, r, 'rgba(255,255,255,0.8)');
  }
}
function hasAnim(s) { return s === 'imp' || s === 'goblin' || s === 'guard'; }
function drawMark(x, y, time) {
  const sx = Math.round(x - G.cam.x), sy = Math.round(y - G.cam.y + Math.sin(time*4)*2);
  px(sx-1, sy-8, 3, 5, '#ffe066'); px(sx-1, sy-2, 3, 2, '#ffe066');
  px(sx-2, sy-9, 5, 1, '#7a5a10'); 
}

function drawFx(time) {
  const b = G.battle;
  for (const f of b.fx) {
    const k = f.t / f.dur;
    const X = (v) => v - G.cam.x, Y = (v) => v - G.cam.y;
    if (f.type === 'slash') {
      for (let i = 0; i < 10; i++) { const a = -1.2 + i*0.25; px(X(f.x) + Math.cos(a)*12*k + i - 5, Y(f.y) + Math.sin(a)*12 - 6 + i, 2, 2, i%2 ? '#ffffff' : '#bfe0ff'); }
    } else if (f.type === 'cyclone') {
      for (let i = 0; i < 26; i++) {
        const a = i * 0.7 + f.t * 18; const rr = 6 + (i % 6) * 4 * (0.5 + k);
        px(X(f.x) + Math.cos(a)*rr, Y(f.y) + Math.sin(a)*rr*0.6 - (i%5)*2, 2, 2, i%3 ? '#dff4ff' : '#ffffff');
      }
    } else if (f.type === 'fire') {
      for (let i = 0; i < 22; i++) {
        const q = (i / 22 + k) % 1;
        const xx = f.x1 + (f.x2 - f.x1) * q, yy = f.y1 + (f.y2 - f.y1) * q;
        const c = i % 3 === 0 ? '#fff2a0' : i % 3 === 1 ? '#ff9a30' : '#ff4a20';
        px(X(xx) + Math.sin(i*3 + f.t*20)*3, Y(yy) + Math.cos(i*2 + f.t*20)*3, 3, 3, c);
      }
    } else if (f.type === 'firewhirl') {
      for (let i = 0; i < 60; i++) {
        const a = i * 0.5 + f.t * 14; const rr = 4 + i * 0.9 * (0.4 + k);
        const c = i % 3 === 0 ? '#fff2a0' : i % 3 === 1 ? '#ff9a30' : '#ff4a20';
        px(X(f.x) + Math.cos(a)*rr, Y(f.y) + Math.sin(a)*rr*0.55 - (i % 9) * 2.2 * k, 3, 3, c);
      }
      for (let i = 0; i < 20; i++) { const a = -i * 0.6 + f.t * 16; const rr = 10 + i * 1.5; px(X(f.x) + Math.cos(a)*rr, Y(f.y) + Math.sin(a)*rr*0.55, 2, 2, '#dff4ff'); }
    } else if (f.type === 'xstrike') {
      const L = 18;
      for (let i = -L; i <= L; i++) { if (Math.abs(i) > L * (1 - k) + 2) continue; px(X(f.x) + i, Y(f.y) + i, 2, 2, '#ffffff'); px(X(f.x) + i, Y(f.y) - i, 2, 2, '#ffe066'); }
    } else if (f.type === 'spark') {
      for (let i = 0; i < 14; i++) { const yy = -40 + i * 4; px(X(f.x) + Math.round(Math.sin(i*2.3 + f.t*30)*5), Y(f.y) + yy, 2, 4, i%2 ? '#fff7a0' : '#ffffff'); }
    } else if (f.type === 'bolt') {
      for (let i = 0; i < 8; i++) { const q = i/8; px(X(f.x1 + (f.x - f.x1)*q), Y(f.y1 + (f.y - f.y1)*q), 2, 2, '#d8f0ff'); }
    } else if (f.type === 'heal') {
      for (let i = 0; i < 10; i++) { const a = i * 0.63; px(X(f.x) + Math.cos(a)*9, Y(f.y) + 8 - k*26 + Math.sin(a)*3, 2, 2, i%2 ? '#8dff9a' : '#e0ffe4'); }
    } else if (f.type === 'shock') {
      const rr = f.r * (0.5 + k);
      for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; px(X(f.x) + Math.cos(a)*rr, Y(f.y) + Math.sin(a)*rr*0.7, 2, 2, '#ffd080'); }
    }
  }
  for (const n of b.nums) {
    text(String(n.v), n.x - G.cam.x, n.y - G.cam.y, 9, n.col, 'center', true);
  }
}

// ---------------- text & windows ----------------
function font(size) { return '700 ' + size + 'px ' + (lang === 'ja' ? '"Noto Sans JP", ' : '') + '"Pixelify Sans", "Noto Sans JP", sans-serif'; }
function text(s, x, y, size, col, align = 'left', shadow = false) {
  ctx.font = font(size); ctx.textAlign = align; ctx.textBaseline = 'top';
  if (shadow) { ctx.fillStyle = '#10101c'; ctx.fillText(s, Math.round(x)+1, Math.round(y)+1); }
  ctx.fillStyle = col; ctx.fillText(s, Math.round(x), Math.round(y));
}
function wrap(s, maxW, size) {
  ctx.font = font(size);
  const lines = []; let cur = '';
  const words = lang === 'ja' ? Array.from(s) : s.split(' ');
  for (const w of words) {
    const cand = cur ? (lang === 'ja' ? cur + w : cur + ' ' + w) : w;
    if (ctx.measureText(cand).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = cand;
  }
  if (cur) lines.push(cur);
  return lines;
}
function win(x, y, w, h, alpha = 1) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  ctx.globalAlpha = alpha;
  px(x+1, y, w-2, h, '#f4f6ff');
  px(x, y+1, w, h-2, '#f4f6ff');
  px(x+2, y+1, w-4, h-2, '#8e96b8');
  px(x+1, y+2, w-2, h-4, '#8e96b8');
  // gradient fill
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#3a4a8c'); g.addColorStop(0.5, '#2a3470'); g.addColorStop(1, '#1c2454');
  ctx.fillStyle = g; ctx.fillRect(x+3, y+3, w-6, h-6);
  px(x+3, y+3, w-6, 1, '#5a6ab0');
  ctx.globalAlpha = 1;
}
function button(x, y, w, h, label, id, data, opt = {}) {
  win(x, y, w, h);
  if (opt.active) { ctx.fillStyle = 'rgba(255,224,102,0.25)'; ctx.fillRect(x+3, y+3, w-6, h-6); }
  text(label, x + w/2, y + (h - (opt.size || 9)) / 2 - 1, opt.size || 9, opt.col || '#ffffff', 'center', true);
  if (!opt.disabled) addBtn(x, y, w, h, id, data);
  if (opt.disabled) { ctx.fillStyle = 'rgba(10,10,30,0.5)'; ctx.fillRect(x+3, y+3, w-6, h-6); }
}

// ================= SCREENS / UI =================
function drawHouse(x, y) {
  const hx = x + 6, hy = y + 4;
  px(hx + 4, hy, 2, 2, '#fff'); px(hx + 3, hy + 1, 4, 1, '#fff'); px(hx + 2, hy + 2, 6, 1, '#fff'); px(hx + 1, hy + 3, 8, 1, '#fff');
  px(hx + 2, hy + 4, 6, 4, '#fff'); px(hx + 4, hy + 5, 2, 3, '#2a3470');
}
function drawHudTop() {
  // top bar: home, menu, counters
  const y = 4;
  button(4, y, 22, 16, '', 'homeLink'); drawHouse(4, y);
  button(VW - 26, y, 22, 16, '≡', 'menubtn');
  if (G.screen === 'play') {
    win(30, y, 62, 16); text(t('silver') + ' ' + G.silver, 61, y + 3, 8, '#ffe9a0', 'center', true);
    win(96, y, 52, 16); text('G ' + G.gold, 122, y + 3, 8, '#ffffff', 'center', true);
  }
}
function drawDpad() {
  if (!G.showDpad || G.screen !== 'play' || G.battle || G.dlg || G.mini || G.menu) return;
  const { s, cx, cy } = dpadGeom();
  ctx.globalAlpha = 0.75;
  px(cx - s/2, cy - s*1.5, s, s*3, '#2a3470');
  px(cx - s*1.5, cy - s/2, s*3, s, '#2a3470');
  px(cx - s/2 + 1, cy - s*1.5 + 1, s - 2, s*3 - 2, '#4a5aa0');
  px(cx - s*1.5 + 1, cy - s/2 + 1, s*3 - 2, s - 2, '#4a5aa0');
  text('▲', cx, cy - s*1.4, 8, '#fff', 'center');
  text('▼', cx, cy + s*0.5, 8, '#fff', 'center');
  text('◀', cx - s*1.05, cy - 4, 8, '#fff', 'center');
  text('▶', cx + s*1.05, cy - 4, 8, '#fff', 'center');
  const ax = VW - 28, ay = VH - 44;
  ctx.fillStyle = '#c8402e'; ctx.beginPath(); ctx.arc(ax, ay, 14, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#f0684e'; ctx.beginPath(); ctx.arc(ax, ay - 1, 11, 0, Math.PI*2); ctx.fill();
  text('A', ax, ay - 6, 10, '#fff', 'center', true);
  ctx.globalAlpha = 1;
}
function drawDialogue() {
  const d = G.dlg; if (!d) return;
  const line = d.lines[d.i];
  const full = tx(line.text !== undefined ? line.text : line);
  d.ch = Math.min(full.length, d.ch + 1.2);
  const shown = full.slice(0, Math.floor(d.ch));
  const h = 62, y = VH - h - 6, x = 5, w = VW - 10;
  win(x, y, w, h);
  let tx0 = x + 8;
  if (line.who) {
    const img = portrait(line.who);
    win(x + 5, y + 6, 40, 50);
    if (img) { const sc = 1.6; ctx.drawImage(img, 0, 0, img.width, Math.min(img.height, 28), x + 25 - img.width*sc/2, y + 8, img.width*sc, Math.min(img.height, 28)*sc); }
    tx0 = x + 50;
    text(tx(CHARS[line.who]?.name) || npcName(line.who), x + 50, y + 4, 8, '#ffe9a0', 'left', true);
  }
  const lines = wrap(shown, x + w - 8 - tx0, 9);
  lines.slice(0, 4).forEach((l, i) => text(l, tx0, y + (line.who ? 15 : 8) + i * 11, 9, '#ffffff', 'left', true));
  if (d.ch >= full.length && Math.floor(G.time * 3) % 2) text('▼', x + w - 12, y + h - 12, 8, '#ffe9a0');
}
function npcName(id) { return ({ asmon:{en:'Asmon',ja:'アズモン'}, soda:{en:'Soda Seller',ja:'ソーダ売り'}, mogu:{en:'Mogu Mogu',ja:'モグモグ'}, prize:{en:'Prize Booth',ja:'景品交換所'} }[id] || {})[lang] || ''; }
function portrait(who) {
  const map = { pinco:'pinco_d', pooh:'pooh_d', kaise:'kaise_d', bean:'bean_d', asmon:'asmon', mogu:'mogu', soda:'folk2', prize:'folk4' };
  try { return sprite(map[who] || 'folk1'); } catch { return null; }
}

function drawBattleHud() {
  const b = G.battle; if (!b) return;
  const hh = battleHudH();
  const y0 = VH - hh;
  const portraitMode = VH > VW;
  // top toggles
  button(VW - 78, 4, 24, 16, G.speed + '×', 'speed', null, { active: G.speed === 2 });
  button(VW - 52, 4, 24, 16, G.auto ? 'AUTO' : 'MAN', 'auto', null, { active: G.auto, size: 7 });
  // log
  if (b.log && b.logT > 0) {
    const lw = Math.min(VW - 10, 170);
    win(VW/2 - lw/2, 24, lw, 16, 0.95);
    text(b.log, VW/2, 27, 8, '#ffffff', 'center', true);
  }
  if (b.dualBanner) {
    b.dualBanner.t += 0.016;
    if (b.dualBanner.t < 1.4) {
      const bw = 120;
      px(0, 46, VW, 18, 'rgba(20,10,40,0.7)');
      text(b.dualBanner.name, VW/2, 48, 13, '#ffe066', 'center', true);
    }
  }
  win(0, y0, VW, hh + 2);
  const rows = b.party;
  if (b.phase === 'won') {
    text(t('victory'), VW/2, y0 + 8, 13, '#ffe066', 'center', true);
    if (b.rewards) {
      text(t('gotGold') + '  +' + b.gotG, VW/2, y0 + 28, 9, '#ffffff', 'center', true);
      text(t('gotSp') + '  +' + b.gotSp, VW/2, y0 + 40, 9, '#ffe9a0', 'center', true);
    }
    return;
  }
  if (portraitMode) {
    // party status left, commands right
    const cmdW = b.menu && b.menu !== 'target' && b.menu !== 'ally' ? 78 : 0;
    rows.forEach((p, i) => {
      const st = partyState[p.id];
      const yy = y0 + 6 + i * 27;
      const img = sprite(({pinco:'pinco_d', pooh:'pooh_d', bean:'bean_d', kaise:'kaise_d'})[p.id]);
      ctx.drawImage(img, 6, yy - 2);
      text(tx(CHARS[p.id].name), 28, yy - 1, 9, b.actor === p ? '#ffe066' : '#ffffff', 'left', true);
      text(String(st.hp), 28 + (VW - cmdW - 36) - 4, yy - 1, 9, st.hp < CHARS[p.id].maxhp*0.3 ? '#ff8a8a' : '#ffffff', 'right', true);
      // hp bar
      const bw = VW - cmdW - 40;
      px(28, yy + 10, bw, 3, '#10142c'); px(28, yy + 10, Math.round(bw * st.hp / CHARS[p.id].maxhp), 3, '#5ad06a');
      // atb
      px(28, yy + 15, bw, 3, '#10142c'); px(28, yy + 15, Math.round(bw * p.atb), 3, p.atb >= 1 ? '#ffe066' : '#5aa8f0');
      text('MP ' + st.mp, 28, yy + 18, 6, '#9cc8f4', 'left');
    });
    if (cmdW) drawCmdPanel(VW - cmdW - 2, y0 + 4, cmdW, hh - 8);
    else if (b.menu === 'target' || b.menu === 'ally') {
      text(b.menu === 'target' ? t('target') : (lang==='ja' ? '味方を選んでね' : 'Choose an ally'), VW/2, y0 + hh - 14, 8, '#ffe9a0', 'center', true);
      button(VW - 40, y0 + hh - 18, 34, 14, '◀', 'battleBack', null, { size: 8 });
    }
  } else {
    const cmdW = b.menu && b.menu !== 'target' && b.menu !== 'ally' ? 104 : 0;
    const colW = Math.floor((VW - cmdW - 8) / Math.max(1, rows.length));
    rows.forEach((p, i) => {
      const st = partyState[p.id];
      const xx = 6 + i * colW;
      const img = sprite(({pinco:'pinco_d', pooh:'pooh_d', bean:'bean_d', kaise:'kaise_d'})[p.id]);
      ctx.drawImage(img, xx, y0 + 8);
      const tx0 = xx + img.width + 3;
      ctx.font = font(7);
      const nameW = ctx.measureText(tx(CHARS[p.id].name)).width;
      const hpW = ctx.measureText(String(st.hp)).width;
      if (nameW + hpW + 6 > xx + colW - 4 - tx0) {
        // narrow column: keep the HP number on the MP line so it never covers the bars
        text(tx(CHARS[p.id].name), tx0, y0 + 4, 7, b.actor === p ? '#ffe066' : '#ffffff', 'left', true);
        text(String(st.hp), xx + colW - 6, y0 + 25, 7, st.hp < CHARS[p.id].maxhp*0.3 ? '#ff8a8a' : '#ffffff', 'right', true);
      } else {
        text(tx(CHARS[p.id].name), tx0, y0 + 4, 7, b.actor === p ? '#ffe066' : '#ffffff', 'left', true);
        text(String(st.hp), xx + colW - 6, y0 + 4, 7, st.hp < CHARS[p.id].maxhp*0.3 ? '#ff8a8a' : '#ffffff', 'right', true);
      }
      const bw = Math.max(20, xx + colW - 8 - tx0);
      px(tx0, y0 + 15, bw, 3, '#10142c'); px(tx0, y0 + 15, Math.round(bw * st.hp / CHARS[p.id].maxhp), 3, '#5ad06a');
      px(tx0, y0 + 20, bw, 3, '#10142c'); px(tx0, y0 + 20, Math.round(bw * p.atb), 3, p.atb >= 1 ? '#ffe066' : '#5aa8f0');
      text('MP ' + st.mp, tx0, y0 + 25, 6, '#9cc8f4');
    });
    if (cmdW) drawCmdPanel(VW - cmdW - 2, y0 + 2, cmdW, hh - 4);
    else if (b.menu) { text(t('target'), VW - 70, y0 + 26, 8, '#ffe9a0', 'center'); button(VW - 40, y0 + 44, 34, 14, '◀', 'battleBack', null, { size: 8 }); }
  }
}
function drawCmdPanel(x, y, w, h) {
  const b = G.battle;
  const p = b.actor;
  px(x, y, 1, h, '#8e96b8');
  const bh = (VH > VW ? 16 : 14), gap = (VH > VW ? 2 : 2);
  if (b.menu === 'cmd') {
    const duals = availableDuals(b).filter(d => d.pair.includes(p.id));
    const items = [['attack', t('attack')], ['tech', t('tech')], ['item', t('item')]];
    if (duals.length) items.push(['dual', t('dual')]);
    items.forEach(([id, label], i) => button(x + 4, y + 2 + i * (bh + gap), w - 6, bh, label, 'cmd', id, { size: 8, col: id === 'dual' ? '#ffe066' : '#fff' }));
  } else if (b.menu === 'tech') {
    CHARS[p.id].techs.forEach((tk, i) => button(x + 4, y + 2 + i * (bh + gap), w - 6, bh, t(tk), 'tech', tk, { size: 7, disabled: partyState[p.id].mp < TECHS[tk].mp }));
    button(x + 4, y + h - bh - 1, w - 6, bh, '◀', 'battleBack', null, { size: 8 });
  } else if (b.menu === 'item') {
    ['tonic', 'ether'].forEach((it, i) => button(x + 4, y + 2 + i * (bh + gap), w - 6, bh, t(it) + ' ' + G.items[it], 'itemPick', it, { size: 6, disabled: G.items[it] <= 0 }));
    button(x + 4, y + h - bh - 1, w - 6, bh, '◀', 'battleBack', null, { size: 8 });
  } else if (b.menu === 'dual') {
    availableDuals(b).filter(d => d.pair.includes(p.id)).forEach((d, i) => button(x + 4, y + 2 + i * (bh + gap), w - 6, bh, t(d.id), 'dualPick', d.id, { size: 7, col: '#ffe066' }));
    button(x + 4, y + h - bh - 1, w - 6, bh, '◀', 'battleBack', null, { size: 8 });
  }
}

function drawMini() {
  const m = G.mini; if (!m) return;
  const w = Math.min(VW - 12, 170), x = VW/2 - w/2, y = VH/2 - 80, h = 160;
  win(x, y, w, h);
  text(m.kind === 'bell' ? t('bellTitle') : t('chugTitle'), VW/2, y + 6, 11, '#ffe066', 'center', true);
  if (m.kind === 'bell') {
    // bell drawing
    const bx = VW/2;
    px(bx - 10, y + 24, 20, 14, '#f0c840'); px(bx - 13, y + 36, 26, 4, '#d8a828'); px(bx - 2, y + 40, 4, 3, '#a87a18');
    px(bx - 7, y + 26, 3, 8, '#fff0a0');
    if (m.phase === 'hit' && m.last >= 2) { text('DING!', bx + 22, y + 24, 10, '#ffe066', 'left', true); }
    // meter
    const mx = x + 12, mw = w - 24, my = y + 56;
    px(mx, my, mw, 10, '#10142c');
    px(mx + mw * 0.26, my, mw * 0.48, 10, '#c8802a');
    px(mx + mw * 0.37, my, mw * 0.26, 10, '#e0b040');
    px(mx + mw * 0.45, my, mw * 0.10, 10, '#fff0a0');
    px(mx + m.pos * mw - 1, my - 3, 3, 16, '#ff4a4a');
    text(t('tries') + ' ' + Math.min(3, m.tries + 1) + ' / 3', x + 12, y + 72, 8, '#ffffff', 'left', true);
    text('★'.repeat(m.score) + '☆'.repeat(Math.max(0, 9 - m.score)), x + w - 12, y + 72, 8, '#ffe066', 'right', true);
    if (m.phase === 'hit') text([t('weak'), t('good'), t('great'), t('perfect')][m.last], VW/2, y + 86, 10, '#ffe9a0', 'center', true);
    if (m.phase === 'ready') { text(t('bellHint'), VW/2, y + 88, 7, '#ffffff', 'center'); button(x + 20, y + 110, w - 40, 18, t('bellGo'), 'miniStart'); button(x + 20, y + 132, w - 40, 18, t('leave'), 'miniLeave'); }
    else if (m.phase !== 'done') { addBtn(0, 0, VW, VH, 'miniTapArea'); }
  } else {
    // soda glass
    const gx = VW/2 - 12, gy = y + 24;
    px(gx, gy, 24, 40, '#bfe8ff');
    const fill = Math.min(1, m.taps / m.goal);
    px(gx + 2, gy + 38 - Math.round(34 * fill), 20, Math.round(34 * fill), '#ff7aa8');
    px(gx + 2, gy + 2, 20, 3, '#ffffff');
    text(t('time') + ' ' + Math.max(0, m.time).toFixed(1), VW/2, y + 68, 9, '#ffffff', 'center', true);
    text(m.taps + ' / ' + m.goal, VW/2, y + 80, 9, '#ffe066', 'center', true);
    if (m.phase === 'ready') { text(t('chugHint'), VW/2, y + 94, 7, '#ffffff', 'center'); button(x + 20, y + 110, w - 40, 18, 'GO!', 'miniStart'); button(x + 20, y + 132, w - 40, 18, t('leave'), 'miniLeave'); }
    else if (m.phase === 'play') addBtn(0, 0, VW, VH, 'miniTapArea');
  }
  if (m.phase === 'done') {
    text(t('spWon') + ': ' + m.won, VW/2, y + 96, 9, '#ffe9a0', 'center', true);
    button(x + 10, y + 124, (w - 30)/2, 20, t('again'), 'miniAgain', null, { size: 8 });
    button(x + 20 + (w - 30)/2, y + 124, (w - 30)/2, 20, t('leave'), 'miniLeave', null, { size: 8 });
  }
}

function drawMenu() {
  if (!G.menu) return;
  ctx.fillStyle = 'rgba(0,0,10,0.45)'; ctx.fillRect(0, 0, VW, VH);
  const w = Math.min(VW - 16, 170), x = VW/2 - w/2;
  if (G.menu === 'options') {
    const compact = VH < 190;
    const h = compact ? Math.min(146, VH - 6) : 164;
    const y = Math.max(3, VH/2 - h/2);
    const bh = compact ? 15 : 18;
    const gap = compact ? 18 : 22;
    win(x, y, w, h);
    text(t('options'), VW/2, y + 4, 11, '#ffe066', 'center', true);
    let oy = y + (compact ? 18 : 26);
    button(x + 12, oy, w - 24, bh, (lang === 'en' ? 'Language: English' : '言語：日本語') + '  → ' + t('langName'), 'lang', null, { size: 8 }); oy += gap;
    button(x + 12, oy, w - 24, bh, t('music') + ': ' + (AU.isMuted() ? t('off') : t('on')), 'music', null, { size: 8 }); oy += gap;
    button(x + 12, oy, w - 24, bh, t('dpad') + ': ' + (G.showDpad ? t('on') : t('off')), 'dpad', null, { size: 8 }); oy += gap;
    button(x + 12, oy, w - 24, bh, t('cheat'), 'cheat', null, { size: 8 }); oy += gap + (compact ? 2 : 8);
    button(x + 12, oy, w - 24, bh, t('back'), 'back', null, { size: 8 });
    text('v1.0.0', VW/2, y + h - 12, 7, '#aab4e0', 'center');
  } else if (G.menu === 'pause') {
    const y = VH/2 - 80, h = 170;
    win(x, y, w, h);
    text(t('pause'), VW/2, y + 6, 11, '#ffe066', 'center', true);
    G.party.forEach((id, i) => { const st = partyState[id]; text(tx(CHARS[id].name) + '   HP ' + st.hp + '/' + CHARS[id].maxhp + '   MP ' + st.mp, x + 12, y + 24 + i*11, 8, '#fff', 'left', true); });
    const yy = y + 24 + G.party.length * 11 + 4;
    text(t('tonic') + ' ×' + G.items.tonic + '    ' + t('ether') + ' ×' + G.items.ether, x + 12, yy, 7, '#ffe9a0', 'left');
    button(x + 12, y + 92, w - 24, 16, t('resume'), 'back', null, { size: 8 });
    button(x + 12, y + 111, w - 24, 16, t('saveGame'), 'save', null, { size: 8 });
    button(x + 12, y + 130, (w - 28)/2, 16, t('options'), 'options', null, { size: 8 });
    button(x + 16 + (w - 28)/2, y + 130, (w - 28)/2, 16, t('quit'), 'quit', null, { size: 8 });
    button(x + 12, y + 149, w - 24, 16, t('dpad') + ': ' + (G.showDpad ? t('on') : t('off')), 'dpad', null, { size: 8 });
  } else if (G.menu === 'shop') {
    const y = VH/2 - 70, h = 140;
    win(x, y, w, h);
    text(t('shop'), VW/2, y + 6, 11, '#ffe066', 'center', true);
    text(t('silver') + ': ' + G.silver, VW/2, y + 22, 8, '#ffe9a0', 'center', true);
    button(x + 10, y + 38, w - 20, 20, t('tonic') + '  · 10', 'buy', { item:'tonic', cost:10 }, { size: 8 });
    button(x + 10, y + 62, w - 20, 20, t('ether') + '  · 12', 'buy', { item:'ether', cost:12 }, { size: 8 });
    button(x + 10, y + 100, w - 20, 20, t('leave'), 'shopLeave', null, { size: 8 });
  }
}

function drawTitle(time) {
  // sky gradient
  const g = ctx.createLinearGradient(0, 0, 0, VH);
  g.addColorStop(0, '#3a78d8'); g.addColorStop(0.55, '#8cc4f0'); g.addColorStop(1, '#5cb84a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  // sun
  px(VW - 40, 30, 18, 18, '#fff4b0');
  // clouds
  for (let i = 0; i < 4; i++) { const cx = ((time * 6 + i * 70) % (VW + 40)) - 20, cy = (VH > VW ? VH * 0.30 : 52) + i * 14; px(cx, cy, 26, 6, '#ffffff'); px(cx + 5, cy - 4, 14, 4, '#ffffff'); }
  // distant hills & fair silhouette: bell tower
  const gy = VH > VW ? VH * 0.62 : VH * 0.70;
  px(0, gy - 10, VW, 12, '#7ccf62');
  px(0, gy, VW, VH - gy, '#5cb84a');
  for (let x = 0; x < VW; x += 7) px(x, gy + 6 + (x % 3) * 5, 2, 1, '#4aa83e');
  // trees
  for (const tx0 of [-4, VW - 22]) { drawTree(tx0, gy - 22, 1, 1, time, false); drawTree(tx0 + 8, gy - 12, 2, 3, time, false); }
  const bx = VW/2 - 24, by = gy - (VH > VW ? 78 : 52);
  px(bx + 4, by + 22, 40, 58, '#d8c8a8');
  px(bx + 4, by + 22, 5, 58, '#efe2c6'); px(bx + 39, by + 22, 5, 58, '#a8946e');
  for (let i = 0; i < 12; i++) px(bx + i*2, by + 22 - i*2, 48 - i*4, 2, i % 3 === 0 ? '#b8402e' : '#d8543a');
  px(bx + 22, by - 6, 3, 6, '#f0c840');
  px(bx + 16, by + 30, 16, 18, '#5a4a3a'); px(bx + 18, by + 32, 12, 16, '#3a2e26');
  const sw = Math.round(Math.sin(time*2)*1);
  px(bx + 20 + sw, by + 34, 8, 7, '#f0c840'); px(bx + 19 + sw, by + 41, 10, 2, '#d8a828');
  px(bx + 17, by + 54, 14, 12, '#f8f0dc'); px(bx + 23, by + 56, 1, 5, '#333'); px(bx + 23, by + 60, 4, 1, '#333');
  px(bx + 7, by + 36, 6, 18, '#e04858'); px(bx + 35, by + 36, 6, 18, '#3a78d8');
  // tents
  for (const [tx0, col] of [[8, '#e04858'], [VW - 44, '#3a78d8'], [VW/2 - 62, '#f0a030'], [VW/2 + 30, '#8a4ad0']]) {
    for (let i = 0; i < 9; i++) px(tx0 + i*2, gy - 6 + i*0 + (8 - i) * 0 - i*2 + 16, 36 - i*4, 2, i % 2 ? '#fff4e0' : col);
    px(tx0 + 2, gy + 10, 32, 14, '#fff4e0');
    px(tx0 + 13, gy + 14, 10, 10, '#6a4a30');
    px(tx0 + 17, gy - 4, 1, 4, '#fff');
  }
  // bunting
  for (let x = 0; x < VW; x++) { const sag = Math.round(Math.sin(x / VW * Math.PI) * 5); px(x, gy - 34 + sag, 1, 1, '#f8f0dc'); if (x % 9 === 0) { const c = ['#ff5a6a','#ffd040','#4a8cff','#7ad06a'][(x/9|0)%4]; px(x, gy - 33 + sag, 5, 5, c); px(x+1, gy - 28 + sag, 3, 2, c); } }
  // balloons
  for (const [bxx, byy, col] of [[22, gy - 60, '#ff5a6a'], [VW - 30, gy - 70, '#ffd040'], [VW - 14, gy - 50, '#7ad0ff']]) {
    const yy = byy + Math.sin(time*1.5 + bxx) * 2;
    px(bxx + 3, yy + 8, 1, 12, '#eee'); px(bxx, yy, 7, 8, col); px(bxx + 1, yy - 1, 5, 1, col); px(bxx + 1, yy + 8, 5, 1, col); px(bxx + 1, yy + 1, 2, 2, 'rgba(255,255,255,0.6)');
  }
  // cast on grass
  const baseY = VH > VW ? VH * 0.80 : VH - 26;
  const cast = [['pinco_d', -44], ['kaise_d', -16], ['pooh_d', 14], ['bean_d', 42]];
  const shift = (VH <= VW && G.screen !== 'title') ? -70 : 0;
  for (const [s, ox] of cast) { const img = sprite(s); const bob = Math.round(Math.sin(time*3 + ox)*1); ctx.drawImage(img, Math.round(VW/2 + shift + ox - img.width/2), Math.round(baseY - img.height + bob)); }
  // logo
  const ly = VH > VW ? VH * 0.10 : 6;
  let ts = 20; ctx.font = font(ts);
  while (ctx.measureText(t('title')).width > VW - 12 && ts > 12) { ts--; ctx.font = font(ts); }
  text(t('title'), VW/2 + 2, ly + 2, ts, '#3a1a10', 'center');
  text(t('title'), VW/2, ly, ts, '#ffe066', 'center');
  if (VH > VW) text(t('sub'), VW/2, ly + 32, 9, '#ffffff', 'center', true);
  else { win(VW/2 - 92, ly + 22, 184, 13, 0.9); text(t('sub'), VW/2, ly + 24, 8, '#ffffff', 'center', true); }
  if (G.screen === 'title') {
    if (Math.floor(time * 2) % 2) text(t('tapStart'), VH > VW ? VW/2 : VW/2, VH > VW ? VH * 0.88 : VH - 11, 9, '#ffffff', 'center', true);
    addBtn(0, 0, VW, VH, 'start');
  } else {
    const has = hasSave();
    const w = 110;
    const x = VH > VW ? VW/2 - w/2 : VW - w - 8;
    let y = VH > VW ? VH * 0.84 : (VH - (has ? 60 : 40)) / 2 + 16;
    button(x, y, w, 18, t('newGame'), 'new'); y += 21;
    if (has) { button(x, y, w, 18, t('cont'), 'cont'); y += 21; }
    button(x, y, w, 18, t('options'), 'options');
  }
  button(4, 4, 22, 16, '', 'homeLink'); drawHouse(4, 4);
  text('LANZAGAMES', VW > VH ? VW - 46 : VW/2, VH - 12, 7, '#ffffff', 'center', true);
}

function drawWarp(time) {
  const w = G.warp; if (!w) return;
  const cx = VW/2, cy = VH/2;
  const maxR = Math.hypot(VW, VH);
  px(0, 0, VW, VH, '#05051a');
  const cols = ['#3a1a6a', '#2a4ad0', '#20b0e0', '#60f0f0', '#ffffff', '#f0a0ff', '#8040d0'];
  // rotating stripes: draw radial bands as pixel rings
  for (let r = maxR; r > 2; r -= 3) {
    const band = Math.floor((r / 9 + w.t * 6)) % cols.length;
    ctx.fillStyle = cols[band];
    // spiral offset
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // swirl arms
  for (let i = 0; i < 7; i++) {
    for (let r = 4; r < maxR; r += 2) {
      const a = i * (Math.PI*2/7) + r * 0.035 + w.t * 3.2;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      px(x, y, 3, 3, i % 2 ? 'rgba(255,255,255,0.75)' : 'rgba(10,10,60,0.55)');
    }
  }
  // characters spinning
  const ids = ['pinco_d', 'pooh_d'];
  ids.forEach((s, i) => {
    const a = w.t * 4 + i * Math.PI;
    const rr = 26 + Math.sin(w.t * 2) * 6;
    const img = sprite(s);
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 1.4;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(w.t * 5 + i);
    ctx.drawImage(img, -img.width/2, -img.height/2);
    ctx.restore();
  });
  text('600 AD', cx, 30, 16, '#ffffff', 'center', true);
  if (w.t > 4.4) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, (w.t - 4.4) / 0.6) + ')'; ctx.fillRect(0, 0, VW, VH); }
}

function drawEnding(time) {
  if (!G.ending) return;
  const e = G.ending; e.t += 0.016;
  ctx.fillStyle = 'rgba(6,8,30,' + Math.min(0.85, e.t) + ')'; ctx.fillRect(0, 0, VW, VH);
  if (e.t < 0.6) return;
  const compact = VH < 236;
  const w = Math.min(VW - 14, compact ? 250 : 180), x = VW/2 - w/2;
  const h = compact ? VH - 8 : 220;
  const y = compact ? 4 : VH/2 - 110;
  win(x, y, w, h);
  text(t('chapter'), VW/2, y + (compact ? 4 : 8), compact ? 11 : 13, '#ffe066', 'center', true);
  const cast = ['pinco_d', 'pooh_d', 'bean_d', 'kaise_d'];
  if (!compact) cast.forEach((s, i) => { const img = sprite(s); ctx.drawImage(img, Math.round(VW/2 + (i - 1.5) * 30 - img.width/2), Math.round(y + 30 + Math.sin(time*3 + i)*1.5)); });
  else cast.forEach((s, i) => { const img = sprite(s); ctx.drawImage(img, Math.round(x + 18 + i * 22 - img.width/2), Math.round(y + 20 + Math.sin(time*3 + i)*1)); });
  const statsY = compact ? y + 22 : y + 66;
  const statsX = compact ? x + 118 : VW/2;
  text(t('stats'), statsX, statsY, 9, '#ffffff', compact ? 'left' : 'center', true);
  const mins = Math.floor(G.stats.time / 60), secs = Math.floor(G.stats.time % 60);
  const rows = [
    [lang === 'ja' ? '時間' : 'Time', mins + ':' + String(secs).padStart(2, '0')],
    [t('battles'), String(G.stats.battles)],
    [t('duals'), String(G.stats.duals)],
    [t('silver'), String(G.silver)],
    [t('gold'), String(G.gold)],
  ];
  const row0 = compact ? statsY + 14 : y + 82;
  const step = compact ? 11 : 13;
  rows.forEach(([a, b], i) => { const lx = compact ? x + 118 : x + 16; const rx = compact ? x + w - 14 : x + w - 16; text(a, lx, row0 + i * step, 8, '#c8d4ff', 'left', true); text(b, rx, row0 + i * step, 8, '#ffffff', 'right', true); });
  if (compact) {
    button(x + 10, y + h - 40, 100, 16, t('replay'), 'replay', null, { size: 8 });
    button(x + 10, y + h - 21, 100, 16, t('toTitle'), 'toTitle', null, { size: 8 });
  } else {
    button(x + 14, y + 156, w - 28, 20, t('replay'), 'replay');
    button(x + 14, y + 182, w - 28, 20, t('toTitle'), 'toTitle');
  }
}
function drawGameOver() {
  if (!G.over) return;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, VW, VH);
  const w = Math.min(VW - 20, 170), x = VW/2 - w/2, y = VH/2 - 40;
  win(x, y, w, 80);
  text(t('gameover'), VW/2, y + 12, 10, '#ffffff', 'center', true);
  button(x + 16, y + 42, w - 32, 20, t('retry'), 'retry');
}
function drawBanner() {
  if (!G.banner || G.bannerT <= 0) return;
  const a = Math.min(1, G.bannerT);
  const w = Math.min(VW - 10, 190);
  win(VW/2 - w/2, 26, w, 18, a);
  ctx.globalAlpha = a;
  text(G.banner, VW/2, 30, 8, '#ffe9a0', 'center', true);
  ctx.globalAlpha = 1;
}

// ================= MAIN LOOP =================
let last = performance.now();
function frame(now) {
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  G.time += dt;
  uiButtons.length = 0;
  if (G.screen === 'play' && !G.ending) G.stats.time += dt;
  if (G.bannerT > 0) G.bannerT -= dt;
  if (G.shake > 0) G.shake -= dt * 20;

  // npc wander
  for (const n of NPCS[G.map] || []) {
    if (!n.wander) continue;
    n.wt = (n.wt || Math.random()*5) + dt;
    n.cx = n.cx ?? n.x*TS + 8; n.cy = n.cy ?? n.y*TS + 12;
    if (!G.battle) { n.cx += Math.sin(n.wt * 0.7) * dt * 8; }
  }
  for (const e of enemies) if (!e.dead && !G.battle) {
    e.wt += dt * 3;
    const nx = e.hx + Math.sin(e.wt * 0.4) * 10;
    e.face = nx > e.x ? 1 : -1; e.x = nx;
  }

  updateCut(dt);
  updateWarp(dt);
  updateMini(dt);
  updatePlayer(dt);
  updateBattle(dt);
  if (G.screen === 'play') updateCam(false);

  // draw
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(SCALE, 0, 0, SCALE, OX, OY);
  ctx.beginPath(); ctx.rect(0, 0, VW, VH); ctx.clip();
  if (G.shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * G.shake), Math.round((Math.random() - 0.5) * G.shake));

  if (G.screen === 'title' || G.screen === 'titlemenu') {
    drawTitle(G.time);
  } else {
    drawWorld(G.time);
    drawHudTop();
    if (G.battle) drawBattleHud();
    drawDpad();
    drawBanner();
    drawDialogue();
    drawMini();
    drawWarp(G.time);
    drawEnding(G.time);
    drawGameOver();
  }
  drawMenu();
  requestAnimationFrame(frame);
}

// home link button handled specially
const _onButton = onButton;
function onButtonWrap(id, data) { if (id === 'homeLink') { location.href = '../'; return; } if (id === 'miniTapArea') { miniTap(); return; } _onButton(id, data); }
// patch handleTap via override
const origHandle = handleTap;

// update check
async function checkUpdate() {
  try {
    const r = await fetch('version.json?ts=' + Date.now());
    if (!r.ok) return;
    const d = await r.json();
    if (d && d.build && d.build !== BUILD) {
      const b = document.getElementById('update-banner');
      b.textContent = t('update'); b.classList.remove('hidden');
      b.onclick = () => location.reload();
    }
  } catch {}
}
checkUpdate();

// debug / QA hooks
window.CL = {
  G, MAPS, partyState, enemies: () => enemies,
  start: startNewGame,
  warpTo(map, tx, ty) { G.screen = 'play'; enterMap(map, tx, ty, 'u'); },
  flag(k, v = true) { G.flags[k] = v; },
  setParty(p) { G.party = p; },
  battle(gid) { startBattle(gid); },
  warp() { startWarp(); },
  title() { G.screen = 'titlemenu'; },
  ending() { G.ending = { t: 1 }; },
  mini(k) { openMini(k); },
  lang(l) { lang = l; },
  fillAtb() { if (G.battle) G.battle.party.forEach(p => p.atb = 1); },
  get sprite() { return sprite; },
};
requestAnimationFrame(frame);
