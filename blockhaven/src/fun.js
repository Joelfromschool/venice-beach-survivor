// v1.5 activities and extras: beach volleyball with Bronny, the Muscle Beach workout with Mr Bean, Pooh's honey farm
// (hives that fill while bees visit nearby flowers), underwater light shafts, photo mode and achievements.
// All art is drawn here or in models.js/textures.js; all sounds are synthesised in audio.js.
import * as THREE from '../vendor/three.module.min.js';
import {G} from './state.js?v=1.5.0';
import {BLOCKS,B,FURN,I} from './blocks.js?v=1.5.0';
import {SEA} from './world.js?v=1.5.0';
import {T,tx} from './i18n.js?v=1.5.0';
import {sfx,setMood} from './audio.js?v=1.5.0';
import {animate} from './models.js?v=1.5.0';
import * as UI from './ui.js?v=1.5.0';
import * as E from './entities.js?v=1.5.0';
let C=null;const A=()=>G.api;const $=s=>document.querySelector(s);
const rnd=(a,b)=>a+Math.random()*(b-a);
export function init(ctx){C=ctx;buildShafts();buildBees();buildVolley();buildOverlay()}
export function owns(){return G.mode==='mini'||G.mode==='photo'}
// ======================= achievements =======================
const ACH=[
 {id:'craft',icon:23,n:()=>G.stats.crafted||0,goal:1},
 {id:'miner',icon:15,n:()=>G.stats.mined||0,goal:250},
 {id:'hunter',icon:128,n:()=>G.stats.kills||0,goal:30},
 {id:'home',icon:78,ok:()=>!!G.flags.houseBuilt},
 {id:'warp',icon:80,n:()=>G.flags.wsCount||0,goal:2},
 {id:'comfy',icon:174,ok:()=>!!G.flags.sitTip},
 {id:'decor',icon:179,n:()=>G.stats.furn||0,goal:10},
 {id:'fisher',icon:170,n:()=>G.stats.fish||0,goal:10},
 {id:'surfer',icon:169,ok:()=>!!G.flags.surfed},
 {id:'wreck',icon:25,ok:()=>!!G.flags.wreckFound},
 {id:'diver',icon:93,ok:()=>!!G.flags.deepDive},
 {id:'shells',icon:172,n:()=>(G.flags.shellsFound||[]).length,goal:10},
 {id:'rainbow',icon:75,ok:()=>!!G.flags.sawRainbow},
 {id:'pet',icon:168,ok:()=>(G.flags.pets||[]).length>=1},
 {id:'pack',icon:117,ok:()=>(G.flags.pets||[]).length>=3},
 {id:'honey',icon:163,n:()=>G.stats.honey||0,goal:10},
 {id:'gym',icon:40,ok:()=>!!G.flags.gymA},
 {id:'volley',icon:75,ok:()=>!!G.flags.vbWin},
 {id:'photo',icon:10,ok:()=>!!G.flags.photoTaken},
 {id:'hero',icon:164,ok:()=>!!G.flags.finished},
 {id:'reefking',icon:171,ok:()=>!!(G.bossesDown&&G.bossesDown.conch)}];
const done=id=>!!(G.flags.ach&&G.flags.ach[id]);
export function ach(id){if(!G.inGame)return;const a=ACH.find(q=>q.id===id);if(!a||done(id))return;(G.flags.ach||(G.flags.ach={}))[id]=Date.now();sfx('quest');UI.achPop(a.icon,T('ach_'+id));A().gainXP(5)}
export function achList(){return ACH.map(a=>{const n=a.n?a.n():null;return{id:a.id,icon:a.icon,done:done(a.id),have:n,goal:a.goal}})}
let achT=0;function achTick(dt){achT-=dt;if(achT>0)return;achT=2;for(const a of ACH){if(done(a.id))continue;if(a.ok?a.ok():(a.n()>=a.goal)){ach(a.id);break}}}
// ======================= underwater light shafts =======================
let SH=null;
function buildShafts(){const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
 const fs='uniform float uOp;uniform vec3 uCol;uniform float uT;varying vec2 vUv;void main(){float e=sin(vUv.x*3.14159);e*=e;float v=pow(vUv.y,1.1)*(0.8+0.2*sin(vUv.y*14.0+uT));gl_FragColor=vec4(uCol*(e*v*uOp),1.0);}';
 SH={grp:new THREE.Group(),L:[]};for(let i=0;i<22;i++){const mat=new THREE.ShaderMaterial({uniforms:{uOp:{value:0},uT:{value:0},uCol:{value:new THREE.Color(0xe8fff0)}},vertexShader:vs,fragmentShader:fs,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(0,-.5,0),mat);m.rotation.order='YXZ';m.frustumCulled=false;SH.grp.add(m);SH.L.push({m,life:0,max:1,x:0,z:0,len:6,w:1})}
 SH.grp.visible=false;C.scene.add(SH.grp)}
function floorBelow(w,x,z){let y=SEA;while(y>1&&!BLOCKS[w.get(x,y,z)].solid)y--;return y}
function placeShaft(s,cam){const w=G.world;for(let t=0;t<6;t++){const a=Math.random()*6.283,r=rnd(2.5,17);const x=cam.x+Math.cos(a)*r,z=cam.z+Math.sin(a)*r;const ix=Math.floor(x),iz=Math.floor(z);if(!w.inb(ix,SEA,iz))continue;if(!BLOCKS[w.get(ix,SEA,iz)].liquid||w.skyAt(ix,SEA,iz)<13)continue;const fl=floorBelow(w,ix,iz);if(SEA-fl<3)continue;
  s.x=x;s.z=z;s.len=Math.min(15,SEA+.9-fl);s.w=rnd(1,2.6);s.life=0;s.max=rnd(6,12);s.ph=Math.random()*6;return true}s.life=s.max=0;return false}
function updateShafts(dt){const on=G.inGame&&G.underwater&&G.dim!=='realm'&&G.day>.25&&!G.opt.reduced;SH.grp.visible=on;if(!on)return;const cam=C.camera.position;const sunA=.22;
 for(const s of SH.L){s.life+=dt;const d=Math.hypot(s.x-cam.x,s.z-cam.z);if(s.life>=s.max||d>21){placeShaft(s,cam)}const m=s.m;if(!s.max){m.visible=false;continue}m.visible=true;
  const fade=Math.min(1,s.life/2,(s.max-s.life)/2);const rain=1-(G.wx?G.wx.rain*.6:0);const op=Math.max(0,fade)*(1-Math.min(1,d/21))*.55*G.day*rain*(.8+.2*Math.sin(G.time*1.7+s.ph));
  m.material.uniforms.uOp.value=op;m.material.uniforms.uT.value=G.time*.8+s.ph;m.position.set(s.x,SEA+.9,s.z);m.scale.set(s.w,s.len,1);m.rotation.set(0,Math.atan2(cam.x-s.x,cam.z-s.z),Math.sin(s.ph)*.1+sunA)}}
// ======================= honey farm: hives + bees =======================
const FLOWERS=new Set([B.flower_red,B.flower_yellow,B.flower_blue,B.berry_bush]);
const HV={L:[],scanT:0,t:0,buzzT:0};
function idxXYZ(w,i){const WD=w.W*w.D;const y=Math.floor(i/WD),r=i-y*WD,z=Math.floor(r/w.W),x=r-z*w.W;return{x,y,z}}
function scanHives(){const w=G.world;HV.w=w;HV.L=[];for(const[k,v]of w.meta){if(!k.startsWith('fx:')||!v||v.k!=='hive')continue;const i=+k.slice(3);if(w.data[i]!==B.furniture){continue}HV.L.push({i,m:v,...idxXYZ(w,i)})}}
export function flowersNear(w,x,y,z){let n=0;for(let dy=-2;dy<=2;dy++)for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){const id=w.get(x+dx,y+dy,z+dz);if(FLOWERS.has(id))n++;else if(id===B.furniture){const m=w.meta.get('fx:'+w.idx(x+dx,y+dy,z+dz));if(m&&m.k==='pot')n++}}return n}
function tickHives(dt){const w=G.world;HV.scanT-=dt;if(HV.w!==w||HV.scanT<=0){HV.scanT=4;scanHives()}HV.t+=dt;if(HV.t<2)return;const step=HV.t;HV.t=0;
 const work=G.day>.45&&(!G.wx||G.wx.rain<.4)&&G.dim!=='realm';if(!work)return;
 for(const h of HV.L){const m=h.m;if((m.hv||0)>=5)continue;if(!h.fl||h.flT<=0){h.fl=flowersNear(w,h.x,h.y,h.z);h.flT=10}h.flT-=step;if(!h.fl)continue;
  m.ht=(m.ht||0)+step*Math.min(1.5,h.fl/4);if(m.ht>=60){m.ht=0;m.hv=(m.hv||0)+1;w.markDirty(h.x,h.y,h.z)}}}
export function hiveInfo(w,i){const m=w.meta.get('fx:'+i);if(!m||m.k!=='hive')return null;const p=idxXYZ(w,i);return{hv:m.hv||0,fl:flowersNear(w,p.x,p.y,p.z)}}
export function harvestHive(x,y,z){const w=G.world;const i=w.idx(x,y,z);const m=w.meta.get('fx:'+i);if(!m)return false;const n=m.hv||0;
 if(!n){const fl=flowersNear(w,x,y,z);UI.toast(fl?T('hiveBusy',{n:String(fl)}):T('hiveNoFlowers'));sfx('buzz');return true}
 m.hv=0;m.ht=0;w.markDirty(x,y,z);const left=A().addItem(163,n);if(left)E.dropItem(163,left,x+.5,y+1,z+.5);UI.pickup(163,n);G.stats.honey=(G.stats.honey||0)+n;sfx('buzz');sfx('coin');
 E.glowBurst(x+.5,y+1,z+.5,['#ffd65a','#f3a92e','#fff2a6'],14,2,.6);if(!G.flags.hiveTip2){G.flags.hiveTip2=true;UI.toast(T('hiveSellTip'))}A().save();return true}
let beeBody=null,beeWing=null;const BEE_N=36;const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3(1,1,1);
function buildBees(){const g=new THREE.BoxGeometry(.13,.09,.09);const cols=[];const pos=g.attributes.position;for(let k=0;k<pos.count;k++){const x=pos.getX(k);const c=x<-.02?[.12,.1,.08]:x>.04?[.12,.1,.08]:[1,.8,.18];cols.push(...c)}g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
 beeBody=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({vertexColors:true}),BEE_N);beeWing=new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.01,.1),new THREE.MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:.8}),BEE_N);
 for(const m of[beeBody,beeWing]){m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.count=0;C.scene.add(m)}}
function updateBees(dt){const P=C.P;const work=G.day>.45&&(!G.wx||G.wx.rain<.4);let n=0;
 if(work){const near=HV.L.filter(h=>Math.hypot(h.x-P.pos.x,h.z-P.pos.z)<28).slice(0,6);for(const h of near){for(let k=0;k<6&&n<BEE_N;k++,n++){const t=G.time*(.7+k*.13)+k*2.1+h.i%7;const r=1.2+(k%3)*.8+Math.sin(t*.7)*.5;const x=h.x+.5+Math.cos(t)*r,z=h.z+.5+Math.sin(t*1.3)*r,y=h.y+.7+Math.sin(t*2.1)*.5+(k%2)*.6;
   const yaw=Math.atan2(-Math.sin(t)*1,Math.cos(t*1.3)*1.3);_e.set(0,yaw,0);_q.setFromEuler(_e);_v.set(x,y,z);_m.compose(_v,_q,_s);beeBody.setMatrixAt(n,_m);_e.set(Math.sin(G.time*60+k)*.7,yaw,0);_q.setFromEuler(_e);_v.y+=.06;_m.compose(_v,_q,_s);beeWing.setMatrixAt(n,_m)}
   if(Math.hypot(h.x-P.pos.x,h.z-P.pos.z)<5){HV.buzzT-=dt;if(HV.buzzT<=0){HV.buzzT=2.5+Math.random()*2;sfx('buzz')}}}}
 beeBody.count=beeWing.count=n;beeBody.instanceMatrix.needsUpdate=beeWing.instanceMatrix.needsUpdate=true;const l=Math.min(1,.35+G.day*.7);beeBody.material.color.setScalar(l)}
// Pooh: first hive is a gift, after that he buys honey jars
export function poohChips(){const L=[];if(!G.flags.hiveGift)L.push({label:T('hiveAsk'),fn:()=>{G.flags.hiveGift=true;const left=A().addItem(180,1);if(left)E.dropItem(180,1,C.P.pos.x,C.P.pos.y+1,C.P.pos.z);A().addItem(176,2);UI.pickup(180,1);UI.pickup(176,2);UI.dialog([{who:'pooh',t:{en:'A beehive! Put it near flowers, bees do the rest. Flower pots count too. Bring me the honey and I will pay. Not much. But I will pay.',ja:'ミツバチの巣箱だよ！花の近くに置けば、あとはハチがやってくれる。植木ばちの花もOK。はちみつを持ってきたら買うよ。ちょっとだけね。でも買う。'}},{who:'pooh',t:{en:'Tap ✋ on the hive when honey drips down its front. A full hive gives 5 jars.',ja:'巣箱の前にはちみつが垂れてきたら✋でタップ。満タンなら5ビン取れるよ。'}}]);A().save()}});
 const n=A().countItem(163);if(G.flags.hiveGift)L.push({label:T('hiveSell',{n:String(n)}),fn:()=>{const k=A().countItem(163);if(!k){UI.toast(T('hiveNoHoney'));return}A().removeItem(163,k);const left=A().addItem(105,k*2);if(left)E.dropItem(105,left,C.P.pos.x,C.P.pos.y+1,C.P.pos.z);UI.pickup(105,k*2);sfx('coin');G.stats.honeySold=(G.stats.honeySold||0)+k;UI.toast(T('hiveSold',{n:String(k),c:String(k*2)}));A().save()}});return L}
// ======================= shared overlay =======================
let OV=null;
function buildOverlay(){OV=document.createElement('div');OV.id='mg';OV.className='hidden';document.querySelector('#ui').appendChild(OV)}
function ovShow(cls,html){const n=document.createElement('div');n.id='mg';n.className=cls;n.innerHTML=html;OV.replaceWith(n);OV=n;return OV}
function ovHide(){OV.className='hidden';OV.innerHTML=''}
const tap=(el,fn)=>{if(!el)return;el.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();fn(e)},{passive:false});el.addEventListener('mousedown',e=>{e.preventDefault();e.stopPropagation();fn(e)})};
function npcById(id){return G.npcs.find(n=>n.id===id)}
function placeNpc(n,x,y,z,yaw){n.pos.set(x,y,z);n.yaw=yaw;n.root.position.copy(n.pos);n.root.rotation.y=yaw}
function npcHome(n){if(!n)return;n.fun=false;n.pos.copy(n.home);n.vel.set(0,0,0)}
// ======================= beach volleyball with Bronny =======================
const VB={on:false};let vbBall=null,vbShadow=null,vbMark=null,vbNet=null;
function buildVolley(){const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');g.fillStyle='#f6f2e6';g.fillRect(0,0,16,16);g.fillStyle='#f2c43a';g.fillRect(0,5,16,3);g.fillStyle='#3a74d6';g.fillRect(0,11,16,2);g.fillRect(7,0,2,5);g.fillStyle='#c9c3b2';g.fillRect(0,0,16,1);g.fillRect(0,15,16,1);
 const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;vbBall=new THREE.Mesh(new THREE.BoxGeometry(.42,.42,.42),new THREE.MeshBasicMaterial({map:t}));vbBall.visible=false;C.scene.add(vbBall);
 vbShadow=new THREE.Mesh(new THREE.CircleGeometry(.3,14).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.3,depthWrite:false}));vbShadow.visible=false;C.scene.add(vbShadow);
 vbMark=new THREE.Mesh(new THREE.RingGeometry(.5,.68,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffe25a,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));vbMark.visible=false;C.scene.add(vbMark);
 const nc=document.createElement('canvas');nc.width=128;nc.height=16;const ng=nc.getContext('2d');ng.clearRect(0,0,128,16);ng.fillStyle='rgba(30,30,36,.9)';for(let x=0;x<128;x+=4)ng.fillRect(x,2,1,14);for(let y=2;y<16;y+=4)ng.fillRect(0,y,128,1);ng.fillStyle='#f6f2e6';ng.fillRect(0,0,128,3);
 const nt=new THREE.CanvasTexture(nc);nt.magFilter=THREE.NearestFilter;nt.colorSpace=THREE.SRGBColorSpace;vbNet=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:nt,transparent:true,alphaTest:.3,side:THREE.DoubleSide}));vbNet.visible=false;C.scene.add(vbNet)}
function court(){return G.dim==='coast'&&G.world.pois.court}
export function updateCourtDecor(){const c=court();vbNet.visible=!!c;if(c){vbNet.position.set((c.x0+c.x1+1)/2,c.y+1.55,c.zn);vbNet.scale.set(c.x1-c.x0+2,1.1,1)}}
export function volleyChips(){return[{label:T('vbPlay'),fn:()=>{if(busy())return;if(!court()){UI.toast(T('vbCoastOnly'));return}startVolley()}}]}
function startVolley(){const c=court();const P=C.P;const n=npcById('bronny');if(!n)return;UI.sleepFade(()=>{});setTimeout(()=>{
  Object.assign(VB,{on:true,me:0,them:0,rally:0,best:0,phase:'wait',t:1.2,cool:0,prevView:G.view,msgT:0,ball:new THREE.Vector3(),vel:new THREE.Vector3(),hitter:'bronny',miss:0});
  P.pos.set((c.x0+c.x1+1)/2,c.y,c.zn-4);P.vel.set(0,0,0);P.yaw=Math.PI;P.pitch=-.12;G.view=1;n.fun=true;placeNpc(n,(c.x0+c.x1+1)/2,c.y,c.zn+4,Math.PI);
  vbBall.visible=vbShadow.visible=true;ovShow('vb',`<div class="vbbar"><span class="vbme">${T('vbYou')} <b>0</b></span><span class="vbr">${T('vbRally')} <b>0</b></span><span class="vbthem"><b>0</b> ${T('vbThem')}</span></div><div class="vbmsg"></div><button class="btn sq vbx">✕</button>`);tap(OV.querySelector('.vbx'),()=>endVolley(true));
  vbMsg(T('vbHow'),3);G.flags.vbTip=true;document.body.classList.add('minigame')},1250)}
function vbMsg(t,d=1.4){const el=OV.querySelector('.vbmsg');if(!el)return;el.textContent=t;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');VB.msgT=d}
function vbHud(){const q=s=>OV.querySelector(s);if(!q('.vbme'))return;q('.vbme b').textContent=VB.me;q('.vbthem b').textContent=VB.them;q('.vbr b').textContent=VB.rally}
function launch(from,to,T_){VB.ball.copy(from);VB.target=to.clone();VB.flyT=T_;VB.flyAge=0;const g=14;VB.vel.set((to.x-from.x)/T_,(to.y-from.y)/T_+.5*g*T_,(to.z-from.z)/T_);VB.phase='fly'}
function serveFromBronny(ball){const c=court();const n=npcById('bronny');const from=ball?ball.clone():new THREE.Vector3(n.pos.x,n.pos.y+2.2,n.pos.z-.4);const to=new THREE.Vector3(rnd(c.x0+1.5,c.x1-.5),c.y+.21,rnd(c.z0+1,c.zn-1.2));VB.hitter='bronny';launch(from,to,Math.max(1.05,1.6-VB.rally*.06));sfx('bump')}
export function volleyActive(){return VB.on}
export function volleyBump(){if(!VB.on)return true;const P=C.P;if(VB.cool>0)return true;VB.cool=.35;P.swing=.3;
 if(VB.phase!=='fly'||VB.hitter!=='bronny'){sfx('swing');return true}
 const b=VB.ball,dh=Math.hypot(b.x-P.pos.x,b.z-P.pos.z),dy=b.y-P.pos.y;
 if(dh<1.9&&dy>-.2&&dy<3.6){const c=court();const nice=dy>.7&&dy<2.4&&dh<1.2;VB.rally++;VB.best=Math.max(VB.best,VB.rally);const to=new THREE.Vector3(rnd(c.x0+1,c.x1),c.y+.21,rnd(c.zn+1.2,c.z1-.5));VB.hitter='me';launch(new THREE.Vector3(b.x,Math.max(b.y,P.pos.y+1.2),b.z),to,nice?1.05:1.3);sfx('bump');vbMsg(nice?T('vbNice'):T('vbHit'),.9);E.glowBurst(b.x,b.y,b.z,['#ffffff','#ffe25a'],8,2,.3);vbHud()}
 else{sfx('swing');vbMsg(dy>3.6?T('vbWait'):T('vbFar'),.8)}return true}
function vbPoint(me){if(me)VB.me++;else VB.them++;VB.rally=0;vbHud();VB.phase='wait';VB.t=1.6;sfx(me?'coin':'thunk');vbMsg(me?T('vbPointYou'):T('vbPointThem'),1.4);if(VB.me>=5||VB.them>=5)VB.t=1.4}
function tickVolley(dt){const c=court();const P=C.P;if(!c||G.dim!=='coast'||Math.hypot(P.pos.x-(c.x0+c.x1)/2,P.pos.z-c.zn)>24){endVolley(true);return}const n=npcById('bronny');if(!n){endVolley(true);return}VB.cool-=dt;if(VB.msgT>0){VB.msgT-=dt;if(VB.msgT<=0){const el=OV.querySelector('.vbmsg');if(el)el.textContent=''}}
 // keep the player on their side, facing the net
 P.pos.x=Math.max(c.x0+.4,Math.min(c.x1+.6,P.pos.x));P.pos.z=Math.max(c.z0+.4,Math.min(c.zn-.45,P.pos.z));P.yaw+=(Math.PI-P.yaw)*Math.min(1,dt*3);
 // Bronny chases the ball on his side
 let tx=(c.x0+c.x1+1)/2,tz=c.zn+4;if(VB.phase==='fly'&&VB.hitter==='me'){tx=VB.target.x;tz=VB.target.z+.3}const dx=tx-n.pos.x,dz=tz-n.pos.z,d=Math.hypot(dx,dz);const sp=Math.min(d,5.2*dt);if(d>.05){n.pos.x+=dx/d*sp;n.pos.z+=dz/d*sp}n.pos.y=c.y;n.yaw=Math.atan2(VB.ball.x-n.pos.x,VB.ball.z-n.pos.z);n.root.position.copy(n.pos);n.root.rotation.y=n.yaw;n.t+=dt;animate(n.model,n.t,d>.2?3:0,{armL:VB.phase==='fly'&&VB.hitter==='me'&&VB.ball.y<n.pos.y+3.5?-2.6:0,armR:VB.phase==='fly'&&VB.hitter==='me'&&VB.ball.y<n.pos.y+3.5?-2.6:0});
 if(VB.phase==='wait'){VB.t-=dt;vbBall.position.set(n.pos.x,n.pos.y+2+Math.abs(Math.sin(G.time*4))*.4,n.pos.z-.3);VB.ball.copy(vbBall.position);vbMark.visible=false;if(VB.t<=0){if(VB.me>=5||VB.them>=5){endVolley(false);return}serveFromBronny()}}
 else if(VB.phase==='fly'){VB.flyAge+=dt;VB.vel.y-=14*dt;VB.ball.addScaledVector(VB.vel,dt);vbBall.position.copy(VB.ball);vbBall.rotation.x+=dt*6;vbBall.rotation.y+=dt*4;
  vbMark.visible=VB.hitter==='bronny';vbMark.position.set(VB.target.x,c.y+.03,VB.target.z);const inReach=Math.hypot(VB.target.x-P.pos.x,VB.target.z-P.pos.z)<1.3;vbMark.material.color.set(inReach?0x6ad86a:0xffe25a);vbMark.scale.setScalar(1+Math.sin(G.time*8)*.06);
  if(VB.hitter==='me'&&VB.flyAge>=VB.flyT*.86&&VB.ball.y<n.pos.y+3.2){// Bronny's return (he slips more as the rally grows)
   const miss=VB.rally>=2&&Math.random()<Math.min(.6,.1+VB.rally*.07);if(miss){VB.hitter='drop'}else{VB.ball.y=Math.max(VB.ball.y,n.pos.y+1.8);serveFromBronny(VB.ball);E.glowBurst(VB.ball.x,VB.ball.y,VB.ball.z,['#ffffff','#ffe25a'],6,2,.3)}}
  if(VB.ball.y<=c.y+.21){VB.ball.y=c.y+.21;E.burst(VB.ball.x,VB.ball.y,VB.ball.z,['#f2dfa6','#e8cf8a'],8,2,.08,.4,3);vbMark.visible=false;
   const onMine=VB.ball.z<c.zn;vbPoint(!onMine)}}
 vbShadow.position.set(VB.ball.x,c.y+.02,VB.ball.z);vbShadow.visible=true}
function endVolley(quit){const n=npcById('bronny');VB.on=false;document.body.classList.remove('minigame');vbBall.visible=vbShadow.visible=vbMark.visible=false;ovHide();G.view=VB.prevView??G.view;npcHome(n);
 if(quit){UI.toast(T('vbQuit'));return}const win=VB.me>VB.them;const coins=win?8:2;const left=A().addItem(105,coins);if(left)E.dropItem(105,left,C.P.pos.x,C.P.pos.y+1,C.P.pos.z);UI.pickup(105,coins);A().gainXP(win?12:4);
 G.flags.vbBest=Math.max(G.flags.vbBest||0,VB.best);if(win){G.flags.vbWin=(G.flags.vbWin||0)+1;sfx('fanfare')}else sfx('level');
 UI.banner(win?T('vbWinT'):T('vbLoseT'),T('vbScore',{a:String(VB.me),b:String(VB.them),r:String(VB.best)}));if(win)ach('volley');A().save()}
// ======================= Muscle Beach workout with Mr Bean (rhythm taps) =======================
const WK={on:false};const SETS=[{bpm:84,k:'wkSquat'},{bpm:96,k:'wkPress'},{bpm:110,k:'wkJump'}];
export function workoutChips(){return[{label:T('wkPlay'),fn:()=>{if(!busy())startWorkout()}}]}
function startWorkout(){const P=C.P;const n=npcById('bean');if(!n)return;UI.sleepFade(()=>{});setTimeout(()=>{
  const gym=G.dim==='coast'&&G.world.pois.gym;let bx,by,bz;if(gym){bx=gym.x-2.5;by=gym.y;bz=gym.z-.5}else{bx=n.pos.x;by=n.pos.y;bz=n.pos.z}
  // the pair stands side by side, facing the camera along -z
  P.pos.set(bx-1.6,by,bz);P.vel.set(0,0,0);n.fun=true;placeNpc(n,bx+.2,by,bz,Math.PI);
  const notes=[];let t=2.6;SETS.forEach((s,si)=>{const bt=60/s.bpm;for(let k=0;k<8;k++){notes.push({t,set:si,hit:null});if(si===1&&k%4===3){notes.push({t:t+bt/2,set:si,hit:null})}t+=bt}t+=1.6});
  Object.assign(WK,{on:true,t:0,notes,end:t+.4,score:0,combo:0,best:0,perf:0,good:0,miss:0,rep:0,beatK:-1,pose:0,bx,by,bz,saidT:0});G.mode='mini';UI.hud(false);setMood('boss');
  ovShow('wk',`<div class="wktop"><img src="${UI.portrait('bean')}"><div><b>${T('wkTitle')}</b><span class="wkset"></span></div><span class="wksc">0</span></div><div class="wkline"><div class="wktrack"><i class="wktarget"></i></div></div><div class="wkjudge"></div><div class="wksay"></div><button class="btn wkbtn">💪 ${T('wkLift')}</button><button class="btn sq wkx">✕</button>`);
  tap(OV.querySelector('.wkbtn'),()=>wkTap());tap(OV.querySelector('.wkx'),()=>endWorkout(true));OV.addEventListener('touchstart',e=>{if(e.target===OV||e.target.closest('.wkline'))wkTap()},{passive:true});
  const tr=OV.querySelector('.wktrack');for(const q of notes){q.el=document.createElement('b');q.el.className='wknote s'+q.set;q.el.textContent='💪';tr.appendChild(q.el)}
  wkSay(T('wkHi'),2.4)},1250)}
function wkSay(t,d=1.6){const el=OV.querySelector('.wksay');if(!el)return;el.textContent=t;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');WK.saidT=d}
function wkJudge(t,cls){const el=OV.querySelector('.wkjudge');if(!el)return;el.textContent=t;el.className='wkjudge '+cls;void el.offsetWidth;el.classList.add('pop')}
function wkTap(){if(!WK.on)return;let best=null,bd=9;for(const q of WK.notes){if(q.hit)continue;const d=Math.abs(q.t-WK.t);if(d<bd){bd=d;best=q}}
 WK.pose=.35;C.P.swing=.3;if(!best||bd>.24){sfx('swing');return}const dd=bd;if(dd<=.085){best.hit='p';WK.perf++;WK.combo++;WK.score+=100+WK.combo*5;wkJudge(T('wkPerfect'),'p');sfx('perfect')}else if(dd<=.17){best.hit='g';WK.good++;WK.combo++;WK.score+=50+WK.combo*2;wkJudge(T('wkGood'),'g');sfx('xp')}else{best.hit='m';WK.miss++;WK.combo=0;wkJudge(T('wkMiss'),'m');sfx('thunk')}
 WK.best=Math.max(WK.best,WK.combo);best.el.classList.add('hit'+best.hit);const sc=OV.querySelector('.wksc');if(sc)sc.textContent=WK.score;if(WK.combo>0&&WK.combo%8===0)wkSay(T('wkCheer'+(1+(WK.combo/8|0)%3)))}
const BEAN_SAY=['wkSay1','wkSay2','wkSay3'];
function tickWorkout(dt){const P=C.P;const n=npcById('bean');if(!n){endWorkout(true);return}WK.t+=dt;const t=WK.t;
 // notes slide right->left onto the target (1.6s lead)
 const tr=OV.querySelector('.wktrack');const W=tr?tr.clientWidth:300;for(const q of WK.notes){const a=(q.t-t)/1.6;if(!q.hit&&t-q.t>.2){q.hit='m';WK.miss++;WK.combo=0;q.el.classList.add('hitm');wkJudge(T('wkMiss'),'m')}const x=24+a*(W-40);q.el.style.transform=`translateX(${x}px)`;q.el.style.opacity=a>1.05||a<-.25?0:1}
 // metronome on each note + set titles
 const cur=WK.notes.findIndex(q=>q.t>t-.02);const si=cur<0?2:WK.notes[cur].set;const ss=OV.querySelector('.wkset');if(ss&&ss._k!==si){ss._k=si;ss.textContent=`${si+1}/3 · ${T(SETS[si].k)}`;if(t>1)wkSay(T(BEAN_SAY[si]),2)}
 for(let k=0;k<WK.notes.length;k++){const q=WK.notes[k];if(k>WK.beatK&&t>=q.t){WK.beatK=k;sfx('beat')}}
 if(WK.saidT>0){WK.saidT-=dt;if(WK.saidT<=0){const el=OV.querySelector('.wksay');if(el)el.textContent=''}}
 // poses: Pinco lifts/squats on taps, Bean bounces on the beat
 WK.pose=Math.max(0,WK.pose-dt);const pm=C.playerModel;pm.root.visible=true;pm.root.position.copy(P.pos);pm.root.rotation.y=Math.PI;animate(pm,G.time,0,{lift:1});const up=WK.pose>0?Math.sin(WK.pose/.35*Math.PI):0;
 const prt=pm.parts;if(si===0){pm.inner.position.y=-up*.25;prt.armL.rotation.x=prt.armR.rotation.x=-1.5;prt.legL.rotation.x=prt.legR.rotation.x=up*.5}else if(si===1){pm.inner.position.y=0;prt.armL.rotation.x=prt.armR.rotation.x=-Math.PI*(.55+up*.45)}else{pm.inner.position.y=up*.35;prt.armL.rotation.z=-up*1.2;prt.armR.rotation.z=up*1.2;prt.armL.rotation.x=prt.armR.rotation.x=0}
 if(si!==2){prt.armL.rotation.z=prt.armR.rotation.z=0}
 pm.mat.color.setScalar(Math.min(1,E.lightAt(P.pos.x,P.pos.y+1,P.pos.z)*1.05));
 const bt=60/SETS[si].bpm;const ph=((t-2.6)%bt+bt)%bt/bt;n.t+=dt;n.root.position.set(n.pos.x,n.pos.y,n.pos.z);n.root.rotation.y=Math.PI;animate(n.model,n.t,0);n.model.parts.body.position.y=1+Math.abs(Math.sin(ph*Math.PI))*(si===2?5:2.5);n.model.parts.body.rotation.z=Math.sin(t*3)*.05;
 // camera in front of the pair
 const cx=(P.pos.x+n.pos.x)/2,cz=P.pos.z;const cam=C.camera;cam.position.set(cx+Math.sin(t*.2)*.4,P.pos.y+1.5,cz-4.6);cam.lookAt(cx,P.pos.y+1,cz);
 if(t>=WK.end)endWorkout(false)}
function endWorkout(quit){const n=npcById('bean');WK.on=false;ovHide();G.mode='play';UI.hud(true);C.playerModel.inner.position.y=0;const pr=C.playerModel.parts;pr.armL.rotation.z=pr.armR.rotation.z=0;npcHome(n);setMood(G.dim==='coast'?'beach':'day');
 if(quit){UI.toast(T('wkQuit'));return}const tot=WK.notes.length;const acc=(WK.perf+WK.good*.6)/tot;const rank=acc>=.92?'S':acc>=.78?'A':acc>=.55?'B':'C';const coins={S:10,A:7,B:4,C:2}[rank];
 const left=A().addItem(105,coins);if(left)E.dropItem(105,left,C.P.pos.x,C.P.pos.y+1,C.P.pos.z);UI.pickup(105,coins);A().gainXP({S:14,A:10,B:6,C:3}[rank]);
 if(rank!=='C'){C.P.pumped=150;UI.toast(T('wkPumped'))}G.flags.gymBest=Math.max(G.flags.gymBest||0,WK.score);if(rank==='S'||rank==='A'){G.flags.gymA=true;ach('gym')}
 sfx(rank==='S'?'fanfare':'level');UI.banner(T('wkRank',{r:rank}),T('wkResult',{p:String(WK.perf),g:String(WK.good),m:String(WK.miss),c:String(WK.best)}));A().save()}
// ======================= photo mode =======================
const PH={on:false};const FILTERS=['none','warm','mono','retro','dream'];
export function startPhoto(){if(!G.inGame||G.mode!=='play')return;const P=C.P;Object.assign(PH,{on:true,yaw:P.yaw+Math.PI,pitch:-.15,dist:3.6,f:PH.f||'none',hide:false,pose:0,prevView:G.view});G.mode='photo';UI.hud(false);
 ovShow('ph',`<div class="phtop"><button class="btn sq phx">✕</button><div class="phf">${FILTERS.map(f=>`<button class="btn chip" data-f="${f}">${T('phf_'+f)}</button>`).join('')}</div></div><div class="phside"><button class="btn sq phme" aria-label="me">👤</button><button class="btn sq phpose" aria-label="pose">🙌</button></div><input class="phzoom" type="range" min="1.2" max="10" step=".1" value="3.6"><div class="phhint">${T('phHint')}</div><button class="btn phshot" aria-label="shutter"></button>`);
 const sync=()=>{OV.querySelectorAll('.phf .chip').forEach(b=>b.classList.toggle('on',b.dataset.f===PH.f));OV.querySelector('.phme').classList.toggle('on',PH.hide);C.canvas.style.filter=cssFilter(PH.f)};sync();
 OV.querySelectorAll('.phf .chip').forEach(b=>tap(b,()=>{PH.f=b.dataset.f;sfx('ui');sync()}));tap(OV.querySelector('.phx'),()=>endPhoto());tap(OV.querySelector('.phme'),()=>{PH.hide=!PH.hide;sfx('ui');sync()});tap(OV.querySelector('.phpose'),()=>{PH.pose=(PH.pose+1)%3;sfx('pop')});tap(OV.querySelector('.phshot'),()=>shoot());
 const z=OV.querySelector('.phzoom');z.addEventListener('input',()=>{PH.dist=+z.value});['touchstart','touchmove','mousedown'].forEach(ev=>z.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
 let last=null;const pt=e=>{const t=e.touches?e.touches[0]:e;return{x:t.clientX,y:t.clientY}};
 OV.addEventListener('touchstart',e=>{if(e.target!==OV)return;last=pt(e)},{passive:true});OV.addEventListener('touchmove',e=>{if(!last||e.target!==OV)return;const p=pt(e);PH.yaw-=(p.x-last.x)*.008;PH.pitch=Math.max(-1.2,Math.min(.9,PH.pitch-(p.y-last.y)*.006));last=p},{passive:true});OV.addEventListener('touchend',()=>{last=null},{passive:true});
 OV.addEventListener('mousedown',e=>{if(e.target===OV)last=pt(e)});OV.addEventListener('mousemove',e=>{if(!last)return;const p=pt(e);PH.yaw-=(p.x-last.x)*.008;PH.pitch=Math.max(-1.2,Math.min(.9,PH.pitch-(p.y-last.y)*.006));last=p});OV.addEventListener('mouseup',()=>{last=null});
 if(!G.flags.photoTip){G.flags.photoTip=true}}
function cssFilter(f){return{none:'',warm:'sepia(.25) saturate(1.35) hue-rotate(-8deg) brightness(1.05)',mono:'grayscale(1) contrast(1.15)',retro:'sepia(.55) contrast(1.1) saturate(.9)',dream:'saturate(1.5) brightness(1.08) hue-rotate(12deg)'}[f]||''}
function tickPhoto(dt){const P=C.P;const cam=C.camera;const o=new THREE.Vector3(P.pos.x,P.pos.y+1.2,P.pos.z);const d=new THREE.Vector3(Math.sin(PH.yaw)*Math.cos(PH.pitch),-Math.sin(PH.pitch),Math.cos(PH.yaw)*Math.cos(PH.pitch));let dist=PH.dist;const hit=C.raycast(o,d,dist);if(hit)dist=Math.max(.5,hit.t-.25);cam.position.set(o.x+d.x*dist,o.y+d.y*dist,o.z+d.z*dist);cam.lookAt(o);
 const pm=C.playerModel;pm.root.visible=!PH.hide&&!P.dead;if(PH.pose){const pr=pm.parts;if(PH.pose===1){pr.armL.rotation.x=pr.armR.rotation.x=-Math.PI*.95;pr.armL.rotation.z=-.35;pr.armR.rotation.z=.35}else{pr.armR.rotation.x=-Math.PI*.8+Math.sin(G.time*8)*.3;pr.armL.rotation.x=0;pr.armL.rotation.z=pr.armR.rotation.z=0}pm.root.rotation.y=Math.atan2(cam.position.x-P.pos.x,cam.position.z-P.pos.z)}else{pm.parts.armL.rotation.z=pm.parts.armR.rotation.z=0}}
function shoot(){const r=C.renderer;const src=C.canvas;r.render(C.scene,C.camera);const W=src.width,H=src.height;const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(src,0,0);
 if(PH.f!=='none'){const id=g.getImageData(0,0,W,H),d=id.data;for(let i=0;i<d.length;i+=4){let r0=d[i],g0=d[i+1],b0=d[i+2];const l=r0*.3+g0*.59+b0*.11;
   if(PH.f==='mono'){const v=Math.min(255,(l-128)*1.15+128);r0=g0=b0=v}else if(PH.f==='warm'){r0=r0*1.08+12;g0=g0*1.02+4;b0=b0*.9}else if(PH.f==='retro'){r0=l*.9+r0*.2+20;g0=l*.8+g0*.15+10;b0=l*.6+b0*.1}else if(PH.f==='dream'){r0=r0*1.05+10;g0=g0*1.02+8;b0=b0*1.12+14}d[i]=Math.min(255,r0);d[i+1]=Math.min(255,g0);d[i+2]=Math.min(255,b0)}g.putImageData(id,0,0)}
 if(PH.f==='retro'||PH.f==='dream'){const gr=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.7);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,PH.f==='retro'?'rgba(40,20,0,.45)':'rgba(255,220,255,.35)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
 const s=Math.max(1,Math.round(Math.min(W,H)/320));g.font=`bold ${11*s}px monospace`;g.textBaseline='bottom';const label='BLOCKHAVEN · '+new Date().toISOString().slice(0,10);g.fillStyle='rgba(0,0,0,.45)';g.fillText(label,10*s+s,H-8*s+s);g.fillStyle='#ffe58a';g.fillText(label,10*s,H-8*s);
 const url=c.toDataURL('image/jpeg',.9);sfx('shutter');{const fl=document.createElement('div');fl.className='phflash';OV.appendChild(fl);setTimeout(()=>fl.remove(),450)}G.flags.photoTaken=(G.flags.photoTaken||0)+1;ach('photo');
 const pv=document.createElement('div');pv.className='phprev';pv.innerHTML=`<img src="${url}" alt=""><div class="phrow"><a class="btn go" download="blockhaven-${Date.now()}.jpg" href="${url}">⬇ ${T('phSave')}</a>${navigator.share?`<button class="btn phshare">↗ ${T('phShare')}</button>`:''}<button class="btn phback">${T('phBack')}</button></div><div class="phtip">${T('phTip')}</div>`;OV.appendChild(pv);
 tap(pv.querySelector('.phback'),()=>pv.remove());const sh=pv.querySelector('.phshare');if(sh)tap(sh,async()=>{try{const b=await (await fetch(url)).blob();const f=new File([b],'blockhaven.jpg',{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:'Blockhaven'});else await navigator.share({title:'Blockhaven',text:'Blockhaven'})}catch(e){}});
 pv.querySelector('a').addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});A().save()}
function endPhoto(){PH.on=false;ovHide();C.canvas.style.filter='';G.mode='play';UI.hud(true);const pr=C.playerModel.parts;pr.armL.rotation.z=pr.armR.rotation.z=0}
// ======================= per-frame hooks =======================
export function tick(dt){if(G.mode==='mini'&&WK.on)tickWorkout(dt);else if(G.mode==='photo'&&PH.on)tickPhoto(dt)}
export function tickPlay(dt){if(VB.on)tickVolley(dt);tickHives(dt);achTick(dt);if(G.inGame&&G.dim==='coast'&&G.underwater&&C.P.pos.y<SEA-8&&!G.flags.deepDive){G.flags.deepDive=true}}
export function tickAlways(dt){if(!SH)return;updateShafts(dt);if(G.inGame)updateBees(dt);else beeBody.count=beeWing.count=0}
export function onDimChange(){updateCourtDecor();HV.w=null;if(VB.on)endVolley(true)}
export function busy(){return VB.on||WK.on||PH.on}
export function _qa(){return{VB,WK,PH,HV}}
