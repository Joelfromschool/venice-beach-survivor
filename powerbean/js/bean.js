/* Power Bean Fitness: Coach Bean demo figures (original parametric SVG, no third-party art).
   Coach Bean = a green pea pod with one tooth, a headband and a whistle. No arms: hand tasks are shown with props + captions. */
(function(){
"use strict";
var G=152,PG='#9cc23e',PGD='#7da22a',OLB='#4f6b17',LEG='#8db236',LEGF='#6f9224',BIR='#e9c992',BIRD='#c99c5e',GRIP='#26262c',DOW='#a8703a',AR='#ff5a3c',FL='#d9e2ec',BL='#3b8db0';
var UID=0;
var r1=function(v){return Math.round(v*10)/10};
function rot(p,deg,c){c=c||[0,0];var a=deg*Math.PI/180,x=p[0]-c[0],y=p[1]-c[1];return [c[0]+x*Math.cos(a)-y*Math.sin(a),c[1]+x*Math.sin(a)+y*Math.cos(a)]}
function add(p,q){return [p[0]+q[0],p[1]+q[1]]}
function ptsD(pts,close){return 'M'+pts.map(function(p){return r1(p[0])+','+r1(p[1])}).join(' L')+(close?' Z':'')}
function ik(h,a,l1,l2,dir){ // knee position, dir=+1 knee forward(+x) / -1
 var dx=a[0]-h[0],dy=a[1]-h[1],d=Math.sqrt(dx*dx+dy*dy),L=l1+l2;if(d>=L-0.01)return [h[0]+dx*l1/L,h[1]+dy*l1/L];
 var x=(d*d+l1*l1-l2*l2)/(2*d),y=Math.sqrt(Math.max(0,l1*l1-x*x)),ux=dx/d,uy=dy/d;
 return [h[0]+ux*x-uy*y*dir*-1,h[1]+uy*x+ux*y*dir*-1];
}
function lerp(a,b,t){return a+(b-a)*t}
function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
/* ---------- keyframe helpers ---------- */
function anim(attr,vals,dur){return '<animate attributeName="'+attr+'" values="'+vals.join(';')+'" dur="'+dur+'s" repeatCount="indefinite"/>'}
function animT(type,vals,dur){return '<animateTransform attributeName="transform" type="'+type+'" values="'+vals.join(';')+'" dur="'+dur+'s" repeatCount="indefinite"/>'}
function same(a){for(var i=1;i<a.length;i++)if(a[i]!==a[0])return false;return true}
function pathA(ds,dur,attrs){return '<path d="'+ds[0]+'" '+attrs+'>'+(same(ds)?'':anim('d',ds,dur))+'</path>'}
/* ---------- Coach Bean body (local: hips at 0,0; faces +x in side view) ---------- */
var POD='M0,-62 C15,-62 22,-50 22,-35 C22,-18 19,-6 12,-1 C6,2 -6,2 -12,-1 C-19,-6 -22,-18 -22,-35 C-22,-50 -15,-62 0,-62 Z';
function body(o,id){
 var fx=o.view==='side'?7:0,eyes=o.eyes,ec=eyes==='closed';
 var s='<clipPath id="bc'+id+'"><path d="'+POD+'"/></clipPath>';
 s+='<path d="M-3,-60 C-8,-76 -26,-78 -27,-66 C-28,-58 -18,-58 -18,-64" fill="none" stroke="'+OLB+'" stroke-width="8" stroke-linecap="round"/><path d="M-3,-60 C-8,-76 -26,-78 -27,-66 C-28,-58 -18,-58 -18,-64" fill="none" stroke="'+PG+'" stroke-width="5" stroke-linecap="round"/>';
 s+='<path d="'+POD+'" fill="'+PG+'" stroke="'+OLB+'" stroke-width="3"/>';
 s+='<path d="M-16,-12 C-8,-6 8,-6 16,-12" fill="none" stroke="'+PGD+'" stroke-width="2" stroke-dasharray="3 3"/>';
 s+='<g clip-path="url(#bc'+id+')"><rect x="-24" y="-55" width="48" height="8" fill="#e53950"/><rect x="-24" y="-52.5" width="48" height="3" fill="#fff"/></g>';
 var fg='<g>'+(o.faceAnim||'');
 if(ec)fg+='<path d="M'+(fx-11)+',-38 q4,3 8,0 M'+(fx+3)+',-38 q4,3 8,0" fill="none" stroke="#2b2118" stroke-width="2.4" stroke-linecap="round"/>';
 else fg+='<ellipse cx="'+(fx-7)+'" cy="-39" rx="3.6" ry="4.4" fill="#2b2118"/><ellipse cx="'+(fx+7)+'" cy="-39" rx="3.6" ry="4.4" fill="#2b2118"/><circle cx="'+(fx-6)+'" cy="-40.5" r="1.3" fill="#fff"/><circle cx="'+(fx+8)+'" cy="-40.5" r="1.3" fill="#fff"/>';
 fg+='<path d="M'+(fx-8)+',-30 Q'+fx+',-21 '+(fx+8)+',-30 Z" fill="#2b2118"/><rect x="'+(fx-1.8)+'" y="-30" width="3.6" height="4" rx="1" fill="#fff"/></g>';
 s+=fg;
 s+='<path d="M-18,-26 Q0,-12 18,-26" fill="none" stroke="'+BL+'" stroke-width="1.8"/><rect x="-3.5" y="-20" width="7" height="4.5" rx="2" fill="#aab2bb" stroke="#6b7480" stroke-width="1"/>';
 return s;
}
/* ---------- board ---------- */
function plate(x,y,w,deg,px,py,dow,anims){ // plate with grip; rotate around (px,py)
 return '<g transform="rotate('+r1(deg[0])+' '+px+' '+py+')">'+(same(deg)?'':animT('rotate',deg.map(function(d){return r1(d)+' '+px+' '+py}),anims))+
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="7" rx="3" fill="'+BIR+'" stroke="'+BIRD+'" stroke-width="1.8"/><rect x="'+x+'" y="'+(y-2.5)+'" width="'+w+'" height="3.2" rx="1.6" fill="'+GRIP+'"/></g>';
}
function boardSide(bx,d,pf,ph,dur){ // heel plate bx-22..bx-6, fore plate bx-4..bx+24; top at G-13
 var y=G-13,s='';
 var M={len:['bar','bar'],cross:['circ','circ'],mix:['bar','circ'],mixF:['circ','bar'],mixH:['bar','circ'],mix2:['circ','bar'],ff:['bar','lock'],rf:['lock','bar'],med:['bar','bar'],off:['bar','bar'],dgf:['ang','bar'],dgh:['bar','ang']};
 var m=M[d]||M.len,dowF=m[0],dowH=m[1];
 function dw(cx,w,t,x0,x1){if(t==='lock')return '<circle cx="'+x0+'" cy="'+(G-3.5)+'" r="3.2" fill="'+DOW+'" stroke="#6b3f2a" stroke-width="1.4"/><circle cx="'+x1+'" cy="'+(G-3.5)+'" r="3.2" fill="'+DOW+'" stroke="#6b3f2a" stroke-width="1.4"/>';
  if(t==='ang')w=w*.55;
  return t==='circ'?'<circle cx="'+cx+'" cy="'+(G-3.5)+'" r="3.8" fill="'+DOW+'" stroke="#6b3f2a" stroke-width="1.4"/>':'<rect x="'+(cx-w/2)+'" y="'+(G-6.5)+'" width="'+w+'" height="6" rx="3" fill="'+DOW+'" stroke="#6b3f2a" stroke-width="1.4"/>'}
 s+=dw(bx-14,13,dowH,bx-19,bx-9)+dw(bx+10,24,dowF,bx,bx+20);
 s+=plate(bx-22,y+1,16,ph,bx-14,G-6,0,dur)+plate(bx-4,y+1,28,pf,bx+10,G-6,0,dur);
 s+='<path d="M'+(bx-7)+','+(y+3)+' q1.5,3 3,0" stroke="#d6a537" stroke-width="2" fill="none"/>';
 return s;
}
function boardFront(bx,d,pf,ph,dur){ // seen from the front: heel plate behind (narrower, higher), fore plate in front
 var s='',top=G-13;
 var M={len:['circ','circ'],cross:['bar','bar'],mix:['circ','bar'],mixF:['bar','circ'],mixH:['bar','bar'],mix2:['bar','circ'],ff:['circ','lock'],rf:['lock','circ'],med:['edge','circ'],off:['offc','circ'],dgf:['ang','circ'],dgh:['circ','ang']};
 var m=M[d]||M.len,dowF=m[0],dowH=m[1];
 function pv(t){return t==='edge'?bx-11:t==='offc'?bx+7:bx}
 function dw(t,y,w,op,half){var cx=pv(t);var c=function(x,r){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+DOW+'" stroke="#6b3f2a" stroke-width="1.4"/>'};
  var g=t==='lock'?c(bx-half,3.2)+c(bx+half,3.2):t==='bar'?'<rect x="'+(bx-w/2)+'" y="'+(y-3)+'" width="'+w+'" height="6" rx="3" fill="'+DOW+'" stroke="#6b3f2a" stroke-width="1.4"/>':t==='ang'?'<rect x="'+(bx-6)+'" y="'+(y-3)+'" width="12" height="6" rx="3" fill="'+DOW+'" stroke="#6b3f2a" stroke-width="1.4"/>':c(cx,3.8);
  return '<g opacity="'+op+'">'+g+'</g>'}
 s+=dw(dowH,G-5.5,18,.7,8)+plate(bx-11,top-2,22,ph,pv(dowH),G-7,0,dur).replace('fill="'+BIR+'"','fill="#d8b77f"');
 s+=dw(dowF,G-3.5,22,1,10)+plate(bx-14,top+1,28,pf,pv(dowF),G-5,0,dur);
 return s;
}
/* ---------- feet ---------- */
function footSide(ball,th,piv,far){ // flat foot: ball point on surface; th>0 heel up (pivot ball) / toes up (pivot heel, th<0)
 var P=piv==='heel'?[-17,0]:[0,0],L=[[-19,-1],[-15,-9],[-4,-7],[6,-4],[11,-1],[9,1.5],[-18,1.5]];
 var o=add(ball,P);return L.map(function(p){return add(rot([p[0]-P[0],p[1]-P[1]],th),o)});
}
function ankleSide(ball,th,piv){var P=piv==='heel'?[-17,0]:[0,0];return add(add(ball,P),rot([-14-P[0],-8-P[1]],th))}
function footFront(a,deg,w){w=w||1;var L=[[-7*w,-1],[-6*w,5],[7*w,5],[8*w,-1],[3,-5],[-3,-5]];return L.map(function(p){return add(rot(p,deg),a)})}
/* ---------- props ---------- */
function chair(x){return '<rect x="'+(x-22)+'" y="'+(G-46)+'" width="44" height="7" rx="3" fill="#c98b52" stroke="#7a4a2b" stroke-width="2"/><rect x="'+(x-20)+'" y="'+(G-40)+'" width="5" height="40" fill="#a86c38"/><rect x="'+(x+15)+'" y="'+(G-40)+'" width="5" height="40" fill="#a86c38"/><rect x="'+(x-22)+'" y="'+(G-92)+'" width="6" height="50" rx="3" fill="#a86c38"/>'}
function wallR(x){return '<rect x="'+x+'" y="0" width="'+(240-x)+'" height="'+G+'" fill="#cfd8e3"/><line x1="'+x+'" y1="0" x2="'+x+'" y2="'+G+'" stroke="#9fb0c3" stroke-width="2"/>'}
function step(x,w,h){return '<rect x="'+x+'" y="'+(G-h)+'" width="'+w+'" height="'+h+'" rx="3" fill="#b9a38a" stroke="#7a6550" stroke-width="2"/><line x1="'+(x+3)+'" y1="'+(G-h/2)+'" x2="'+(x+w-3)+'" y2="'+(G-h/2)+'" stroke="#9c8670" stroke-width="1.5"/>'}
function cap(t,y){return t?'<rect x="6" y="'+(y-12)+'" width="'+Math.min(228,t.length*(/[^\x00-\x7f]/.test(t)?11:6.2)+14)+'" height="17" rx="8.5" fill="#fff" stroke="#f0d6bf" stroke-width="1.5"/><text x="13" y="'+(y+1)+'" font-size="10.5" font-weight="800" fill="#b2441b" font-family="system-ui,sans-serif">'+t+'</text>':''}
function table(x){return '<rect x="'+x+'" y="'+(G-62)+'" width="46" height="8" rx="3" fill="#c98b52" stroke="#7a4a2b" stroke-width="2"/><rect x="'+(x+4)+'" y="'+(G-55)+'" width="5" height="55" fill="#a86c38"/><rect x="'+(x+37)+'" y="'+(G-55)+'" width="5" height="55" fill="#a86c38"/>'}
function arrowP(d){return '<path d="'+d+'" fill="none" stroke="'+AR+'" stroke-width="3" stroke-linecap="round" marker-end="url(#bah)"/>'}
/* ---------- frame builder ---------- */
// spec: {v:'side'|'front', st: stance, d: dowel ('len','cross','mix', null = floor), k: motion kind, dur, p: params}
var KIN={};
function lin(a,b){return function(t){return lerp(a,b,t)}}
function wave(a,t){return Math.sin(t*Math.PI*2)*a}
function tri(t){return t<.5?ease(t*2):ease(2-t*2)} // 0 -> 1 -> 0
// motion kinds: return per-t params {pf,ph,raise,toe,drop,shift,lean,free,jump,valg,ball,face,tap}
KIN.hold=function(t,p){return {pf:wave(2,t),ph:wave(2,t),lean:wave(1.5,t),shift:wave(1,t)}};
KIN.tilt=function(t,p){var a=(p.a||12)*Math.sin(t*Math.PI*2);return {pf:a,ph:a,lean:-a*.25,shift:-a*.15}};
KIN.edge=function(t,p){var e=tri(Math.min(1,t*1.4))*(p.a||13);return {pf:e,ph:e,lean:-e*.3,shift:-e*.2}};
KIN.slow=function(t,p){var s=t<.3?ease(t/.3):t<.5?1:t<.8?1-ease((t-.5)/.3):0,a=(p.a||12)*s*(p.neg?-1:1);return {pf:a,ph:a,lean:-a*.25}};
KIN.clock=function(t,p){var seq=[[0,0],[1,0],[0,0],[0,1],[0,0],[-1,0],[0,0],[0,-1],[0,0]],f=t*8,i=Math.floor(f)%8,u=ease(f-Math.floor(f)),q=[lerp(seq[i][0],seq[i+1][0],u),lerp(seq[i][1],seq[i+1][1],u)];return {pf:q[0]*11,ph:q[1]*11,lean:-q[0]*3}};
KIN.circle=function(t,p){return {pf:Math.sin(t*Math.PI*2)*11,ph:Math.cos(t*Math.PI*2)*11,lean:-Math.sin(t*Math.PI*2)*3}};
KIN.scissor=function(t,p){var a=(p.a||11)*Math.sin(t*Math.PI*2);return {pf:a,ph:-a}};
KIN.lockH=function(t,p){return {pf:(p.a||12)*Math.sin(t*Math.PI*2),ph:0}};
KIN.lockF=function(t,p){return {pf:0,ph:(p.a||12)*Math.sin(t*Math.PI*2)}};
KIN.raise=function(t,p){var u=tri(t);return {raise:u*(p.a||30),drop:p.bent?6:0,lift:u*7,pf:p.tilt?wave(3,t):0,ph:0}};
KIN.ecc=function(t,p){var u=t<.15?ease(t/.15):t<.25?1:t<.9?1-ease((t-.25)/.65):0;return {raise:u*30,lift:u*7}};
KIN.rhold=function(t,p){var u=t<.2?ease(t/.2):t<.85?1:1-ease((t-.85)/.15);return {raise:u*18,lift:u*4,lean:wave(1,t)}};
KIN.toe=function(t,p){var u=tri(t);return {toe:u*(p.a||22),pf:-u*(p.board?10:0)}};
KIN.squat=function(t,p){var u=tri(t);return {drop:u*(p.a||16),lean:u*(p.lean||0),valg:p.valg?u*p.valg:0,pf:p.tilt?wave(3,t):0,ph:p.tilt?wave(3,t):0}};
KIN.hip=function(t,p){var u=tri(t);return {hike:u*6-3}};
KIN.reach=function(t,p){var f=t*3,i=Math.floor(f)%3,u=tri(f-Math.floor(f));return {reach:i,ru:u,drop:u*8,pf:wave(2,t)}};
KIN.hop=function(t,p){var u=t<.15?ease(t/.15)*.6:t<.45?Math.sin((t-.15)/.3*Math.PI):0,dp=t<.15?ease(t/.15)*6:t>.45&&t<.65?Math.sin((t-.45)/.2*Math.PI)*9:0;return {jump:u*(p.a||16),drop:dp,dx:p.dx?(t<.15?0:t<.45?ease((t-.15)/.3):t<.9?1:1-ease((t-.9)/.1))*p.dx:0}};
KIN.step=function(t,p){var u=t<.4?ease(t/.4):t<.6?1:1-ease((t-.6)/.4);return {stp:u}};
KIN.lunge=function(t,p){var u=t<.35?ease(t/.35):t<.65?1:1-ease((t-.65)/.35);return {lng:u}};
KIN.split=function(t,p){var u=tri(t);return {drop:u*(p.a||14),pf:p.tilt?wave(2,t):0}};
KIN.stretch=function(t,p){var u=t<.25?ease(t/.25):t<.85?1:1-ease((t-.85)/.15);return {lean:u*(p.a||10),shift:u*8,drop:p.bent?u*7:0}};
KIN.krock=function(t,p){var u=tri(t);return {shift:u*9,drop:u*8,pf:-u*4,ph:-u*4}};
KIN.dome=function(t,p){var u=tri(t);return {dome:u}};
KIN.circ2=function(t,p){return {pf:Math.sin(t*Math.PI*2)*10,ph:Math.cos(t*Math.PI*2)*10}};
KIN.plane=function(t,p){var u=t<.3?ease(t/.3):t<.8?1:1-ease((t-.8)/.2);u*=(p.a||1);return {plane:u,lean:u*62,pf:wave(2,t),ph:wave(1.5,t)}};
KIN.tree=function(t,p){return {tree:1,pf:wave(2,t),ph:wave(2,t),lean:wave(1,t)}};
KIN.pistol=function(t,p){var u=tri(t)*(p.a||1);return {deep:u,lean:u*22,pf:wave(1.5,t)}};
KIN.bridge=function(t,p){var u=t<.35?ease(t/.35):t<.75?1:1-ease((t-.75)/.25);return {bridge:u,pf:p.tilt?wave(3,t):0,ph:p.tilt?wave(3,t):0}};
KIN.free=function(t,p){var u=tri(t);return {fl:u}};
/* ---------- render ---------- */
function render(sp,o){
 o=o||{};var id=++UID,v=sp.v||'front',st=sp.st||'single',d=sp.d||null,dur=sp.dur||3,p=sp.p||{},K=KIN[sp.k||'hold'];
 var N=o.still?1:(sp.n||9),frames=[];for(var i=0;i<=N;i++){var t=o.still?(sp.still!=null?sp.still:.3):i/N;frames.push(K(t%1,p))}
 frames[N]=frames[0];
 var bx=v==='side'?(st==='seated'?132:st==='splitB'?150:120):(st==='double'?104:112);
 var out={legN:[],legF:[],footN:[],footF:[],body:[],face:[],pf:[],ph:[],ball:[],board:[]};
 frames.forEach(function(f){
  var pf=f.pf||0,ph=f.ph||0;if(d==='ff')ph=0;if(d==='rf')pf=0;if(d==='med')pf=-Math.abs(pf)*1.3;if(d==='dgf'||d==='dgh'){if(d==='dgf')pf=pf*.8;else ph=ph*.8}
  var drop=f.drop||0,lean=f.lean||0,shift=f.shift||0,jump=f.jump||0,dx=f.dx||0;
  out.pf.push(pf);out.ph.push(ph);
  var onB=!!d,top=onB?G-14:G,H,legs=[];
  if(v==='side'){
   if(st==='supine'){var bu=f.bridge||0;var hipS=[bx-42,G-22-bu*16];var ballS=rot([bx+10,top],(pf+ph)/2,[bx+2,G-5]);var anS=ankleSide(ballS,(pf+ph)/2),fS=footSide(ballS,(pf+ph)/2);
    var kS=ik(hipS,anS,26,26,-1);out.legF.push(ptsD([[hipS[0]-3,hipS[1]+2],[kS[0]-4,kS[1]],[anS[0]-6,anS[1]]]));out.footF.push(ptsD(fS.map(function(q){return [q[0]-6,q[1]]}),1));
    out.legN.push(ptsD([hipS,kS,anS]));out.footN.push(ptsD(fS,1));out.body.push([hipS[0],hipS[1],-90+bu*14]);return}
   if(st==='seated'){
    var hip=[bx-44,G-50],ball=[bx+10,top];ball=rot(ball,(pf+ph)/2,[bx+2,G-5]);
    var th=(f.raise||0)-(f.toe||0)*0;var piv=f.toe?'heel':'ball';var thv=f.toe?-(f.toe):(f.raise||0);
    var an=ankleSide(ball,thv+(pf+ph)/2,piv),fN=footSide(ball,thv+(pf+ph)/2,piv);
    if(p.free){var fu=(f.fl||0);an=[an[0]+fu*14,an[1]-fu*20];fN=fN.map(function(q){return [q[0]+fu*14,q[1]-fu*20]})}
    var kn=ik(hip,an,24,24,1);out.legN.push(ptsD([hip,kn,an]));out.footN.push(ptsD(fN,1));
    var hip2=[hip[0]-3,hip[1]],an2=[bx-20,G-8],kn2=ik(hip2,an2,24,24,1);out.legF.push(ptsD([hip2,kn2,an2]));out.footF.push(ptsD(footSide([bx-6,G],0),1));
    out.body.push([hip[0]+2,hip[1]-2,lean-4]);
   }else{
    // near leg = board leg (front of board), far leg depends on stance
    var mid=(pf+ph)/2,ballN=[bx+10+dx,top],thN=0,pivN='ball';
    if(f.raise){thN=f.raise}else if(f.toe){thN=-f.toe;pivN='heel'}
    if(f.stp!=null&&st==='stepup'){ /* handled below */ }
    if(onB){ballN=rot(ballN,mid,[bx+2,G-5]);thN+=mid}
    var anN=ankleSide(ballN,thN,pivN),fN2=footSide(ballN,thN,pivN);
    var hy=Math.min(anN[1]-45+drop,anN[1]-30),hx=anN[0]-2+shift;
    if(f.deep!=null){hy=anN[1]-45+f.deep*25;hx=anN[0]-2-f.deep*14}
    var farA=null,farFoot=null,farTh=0;
    if(st==='single'){var hip0=[hx,hy-jump];farA=[hx-22+(f.fl||0)*-6,hy+24-jump-(f.fl||0)*6];
     if(sp.fp==='front')farA=[hx+22,hy+30-jump];else if(sp.fp==='knee')farA=[hx+14,hy+24-jump];else if(sp.fp==='low')farA=[hx-10,hy+40-jump];
     if(f.plane!=null){var pu=f.plane;farA=[hx-22-pu*24,hy+24-pu*22]}
     if(f.deep!=null){var du=f.deep;farA=[hx-10+du*52,hy+30-du*24]}}
    else if(st==='double'){farA=[bx-30,G-8];}
    else if(st==='split'){farA=[bx-58,G-9];farTh=24}
    else if(st==='splitB'){ // rear foot on board (toes), front foot on floor forward
     var fb=[bx+64,G],fa=ankleSide(fb,0),ff=footSide(fb,0);var hyb=fa[1]-36+drop;var hxb=bx+30+shift*.3;
     ballN=rot([bx+16,top],mid,[bx+2,G-5]);var thb=34+mid;anN=ankleSide(ballN,thb);fN2=footSide(ballN,thb);
     var H2=[hxb,hyb];out.legN.push(ptsD([H2,ik(H2,fa,24,24,1),fa]));out.footN.push(ptsD(ff,1));
     out.legF.push(ptsD([[H2[0]-2,H2[1]],ik([H2[0]-2,H2[1]],anN,24,24,1),anN]));out.footF.push(ptsD(fN2,1));out.body.push([H2[0],H2[1],lean+4]);return;
    }
    else if(st==='lungeF'||st==='lungeR'){ // front foot travels onto board / back foot steps back
     var u=f.lng||0;
     if(st==='lungeF'){var stand=[bx-46,G],ballL=[lerp(bx-30,bx+10,u),lerp(G,top,u)-Math.sin(u*Math.PI)*14];var back=[bx-46,G];
      var hipL=[lerp(bx-48,bx-18,u),lerp(G-48,G-34-14*0,u)+u*4];var aB=ankleSide(back,u*28),fB=footSide(back,u*28);var aF=ankleSide(ballL,0),fF=footSide(ballL,0);
      out.legN.push(ptsD([hipL,ik(hipL,aF,24,24,1),aF]));out.footN.push(ptsD(fF,1));out.legF.push(ptsD([[hipL[0]-2,hipL[1]],ik([hipL[0]-2,hipL[1]],aB,24,24,1),aB]));out.footF.push(ptsD(fB,1));out.body.push([hipL[0],hipL[1],lean+u*3]);return}
     else {var front=rot([bx+10,top],mid,[bx+2,G-5]);var bk=[lerp(bx-2,bx-50,u),G-Math.sin(u*Math.PI)*10];var aF2=ankleSide(front,mid),fF2=footSide(front,mid);var aB2=ankleSide(bk,u*28),fB2=footSide(bk,u*28);
      var hipR=[lerp(bx-6,bx-20,u),lerp(G-56,G-38,u)];out.legN.push(ptsD([hipR,ik(hipR,aF2,24,24,1),aF2]));out.footN.push(ptsD(fF2,1));out.legF.push(ptsD([[hipR[0]-2,hipR[1]],ik([hipR[0]-2,hipR[1]],aB2,24,24,1),aB2]));out.footF.push(ptsD(fB2,1));out.body.push([hipR[0],hipR[1],lean]);return}
    }
    else if(st==='stepup'||st==='stepdown'){
     var u2=f.stp||0;
     if(st==='stepup'){var floorB=[bx-34,G];var bb=[bx+10,top];var hipS=[lerp(bx-36,bx+2,u2),lerp(G-50,top-48,u2)];
      var aOn=ankleSide(bb,0),fOn=footSide(bb,0);var trail=[lerp(bx-34,bx-14,u2),lerp(G,G-22,u2)];var aT=ankleSide(trail,u2*10),fT=footSide(trail,u2*10);
      out.legN.push(ptsD([hipS,ik(hipS,aOn,24,24,1),aOn]));out.footN.push(ptsD(fOn,1));out.legF.push(ptsD([[hipS[0]-2,hipS[1]],ik([hipS[0]-2,hipS[1]],aT,24,24,1),aT]));out.footF.push(ptsD(fT,1));out.body.push([hipS[0],hipS[1],lean+u2*2]);return}
     else {var stepTop=G-26,stand2=[bx-40,stepTop],hipD=[bx-44+u2*14,stepTop-48+u2*16];var aSt=ankleSide(stand2,0),fSt=footSide(stand2,0);var land=[lerp(bx-20,bx+10,u2),lerp(stepTop-6,top,u2)];var aL=ankleSide(land,(1-u2)*12),fL=footSide(land,(1-u2)*12);
      out.legN.push(ptsD([hipD,ik(hipD,aL,24,24,1),aL]));out.footN.push(ptsD(fL,1));out.legF.push(ptsD([[hipD[0]-2,hipD[1]],ik([hipD[0]-2,hipD[1]],aSt,24,24,1),aSt]));out.footF.push(ptsD(fSt,1));out.body.push([hipD[0],hipD[1],lean+u2*3]);return}
    }
    else if(st==='halfkneel'){ // back knee on floor, front foot on board
     var hipK=[bx-24+shift,G-40+drop*.3];var knee=[bx-30,G-4];var toeB=[bx-56,G-2];
     out.legF.push(ptsD([hipK,knee,toeB]));out.footF.push(ptsD([[toeB[0]-4,toeB[1]-4],[toeB[0]-10,toeB[1]+2],[toeB[0]+2,toeB[1]+2],[toeB[0]+2,toeB[1]-2]],1));
     out.legN.push(ptsD([hipK,ik(hipK,anN,24,24,1),anN]));out.footN.push(ptsD(fN2,1));out.body.push([hipK[0],hipK[1],lean+4]);return;
    }
    else if(st==='wall'){farA=[bx-8,G-8];}
    else farA=[bx-30,G-8];
    var Hh=[hx,hy-jump];anN=[anN[0],anN[1]-jump];fN2=fN2.map(function(q){return [q[0],q[1]-jump]});
    out.legN.push(ptsD([Hh,ik(Hh,anN,24,24,1),anN]));out.footN.push(ptsD(fN2,1));
    var Hf=[Hh[0]-2,Hh[1]];
    if(st==='single'){var fa2=[farA[0],farA[1]];out.legF.push(ptsD([Hf,ik(Hf,fa2,24,24,1),fa2]));out.footF.push(ptsD(f.deep!=null&&f.deep>.4?footSide([fa2[0]+17,fa2[1]-4],-20):(sp.fp==='front'||sp.fp==='knee'?footSide([fa2[0]+15,fa2[1]+6],6):footSide([fa2[0]+15,fa2[1]+10],38+(f.plane||0)*40)),1))}
    else {var fb2=[farA[0]+14,G];var th2=farTh;if(st==='double'&&f.raise)th2=f.raise;var fa3=ankleSide(fb2,th2);out.legF.push(ptsD([Hf,ik(Hf,fa3,24,24,1),fa3]));out.footF.push(ptsD(footSide(fb2,th2),1))}
    out.body.push([Hh[0],Hh[1],lean]);
   }
  }else{ // front view: Bean faces the viewer. Board leg = viewer-left leg.
   var mid2=(pf+ph)/2,hike=f.hike||0;
   var aB0=[bx,top-7],fdeg=onB?pf:0;
   if(onB){aB0=rot([bx,top-6],pf,[bx,G-5])}
   if(st==='seated'){ // sitting on a chair, thighs toward the viewer
    var sh=[bx+9,G-70],sL=[bx,G-66],sR=[bx+18,G-66],skL=[bx-3,G-58],aRs=[bx+32,G-7],skR=[bx+31,G-58];
    if(f.fl){aRs=[bx+32+f.fl*8,G-7-f.fl*22];}
    out.legN.push(ptsD([sL,skL,aB0]));out.footN.push(ptsD(footFront(aB0,fdeg,1.05),1));
    out.legF.push(ptsD([sR,skR,aRs]));out.footF.push(ptsD(footFront(aRs,0),1));
    out.body.push([sh[0],sh[1],(lean||0)*.5]);out.ball.push(f.ball||null);return;
   }
   var hipC=[bx+9+(shift||0)-(jump?0:0),aB0[1]-40+drop-jump];
   var hL=[hipC[0]-9,hipC[1]+hike],hR=[hipC[0]+9,hipC[1]-hike];
   var aL2=[aB0[0]+(f.dx||0),aB0[1]-jump-(f.lift||0)];
   var kL=[lerp(hL[0],aL2[0],.5)-(f.valg?-f.valg:0)-(drop*.12),lerp(hL[1],aL2[1],.5)];
   if(st==='single'||st==='seated'){
    var fl=f.fl||0,rc=f.reach,ru=f.ru||0;
    var aR=[hR[0]+8+fl*16,hR[1]+30-fl*4];
    var FP=sp.fp,kRx=null;if(FP==='side'){aR=[hR[0]+30,hR[1]+28];kRx=[hR[0]+18,hR[1]+12]}else if(FP==='knee'){aR=[hR[0]+5,hR[1]+30];kRx=[hR[0]+9,hR[1]+9]}else if(FP==='cross'){aR=[hR[0]-8,hR[1]+36];kRx=[hR[0]+8,hR[1]+18]}else if(FP==='low'){aR=[hR[0]+14,hR[1]+40];kRx=[hR[0]+9,hR[1]+20]}
    if(rc!=null){var dirs=[[22,8],[30,30],[-6,34]];aR=[hR[0]+4+dirs[rc][0]*ru,hR[1]+34-ru*2];if(rc===2)aR=[hR[0]+2,hR[1]+36+ru*0];}
    if(f.hike!=null)aR=[hR[0]+3,hR[1]+33];
    var kR=[lerp(hR[0],aR[0],.5)+6,lerp(hR[1],aR[1],.5)-4];if(kRx&&rc==null&&!f.tree&&!fl)kR=kRx;
    if(f.tree){aR=[kL[0]+7,kL[1]+2];kR=[hR[0]+26,hR[1]+20]}
    out.legF.push(ptsD([hR,kR,aR]));out.footF.push(ptsD(footFront(aR,f.tree?-70:10),1));
   }else{ // double: right foot on the floor beside the board
    var aR2=[bx+30+(f.dx||0),G-7-(f.lift||0)-jump];var kR2=[lerp(hR[0],aR2[0],.5)+(drop*.12)+(f.valg?-f.valg:0),lerp(hR[1],aR2[1],.5)];
    out.legF.push(ptsD([hR,kR2,aR2]));out.footF.push(ptsD(footFront(aR2,0),1));
   }
   out.legN.push(ptsD([hL,kL,aL2]));out.footN.push(ptsD(footFront(aL2,fdeg+(f.toe?0:0),1.05),1));
   out.body.push([hipC[0],hipC[1]-2,(f.lean||0)+hike*1.2]);
  }
  out.ball.push(f.ball||null);
 });
 // assemble
 var s='<svg class="ill bean" viewBox="0 0 240 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true"><defs><marker id="bah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="'+AR+'"/></marker></defs>';
 s+='<rect width="240" height="170" rx="18" fill="#fff7ee"/>';
 var mir=o.mirror?' transform="translate(240,0) scale(-1,1)"':'';
 s+='<g'+mir+'>';
 if(sp.wall)s+=wallR(sp.wall);
 s+='<rect x="0" y="'+G+'" width="240" height="'+(170-G)+'" fill="'+FL+'"/><line x1="0" y1="'+G+'" x2="240" y2="'+G+'" stroke="#b7c4d2" stroke-width="2"/>';
 if(st==='seated'&&v==='side')s+=chair(bx-46);
 if(st==='seated'&&v==='front')s+='<rect x="'+(bx-20)+'" y="'+(G-118)+'" width="58" height="52" rx="8" fill="#c98b52" stroke="#7a4a2b" stroke-width="2"/><rect x="'+(bx-24)+'" y="'+(G-70)+'" width="66" height="9" rx="4" fill="#b87a44" stroke="#7a4a2b" stroke-width="2"/><rect x="'+(bx-20)+'" y="'+(G-62)+'" width="5" height="62" fill="#a86c38"/><rect x="'+(bx+33)+'" y="'+(G-62)+'" width="5" height="62" fill="#a86c38"/>';
 if(st==='stepdown'&&v==='side')s+=step(bx-68,46,26);
 if(sp.stepbox&&sp.stepbox.length)s+=step(sp.stepbox[0],sp.stepbox[1],sp.stepbox[2]);
 if(sp.guide)s+=sp.guide;
if(sp.table)s+=table(v==='side'?bx+40:bx+56);
 if(d){s+=v==='side'?boardSide(bx,d,out.pf,out.ph,dur):boardFront(bx,d,out.pf,out.ph,dur)}
 var fillL='fill="none" stroke-linecap="round" stroke-linejoin="round"';
 function leg(ds,far){return pathA(ds,dur,fillL+' stroke="'+OLB+'" stroke-width="12"'+(far?' opacity=".9"':''))+pathA(ds,dur,fillL+' stroke="'+(far?LEGF:LEG)+'" stroke-width="7.5"')}
 function ft(ds,far){return pathA(ds,dur,'fill="'+(far?LEGF:LEG)+'" stroke="'+OLB+'" stroke-width="2.6" stroke-linejoin="round"')}
 if(out.legF.length===out.body.length){s+=leg(out.legF,1)+ft(out.footF,1)}
 // body
 var bt=out.body.map(function(b){return r1(b[0])+','+r1(b[1])}),br=out.body.map(function(b){return r1(b[2])});
 var faceAnim='';
 if(sp.head){faceAnim=animT('translate',sp.head==='nod'?['0,0','0,-3','0,0','0,3','0,0']:['0,0','-6,0','0,0','6,0','0,0'],dur*1.5)}
 s+='<g transform="translate('+bt[0]+')">'+(same(bt)?'':animT('translate',bt,dur))+'<g transform="rotate('+br[0]+')">'+(same(br)?'':animT('rotate',br,dur))+body({view:v,eyes:sp.eyes,faceAnim:faceAnim},id)+'</g></g>';
 s+=leg(out.legN,0)+ft(out.footN,0);
 if(sp.dome){s+='<ellipse cx="'+(v==='side'?bx-2:bx)+'" cy="'+(G-(d?18:4))+'" rx="7" ry="3" fill="'+AR+'" opacity=".35">'+anim('opacity',['.1','.55','.1'],dur)+'</ellipse>'}
 if(sp.glow){s+='<ellipse cx="'+sp.glow[0]+'" cy="'+sp.glow[1]+'" rx="'+(sp.glow[2]||9)+'" ry="'+(sp.glow[3]||5)+'" fill="'+AR+'" opacity=".3">'+anim('opacity',['.12','.45','.12'],2.4)+'</ellipse>'}
 s+='</g>';
 // overlays (not mirrored): arrows, ball, captions
 if(sp.arrows){s+='<g'+mir+'>'+sp.arrows.map(arrowP).join('')+'</g>'}
 if(sp.ball){var bx2=o.mirror?60:180;var bp=sp.ball==='bounce'?'M'+bx2+',96 L'+bx2+',146 L'+bx2+',96':sp.ball==='toss'?'M200,40 Q150,0 '+(o.mirror?140:100)+',58 Q150,10 200,40':sp.ball==='wall'?'M222,30 L'+(o.mirror?150:90)+',62 L222,30':'M196,70 Q170,20 120,52 Q170,20 196,70';
  s+='<circle r="7" fill="#ff9f4a" stroke="#b2441b" stroke-width="2"><animateMotion dur="'+(dur*1.2)+'s" repeatCount="indefinite" path="'+bp+'"/></circle>'}
 if(sp.tgt){s+=sp.tgt.map(function(q){return '<circle cx="'+(o.mirror?240-q[0]:q[0])+'" cy="'+q[1]+'" r="6" fill="#fff" stroke="'+BL+'" stroke-width="2.5"/><circle cx="'+(o.mirror?240-q[0]:q[0])+'" cy="'+q[1]+'" r="2" fill="'+BL+'"/>'}).join('')}
 if(sp.head==='turn'||sp.head==='nod'){var hc=out.body[0][0],hy0=out.body[0][1]-40;if(o.mirror)hc=240-hc;
  var hA=function(d){return '<path d="'+d+'" stroke="'+BL+'" stroke-width="3" stroke-linecap="round" marker-end="url(#bah)"/>'};
  s+=sp.head==='turn'?hA('M'+r1(hc-32)+','+r1(hy0)+' h-14')+hA('M'+r1(hc+32)+','+r1(hy0)+' h14'):hA('M'+r1(hc+36)+','+r1(hy0-6)+' v-12')+hA('M'+r1(hc+36)+','+r1(hy0+6)+' v12')}
 var ja=document.documentElement.lang==='ja';var c=sp.cap?(ja?sp.cap[1]:sp.cap[0]):'';
 if(c)s+=cap(c,20);
 if(sp.eyes==='closed')s+=cap(ja?'目を閉じる':'EYES CLOSED',c?40:20);
 return s+'</svg>';
}
window.PB_BEAN={render:render};
})();
