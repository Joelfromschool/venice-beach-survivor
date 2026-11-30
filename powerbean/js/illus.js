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
 var deg=[0,9,17][k|0];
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
 var dw=dowel==='len'?'<rect x="58" y="52" width="74" height="7" rx="3.5" fill="'+DOW+'" opacity=".9"/><rect x="152" y="52" width="40" height="7" rx="3.5" fill="'+DOW+'" opacity=".9"/>':
  '<rect x="92" y="22" width="7" height="68" rx="3.5" fill="'+DOW+'" opacity=".9"/><rect x="168" y="28" width="7" height="56" rx="3.5" fill="'+DOW+'" opacity=".9"/>';
 return '<svg class="ill mini" viewBox="0 0 240 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
  '<rect x="40" y="14" width="104" height="84" rx="22" fill="'+GRIP+'"'+hl(load==='fore'||load==='both')+'/>'+
  '<rect x="150" y="22" width="46" height="68" rx="10" fill="'+GRIP+'"'+hl(load==='heel'||load==='both')+'/>'+
  '<path d="M144,48 C147,52 147,60 144,64 M150,48 C147,52 147,60 150,64" stroke="'+ROPE+'" stroke-width="4" fill="none"/>'+dw+
  (dowel==='len'?'<path d="M92,104 L100,104 M180,104 L172,104" stroke="#fff0" />':'')+'</svg>';
};
window.PB_ILL=I;
})();
