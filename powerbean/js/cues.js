/* Power Bean Fitness v2.2: motion cues + board-setup diagrams + variation badges for every demo (original SVG). */
(function(){
"use strict";
if(!window.PB_BEAN||!window.PB_DATA)return;
var G=152,AR='#ff5a3c',BL='#3b8db0',DOW='#a8703a',DOWD='#6b3f2a',BIR='#e9c992',BIRD='#c99c5e',GRIP='#26262c',INK='#2b2118';
var X=PB_DATA.X;Object.keys(X).forEach(function(id){if(X[id].demo)X[id].demo._id=id});
function r1(v){return Math.round(v*10)/10}
function ar(d,o){o=o||{};return '<path d="'+d+'" fill="none" stroke="'+(o.c||AR)+'" stroke-width="'+(o.w||3)+'" stroke-linecap="round"'+(o.dash?' stroke-dasharray="'+o.dash+'"':'')+(o.two?' marker-start="url(#bah)"':'')+(o.none?'':' marker-end="url(#bah)"')+'/>'}
function bxOf(sp){var v=sp.v||'front',st=sp.st||'single';return v==='side'?(st==='seated'?132:st==='splitB'?150:120):(st==='double'?104:112)}
/* motion arrows in figure space (mirrored with the figure) */
function motion(sp){
 var v=sp.v||'front',st=sp.st||'single',k=sp.k||'hold',p=sp.p||{},bx=bxOf(sp),d=sp.d,s='';
 var y0=G+8,y1=G+15;
 if(sp.lvl)return '<path d="M'+(bx-30)+','+(G-17)+' h60" stroke="'+BL+'" stroke-width="2" stroke-dasharray="4 3"/>'+'<path d="M'+(bx-34)+','+(G-22)+' v10 M'+(bx+34)+','+(G-22)+' v10" stroke="'+BL+'" stroke-width="2.4" stroke-linecap="round"/>';
 var mo=sp.mo;
 if(mo==='alt')return ar('M'+(bx-12)+','+(G+4)+' v10',{w:2.6})+ar('M'+(bx+12)+','+(G+4)+' v10',{w:2.6,c:BL})+num(bx-20,G+13,'1')+num(bx+20,G+13,'2');
 if(mo==='wave')return ar('M'+(bx-28)+','+(G+10)+' q7,-7 14,0 t14,0 t14,0 t14,0',{w:2.6});
 if(mo==='stop')return ar('M'+(bx-26)+','+(G+8)+' Q'+bx+','+(G+17)+' '+(bx+26)+','+(G+8),{two:1})+'<rect x="'+(bx-5)+'" y="'+(G+6)+'" width="10" height="10" rx="2" fill="#e53950"/>';
 if(mo==='seq')return ar('M'+(bx-26)+','+(G+8)+' Q'+bx+','+(G+17)+' '+(bx+26)+','+(G+8),{two:1})+pause(bx-30,G+1)+pause(bx+30,G+1);
 if(mo==='corners')return [[-14,-1],[14,-1],[-14,1],[14,1]].map(function(q,i){return '<circle cx="'+(bx+q[0])+'" cy="'+(G+(q[1]<0?6:15))+'" r="3.4" fill="'+(i%2?BL:AR)+'"/>'}).join('')+'<path d="M'+(bx-14)+','+(G+6)+' L'+(bx+14)+','+(G+6)+' L'+(bx+14)+','+(G+15)+' L'+(bx-14)+','+(G+15)+' Z" fill="none" stroke="'+BL+'" stroke-width="1.4" stroke-dasharray="3 2"/>';
 if(mo==='press')return ar('M'+(bx-22)+','+(G-34)+' v14',{w:2.8})+ar('M'+(bx-2)+','+(G+8)+' Q'+(bx+12)+','+(G+17)+' '+(bx+26)+','+(G+8));
 if(mo==='fwdhop')return ar('M'+(bx-40)+','+(G-6)+' Q'+(bx-14)+','+(G-40)+' '+(bx+8)+','+(G-14));
 if(mo==='knee')return ar('M'+(bx+10)+','+(G-40)+' q14,-6 12,-24',{c:BL})+ar('M'+(bx-48)+','+(G+10)+' h36');
 if(mo==='taps')return ar('M'+(bx+4)+','+(G-40)+' v14',{w:2.6})+ar('M'+(bx+16)+','+(G-40)+' v14',{w:2.6,c:BL});
 if(sp._hold){var aL=v==='side'?bx-24:bx-24,aR2=bx+26;return ar('M'+aL+','+(G+8)+' Q'+((aL+aR2)/2)+','+(G+17)+' '+aR2+','+(G+8),{two:1,c:BL,dash:'4 3',w:2.4})}
 var arc=function(a,b,o){return ar('M'+a+','+y0+' Q'+((a+b)/2)+','+(y0+9)+' '+b+','+y0,o)};
 var L=v==='side'?bx-24:bx-26,R=v==='side'?bx+26:bx+26;
 if(st==='seated'&&v==='side'){L=bx-24;R=bx+24}
 if(!d&&/tilt|edge|slow|scissor|clock|circle|circ2|lock/.test(k)){ // floor/seated: arrow around the foot instead
  var fx=v==='side'?bx+4:bx;
  if(k==='circle'||k==='circ2'||k==='clock')return ar('M'+(fx-12)+','+(G+11)+' a12,5 0 1,0 6,-5',{w:2.6})+(k==='clock'?dots(fx,G+10,12,5):'');
  return arc(fx-20,fx+20,{two:1,w:2.6,dash:k==='slow'?'4 4':0});
 }
 switch(k){
  case 'tilt':case 'krock':return arc(L,R,{two:1});
  case 'slow':return arc(L,R,{two:1,dash:'5 4'});
  case 'edge':var a=(p.a||13);return a>0?arc(bx-2,R):arc(bx+2,L);
  case 'scissor':var h1=v==='side'?bx-14:bx-12,h2=v==='side'?bx+12:bx+12;return ar('M'+h1+','+(G+6)+' v10',{two:1,w:2.6})+ar('M'+h2+','+(G+16)+' v-10',{two:1,w:2.6,c:BL});
  case 'lockH':return arc(v==='side'?bx-2:bx-2,R,{two:1})+lock(v==='side'?bx-16:bx-20,G+10);
  case 'lockF':return arc(L,v==='side'?bx-4:bx+2,{two:1})+lock(v==='side'?bx+14:bx+20,G+10);
  case 'clock':return ar('M'+(bx-11)+','+(G+11)+' a12,5 0 1,0 6,-5',{w:2.6})+dots(bx,G+10,12,5);
  case 'circle':case 'circ2':return ar('M'+(bx-11)+','+(G+11)+' a12,5 0 1,0 6,-5',{w:2.6});
  case 'raise':case 'rhold':var rx=v==='side'?bx-32:(st==='seated'?bx-24:bx-30),ry=v==='side'?G-14:G-20;if(st==='seated'&&v==='side'){rx=bx-26;ry=G-10}
   return ar('M'+rx+','+ry+' v-24')+(k==='rhold'?'<path d="M'+(rx+7)+','+(ry-26)+' v9 M'+(rx+12)+','+(ry-26)+' v9" stroke="'+BL+'" stroke-width="2.6" stroke-linecap="round"/>':'');
  case 'ecc':var ex=v==='side'?bx-34:bx-30;return ar('M'+ex+','+(G-14)+' v-18')+ar('M'+(ex-9)+','+(G-40)+' v26',{c:BL,dash:'3 3'});
  case 'toe':var tx=v==='side'?bx+34:bx+20,ty=v==='side'?G-(d?18:6):G-14;if(st==='seated'&&v==='side'){tx=bx+30;ty=G-(d?20:8)}
   return ar('M'+tx+','+ty+' q6,-8 0,-20');
  case 'squat':case 'split':case 'pistol':var sx=v==='side'?bx-56:bx-44;if(st==='split'){sx=bx-74}if(st==='lungeF'||st==='lungeR'){sx=bx+34}return ar('M'+sx+','+(G-92)+' v26',{two:1});
  case 'hop':var hx=v==='side'?bx-46:bx-40;return ar('M'+hx+','+(G-40)+' v-26',{two:1})+'<path d="M'+(bx-6)+','+(G+6)+' h-10 M'+(bx+12)+','+(G+6)+' h10" stroke="'+BL+'" stroke-width="2.4" stroke-linecap="round"/>';
  case 'step':return st==='stepup'&&/lat|Sideways/.test(sp._id||'')?ar('M'+(bx-46)+','+(G+10)+' h34'):ar('M'+(bx-48)+','+(G+10)+' h36');
  case 'lunge':return st==='lungeR'?ar('M'+(bx-14)+','+(G+10)+' h-40'):ar('M'+(bx-50)+','+(G+10)+' h40');
  case 'hip':return ar('M'+(bx-40)+','+(G-80)+' v-14',{two:1});
  case 'free':return v==='side'?ar('M'+(bx+30)+','+(G-36)+' q10,-8 4,-20',{c:BL}):ar('M'+(bx+52)+','+(G-20)+' v-20',{c:BL});
  case 'stretch':return '';
 }
 return '';
}
function dots(cx,cy,rx,ry){return [[0,-ry],[rx,0],[0,ry],[-rx,0]].map(function(q){return '<circle cx="'+(cx+q[0])+'" cy="'+(cy+q[1])+'" r="1.8" fill="'+BL+'"/>'}).join('')}
function num(x,y,t){return '<text x="'+x+'" y="'+(y+3.5)+'" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" font-weight="800" fill="'+INK+'">'+t+'</text>'}
function pause(x,y){return '<path d="M'+(x-2.5)+','+y+' v8 M'+(x+2.5)+','+y+' v8" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/>'}
function lock(x,y){return '<g transform="translate('+x+','+y+')"><path d="M-3,-1 v-3 a3,3 0 0,1 6,0 v3" fill="none" stroke="'+INK+'" stroke-width="1.6"/><rect x="-4.5" y="-1" width="9" height="7" rx="1.5" fill="'+INK+'"/></g>'}
/* board-setup diagram, top-down, toes up. strip codes: L lengthwise, C crosswise, E locked (2 edge strips), B big-toe edge, O off-centre, D diagonal */
var SET={len:'LL',cross:'CC',mix:'LC',mix2:'CL',ff:'LE',rf:'EL',med:'BL',off:'OL',dgh:'LD',dgf:'DL',mixF:'CL',mixH:'LC'};
function strip(t,x0,y0,w,h){var cx=x0+w/2,cy=y0+h/2,S=function(x1,y1,x2,y2){return '<line x1="'+r1(x1)+'" y1="'+r1(y1)+'" x2="'+r1(x2)+'" y2="'+r1(y2)+'" stroke="#1d1d22" stroke-width="5" stroke-linecap="round"/><line x1="'+r1(x1)+'" y1="'+r1(y1)+'" x2="'+r1(x2)+'" y2="'+r1(y2)+'" stroke="#c98b52" stroke-width="3" stroke-linecap="round"/>'};
 if(t==='L')return S(cx,y0+3,cx,y0+h-3);if(t==='C')return S(x0+3,cy,x0+w-3,cy);
 if(t==='E')return S(x0+3,y0+3,x0+3,y0+h-3)+S(x0+w-3,y0+3,x0+w-3,y0+h-3);
 if(t==='B')return S(x0+4,y0+3,x0+4,y0+h-3);if(t==='O')return S(cx+4,y0+3,cx+4,y0+h-3);
 if(t==='D')return S(cx-4,y0+h-3,cx+4,y0+3);return ''}
function tiltMark(t,x,y){ // tiny arrows showing which way a plate can move
 if(t==='E')return lock(x,y-2);
 if(t==='C')return ar('M'+x+','+(y-6)+' v8',{two:1,w:1.8,c:AR});
 return ar('M'+(x-5)+','+y+' h10',{two:1,w:1.8,c:AR});}
function setupBadge(d){var c=SET[d];if(!c)return '';
 var s='<rect x="0" y="0" width="38" height="48" rx="9" fill="#fff" stroke="#f0d6bf" stroke-width="1.5"/>';
 s+='<rect x="7" y="5" width="18" height="20" rx="7" fill="#3a3a44" stroke="#1d1d22" stroke-width="1.4"/>'+strip(c[0],7,5,18,20);
 s+='<rect x="8.5" y="27.5" width="15" height="16" rx="6" fill="#3a3a44" stroke="#1d1d22" stroke-width="1.4"/>'+strip(c[1],8.5,27.5,15,16);
 s+=tiltMark(c[0],31,15)+tiltMark(c[1],31,36);
 return s}
/* variation badge (not mirrored) */
function varIcon(sp){var c=sp.cap?sp.cap[0]:'';
 var T=function(t,fs){return '<text y="'+(fs?fs/3:3.5)+'" text-anchor="middle" font-family="system-ui,sans-serif" font-size="'+(fs||10)+'" font-weight="800" fill="'+BL+'">'+t+'</text>'};
 if(sp.fl==='hold')return '<circle r="7.5" fill="#fff" stroke="'+INK+'" stroke-width="2"/><path d="M0,-3.5 V0 L2.5,2" fill="none" stroke="'+AR+'" stroke-width="2" stroke-linecap="round"/><path d="M-2,-10 h4" stroke="'+INK+'" stroke-width="2" stroke-linecap="round"/>';
 if(sp.fl==='fast')return '<path d="M-7,-5 L-1,0 L-7,5 M0,-5 L6,0 L0,5" fill="none" stroke="'+AR+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
 if(sp.fl==='bent')return '<path d="M-3,-9 L4,0 L-3,9" fill="none" stroke="#4f6b17" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-3,-9 L4,0 L-3,9" fill="none" stroke="#8db236" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
 if(sp.fl==='straight')return '<path d="M0,-9 V9" stroke="#4f6b17" stroke-width="5" stroke-linecap="round"/><path d="M0,-9 V9" stroke="#8db236" stroke-width="2.6" stroke-linecap="round"/>';
 if(sp.fl==='abc')return T('ABC',8.5);
 if(sp.fl==='side')return ar('M-8,0 h14',{w:2.4,c:BL})+'<path d="M-8,-6 v12" stroke="'+INK+'" stroke-width="2"/>';
 if(sp.fl==='sit')return '<path d="M-5,-7 v8 h9 v6 M4,1 v6" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
 if(/Floss band/.test(c))return '<rect x="-8" y="-5" width="16" height="10" rx="3" fill="#5fb3d9" stroke="#245b78" stroke-width="1.5"/><path d="M-4,-5 v10 M0,-5 v10 M4,-5 v10" stroke="#245b78" stroke-width="1"/>';
 if(/towel/.test(c))return '<path d="M-8,-4 q4,-3 8,0 t8,0 v8 q-4,-3 -8,0 t-8,0 z" fill="#f2a7b8" stroke="#a3172b" stroke-width="1.3"/>';
 if(/step edge/.test(c))return '<path d="M-9,6 h8 v-8 h10" fill="none" stroke="#7a6550" stroke-width="3" stroke-linejoin="round"/>';
 if(/ball/i.test(c))return '<circle r="6.5" fill="#ff9f4a" stroke="#b2441b" stroke-width="2"/>';
 if(sp.eyes==='closed')return '<path d="M-7,-1 q7,7 14,0" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/><path d="M-5,3 l-2,3 M0,5 v3.5 M5,3 l2,3" stroke="'+INK+'" stroke-width="1.8" stroke-linecap="round"/>';
 if(sp.head==='turn')return '<circle r="4.5" fill="#9cc23e" stroke="#4f6b17" stroke-width="1.5"/>'+ar('M-7,0 h-3',{w:2,c:BL})+ar('M7,0 h3',{w:2,c:BL});
 if(sp.head==='nod')return '<circle r="4.5" fill="#9cc23e" stroke="#4f6b17" stroke-width="1.5"/>'+ar('M0,-7 v-2',{w:2,c:BL})+ar('M0,7 v2',{w:2,c:BL});
 if(sp.ball)return '<circle r="7" fill="#ff9f4a" stroke="#b2441b" stroke-width="2"/><path d="M-6,-3 q6,4 12,0 M-6,3 q6,-4 12,0" fill="none" stroke="#b2441b" stroke-width="1.2"/>';
 if(sp.tgt)return '<circle r="8" fill="#fff" stroke="'+BL+'" stroke-width="2"/><circle r="4.5" fill="none" stroke="'+BL+'" stroke-width="2"/><circle r="1.6" fill="'+BL+'"/>';
 if(/Count/.test(c))return '<text y="3.5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" font-weight="800" fill="'+BL+'">123</text>';
 if(/folded/.test(c))return '<path d="M-7,-5 L7,5 M-7,5 L7,-5" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/>';
 if(/table/.test(c))return '<rect x="-8" y="-5" width="16" height="3.5" rx="1.5" fill="#c98b52" stroke="#7a4a2b" stroke-width="1.2"/><path d="M-6,-1.5 v8 M6,-1.5 v8" stroke="#7a4a2b" stroke-width="2"/>';
 return ''}
function cues(sp,o){
 var s='',mir=o.mirror;
 var m=motion(sp);if(m)s+='<g class="cue"'+(mir?' transform="translate(240,0) scale(-1,1)"':'')+'>'+m+'</g>';
 var bxR=mir?40:164,y=sp.k==='plane'?6:30;
 if(sp.d&&SET[sp.d]){s+='<g class="setup" transform="translate('+bxR+','+y+')"><g'+(mir?' transform="translate(38,0) scale(-1,1)"':'')+'>'+setupBadge(sp.d)+'</g></g>';y+=54}
 var vi=varIcon(sp);if(vi)s+='<g class="vbadge" transform="translate('+(bxR+19)+','+(y+15)+')"><circle r="14" fill="#fff" stroke="#f0d6bf" stroke-width="1.5"/>'+vi+'</g>';
 return s}
var OV={
 boardbal:{lvl:1,fp:'knee'},rockfb:{fp:'knee'},invhold:{fp:'knee',still:.5},reach:{still:.5},
 sq_wall1:{guide:'<rect x="80" y="18" width="82" height="134" rx="8" fill="#dfe6ee" stroke="#c3cfdc" stroke-width="2"/>'},
 lg_rev:{st:'lungeR'},hp_fwd:{p:{dx:26},mo:'fwdhop'},mb_pump:{fl:'fast'},seatrock:{still:.8},
 se_stretch:{fl:'hold'},sq_hold:{fl:'hold'},ss_iso:{fl:'hold'},tibhold:{fl:'hold'},isohold:{fl:'hold'},cr_hold:{fl:'hold'},
 cr_solhold:{fl:'hold',stillK:{k:'raise',p:{a:18,bent:1},still:.5}},
 cs_gas:{cap:['Back heel down · toes tipped up','うしろのかかとを下げ、つま先を上げる']},
 sp_alt:{mo:'alt'},sp_wave:{mo:'wave'},ct_stop:{mo:'stop'},ie_seq:{mo:'seq'},eg_4:{mo:'corners'},ie_ev1:{mo:'press'},
 se_alpha:{fl:'abc'},st_drive:{mo:'knee',still:.55},st_taps:{mo:'taps',still:.2},st_lat:{fl:'side',still:.45},st_up:{still:.5},
 xs_fig4:{fl:'sit'},soleus:{fl:'bent'},calfwall:{fl:'straight'},
 sq_wallraise:{guide:'<rect x="72" y="18" width="86" height="134" rx="8" fill="#dfe6ee" stroke="#c3cfdc" stroke-width="2"/>'}
};
function tweak(sp,o){var id=sp._id||'',c=sp.cap?sp.cap[0]:'',q={},k;for(k in sp)q[k]=sp[k];var v=sp.v||'front',ov=OV[id];if(ov)for(k in ov)if(k!=='stillK')q[k]=ov[k];if(ov&&ov.stillK&&o.still)for(k in ov.stillK)q[k]=ov.stillK[k];c=q.cap?q.cap[0]:'';
 if((sp.st||'single')==='single'&&(sp.k||'hold')==='hold'&&!sp.fp){
  if(sp.eyes==='closed')q.fp='low';else if(sp.head==='turn')q.fp=v==='side'?'front':'side';else if(sp.head==='nod')q.fp='knee';
  else if(sp.ball)q.fp=v==='side'?'knee':'cross';else if(/Count/.test(c))q.fp=v==='side'?'front':'side';else if(/folded/.test(c))q.fp='knee';}
 if(o.still&&sp.d&&(sp.k||'hold')==='hold'&&!q.lvl){q.k='tilt';q.p={a:7};q.still=.25;q._hold=1}
 return q}
var orig=PB_BEAN.render;
PB_BEAN.render=function(sp,o){o=o||{};if(!o.plain)sp=tweak(sp,o);var svg=orig(sp,o);if(o.plain)return svg;var c=cues(sp,o);return c?svg.replace(/<\/svg>$/,c+'</svg>'):svg};
PB_BEAN.cues=cues;
})();
