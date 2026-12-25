(function(){
var BUILD='v1.1.1',V='?v=1.1.1';
function $(id){return document.getElementById(id)}
var store={get:function(k){try{return localStorage.getItem('xmas_'+k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem('xmas_'+k,v)}catch(e){}}};
var lang=store.get('lang')||((navigator.language||'').indexOf('ja')===0?'ja':'en');
var musicOn=store.get('music')!=='0',sfxOn=store.get('sfx')!=='0',secret=false;
function t(k){return UI[lang][k]}
/* Accessory anchors are fractions of each cut-out: x centre, y of the anchor line, width. */
var CAST={
 pinco:{w:466,h:560,size:.95,acc:[['scarf',.42,.235,.5,0,'top'],['santa',.44,.045,.40,-6]]},
 pooh:{w:448,h:529,size:.9,acc:[['santa',.50,.10,.50,8]]},
 babybean:{w:305,h:520,size:.95,baby:.52,chub:1.14,acc:[['antlers',.46,.15,.76,0],['nose',.493,.287,.13,0,'mid']]},
 mrbean:{w:323,h:520,size:.95,acc:[['santa',.52,.155,.62,9]]},
 kaise:{w:238,h:560,size:1,acc:[['scarf',.555,.245,.40,0,'top'],['holly',.555,.065,.50,0]]},
 asmon:{w:216,h:520,size:1,acc:[['santa',.50,.105,.42,8]]},
 mogu:{w:470,h:431,size:.74,acc:[['elf',.49,.13,.48,8],['mound',.50,1.10,1.16,0]]},
 bronny:{w:372,h:520,size:.95,acc:[['muffs',.505,.15,.46,0]]},
 pooping:{w:405,h:520,size:.9,acc:[['holly',.53,.305,.46,4],['scarf',.55,.745,.50,0,'top']]}
};
var ORDER=['pinco','pooh','babybean','mrbean','kaise','asmon','mogu','bronny','pooping'];
function charEl(id){var c=CAST[id],d=document.createElement('div');d.className='ch';d.dataset.id=id;
 d.innerHTML='<img src="assets/'+id+'.webp'+V+'" alt="'+TXT[id][lang][0]+'" draggable="false">'+c.acc.map(function(a){
  var svg=ACC[a[0]](),x=a[1],y=a[2],w=a[3],rot=a[4]||0,mode=a[5];
  var ty=mode==='top'?'0':mode==='mid'?'-50%':'-95%';
  return svg.replace('<svg ','<svg class="acc acc-'+a[0]+'" style="left:'+(x-w/2)*100+'%;top:'+y*100+'%;width:'+w*100+'%;transform:translateY('+ty+') rotate('+rot+'deg)" ')}).join('');
 return d}
function fit(el,id,maxW,maxH){var c=CAST[id],r=c.w/c.h,h=Math.min(maxH,maxW/r);if(c.baby){var m=CAST.mrbean;h=Math.min(maxH,maxW/(m.w/m.h))*c.baby;r*=c.chub}el.style.width=h*r+'px';el.style.height=h+'px';return {w:h*r,h:h}}

/* ---------- fx canvas ---------- */
var cv=$('fx'),g=cv.getContext('2d'),W=0,H=0,flakes=[],bits=[];
function sizeFx(){var d=Math.min(window.devicePixelRatio||1,2);W=$('app').clientWidth;H=$('app').clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)}
for(var i=0;i<80;i++)flakes.push({x:Math.random(),y:Math.random(),r:1+Math.random()*2.4,v:.025+Math.random()*.05,p:Math.random()*7});
function burst(x,y,n,gold){var col=gold?['#ffd93b','#fff0a0','#ffb62e']:['#ff4d6d','#ffd93b','#4fd08a','#62b8ff','#ffffff','#c28bff'];for(var i=0;i<n;i++){var a=Math.random()*6.283,s=80+Math.random()*320;bits.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-170,l:1.4+Math.random(),c:col[i%col.length],s:4+Math.random()*6,a:a,star:i%5===0})}}
function star(x,y,r){g.beginPath();for(var i=0;i<10;i++){var a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}
function drawFx(dt,now){g.clearRect(0,0,W,H);
 flakes.forEach(function(f,i){f.y+=f.v*dt;if(f.y>1.02){f.y=-.02;f.x=Math.random()}var x=f.x*W+Math.sin(now/900+f.p)*9,y=f.y*H;
  if(secret&&i%2===0){g.fillStyle='#ffd93b';g.globalAlpha=.95;star(x,y,f.r*2.4)}else{g.fillStyle='#fff';g.globalAlpha=.75;g.beginPath();g.arc(x,y,f.r,0,7);g.fill()}});
 g.globalAlpha=1;
 for(var i=bits.length-1;i>=0;i--){var b=bits[i];b.l-=dt;if(b.l<=0){bits.splice(i,1);continue}b.vy+=330*dt;b.vx*=.98;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=8*dt;g.globalAlpha=Math.min(1,b.l);g.fillStyle=b.c;
  if(b.star)star(b.x,b.y,b.s);else{g.save();g.translate(b.x,b.y);g.rotate(b.a);g.fillRect(-b.s/2,-b.s/4,b.s,b.s/2);g.restore()}}
 g.globalAlpha=1}

/* ---------- screens ---------- */
var screen='title',idx=0,stageN=0,opened=false,dancers=[],timers=[];
function later(fn,ms){var h=setTimeout(fn,ms);timers.push(h);return h}
function clearTimers(){timers.forEach(clearTimeout);timers=[]}
function queue(){return secret?ORDER.concat('star'):ORDER}
function show(name){clearTimers();screen=name;$('app').dataset.screen=name;['title','intro','present','finale'].forEach(function(s){$('s-'+s).classList.toggle('hidden',s!==name)});dancers=[];$('introStage').innerHTML='';$('finalStage').innerHTML='';$('charArea').innerHTML=''}

/* ---------- dancing casts ---------- */
var fitSay=null;
function layoutCast(a,b){lineI=-2;singBubbles=[];return placeCast(a,b)}
function placeCast(stage,finale){
 stage.innerHTML='';dancers=[];fitSay=null;
 var sw=stage.clientWidth,sh=stage.clientHeight,land=W>H;
 var rows=land?[['pinco','kaise','pooh','babybean','mrbean','mogu','asmon','bronny','pooping']]:finale?[['asmon','kaise','pinco','bronny','pooping'],['pooh','mrbean','babybean','mogu']]:[['asmon','pinco','kaise'],['pooping','pooh','bronny'],['babybean','mrbean','mogu']];
 var n=rows.length,head=land?(finale?46:42):(finale?12:34),gap=n>1?(finale?30:38):0,rowH=(sh-head-gap)/n;
 rows.forEach(function(row,r){var cw=sw/row.length;row.forEach(function(id,i){
  var el=charEl(id),d=document.createElement('div');d.className='dancer';
  var size=CAST[id].size;var s=fit(el,id,cw*(land?1:.92)*(id==='mogu'?.86:1),rowH*(n>1?.94:.9)*size);
  var x=i*cw+(cw-s.w)/2,bottom=head+(r+1)*rowH+(r===n-1?gap:0)-(id==='mogu'?s.h*.07:2);
  d.style.left=x+'px';d.style.top=(bottom-s.h)+'px';d.style.zIndex=r+1;d.appendChild(el);stage.appendChild(d);
  dancers.push({el:d,id:id,i:dancers.length,cx:x+s.w/2,top:bottom-s.h,h:s.h});
 })});
 var mb=dancers.filter(function(d){return d.id==='mrbean'})[0];
 fitSay=document.createElement('div');fitSay.className='say fit';fitSay.textContent=lang==='ja'?'メリーフィットネス！💪':'Merry Fitness! 💪';
 fitSay.style.left=Math.min(Math.max(mb.cx,100),sw-100)+'px';fitSay.style.top=Math.max(mb.top-mb.h*(finale?.04:.09),34)+'px';stage.appendChild(fitSay)
}
/* ---------- carol karaoke ---------- */
var lineI=-2,sylI=-1,singBubbles=[];
function stageEl(){return screen==='intro'?$('introStage'):screen==='finale'?$('finalStage'):null}
function lyricEl(){return $(screen==='finale'?'finaleLyric':'introLyric')}
function who(l,id){return l.who==='all'||l.who.indexOf(id)>=0}
function spans(a){return a.map(function(x){return '<span>'+x+'</span>'}).join('')}
function paintLine(i){var el=lyricEl(),main=el.querySelector('.lyr-main'),sub=el.querySelector('.lyr-sub'),l=CAROL.lines[i];
 singBubbles.forEach(function(b){b.remove()});singBubbles=[];sylI=-1;
 if(!l){main.innerHTML=lang==='ja'?'♪ クリスマスキャロル ♪':'♪ We Wish You a Merry Christmas ♪';sub.innerHTML=lang==='ja'?'We Wish You a Merry Christmas':'';}
 else if(lang==='ja'){main.innerHTML=spans(Array.from(l.ja));sub.innerHTML=spans(l.en)}
 else{main.innerHTML=spans(l.en);sub.innerHTML=''}
 el.classList.toggle('solo',!!l&&l.k.indexOf('bean')===0);
 var stage=stageEl(),solo=!!l&&l.k.indexOf('bean')===0;
 dancers.forEach(function(d){d.sing=!!l&&who(l,d.id);d.el.classList.toggle('sing',d.sing&&l.who!=='all')});
 if(!fitSay||!fitSay.isConnected)return;
 fitSay.textContent=solo?(lang==='ja'?'それとメリーフィットネスも！💪':'and a Merry Fitness too! 💪'):(lang==='ja'?'メリーフィットネス！💪':'Merry Fitness! 💪');
 fitSay.classList.toggle('solo',solo);
 var mb=dancers.filter(function(d){return d.id==='mrbean'})[0],half=fitSay.offsetWidth/2+8,sw=stage.clientWidth;
 fitSay.style.left=Math.min(Math.max(mb.cx,half),sw-half)+'px';fitSay.style.top=Math.max(mb.top-mb.h*(screen==='finale'?.04:.09),fitSay.offsetHeight+6)+'px';
 if(!l||l.who==='all'||solo||stage.clientHeight<150)return;
 var taken=[fitSay.getBoundingClientRect()],sr=stage.getBoundingClientRect();
 dancers.filter(function(d){return d.sing}).forEach(function(d){var b=document.createElement('div');b.className='say sing-say';b.textContent='♪ ♫';
  b.style.left=Math.min(Math.max(d.cx,34),sw-34)+'px';b.style.top=Math.max(d.top+4,34)+'px';stage.appendChild(b);var r=b.getBoundingClientRect();
  if(r.top<sr.top||taken.some(function(o){return r.left<o.right+2&&r.right>o.left-2&&r.top<o.bottom+2&&r.bottom>o.top-2}))b.remove();else{taken.push(r);singBubbles.push(b)}})}
function karaoke(){if(!stageEl())return;var p=Snd.carolPos(),i=-1,n=CAROL.lines.length;
 if(p>=0)while(i+1<n&&p>=CAROL.lines[i+1].s[0][0]-.18)i++;
 if(i===n-1){var z=CAROL.lines[i].s[CAROL.lines[i].s.length-1];if(p>z[0]+z[1]+.5)i=-1}
 if(i!==lineI){lineI=i;paintLine(i)}
 if(i<0)return;var l=CAROL.lines[i],k=0;while(k<l.s.length&&p>=l.s[k][0]-.04)k++;
 if(k===sylI)return;sylI=k;var el=lyricEl(),main=el.querySelector('.lyr-main').children,sub=el.querySelector('.lyr-sub').children;
 function light(c,m){for(var j=0;j<c.length;j++){c[j].classList.toggle('sung',j<m);c[j].classList.toggle('now',j===m-1)}}
 if(lang==='ja'){light(main,Math.ceil(main.length*k/l.s.length));light(sub,k)}else light(main,k)}
function notes(stage){
 function note(){if(!dancers.length)return;var pool=dancers.filter(function(d){return d.sing});if(!pool.length)pool=dancers;var d=pool[Math.random()*pool.length|0],n=document.createElement('div');n.className='note';n.textContent=Math.random()<.5?'♪':'♫';n.style.left=(d.cx+(Math.random()*30-15))+'px';n.style.top=(d.top+10)+'px';n.style.setProperty('--dx',(Math.random()*40-20)+'px');stage.appendChild(n);later(function(){n.remove()},1800);later(note,260)}
 note()
}
function sing(stage,delay){lineI=-2;Snd.startCarol(delay);notes(stage)}
function goIntro(){show('intro');$('openBtn').classList.remove('on');layoutCast($('introStage'),false);sing($('introStage'));later(function(){$('openBtn').classList.add('on')},3000)}

/* ---------- presents ---------- */
function cur(){return queue()[idx]}
function info(id){return TXT[id][lang]}
function hintText(){return stageN===0?t(motion==='granted'&&motionSeen?'hintMotion':'hint0'):t(stageN===1?'hint1':'hint2')}
function paintBox(){$('box').innerHTML=presentArt(cur(),stageN,t('from')+info(cur())[0])}
function paintWho(){var id=cur(),x=info(id);
 var fitw=id==='mrbean'?'<span class="fitword">'+(lang==='ja'?'メリーフィットネス！💪':'Merry Fitness! 💪')+'</span>':'';
 $('bubble').innerHTML='<b>'+x[0]+'</b>'+fitw+x[1];
 var area=$('charArea');area.innerHTML='';dancers=[];
 var aw=area.clientWidth,ah=area.clientHeight;
 var ids=id==='star'?['pinco','mrbean','pooh']:[id];
 ids.forEach(function(cid){var el=charEl(cid),d=document.createElement('div');d.className='dancer';var s=fit(el,cid,aw/ids.length*.92,ah*.86*(cid==='mogu'?.82:1));d.appendChild(el);if(cid==='mogu')d.style.marginBottom=s.h*.07+'px';area.appendChild(d);dancers.push({el:d,id:cid,i:dancers.length*2,h:s.h})})}
function paintProgress(){$('progress').textContent='🎁 '+(idx+1)+' / '+queue().length}
function goPresent(i){show('present');Snd.startMusic();idx=i;stageN=0;opened=false;$('reveal').classList.add('hidden');$('wrapZone').classList.remove('hidden');$('bubble').classList.remove('hidden');$('clue').textContent='';
 paintProgress();paintBox();$('hint').textContent=hintText();paintWho();var a=$('charArea');a.classList.remove('enter');void a.offsetWidth;a.classList.add('enter');
 if(cur()==='star')Snd.secret();else Snd.tap()}
var lastShake=0;
function shake(){if(screen!=='present'||opened||!$('modal').classList.contains('hidden'))return;var n=performance.now();if(n-lastShake<450)return;lastShake=n;
 var b=$('box');b.classList.remove('jiggle','hit');void b.offsetWidth;b.classList.add('jiggle');Snd.clue(cur());$('clue').textContent=info(cur())[2];
 try{if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate([35,40,35])}catch(e){}
 var r=b.getBoundingClientRect(),z=$('app').getBoundingClientRect();
 for(var i=0;i<4;i++){var m=document.createElement('div');m.className='note';m.textContent=i%2?'♫':'♪';m.style.left=(r.left-z.left+r.width*(.1+i*.27))+'px';m.style.top=(r.top-z.top+r.height*.25)+'px';m.style.zIndex=31;m.style.setProperty('--dx',(i*16-24)+'px');$('app').appendChild(m);(function(el){setTimeout(function(){el.remove()},1700)})(m)}}
var lastTear=0;
function tear(){if(screen!=='present'||opened)return;var n=performance.now();if(n-lastTear<260)return;lastTear=n;stageN++;
 var b=$('box'),r=b.getBoundingClientRect(),z=$('app').getBoundingClientRect(),x=r.left-z.left+r.width/2,y=r.top-z.top+r.height*.4;
 b.classList.remove('jiggle','hit');void b.offsetWidth;b.classList.add('hit');
 if(stageN===1){Snd.pop();burst(x,y-r.height*.15,16)}else if(stageN===2){Snd.rip();burst(x,y+10,22)}
 if(stageN<3){paintBox();$('hint').textContent=hintText();return}
 opened=true;Snd.rip();paintBox();
 var s=b.querySelector('svg'),lid=document.createElement('div');lid.className='note';lid.style.cssText='left:'+(x-r.width*.4)+'px;top:'+(y-r.height*.1)+'px;width:'+r.width*.8+'px;height:'+r.height*.15+'px;border-radius:8px;background:'+PAPER[cur()][0]+';border:3px solid '+PAPER[cur()][3]+';animation-duration:.9s';lid.style.setProperty('--dx','60px');$('app').appendChild(lid);setTimeout(function(){lid.remove()},900);
 burst(x,y,90,cur()==='star');Snd.fanfare();later(reveal,420)}
function paintReveal(){var id=cur(),x=info(id);$('giftArt').innerHTML=giftArt(id);$('giftName').textContent=x[3];$('giftMsg').textContent=x[4];$('giftFrom').textContent=(id==='mrbean'?(lang==='ja'?'メリーフィットネス！💪　':'Merry Fitness! 💪  '):'')+t('love')+x[0];$('next').textContent=t(idx===queue().length-1?'last':'next')}
function reveal(){$('wrapZone').classList.add('hidden');$('reveal').classList.remove('hidden');paintReveal();paintWho();dancers.forEach(function(d){d.party=true});
 var z=$('app').getBoundingClientRect(),r=$('charArea').getBoundingClientRect();burst(r.left-z.left+r.width/2,r.top-z.top+r.height*.4,60,cur()==='star')}

/* ---------- finale ---------- */
function paintShelf(){var sh=$('shelf');sh.innerHTML='';queue().forEach(function(id){var b=document.createElement('button');b.dataset.id=id;b.setAttribute('aria-label',info(id)[3]);b.innerHTML=giftArt(id);b.onclick=function(){openCard(id)};sh.appendChild(b)})}
var cardId=null;
function openCard(id){cardId=id;var x=info(id);$('cardArt').innerHTML=giftArt(id);$('cardName').textContent=x[3];$('cardMsg').textContent=x[4];$('cardFrom').textContent=(id==='mrbean'?(lang==='ja'?'メリーフィットネス！💪　':'Merry Fitness! 💪  '):'')+t('love')+x[0];$('card').classList.remove('hidden');Snd.clue(id)}
function goFinale(){show('finale');paintShelf();layoutCast($('finalStage'),true);sing($('finalStage'),1.3);Snd.fanfare();burst(W/2,H*.3,110,secret);
 (function again(){later(function(){burst(W*(.2+Math.random()*.6),H*(.15+Math.random()*.3),35,secret);again()},2600)})()}

/* ---------- motion ---------- */
var motion=typeof DeviceMotionEvent==='undefined'?'none':typeof DeviceMotionEvent.requestPermission==='function'?'ask':'granted',listening=false,prev=null,motionSeen=false;
function onMotion(e){var a=e.accelerationIncludingGravity;if(!a||a.x===null)return;motionSeen=true;
 if(prev){var d=Math.hypot(a.x-prev.x,a.y-prev.y,a.z-prev.z);if(d>14)shake()}prev={x:a.x,y:a.y,z:a.z}}
function listen(){if(!listening&&typeof DeviceMotionEvent!=='undefined'){window.addEventListener('devicemotion',onMotion);listening=true}}
function askMotion(){
 if(typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function'){
  try{DeviceMotionEvent.requestPermission().then(function(r){motion=r==='granted'?'granted':'denied';if(motion==='granted')listen();paintOptions()}).catch(function(){motion='denied';paintOptions()})}catch(e){motion='denied'}
 }else if(motion==='granted')listen()}

/* ---------- options / language ---------- */
function paintOptions(){$('en').classList.toggle('on',lang==='en');$('ja').classList.toggle('on',lang==='ja');
 [['tMusic',musicOn],['tSfx',sfxOn]].forEach(function(p){$(p[0]).textContent=t(p[1]?'on':'off');$(p[0]).classList.toggle('on',p[1])});
 $('tMotion').textContent=t(motion==='granted'?'allowed':motion==='denied'?'blocked':motion==='none'?'none':'enable');$('tMotion').classList.toggle('on',motion==='granted');$('code').placeholder=t('codePh')}
function paintLang(){document.documentElement.lang=lang;document.querySelectorAll('[data-t]').forEach(function(e){e.textContent=t(e.dataset.t)});paintOptions();$('codeMsg').textContent='';
 if(screen==='intro'){layoutCast($('introStage'),false)}
 if(screen==='finale'){paintShelf();layoutCast($('finalStage'),true)}
 if(screen==='present'){paintProgress();paintBox();$('hint').textContent=hintText();if($('clue').textContent)$('clue').textContent=info(cur())[2];paintReveal();paintWho();if(opened)dancers.forEach(function(d){d.party=true})}}
function setLang(l){lang=l;store.set('lang',l);paintLang()}
function redoLayout(){sizeFx();$('scene').innerHTML=sceneArt(W,H);if(screen==='intro'){layoutCast($('introStage'),false)}if(screen==='finale')layoutCast($('finalStage'),true);if(screen==='present'){paintWho();if(opened)dancers.forEach(function(d){d.party=true})}}

/* ---------- events ---------- */
$('start').addEventListener('click',function(){
 Snd.init();askMotion(); /* both must run inside this first tap for iOS */
 Snd.setMusic(musicOn);Snd.setSfx(sfxOn);goIntro()});
$('openBtn').onclick=function(){Snd.tap();goPresent(0)};
$('next').onclick=function(){if(idx+1<queue().length)goPresent(idx+1);else goFinale()};
$('again').onclick=function(){Snd.tap();goIntro()};
$('shake').onclick=shake;
var drag=null,box=$('box');
box.addEventListener('pointerdown',function(e){if(opened)return;Snd.init();try{box.setPointerCapture(e.pointerId)}catch(x){}drag={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,dir:0,turns:0,far:0,shook:false,ext:e.clientX}});
box.addEventListener('pointermove',function(e){if(!drag||opened)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.far=Math.max(drag.far,Math.hypot(dx,dy));
 var step=e.clientX-drag.ext;
 if(!drag.dir){if(Math.abs(dx)>14){drag.dir=dx>0?1:-1;drag.ext=e.clientX}}
 else if(step*drag.dir>0)drag.ext=e.clientX;else if(Math.abs(step)>22){drag.dir=-drag.dir;drag.ext=e.clientX;drag.turns++;if(drag.turns>=2){drag.turns=0;drag.shook=true;shake()}}
 box.firstChild.style.translate=Math.max(-22,Math.min(22,dx*.35))+'px '+Math.max(-14,Math.min(14,dy*.25))+'px'});
function up(e){if(!drag)return;var d=drag;drag=null;if(box.firstChild)box.firstChild.style.translate='';if(e.type==='pointercancel')return;if(d.shook||d.turns>0)return;
 if(d.far<12||d.far>50)tear()}
box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
$('opt').onclick=function(){paintOptions();$('modal').classList.remove('hidden')};
$('close').onclick=function(){$('modal').classList.add('hidden');$('code').blur();window.scrollTo(0,0)};
$('cardClose').onclick=function(){$('card').classList.add('hidden')};
$('en').onclick=function(){setLang('en')};$('ja').onclick=function(){setLang('ja')};
$('tMusic').onclick=function(){musicOn=!musicOn;store.set('music',musicOn?'1':'0');Snd.init();Snd.setMusic(musicOn);if(screen==='present')Snd.startMusic();paintOptions()};
$('tSfx').onclick=function(){sfxOn=!sfxOn;store.set('sfx',sfxOn?'1':'0');Snd.init();Snd.setSfx(sfxOn);Snd.tap();paintOptions()};
$('tMotion').onclick=function(){askMotion();paintOptions()};
function applyCode(){if($('code').value.trim().toUpperCase()!=='AMSABABY'){$('codeMsg').textContent=t('codeNo');return}
 secret=true;Snd.init();Snd.secret();$('codeMsg').textContent=t('codeOk');$('code').value='';$('code').blur();burst(W/2,H/2,100,true);
 if(screen==='finale'){setTimeout(function(){$('modal').classList.add('hidden');goPresent(queue().length-1)},1200)}
 else if(screen==='present'){paintProgress();if(opened)$('next').textContent=t(idx===queue().length-1?'last':'next')}}
$('codeGo').onclick=applyCode;
$('code').addEventListener('change',function(){if($('code').value.trim().toUpperCase()==='AMSABABY')applyCode()});
document.addEventListener('touchmove',function(e){if(!e.target.closest('.sheet'))e.preventDefault()},{passive:false});
document.addEventListener('gesturestart',function(e){e.preventDefault()});
var rz=0;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(redoLayout,200)});

var last=performance.now();
function loop(now){var dt=Math.min(.05,(now-last)/1000);last=now;drawFx(dt,now);var b=Snd.beat();karaoke();
 dancers.forEach(function(d){var p=b+(d.i%2)*.5,hop=Math.abs(Math.sin(p*Math.PI)),sway=Math.sin((b+d.i*.35)*Math.PI/2),k=d.party?2:d.sing?1.8:1,a=screen==='present'&&!d.party?.45:screen!=='present'&&lineI>=0&&!d.sing?.45:1;
  var spin=d.id==='mogu'?0:1;
  d.el.style.transform='translate('+(sway*3*a)+'px,'+(-hop*d.h*.055*k*a*(spin?1:.35))+'px) rotate('+(sway*5*a*(spin?1:.4))+'deg) scale('+(1+(1-hop)*.025)+','+(1-(1-hop)*.03)+')'});
 requestAnimationFrame(loop)}
['introLyric','finaleLyric'].forEach(function(id){$(id).querySelector('button').onclick=function(){Snd.init();lineI=-2;Snd.startCarol()}});
sizeFx();$('scene').innerHTML=sceneArt(W,H);$('titleTree').innerHTML=titleArt();paintLang();requestAnimationFrame(loop);
ORDER.forEach(function(id){(new Image()).src='assets/'+id+'.webp'+V});
function checkUpdate(){fetch('version.json?ts='+Date.now()).then(function(r){return r.ok?r.json():null}).then(function(d){if(d&&d.build&&d.build!==BUILD){var u=$('update');u.textContent=t('update');u.classList.remove('hidden');u.onclick=function(){location.reload()}}}).catch(function(){})}
checkUpdate();document.addEventListener('visibilitychange',function(){if(!document.hidden){checkUpdate();if(screen!=='title')Snd.init()}});
})();
