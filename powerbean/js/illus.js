/* Power Bean Fitness: original SVG foot / leg / board illustrations (no third-party art) */
(function(){
"use strict";
var SK='#f6c9a6',SKD='#e7a983',OL='#6b3f2a',BIR='#e9c992',BIRD='#c99c5e',GRIP='#26262c',DOW='#a8703a',ROPE='#d6a537',AR='#ff5a3c',FL='#d9e2ec';
var DUR={};
function sv(inner,extra){return '<svg class="ill" viewBox="0 0 240 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">'+
 '<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="'+AR+'"/></marker></defs>'+
 '<rect x="0" y="0" width="240" height="170" rx="18" fill="#fff7ee"/>'+inner+(extra||'')+'</svg>'}
function floor(y){return '<rect x="0" y="'+y+'" width="240" height="'+(170-y)+'" fill="'+FL+'"/><line x1="0" y1="'+y+'" x2="240" y2="'+y+'" stroke="#b7c4d2" stroke-width="2"/>'}
function anim(attr,vals,dur,kt,extra){return '<animateTransform attributeName="transform" type="'+attr+'" values="'+vals+'" dur="'+dur+'s" repeatCount="indefinite"'+(kt?' keyTimes="'+kt+'"':'')+' calcMode="spline" keySplines="'+splines(vals)+'" '+(extra||'')+'/>'}
function splines(vals){var n=vals.split(';').length-1,a=[];for(var i=0;i<n;i++)a.push('.45 0 .55 1');return a.join(';')}
function morph(vals,dur,kt){return '<animate attributeName="d" values="'+vals+'" dur="'+dur+'s" repeatCount="indefinite"'+(kt?' keyTimes="'+kt+'"':'')+' calcMode="spline" keySplines="'+splines(vals)+'"/>'}
function arrow(d,anim){return '<path d="'+d+'" fill="none" stroke="'+AR+'" stroke-width="4" stroke-linecap="round" marker-end="url(#ah)" opacity=".95">'+(anim||'')+'</path>'}
function lbl(x,y,t,anchor){return '<text x="'+x+'" y="'+y+'" font-size="11" font-weight="800" fill="#7a4a2b" text-anchor="'+(anchor||'middle')+'" font-family="system-ui,sans-serif">'+t+'</text>'}

/* ---------- side view parts (foot faces right, sole at y=0 local, ball of foot at x=0) ---------- */
// leg+heel+midfoot (rotates around the ball for heel raises)
var SIDE_LEG='M-62,-150 L-30,-150 C-28,-118 -36,-92 -33,-66 C-31,-52 -26,-46 -12,-40 C4,-34 10,-26 12,-16 C13,-8 10,0 4,0 L-58,0 C-74,0 -78,-14 -72,-28 C-66,-44 -62,-62 -66,-86 C-72,-112 -74,-134 -62,-150 Z';
var SIDE_TOES='M-6,-20 C10,-26 26,-20 34,-12 C40,-6 38,0 30,0 L-6,0 Z';
var SIDE_ARCH='M-58,0 C-46,-1 -30,-1 -14,0';
function sideFoot(heelAnim,toeAnim,extra){
 return '<g>'+'<g>'+(toeAnim||'')+'<path d="'+SIDE_TOES+'" fill="'+SK+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/>'+
  '<path d="M24,-13 C27,-10 28,-6 27,-2 M14,-16 C17,-12 18,-6 17,-1" fill="none" stroke="'+OL+'" stroke-width="2" stroke-linecap="round"/></g>'+
  '<g>'+(heelAnim||'')+
  '<path d="'+SIDE_LEG+'" fill="'+SK+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/>'+
  '<path d="M2,-22 C6,-16 8,-8 6,-2" fill="none" stroke="'+SK+'" stroke-width="5"/>'+
  '<path d="M-58,-38 C-50,-30 -40,-28 -30,-30" fill="none" stroke="'+SKD+'" stroke-width="3" stroke-linecap="round"/>'+
  '<circle cx="-44" cy="-36" r="5" fill="'+SKD+'"/>'+(extra||'')+'</g></g>';
}
/* side board: forefoot plate (long) + heel plate (short), dowels shown in side view */
function sideBoard(dowel,tilt){
 // local: top surface at y=0, spans heel plate x -80..-40, gap, fore plate -34..60
 var s='';
 if(dowel==='len'){s+='<rect x="-78" y="10" width="36" height="9" rx="4.5" fill="'+DOW+'" stroke="'+OL+'" stroke-width="2"/><rect x="-30" y="10" width="86" height="9" rx="4.5" fill="'+DOW+'" stroke="'+OL+'" stroke-width="2"/>'}
 else {s+='<circle cx="-60" cy="15" r="7" fill="'+DOW+'" stroke="'+OL+'" stroke-width="2"/><circle cx="13" cy="15" r="7" fill="'+DOW+'" stroke="'+OL+'" stroke-width="2"/>'}
 s+='<rect x="-82" y="0" width="44" height="10" rx="4" fill="'+BIR+'" stroke="'+BIRD+'" stroke-width="2"/><rect x="-82" y="-3" width="44" height="4" rx="2" fill="'+GRIP+'"/>';
 s+='<rect x="-34" y="0" width="94" height="10" rx="4" fill="'+BIR+'" stroke="'+BIRD+'" stroke-width="2"/><rect x="-34" y="-3" width="94" height="4" rx="2" fill="'+GRIP+'"/>';
 s+='<path d="M-39,4 C-37,8 -35,8 -33,4" fill="none" stroke="'+ROPE+'" stroke-width="3"/>';
 return s;
}
/* ---------- rear view parts (looking at the back of the right leg) ---------- */
var REAR_UP='M-26,-150 C-36,-118 -36,-92 -22,-66 C-16,-52 -14,-40 -15,-30 L15,-30 C14,-40 16,-52 22,-66 C36,-92 36,-118 26,-150 Z';
var REAR_HEEL='M-16,-34 C-23,-22 -22,-6 -14,0 L14,0 C22,-6 23,-22 16,-34 Z';
var REAR_LEG='M-26,-150 C-36,-118 -36,-92 -22,-66 C-16,-52 -14,-40 -15,-28 C-22,-22 -22,-6 -14,0 L14,0 C22,-6 22,-22 15,-28 C14,-40 16,-52 22,-66 C36,-92 36,-118 26,-150 Z';
function rearLeg(tiltHeel){
 // heel tilt: rotate the heel/achilles part only
 return '<path d="M-30,-6 C-34,-2 -32,2 -26,2 L34,2 C40,2 42,-4 36,-8 Z" fill="'+SKD+'" stroke="'+OL+'" stroke-width="2.5" stroke-linejoin="round"/>'+
 '<path d="'+REAR_LEG+'" fill="'+SK+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/>'+
 '<path d="M0,-70 C0,-50 0,-36 0,-16" fill="none" stroke="'+SKD+'" stroke-width="4" stroke-linecap="round"/>'+
 '<path d="M-18,-110 C-14,-96 -10,-88 -4,-80 M18,-110 C14,-96 10,-88 4,-80" fill="none" stroke="'+SKD+'" stroke-width="3" stroke-linecap="round"/>';
}
function rearPlate(w,dowel){
 // plate seen from behind: centred on 0, top at y=0. lengthwise dowel = circle under centre
 var s='';
 if(dowel==='len')s+='<circle cx="0" cy="15" r="8" fill="'+DOW+'" stroke="'+OL+'" stroke-width="2"/>';
 else s+='<rect x="'+(-w/2+4)+'" y="10" width="'+(w-8)+'" height="9" rx="4.5" fill="'+DOW+'" stroke="'+OL+'" stroke-width="2"/>';
 s+='<rect x="'+(-w/2)+'" y="0" width="'+w+'" height="10" rx="4" fill="'+BIR+'" stroke="'+BIRD+'" stroke-width="2"/><rect x="'+(-w/2)+'" y="-3" width="'+w+'" height="4" rx="2" fill="'+GRIP+'"/>';
 return s;
}
function liftedFoot(x){ // other foot, faded, hovering (rear view)
 return '<g opacity=".35" transform="translate('+x+',138)"><path d="'+REAR_LEG+'" transform="scale(.9)" fill="'+SK+'" stroke="'+OL+'" stroke-width="3"/></g>';
}
/* ---------- the illustrations ---------- */
var I={};
I.shortfoot=function(){ // arch doming on the floor, side view
 var flat='M-58,0 C-46,-1 -30,-1 -14,0', dome='M-58,0 C-48,-12 -26,-12 -14,0';
 return sv(floor(140)+'<g transform="translate(140,140)">'+sideFoot()+
  '<path d="'+flat+'" fill="#fff7ee" stroke="'+OL+'" stroke-width="2.5">'+morph(flat+';'+dome+';'+dome+';'+flat+';'+flat,6,'0;.2;.75;.9;1')+'</path>'+
  '</g>'+arrow('M104,166 L104,150','<animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.2;.75;.9;1" dur="6s" repeatCount="indefinite"/>')+
  arrow('M168,128 L128,128'));
};
I.toeyoga=function(){ // top view of a foot, big toe vs little toes
 var foot='<path d="M-30,60 C-40,30 -42,-10 -34,-34 C-28,-52 -12,-58 4,-56 C22,-54 34,-44 36,-20 C38,6 30,36 22,60 C14,78 -20,80 -30,60 Z" fill="'+SK+'" stroke="'+OL+'" stroke-width="3"/>';
 function toe(x,y,r,up){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+(r*1.25)+'" fill="'+SK+'" stroke="'+OL+'" stroke-width="2.5">'+
   '<animate attributeName="cy" values="'+(up?(y-8)+';'+y+';'+(y-8):y+';'+(y-8)+';'+y)+'" keyTimes="0;.5;1" dur="3s" repeatCount="indefinite" calcMode="discrete"/></ellipse>'}
 return sv('<rect x="0" y="0" width="240" height="170" rx="18" fill="#eef3f8"/><g transform="translate(120,92)">'+foot+
  toe(-22,-64,11,1)+toe(-1,-66,7.5,0)+toe(13,-62,7,0)+toe(24,-53,6,0)+toe(32,-42,5.5,0)+'</g>'+
  '<g font-family="system-ui,sans-serif" font-weight="800" font-size="13" fill="'+AR+'"><text x="98" y="16" text-anchor="middle"><tspan>▲</tspan><animate attributeName="opacity" values="1;0;1" keyTimes="0;.5;1" dur="3s" repeatCount="indefinite" calcMode="discrete"/></text>'+
  '<text x="140" y="16" text-anchor="middle" font-size="9">▲▲▲▲<animate attributeName="opacity" values="0;1;0" keyTimes="0;.5;1" dur="3s" repeatCount="indefinite" calcMode="discrete"/></text></g>');
};
I.towel=function(){
 var tw1='M150,140 L230,140 L230,147 L150,147 Z', tw2='M150,140 C160,128 172,128 182,140 L230,140 L230,147 L150,147 Z';
 return sv(floor(140)+'<path d="'+tw1+'" fill="#7ec8e3" stroke="#3b8db0" stroke-width="2">'+morph(tw1+';'+tw2+';'+tw1,2)+'</path>'+
  '<g transform="translate(140,140)">'+sideFoot(null,anim('rotate','0 -4 0;-14 -4 0;0 -4 0',2))+'</g>'+arrow('M214,128 L186,128'));
};
function raise(view,board,ball,dur,kt,vals){
 var a=anim('rotate',vals||'0 0 0;22 0 0;22 0 0;0 0 0;0 0 0',dur||4,kt||'0;.2;.45;.95;1');
 if(view==='side'){
  return sv(floor(150)+'<g transform="translate(128,'+(board?132:150)+')">'+(board?sideBoard('len'):'')+sideFoot(a)+'</g>'+
   arrow('M70,60 L70,34','<animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.2;.45;1" dur="'+(dur||4)+'s" repeatCount="indefinite"/>'));
 }
}
I.heelraise=function(){return raise('side')};
I.ecc=function(){return raise('side',0,0,6,'0;.12;.25;.92;1')+''};
I.slcalf=function(){return raise('side',0,0,3,'0;.3;.45;.9;1')};
I.boardraise=function(){return raise('side',1,0,4)};
I.heelball=function(){ // rear view: both heels, ball between
 var up=anim('translate','0 0;0 -16;0 -16;0 0;0 0',4,'0;.2;.45;.95;1');
 return sv(floor(150)+'<g>'+up+
  '<g transform="translate(92,150)">'+rearLeg()+'</g><g transform="translate(148,150) scale(-1,1)">'+rearLeg()+'</g>'+
  '<circle cx="120" cy="136" r="11" fill="#d8f04a" stroke="#7a8f12" stroke-width="2.5"/><path d="M111,131 C116,136 124,136 129,131" fill="none" stroke="#fff" stroke-width="2"/></g>'+
  arrow('M100,128 L112,134')+arrow('M140,128 L128,134'));
};
I.tib=function(){ // toes lift, heel stays
 var a=anim('rotate','0 -70 0;-16 -70 0;-16 -70 0;0 -70 0',3,'0;.3;.6;1');
 return sv(floor(150)+'<rect x="40" y="0" width="14" height="150" fill="#cfd8e3"/><g transform="translate(150,150)"><g>'+a+sideFoot()+'</g></g>'+
  arrow('M196,120 L196,96','<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.3;.6;1" dur="3s" repeatCount="indefinite"/>'));
};
function balance(board,eyes){
 var sway=anim('rotate','-2 120 '+(board?150:150)+';2 120 150;-2 120 150',3);
 return sv(floor(155)+(board?'<g transform="translate(120,142)">'+rearPlate(96,'len')+'</g>':'')+
  liftedFoot(170)+'<g>'+sway+'<g transform="translate(120,'+(board?139:155)+')">'+rearLeg()+'</g></g>'+(eyes?lbl(200,26,'👁‍🗨 ✕'):'') );
}
I.slbal=function(){return balance(0)};
I.blind=function(){return balance(0,1)};
I.boardbal=function(){return balance(1)};
function tilt(both,deg,dur){ // rear view on lengthwise dowel, heel rolls to outer edge (inversion)
 var vals='0 0 15;'+deg+' 0 15;'+deg+' 0 15;0 0 15;0 0 15';
 var a=anim('rotate',vals,dur||5,'0;.2;.7;.9;1');
 var fore=both?'':'<g transform="translate(120,124)" opacity=".55">'+rearPlate(104,'len')+'</g>';
 return sv(floor(155)+fore+'<g transform="translate(120,140)"><g>'+a+rearPlate(both?104:84,'len')+'<g transform="translate(0,-3)">'+rearLeg()+'</g></g></g>'+
  arrow('M168,96 C182,108 184,122 176,136'));
}
I.seatrock=function(){return tilt(1,12,3)};
I.invhold=function(){return tilt(0,14,5)};
I.twist=function(){ // forefoot plate held down on big-toe side, heel plate rolls out
 return tilt(0,12,4).replace('</svg>',arrow('M62,84 L62,112')+'</svg>');
};
I.rockfb=function(){
 var a=anim('rotate','-9 0 15;9 0 15;-9 0 15',3);
 return sv(floor(155)+'<g transform="translate(130,140)"><g>'+a+sideBoard('cross')+'<g transform="translate(18,-3)">'+sideFoot()+'</g></g></g>'+arrow('M60,60 C80,44 104,44 124,56')+arrow('M200,60 C182,44 160,44 144,56'));
};
I.hipabd=function(){
 var leg='M-15,0 C-19,40 -15,78 -11,112 C-9,130 -10,150 -9,166 L-22,170 L12,170 L10,150 C12,120 18,80 15,0 Z';
 var a=anim('rotate','0 0 0;-22 0 0;-22 0 0;0 0 0',3,'0;.35;.55;1');
 return sv(floor(160)+
  '<g transform="translate(140,20) scale(.82)"><g>'+a+'<path d="'+leg+'" fill="'+SK+'" stroke="'+OL+'" stroke-width="3.5" stroke-linejoin="round"/></g></g>'+
  '<g transform="translate(100,20) scale(.82)"><path d="'+leg+'" transform="scale(-1,1)" fill="'+SK+'" stroke="'+OL+'" stroke-width="3.5" stroke-linejoin="round"/></g>'+
  '<path d="M74,6 C74,30 82,40 98,42 L120,34 L142,42 C158,40 166,30 166,6 Z" fill="#8f9bb0" stroke="'+OL+'" stroke-width="3"/>'+
  arrow('M190,130 C204,118 210,100 210,84'));
};
I.reach=function(){
 var a=anim('rotate','0 0 0;30 0 0;0 0 0;-24 0 0;0 0 0',4);
 return sv(floor(155)+'<g transform="translate(110,142)">'+rearPlate(96,'len')+'</g>'+
  '<g transform="translate(150,20)" opacity=".55"><g>'+a+'<path d="M-8,0 C-10,50 -8,90 -6,120 L6,120 C8,90 10,50 8,0 Z" fill="'+SK+'" stroke="'+OL+'" stroke-width="3"/></g></g>'+
  '<g transform="translate(110,139)">'+rearLeg()+'</g>');
};
I.hop=function(){
 var a=anim('translate','0 0;0 -24;0 0;0 0',2.2,'0;.25;.45;1');
 return sv(floor(150)+'<g>'+a+'<g transform="translate(128,150)">'+sideFoot()+'</g></g>'+'<path d="M90,156 L166,156" stroke="#b7c4d2" stroke-width="4" stroke-linecap="round" opacity=".7"/>'+arrow('M66,70 L66,40'));
};
/* heel alignment check: 0 straight, 1 slightly in, 2 clearly in */
I.heelcheck=function(k){
 var deg=k===-1?-10:[0,9,17][k|0];
 return sv(floor(155)+'<g transform="translate(120,155)">'+
  '<path d="M-30,-6 C-34,-2 -32,2 -26,2 L34,2 C40,2 42,-4 36,-8 Z" fill="'+SKD+'" stroke="'+OL+'" stroke-width="2.5"/>'+
  '<g transform="rotate('+deg+' 0 -2)"><path d="'+REAR_HEEL+'" fill="'+SK+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/></g>'+
  '<g transform="rotate('+(-deg*0.35)+' 0 -2)"><path d="'+REAR_UP+'" fill="'+SK+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/>'+
  '<path d="M-18,-110 C-14,-96 -10,-88 -4,-80 M18,-110 C14,-96 10,-88 4,-80" fill="none" stroke="'+SKD+'" stroke-width="3" stroke-linecap="round"/></g>'+
  '<path d="M'+(Math.sin(-deg*0.35*Math.PI/180)*-100).toFixed(1)+',-100 L0,-30 L'+(Math.sin(deg*Math.PI/180)*28).toFixed(1)+',-2" fill="none" stroke="'+AR+'" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>'+
  '<line x1="120" y1="20" x2="120" y2="155" stroke="#3b8db0" stroke-width="2" stroke-dasharray="5 5"/>');
};
/* board setup diagram (top view): which plate, dowel orientation */
I.boardTop=function(dowel,load){
 var hl=function(on){return on?' stroke="'+AR+'" stroke-width="4"':' stroke="'+BIRD+'" stroke-width="2"'};
 var R=function(x,y,w,h,rot){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3.5" fill="'+DOW+'" opacity=".9"'+(rot?' transform="rotate('+rot+' '+(x+w/2)+' '+(y+h/2)+')"':'')+'/>'};
 var FL=R(58,52,74,7),FC=R(92,22,7,68),HL=R(152,52,40,7),HC=R(168,28,7,56),FLK=R(50,20,86,6)+R(50,86,86,6),HLK=R(154,26,38,6)+R(154,80,38,6);
 var NEWD={ff:FL+HLK,rf:FLK+HL,med:R(58,84,74,7)+HL,off:R(58,70,74,7)+HL,dgf:R(58,52,74,7,-30)+HL,dgh:FL+R(152,52,40,7,-30),mix2:FC+HL};
 if(NEWD[dowel])return '<svg class="ill mini" viewBox="0 0 240 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
  '<rect x="40" y="14" width="104" height="84" rx="22" fill="'+GRIP+'"'+hl(load==='fore'||load==='both')+'/>'+
  '<rect x="150" y="22" width="46" height="68" rx="10" fill="'+GRIP+'"'+hl(load==='heel'||load==='both')+'/>'+
  '<path d="M144,48 C147,52 147,60 144,64 M150,48 C147,52 147,60 150,64" stroke="'+ROPE+'" stroke-width="4" fill="none"/>'+NEWD[dowel]+
  (dowel==='med'||dowel==='off'?'<circle cx="52" cy="'+(dowel==='med'?88:74)+'" r="4" fill="'+AR+'"/>':'')+
  (dowel==='ff'||dowel==='rf'?'<text x="'+(dowel==='ff'?173:93)+'" y="61" font-size="16" text-anchor="middle" fill="#fff">🔒</text>':'')+'</svg>';
 var dw=dowel==='len'?'<rect x="58" y="52" width="74" height="7" rx="3.5" fill="'+DOW+'" opacity=".9"/><rect x="152" y="52" width="40" height="7" rx="3.5" fill="'+DOW+'" opacity=".9"/>':
  dowel==='mix'?'<rect x="58" y="52" width="74" height="7" rx="3.5" fill="'+DOW+'" opacity=".9"/><rect x="168" y="28" width="7" height="56" rx="3.5" fill="'+DOW+'" opacity=".9"/>':
  '<rect x="92" y="22" width="7" height="68" rx="3.5" fill="'+DOW+'" opacity=".9"/><rect x="168" y="28" width="7" height="56" rx="3.5" fill="'+DOW+'" opacity=".9"/>';
 return '<svg class="ill mini" viewBox="0 0 240 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
  '<rect x="40" y="14" width="104" height="84" rx="22" fill="'+GRIP+'"'+hl(load==='fore'||load==='both')+'/>'+
  '<rect x="150" y="22" width="46" height="68" rx="10" fill="'+GRIP+'"'+hl(load==='heel'||load==='both')+'/>'+
  '<path d="M144,48 C147,52 147,60 144,64 M150,48 C147,52 147,60 150,64" stroke="'+ROPE+'" stroke-width="4" fill="none"/>'+dw+
  (dowel==='len'?'<path d="M92,104 L100,104 M180,104 L172,104" stroke="#fff0" />':'')+'</svg>';
};
/* ---------- calf release illustrations (limb style, same palette) ---------- */
function limbD(pts){return 'M'+pts.map(function(p){return p[0]+','+p[1]}).join(' L')}
function limb(pts,w,animPts,dur,kt){
 var d=limbD(pts),a=animPts?morph(animPts.map(limbD).join(';'),dur,kt):'';
 return '<path d="'+d+'" fill="none" stroke="'+OL+'" stroke-width="'+(w+6)+'" stroke-linecap="round" stroke-linejoin="round">'+a+'</path>'+
  '<path d="'+d+'" fill="none" stroke="'+SK+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round">'+a+'</path>';
}
var FOOT_R='M-10,-8 C-16,2 -14,12 -6,14 L34,14 C42,14 43,6 35,2 C22,-2 10,-10 6,-14 Z';
function foot(x,y,dir,rot,rotAnim){
 return '<g transform="translate('+x+','+y+') scale('+(dir||1)+',1)"><g transform="rotate('+(rot||0)+')">'+(rotAnim||'')+'<path d="'+FOOT_R+'" fill="'+SK+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/></g></g>';
}
function glow(cx,cy,rx,ry,rot){return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" transform="rotate('+(rot||0)+' '+cx+' '+cy+')" fill="'+AR+'" opacity=".28"><animate attributeName="opacity" values=".12;.4;.12" dur="2.4s" repeatCount="indefinite"/></ellipse>'}
function wall(x){return '<rect x="'+x+'" y="0" width="'+(240-x)+'" height="170" fill="#cfd8e3"/><line x1="'+x+'" y1="0" x2="'+x+'" y2="170" stroke="#9fb0c3" stroke-width="2"/>'}
function shorts(x,y,rot){return '<rect x="'+(x-24)+'" y="'+(y-16)+'" width="48" height="30" rx="10" fill="#8f9bb0" stroke="'+OL+'" stroke-width="3" transform="rotate('+(rot||0)+' '+x+' '+y+')"/>'}
I.calfwall=function(){ // straight back knee, heel down: gastrocnemius
 var back0=[[118,26],[86,88],[56,140]],back1=[[126,26],[92,88],[56,140]];
 var fr0=[[126,26],[172,74],[172,140]],fr1=[[134,26],[180,72],[172,140]];
 return sv(floor(152)+wall(212)+
  limb(back0,20,[back0,back1,back1,back0],4,'0;.35;.75;1')+foot(56,140,1,0)+glow(68,118,9,22,32)+
  limb(fr0,20,[fr0,fr1,fr1,fr0],4,'0;.35;.75;1')+foot(172,140,1,0)+
  '<g>'+anim('translate','0 0;8 0;8 0;0 0',4,'0;.35;.75;1')+shorts(122,26,0)+'</g>'+
  arrow('M30,158 L60,158')+lbl(44,150,'⬇'));
};
I.soleus=function(){ // bent back knee, heel down: soleus
 var back0=[[110,30],[100,92],[58,140]],back1=[[110,44],[110,100],[58,140]];
 var fr0=[[124,30],[172,78],[172,140]],fr1=[[124,44],[180,86],[172,140]];
 return sv(floor(152)+wall(212)+
  limb(back0,20,[back0,back1,back1,back0],4,'0;.35;.75;1')+foot(58,140,1,0)+glow(74,126,8,16,50)+
  limb(fr0,20,[fr0,fr1,fr1,fr0],4,'0;.35;.75;1')+foot(172,140,1,0)+
  '<g>'+anim('translate','0 0;0 14;0 14;0 0',4,'0;.35;.75;1')+shorts(117,30,0)+'</g>'+
  arrow('M100,70 L108,92'));
};
I.nfloss=function(){ // seated slider: knee straightens + toes up + head up, then back
 var dur=2.6,kt='0;.45;.55;1';
 var shin0=[[150,104],[150,154]],shin1=[[150,104],[196,104]];
 var head='<g>'+anim('rotate','14 64 40;-14 64 40;-14 64 40;14 64 40',dur,kt)+
  '<rect x="54" y="38" width="20" height="16" rx="6" fill="'+SK+'" stroke="'+OL+'" stroke-width="3"/>'+
  '<circle cx="66" cy="24" r="17" fill="'+SK+'" stroke="'+OL+'" stroke-width="3"/><circle cx="73" cy="22" r="2.6" fill="'+OL+'"/><path d="M50,14 C54,4 70,2 80,10" fill="none" stroke="'+OL+'" stroke-width="5" stroke-linecap="round"/></g>';
 return sv(floor(160)+
  '<rect x="40" y="104" width="100" height="10" rx="4" fill="'+BIR+'" stroke="'+BIRD+'" stroke-width="2"/><rect x="46" y="114" width="8" height="46" fill="'+BIRD+'"/><rect x="126" y="114" width="8" height="46" fill="'+BIRD+'"/>'+
  '<rect x="40" y="50" width="10" height="56" rx="4" fill="'+BIR+'" stroke="'+BIRD+'" stroke-width="2"/>'+
  '<path d="M52,54 L80,54 C86,70 86,88 82,100 L54,100 Z" fill="#8f9bb0" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/>'+head+
  limb([[70,96],[150,96]],22)+limb(shin0,18,[shin0,shin1,shin1,shin0],dur,kt)+
  '<g>'+anim('translate','0 0;46 -50;46 -50;0 0',dur,kt)+'<g transform="translate(150,154)"><g>'+anim('rotate','0;-80;-80;0',dur,kt)+'<g transform="rotate(0)"><path d="'+FOOT_R+'" fill="'+SK+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/></g></g></g></g>'+
  arrow('M196,148 C210,130 212,116 206,100'));
};
I.tfloss=function(){ // floss band wrapped on the calf, ankle pumps
 var dur=2,band='';
 for(var k=0;k<5;k++){var y=40+k*13;band+='<path d="M'+(92)+','+(y)+' L'+(150)+','+(y+9)+'" stroke="#e23a40" stroke-width="9" stroke-linecap="round"/><path d="M94,'+(y-1)+' L148,'+(y+8)+'" stroke="#ff8a8f" stroke-width="2" stroke-linecap="round"/>'}
 return sv(floor(160)+
  '<rect x="20" y="0" width="120" height="16" rx="6" fill="#8f9bb0" stroke="'+OL+'" stroke-width="3" transform="rotate(8 80 8)"/>'+
  limb([[118,8],[122,124]],38)+band+
  '<g transform="translate(122,128)"><g>'+anim('rotate','14;-22;14',dur)+'<path d="'+FOOT_R+'" transform="scale(1.3)" fill="'+SK+'" stroke="'+OL+'" stroke-width="2.5" stroke-linejoin="round"/></g></g>'+
  arrow('M196,108 C206,124 200,142 186,148')+arrow('M186,96 C196,90 206,94 210,104'));
};
I.kneewall=function(){ // knee-to-wall dorsiflexion test
 var s0=[[150,138],[184,62]],s1=[[150,138],[198,64]];
 var ticks='';for(var i=0;i<=8;i++){var x=212-i*12;ticks+='<line x1="'+x+'" y1="148" x2="'+x+'" y2="'+(i%2?154:158)+'" stroke="#3b8db0" stroke-width="2"/>'}
 return sv(floor(146)+wall(212)+'<rect x="112" y="146" width="100" height="14" fill="#e6f2fb"/>'+ticks+lbl(160,168,'cm')+
  limb(s0,20,[s0,s1,s1,s0],3,'0;.4;.7;1')+limb([[184,62],[110,40]],22,[[[184,62],[110,40]],[[198,64],[118,40]],[[198,64],[118,40]],[[184,62],[110,40]]],3,'0;.4;.7;1')+
  foot(150,138,1,0)+'<circle cx="212" cy="64" r="5" fill="'+AR+'"><animate attributeName="opacity" values="0;0;1;0" keyTimes="0;.38;.5;1" dur="3s" repeatCount="indefinite"/></circle>'+
  arrow('M140,128 L140,140'));
};
/* ---------- program moves ---------- */
I.anklepump=function(){ // long-sit on the floor, feet point and flex (original)
 var dur=2.4,kt='0;.45;.55;1';
 return sv(floor(140)+
  '<path d="M30,140 C26,110 34,70 52,58 L74,58 C86,80 88,112 84,140 Z" fill="#8f9bb0" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/>'+
  '<circle cx="62" cy="38" r="17" fill="'+SK+'" stroke="'+OL+'" stroke-width="3"/><circle cx="70" cy="36" r="2.6" fill="'+OL+'"/><path d="M46,30 C50,18 66,16 76,24" fill="none" stroke="'+OL+'" stroke-width="5" stroke-linecap="round"/>'+
  limb([[78,128],[176,128]],20)+
  '<g transform="translate(182,124)"><g>'+anim('rotate','40;-48;-48;40',dur,kt)+'<path d="M-6,-12 C6,-16 14,-8 14,0 L12,40 C12,48 2,50 -2,44 L-10,6 Z" fill="'+SK+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round" transform="rotate(-90) translate(-4,-2)"/></g></g>'+
  arrow('M206,70 C222,84 224,104 214,118','<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.45;.55" dur="'+dur+'s" repeatCount="indefinite"/>')+
  lbl(196,30,'↻'));
};
I.pfstretch=function(){
 return sv(floor(150)+wall(180)+'<g transform="translate(150,150)">'+
  '<g><g transform="rotate(-38 -6 0)"><path d="'+SIDE_TOES+'" fill="'+SK+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/></g>'+
  '<g>'+anim('rotate','0 0 0;6 0 0;0 0 0',4)+'<path d="'+SIDE_LEG+'" fill="'+SK+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/><circle cx="-44" cy="-36" r="5" fill="'+SKD+'"/></g></g></g>'+
  glow(118,146,26,5,0)+arrow('M80,60 L104,60'));
};
I.footroll=function(){
 var a=anim('translate','-26 0;22 0;-26 0',3);
 return sv(floor(150)+'<circle cx="124" cy="139" r="11" fill="#d8f04a" stroke="#7a8f12" stroke-width="2.5"/>'+
  '<g>'+a+'<g transform="translate(140,128)">'+sideFoot()+'</g></g>'+arrow('M96,160 L156,160')+'');
};
I.isohold=function(){return raise('side',0,0,4,'0;.25;.5;.85;1','0 0 0;12 0 0;12 0 0;12 0 0;0 0 0').replace('</svg>',lbl(200,30,'⏸ HOLD')+'</svg>')};
I.stepdrop=function(){
 var a=anim('rotate','0 0 0;22 0 0;22 0 0;-14 0 0;0 0 0',5,'0;.15;.25;.9;1');
 return sv('<rect x="110" y="120" width="130" height="50" fill="#c9b49a" stroke="'+OL+'" stroke-width="3"/>'+floor(166)+
  '<g transform="translate(140,120)">'+sideFoot(a)+'</g>'+arrow('M60,60 L60,96'));
};
I.everpress=function(){
 var vals='0 0 15;-10 0 15;-10 0 15;0 0 15;0 0 15',a=anim('rotate',vals,4,'0;.3;.55;.85;1');
 return sv(floor(155)+'<g transform="translate(120,140)"><g>'+a+rearPlate(84,'len')+'<g transform="translate(0,-3)">'+rearLeg()+'</g></g></g>'+
  arrow('M72,96 C58,108 56,122 64,136'));
};
I.tibhold=function(){
 var a=anim('rotate','0 -70 0;-10 -70 0;-10 -70 0;0 -70 0',4,'0;.2;.85;1');
 return sv(floor(150)+'<rect x="40" y="0" width="14" height="150" fill="#cfd8e3"/><g transform="translate(150,150)"><g>'+a+sideFoot()+'</g></g>'+lbl(196,30,'⏸ HOLD'));
};
/* ---------- assessment pictures ---------- */
I.heelcheck3=function(){return I.heelcheck(-1)};
I.arch=function(k){ // 0 high, 1 normal, 2 low (side view, inner side)
 var lift=[16,8,1][k|0];
 var sole='M-58,0 C-46,'+(-lift)+' -26,'+(-lift)+' -14,0';
 return sv(floor(140)+'<g transform="translate(140,140)">'+sideFoot()+'<path d="'+sole+'" fill="#fff7ee" stroke="'+OL+'" stroke-width="2.5"/></g>'+
  (lift>2?'<line x1="104" y1="'+(140-lift)+'" x2="104" y2="138" stroke="'+AR+'" stroke-width="2.5"/>':'')+'');
};
I.squat=function(k){ // single-leg squat from the front: 0 knee over toes, 1 slight in, 2 caves in
 var kx=[120,108,94][k|0];
 return sv(floor(160)+'<path d="M100,14 L140,14 L146,38 L94,38 Z" fill="#8f9bb0" stroke="'+OL+'" stroke-width="3"/>'+
  limb([[120,30],[kx,92],[120,150]],22)+'<ellipse cx="124" cy="156" rx="22" ry="7" fill="'+SK+'" stroke="'+OL+'" stroke-width="3"/>'+
  '<line x1="120" y1="20" x2="120" y2="160" stroke="#3b8db0" stroke-width="2" stroke-dasharray="5 5"/>'+(k?'<circle cx="'+kx+'" cy="92" r="6" fill="'+AR+'"/>':''));
};
I.toeout=function(k){ // top view of both feet: 0 straight-ish, 1 moderate, 2 wide
 var a=[6,16,30][k|0];
 function f(x,dir){return '<g transform="translate('+x+',120) rotate('+(dir*a)+')"><path d="M-14,40 C-20,10 -20,-20 -14,-40 C-8,-56 10,-56 14,-40 C20,-18 18,14 12,40 C6,52 -10,52 -14,40 Z" fill="'+SK+'" stroke="'+OL+'" stroke-width="3"/></g>'}
 return sv('<rect x="0" y="0" width="240" height="170" rx="18" fill="#eef3f8"/>'+f(90,-1)+f(150,1)+'<line x1="90" y1="30" x2="90" y2="165" stroke="#3b8db0" stroke-width="2" stroke-dasharray="5 5"/><line x1="150" y1="30" x2="150" y2="165" stroke="#3b8db0" stroke-width="2" stroke-dasharray="5 5"/>');
};
I.painmap=function(sel){ // side view (inner side) with hotspots
 sel=sel||{};var P={heel:[66,148],arch:[112,150],achilles:[76,112],calf:[78,44],inner:[96,118],outer:[106,104],front:[128,98],shin:[110,30]};
 var h='';Object.keys(P).forEach(function(k){h+='<circle data-act="asmap" data-v="'+k+'" style="cursor:pointer" cx="'+P[k][0]+'" cy="'+P[k][1]+'" r="'+(sel[k]?11:8)+'" fill="'+(sel[k]?AR:'#3b8db0')+'" opacity="'+(sel[k]?.9:.45)+'" stroke="#fff" stroke-width="2"/>'});
 return sv(floor(156)+'<g transform="translate(140,156)">'+sideFoot()+'</g>'+h);
};
window.PB_ILL=I;
})();
