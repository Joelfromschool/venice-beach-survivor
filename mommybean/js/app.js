/* Mommy Bean Fitness: Mommy Edition. App shell (LANZAGAMES). Sister app of Power Bean Fitness. */
(function(){
"use strict";
var BUILD=window.__BUILD__||'v1.0.0',KEY='mommybean_v1',PHK='mbp_';
var X=window.MB_X,D=window.MB_DATA,AU=window.MB_AUDIO,TT=window.MB_T,MOM=window.MOM,ILL=window.PB_ILL||{};
function $(id){return document.getElementById(id)}
var view=$('view'),layer=$('layer'),tab='today',P=null,SPEED=1,READY=6,SWITCH=4;
var BEAN={idle:'art/bean_idle.webp',cheer:'art/bean_cheer.webp',lean:'art/bean_lean.webp',wow:'art/bean_wow.webp',wink:'art/bean_wink.webp'};
function bimg(k){return (BEAN[k]||BEAN.idle)+'?v='+BUILD}
/* ---------------- state ---------------- */
var S;
function pad(n){return (n<10?'0':'')+n}
function dayStr(t){var d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function today(){return dayStr(Date.now())}
function addDays(ds,n){var d=new Date(ds+'T12:00:00');d.setDate(d.getDate()+n);return dayStr(d)}
function daysBetween(a,b){return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5)}
function fresh(){return {v:1,lang:(navigator.language||'').indexOf('ja')===0?'ja':'en',music:true,sound:true,voice:true,onboarded:false,introSeen:false,stage:null,
 ttc:{len:60,start:today()},preg:{due:null},pp:{birth:null,type:'v',concerns:{}},len:10,done:[],log:{},nut:{},water:{},kicks:[],bumps:{},bath:{best:null,plays:0,stars:0},rem:{on:false,time:'20:00',last:null},unlocked:false,photos:{},created:Date.now(),
 theme:'auto',tri:null,bigText:false,calm:false,haptic:true,rest:10,fb:[],fav:{},custom:[],sched:{days:[]},badges:{},adaptOff:{},groc:{},contr:[],dr:[],bag:{},goals:{},level:'new',prog:{},wkSeen:{}}}
function load(){try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){S=null}if(!S||S.v!==1)S=fresh();var f=fresh();Object.keys(f).forEach(function(k){if(S[k]==null)S[k]=f[k]})}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Storage full')}}
load();window.MB_TRI=(S.tri||(S.lang==='ja'?'jp':'us'));
function L(){return TT[S.lang]}
function triMode(){return S.tri||(S.lang==='ja'?'jp':'us')}
var mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
function applyTheme(){window.MB_TRI=triMode();var de=document.documentElement,dk=S.theme==='dark'||(S.theme==='auto'&&mq&&mq.matches);de.dataset.theme=dk?'dark':'light';de.classList.toggle('bigtext',!!S.bigText);de.classList.toggle('calm',!!S.calm);var m=document.querySelector('meta[name=theme-color]');if(m)m.content=dk?'#1d1714':'#fffaf0'}
if(mq&&mq.addEventListener)mq.addEventListener('change',function(){applyTheme()});
function buzz(p){try{if(S.haptic&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
function tx(o){return o[S.lang]||o.en}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmtT(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+pad(s%60)}
function fmtDate(ds){var d=new Date(ds+'T12:00:00');return S.lang==='ja'?(d.getMonth()+1)+'月'+d.getDate()+'日':['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]+' '+d.getDate()}
var tt=0;function toast(m){var e=$('toast');e.textContent=m;e.classList.toggle('top',!!(layer.firstElementChild||document.querySelector('.sheet,.intro')));e.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){e.classList.remove('on')},2600)}
function coach(img,text,cls){return '<div class="coach '+(cls||'')+'"><img class="bob" src="'+bimg(img)+'" alt="Coach Bean"><div class="bubble">'+text+'</div></div>'}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){var a=hash(seed);return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* ---------------- stage context ---------------- */
function ctx(){
 var c={stage:S.stage||'ttc'};
 if(c.stage==='ttc'){var len=S.ttc.len||60,d=Math.max(1,Math.min(len,daysBetween(S.ttc.start||today(),today())+1));c.day=d;c.len=len;c.phase=d<=len/3?0:d<=len*2/3?1:2;c.cap=[1,2,3][c.phase];c.mult=[1,1.15,1.3][c.phase];c.bump=0;c.key='ttc'}
 else if(c.stage==='preg'){var due=S.preg.due||addDays(today(),140),left=daysBetween(today(),due),gd=280-left;c.week=Math.max(1,Math.min(42,Math.floor(gd/7)));c.wday=Math.max(0,Math.min(6,gd-Math.floor(gd/7)*7));if(gd<7){c.week=1}
  c.tri=D.tri(c.week);c.cap=2;c.mult=[1,1,1,0.9][c.tri];c.bump=Math.max(0,Math.min(18,(c.week-12)/28*18));c.key='t'+c.tri;c.due=due}
 else {var b=S.pp.birth||today(),dd=Math.max(0,daysBetween(b,today()));c.week=Math.floor(dd/7);c.cs=S.pp.type==='c';var w=c.week;
  c.phase=c.cs?(w<3?0:w<8?1:w<12?2:3):(w<2?0:w<6?1:w<12?2:3);c.cap=[1,1,2,3][c.phase];c.mult=[0.8,0.9,1,1.15][c.phase];c.bump=w<6?4:w<12?2:0;c.key='pp';c.concerns=S.pp.concerns||{}}
 return c;
}
var GAPX={co_inclplank:1,co_plankknee:1,co_bear:1,up_kneepush:1,ca_jack:1,ca_squatreach:1,co_sideplank:1,co_toetap:1,co_deadbug:1};
var IMPX={ca_jack:1,ca_squatreach:1,st_lunge:1,st_step:1,ca_stepjack:1};
function elig(x,c){
 c=c||ctx();var a=x.a;
 if(c.stage==='ttc')return !!a.t;
 if(c.stage==='preg')return !!(a.p&&c.week>=a.p[0]&&c.week<=a.p[1]);
 var thr=c.cs?a.c:a.v;if(thr==null||c.week<thr)return false;
 if(c.concerns&&c.concerns.gap&&GAPX[x.id])return false;
 if(c.concerns&&(c.concerns.leak||c.concerns.heavy)&&IMPX[x.id])return false;
 return true;
}
function bumpNow(){return ctx().bump}
/* ---------------- adaptive plans: today's symptoms + post-session feedback ---------------- */
var SYMX={
 back:{x:'ca_jack ca_squatreach ca_stepjack st_lunge up_press up_carry up_lift co_sideplank',p:'mo_catcow mo_tiltwall mo_child hb_chairback po_pec br_360',pc:'post mob'},
 pelvic:{x:'st_lunge st_split st_step st_sumo st_sidelift st_abd st_kick st_donkey st_hydrant mo_butterfly bi_squat ca_stepjack ca_jack ca_squatreach ca_steptouch mo_hipflex co_sideplank',p:'po_squeeze ta_hug br_connect hb_squeeze_s',pc:'breath pf'},
 nausea:{xc:'cardio',x:'co_bear co_plankknee bi_rock4',p:'br_360 br_side rx_leftside',pc:'breath relax',soft:1},
 dizzy:{xc:'cardio',x:'st_sit2stand st_squat bi_squat st_lunge st_split mo_ham hb_chairback bb_bounce',pc:'breath relax pf',soft:1},
 leak:{x:'ca_jack ca_squatreach st_lunge st_step ca_stepjack up_carry',p:'pf_long pf_quick pf_knack br_connect',pc:'pf'},
 wrist:{x:'co_birddog co_plankknee co_bear mo_catcow mo_thread up_kneepush co_sideplank st_donkey st_hydrant bi_rock4 up_dip co_inclplank up_wallpush'},
 knee:{x:'st_lunge st_split st_squat st_sumo st_wallsit bi_squat st_step ca_squatreach mo_hipflex mo_child'},
 tired:{soft:1,pc:'breath relax'},low:{pc:'breath relax'},
 cramp:{p:'mo_calf mo_ankle hb_toes'},
 sore:{x:'co_plankknee co_bear co_sideplank',soft:1}
};
function adapt(c){
 var ad={on:false,avoid:{},avoidC:{},prefer:{},preferC:{},mult:1,capD:0,reasons:[],soft:false,sig:''};
 if(S.adaptOff&&S.adaptOff[today()])return ad;
 var t=today(),sy={},lg=S.log[t]||{};(lg.sym||[]).forEach(function(k){sy[k]=1});
 var fb=(S.fb||[]).filter(function(f){return daysBetween(f.d,t)<=7}),last=fb[fb.length-1];
 if(last&&daysBetween(last.d,t)<=2){(last.disc||[]).forEach(function(k){sy[k]=1});if(last.m&&last.m<=2)sy.tired=1}
 if(last&&last.e==='hard'){ad.mult*=0.88;ad.capD=-1;ad.reasons.push('hard')}
 else if(fb.length>=2&&fb.slice(-2).every(function(f){return f.e==='easy'})){ad.mult*=1.12;ad.reasons.push('easy');ad.hard=1}
 if(sy.tired){ad.mult*=0.88}
 Object.keys(sy).forEach(function(k){var m=SYMX[k];if(!m)return;ad.reasons.push(k);
  (m.x||'').split(' ').forEach(function(id){if(id)ad.avoid[id]=1});(m.xc||'').split(' ').forEach(function(q){if(q)ad.avoidC[q]=1});
  (m.p||'').split(' ').forEach(function(id){if(id)ad.prefer[id]=1});(m.pc||'').split(' ').forEach(function(q){if(q)ad.preferC[q]=1});if(m.soft)ad.soft=true});
 ad.on=ad.reasons.length>0;ad.sig=ad.reasons.join(',');return ad;
}
/* ---------------- plan builder ---------------- */
var REC={
 A:['breath','mob','str','str','up','core','pf','str','up','relax','cardio','mob','core'],
 B:['breath','pf','core','mob','core','post','pf','core','str','relax','mob','core','up'],
 C:['mob','cardio','post','cardio','str','up','cardio','pf','core','relax','cardio','mob','str'],
 G:['breath','mob','post','pf','mob','relax','post','mob','breath','pf','relax'],
 T3:['breath','mob','birth','pf','post','str','birth','relax','mob','pf','birth','up','str'],
 P0:['breath','pf','post','mob','pf','relax','post','breath','cardio','mob','pf'],
 P1:['breath','pf','core','mob','str','post','up','pf','relax','cardio','str','core']
};
function recipe(c,dayIdx){
 var wk=['A','B','C','A','B','C','G'];
 if(c.stage==='ttc')return REC[wk[(c.day-1)%7]];
 if(c.stage==='preg'){if(c.tri===3)return dayIdx%3===2?REC.G:REC.T3;return REC[wk[dayIdx%7]]}
 if(c.phase===0)return REC.P0;if(c.phase===1)return REC.P1;return REC[wk[dayIdx%7]];
}
function itemSecs(x,mult){var s=Math.round((x.secs||40)*(mult||1)/5)*5;return s}
function itemTotal(it){return READY+(it.sides==='LR'?it.secs*2+SWITCH:it.secs)}
function planTotal(items){return items.reduce(function(a,it){return a+itemTotal(it)},0)}
function mk(x,c){return {id:x.id,secs:itemSecs(x,c.mult),sides:x.sides||'both'}}
/* goals & level: each goal guarantees its move types in the plan; level sets volume, difficulty and length */
var GOALC={energy:['cardio','str'],aches:['mob','post'],birth:['birth','pf'],core:['core','pf'],calm:['breath','relax'],strong:['str','up']};
function levelAdj(){var n=S.done.length;if(S.level==='active')return {mult:1.15,capD:0,lenD:n>=3?2:0,key:'active'};return n<6?{mult:0.9,capD:-1,lenD:0,key:'new'}:{mult:1,capD:0,lenD:0,key:'new2'}}
function goalRecipe(rec,c){var add=[];Object.keys(S.goals||{}).forEach(function(g){if(!S.goals[g]||!GOALC[g])return;if(g==='birth'&&!(c.stage==='preg'&&c.week>=20))return;
  var cats=GOALC[g].filter(function(k){return Object.keys(X).some(function(id){var x=X[id];return x.c===k&&(x.lvl||1)<=c.cap&&elig(x,c)})});cats.forEach(function(k){if(add.indexOf(k)<0)add.push(k)})});
 if(!add.length)return rec;var out=rec.slice(0,1).concat(add.filter(function(k){return k!=='breath'&&k!=='relax'}),rec.slice(1));if(add.indexOf('relax')>=0)out.push('relax');if(add.indexOf('breath')>=0)out.splice(1,0,'breath');return out}
function goalsLine(){var l=L(),g=Object.keys(S.goals||{}).filter(function(k){return S.goals[k]});if(!g.length&&S.level!=='active')return '';return '<p class="small muted goalline">🎯 '+g.map(function(k){return l['g_'+k]}).join(' · ')+(g.length?' · ':'')+(S.level==='active'?l.lvActive:l.lvNew)+'</p>'}
function buildPlan(opt){
 opt=opt||{};var c=ctx(),ad=opt.noAdapt?null:adapt(c);var LV=levelAdj();if(!opt.easy&&(LV.mult!==1||LV.capD)){c=Object.assign({},c);c.mult*=LV.mult;c.cap=Math.max(1,Math.min(3,c.cap+LV.capD))}if(ad&&ad.on){c=Object.assign({},c);c.mult*=ad.mult;c.cap=Math.max(1,Math.min(3,c.cap+ad.capD))}var len=(opt.len||S.len||10)+(opt.len?0:LV.lenD),target=len*60,ds=opt.day||today(),dayIdx=Math.floor(new Date(ds+'T12:00:00').getTime()/864e5);
 var r=rng(ds+'|'+c.key+'|'+(c.phase||0)+'|'+len+'|'+Object.keys(S.goals||{}).filter(function(k){return S.goals[k]}).join('')+LV.key+(opt.again?'|'+opt.again:'')+(ad&&ad.on?'|'+ad.sig:'')),used={},items=[];
 if(opt.easy){
  var e=['br_360','hb_neck','hb_shoulder','mo_ankle','pf_relax','rx_leftside'].map(function(id){return X[id]}).filter(function(x){return elig(x,c)});
  e.forEach(function(x){var it=mk(x,{mult:1});it.secs=Math.min(it.secs,x.c==='relax'?60:40);items.push(it)});
  return {items:items,total:planTotal(items),easy:true,ctx:c};
 }
 var rec=goalRecipe(recipe(c,dayIdx),c),hbWant=c.stage==='ttc'?0:1,hbHave=0;
 for(var i=0;i<40&&planTotal(items)<target-25;i++){
  var cat=rec[i%rec.length];if(ad&&ad.on&&ad.avoidC[cat])cat=ad.soft?'breath':'mob';var AV=function(x){return !(ad&&ad.on&&(ad.avoid[x.id]||ad.avoidC[x.c]))};
  var pool=Object.keys(X).map(function(k){return X[k]}).filter(function(x){return x.c===cat&&!used[x.id]&&(x.lvl||1)<=c.cap&&elig(x,c)&&AV(x)});
  if(!pool.length)pool=Object.keys(X).map(function(k){return X[k]}).filter(function(x){return ['mob','breath','post','pf'].indexOf(x.c)>=0&&!used[x.id]&&(x.lvl||1)<=c.cap&&elig(x,c)&&AV(x)});
  if(!pool.length)break;
  var w=pool.map(function(x){var wt=1;if(x.hb&&hbHave<hbWant)wt+=2.5;if((x.lvl||1)===c.cap)wt+=0.6;if(c.stage==='preg'&&c.tri===3&&x.c==='birth')wt+=1;Object.keys(S.goals||{}).forEach(function(g){if(S.goals[g]&&GOALC[g]&&GOALC[g].indexOf(x.c)>=0)wt+=1.2});if(ad&&ad.on){if(ad.prefer[x.id])wt+=2.5;if(ad.preferC[x.c])wt+=0.8;if(ad.hard&&(x.lvl||1)===c.cap)wt+=0.8}return wt});
  var sum=w.reduce(function(a,b){return a+b},0),pick=r()*sum,j=0;for(;j<pool.length-1;j++){pick-=w[j];if(pick<=0)break}
  var x=pool[j];used[x.id]=1;if(x.hb)hbHave++;
  var it=mk(x,c),rem=target-planTotal(items);if(itemTotal(it)>rem+30&&items.length>2){it.secs=Math.max(20,Math.round((x.sides==='LR'?(rem-READY-SWITCH)/2:rem-READY)/5)*5)}
  items.push(it);
 }
 // calm finish: make sure a relax/breath item ends the session
 var lastC=items.length?X[items[items.length-1].id].c:'';if(['relax','breath','pf'].indexOf(lastC)<0){var calm=items.map(function(it,k){return [k,X[it.id].c]}).filter(function(a){return ['relax','breath'].indexOf(a[1])>=0})[0];if(calm){var mv=items.splice(calm[0],1)[0];items.push(mv)}}
 return {items:items,total:planTotal(items),ctx:c,adapt:ad};
}
/* ---------------- illustrations ---------------- */
function illOf(x,bump,thumb){
 if(x.pose)return MOM.render(x.pose,{bump:bump!=null?bump:bumpNow(),thumb:!!thumb});
 if(x.ill&&ILL[x.ill]){try{return ILL[x.ill](0)}catch(e){}}
 return '<svg class="ill" viewBox="0 0 240 170"><rect width="240" height="170" rx="18" fill="#fff3c8"/></svg>';
}
var THC={};function thumbOf(x){var b=Math.round(bumpNow()/3);var k=x.id+'|'+b;if(!THC[k])THC[k]=illOf(x,b*3,1);return THC[k]}
/* ---------------- tabs ---------------- */
function setTab(t,fromPop){
 if(!fromPop&&NAV.skip>0){NAV.after=function(){setTab(t)};return} // a quiet history rewind is in flight: switch once it lands
 if(!fromPop&&!NAV.L.length&&t!==tab){
  if(t==='today'){if(NAV.tabPushed&&history.state&&history.state.mb&&history.state.tab!=='today'){NAV.tabPushed=false;NAV.toToday=1;history.back();return}}
  else if(tab==='today'&&!NAV.tabPushed){tab=t;hpush(navState(0));NAV.tabPushed=true}
  else{tab=t;history.replaceState(navState(0),'')}
 }
 tab=t;if(!fromPop&&!NAV.L.length&&history.state&&history.state.mb&&history.state.n===0)history.replaceState(navState(0),'');document.querySelectorAll('#tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===t)});render();view.scrollTop=0}
function applyLang(){var l=L();document.documentElement.lang=S.lang;$('langBtn').textContent=S.lang==='ja'?'EN':'日本語';document.querySelectorAll('[data-t]').forEach(function(e){var k=e.dataset.t;if(l[k])e.textContent=l[k]});$('logoSub').textContent=l.appSub}
function musicIcon(){$('musicBtn').innerHTML=S.music?'<svg viewBox="0 0 24 24"><path d="M9 18a3 3 0 1 1-2-2.83V5l12-2v11a3 3 0 1 1-2-2.83V6.3L9 7.6z" fill="currentColor"/></svg>':'<svg viewBox="0 0 24 24"><path d="M9 18a3 3 0 1 1-2-2.83V5l12-2v11a3 3 0 1 1-2-2.83V6.3L9 7.6z" fill="currentColor" opacity=".35"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2.4"/></svg>'}
var lastTab=null;
function render(){applyTheme();applyLang();musicIcon();var h=tab==='today'?vToday():tab==='moves'?vMoves():tab==='food'?vFood():tab==='prog'?vProg():vMore();view.innerHTML=h;if(lastTab!==tab){lastTab=tab;view.classList.remove('enter');void view.offsetWidth;view.classList.add('enter')}}
/* ---------------- helpers for sessions ---------------- */
function doneOn(ds){return S.done.filter(function(s){return s.d===ds})}
function doneDays(){var o={};S.done.forEach(function(s){o[s.d]=(o[s.d]||0)+1});(S.mind||[]).forEach(function(s){o[s.d]=(o[s.d]||0)+1});return o}
function isCalm(q){return q.sid==='calm'||q.sid==='sleep'}
function calmList(){var l=L();return (S.mind||[]).map(function(m){return {d:m.d,t:m.t,secs:(m.min||0)*60,calm:1,title:l.brT+' · '+(l['br'+(m.p||'calm').charAt(0).toUpperCase()+(m.p||'calm').slice(1)]||'')}})}
function calmLine(){var l=L(),n=(S.mind||[]).length+S.done.filter(isCalm).length;if(!n)return '';var mn=(S.mind||[]).reduce(function(a,m){return a+(m.min||0)},0)+Math.round(S.done.filter(isCalm).reduce(function(a,q){return a+(q.secs||0)},0)/60);return '<p class="calmline">🌙 <b>'+n+'</b> '+l.calmN+' · '+mn+' '+l.minutes+' <span class="muted small">'+l.calmStreak+'</span></p>'}
function streak(){var dd=doneDays(),n=0,d=today();if(!dd[d])d=addDays(d,-1);while(dd[d]){n++;d=addDays(d,-1)}return n}
function totalMin(){return Math.round(S.done.reduce(function(a,s){return a+(s.secs||0)},0)/60)}
function stageLabel(c){var l=L();return c.stage==='ttc'?l.stTTC:c.stage==='preg'?l.stPreg+' · '+l.tri[c.tri]:l.stPP+(c.cs?' · '+l.cs:'')}
function stageLine(c){var l=L();return c.stage==='ttc'?l.helloTTC(c.day,c.len):c.stage==='preg'?l.helloPreg(c.week,c.wday):l.helloPP(c.week)}
function momArt(c){return 'art/'+(c.stage==='ttc'?'mom_ttc':c.stage==='preg'?'mom_preg':'mom_post')+'.webp?v='+BUILD}
function catTag(x){var l=L();return '<span class="tag '+({pf:'pk',breath:'mn',relax:'mn',birth:'yl',core:'pk'}[x.c]||'')+'">'+(x.c==='birth'&&S.stage!=='preg'?l.hipsT:l.cats[x.c])+'</span>'+(x.hb?'<span class="tag hb">'+l.hbTag+'</span>':'')}
function doseText(it){var l=L();return it.sides==='LR'?it.secs+l.sec+' × '+l.L+'/'+l.R:it.secs+' '+l.sec}
/* ---------------- TODAY ---------------- */
function vToday(){
 var l=L(),c=ctx(),h='';
 var hh='<div class="hero"><img class="momart" src="'+momArt(c)+'" alt=""><div class="txt"><div class="stage">'+esc(stageLabel(c))+'</div><h2>'+esc(stageLine(c))+'</h2>';
 if(c.stage==='ttc'){h+='<div class="phases">'+[0,1,2].map(function(i){return '<i class="'+(i<c.phase?'on':i===c.phase?'cur':'')+'"></i>'}).join('')+'</div><div class="muted small"><b>'+l.phaseTTC[c.phase]+'</b> · '+Math.round(c.day/c.len*100)+'%</div>'}
 else if(c.stage==='preg'){var sz=D.size[Math.min(40,c.week)];h+='<div class="pbar"><b style="width:'+Math.min(100,c.week/40*100)+'%"></b></div><div class="muted small">'+(sz?l.babySize(S.lang==='ja'?sz[1]:sz[0])+(sz[2]?' · '+sz[2]+l.cm:'')+(sz[3]?' · '+sz[3]+l.g:''):'')+'</div>'}
 else {h+='<div class="phases">'+[0,1,2,3].map(function(i){return '<i class="'+(i<c.phase?'on':i===c.phase?'cur':'')+'"></i>'}).join('')+'</div><div class="muted small"><b>'+l.phasePP[c.phase]+'</b></div>'}
 h+='</div></div>';
 h=hh+h;if(PRO.weekStrip)h+=PRO.weekStrip();
 var tip=c.stage==='ttc'?l.ttcTip:c.stage==='preg'?D.weekNote(c.week,S.lang):l.ppNote(c.week,c.cs);
 h+=coach(c.stage==='preg'?'wink':'cheer',esc(tip));if(PRO.weekCard)h+=PRO.weekCard(c);if(PRO.toolsRow)h+=PRO.toolsRow(c);
 var done=doneOn(today()).length,plan=buildPlan({again:done?String(done):''});
 h+='<div class="card"><div class="row"><h3 class="grow">'+(done?l.alsoDone:l.today)+'</h3><span class="tm">'+Math.round(plan.total/60)+' '+l.minutes+' · '+plan.items.length+' '+l.moves+'</span></div>';
 h+='<div class="seg">'+[5,10,15].map(function(m){return '<button data-act="len" data-v="'+m+'" class="'+(S.len===m?'sel':'')+'">'+m+' '+l.minutes+'</button>'}).join('')+'</div>';
 h+=goalsLine();
 if(plan.adapt&&plan.adapt.on)h+='<div class="adapt"><b>✨ '+l.adaptT+'</b><span>'+plan.adapt.reasons.map(function(k){return esc(l['ad_'+k]||k)}).join(' · ')+'</span><button data-act="adoff">'+l.adaptOff+'</button></div>';
 else if(S.adaptOff&&S.adaptOff[today()])h+='<div class="adapt off"><button data-act="adon">✨ '+l.adaptOn+'</button></div>';
 h+='<ul class="plan">'+plan.items.map(function(it){var x=X[it.id],t=tx(x);return '<li data-act="ex" data-id="'+x.id+'"><div class="th">'+thumbOf(x)+'</div><div class="grow"><div class="nm">'+esc(t.n)+'</div><div class="sb">'+esc(t.sub)+'</div><div>'+catTag(x)+'</div></div><span class="tm">'+doseText(it)+'</span></li>'}).join('')+'</ul>';
 h+='<button class="btn" data-act="start">▶ '+(done?l.again:l.start)+'</button><button class="unwell" data-act="easy">🌿 '+l.easy+'</button>';
 if(c.stage!=='ttc')h+='<p class="disc">'+l.talk+'</p>';
 h+='</div>';
 if(c.stage==='preg'&&c.week>=37)h+='<button class="card row pk" data-act="arrived" style="width:100%;text-align:left"><span style="font-size:34px">👶</span><div class="grow"><h3>'+l.arrivedT+'</h3><p class="muted small">'+l.arrivedS+'</p></div><span class="chev">›</span></button>';
 
 h+='<div class="card pk"><div class="row"><img src="art/bb_towel.webp?v='+BUILD+'" alt="" style="width:76px;flex:none"><div class="grow"><h3>'+l.bath+'</h3><p class="muted small">'+l.bathSub+'</p>'+(S.bath.best!=null?'<p class="small"><b>'+l.bathBest+': '+S.bath.best+'% '+'★'.repeat(S.bath.stars||0)+'</b></p>':'')+'</div></div><div class="row" style="margin-top:8px"><button class="btn ghost" data-act="bathlearn">'+l.learnSteps+'</button><button class="btn" data-act="bath">'+l.play+' 🛁</button></div></div>';
 h+=logCard();
 var nk=nutKey(),nd=S.water[today()]||0,goal=D.nut[nk].water;
 h+='<div class="card mn"><div class="row"><h3 class="grow">💧 '+l.water+'</h3><span class="tm">'+nd+' / '+goal+' '+l.cups+'</span></div>'+waterRow(nd,goal)+'<button class="btn ghost sm" data-act="tab" data-v="food">'+l.food+' ›</button></div>';
 h+='<p class="disc">'+l.disc+' <button class="unwell" style="display:inline;width:auto;padding:0" data-act="warn">'+l.stop+'</button></p>';
 return h;
}
function logCard(){
 var l=L(),g=S.log[today()]||{},sy=g.sym||[],c=ctx();
 var keys=c.stage==='preg'?['nausea','tired','back','pelvic','swell','cramp','heart','sleep','low','great']:c.stage==='pp'?['tired','sleep','back','sore','leak','low','great']:['tired','back','sleep','low','great'];
 return '<div class="card"><h3>'+l.logT+'</h3><div class="moods">'+['😣','😕','🙂','😊','🥰'].map(function(e,i){return '<button data-act="mood" data-v="'+(i+1)+'" class="'+(g.mood===i+1?'sel':'')+'" aria-label="'+(i+1)+'">'+e+'</button>'}).join('')+'</div>'+
  '<div class="chips">'+keys.map(function(k){return '<button data-act="sym" data-v="'+k+'" class="'+(sy.indexOf(k)>=0?'sel':'')+'">'+l.syms[k]+'</button>'}).join('')+'</div></div>';
}
function waterRow(n,goal){var h='<div class="water">';for(var i=0;i<Math.max(goal,n)+1&&i<14;i++)h+='<button data-act="cup" data-v="'+(i+1)+'" class="'+(i<n?'on':'')+'" aria-label="cup '+(i+1)+'"></button>';return h+'</div>'}
/* ---------------- MOVES ---------------- */
var mvF='me';
function vMoves(){
 if(PRO.moves)return PRO.moves();
 var l=L(),c=ctx(),all=Object.keys(X).map(function(k){return X[k]}),me=all.filter(function(x){return elig(x,c)});
 var cats=['breath','pf','mob','post','str','core','up','cardio','birth','relax'];
 var h='<div class="filters"><button data-act="mvf" data-v="me" class="'+(mvF==='me'?'sel':'')+'">⭐ '+l.forMe+'</button><button data-act="mvf" data-v="all" class="'+(mvF==='all'?'sel':'')+'">'+l.all+'</button><button data-act="mvf" data-v="hb" class="'+(mvF==='hb'?'sel':'')+'">📘 '+l.hbTag+'</button>'+cats.map(function(k){return '<button data-act="mvf" data-v="'+k+'" class="'+(mvF===k?'sel':'')+'">'+l.cats[k]+'</button>'}).join('')+'</div>';
 var list=mvF==='me'?me:mvF==='all'?all:mvF==='hb'?all.filter(function(x){return x.hb}):all.filter(function(x){return x.c===mvF});
 h+='<div class="cnt">'+list.length+' '+l.moves+' · '+all.length+' '+l.all.toLowerCase()+' · '+me.length+' '+l.forMe+'</div>';
 h+=list.map(function(x){var t=tx(x),ok=elig(x,c);return '<button class="mv" data-act="ex" data-id="'+x.id+'" style="'+(ok?'':'opacity:.55')+'"><div class="th">'+thumbOf(x)+'</div><div class="grow"><div class="nm">'+esc(t.n)+'</div><div class="sb">'+esc(t.sub)+'</div><div>'+catTag(x)+(ok?'':'<span class="tag rd">'+l.notNow+'</span>')+'</div></div><span class="chev">›</span></button>'}).join('');
 return h;
}
function availHtml(x){
 var l=L(),a=x.a,t=[];
 if(a.t)t.push('<span class="tag mn">✓ '+l.stTags.t+'</span>');
 var te=D.triEnd();[[1,te,'p1'],[te+1,27,'p2'],[28,42,'p3']].forEach(function(r){var ok=a.p&&a.p[0]<=r[1]&&a.p[1]>=r[0];t.push('<span class="tag '+(ok?'mn':'rd')+'">'+(ok?'✓ ':'✕ ')+l.stTags[r[2]]+(ok&&a.p&&(a.p[0]>r[0]||a.p[1]<r[1])?' ('+Math.max(a.p[0],r[0])+'-'+Math.min(a.p[1],r[1])+l.wk+')':'')+'</span>')});
 if(a.v!=null)t.push('<span class="tag mn">✓ '+l.stTags.pp+(a.v?' '+a.v+'+'+(S.lang==='ja'?'週':'wk'):'')+'</span>');else t.push('<span class="tag rd">✕ '+l.stTags.pp+'</span>');
 if(a.c!=null)t.push('<span class="tag mn">✓ '+l.stTags.cs+(a.c?' '+a.c+'+'+(S.lang==='ja'?'週':'wk'):'')+'</span>');else t.push('<span class="tag rd">✕ '+l.stTags.cs+'</span>');
 return t.join('');
}
function exSheet(id){
 var l=L(),x=X[id],t=tx(x),c=ctx(),ok=elig(x,c);
 var fv=!!(S.fav&&S.fav[id]);var h='<div class="row"><h3 class="grow">'+esc(t.n)+'</h3><button class="x fav '+(fv?'on':'')+'" data-act="fav" data-id="'+id+'" aria-label="'+(fv?l.favRm:l.favAdd)+'">'+(fv?'♥':'♡')+'</button><button class="x" data-act="close" aria-label="'+l.close+'">✕</button></div><div>'+catTag(x)+'</div>'+illOf(x);
 if(!ok)h+='<div class="rp warn"><b>'+l.notNow+'</b>'+(x.alt&&X[x.alt]?'<button class="btn ghost sm" data-act="ex" data-id="'+x.alt+'" style="margin-top:6px">→ '+esc(tx(X[x.alt]).n)+'</button>':'')+'</div>';
 h+='<p class="muted">'+esc(t.sub)+'</p><b class="small">'+l.how+'</b><ol class="how">'+t.how.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ol>';
 h+='<b class="small">'+l.cues+'</b><ul class="how">'+t.cues.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul>';
 h+='<div class="rp reg"><b>⬇ '+l.reg+'</b>'+esc(t.reg)+'</div><div class="rp pro"><b>⬆ '+l.prog+'</b>'+esc(t.prog)+'</div>';
 h+='<div class="rp"><b>🛡 '+l.safeFor+'</b>'+availHtml(x)+(x.sup?'<div class="small muted" style="margin-top:4px">'+l.noSupine+'</div>':'')+'</div>';
 if(x.warn)h+='<div class="rp warn"><b>⚠ '+l.safety+'</b>'+esc(tx(x.warn))+'</div>';
 sheet(h);
}
/* ---------------- FOOD ---------------- */
function nutKey(){var c=ctx();return c.stage==='ttc'?'ttc':c.stage==='preg'?'t'+c.tri:'pp'}
var mealI=0;
function vFood(){return PRO.food?PRO.food(vFoodBase):vFoodBase()}
function vFoodBase(){
 var l=L(),k=nutKey(),N=D.nut[k],day=today(),done=S.nut[day]||{},wn=S.water[day]||0,ja=S.lang==='ja';
 var h='<div class="hero" style="background:#e7f6ea"><div class="stage">'+l.food+'</div><h2>'+esc(stageLabel(ctx()))+'</h2><p class="muted"><b>'+l.kcal+':</b> '+esc(tx(N.kcal))+'</p></div>';
 h+='<div class="card"><div class="row"><h3 class="grow">💧 '+l.water+'</h3><span class="tm">'+wn+' / '+N.water+' '+l.cups+' (200 ml)</span></div>'+waterRow(wn,N.water)+'</div>';
 h+='<div class="card"><h3>✅ '+l.chkT+'</h3>'+N.check.map(function(id){var it=D.chk[id],on=id==='water'?wn>=N.water:!!done[id];return '<button class="chk '+(on?'on':'')+'" data-act="nut" data-v="'+id+'"><span class="box">'+(on?'✓':'')+'</span><span class="em">'+it[2]+'</span><span class="grow">'+esc(ja?it[1]:it[0])+'</span></button>'}).join('')+'</div>';
 h+='<div class="card"><h3>🌟 '+l.keyN+'</h3><div class="kv">'+N.key.map(function(r){return '<b>'+esc(ja?r[1]:r[0])+'</b><span>'+esc(ja?r[3]:r[2])+'</span>'}).join('')+'</div></div>';
 var ms=D.meals[k==='t1'?'t1':k]||D.meals.ttc,m=ms[mealI%ms.length],mm=ja?m.ja:m.en;
 h+='<div class="card"><div class="row"><h3 class="grow">🍱 '+l.meals+'</h3>'+(ms.length>1?'<button class="btn ghost sm" data-act="meal">'+l.another+'</button>':'')+'</div>'+[l.bf,l.lu,l.di].map(function(t,i){return '<div class="meal"><b>'+t+'</b>'+esc(mm[i])+'</div>'}).join('')+'</div>';
 h+='<div class="card"><h3>🚫 '+l.avoid+'</h3><ul class="avoid" style="padding-left:18px;margin:4px 0">'+(ja?D.avoid.ja:D.avoid.en).map(function(r){return '<li><b>'+esc(r[0])+'</b>'+esc(r[1])+'</li>'}).join('')+'</ul></div>';
 if(k!=='ttc'&&k!=='pp')h+='<div class="card"><h3>⚖ '+l.gain+'</h3><p class="muted small">'+l.gainSub+'</p><div class="kv">'+D.gain.map(function(r){return '<b>'+esc(ja?r[1]:r[0])+'</b><span>'+esc(ja&&r[3]?r[3]:r[2])+'</span>'}).join('')+'</div></div>';
 h+='<p class="disc">'+l.nutDisc+'</p>';
 return h;
}
/* ---------------- PROGRESS ---------------- */
function vProg(){
 var l=L(),c=ctx(),h='<div class="stats"><div class="stat"><b>'+streak()+'</b><span>'+l.streak+'</span></div><div class="stat"><b>'+S.done.length+'</b><span>'+l.sessions+'</span></div><div class="stat"><b>'+totalMin()+'</b><span>'+l.minsTot+'</span></div></div>'+calmLine();
 // calendar
 var d=new Date(),y=d.getFullYear(),m=d.getMonth(),first=new Date(y,m,1),start=(first.getDay()+6)%7,dim=new Date(y,m+1,0).getDate(),dd=doneDays(),t0=today();
 h+='<div class="card"><h3>📅 '+l.cal+'</h3><div class="calh">'+l.week.map(function(w){return '<span>'+w+'</span>'}).join('')+'</div><div class="cal">';
 for(var i=0;i<start;i++)h+='<i style="visibility:hidden"></i>';
 for(var k=1;k<=dim;k++){var ds=y+'-'+pad(m+1)+'-'+pad(k),n=dd[ds]||0,wo=S.done.some(function(q){return q.d===ds&&!isCalm(q)});h+='<i class="'+(ds>t0?'fut':n&&!wo?'dc':n>1?'d2':n?'d1':'')+(ds===t0?' today':'')+'"></i>'}
 h+='</div></div>';
 h+=logCard();
 // mood chart
 var pts=[];for(var j=13;j>=0;j--){var dsj=addDays(t0,-j),g=S.log[dsj];pts.push(g&&g.mood?g.mood:null)}
 var sv='<svg class="chart" viewBox="0 0 280 90"><rect width="280" height="90" rx="12" fill="#fff8ec"/>';var path='';pts.forEach(function(v,i){if(v==null)return;var x=12+i*(256/13),yy=78-(v-1)*15;sv+='<circle cx="'+x+'" cy="'+yy+'" r="5" fill="#ff7f8f"/>';path+=(path?'L':'M')+x+','+yy});sv+=(path?'<path d="'+path+'" fill="none" stroke="#ff9aa6" stroke-width="2.5"/>':'')+'</svg>';
 var cnt={};Object.keys(S.log).forEach(function(k2){(S.log[k2].sym||[]).forEach(function(s){cnt[s]=(cnt[s]||0)+1})});var top=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]}).slice(0,4);
 if(PRO.badgesCard)h+=PRO.badgesCard();if(PRO.historyCard)h+=PRO.historyCard();
 h+='<div class="card"><h3>'+l.moodT+'</h3>'+(pts.some(function(v){return v!=null})?sv:'<p class="muted">'+l.noLog+'</p>')+(top.length?'<p class="muted small" style="margin-top:6px"><b>'+l.symT+':</b> '+top.map(function(s){return l.syms[s]+' ('+cnt[s]+')'}).join(', ')+'</p>':'')+'</div>';
 if(c.stage==='preg'){
  var sz=D.size[Math.min(40,c.week)];
  h+='<div class="card yl"><h3>🤰 '+l.bumpT+'</h3><div class="bumpwk"><div class="fruit art" title="'+esc(sz?(S.lang==='ja'?sz[1]:sz[0]):'')+'">'+(PRO.produce?PRO.produce(c.week,64):'💛')+'</div><div class="grow"><b>'+l.helloPreg(c.week,c.wday)+'</b><p class="muted small">'+D.weekNote(c.week,S.lang)+'</p></div></div>';
  var wks=Object.keys(S.bumps).map(Number).sort(function(a,b){return a-b});
  h+='<p class="muted small" style="margin:6px 0">'+l.bumpSub+'</p><div class="photos">'+wks.map(function(w){var u=localStorage.getItem(PHK+S.bumps[w]);return u?'<figure style="margin:0"><img src="'+u+'" alt=""><figcaption class="small muted" style="text-align:center">'+w+(S.lang==='ja'?'週':' wk')+'</figcaption></figure>':''}).join('')+'</div><button class="btn ghost sm" data-act="bump" style="margin-top:8px">📷 '+l.addPhoto+' ('+c.week+(S.lang==='ja'?'週':' wk')+')</button></div>';
  if(c.week>=24){h+='<div class="card"><div class="row"><h3 class="grow">👣 '+l.kicksT+'</h3><button class="btn sm" data-act="kick">'+l.kickStart+'</button></div>'+(S.kicks.length?S.kicks.slice(-6).reverse().map(function(k3){return '<div class="opt"><span class="grow">'+fmtDate(k3.d)+'</span><b>'+l.kickDone(k3.n,Math.max(1,Math.round(k3.secs/60)))+'</b></div>'}).join(''):'<p class="muted">'+l.noLog+'</p>')+'</div>'}
 }
 if(c.stage==='pp')h+='<div class="card"><h3>🩺 '+l.physioT+'</h3><p class="muted small">'+l.ppQs+'</p><button class="btn ghost sm" data-act="ppcheck" style="margin-top:6px">'+l.ppQ.split('(')[0]+'</button></div>';
 h+='<div class="card pk"><div class="row"><img src="art/bb_bottle.webp?v='+BUILD+'" alt="" style="width:64px"><div class="grow"><h3>'+l.bath+'</h3><p class="small">'+(S.bath.best!=null?l.bathBest+': <b>'+S.bath.best+'%</b> '+'★'.repeat(S.bath.stars||0)+' · '+S.bath.plays+'×':l.noLog)+'</p></div><button class="btn sm" data-act="bath">'+l.play+'</button></div></div>';
 return h;
}
/* ---------------- MORE ---------------- */
var cheatBuf='';
function vMore(){
 var l=L(),c=ctx(),h='';
 h+='<div class="card"><div class="row"><img src="'+momArt(c)+'" alt="" style="width:54px"><div class="grow"><h3>'+l.stageT+'</h3><p class="muted small">'+esc(stageLabel(c))+' · '+esc(stageLine(c))+(c.stage==='preg'?' · '+l.dueCalc(fmtDate(c.due)):'')+'</p></div><button class="btn ghost sm" data-act="restage">'+l.change+'</button></div>';
 if(S.unlocked)h+='<div class="seg four" style="margin-top:8px">'+[['ttc',l.stTags.t],['p8',l.stTags.p1],['p20',l.stTags.p2],['p34',l.stTags.p3]].map(function(o){return '<button data-act="preview" data-v="'+o[0]+'">'+o[1]+'</button>'}).join('')+'</div><div class="seg">'+[['pp1',l.stTags.pp+' 1'],['pp8',l.stTags.pp+' 8'],['cs10',l.stTags.cs+' 10']].map(function(o){return '<button data-act="preview" data-v="'+o[0]+'">'+o[1]+'</button>'}).join('')+'</div>';
 h+='</div>';
 h+='<div class="card"><h3>🎨 '+l.setT+'</h3>'+
  '<div class="opt col"><b>'+l.theme+'</b><div class="seg">'+[['auto',l.thAuto],['light',l.thLight],['dark',l.thDark]].map(function(o){return '<button data-act="theme" data-v="'+o[0]+'" class="'+(S.theme===o[0]?'sel':'')+'">'+o[1]+'</button>'}).join('')+'</div></div>'+
  '<div class="opt col"><b>'+l.triSplitT+'</b><div class="seg two">'+[['us',l.triUS],['jp',l.triJP]].map(function(o){return '<button data-act="trisp" data-v="'+o[0]+'" class="'+(triMode()===o[0]?'sel':'')+'">'+o[1]+'</button>'}).join('')+'</div></div>'+
  '<div class="opt col"><b>'+l.restT+'</b><div class="seg four">'+[0,10,20,30].map(function(v){return '<button data-act="restv" data-v="'+v+'" class="'+(S.rest===v?'sel':'')+'">'+v+l.sec2+'</button>'}).join('')+'</div></div>'+
  [['bigText',l.bigText],['calm',l.calm],['haptic',l.haptic]].map(function(o){return '<div class="opt"><div class="grow"><b>'+o[1]+'</b></div><button class="tog '+(S[o[0]]?'on':'')+'" data-act="tog" data-v="'+o[0]+'" role="switch" aria-checked="'+!!S[o[0]]+'" aria-label="'+o[1]+'"></button></div>'}).join('')+'</div>';
 h+='<div class="card"><h3>⚙</h3><div class="opt"><div class="grow"><b>'+l.lenQ+'</b></div><div class="seg" style="margin:0;min-width:180px">'+[5,10,15].map(function(m){return '<button data-act="len" data-v="'+m+'" class="'+(S.len===m?'sel':'')+'">'+m+'</button>'}).join('')+'</div></div>'+
  [['music',l.music],['sound',l.sound],['voice',l.voice]].map(function(o){return '<div class="opt"><div class="grow"><b>'+o[1]+'</b></div><button class="tog '+(S[o[0]]?'on':'')+'" data-act="tog" data-v="'+o[0]+'" role="switch" aria-checked="'+!!S[o[0]]+'" aria-label="'+o[1]+'"></button></div>'}).join('')+
  '<div class="opt"><div class="grow"><b>Language / 言語</b></div><button class="btn ghost sm" data-act="lang">'+(S.lang==='ja'?'English':'日本語')+'</button></div></div>';
 h+='<div class="card"><h3>🔔 '+l.remind+'</h3><p class="muted small">'+l.remS+'</p><div class="opt"><div class="grow"><b>'+l.remind+'</b></div><button class="tog '+(S.rem.on?'on':'')+'" data-act="rem" aria-label="'+l.remind+'"></button></div>'+
  '<div class="opt"><div class="grow"><b>'+l.time+'</b></div><button class="btn ghost sm" data-act="remt" data-v="-30">−</button><b style="min-width:60px;text-align:center;font-size:18px">'+S.rem.time+'</b><button class="btn ghost sm" data-act="remt" data-v="30">＋</button></div>'+
  '<div class="row" style="margin-top:8px">'+(window.Notification&&Notification.permission!=='granted'?'<button class="btn ghost sm" data-act="notif">'+l.notif+'</button>':'<span class="tag mn">'+(window.Notification?l.remOn:l.remNo)+'</span>')+'<button class="btn ghost sm" data-act="ics">📅 '+l.ics+'</button></div></div>';
 if(PRO.toolsRow)h+='<div class="card"><h3>🧰 '+l.tools+'</h3>'+PRO.toolsRow(c)+'</div>';
 h+='<div class="card"><h3>🛁 '+l.bath+'</h3><div class="row"><button class="btn ghost" data-act="bathlearn">'+l.learnSteps+'</button><button class="btn" data-act="bath">'+l.play+'</button></div></div>';
 h+='<div class="card"><h3>💾 '+l.exportT+'</h3><div class="row"><button class="btn ghost sm" data-act="export">'+l.exportB+'</button><button class="btn ghost sm" data-act="import">'+l.importB+'</button></div></div>';
 h+='<div class="card"><h3>🎮 '+l.cheatL+'</h3><div class="cheat"><div class="disp" id="cheatDisp">'+esc(cheatBuf)+'</div><button class="btn sm" data-act="cheatgo">'+l.enter+'</button><button class="btn ghost sm" data-act="cheatclr">'+l.clear+'</button><div class="keys">'+'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function(ch){return '<button data-act="ck" data-v="'+ch+'">'+ch+'</button>'}).join('')+'</div></div></div>';
 h+='<div class="card"><button class="btn ghost" data-act="intro">🎬 '+l.replay+'</button><button class="btn ghost" data-act="warn" style="margin-top:8px">🚨 '+l.stop+'</button></div>';
 h+='<div class="card"><h3>'+l.about+'</h3><p class="muted small">'+l.credits+'</p><p class="muted small" style="margin-top:6px">'+l.disc+'</p><p class="muted small" style="margin-top:6px">'+l.version+' '+BUILD+' · LANZAGAMES</p><button class="btn ghost sm" data-act="reset" style="margin-top:10px;color:#a3172b">'+l.reset+'</button></div>';
 return h;
}
/* ---------------- navigation: one history entry per open screen, so ‹ buttons, iOS swipe-back and browser back all agree ---------------- */
var NAV={L:[],skip:0,q:[],tabPushed:false,guard:0};
function navState(n){return {mb:1,tab:tab,n:n}}
function hpush(st){try{history.pushState(st,'')}catch(e){}}
function navPush(close,grp){NAV.L.push({close:close,grp:grp||''});var st=navState(NAV.L.length);if(NAV.skip>0)NAV.q.push(st);else hpush(st)}
function navTop(){return NAV.L[NAV.L.length-1]||null}
function navOurs(){var st=history.state;return !!(st&&st.mb&&st.n===NAV.L.length&&NAV.skip===0)}
/* user pressed a back / close button */
function navBack(){
 if(!NAV.L.length){if(tab!=='today'){setTab('today');return}return}
 if(navOurs())history.back();else{var t=NAV.L.pop();try{t.close()}catch(e){}history.replaceState(navState(NAV.L.length),'')}
}
/* code closed the top k screens itself (no close callbacks): rewind history quietly */
function navDrop(k){k=Math.min(k,NAV.L.length);if(k<=0)return;NAV.L.splice(NAV.L.length-k,k);if(NAV.skip===0&&history.state&&history.state.mb&&history.state.n>=k){NAV.skip++;history.go(-k);clearTimeout(NAV.guard);NAV.guard=setTimeout(navFlush,700)}else history.replaceState(navState(NAV.L.length),'')}
function navDropGroup(g){var k=0;for(var i=NAV.L.length-1;i>=0&&NAV.L[i].grp===g;i--)k++;navDrop(k)}
function navPopTop(){var t=NAV.L[NAV.L.length-1];if(!t)return;try{t.close()}catch(e){}navDrop(1)}
function navFlush(){NAV.skip=0;var q=NAV.q;NAV.q=[];q.forEach(function(st){st.tab=tab;hpush(st)});var af=NAV.after;NAV.after=null;if(af)af()}
window.addEventListener('popstate',function(e){
 if(NAV.skip>0){NAV.skip--;if(!NAV.skip){clearTimeout(NAV.guard);navFlush()}return}
 var st=e.state&&e.state.mb?e.state:{n:0,tab:'today'};
 if(NAV.toToday){if(e.state&&e.state.mb&&st.tab!=='today'&&st.n<=NAV.L.length&&NAV.toToday<12){NAV.toToday++;history.back();return}NAV.toToday=0} // skip stale tab entries on the way home
 while(NAV.L.length>st.n){var t=NAV.L.pop();try{t.close()}catch(er){}}
 if(st.n>NAV.L.length)history.replaceState(navState(NAV.L.length),''); // forward into a screen that is gone
 NAV.tabPushed=!NAV.L.length&&st.tab!=='today';
 if(!NAV.L.length&&st.tab!==tab)setTab(st.tab,true);
});
/* ---------------- sheets ---------------- */
function sheet(h,cls){var d=document.createElement('div');d.className='sheet '+(cls||'');d.innerHTML='<div>'+h+'</div>';d.addEventListener('click',function(e){if(e.target===d)navBack()});document.body.appendChild(d);navPush(function(){d.remove()},'sheet');return d}
function topIsSheet(){var t=navTop();return !!(t&&t.grp==='sheet')}
function closeTop(){if(topIsSheet())navPopTop()}
function warnSheet(){var l=L(),c=ctx(),pp=c.stage==='pp',list=pp?D.warnPP:D.warnPreg;sheet('<h3>🚨 '+l.stop+'</h3><p class="muted">'+(pp?l.stopPP:l.stopSub)+'</p><ul class="how">'+tx(list).map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul><div class="rp warn">'+l.checkDoc+'</div><button class="btn" data-act="close">'+l.ok+'</button>')}
/* ---------------- session player ---------------- */
function startSession(o){
 AU.unlock();o=o||{};var l=L(),c=ctx();
 var go=function(){
  var plan=buildPlan({easy:o.easy,again:doneOn(today()).length?String(doneOn(today()).length):''}),steps=[];
  plan=o.plan||plan;plan.items.forEach(function(it,i){var rs=i>0?(S.rest||0):0;steps.push({k:'ready',dur:Math.max(READY,rs),rest:Math.max(0,rs-READY),i:i});if(it.sides==='LR'){steps.push({k:'work',dur:it.secs,i:i,side:'L'});steps.push({k:'switch',dur:SWITCH,i:i,side:'R'});steps.push({k:'work',dur:it.secs,i:i,side:'R'})}else steps.push({k:'work',dur:it.secs,i:i,side:null})});
  P={total:steps.reduce(function(a,q){return a+q.dur},0),title:o.title||'',kind:o.kind||(o.easy?'easy':'daily'),sid:o.sid||null,lv:o.lv||null,plan:plan,steps:steps,si:0,el:0,paused:false,last:performance.now(),t0:Date.now(),easy:!!o.easy,worked:0,cueI:0,lastRep:-1};
  var old=$('player');if(old)old.remove();var ov=document.createElement('div');ov.className='ov player';ov.id='player';layer.appendChild(ov);navPush(function(){if(P)finishSession(true,true)},'player');
  if(S.music)AU.musicOn('lull');wakeOn();drawPlayer(true);stepEnter();requestAnimationFrame(loop);
 };
 if(c.stage==='ttc'||o.noCheck){go();return}
 var list=c.stage==='pp'?D.warnPP:D.warnPreg;
 var d=sheet('<h3>'+l.before+'</h3>'+coach('lean',l.beforeQ)+'<ul class="how">'+tx(list).map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul><button class="btn green" id="preGo">✓ '+l.noneGo+'</button><button class="btn ghost" id="preNo" style="margin-top:8px">'+l.haveOne+'</button>');
 d.querySelector('#preGo').onclick=function(){closeTop();go()};
 d.querySelector('#preNo').onclick=function(){closeTop();sheet('<h3>🩺 '+l.stop+'</h3>'+coach('lean',l.checkDoc)+'<button class="btn" data-act="close">'+l.ok+'</button>')};
}
function curStep(){return P.steps[P.si]}
function drawPlayer(full){
 var l=L(),st=curStep(),it=P.plan.items[st.i],x=X[it.id],t=tx(x),ov=$('player');if(!ov)return;
 var key=String(st.i)+(st.side||'');
 if(full||ov.dataset.item!==key){
  ov.dataset.item=key;var sd=st.side;if(st.k==='ready'){var n2=P.steps[P.si+1];sd=n2&&n2.i===st.i?n2.side:null}
  ov.innerHTML='<div class="ovtop"><button class="x" data-act="quit" aria-label="'+l.quit+'">✕</button><div class="segs">'+P.plan.items.map(function(_,i){return '<i><b id="sg'+i+'"></b></i>'}).join('')+'</div><div class="ptotal" id="ptot"></div></div>'+
   '<div class="pstage">'+illOf(x)+(sd?'<span class="side">'+l[sd]+'</span>':'')+'<img class="pbean" id="pbean" src="'+bimg('idle')+'" alt="Coach Bean"></div>'+
   '<div class="pstate" id="pst"></div><div class="pname">'+esc(t.n)+'</div><div>'+catTag(x)+'</div><div class="pcue" id="pcue"></div>'+
   '<div class="ptimer"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#f1e3cc" stroke-width="12"/><circle id="pring" cx="60" cy="60" r="52" fill="none" stroke="#ff7f8f" stroke-width="12" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="0"/></svg><div class="num"><div><span id="pnum">0</span><small>'+l.sec+'</small></div></div></div><div class="pinfo"><div class="reps" id="preps"></div><div class="muted small" id="pnext"></div></div></div>'+
   '<div class="pctl"><button class="btn ghost icon" data-act="prevx" aria-label="'+l.prevB+'">⏮</button><button class="btn ghost" data-act="pause" id="pbtn">'+l.pause+'</button><button class="btn ghost" data-act="skipx">'+l.skip+' ⏭</button></div><button class="chip addrest" data-act="addrest" id="paddr">'+l.addRest+'</button><button class="unwell" data-act="unwell">'+l.unwell+'</button>';
 }
 tickUI();
}
function stepEnter(){
 var l=L(),st=curStep(),x=X[P.plan.items[st.i].id],t=tx(x);P.lastRep=-1;P.cueI=0;P.lastBeep=null;var bean=$('pbean');
 if(st.k==='ready'){setCue(t.how[0]);if(bean)bean.src=bimg('lean');say(l.sayNext(t.n));buzz(20)}
 else if(st.k==='switch'){setCue(l.switchTo+' → '+l[st.side]);if(bean)bean.src=bimg('wow');if(S.sound)AU.beep('switch');say(l.saySwitch);buzz([30,60,30])}
 else{setCue(t.how[Math.min(1,t.how.length-1)]);if(bean)bean.src=bimg(Math.random()<0.5?'idle':'cheer');if(S.sound)AU.beep('go');buzz(60);if(S.voice)setTimeout(function(){if(P&&curStep()===st)say(t.cues[0])},600)}
}
function say(s){if(S.voice)AU.say(s,S.lang)}
function setCue(s){var e=$('pcue');if(e)e.textContent=s}
function tickUI(){
 var l=L(),st=curStep(),x=X[P.plan.items[st.i].id],rem=Math.max(0,st.dur-P.el),ring=$('pring');if(!ring)return;
 ring.style.strokeDashoffset=(326.7*(P.el/st.dur)).toFixed(1);ring.style.stroke=st.k==='work'?'#8fcf9f':st.k==='switch'?'#5aa9d6':'#ff7f8f';
 $('pnum').textContent=Math.ceil(rem);
 var inRest=st.k==='ready'&&st.rest&&P.el<st.rest;$('pst').textContent=P.paused?l.paused:inRest?l.rest+' · '+l.upNext:st.k==='ready'?l.ready:st.k==='switch'?l.switchTo:(x.c==='breath'||x.c==='relax')?l.breathe:x.tempo?l.go:l.hold;
 var reps='';if(st.k==='work'&&x.tempo){var tot=Math.max(1,Math.floor(st.dur/x.tempo));reps=Math.min(tot,Math.floor(P.el/x.tempo)+1)+' / '+tot+' '+l.reps}$('preps').textContent=reps;
 var nx=null;for(var j=P.si+1;j<P.steps.length;j++)if(P.steps[j].k==='ready'){nx=P.plan.items[P.steps[j].i];break}
 $('pnext').textContent=nx?l.next+': '+tx(X[nx.id]).n:'';
 P.plan.items.forEach(function(_,i){var tot2=0,dn=0;P.steps.forEach(function(s,k){if(s.i!==i)return;tot2+=s.dur;if(k<P.si)dn+=s.dur;else if(k===P.si)dn+=P.el});var e=$('sg'+i);if(e)e.style.width=(dn/tot2*100)+'%'});
 var el=0;P.steps.forEach(function(s,k){if(k<P.si)el+=s.dur});el+=P.el;$('ptot').textContent=fmtT(P.total-el);var ar=$('paddr');if(ar)ar.style.visibility=st.k==='ready'?'visible':'hidden';var ov2=$('player');if(ov2){ov2.classList.toggle('resting',st.k!=='work');ov2.classList.toggle('last3',rem<=3.05&&st.k!=='work')}
}
function loop(now){
 if(!P)return;var dt=Math.min(0.25,(now-P.last)/1000)*SPEED;P.last=now;
 if(!P.paused){var st=curStep(),x=X[P.plan.items[st.i].id];P.el+=dt;var rem=st.dur-P.el;
  if((st.k==='ready'||st.k==='switch')&&S.sound){var b=Math.ceil(rem);if(b<=3&&b>=1&&b!==P.lastBeep){P.lastBeep=b;AU.beep('tick');buzz(12)}}
  if(st.k==='work'){P.worked+=dt;
   if(x.tempo){var r=Math.floor(P.el/x.tempo);if(r!==P.lastRep){P.lastRep=r;if(r>0&&S.sound)AU.beep('rep');var bean=$('pbean');if(bean){bean.style.transform='translateY(-8px)';setTimeout(function(){bean&&(bean.style.transform='')},200)}}}
   var cs=tx(x).cues,ci=Math.floor(P.el/8)%cs.length;if(ci!==P.cueI){P.cueI=ci;setCue(cs[ci])}
   if(P.el-dt<st.dur/2&&P.el>=st.dur/2&&st.dur>=30)say(L().sayHalf);
  }
  if(P.el>=st.dur)nextStep();
 }
 if(P){drawPlayer(false);requestAnimationFrame(loop)}
}
function nextStep(){P.el=0;P.si++;if(P.si>=P.steps.length){finishSession();return}drawPlayer(false);stepEnter()}
function prevItem(){var i=curStep().i,fi=0;for(var k=0;k<P.steps.length;k++)if(P.steps[k].i===i){fi=k;break}var tg=fi;if(P.si===fi&&P.el<2&&i>0){for(var k2=0;k2<P.steps.length;k2++)if(P.steps[k2].i===i-1){tg=k2;break}}P.si=tg;P.el=0;drawPlayer(false);stepEnter()}
var WL=null;function wakeOn(){try{if(navigator.wakeLock&&!WL)navigator.wakeLock.request('screen').then(function(w){WL=w;w.addEventListener&&w.addEventListener('release',function(){WL=null})}).catch(function(){})}catch(e){}}
function wakeOff(){try{if(WL)WL.release()}catch(e){}WL=null}
function skipItem(){var i=curStep().i;while(P.si<P.steps.length&&P.steps[P.si].i===i)P.si++;P.el=0;if(P.si>=P.steps.length){finishSession();return}drawPlayer(false);stepEnter()}
function finishSession(quit,fromNav){
 var l=L(),p=P;if(!p)return;P=null;AU.hush();wakeOff();var ov=$('player');if(ov)ov.remove();
 while(topIsSheet())navPopTop(); // e.g. the unwell sheet over the player
 if(!fromNav)navDropGroup('player');
 if(quit&&p.worked<30){if(!S.music)AU.musicOff();render();return}
 var secs=Math.round((Date.now()-p.t0)/1000);
 var rec={d:today(),t:Date.now(),secs:Math.min(secs,p.total+120),ids:p.plan.items.map(function(i){return i.id}),easy:p.easy,stage:ctx().key,full:!quit,kind:p.kind,title:p.title,sid:p.sid,lv:p.lv};
 S.done.push(rec);save();
 if(S.sound&&!quit)AU.beep('done');if(!quit){say(l.sayDone);buzz([80,60,120])}
 feedbackSheet(rec,quit);
 setTimeout(function(){if(!S.music)AU.musicOff();else AU.musicOn('lull')},300);
 render();if(window.MB_PRO&&MB_PRO.after)MB_PRO.after('session',rec);
}
var FB=null;
function feedbackSheet(rec,quit){
 var l=L(),c=ctx(),m=Math.max(1,Math.round(rec.secs/60));FB={rec:rec,e:null,m:null,disc:{}};
 var dk=c.stage==='preg'?['back','pelvic','nausea','dizzy','leak','knee']:c.stage==='pp'?['back','pelvic','leak','wrist','knee','dizzy']:['back','knee','wrist','dizzy'];
 var h='<div class="done-hero"><img src="'+bimg('cheer')+'" class="bob" alt=""><h3>'+l.done+'</h3><p class="muted">'+(c.stage==='ttc'?l.doneSubT(m):l.doneSub(m))+'</p></div>'+
  '<div class="stats mini"><div class="stat"><b>'+m+'</b><span>'+l.statMin+'</span></div><div class="stat"><b>'+rec.ids.length+'</b><span>'+l.statMoves+'</span></div><div class="stat"><b>'+streak()+'</b><span>'+l.statStreak+'</span></div></div>'+
  '<p class="small fbq"><b>'+l.fbT+'</b></p><div class="seg" id="fbE">'+[['easy',l.fbEasy],['ok',l.fbOk],['hard',l.fbHard]].map(function(o){return '<button data-act="fbe" data-v="'+o[0]+'">'+o[1]+'</button>'}).join('')+'</div>'+
  '<p class="small fbq"><b>'+l.fbEnergy+'</b></p><div class="moods" id="fbM">'+['😣','😕','🙂','😊','🥰'].map(function(e,i){return '<button data-act="fbm" data-v="'+(i+1)+'" aria-label="'+(i+1)+'">'+e+'</button>'}).join('')+'</div>'+
  '<p class="small fbq"><b>'+l.fbDisc+'</b></p><div class="chips" id="fbD"><button data-act="fbd" data-v="none" class="sel">'+l.fbNone+'</button>'+dk.map(function(k){return '<button data-act="fbd" data-v="'+k+'">'+l['disc_'+k]+'</button>'}).join('')+'</div>'+
  '<button class="btn" data-act="fbsave" style="margin-top:14px">'+l.fbSave+'</button>';
 sheet(h,'fbsheet');
}
function fbSave(){
 if(!FB)return;var l=L(),disc=Object.keys(FB.disc).filter(function(k){return FB.disc[k]});
 S.fb.push({d:today(),t:Date.now(),e:FB.e||'ok',m:FB.m,disc:disc});if(S.fb.length>120)S.fb=S.fb.slice(-120);
 FB.rec.e=FB.e||'ok';FB.rec.m=FB.m;if(FB.m){var g=S.log[today()]=S.log[today()]||{};g.mood=FB.m}
 save();FB=null;navBack();toast(l.fbThanks);
 if(disc.indexOf('dizzy')>=0||disc.indexOf('pelvic')>=0&&ctx().stage==='preg')setTimeout(warnSheet,350);
 render();
}
/* ---------------- kick counter ---------------- */
var KC=null;
function kickOpen(){
 var l=L();if($('kick'))return;KC={n:0,t0:null};var ov=document.createElement('div');ov.className='ov';ov.id='kick';layer.appendChild(ov);navPush(function(){kickClose(true)},'kick');
 var draw=function(){var el=KC.t0?Math.floor((Date.now()-KC.t0)/1000):0;ov.innerHTML='<div class="ovtop"><button class="x" data-act="back" aria-label="'+l.back+'">‹</button><h2>👣 '+l.kick+'</h2></div>'+coach('wow',l.kickSub)+
  '<button class="kickbtn" data-act="ktap"><div><b>'+KC.n+'</b>'+(KC.t0?fmtT(el):l.kickGo)+'</div></button><p class="muted" style="text-align:center">'+(KC.n>=10?'🎉 '+l.kickDone(KC.n,Math.max(1,Math.round(el/60))):l.kickGo)+'</p>'+
  '<div class="row" style="margin-top:10px"><button class="btn ghost" data-act="kreset">'+l.kickReset+'</button><button class="btn green" data-act="ksave" '+(KC.n?'':'disabled')+'>'+l.kickSave+'</button></div><div class="rp warn" style="margin-top:12px">'+l.kickRule+'</div>'};
 KC.draw=draw;draw();KC.iv=setInterval(function(){if(KC&&KC.t0&&$('kick'))draw()},1000);
}
function kickClose(fromNav){if(KC)clearInterval(KC.iv);KC=null;var k=$('kick');if(k)k.remove();if(!fromNav)navDropGroup('kick');render()}
/* ---------------- bath ---------------- */
function bathOpen(mode){
 AU.unlock();if(window.MB_BATH.isOpen())return;
 navPush(function(){window.MB_BATH.close(true)},'bath');
 window.MB_BATH.open({mode:mode,layer:layer,onSub:function(){var t=navTop();if(!(t&&t.grp==='bath'&&t.sub))navPush(function(){window.MB_BATH.toLearn()},'bath');navTop().sub=1},lang:function(){return S.lang},music:function(){return S.music},audio:AU,
  onResult:function(r){S.bath.plays++;if(S.bath.best==null||r.pct>S.bath.best)S.bath.best=r.pct;S.bath.stars=Math.max(S.bath.stars||0,r.stars);save();return S.bath.best},
  onClose:function(fromNav){if(!fromNav)navDropGroup('bath');else{while(navTop()&&navTop().grp==='bath'){NAV.L.pop()}}if(S.music)AU.musicOn('lull');render()}});
}
/* ---------------- photos ---------------- */
var photoCb=null;
function pickPhoto(cb){photoCb=cb;var i=$('photoIn');i.value='';i.click()}
$('photoIn').addEventListener('change',function(){var f=this.files&&this.files[0];if(!f||!photoCb)return;var r=new FileReader();r.onload=function(){var img=new Image();img.onload=function(){var c=document.createElement('canvas'),m=640,s=Math.min(1,m/Math.max(img.width,img.height));c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);var u=c.toDataURL('image/jpeg',0.78);var cb=photoCb;photoCb=null;cb(u)};img.src=r.result};r.readAsDataURL(f)});
function storePhoto(id,u){try{localStorage.setItem(PHK+id,u);return true}catch(e){toast('Photo too big to store');return false}}
/* ---------------- onboarding ---------------- */
var OB=null;
/* Onboarding is a stack of named screens: stage -> ttc | preg | pp -> (ppcon) -> final.
   Each step is its own history entry, so ‹, swipe-back and browser back always go to the previous screen. */
function onboard(o){
 o=o||{};if($('onb'))return; // never stack a second copy
 var c=S.stage?ctx():null;
 OB={goals:Object.assign({},S.goals||{}),level:S.level||'new',days:(S.sched.days||[]).length?S.sched.days.slice():[0,2,4],remOn:S.rem.on,scr:[o.start||'stage'],stage:o.stage||S.stage||null,restage:!!S.onboarded,len:S.ttc.len||60,week:12,day:0,useDue:false,due:addDays(today(),196),ppw:2,type:S.pp.type||'v',con:{}};
 if(S.stage==='preg'&&S.preg.due){OB.week=c.week;OB.day=c.wday;OB.due=S.preg.due}
 if(S.stage==='pp'&&S.pp.birth){OB.ppw=c.week;OB.con=Object.assign({},S.pp.concerns||{})}
 OB.orig={week:OB.week,day:OB.day,due:OB.due,ppw:OB.ppw};
 var ov=document.createElement('div');ov.className='ov onb';ov.id='onb';layer.appendChild(ov);
 if(OB.restage)navPush(function(){closeOnb(true)},'onb');
 drawOnb();
}
function closeOnb(fromNav){var o=$('onb');if(o)o.remove();OB=null;if(!fromNav)navDropGroup('onb')}
function obCur(){return OB.scr[OB.scr.length-1]}
function obGo(name){OB.scr.push(name);navPush(function(){if(OB&&OB.scr.length>1){OB.scr.pop();drawOnb()}},'onb');drawOnb()}
function drawOnb(){
 var l=L(),ov=$('onb');if(!ov||!OB)return;var h='',s=obCur(),canBack=OB.scr.length>1||OB.restage;
 var flow=OB.restage?null:(OB.stage==='pp'?['stage','pp','ppcon','goals','plan','final']:['stage',OB.stage||'preg','goals','plan','final']),pos=flow?flow.indexOf(s):-1;
 var dots=flow&&pos>=0?'<div class="obdots" aria-label="'+l.stepOf(pos+1,flow.length)+'">'+flow.map(function(_,i){return '<i class="'+(i<pos?'on':i===pos?'cur':'')+'"></i>'}).join('')+'</div>':'<h2></h2>';
 var top='<div class="ovtop">'+(canBack?'<button class="x" data-act="back" aria-label="'+l.back+'">‹</button>':'<a class="x" href="../" aria-label="LANZAGAMES">⌂</a>')+dots+'<button class="chip" data-act="lang">'+(S.lang==='ja'?'EN':'日本語')+'</button></div>';
 if(s==='stage'){
  h+=coach('cheer','<b>'+l.onb0+'</b><br>'+l.onb0s)+'<div class="momrow"><img src="art/mom_ttc.webp?v='+BUILD+'" alt=""><img src="art/mom_preg.webp?v='+BUILD+'" alt=""><img src="art/mom_post.webp?v='+BUILD+'" alt=""></div><h3 style="font-weight:900">'+l.onbQ+'</h3><div class="choice">'+
   [['ttc',l.oTTC,l.oTTCs,'mom_ttc'],['preg',l.oPreg,l.oPregs,'mom_preg'],['pp',l.oPP,l.oPPs,'mom_post']].map(function(o){return '<button data-act="obstage" data-v="'+o[0]+'" class="'+(OB.stage===o[0]?'sel':'')+'"><img src="art/'+o[3]+'.webp?v='+BUILD+'" alt=""><span>'+o[1]+'<small>'+o[2]+'</small></span></button>'}).join('')+'</div>';
 }else if(s==='ttc'){
  h+=coach('wink','<b>'+l.lenT+'</b><br>'+l.lenS)+'<div class="choice">'+[[30,l.d30,l.d30s],[60,l.d60,l.d60s],[90,l.d90,l.d90s]].map(function(o){return '<button data-act="oblen" data-v="'+o[0]+'" class="'+(OB.len===o[0]?'sel':'')+'"><span style="font-size:26px;font-weight:900;width:64px;text-align:center;color:#d9596b">'+o[0]+'</span><span>'+o[1]+'<small>'+o[2]+'</small></span></button>'}).join('')+'</div><button class="btn" data-act="obnext">'+l.next2+'</button>';
 }else if(s==='preg'){
  h+=coach('wow','<b>'+l.wkT+'</b><br>'+l.wkS);
  if(!OB.useDue){h+='<div class="stepper"><button data-act="obwk" data-v="-1" aria-label="-1">−</button><div class="sv" id="obWeek">'+OB.week+'<small>'+l.weeksU+'</small></div><button data-act="obwk" data-v="1" aria-label="+1">＋</button></div><div class="stepper"><button data-act="obday" data-v="-1" aria-label="-1">−</button><div class="sv" style="font-size:24px">'+OB.day+'<small>'+l.daysT+'</small></div><button data-act="obday" data-v="1" aria-label="+1">＋</button></div>';
   h+='<p class="muted" style="text-align:center" id="obCalc">'+l.dueCalc(fmtDate(addDays(today(),280-(OB.week*7+OB.day))))+' · '+l.tri[D.tri(OB.week)]+'</p>'}
  else{h+='<div class="stepper"><button data-act="obdue" data-v="-7">−7</button><button data-act="obdue" data-v="-1">−1</button><div class="sv" style="font-size:22px;min-width:120px">'+fmtDate(OB.due)+'<small>'+l.dueT+'</small></div><button data-act="obdue" data-v="1">＋1</button><button data-act="obdue" data-v="7">＋7</button></div>';
   var gd=280-daysBetween(today(),OB.due),w=Math.max(0,Math.floor(gd/7));h+='<p class="muted" style="text-align:center" id="obCalc">'+l.helloPreg(Math.max(1,w),Math.max(0,gd-w*7))+' · '+l.tri[D.tri(Math.max(1,w))]+'</p>'}
  h+='<button class="btn ghost sm" data-act="obdueTog" style="margin:6px auto">'+(OB.useDue?l.useWeeks:l.useDue)+'</button><button class="btn" data-act="obnext">'+l.next2+'</button>';
 }else if(s==='pp'){
  h+=coach('wink','<b>'+l.ppT+'</b>')+'<div class="stepper"><button data-act="obppw" data-v="-1" aria-label="-1">−</button><div class="sv" id="obPPW">'+OB.ppw+'<small>'+l.ppS+'</small></div><button data-act="obppw" data-v="1" aria-label="+1">＋</button></div><p class="muted" style="text-align:center">'+l.birthOn(fmtDate(addDays(today(),-OB.ppw*7)))+'</p><h3 style="font-weight:900;margin-top:10px">'+l.birthT+'</h3><div class="seg two">'+
   [['v',l.vag],['c',l.cs]].map(function(o){return '<button data-act="obtype" data-v="'+o[0]+'" class="'+(OB.type===o[0]?'sel':'')+'">'+o[1]+'</button>'}).join('')+'</div><button class="btn" data-act="obnext">'+l.next2+'</button>';
 }else if(s==='goals'){
  var gl=[['energy','⚡'],['aches','🌿'],['core','💗'],['calm','🌙'],['strong','💪']];if(OB.stage==='preg')gl.splice(2,0,['birth','🌊']);
  h+=coach('wink','<b>'+l.goalsT+'</b><br>'+l.goalsS)+'<div class="gpick">'+gl.map(function(g){var on=!!OB.goals[g[0]];return '<button data-act="obgoal" data-v="'+g[0]+'" class="'+(on?'sel':'')+'" aria-pressed="'+on+'"><span>'+g[1]+'</span>'+l['g_'+g[0]]+'</button>'}).join('')+'</div>';
  h+='<h3 style="font-weight:900;margin-top:12px">'+l.levelT+'</h3><div class="choice">'+[['new',l.lvNew,l.lvNewS,'🌱'],['active',l.lvActive,l.lvActiveS,'🏃‍♀️']].map(function(o){return '<button data-act="oblevel" data-v="'+o[0]+'" class="'+(OB.level===o[0]?'sel':'')+'"><span style="font-size:28px;width:52px;text-align:center">'+o[3]+'</span><span>'+o[1]+'<small>'+o[2]+'</small></span></button>'}).join('')+'</div><button class="btn" data-act="obnext">'+l.next2+'</button>';
 }else if(s==='plan'){
  h+=coach('cheer','<b>'+l.planT+'</b><br>'+l.planS)+'<div class="dpick">'+l.daysLong.map(function(d,i){var on=OB.days.indexOf(i)>=0;return '<button data-act="obday2" data-v="'+i+'" class="'+(on?'sel':'')+'" aria-pressed="'+on+'">'+d+'</button>'}).join('')+'</div>'+
   '<div class="opt"><div class="grow"><b>'+l.remQ+'</b><div class="small muted">'+S.rem.time+'</div></div><button class="tog '+(OB.remOn?'on':'')+'" data-act="obrem" role="switch" aria-checked="'+!!OB.remOn+'" aria-label="'+l.remQ+'"></button></div><button class="btn" data-act="obnext" style="margin-top:12px">'+l.next2+'</button>';
 }else if(s==='ppcon'){
  h+=coach('lean','<b>'+l.ppQ+'</b><br>'+l.ppQs)+'<div class="choice">'+tx(D.physio).map(function(r){return '<button data-act="obcon" data-v="'+r[0]+'" class="'+(OB.con[r[0]]?'sel':'')+'"><span style="font-size:22px">'+(OB.con[r[0]]?'☑':'☐')+'</span><span style="font-weight:700;font-size:14px">'+esc(r[1])+'</span></button>'}).join('')+'</div><button class="btn" data-act="obnext">'+l.next2+'</button>';
 }else{ // final
  var any=Object.keys(OB.con).some(function(k){return OB.con[k]});
  h+='<h3 style="font-weight:900">'+esc(obSummary())+'</h3>';
  if(OB.stage==='pp'&&any)h+='<div class="card pk"><h3>🩺 '+l.physioT+'</h3><p class="muted">'+l.physioS+'</p></div>';
  h+=coach('cheer','<b>'+l.letsGo+'</b><br>'+(OB.stage==='ttc'?l.ttcTip:OB.stage==='preg'?l.talk:l.ppNote(OB.ppw,OB.type==='c')));
  if(OB.stage!=='ttc'){var list=OB.stage==='pp'?D.warnPP:D.warnPreg;h+='<div class="card red"><h3>🚨 '+l.stop+'</h3><ul class="how">'+tx(list).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>'}
  h+='<p class="disc">'+l.disc+'</p><button class="btn" data-act="obdone">'+l.letsGo+'</button>';
 }
 ov.innerHTML=top+'<div class="obbody">'+h+'</div>';ov.scrollTop=0;
}
function obSummary(){var l=L();if(OB.stage==='ttc')return l.stTTC+' · '+l.helloTTC(1,OB.len);
 if(OB.stage==='preg'){var due=OB.useDue?OB.due:addDays(today(),280-(OB.week*7+OB.day)),gd=280-daysBetween(today(),due),w=Math.max(1,Math.floor(gd/7));return l.stPreg+' · '+l.helloPreg(w,Math.max(0,gd-Math.floor(gd/7)*7))+' · '+l.dueCalc(fmtDate(due))}
 return l.stPP+' · '+l.helloPP(OB.ppw)+' · '+(OB.type==='c'?l.cs:l.vag)}
function obFinish(){
 var prev=S.stage,o=OB;S.stage=o.stage;
 if(o.stage==='ttc'){if(prev!=='ttc'||!S.onboarded||S.ttc.len!==o.len)S.ttc.start=today();S.ttc.len=o.len}
 if(o.stage==='preg'){var ch=o.useDue?o.due!==o.orig.due:(o.week!==o.orig.week||o.day!==o.orig.day);if(prev!=='preg'||!S.preg.due||ch)S.preg.due=o.useDue?o.due:addDays(today(),280-(o.week*7+o.day))}
 if(o.stage==='pp'){if(prev!=='pp'||!S.pp.birth||o.ppw!==o.orig.ppw)S.pp.birth=addDays(today(),-o.ppw*7);S.pp.type=o.type;S.pp.concerns=o.con}
 if(!o.restage){S.goals=o.goals;S.level=o.level;S.sched.days=o.days.slice();if(o.remOn&&!S.rem.on&&window.Notification&&Notification.permission==='default'){try{Notification.requestPermission()}catch(e){}}S.rem.on=!!o.remOn}
 S.onboarded=true;save();THC={};closeOnb(false);setTab('today');toast(stageLabel(ctx()));
}

/* ---------------- intro (mirrors the reference clip) ---------------- */
function intro(first){
 if($('intro'))return;var l=L(),d=document.createElement('div');d.className='intro';d.id='intro';d.setAttribute('role','dialog');d.setAttribute('aria-label','Mr Bean Fitness: Mommy Edition');var replay=!!S.introSeen;
 d.innerHTML='<div class="room"></div><div class="spots"></div><div class="holder" id="ih"><div class="ring"></div><img class="plush" id="ip" src="'+bimg('idle')+'" alt="Coach Bean"><div class="tagm">'+(S.lang==='ja'?'まめママ':'MOMMY')+'</div></div>'+
  '<div class="t" id="it"><b>Mr Bean Fitness</b><i>'+(S.lang==='ja'?'ママ・エディション':'Mommy Edition')+'</i><small>LANZAGAMES</small></div><button class="skip" id="iskip">'+(S.lang==='ja'?'スキップ ›':'Skip ›')+'</button><div class="tapgo" id="igo" role="button" tabindex="0">'+(S.lang==='ja'?'▶ タップしてスタート':'▶ Tap to start')+'</div>';
 document.body.appendChild(d);
 var done=false,timers=[];
 function end(fromNav){if(done)return;done=true;timers.forEach(clearTimeout);d.id='introOut';d.style.transition='opacity .5s';d.style.opacity='0';d.style.pointerEvents='none';setTimeout(function(){d.remove()},500);if(replay&&!fromNav)navDropGroup('intro');S.introSeen=true;save();if(S.music)AU.musicOn('lull');if(!S.onboarded)onboard()}
 if(replay)navPush(function(){end(true)},'intro');
 function play(){
  AU.unlock();var h=$('ih'),p=$('ip');$('igo').classList.remove('on');
  // timings mirror the 8.4 s clip: still, slow sway with a soft hum, squeaky bounce, bow, settle and face the camera
  var kf=[{transform:'translate(-50%,-52%) rotate(0deg)',offset:0},{transform:'translate(-50%,-52%) rotate(0deg)',offset:0.09},{transform:'translate(-50%,-52%) rotate(-9deg)',offset:0.16},{transform:'translate(-50%,-52%) rotate(8deg)',offset:0.23},{transform:'translate(-50%,-52%) rotate(-6deg)',offset:0.30},
   {transform:'translate(-50%,-55%) rotate(0deg)',offset:0.355},{transform:'translate(-50%,-62%) rotate(-4deg) scale(1.04)',offset:0.40},{transform:'translate(-50%,-50%) rotate(3deg) scale(.98,1.02)',offset:0.45},{transform:'translate(-50%,-61%) rotate(-3deg) scale(1.04)',offset:0.50},{transform:'translate(-50%,-51%) rotate(4deg)',offset:0.56},
   {transform:'translate(-50%,-52%) rotate(0deg)',offset:0.62},{transform:'translate(-50%,-46%) rotate(14deg) scale(.96)',offset:0.69},{transform:'translate(-50%,-52%) rotate(0deg)',offset:0.76},{transform:'translate(-50%,-53%) rotate(-2deg) scale(1.05)',offset:0.86},{transform:'translate(-50%,-52%) rotate(0deg) scale(1.03)',offset:1}];
  if(h.animate)h.animate(kf,{duration:8400,easing:'ease-in-out',fill:'forwards'});
  var at=function(ms,f){timers.push(setTimeout(f,ms))};
  at(750,function(){AU.hum()});at(2600,function(){p.src=bimg('lean')});
  at(3000,function(){AU.squeak();p.src=bimg('wow');hearts()});at(4300,function(){p.src=bimg('cheer');hearts()});
  at(5200,function(){p.src=bimg('lean')});at(6250,function(){AU.beep('tap');p.src=bimg('wink')});
  at(6600,function(){$('it').classList.add('on');AU.beep('star')});at(7600,function(){p.src=bimg('cheer')});
  at(8400,function(){$('igo').textContent=S.lang==='ja'?'タップしてつづける':'Tap to continue';$('igo').classList.add('on');d.onclick=end});
 }
 function hearts(){for(var i=0;i<5;i++){var e=document.createElement('div');e.className='heart';e.textContent=['💗','💛','💚'][i%3];e.style.left=(35+Math.random()*30)+'%';e.style.top=(40+Math.random()*15)+'%';e.style.animationDelay=(i*0.12)+'s';d.appendChild(e);(function(x){timers.push(setTimeout(function(){x.remove()},2200))})(e)}}
 $('iskip').onclick=function(e){e.stopPropagation();end()};
 if(first){$('igo').classList.add('on');d.onclick=function(){d.onclick=null;play()}}else play();
}
/* ---------------- reminders ---------------- */
function remCheck(){
 try{if(!S.rem.on)return;var now=new Date(),hm=pad(now.getHours())+':'+pad(now.getMinutes()),d=today();
  if(hm>=S.rem.time&&S.rem.last!==d&&!doneOn(d).length&&(!PRO.planned||PRO.planned(d))){S.rem.last=d;save();toast(L().nudge);
   if(window.Notification&&Notification.permission==='granted'&&navigator.serviceWorker)navigator.serviceWorker.ready.then(function(r){r.showNotification('Mommy Bean',{body:L().nudge,icon:'icon-192.png',tag:'mb-daily'})})}}catch(e){}
}
setInterval(remCheck,60000);
function icsDownload(){
 var t=S.rem.time.replace(':',''),d=today().replace(/-/g,'');
 var ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LANZAGAMES//Mommy Bean//EN','BEGIN:VEVENT','UID:mommybean-daily@lanzagames','DTSTAMP:'+d+'T000000','DTSTART:'+d+'T'+t+'00','DURATION:PT10M',((S.sched.days||[]).length?'RRULE:FREQ=WEEKLY;BYDAY='+S.sched.days.map(function(i){return ['MO','TU','WE','TH','FR','SA','SU'][i]}).join(','):'RRULE:FREQ=DAILY'),'SUMMARY:Mommy Bean 🤰','DESCRIPTION:'+L().nudge,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Mommy Bean','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 dl('mommybean-reminder.ics',ics,'text/calendar')
}
function dl(name,txt,type){var b=new Blob([txt],{type:type}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000)}
/* ---------------- export / import / cheat ---------------- */
function doExport(){var ph={};Object.keys(localStorage).forEach(function(k){if(k.indexOf(PHK)===0)ph[k]=localStorage.getItem(k)});dl('mommybean-backup-'+today()+'.json',JSON.stringify({app:'mommybean',v:1,data:S,photos:ph}),'application/json')}
$('importIn').addEventListener('change',function(){var f=this.files&&this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var j=JSON.parse(r.result);if(j.app!=='mommybean'||!j.data)throw 0;S=j.data;Object.keys(j.photos||{}).forEach(function(k){try{localStorage.setItem(k,j.photos[k])}catch(e){}});save();toast(L().imported);render()}catch(e){toast(L().badFile)}};r.readAsText(f);this.value=''});
function demo(){
 var t=today(),moods=[3,4,4,5,3,4,5,4,2,4,5,4,4,5],syms=[['tired'],['back'],[],['great'],['nausea','tired'],[],['great'],['swell'],['tired','sleep'],[],['great'],['back'],[],['great']];
 S.done=[];for(var i=20;i>=1;i--){if(i%6===0)continue;var d=addDays(t,-i);S.done.push({d:d,t:Date.now()-i*864e5,secs:540+((i*37)%180),ids:[],easy:i%9===0,stage:ctx().key,full:true})}
 for(var j=0;j<14;j++){S.log[addDays(t,-j-1)]={mood:moods[j],sym:syms[j]}}
 for(var k=1;k<=6;k++){S.water[addDays(t,-k)]=6+k%3;S.nut[addDays(t,-k)]={folic:1,veg:k%2,protein:1}}
 S.kicks=[{d:addDays(t,-3),n:10,secs:1260},{d:addDays(t,-2),n:10,secs:900},{d:addDays(t,-1),n:10,secs:1500}];
 S.bath.best=S.bath.best||80;S.bath.stars=Math.max(2,S.bath.stars||0);S.bath.plays=S.bath.plays||2;
}
function preview(v){
 if(v==='ttc'){S.stage='ttc';S.ttc.start=addDays(today(),-25);S.ttc.len=60}
 else if(v[0]==='p'&&v[1]!=='p'){var w=+v.slice(1);S.stage='preg';S.preg.due=addDays(today(),280-w*7)}
 else{var w2=+v.replace(/\D/g,'');S.stage='pp';S.pp.birth=addDays(today(),-w2*7);S.pp.type=v.indexOf('cs')===0?'c':'v'}
 save();THC={};toast(stageLabel(ctx()));render();
}
/* ---------------- events ---------------- */
document.addEventListener('click',function(e){
 var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act,v=b.dataset.v,l=L();
 if(/^ob/.test(a)&&!OB)return;
 if(S.sound&&['ck','ktap','mood','cup'].indexOf(a)<0)AU.beep('tap');
 switch(a){
  case 'tab':setTab(v);break;
  case 'len':S.len=+v;save();render();break;
  case 'ex':closeTop();exSheet(b.dataset.id);break;
  case 'close':if(topIsSheet())navBack();break;
  case 'start':startSession({});break;
  case 'easy':sheet('<h3>🌿 '+l.easyT+'</h3>'+coach('wink',l.easySub)+'<button class="btn green" id="easyGo">'+l.start+'</button><button class="btn ghost" data-act="warn" style="margin-top:8px">🚨 '+l.stop+'</button>').querySelector('#easyGo').onclick=function(){closeTop();startSession({easy:true})};break;
  case 'warn':closeTop();warnSheet();break;
  case 'mood':if(b.closest('.fbsheet'))break;var g=S.log[today()]=S.log[today()]||{};g.mood=+v;save();if(S.sound)AU.beep('good');if(b.closest('.sheet'))navBack();toast(l.saved);render();break;
  case 'sym':var g2=S.log[today()]=S.log[today()]||{};g2.sym=g2.sym||[];var ix=g2.sym.indexOf(v);if(ix>=0)g2.sym.splice(ix,1);else g2.sym.push(v);save();b.classList.toggle('sel');break;
  case 'cup':var cur=S.water[today()]||0,n=+v;S.water[today()]=n===cur?n-1:n;save();if(S.sound)AU.beep('bubble');var st=view.scrollTop;render();view.scrollTop=st;break;
  case 'nut':if(v==='water')break;var nd=S.nut[today()]=S.nut[today()]||{};nd[v]=!nd[v];save();var st2=view.scrollTop;render();view.scrollTop=st2;break;
  case 'meal':mealI++;var st3=view.scrollTop;render();view.scrollTop=st3;break;
  case 'mvf':mvF=v;render();break;
  case 'kick':kickOpen();break;
  case 'ktap':if(!KC)break;if(!KC.t0)KC.t0=Date.now();KC.n++;AU.beep('kick');if(KC.n===10)AU.beep('star');KC.draw();break;
  case 'kreset':if(KC){KC.n=0;KC.t0=null;KC.draw()}break;
  case 'ksave':if(KC&&KC.n){S.kicks.push({d:today(),n:KC.n,secs:Math.round((Date.now()-KC.t0)/1000)});save();toast(l.saved)}kickClose();break;
  case 'kclose':kickClose();break;
  case 'back':navBack();break;
  case 'bath':bathOpen('play');break;
  case 'bathlearn':bathOpen('learn');break;
  case 'quit':navBack();break;
  case 'pause':if(!P)break;P.paused=!P.paused;b.textContent=P.paused?l.resume:l.pause;if(P.paused)AU.hush();break;
  case 'skipx':if(P)skipItem();break;
  case 'prevx':if(P)prevItem();break;
  case 'addrest':if(P&&curStep().k==='ready'){curStep().dur+=10;P.total+=10}break;
  case 'fbe':if(FB){FB.e=v;b.parentNode.querySelectorAll('button').forEach(function(x){x.classList.toggle('sel',x===b)})}break;
  case 'fbm':if(FB){FB.m=+v;b.parentNode.querySelectorAll('button').forEach(function(x){x.classList.toggle('sel',x===b)})}break;
  case 'fbd':if(FB){if(v==='none'){FB.disc={}}else FB.disc[v]=!FB.disc[v];var any=false;b.parentNode.querySelectorAll('button').forEach(function(x){var k=x.dataset.v;if(k==='none')return;x.classList.toggle('sel',!!FB.disc[k]);if(FB.disc[k])any=true});b.parentNode.querySelector('[data-v=none]').classList.toggle('sel',!any)}break;
  case 'fbsave':fbSave();break;
  case 'adoff':S.adaptOff[today()]=1;save();render();break;
  case 'adon':delete S.adaptOff[today()];save();render();break;
  case 'theme':S.theme=v;save();render();break;
  case 'trisp':S.tri=v;save();THC={};render();break;
  case 'restv':S.rest=+v;save();render();break;
  case 'unwell':if(P){P.paused=true;var pb=$('pbtn');if(pb)pb.textContent=l.resume}warnSheet();break;
  case 'bump':var w=ctx().week;pickPhoto(function(u){var k='bump_'+w;if(storePhoto(k,u)){S.bumps[w]=k;save();toast(l.photoSaved);render()}});break;
  case 'ppcheck':onboard({start:'ppcon',stage:'pp'});break;
  case 'restage':onboard();break;
  case 'arrived':onboard({start:'pp',stage:'pp'});if(OB){OB.ppw=0;OB.orig.ppw=-1;drawOnb()}break;
  case 'preview':preview(v);break;
  case 'tog':S[v]=!S[v];save();if(v==='music'){S.music?AU.musicOn('lull'):AU.musicOff()}render();break;
  case 'lang':S.lang=S.lang==='ja'?'en':'ja';save();if($('onb'))drawOnb();render();break;
  case 'rem':S.rem.on=!S.rem.on;S.rem.last=null;save();if(S.rem.on&&window.Notification&&Notification.permission==='default')Notification.requestPermission().then(render);render();if(PRO.refreshSched)PRO.refreshSched();break;
  case 'remt':var p=S.rem.time.split(':').map(Number),mins=(p[0]*60+p[1]+(+v)+1440)%1440;S.rem.time=pad(Math.floor(mins/60))+':'+pad(mins%60);S.rem.last=null;save();render();if(PRO.refreshSched)PRO.refreshSched();break;
  case 'notif':if(!window.Notification){toast(l.remNo);break}Notification.requestPermission().then(render);break;
  case 'ics':icsDownload();break;
  case 'export':doExport();break;
  case 'import':$('importIn').click();break;
  case 'intro':intro(false);break;
  case 'ck':if(cheatBuf.length<12)cheatBuf+=v;var cd=$('cheatDisp');if(cd)cd.textContent=cheatBuf;if(S.sound)AU.beep('tap');break;
  case 'cheatclr':cheatBuf='';var cd2=$('cheatDisp');if(cd2)cd2.textContent='';break;
  default:if(PRO.act)PRO.act(a,v,b,e);break;
  case 'cheatgo':if(cheatBuf==='AMSABABY'){S.unlocked=true;demo();save();toast(l.cheatOk);AU.beep('star');cheatBuf='';render()}else{toast(l.cheatBad);cheatBuf='';render()}break;
  case 'reset':sheet('<h3>'+l.reset+'</h3><p class="muted">'+l.resetQ+'</p><div class="row" style="margin-top:12px"><button class="btn ghost" data-act="close">'+l.no+'</button><button class="btn" data-act="resetyes">'+l.yes+'</button></div>');break;
  case 'resetyes':Object.keys(localStorage).forEach(function(k){if(k.indexOf(PHK)===0)localStorage.removeItem(k)});var lang=S.lang;S=fresh();S.lang=lang;S.introSeen=true;save();closeTop();THC={};mvF='me';if(PRO.fdState)PRO.fdState.t='today';if(PRO.mvState){PRO.mvState.t='sessions';PRO.mvState.who='me';PRO.mvState.area='';PRO.mvState.eq='';PRO.mvState.dur=''}setTab('today');onboard();break;
  /* onboarding */
  case 'obstage':if(!OB||obCur()!=='stage')break;OB.stage=v;obGo(v);break;
  case 'obnext':if(!OB)break;var cs0=obCur();if(cs0==='pp')obGo('ppcon');else if(cs0==='ttc'||cs0==='preg'||cs0==='ppcon')obGo(OB.restage?'final':'goals');else if(cs0==='goals')obGo('plan');else if(cs0==='plan')obGo('final');break;
  case 'obgoal':if(OB){OB.goals[v]=!OB.goals[v];drawOnb()}break;
  case 'oblevel':if(OB){OB.level=v;drawOnb()}break;
  case 'obday2':if(OB){var di=OB.days.indexOf(+v);if(di>=0)OB.days.splice(di,1);else OB.days.push(+v);OB.days.sort();drawOnb()}break;
  case 'obrem':if(OB){OB.remOn=!OB.remOn;drawOnb()}break;
  case 'oblen':OB.len=+v;drawOnb();break;
  case 'obwk':OB.week=Math.max(1,Math.min(42,OB.week+(+v)));if(OB.week===42)OB.day=0;drawOnb();break;
  case 'obday':var tdy=Math.max(7,Math.min(294,OB.week*7+OB.day+(+v)));OB.week=Math.floor(tdy/7);OB.day=tdy%7;drawOnb();break;
  case 'obdue':OB.due=addDays(OB.due,+v);var gd=280-daysBetween(today(),OB.due);if(gd<7)OB.due=addDays(today(),273);if(gd>294)OB.due=addDays(today(),-14);drawOnb();break;
  case 'obdueTog':if(!OB)break;OB.useDue=!OB.useDue;if(OB.useDue)OB.due=addDays(today(),280-(OB.week*7+OB.day));else{var g3=280-daysBetween(today(),OB.due);OB.week=Math.max(1,Math.min(42,Math.floor(g3/7)));OB.day=Math.max(0,g3%7)}drawOnb();break;
  case 'obppw':OB.ppw=Math.max(0,Math.min(104,OB.ppw+(+v)));drawOnb();break;
  case 'obtype':OB.type=v;drawOnb();break;
  case 'obcon':OB.con[v]=!OB.con[v];drawOnb();break;
  case 'obdone':obFinish();break;
 }
});
$('tabs').addEventListener('click',function(e){var b=e.target.closest('button[data-tab]');if(b)setTab(b.dataset.tab)});
$('langBtn').addEventListener('click',function(){S.lang=S.lang==='ja'?'en':'ja';save();render()});
$('musicBtn').addEventListener('click',function(){S.music=!S.music;save();S.music?AU.musicOn('lull'):AU.musicOff();render()});
document.addEventListener('visibilitychange',function(){if(document.hidden){AU.musicOff();if(P&&!P.paused){P.paused=true;var pb=$('pbtn');if(pb)pb.textContent=L().resume}}else{chk();remCheck();if(P)wakeOn()}});
document.addEventListener('pointerdown',function once(){AU.unlock();document.removeEventListener('pointerdown',once)},true);
/* ---------------- update banner ---------------- */
function nv(s){return String(s||'').replace(/^v/,'').split('.').map(function(x){return parseInt(x,10)||0})}
function newer(a,b){a=nv(a);b=nv(b);for(var i=0;i<Math.max(a.length,b.length);i++){var x=a[i]||0,y=b[i]||0;if(x!==y)return x>y}return false}
function chk(){try{fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&newer(j.build,BUILD)&&!$('updbar')){var d=document.createElement('button');d.id='updbar';d.textContent=S.lang==='ja'?'更新があります — タップして再読み込み':'Update available — tap to reload';d.onclick=function(){location.reload()};document.body.appendChild(d)}}).catch(function(){})}catch(e){}}
setInterval(chk,60000);setTimeout(chk,1500);
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js?v='+BUILD).catch(function(){});
/* ---------------- boot ---------------- */
try{history.replaceState({mb:1,tab:'today',n:0},'')}catch(e){}
window.MB_API={isCalm:isCalm,calmList:calmList,goalsLine:goalsLine,S:function(){return S},save:save,L:L,tx:tx,esc:esc,ctx:ctx,sheet:sheet,navPush:navPush,navBack:navBack,navDropGroup:navDropGroup,closeTop:closeTop,topIsSheet:topIsSheet,render:render,toast:toast,coach:coach,fmtDate:fmtDate,fmtT:fmtT,today:today,addDays:addDays,daysBetween:daysBetween,illOf:illOf,thumbOf:thumbOf,catTag:catTag,startSession:startSession,elig:elig,setTab:setTab,bimg:bimg,say:say,buzz:buzz,layer:layer,BUILD:BUILD,doneDays:doneDays,doneOn:doneOn,streak:streak,totalMin:totalMin,doseText:doseText,mk:mk,planTotal:planTotal,itemTotal:itemTotal,stageLabel:stageLabel,tab:function(){return tab},AU:AU,X:X,D:D,warnSheet:warnSheet,kickOpen:kickOpen,bathOpen:bathOpen,exSheet:exSheet,triMode:triMode,adapt:adapt,mvF:function(v){if(v!=null)mvF=v;return mvF}};
var PRO=window.MB_PRO||{};
window.__mb={P:function(){return P},streak:streak,X:X,nav:function(){return {L:NAV.L.map(function(x){return x.grp}),skip:NAV.skip,tab:tab,st:history.state,len:history.length}},S:function(){return S},buildPlan:buildPlan,ctx:ctx,elig:elig,setTab:setTab,preview:preview,demo:function(){demo();save()},speed:function(v){SPEED=v},onboard:onboard,intro:intro,fbSheet:function(){feedbackSheet({secs:600,ids:['a','b','c']})},render:render,start:startSession};
setTab('today');
if(!S.introSeen)intro(true);else if(!S.onboarded)onboard();
setTimeout(remCheck,2500);
})();
