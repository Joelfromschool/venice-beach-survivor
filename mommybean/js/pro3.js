/* Mommy Bean pro features 3: nutrition (weekly meal plan by stage, recipes, grocery list). Loaded before app.js. */
(function(){
"use strict";
var PRO=window.MB_PRO=window.MB_PRO||{};
function A(){return window.MB_API}
function S(){return A().S()}
function L(){return A().L()}
function esc(s){return A().esc(s)}
function LN(){return window.MB_LEARN}
var FD={t:'today',nut:''};PRO.fdState=FD;
function code(){var c=A().ctx();return c.stage==='ttc'?'t':c.stage==='preg'?String(c.tri):'p'}
function rec(id){return LN().recipes.filter(function(r){return r.id===id})[0]}
function rt(r){return r[S().lang]||r.en}
function wkKey(){var a=A(),t=a.today(),wd=(new Date(t+'T12:00:00').getDay()+6)%7;return a.addDays(t,-wd)}
function rng(seed){var h=2166136261;for(var i=0;i<seed.length;i++){h^=seed.charCodeAt(i);h=Math.imul(h,16777619)}return function(){h=Math.imul(h^h>>>15,1|h);h^=h+Math.imul(h^h>>>7,61|h);return((h^h>>>14)>>>0)/4294967296}}
function weekPlan(){var st=S(),cd=code(),wk=wkKey(),key=wk+'|'+cd,sw=(st.mealSwap&&st.mealSwap[key])||{},R=LN().recipes.filter(function(r){return r.st.indexOf(cd)>=0}),bf=R.filter(function(r){return LN().breakfast.indexOf(r.id)>=0}),main=R.filter(function(r){return LN().breakfast.indexOf(r.id)<0});
 if(cd==='1'){var easy=R.filter(function(r){return r.n.indexOf('easy')>=0});main=main.concat(easy.filter(function(r){return main.indexOf(r)<0}))}
 var out=[];for(var d=0;d<7;d++){var r=rng(key+'|'+d+'|'+(sw[d]||0)),pick=function(arr,avoid){var a2=arr.filter(function(x){return x!==avoid});return a2[Math.floor(r()*a2.length)]||arr[0]};var lu=pick(main),di=pick(main,lu);out.push({b:pick(bf),l:lu,d:di,s:L().snacks[Math.floor(r()*L().snacks.length)]})}return out}
PRO.weekPlan=weekPlan;
function cleanI(i){return i.replace(/[（(].*?[)）]/g,'').replace(/^\s*([\d½¼¾][\d\/.½]*)\s*(cups?|tbsp|tsp|g|ml|bowls?|packs?|handful|bunch|head|portion|fillet|slices?)?\s*(of\s+)?/i,'').replace(/[ 　]*([\d\/.]+)?\s*(カップ|大さじ|小さじ|個|本|枚|膳|束|玉|切れ|株|パック|ひとつかみ|半膳|少々)\s*[\d\/.]*\s*$/,'').replace(/\s+[\d\/.]+(g|ml)?$/,'').trim()}
function grocList(){var st=S(),wk=wkKey(),g=st.groc[wk]=st.groc[wk]||{chk:{},extra:[]},items={},order=[];
 var add=function(r){rt(r)[1].forEach(function(i){var k=cleanI(i);if(!k)return;var key=k.toLowerCase();if(!items[key]){items[key]=k;order.push(key)}})};
 weekPlan().forEach(function(d){[d.b,d.l,d.d].forEach(add)});(g.extra||[]).forEach(function(id){var r=rec(id);if(r)add(r)});
 return {g:g,list:order.map(function(k){return [k,items[k]]})}}
PRO.grocList=grocList;
PRO.food=function(base){
 var l=L(),h='<div class="seg four subtabs">'+[['today',l.fdToday],['plan',l.fdPlan],['rec',l.fdRec],['groc',l.fdGroc]].map(function(o){return '<button data-act="f_t" data-v="'+o[0]+'" class="'+(FD.t===o[0]?'sel':'')+'">'+o[1]+'</button>'}).join('')+'</div>';
 if(FD.t==='plan')h+=planView();else if(FD.t==='rec')h+=recView();else if(FD.t==='groc')h+=grocView();else h+=base();
 return h};
function planView(){var a=A(),l=L(),wk=wkKey(),t=a.today(),plan=weekPlan(),h='<div class="card"><h3>🍱 '+l.planWeek+'</h3><p class="muted small">'+l.planSub+'</p></div>';
 plan.forEach(function(d,i){var ds=a.addDays(wk,i),isT=ds===t;h+='<div class="card mday '+(isT?'today':'')+'"><div class="row"><b class="grow">'+l.daysLong[i]+' · '+a.fmtDate(ds)+'</b><button class="btn ghost sm" data-act="f_swap" data-v="'+i+'">↻ '+l.swap+'</button></div>'+
  [[l.bf,d.b],[l.lu,d.l],[l.di,d.d]].map(function(m){return '<button class="mrow" data-act="f_rec" data-v="'+m[1].id+'"><span class="k">'+m[0]+'</span><span class="ic">'+m[1].ic+'</span><span class="grow">'+esc(rt(m[1])[0])+'</span><span class="chev">›</span></button>'}).join('')+'<div class="mrow"><span class="k">'+l.snack+'</span><span class="ic">🍎</span><span class="grow">'+esc(d.s)+'</span></div></div>'});
 return h+'<p class="disc">'+l.cookSafe+' '+l.nutDisc+'</p>'}
function recView(){var l=L(),cd=code(),ns=['iron','calcium','folate','protein','dha','fibre','easy'];
 var h='<div class="filters">'+['',].concat(ns).map(function(k){return '<button data-act="f_nut" data-v="'+k+'" class="'+(FD.nut===k?'sel':'')+'">'+(k?l['nut_'+k]:l.nutAll)+'</button>'}).join('')+'</div>';
 var list=LN().recipes.filter(function(r){return (!FD.nut||r.n.indexOf(FD.nut)>=0)}).sort(function(a,b){return (b.st.indexOf(cd)>=0)-(a.st.indexOf(cd)>=0)});
 h+='<div class="sgrid">'+list.map(function(r){var t=rt(r),fit=r.st.indexOf(cd)>=0;return '<button class="scard rcard '+(fit?'':'lock')+'" data-act="f_rec" data-v="'+r.id+'"><span class="ic">'+r.ic+'</span><b>'+esc(t[0])+'</b><small>'+r.n.map(function(n){return l['nut_'+n]}).join(' · ')+'</small><span class="meta">⏱ '+r.m+' '+l.minutes+'</span></button>'}).join('')+'</div>';
 return h+'<p class="disc">'+l.cookSafe+'</p>'}
function recSheet(id){var a=A(),l=L(),r=rec(id);if(!r)return;var t=rt(r),g=grocList().g,inl=(g.extra||[]).indexOf(id)>=0;
 a.sheet('<div class="row"><h3 class="grow">'+r.ic+' '+esc(t[0])+'</h3><button class="x" data-act="close" aria-label="'+l.close+'">✕</button></div><p class="small muted">⏱ '+r.m+' '+l.minutes+' · '+r.n.map(function(n){return l['nut_'+n]}).join(' · ')+'</p><b class="small">'+l.ingr+'</b><ul class="how">'+t[1].map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul><b class="small">'+l.steps+'</b><ol class="how">'+t[2].map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ol><p class="small muted">'+l.cookSafe+'</p><button class="btn '+(inl?'ghost':'')+'" data-act="f_addg" data-v="'+id+'" style="margin-top:10px">'+(inl?'✓ '+l.inGroc:'🛒 '+l.addGroc)+'</button>')}
function grocView(){var l=L(),G=grocList(),g=G.g,h='<div class="card"><div class="row"><h3 class="grow">🛒 '+l.grocT+'</h3><span class="tm">'+G.list.filter(function(x){return g.chk[x[0]]}).length+' / '+G.list.length+'</span></div><p class="muted small">'+l.grocSub+'</p>';
 if(!G.list.length)return h+'<p class="muted">'+l.grocEmpty+'</p></div>';
 h+=G.list.map(function(x){var on=!!g.chk[x[0]];return '<button class="chk '+(on?'on':'')+'" data-act="f_gchk" data-v="'+esc(x[0])+'" role="checkbox" aria-checked="'+on+'"><span class="box">'+(on?'✓':'')+'</span><span class="grow" style="'+(on?'text-decoration:line-through;opacity:.6':'')+'">'+esc(x[1].charAt(0).toUpperCase()+x[1].slice(1))+'</span></button>'}).join('');
 return h+'<button class="btn ghost sm" data-act="f_gclr" style="margin-top:8px">'+l.grocClear+'</button></div>'}
var prevAct=PRO.act;
PRO.act=function(a,v,b,e){var api=A(),st=S(),l=L();
 switch(a){
  case 'f_t':FD.t=v;api.render();return true;
  case 'f_nut':FD.nut=v;api.render();return true;
  case 'f_rec':recSheet(v);return true;
  case 'f_swap':var key=wkKey()+'|'+code();st.mealSwap=st.mealSwap||{};var sw=st.mealSwap[key]=st.mealSwap[key]||{};sw[v]=(sw[v]||0)+1;api.save();var y=document.getElementById('view').scrollTop;api.render();document.getElementById('view').scrollTop=y;return true;
  case 'f_addg':var g=grocList().g;g.extra=g.extra||[];var i=g.extra.indexOf(v);if(i<0){g.extra.push(v);api.toast(l.grocAdded)}else g.extra.splice(i,1);api.save();api.closeTop();return true;
  case 'f_gchk':var g2=grocList().g;g2.chk[v]=!g2.chk[v];api.save();var y2=document.getElementById('view').scrollTop;api.render();document.getElementById('view').scrollTop=y2;return true;
  case 'f_gclr':var G=grocList();G.g.chk={};api.save();api.render();return true;
 }
 return prevAct?prevAct(a,v,b,e):false};
})();
