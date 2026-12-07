/* Mommy Bean pro features 2: library (filters, favorites), guided sessions & rehab programs, custom workout builder, weekly schedule. Loaded before app.js. */
(function(){
"use strict";
var PRO=window.MB_PRO=window.MB_PRO||{};
function A(){return window.MB_API}
function S(){return A().S()}
function L(){return A().L()}
function esc(s){return A().esc(s)}
function LN(){return window.MB_LEARN}
function ja(){return S().lang==='ja'}
var BOTTLE={up_row:1,up_curl:1,up_press:1,up_fly:1,up_carry:1};
function equip(x){var pr=(x.pose&&x.pose.props)||[],o={};if(BOTTLE[x.id])o.bottle=1;pr.forEach(function(p){if(p==='chair'||p==='counter'||p==='bench')o.chair=1;else if(p==='wall')o.wall=1;else if(p==='ball'||p==='ballFront')o.ball=1;else if(p==='step')o.step=1;else if(p==='pillow'||p==='wedge')o.pillow=1;else if(p==='mat')o.mat=1});
 if(!o.chair&&!o.wall&&!o.ball&&!o.step&&!o.bottle)o.none=1;return o}
PRO.equip=equip;
var FST={ttc:{stage:'ttc'},p1:{stage:'preg',week:8},p2:{stage:'preg',week:20},p3:{stage:'preg',week:34},pp:{stage:'pp',week:12,cs:false,concerns:{}}};
var MV={t:'sessions',who:'me',area:'',eq:'',dur:''};
PRO.mvState=MV;
/* ---------- resolve a list of [id,secs] into a playable plan for the current stage ---------- */
function resolve(list){var a=A(),c=a.ctx(),X=a.X,items=[],skipped=0,used={};
 list.forEach(function(r){var x=X[r[0]];if(!x){skipped++;return}if(!a.elig(x,c)){var al=x.alt&&X[x.alt];if(al&&a.elig(al,c)&&!used[al.id])x=al;else{skipped++;return}}if(used[x.id])return;used[x.id]=1;
  var it=a.mk(x,{mult:1});it.secs=r[1]||it.secs;items.push(it)});
 return {items:items,total:a.planTotal(items),skipped:skipped,ctx:c}}
PRO.resolve=resolve;
function planMin(pl){return Math.max(1,Math.round(pl.total/60))}
function playList(list,title,kind,extra){var a=A(),pl=resolve(list),l=L();if(!pl.items.length){a.toast(l.notNow);return}if(pl.skipped)a.toast(l.skipped(pl.skipped));
 a.startSession(Object.assign({plan:pl,title:title,kind:kind},extra||{}))}
/* ---------- Moves tab ---------- */
PRO.moves=function(){
 var l=L(),h='<div class="seg subtabs">'+[['sessions',l.mvSessions],['moves',l.mvMoves],['mine',l.mvMine]].map(function(o){return '<button data-act="q_mvt" data-v="'+o[0]+'" class="'+(MV.t===o[0]?'sel':'')+'">'+o[1]+'</button>'}).join('')+'</div>';
 if(MV.t==='sessions')h+=sessionsView();else if(MV.t==='mine')h+=mineView();else h+=movesView();
 return h};
function sessionsView(){
 var a=A(),l=L(),c=a.ctx(),h='<div class="sect"><h3>'+l.guided+'</h3></div><div class="sgrid">';
 LN().sessions.forEach(function(se){var t=se[S().lang]||se.en,pl=resolve(se.items),lock=se.min&&!(c.stage==='preg'&&c.week>=se.min),cnt=a.doneOn?S().done.filter(function(d){return d.sid===se.id}).length:0;
  h+='<button class="scard k-'+se.k+(lock?' lock':'')+'" data-act="q_sess" data-v="'+se.id+'"><span class="ic">'+se.ic+'</span><b>'+esc(t[0])+'</b><small>'+(lock?'🔒 '+esc(l.fromWk(se.min)):esc(t[1].replace(/^\d+ ?(min|分)・?·? ?/,'')))+'</small><span class="meta">'+planMin(pl)+' '+l.minutes+' · '+pl.items.length+' '+l.moves+(cnt?' · ✓'+cnt:'')+'</span></button>'});
 h+='</div><div class="sect"><h3>'+l.programs+'</h3></div><div class="card"><h3>🌷 '+l.rehabT+'</h3><p class="muted small">'+(c.stage==='pp'?l.rehabS:l.rehabPreg)+'</p>';
 LN().rehab.forEach(function(r){var t=r[S().lang]||r.en,need=c.cs?r.c:r.v,open=c.stage==='pp'&&c.week>=need,pl=resolve(r.items),cnt=S().done.filter(function(d){return d.kind==='rehab'&&d.lv===r.lv}).length;
  h+='<button class="lvl '+(open?'':'lock')+'" data-act="q_rehab" data-v="'+r.lv+'"><span class="n">'+r.lv+'</span><span class="grow"><b>'+esc(t[0])+'</b><small>'+(open?esc(t[1])+' · '+planMin(pl)+' '+l.minutes:'🔒 '+esc(l.unlockAt(need)))+'</small></span>'+(cnt?'<span class="tag mn">✓'+cnt+'</span>':'')+'<span class="chev">'+(open?'▶':'')+'</span></button>'});
 return h+'</div>'}
function movesView(){
 var a=A(),l=L(),c=a.ctx(),X=a.X,st=S(),all=Object.keys(X).map(function(k){return X[k]});
 var cats=['breath','pf','mob','post','str','core','up','cardio','birth','relax'];
 var chip=function(act,v,cur,txt){return '<button data-act="'+act+'" data-v="'+v+'" class="'+(cur===v?'sel':'')+'">'+txt+'</button>'};
 var h='<div class="frow"><span>'+l.fStage+'</span><div class="filters">'+chip('q_who','me',MV.who,'⭐ '+l.forMe)+chip('q_who','fav',MV.who,'♥ '+l.favs)+chip('q_who','hb',MV.who,'📘 '+l.hbTag)+chip('q_who','all',MV.who,l.stAll)+chip('q_who','ttc',MV.who,l.stTags.t)+chip('q_who','p1',MV.who,l.stTags.p1)+chip('q_who','p2',MV.who,l.stTags.p2)+chip('q_who','p3',MV.who,l.stTags.p3)+chip('q_who','pp',MV.who,l.stTags.pp)+'</div></div>';
 h+='<div class="frow"><span>'+l.fArea+'</span><div class="filters">'+chip('q_area','',MV.area,l.all)+cats.map(function(k){return chip('q_area',k,MV.area,l.cats[k])}).join('')+'</div></div>';
 h+='<div class="frow"><span>'+l.fEquip+'</span><div class="filters">'+chip('q_eq','',MV.eq,l.eqAny)+['none','mat','chair','wall','ball','bottle','pillow','step'].map(function(k){return chip('q_eq',k,MV.eq,l['eq_'+k])}).join('')+'</div></div>';
 h+='<div class="frow"><span>'+l.fDur+'</span><div class="filters">'+chip('q_dur','',MV.dur,l.durAny)+chip('q_dur','s',MV.dur,l.durShort)+chip('q_dur','l',MV.dur,l.durLong)+'</div></div>';
 var list=all.filter(function(x){
  if(MV.who==='me'&&!a.elig(x,c))return false;if(MV.who==='fav'&&!st.fav[x.id])return false;if(MV.who==='hb'&&!x.hb)return false;if(FST[MV.who]&&!a.elig(x,FST[MV.who]))return false;
  if(MV.area&&x.c!==MV.area)return false;if(MV.eq&&!equip(x)[MV.eq])return false;if(MV.dur==='s'&&(x.secs||40)>40)return false;if(MV.dur==='l'&&(x.secs||40)<=40)return false;return true});
 h+='<div class="cnt">'+list.length+' '+l.moves+'</div>';
 if(!list.length&&MV.who==='fav')h+='<p class="muted" style="text-align:center;padding:20px">'+l.noFav+'</p>';
 h+=list.map(function(x){var t=a.tx(x),ok=a.elig(x,c);return '<button class="mv" data-act="ex" data-id="'+x.id+'" style="'+(ok?'':'opacity:.55')+'"><div class="th">'+a.thumbOf(x)+'</div><div class="grow"><div class="nm">'+(st.fav[x.id]?'<span class="favdot">♥</span> ':'')+esc(t.n)+'</div><div class="sb">'+esc(t.sub)+'</div><div>'+a.catTag(x)+(ok?'':'<span class="tag rd">'+l.notNow+'</span>')+'</div></div><span class="chev">›</span></button>'}).join('');
 return h}
function mineView(){
 var a=A(),l=L(),st=S(),h='<button class="btn" data-act="q_build">'+l.buildNew+'</button>';
 if(!st.custom.length)return h+'<p class="muted" style="text-align:center;padding:20px">'+l.noCustom+'</p>';
 st.custom.forEach(function(w,i){var pl=resolve(w.items.map(function(r){return [r.id,r.secs]}));
  h+='<div class="card cw"><div class="row"><div class="grow"><h3>'+esc(w.name)+'</h3><p class="muted small">'+planMin(pl)+' '+l.minutes+' · '+pl.items.length+' '+l.moves+(pl.skipped?' · '+esc(l.skipped(pl.skipped)):'')+'</p></div><button class="btn sm" data-act="q_cplay" data-v="'+i+'" aria-label="'+esc(w.name)+'">▶</button></div><div class="cwth">'+w.items.slice(0,6).map(function(r){var x=a.X[r.id];return x?'<div class="th">'+a.thumbOf(x)+'</div>':''}).join('')+'</div><div class="row" style="margin-top:8px"><button class="btn ghost sm" data-act="q_cedit" data-v="'+i+'">✎ '+l.buildEdit+'</button><button class="btn ghost sm" data-act="q_cdel" data-v="'+i+'">🗑 '+l.buildDel+'</button></div></div>'});
 return h}
/* ---------- custom workout builder ---------- */
var BD=null;
function buildOpen(idx){var a=A(),st=S(),w=idx!=null?st.custom[idx]:null;
 BD={idx:idx,name:w?w.name:null,nmI:0,items:w?w.items.map(function(r){return {id:r.id,secs:r.secs}}):[],area:''};
 if(!BD.name){var n=st.custom.length+1;BD.name=L().nm[0]+' '+n}
 if(document.getElementById('builder'))return;var ov=document.createElement('div');ov.className='ov slide ptool';ov.id='builder';a.layer.appendChild(ov);BD.el=ov;
 a.navPush(function(){ov.remove();BD=null;a.render()},'tool');bdDraw()}
function bdDraw(){if(!BD)return;var a=A(),l=L(),c=a.ctx(),X=a.X,ov=BD.el,st=ov.scrollTop;
 var tot=a.planTotal(BD.items.map(function(r){return {id:r.id,secs:r.secs,sides:X[r.id].sides||'both'}}));
 var h='<div class="ovtop"><button class="x" data-act="back" aria-label="'+l.back+'">‹</button><h2>'+l.buildT+'</h2></div>';
 h+='<div class="opt col"><b>'+l.buildName+'</b><div class="filters">'+l.nm.map(function(n,i){var full=i===0?n+' '+(BD.idx!=null?BD.idx+1:S().custom.length+1):n;return '<button data-act="q_bname" data-v="'+esc(full)+'" class="'+(BD.name===full?'sel':'')+'">'+esc(full)+'</button>'}).join('')+'</div></div>';
 h+='<div class="row"><h3 class="grow">'+esc(BD.name)+'</h3><span class="tm">'+Math.max(0,Math.round(tot/60))+' '+l.minutes+' · '+BD.items.length+' / 15</span></div>';
 if(!BD.items.length)h+='<p class="muted small" style="padding:8px 0">'+l.buildEmpty+'</p>';
 h+='<ul class="plan bsel">'+BD.items.map(function(r,i){var x=X[r.id];return '<li><div class="th">'+a.thumbOf(x)+'</div><div class="grow"><div class="nm">'+(i+1)+'. '+esc(a.tx(x).n)+'</div><div class="mini-step"><button data-act="q_bsec" data-v="'+i+'|-10" aria-label="-10">−</button><b>'+r.secs+'</b><small>'+l.sec+(x.sides==='LR'?' × '+l.L+'/'+l.R:'')+'</small><button data-act="q_bsec" data-v="'+i+'|10" aria-label="+10">＋</button></div></div><div class="bact">'+(i>0?'<button data-act="q_bup" data-v="'+i+'" aria-label="up">↑</button>':'')+'<button data-act="q_brm" data-v="'+i+'" aria-label="remove">✕</button></div></li>'}).join('')+'</ul>';
 h+='<button class="btn" data-act="q_bsave" '+(BD.items.length?'':'disabled')+'>'+l.buildSave+'</button>';
 h+='<div class="sect"><h3>'+l.buildAdd+'</h3><small class="muted">'+l.buildMax+'</small></div><div class="filters">'+['','breath','pf','mob','post','str','core','up','cardio','birth','relax'].map(function(k){return '<button data-act="q_barea" data-v="'+k+'" class="'+(BD.area===k?'sel':'')+'">'+(k?l.cats[k]:l.all)+'</button>'}).join('')+'</div>';
 var pool=Object.keys(X).map(function(k){return X[k]}).filter(function(x){return a.elig(x,c)&&(!BD.area||x.c===BD.area)});
 var inSel={};BD.items.forEach(function(r){inSel[r.id]=1});
 h+=pool.map(function(x){return '<div class="mv"><div class="th">'+a.thumbOf(x)+'</div><div class="grow"><div class="nm">'+esc(a.tx(x).n)+'</div><div>'+a.catTag(x)+'</div></div><button class="addb '+(inSel[x.id]?'on':'')+'" data-act="q_badd" data-v="'+x.id+'" aria-label="add">'+(inSel[x.id]?'✓':'＋')+'</button></div>'}).join('');
 ov.innerHTML=h;ov.scrollTop=st}
/* ---------- weekly schedule ---------- */
function wd(ds){return (new Date(ds+'T12:00:00').getDay()+6)%7}
PRO.weekday=wd;
PRO.planned=function(ds){var d=S().sched.days||[];return d.length?d.indexOf(wd(ds))>=0:true};
PRO.weekStrip=function(){var a=A(),l=L(),st=S(),t=a.today(),w0=a.addDays(t,-wd(t)),days=st.sched.days||[],dd=a.doneDays(),plN=0,plD=0;
 var h='<div class="card wstrip"><div class="row"><h3 class="grow">🗓 '+l.schedT+'</h3><button class="lnkb" data-act="q_sched">'+(days.length?l.schedEdit:l.schedNone)+' ›</button></div><div class="wdays">';
 for(var i=0;i<7;i++){var ds=a.addDays(w0,i),pl=days.indexOf(i)>=0,dn=!!dd[ds],isT=ds===t,fut=ds>t;if(pl){plN++;if(dn)plD++}
  h+='<div class="wd '+(pl?'pl ':'')+(dn?'dn ':'')+(isT?'td ':'')+(fut?'fut':'')+'"><small>'+l.daysShort[i]+'</small><i>'+(dn?'✓':pl?'':'·')+'</i></div>'}
 h+='</div>'+(days.length?'<p class="small muted">'+esc(l.schedDone(plD,plN))+'</p>':'')+'</div>';return h};
function schedOpen(){var a=A(),l=L();a.sheet(schedHtml(),'schedsheet')}
function schedHtml(){var l=L(),st=S(),days=st.sched.days||[];
 return '<h3>🗓 '+l.schedT+'</h3><p class="muted small">'+l.schedS+'</p><div class="dpick">'+l.daysLong.map(function(d,i){return '<button data-act="q_sday" data-v="'+i+'" class="'+(days.indexOf(i)>=0?'sel':'')+'" aria-pressed="'+(days.indexOf(i)>=0)+'">'+d+'</button>'}).join('')+'</div>'+
  '<div class="opt"><div class="grow"><b>'+l.remind+'</b></div><button class="tog '+(st.rem.on?'on':'')+'" data-act="rem" role="switch" aria-checked="'+!!st.rem.on+'" aria-label="'+l.remind+'"></button></div>'+
  '<div class="opt"><div class="grow"><b>'+l.time+'</b></div><button class="btn ghost sm" data-act="remt" data-v="-30">−</button><b style="min-width:60px;text-align:center;font-size:18px">'+st.rem.time+'</b><button class="btn ghost sm" data-act="remt" data-v="30">＋</button></div>'+
  '<div class="row" style="margin-top:10px"><button class="btn ghost sm" data-act="ics">📅 '+l.ics+'</button><button class="btn sm" data-act="close">'+l.ok+'</button></div>'}
PRO.refreshSched=function(){var sh=document.querySelector('.schedsheet>div');if(sh)sh.innerHTML=schedHtml()};
/* ---------- events ---------- */
var prevAct=PRO.act;
PRO.act=function(a,v,b,e){var api=A(),st=S(),l=L();
 switch(a){
  case 'q_mvt':MV.t=v;api.render();return true;
  case 'q_who':MV.who=v;api.render();return true;
  case 'q_area':MV.area=v;api.render();return true;
  case 'q_eq':MV.eq=v;api.render();return true;
  case 'q_dur':MV.dur=v;api.render();return true;
  case 'q_sess':var se=LN().sessions.filter(function(x){return x.id===v})[0];if(!se)return true;var c=api.ctx();if(se.min&&!(c.stage==='preg'&&c.week>=se.min)){api.toast(l.fromWk(se.min));return true}playList(se.items,(se[st.lang]||se.en)[0],'session',{sid:se.id});return true;
  case 'q_rehab':var r=LN().rehab.filter(function(x){return x.lv===+v})[0],c2=api.ctx();if(!r)return true;var need=c2.cs?r.c:r.v;if(c2.stage!=='pp'||c2.week<need){api.toast(c2.stage==='pp'?l.unlockAt(need):l.rehabPreg);return true}playList(r.items,(r[st.lang]||r.en)[0],'rehab',{lv:r.lv});return true;
  case 'q_build':buildOpen(null);return true;
  case 'q_cedit':buildOpen(+v);return true;
  case 'q_cplay':var w=st.custom[+v];if(w)playList(w.items.map(function(r){return [r.id,r.secs]}),w.name,'custom');return true;
  case 'q_cdel':api.sheet('<h3>'+l.buildDel+'</h3><p class="muted">'+l.delQ+'</p><div class="row" style="margin-top:12px"><button class="btn ghost" data-act="close">'+l.no+'</button><button class="btn" data-act="q_cdel2" data-v="'+v+'">'+l.yes+'</button></div>');return true;
  case 'q_cdel2':st.custom.splice(+v,1);api.save();api.closeTop();api.render();return true;
  case 'q_bname':if(BD){BD.name=v;bdDraw()}return true;
  case 'q_barea':if(BD){BD.area=v;bdDraw()}return true;
  case 'q_badd':if(BD){var ix=-1;BD.items.forEach(function(r,i){if(r.id===v)ix=i});if(ix>=0)BD.items.splice(ix,1);else if(BD.items.length<15){var x=api.X[v];BD.items.push({id:v,secs:Math.max(20,Math.min(90,x.secs||40))})}bdDraw()}return true;
  case 'q_bsec':if(BD){var pr=v.split('|'),it=BD.items[+pr[0]];if(it)it.secs=Math.max(20,Math.min(120,it.secs+(+pr[1])));bdDraw()}return true;
  case 'q_bup':if(BD){var i2=+v,t2=BD.items[i2];BD.items[i2]=BD.items[i2-1];BD.items[i2-1]=t2;bdDraw()}return true;
  case 'q_brm':if(BD){BD.items.splice(+v,1);bdDraw()}return true;
  case 'q_bsave':if(BD&&BD.items.length){var rec={name:BD.name,items:BD.items.slice(),t:Date.now()};if(BD.idx!=null)st.custom[BD.idx]=rec;else st.custom.push(rec);api.save();MV.t='mine';api.navBack();api.toast(l.saved);if(PRO.checkBadges)PRO.checkBadges()}return true;
  case 'q_sched':schedOpen();return true;
  case 'q_sday':var dd=st.sched.days=st.sched.days||[],k=+v,j=dd.indexOf(k);if(j>=0)dd.splice(j,1);else dd.push(k);dd.sort();st.rem.last=null;api.save();PRO.refreshSched();api.render();return true;
  case 'fav':var id=b.dataset.id;if(st.fav[id])delete st.fav[id];else st.fav[id]=1;api.save();b.classList.toggle('on',!!st.fav[id]);b.textContent=st.fav[id]?'♥':'♡';b.setAttribute('aria-label',st.fav[id]?l.favRm:l.favAdd);api.buzz(15);return true;
 }
 return prevAct?prevAct(a,v,b,e):false;
};
})();
