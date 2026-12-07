/* Mommy Bean pro features: week guide, produce art, tools (contractions, breathing, tummy-gap check, hospital bag, learn), badges, history.
   Loaded before app.js; uses window.MB_API (set by app.js) lazily. */
(function(){
"use strict";
var PRO=window.MB_PRO={};
function A(){return window.MB_API}
function S(){return A().S()}
function L(){return A().L()}
function esc(s){return A().esc(s)}
function ja(){return S().lang==='ja'}
function pad(n){return (n<10?'0':'')+n}
var LN=function(){return window.MB_LEARN},WK=function(){return window.MB_WEEKS};
/* ---------- produce art (original, cute faces) ---------- */
function face(cx,cy,k){k=k||1;return '<g fill="#3b2a22"><circle cx="'+(cx-7*k)+'" cy="'+cy+'" r="'+(2.3*k)+'"/><circle cx="'+(cx+7*k)+'" cy="'+cy+'" r="'+(2.3*k)+'"/></g><path d="M'+(cx-4*k)+','+(cy+5*k)+' q'+(4*k)+','+(4*k)+' '+(8*k)+',0" fill="none" stroke="#3b2a22" stroke-width="'+(1.8*k)+'" stroke-linecap="round"/><g fill="#ff8fa0" opacity=".55"><ellipse cx="'+(cx-12*k)+'" cy="'+(cy+4*k)+'" rx="'+(3.5*k)+'" ry="'+(2.2*k)+'"/><ellipse cx="'+(cx+12*k)+'" cy="'+(cy+4*k)+'" rx="'+(3.5*k)+'" ry="'+(2.2*k)+'"/></g>'}
function leaf(x,y,c,r){return '<path d="M'+x+','+y+' q'+(-14)+','+(-14)+' '+(-2)+','+(-24)+' q'+(10)+','+(12)+' '+(2)+','+(24)+'z" fill="'+(c||'#6aa84f')+'" stroke="#3b2a22" stroke-width="1.6" transform="rotate('+(r||20)+' '+x+' '+y+')"/>'}
var OL=' stroke="#3b2a22" stroke-width="2"';
function produce(w,sz){
 var P=window.MB_PRODUCE||{},sp=P[Math.max(4,Math.min(40,w))]||['round','#ffd84d','#f2c200'],t=sp[0],c=sp[1],c2=sp[2]||c,lf=sp[3],g='',fc=true,cx=60,cy=64;
 switch(t){
  case 'seed':g='<circle cx="60" cy="62" r="34" fill="none" stroke="#c9b48a" stroke-width="2" stroke-dasharray="4 5"/><ellipse cx="60" cy="62" rx="'+(w<5?4:6)+'" ry="'+(w<5?3.4:4.5)+'" fill="'+c+'"'+OL+'/>';fc=false;break;
  case 'lentil':g='<circle cx="60" cy="62" r="34" fill="none" stroke="#c9b48a" stroke-width="2" stroke-dasharray="4 5"/><ellipse cx="60" cy="62" rx="12" ry="8" fill="'+c+'"'+OL+'/><ellipse cx="56" cy="59" rx="4" ry="2" fill="#fff" opacity=".5"/>';fc=false;break;
  case 'berry':for(var i=0;i<14;i++){var a=i/14*6.283,rr=i<9?22:11;if(i>=13)rr=0;g+='<circle cx="'+(60+Math.cos(a)*rr*0.9).toFixed(1)+'" cy="'+(66+Math.sin(a)*rr).toFixed(1)+'" r="10" fill="'+c+'"'+OL+'/>'}g+=leaf(60,40,'#5a9a3c',0);cy=66;break;
  case 'cherry':g='<path d="M48,58 Q56,20 74,22 M74,22 Q72,40 74,60" fill="none" stroke="#5a7a2c" stroke-width="3"/>'+leaf(74,24,lf,60)+'<circle cx="46" cy="72" r="20" fill="'+c+'"'+OL+'/><circle cx="76" cy="76" r="20" fill="'+c+'"'+OL+'/><ellipse cx="40" cy="66" rx="5" ry="3" fill="#fff" opacity=".5"/>';cx=46;cy=72;break;
  case 'pear':g=(lf?leaf(62,26,lf,30):'')+'<path d="M60,24 C76,24 74,46 84,62 C96,82 84,104 60,104 C36,104 24,82 36,62 C46,46 44,24 60,24z" fill="'+c+'"'+OL+'/><path d="M60,26 l2,-8" stroke="#6b4a20" stroke-width="3"/>';cy=74;break;
  case 'lemon':g='<path d="M18,64 C24,36 96,36 102,64 C96,92 24,92 18,64z" fill="'+c+'"'+OL+'/><ellipse cx="44" cy="52" rx="10" ry="4" fill="#fff" opacity=".45"/>';break;
  case 'long':g='<ellipse cx="60" cy="64" rx="46" ry="24" fill="'+c+'"'+OL+' transform="rotate(-18 60 64)"/><path d="M30,60 q6,-3 12,0 M70,52 q6,-3 12,0 M50,78 q6,-3 12,0" stroke="'+c2+'" stroke-width="2" fill="none"/>';break;
  case 'mango':g='<path d="M30,70 C24,36 66,22 88,40 C104,56 96,96 62,100 C44,102 34,88 30,70z" fill="'+c+'"'+OL+'/><path d="M80,44 C96,58 92,88 66,96 C84,82 88,62 80,44z" fill="'+c2+'" opacity=".55"/>';cy=68;break;
  case 'banana':g='<path d="M18,40 C26,86 80,104 104,72 C100,68 96,66 92,70 C74,86 42,78 30,40z" fill="'+c+'"'+OL+' stroke-linejoin="round"/><path d="M18,40 l-3,-8 l9,2z" fill="#6b4a20"/>';cx=58;cy=74;fc=true;break;
  case 'carrot':g=leaf(60,30,lf,-25)+leaf(60,30,lf,20)+leaf(60,30,lf,-2)+'<path d="M40,32 L80,32 C80,60 66,96 60,110 C54,96 40,60 40,32z" fill="'+c+'"'+OL+' stroke-linejoin="round"/><path d="M46,50 h8 M64,64 h8 M50,80 h7" stroke="'+c2+'" stroke-width="2.4"/>';cy=52;break;
  case 'corn':g='<path d="M60,14 C82,24 84,96 60,112 C36,96 38,24 60,14z" fill="'+c+'"'+OL+'/>';for(var r=0;r<7;r++)for(var q=-1;q<=1;q++)g+='<circle cx="'+(60+q*9)+'" cy="'+(30+r*11)+'" r="3.6" fill="'+c2+'" opacity=".7"/>';g+='<path d="M60,112 C40,100 28,70 34,40 C44,70 52,92 60,112z" fill="'+lf+'"'+OL+'/><path d="M60,112 C80,100 92,70 86,40 C76,70 68,92 60,112z" fill="'+lf+'"'+OL+'/>';cy=58;break;
  case 'cauli':g='<path d="M22,82 C30,104 90,104 98,82 L60,70z" fill="'+lf+'"'+OL+'/>';[[40,58],[60,48],[80,58],[50,72],[70,72],[60,62]].forEach(function(p){g+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="17" fill="'+c+'"'+OL+'/>'});cy=64;break;
  case 'leafy':g='<circle cx="60" cy="66" r="42" fill="'+c2+'"'+OL+'/><path d="M24,60 q12,-26 36,-26 q24,0 36,26 q-10,-8 -18,-4 q-8,-14 -18,-12 q-10,-2 -18,12 q-8,-4 -18,4z" fill="'+c+'"'+OL+'/><path d="M60,40 v52 M60,70 l-16,-12 M60,80 l16,-12" stroke="#4f8a33" stroke-width="2" fill="none"/>';cy=70;break;
  case 'eggplant':g='<path d="M70,22 C96,30 104,90 68,104 C34,116 16,84 36,64 C50,50 46,28 70,22z" fill="'+c+'"'+OL+'/><path d="M58,22 q12,-10 26,2 q-6,10 -14,6 q-6,6 -12,-8z" fill="'+lf+'"'+OL+'/><ellipse cx="78" cy="48" rx="4" ry="10" fill="#fff" opacity=".3"/>';cx=56;cy=80;break;
  case 'squash':g='<path d="M50,20 C64,18 70,26 68,44 C66,56 92,70 86,94 C80,112 40,112 34,94 C28,74 52,58 50,44 C48,30 44,22 50,20z" fill="'+c+'"'+OL+'/><path d="M56,20 l2,-8" stroke="#6b4a20" stroke-width="3"/>';cy=86;break;
  case 'napa':g='<path d="M60,10 C88,16 92,96 60,112 C28,96 32,16 60,10z" fill="'+c+'"'+OL+'/><path d="M60,10 C82,22 84,58 72,78 C70,52 66,30 60,10z M60,10 C38,22 36,58 48,78 C50,52 54,30 60,10z" fill="'+c2+'"'+OL+'/><path d="M60,40 v68" stroke="#cfe3b0" stroke-width="3"/>';cy=88;break;
  case 'daikon':g=leaf(60,26,lf,-22)+leaf(60,26,lf,22)+leaf(60,26,lf,0)+'<path d="M44,26 L76,26 C78,64 68,100 60,114 C52,100 42,64 44,26z" fill="'+c+'"'+OL+'/><path d="M44,26 L76,26 L75,40 L45,40z" fill="'+c2+'"/>';cy=58;break;
  case 'pine':g='<path d="M60,40 l-14,-24 l10,6 l4,-16 l4,16 l10,-6z" fill="'+lf+'"'+OL+'/><ellipse cx="60" cy="76" rx="30" ry="38" fill="'+c+'"'+OL+'/><path d="M36,56 L84,104 M30,74 L72,114 M44,42 L90,88 M84,56 L36,104 M90,74 L48,114 M76,42 L30,88" stroke="'+c2+'" stroke-width="2"/>';cy=78;break;
  case 'melon':g='<circle cx="60" cy="64" r="44" fill="'+c+'"'+OL+'/><path d="M22,50 Q60,40 98,50 M18,66 Q60,56 102,66 M22,82 Q60,72 98,82 M44,22 Q36,64 44,106 M76,22 Q84,64 76,106" stroke="'+c2+'" stroke-width="2" fill="none"/>';break;
  case 'oval':g='<ellipse cx="60" cy="66" rx="50" ry="36" fill="'+c+'"'+OL+'/><path d="M20,60 Q60,50 100,60 M22,76 Q60,68 98,76" stroke="'+c2+'" stroke-width="2" fill="none" opacity=".7"/><ellipse cx="40" cy="50" rx="10" ry="4" fill="#fff" opacity=".3"/>';cy=68;break;
  case 'kabocha':g='<ellipse cx="60" cy="68" rx="48" ry="36" fill="'+c+'"'+OL+'/><path d="M34,40 Q24,68 34,98 M60,32 v72 M86,40 Q96,68 86,98" stroke="#2c4f28" stroke-width="2.4" fill="none"/><path d="M56,34 l4,-12 l6,2 l-4,12z" fill="#6b4a20"/><ellipse cx="46" cy="52" rx="8" ry="4" fill="'+c2+'" opacity=".6"/>';cy=70;break;
  case 'water':g='<circle cx="60" cy="64" r="46" fill="'+c+'"'+OL+'/><path d="M40,22 C30,50 30,80 40,106 M60,18 v92 M80,22 C90,50 90,80 80,106 M24,38 C16,58 16,74 24,92 M96,38 C104,58 104,74 96,92" stroke="'+c2+'" stroke-width="5" fill="none" stroke-linecap="round"/>';break;
  default:g=(lf?leaf(64,30,lf,25):'')+'<circle cx="60" cy="66" r="36" fill="'+c+'"'+OL+'/><path d="M30,80 q30,22 60,0 q-30,30 -60,0z" fill="'+c2+'" opacity=".5"/><ellipse cx="46" cy="50" rx="8" ry="4" fill="#fff" opacity=".45"/>';cy=68;
 }
 if(fc)g+=face(cx,cy,t==='cherry'?0.7:1);
 var sc=w<7?1:0.62+0.38*Math.min(1,(w-7)/30);
 return '<svg class="produce" viewBox="0 0 120 120" width="'+(sz||120)+'" height="'+(sz||120)+'" aria-hidden="true"><ellipse cx="60" cy="112" rx="'+(30*sc+6)+'" ry="5" fill="#000" opacity=".08"/><g transform="translate('+(60-60*sc)+','+(116-116*sc)+') scale('+sc+')">'+g+'</g></svg>';
}
PRO.produce=produce;
/* ---------- overlay helper ---------- */
function openOv(id,cls,draw){
 if(document.getElementById(id))return null;var a=A(),ov=document.createElement('div');ov.className='ov slide ptool '+(cls||'');ov.id=id;a.layer.appendChild(ov);
 var o={el:ov,draw:function(){var st=ov.scrollTop;ov.innerHTML='<div class="ovtop"><button class="x" data-act="back" aria-label="'+L().back+'">‹</button><h2>'+o.title()+'</h2></div>'+draw(o);ov.scrollTop=st},title:function(){return ''},close:null};
 a.navPush(function(){if(o.close)o.close();ov.remove();a.render()},'tool');return o;
}
/* ---------- week guide ---------- */
var WV=null;
function weekGuide(w0){
 var c=A().ctx();if(c.stage!=='preg')return;var st=S();WV={w:w0||c.week};
 var o=openOv('wkguide','wk',function(){return weekHtml(WV.w,c)});if(!o)return;o.title=function(){return L().tWeek};o.draw();WV.o=o;
 st.wkSeen[c.week]=1;A().save();
}
function weekHtml(w,c){
 var l=L(),D=A().D,sz=D.size[Math.max(4,Math.min(40,w))],W=WK()[Math.max(1,Math.min(42,w))],j=ja(),h='';
 h+='<div class="wknav"><button data-act="p_wk" data-v="-1" aria-label="-1" '+(w<=4?'disabled':'')+'>‹</button><div class="grow"><b>'+l.wkShort(w)+'</b><span>'+l.tri[D.tri(w)]+(w===c.week?' · '+(j?'今週':'this week'):'')+'</span></div><button data-act="p_wk" data-v="1" aria-label="+1" '+(w>=41?'disabled':'')+'>›</button></div>';
 h+='<div class="wkhero">'+produce(w,150)+'<p class="small">'+(sz?esc(l.sizeOf(j?sz[1]:sz[0].replace(/^an? /,''),sz[2],sz[3])):'')+'</p></div>';
 h+='<div class="wkrow">'+[4,8,12,16,20,24,28,32,36,40].map(function(x){return '<button data-act="p_wkgo" data-v="'+x+'" class="'+(Math.abs(x-w)<2&&w>=x?'on':'')+(x<=c.week?' past':'')+'">'+x+'</button>'}).join('')+'</div>';
 if(W){h+='<div class="card"><h3>👶 '+l.wBaby+'</h3><p>'+esc(j?W[3]:W[0])+'</p></div><div class="card"><h3>🤰 '+l.wBody+'</h3><p>'+esc(j?W[4]:W[1])+'</p></div><div class="card yl"><h3>💡 '+l.wTip+'</h3><p>'+esc(j?W[5]:W[2])+'</p></div>'}
 var tf=D.triFocus&&D.triFocus[D.tri(w)];if(tf)h+='<div class="card mn"><h3>🏃‍♀️ '+l.wFocus+'</h3><p>'+esc(tf[S().lang]||tf.en)+'</p>'+(w>=16?'<p class="small muted" style="margin-top:6px">'+esc(l.noSupine)+'</p>':'')+'</div>';
 var ms=LN().milestones.filter(function(m){return m[0]>=w&&m[0]<=w+8});
 h+='<div class="card"><h3>🩺 '+l.wCheck+'</h3><p class="small">'+esc(l.checkEvery(LN().checkEvery(w)))+'</p>'+(ms.length?'<p class="small" style="margin-top:8px"><b>'+l.wMiles+'</b></p><ul class="how">'+ms.map(function(m){return '<li><b>'+l.wkShort(m[0])+'</b> '+esc(j?m[2]:m[1])+'</li>'}).join('')+'</ul>':'')+'</div>';
 h+='<p class="disc">'+l.disc+'</p>';
 return h;
}
/* ---------- contraction timer ---------- */
var CTO=null,CTI=0;
function ctOpen(){var o=openOv('contr','ct',ctHtml);if(!o)return;o.title=function(){return L().ctT};o.close=function(){clearInterval(CTI);CTO=null};CTO=o;o.draw();CTI=setInterval(function(){if(S().ctOn&&CTO)CTO.draw()},1000)}
function mmss(ms){var s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+':'+pad(s%60)}
function hhmm(t){var d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())}
function ctStats(){var st=S(),now=Date.now(),list=st.contr.filter(function(x){return now-x.s<=3600e3});if(list.length<2)return null;
 var durs=list.map(function(x){return x.e-x.s}),ints=[];for(var i=1;i<list.length;i++)ints.push(list[i].s-list[i-1].s);
 var ad=durs.reduce(function(a,b){return a+b},0)/durs.length,ai=ints.reduce(function(a,b){return a+b},0)/ints.length,span=list[list.length-1].s-list[0].s;
 return {n:list.length,ad:ad,ai:ai,span:span,k511:ai<=330e3&&ad>=55e3&&span>=55*60e3&&list.length>=10}}
function ctHtml(){
 var l=L(),st=S(),on=st.ctOn,h='';
 h+='<button class="ctbtn '+(on?'on':'')+'" data-act="p_ct"><div><b>'+(on?mmss(Date.now()-on):'')+'</b><span>'+(on?l.ctStop:l.ctStart)+'</span></div></button>';
 if(on)h+='<p class="muted" style="text-align:center">'+l.ctRunning+'</p>';
 var s2=ctStats();
 if(s2){h+='<div class="card"><p><b>'+esc(l.ctStats(s2.n,mmss(s2.ad),mmss(s2.ai)))+'</b></p>';
  if(s2.k511)h+='<div class="rp warn"><b>📞</b>'+esc(l.ct511)+'</div>';else if(s2.ai<=11*60e3&&s2.n>=4)h+='<div class="rp warn">'+esc(l.ct10(Math.round(s2.ai/60e3)))+'</div>';h+='</div>'}
 var rows=st.contr.slice(-10).reverse();
 h+='<div class="card"><table class="cttab"><tr><th>'+l.ctAt+'</th><th>'+l.ctDur+'</th><th>'+l.ctInt+'</th></tr>'+(rows.length?rows.map(function(x,i){var all=st.contr,k=all.indexOf(x),prev=all[k-1];return '<tr><td>'+hhmm(x.s)+'</td><td>'+mmss(x.e-x.s)+'</td><td>'+(prev&&x.s-prev.s<3*3600e3?mmss(x.s-prev.s):'–')+'</td></tr>'}).join(''):'<tr><td colspan="3" class="muted small">'+l.ctNone+'</td></tr>')+'</table>'+(rows.length?'<button class="btn ghost sm" data-act="p_ctclr" style="margin-top:8px">'+l.ctClear+'</button>':'')+'</div>';
 h+='<div class="card red"><p class="small">🚨 '+esc(l.ctAlways)+'</p></div><button class="btn ghost" data-act="p_card" data-v="whencall">📞 '+esc(tx2(cardById('whencall'))[0])+'</button>';
 return h;
}
/* ---------- guided breathing ---------- */
var BR=null;
var BPAT={calm:[['in',4],['out',6]],sleep:[['in',4],['hold',7],['out',8]],box:[['in',4],['hold',4],['out',4],['hold',4]],wave:[['in',4],['out',8]]};
function brOpen(pat){var c=A().ctx();BR={pat:pat||(c.stage==='preg'&&c.week>=28?'wave':'calm'),min:3,run:false};var o=openOv('breathe','br',brHtml);if(!o)return;o.title=function(){return L().brT};o.close=function(){brStop();BR=null};BR.o=o;o.draw()}
function brHtml(){
 var l=L(),c=A().ctx(),h='';
 h+='<div class="seg four">'+[['calm',l.brCalm],['sleep',l.brSleep],['box',l.brBox],['wave',l.brWave]].map(function(o){return '<button data-act="p_brp" data-v="'+o[0]+'" class="'+(BR.pat===o[0]?'sel':'')+'">'+o[1]+'</button>'}).join('')+'</div>';
 h+='<div class="seg">'+[1,3,5].map(function(m){return '<button data-act="p_brm" data-v="'+m+'" class="'+(BR.min===m?'sel':'')+'">'+m+' '+l.min1+'</button>'}).join('')+'</div>';
 h+='<div class="brwrap"><div class="brc" id="brc"><span id="brt">'+BPAT[BR.pat].map(function(p){return p[1]}).join('-')+'</span></div></div><p class="brcue" id="brcue">'+(BR.done?esc(l.brDone):'')+'</p><p class="small muted" id="brleft" style="text-align:center"></p>';
 if(c.stage==='preg'&&BR.pat!=='calm'&&BR.pat!=='wave')h+='<p class="small muted" style="text-align:center">'+l.brNoHold+'</p>';
 h+='<button class="btn" data-act="p_brgo" id="brgo">'+(BR.run?l.pause:'▶ '+l.brStart)+'</button>';
 return h;
}
var BRT=0;
function brStop(){clearTimeout(BRT);if(BR)BR.run=false}
function brGo(){
 if(!BR)return;if(BR.run){brStop();BR.o.draw();return}
 BR.run=true;BR.done=false;BR.end=Date.now()+BR.min*60e3;BR.k=0;BR.o.draw();var a=A();
 function step(){if(!BR||!BR.run)return;var pt=BPAT[BR.pat],ph=pt[BR.k%pt.length],l=L(),el=document.getElementById('brc'),cue=document.getElementById('brcue'),t=document.getElementById('brt'),left=document.getElementById('brleft');
  if(Date.now()>=BR.end&&ph[0]==='in'&&BR.k>0){BR.run=false;BR.done=true;var st=S();st.mind=st.mind||[];st.mind.push({d:a.today(),t:Date.now(),min:BR.min,p:BR.pat});a.save();a.buzz([60,60,60]);if(st.sound)a.AU.beep('done');BR.o.draw();checkBadges();return}
  if(el){el.style.transitionDuration=ph[1]+'s';el.className='brc '+ph[0]}
  if(cue)cue.textContent=ph[0]==='in'?l.brIn:ph[0]==='out'?l.brOut:l.brHold;
  if(left)left.textContent=Math.max(0,Math.ceil((BR.end-Date.now())/1000))+' s';
  var n=ph[1];if(t){t.textContent=n;var iv=setInterval(function(){n--;if(n<=0||!BR||!BR.run){clearInterval(iv);return}t.textContent=n},1000)}
  a.buzz(ph[0]==='hold'?10:25);if(S().voice)a.say(cue?cue.textContent:'');
  BR.k++;BRT=setTimeout(step,ph[1]*1000)}
 setTimeout(step,250);
}
/* ---------- tummy-gap (diastasis) self-check ---------- */
var DR=null;
function drOpen(){DR={a:1,n:1,b:1,dome:false,soft:false};var o=openOv('drcheck','dr',drHtml);if(!o)return;o.title=function(){return L().drT};DR.o=o;o.draw()}
function tummySvg(){var f=function(n,y){var w=8+n*9;return '<rect x="'+(60-w/2)+'" y="'+(y-5)+'" width="'+w+'" height="10" rx="5" fill="#ff9aa6" opacity=".75"/><text x="'+(60+w/2+6)+'" y="'+(y+4)+'" font-size="10" font-weight="800" fill="#7a4a2b">'+n+'</text>'};
 return '<svg viewBox="0 0 120 130" class="tummy" aria-hidden="true"><path d="M30,8 C18,40 16,90 28,122 L92,122 C104,90 102,40 90,8z" fill="#ffe0c8" stroke="#3b2a22" stroke-width="2"/><path d="M60,10 V120" stroke="#e6b99a" stroke-width="2" stroke-dasharray="3 4"/><circle cx="60" cy="68" r="3" fill="#c98b6a"/>'+f(DR.a,44)+f(DR.n,68)+f(DR.b,92)+'</svg>'}
function drHtml(){
 var l=L(),c=A().ctx(),st=S(),h='';
 if(c.stage!=='pp')return '<div class="card yl"><p>'+esc(l.drPreg)+'</p></div>'+cardHtml(cardById('dr'));
 h+='<p class="muted">'+esc(l.drIntro)+'</p><ol class="how">'+l.drSteps.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ol>';
 h+='<div class="drgrid">'+tummySvg()+'<div class="grow">'+[['a',l.drAbove],['n',l.drAt],['b',l.drBelow]].map(function(o){return '<div class="drrow"><span>'+o[1]+'</span><div class="mini-step"><button data-act="p_drv" data-v="'+o[0]+'|-1" aria-label="-1">−</button><b>'+DR[o[0]]+'</b><button data-act="p_drv" data-v="'+o[0]+'|1" aria-label="+1">＋</button></div></div>'}).join('')+'<p class="small muted">'+l.fingers+'</p></div></div>';
 h+=[['dome',l.drDome],['soft',l.drSoft]].map(function(o){return '<div class="opt"><div class="grow"><b>'+o[1]+'</b></div><button class="tog '+(DR[o[0]]?'on':'')+'" data-act="p_drt" data-v="'+o[0]+'" role="switch" aria-checked="'+DR[o[0]]+'" aria-label="'+o[1]+'"></button></div>'}).join('');
 h+='<button class="btn" data-act="p_drsave" style="margin-top:12px">'+l.drSave+'</button>';
 if(st.dr.length){h+='<div class="card" style="margin-top:12px"><h3>'+l.drHist+'</h3>'+st.dr.slice(-6).reverse().map(function(r){var mx=Math.max(r.a,r.n,r.b);return '<div class="opt"><span class="grow">'+A().fmtDate(r.d)+'</span><b>'+r.a+' / '+r.n+' / '+r.b+'</b>'+(r.dome?'<span class="tag rd">⌒</span>':'')+'<span class="tag '+(mx>=2||r.dome?'rd':'mn')+'">'+(mx>=2||r.dome?'≥2':'✓')+'</span></div>'}).join('')+'</div>'}
 return h;
}
function drSave(){var a=A(),st=S(),l=L(),r={d:a.today(),a:DR.a,n:DR.n,b:DR.b,dome:DR.dome,soft:DR.soft};st.dr.push(r);var wide=Math.max(r.a,r.n,r.b)>=2||r.dome||r.soft;
 if(wide){st.pp.concerns=st.pp.concerns||{};st.pp.concerns.gap=true}a.save();a.navBack();setTimeout(function(){a.sheet('<h3>'+l.drT+'</h3><div class="rp '+(wide?'warn':'')+'">'+esc(wide?l.drWide:l.drOk)+'</div><button class="btn" data-act="close">'+l.ok+'</button>')},380)}
/* ---------- hospital bag ---------- */
function bagOpen(){var o=openOv('bag','bag',function(){var l=L(),st=S(),list=LN().bag[st.lang]||LN().bag.en,n=list.filter(function(r){return st.bag[r[0]]}).length;
  return '<div class="pbar big"><b style="width:'+Math.round(n/list.length*100)+'%"></b></div><p class="muted small" style="margin:6px 0">'+esc(l.bagSub(n,list.length))+'</p>'+list.map(function(r){var on=!!st.bag[r[0]];return '<button class="chk '+(on?'on':'')+'" data-act="p_bag" data-v="'+r[0]+'" role="checkbox" aria-checked="'+on+'"><span class="box">'+(on?'✓':'')+'</span><span class="grow">'+esc(r[1])+'</span></button>'}).join('')});
 if(!o)return;o.title=function(){return L().bagT};o.draw();PRO._bag=o}
/* ---------- learn ---------- */
function tx2(cd){return cd?(cd[S().lang]||cd.en):['','']}
function cardById(id){return LN().cards.filter(function(x){return x.id===id})[0]}
function stageCode(){var c=A().ctx();return c.stage==='ttc'?'t':c.stage==='preg'?'p':'pp'}
function cardFits(cd){var sc=stageCode(),s=cd.s;return sc==='pp'?s.indexOf('pp')>=0:sc==='p'?s.replace(/pp/g,'').indexOf('p')>=0:s.indexOf('t')>=0}
function cardHtml(cd){if(!cd)return '';var t=tx2(cd);return '<div class="card"><h3>'+cd.ic+' '+esc(t[0])+'</h3><ul class="how">'+t[1].map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul></div>'}
function learnOpen(){var o=openOv('learn','learn',function(){var st=S(),l=L(),list=LN().cards.slice().sort(function(a,b){return (cardFits(b)?1:0)-(cardFits(a)?1:0)});
  return '<div class="lgrid">'+list.map(function(cd){var t=tx2(cd),rd=st.read&&st.read[cd.id];return '<button class="lcard '+(cardFits(cd)?'':'dim')+'" data-act="p_card" data-v="'+cd.id+'"><span class="ic">'+cd.ic+'</span><b>'+esc(t[0])+'</b>'+(rd?'<span class="tag mn">✓ '+l.read+'</span>':'')+'</button>'}).join('')+'</div><p class="disc">'+l.disc+'</p>'});
 if(!o)return;o.title=function(){return L().learnT};o.draw();PRO._learn=o}
function cardOpen(id){var a=A(),st=S(),cd=cardById(id);if(!cd)return;st.read=st.read||{};st.read[id]=1;a.save();a.sheet(cardHtml(cd).replace('<div class="card">','<div>')+'<button class="btn" data-act="close" style="margin-top:10px">'+L().ok+'</button>');if(PRO._learn&&document.getElementById('learn'))PRO._learn.draw();checkBadges()}
/* ---------- badges & history ---------- */
function earned(){var a=A(),st=S(),e={},n=st.done.length,m=a.totalMin(),stk=a.streak(),bestStk=Math.max(stk,st.bestStreak||0);st.bestStreak=bestStk;
 if(n>=1)e.first=1;if(bestStk>=3)e.s3=1;if(bestStk>=7)e.s7=1;if(bestStk>=14)e.s14=1;if(n>=10)e.n10=1;if(n>=25)e.n25=1;if(n>=50)e.n50=1;if(m>=100)e.m100=1;if(m>=500)e.m500=1;
 if((st.mind||[]).length||st.done.some(function(d){return d.sid==='calm'||d.sid==='sleep'}))e.breath=1;
 if(st.done.filter(function(d){return d.sid==='pf'}).length>=7)e.pf7=1;if(st.done.some(function(d){return d.sid==='labour'}))e.labour=1;if(st.done.some(function(d){return d.kind==='rehab'&&d.lv>=2}))e.rehab=1;
 if(st.kicks.length>=5)e.kick5=1;if((st.bath.stars||0)>=3)e.bath3=1;if(st.custom.length)e.custom=1;if(Object.keys(st.read||{}).length>=5)e.learn5=1;if(st.fb.length)e.fb=1;return e}
function checkBadges(){var a=A(),st=S(),e=earned(),nw=[];Object.keys(e).forEach(function(k){if(!st.badges[k]){st.badges[k]=a.today();nw.push(k)}});if(nw.length){a.save();var b=LN().badges.filter(function(x){return x[0]===nw[0]})[0];if(b){setTimeout(function(){a.toast(b[1]+' '+L().badgeNew(ja()?b[3]:b[2]));if(st.sound)a.AU.beep('star');a.buzz([30,40,30])},900)}}return nw}
PRO.checkBadges=checkBadges;
PRO.badgesCard=function(){var st=S(),l=L(),j=ja();checkBadges();var got=LN().badges.filter(function(b){return st.badges[b[0]]}).length;
 return '<div class="card"><div class="row"><h3 class="grow">🏅 '+l.badgesT+'</h3><span class="tm">'+got+' / '+LN().badges.length+'</span></div><div class="badges">'+LN().badges.map(function(b){var on=!!st.badges[b[0]];return '<div class="badge '+(on?'on':'')+'" title="'+esc(j?b[3]:b[2])+'"><span>'+b[1]+'</span><small>'+esc(j?b[3]:b[2])+'</small></div>'}).join('')+'</div></div>'};
PRO.historyCard=function(){var a=A(),st=S(),l=L(),list=st.done.map(function(d,k){return Object.assign({k:k},d)}).concat(a.calmList()).sort(function(x,y){return (x.t||0)-(y.t||0)}).slice(-12).reverse();
 return '<div class="card"><h3>🗒 '+l.histT+'</h3>'+(list.length?list.map(function(d){var cm=d.calm||a.isCalm(d),k=d.k;return '<button class="hist'+(cm?' calm':'')+'" '+(d.calm?'data-act="p_breath"':'data-act="p_hist" data-v="'+k+'"')+'><span class="grow"><b>'+esc(d.title||l['kind_'+(d.kind||(d.easy?'easy':'daily'))]||l.kind_daily)+'</b><small>'+a.fmtDate(d.d)+' · '+Math.max(1,Math.round((d.secs||0)/60))+' '+l.minutes+(d.ids&&d.ids.length?' · '+d.ids.length+' '+l.moves:'')+'</small></span>'+(cm?'<span class="tag lv">🌙 '+l.calmTag+'</span>':'')+(d.e?'<span class="tag '+(d.e==='hard'?'rd':d.e==='easy'?'yl':'mn')+'">'+(d.e==='hard'?l.fbHard:d.e==='easy'?l.fbEasy:l.fbOk)+'</span>':'')+'<span class="chev">›</span></button>'}).join(''):'<p class="muted">'+l.noHist+'</p>')+'</div>'};
function histOpen(k){var a=A(),d=S().done[+k],l=L();if(!d)return;var X=a.X;
 a.sheet('<div class="row"><h3 class="grow">'+esc(d.title||l['kind_'+(d.kind||'daily')]||'')+'</h3><button class="x" data-act="close">✕</button></div><p class="muted small">'+a.fmtDate(d.d)+' · '+Math.max(1,Math.round((d.secs||0)/60))+' '+l.minutes+'</p><ul class="plan">'+(d.ids||[]).filter(function(id){return X[id]}).map(function(id){var x=X[id];return '<li data-act="ex" data-id="'+id+'"><div class="th">'+a.thumbOf(x)+'</div><div class="grow"><div class="nm">'+esc(a.tx(x).n)+'</div><div>'+a.catTag(x)+'</div></div></li>'}).join('')+'</ul>')}
/* ---------- Today hooks ---------- */
PRO.toolsRow=function(c){var l=L(),t=[];
 if(c.stage==='preg')t.push(['p_week','📅',l.tWeek]);
 if(c.stage==='preg'&&c.week>=20)t.push(['p_contr','⏱',l.tContr]);
 if(c.stage==='preg'&&c.week>=24)t.push(['kick','👣',l.tKick]);
 t.push(['p_breath','🌬',l.tBreath]);
 if(c.stage==='pp')t.push(['p_dr','🫃',l.tDR]);
 if(c.stage==='preg'&&c.week>=20)t.push(['p_bagopen','🎒',l.tBag]);
 t.push(['p_learn','📚',l.tLearn]);
 return '<div class="toolrow" role="list">'+t.map(function(x){return '<button data-act="'+x[0]+'" role="listitem"><span>'+x[1]+'</span><small>'+esc(x[2])+'</small></button>'}).join('')+'</div>'};
PRO.weekCard=function(c){if(c.stage!=='preg')return '';var l=L(),D=A().D,W=WK()[c.week],sz=D.size[Math.max(4,Math.min(40,c.week))],left=A().daysBetween(A().today(),c.due),j=ja();
 return '<button class="card wkcard" data-act="p_week"><div class="wkart">'+produce(c.week,96)+'</div><div class="grow"><div class="eyebrow">'+l.thisWeek+' · '+esc(l.daysToGo(left))+'</div><b>'+(sz?esc(l.sizeOf(j?sz[1]:sz[0].replace(/^an? /,''),sz[2],sz[3])):'')+'</b><p class="small muted">'+esc(W?(j?W[3]:W[0]):'')+'</p><span class="lnk">'+l.openGuide+' ›</span></div></button>'};
/* ---------- events ---------- */
PRO.act=function(a,v,b){var api=A(),st=S();
 switch(a){
  case 'p_week':weekGuide();return true;
  case 'p_wk':if(WV){WV.w=Math.max(4,Math.min(41,WV.w+(+v)));WV.o.draw()}return true;
  case 'p_wkgo':if(WV){WV.w=+v;WV.o.draw()}return true;
  case 'p_contr':ctOpen();return true;
  case 'p_ct':if(st.ctOn){st.contr.push({s:st.ctOn,e:Date.now()});if(st.contr.length>200)st.contr=st.contr.slice(-200);st.ctOn=null;api.buzz(30)}else{st.ctOn=Date.now();api.buzz([40,40,40])}api.save();if(CTO)CTO.draw();return true;
  case 'p_ctclr':api.sheet('<h3>'+L().ctClear+'</h3><p class="muted">'+L().ctClearQ+'</p><div class="row" style="margin-top:12px"><button class="btn ghost" data-act="close">'+L().no+'</button><button class="btn" data-act="p_ctclr2">'+L().yes+'</button></div>');return true;
  case 'p_ctclr2':st.contr=[];st.ctOn=null;api.save();api.closeTop();if(CTO)CTO.draw();return true;
  case 'p_breath':brOpen();return true;
  case 'p_brp':if(BR&&!BR.run){BR.pat=v;BR.done=false;BR.o.draw()}return true;
  case 'p_brm':if(BR&&!BR.run){BR.min=+v;BR.o.draw()}return true;
  case 'p_brgo':brGo();return true;
  case 'p_dr':drOpen();return true;
  case 'p_drv':if(DR){var pr=v.split('|');DR[pr[0]]=Math.max(0,Math.min(6,DR[pr[0]]+(+pr[1])));DR.o.draw()}return true;
  case 'p_drt':if(DR){DR[v]=!DR[v];DR.o.draw()}return true;
  case 'p_drsave':if(DR)drSave();return true;
  case 'p_bagopen':bagOpen();return true;
  case 'p_bag':st.bag[v]=!st.bag[v];api.save();if(PRO._bag)PRO._bag.draw();return true;
  case 'p_learn':learnOpen();return true;
  case 'p_card':cardOpen(v);return true;
  case 'p_hist':histOpen(v);return true;
 }
 return false;
};
PRO.after=function(kind,rec){checkBadges()};
})();
