/* Mommy Bean: original parametric "Mom" demo figure (flat cartoon, SVG + SMIL). No third-party art.
   Pose = {v:'s'|'f', t:torso°, hd:head°, a:[uaN,faN,uaF,faF], l:[thN,shN,thF,shF], ft:[N,F], x, y, flip}
   Angles: 0 = straight down, +90 = forward (side view) / outward (front view), 180 = up. */
(function(){
"use strict";
var OL='#4a2c22',SKIN='#f8d9c2',HAIR='#e0694a',HAIRD='#c4533a',TOP='#a9d3a0',TOPD='#8cbd84',CARD='#f5cf4f',CARDD='#e2b636',LEGC='#9a9aa6',LEGD='#85858f',SHOE='#c7a7a3',AR='#ff6f61',FL='#f3e3b5';
var PAL0={SKIN:SKIN,HAIR:HAIR,HAIRD:HAIRD,TOP:TOP,TOPD:TOPD,CARD:CARD,CARDD:CARDD,LEGC:LEGC,LEGD:LEGD,SHOE:SHOE},
 PALP={SKIN:'#f3cfb3',HAIR:'#5a3a2a',HAIRD:'#3e2619',TOP:'#f4b9b6',TOPD:'#e39e9a',CARD:'#f4b9b6',CARDD:'#e39e9a',LEGC:'#cfa266',LEGD:'#b88c52',SHOE:'#c9958a'};
function setPal(p){SKIN=p.SKIN;HAIR=p.HAIR;HAIRD=p.HAIRD;TOP=p.TOP;TOPD=p.TOPD;CARD=p.CARD;CARDD=p.CARDD;LEGC=p.LEGC;LEGD=p.LEGD;SHOE=p.SHOE}
/* bump centre (front view) and 2-bone IK for hands placed on a target */
function bumpC(J){return [J.P[0]+J.u[0]*15+J.n[0]*0,J.P[1]+J.u[1]*15]}
function ik(J,k,T,bend){var S=J['S'+k];if(!S)return;var dx=T[0]-S[0],dy=T[1]-S[1],d=Math.hypot(dx,dy),a1=LEN.ua,a2=LEN.fa;d=Math.max(Math.abs(a1-a2)+0.5,Math.min(a1+a2-0.5,d));var ux=dx/Math.hypot(dx,dy),uy=dy/Math.hypot(dx,dy),a=(a1*a1-a2*a2+d*d)/(2*d),h=Math.sqrt(Math.max(0,a1*a1-a*a));
 J['E'+k]=[S[0]+ux*a-uy*h*bend,S[1]+uy*a+ux*h*bend];J['W'+k]=[S[0]+ux*d,S[1]+uy*d]}
var LEN={tor:44,neck:15,ua:23,fa:21,th:30,sh:29,ft:11};
var UID=0;
function r1(v){return Math.round(v*10)/10}
function dS(a){var r=a*Math.PI/180;return [Math.sin(r),Math.cos(r)]}
function pt(p,ang,len,side){var d=dS(ang);return [p[0]+d[0]*len*side,p[1]+d[1]*len]}
function M(p){return r1(p[0])+','+r1(p[1])}
function circ(c,r){return 'M'+r1(c[0]-r)+','+r1(c[1])+' a'+r+','+r+' 0 1,0 '+(2*r)+',0 a'+r+','+r+' 0 1,0 '+(-2*r)+',0'}
/* forward kinematics -> joint map */
function fk(p,bump){
 var v=p.v||'s',t=p.t||0,hd=p.hd||0,a=p.a||[0,0,0,0],l=p.l||[0,0,0,0],ft=p.ft||[90,90];
 var P=[0,0],J={v:v,bump:bump};
 var N=pt(P,180-t,LEN.tor,1);
 J.P=P;J.N=N;var u=[N[0]-P[0],N[1]-P[1]],ul=Math.hypot(u[0],u[1]);u=[u[0]/ul,u[1]/ul];J.u=u;
 var n=[-u[1],u[0]];J.n=n; // front normal (side) / viewer-right (front)
 J.H=pt(N,180-t-hd,LEN.neck,1);J.ha=t+hd;
 if(v==='s'){
  var S=[N[0]-u[0]*4,N[1]-u[1]*4],Hp=[P[0],P[1]];
  ['N','F'].forEach(function(k,i){
   var E=pt(S,a[i*2],LEN.ua,1),W=pt(E,a[i*2+1],LEN.fa,1);J['S'+k]=S;J['E'+k]=E;J['W'+k]=W;
   var K=pt(Hp,l[i*2],LEN.th,1),A=pt(K,l[i*2+1],LEN.sh,1),T=pt(A,ft[i],LEN.ft,1);J['Hp'+k]=Hp;J['K'+k]=K;J['A'+k]=A;J['T'+k]=T;
  });
 }else{
  var sw=14,hw=9;
  [['L',-1],['R',1]].forEach(function(s,i){
   var sd=s[1],S=[N[0]+n[0]*sw*sd+u[0]*-3,N[1]+n[1]*sw*sd+u[1]*-3],Hp=[P[0]+n[0]*hw*sd,P[1]+n[1]*hw*sd];
   var E=pt(S,a[i*2],LEN.ua,sd),W=pt(E,a[i*2+1],LEN.fa,sd);
   var K=pt(Hp,l[i*2],LEN.th,sd),A=pt(K,l[i*2+1],LEN.sh,sd),T=[A[0]+sd*(ft[i]===90?3:6),A[1]+(ft[i]===90?5:3)];
   J['S'+s[0]]=S;J['E'+s[0]]=E;J['W'+s[0]]=W;J['Hp'+s[0]]=Hp;J['K'+s[0]]=K;J['A'+s[0]]=A;J['T'+s[0]]=T;
  });
 }
 return J;
}
function each(J,f){Object.keys(J).forEach(function(k){if(Array.isArray(J[k])&&J[k].length===2&&typeof J[k][0]==='number'&&k!=='u'&&k!=='n')f(k,J[k])})}
var RAD={P:10,N:7,H:14,KN:5,KF:5,KL:5,KR:5,AN:4,AF:4,AL:4,AR:4,TN:3,TF:3,TL:3,TR:3,WN:3,WF:3,WL:3,WR:3,EN:4,EF:4,EL:4,ER:4};
function lowY(J){var m=-1e9;each(J,function(k,p){var r=RAD[k];if(r==null)return;if(p[1]+r>m)m=p[1]+r});return m}
function shift(J,dx,dy){var o={};Object.keys(J).forEach(function(k){var p=J[k];o[k]=(Array.isArray(p)&&p.length===2&&typeof p[0]==='number'&&k!=='u'&&k!=='n')?[p[0]+dx,p[1]+dy]:p});return o}
/* shape paths (constant command structure so SMIL can morph) */
function limb(a,b,c){return 'M'+M(a)+' L'+M(b)+' L'+M(c)}
function torsoSide(J){
 var P=J.P,N=J.N,u=J.u,n=J.n,b=J.bump||0;
 function q(f,o){return [P[0]+u[0]*44*f+n[0]*o,P[1]+u[1]*44*f+n[1]*o]}
 var back0=q(-0.05,-11),back1=q(0.55,-12),back2=q(1.0,-7),fr2=q(1.0,6),chest=q(0.78,11),bel=q(0.38,10+b),fr0=q(-0.05,10),bot=q(-0.2,0);
 return 'M'+M(back0)+' C'+M(q(0.2,-13))+' '+M(q(0.4,-12.5))+' '+M(back1)+' C'+M(q(0.75,-11.5))+' '+M(q(0.95,-9))+' '+M(back2)+
  ' C'+M(q(1.06,-2))+' '+M(q(1.06,3))+' '+M(fr2)+' C'+M(q(0.92,11))+' '+M(q(0.85,12))+' '+M(chest)+
  ' C'+M(q(0.66,10+b*0.35))+' '+M(q(0.58,11+b))+' '+M(bel)+' C'+M(q(0.18,10+b*0.9))+' '+M(q(0.05,11))+' '+M(fr0)+
  ' C'+M(q(-0.14,8))+' '+M(q(-0.2,4))+' '+M(bot)+' C'+M(q(-0.2,-5))+' '+M(q(-0.14,-10))+' '+M(back0)+' Z';
}
function cardSide(J){ // cardigan back panel
 var P=J.P,u=J.u,n=J.n;function q(f,o){return [P[0]+u[0]*44*f+n[0]*o,P[1]+u[1]*44*f+n[1]*o]}
 return 'M'+M(q(0.05,-12))+' C'+M(q(0.3,-13.5))+' '+M(q(0.6,-13))+' '+M(q(1.0,-7.5))+' L'+M(q(1.0,-1))+' C'+M(q(0.7,-3))+' '+M(q(0.35,-3))+' '+M(q(0.05,-3))+' Z';
}
function torsoFront(J){
 var P=J.P,u=J.u,n=J.n;function q(f,o){return [P[0]+u[0]*44*f+n[0]*o,P[1]+u[1]*44*f+n[1]*o]}
 return 'M'+M(q(1.02,-15))+' C'+M(q(1.08,-6))+' '+M(q(1.08,6))+' '+M(q(1.02,15))+' C'+M(q(0.7,15))+' '+M(q(0.35,13))+' '+M(q(-0.12,13))+
  ' C'+M(q(-0.22,6))+' '+M(q(-0.22,-6))+' '+M(q(-0.12,-13))+' C'+M(q(0.35,-13))+' '+M(q(0.7,-15))+' '+M(q(1.02,-15))+' Z';
}
function cardFront(J,sd){
 var P=J.P,u=J.u,n=J.n;function q(f,o){return [P[0]+u[0]*44*f+n[0]*o*sd,P[1]+u[1]*44*f+n[1]*o*sd]}
 return 'M'+M(q(1.02,15.5))+' C'+M(q(0.7,15.5))+' '+M(q(0.35,13.5))+' '+M(q(-0.1,13.5))+' L'+M(q(-0.1,8))+' C'+M(q(0.3,7))+' '+M(q(0.7,7))+' '+M(q(1.0,6))+' Z';
}
function bumpFront(J){
 var P=J.P,u=J.u,n=J.n,b=J.bump||0,c=[P[0]+u[0]*15,P[1]+u[1]*15],rx=7+b*0.55,ry=6+b*0.5;
 return 'M'+M([c[0]-n[0]*rx,c[1]-n[1]*rx])+' C'+M([c[0]-n[0]*rx+u[0]*ry*1.3,c[1]-n[1]*rx+u[1]*ry*1.3])+' '+M([c[0]+n[0]*rx+u[0]*ry*1.3,c[1]+n[1]*rx+u[1]*ry*1.3])+' '+M([c[0]+n[0]*rx,c[1]+n[1]*rx])+
  ' C'+M([c[0]+n[0]*rx-u[0]*ry*1.2,c[1]+n[1]*rx-u[1]*ry*1.2])+' '+M([c[0]-n[0]*rx-u[0]*ry*1.2,c[1]-n[1]*rx-u[1]*ry*1.2])+' '+M([c[0]-n[0]*rx,c[1]-n[1]*rx])+' Z';
}
function foot(A,T){return 'M'+M(A)+' L'+M(T)}
/* ---- animation helpers ---- */
function spl(n){var a=[];for(var i=0;i<n;i++)a.push('.42 0 .58 1');return a.join(';')}
function kts(n){var a=[];for(var i=0;i<=n;i++)a.push(r1(i/n*1000)/1000);return a.join(';')}
function same(a){for(var i=1;i<a.length;i++)if(a[i]!==a[0])return false;return true}
function ap(ds,dur,attrs){return '<path d="'+ds[0]+'" '+attrs+'>'+(same(ds)?'':'<animate attributeName="d" values="'+ds.join(';')+'" dur="'+dur+'s" repeatCount="indefinite" calcMode="spline" keyTimes="'+kts(ds.length-1)+'" keySplines="'+spl(ds.length-1)+'"/>')+'</path>'}
function at(type,vals,dur){return same(vals)?'':'<animateTransform attributeName="transform" type="'+type+'" values="'+vals.join(';')+'" dur="'+dur+'s" repeatCount="indefinite" calcMode="spline" keyTimes="'+kts(vals.length-1)+'" keySplines="'+spl(vals.length-1)+'"/>'}
function st(c,w,extra){return 'fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'+(extra||'')}
function fl(c,w){return 'fill="'+c+'" stroke="'+OL+'" stroke-width="'+(w||2.4)+'" stroke-linejoin="round"'}
/* head (drawn at origin, rotated by torso+head angle) */
function headSvg(v,ex,hs){
 var s='';
 if(hs==='partner'){ // short curly hair, front view
  s+='<path d="M-14,-2 C-17,-12 -12,-21 -4,-21 C0,-25 8,-24 11,-19 C17,-17 18,-9 15,-2 Z" '+fl(HAIR)+'/>';
  s+='<ellipse cx="0" cy="1" rx="12" ry="12.5" '+fl(SKIN)+'/>';
  s+='<path d="M-13,-2 C-15,-8 -12,-15 -6,-15 C-4,-19 3,-19 5,-15 C10,-17 15,-12 13,-3 C11,-7 9,-8 7,-7 C5,-10 1,-10 -1,-8 C-4,-10 -8,-9 -9,-6 C-11,-6 -12,-4 -13,-2 Z" fill="'+HAIR+'" stroke="'+OL+'" stroke-width="2"/>';
  s+='<path d="M-7,1.5 q2.5,2 5,0 M2,1.5 q2.5,2 5,0" '+st(OL,1.8)+'/><ellipse cx="-8" cy="6" rx="2.4" ry="1.5" fill="#f4a6a0" opacity=".8"/><ellipse cx="8" cy="6" rx="2.4" ry="1.5" fill="#f4a6a0" opacity=".8"/><path d="M-3.5,6.5 q3.5,3.5 7,0" '+st(OL,1.7)+'/>';
  return s;
 }
 if(v==='s'){ // profile facing +x
  s+='<path d="M-15,-2 C-17,-14 -10,-21 0,-21 C10,-21 15,-15 15,-6 L13,3 C9,4 4,3 2,1 L-2,11 C-8,13 -14,10 -15,-2 Z" '+fl(HAIR)+'/>';
  s+='<path d="M-3,-10 C3,-12 10,-10 13,-5 C15,0 15,6 12,10 C9,14 2,14 -2,11 C-4,6 -4,-4 -3,-10 Z" '+fl(SKIN)+'/>';
  s+='<path d="M-4,-12 C2,-15 10,-13 14,-7 C10,-8 4,-8 -1,-6 Z" fill="'+HAIR+'" stroke="'+OL+'" stroke-width="2"/>';
  s+='<path d="M14,1 l2,1.5 -2,1" '+st(OL,1.6)+'/>';
  s+=(ex==='closed'||ex==='breath'?'<path d="M5,-1 q2.5,2 5,0" '+st(OL,1.8)+'/>':'<path d="M6,-2 q2,-2 4,0" '+st(OL,1.8)+'/>');
  s+='<ellipse cx="6.5" cy="4.5" rx="2.6" ry="1.6" fill="#f4a6a0" opacity=".85"/>';
  s+='<path d="M10,7 q2.5,1.6 4,-0.4" '+st(OL,1.6)+'/>';
  s+='<path d="M-8,-4 C-9,2 -9,8 -6,12" '+st(HAIRD,1.4)+'/>';
 }else{
  s+='<path d="M-17,10 C-19,-6 -14,-20 0,-20 C14,-20 19,-6 17,10 C14,13 9,13 7,9 L-7,9 C-9,13 -14,13 -17,10 Z" '+fl(HAIR)+'/>';
  s+='<ellipse cx="0" cy="0" rx="12.5" ry="12" '+fl(SKIN)+'/>';
  s+='<path d="M-13,-3 C-12,-15 12,-15 13,-3 C9,-7 4,-8 0,-8 C-4,-8 -9,-7 -13,-3 Z" fill="'+HAIR+'" stroke="'+OL+'" stroke-width="2"/>';
  s+='<path d="M-6,-6 v3 M-2,-7 v3 M2,-7 v3 M6,-6 v3" '+st(HAIRD,1.2)+'/>';
  if(ex==='closed'||ex==='breath')s+='<path d="M-7,1 q2.5,2 5,0 M2,1 q2.5,2 5,0" '+st(OL,1.8)+'/>';
  else s+='<path d="M-7,1.5 q2.5,-2.5 5,0 M2,1.5 q2.5,-2.5 5,0" '+st(OL,1.8)+'/>';
  s+='<ellipse cx="-8" cy="5" rx="2.6" ry="1.6" fill="#f4a6a0" opacity=".85"/><ellipse cx="8" cy="5" rx="2.6" ry="1.6" fill="#f4a6a0" opacity=".85"/>';
  s+=(ex==='breath'?'<ellipse cx="0" cy="7" rx="2" ry="1.6" fill="#b4574a" stroke="'+OL+'" stroke-width="1.2"/>':'<path d="M-3,6 q3,3 6,0" '+st(OL,1.7)+'/>');
 }
 return s;
}
/* props drawn from frame-0 joints (j) */
var PROPS={
 mat:function(j,o){var y=o.gy;return '<rect x="'+(o.cx-78)+'" y="'+(y-3)+'" width="156" height="6" rx="3" fill="#ff9fb2" stroke="'+OL+'" stroke-width="2"/>'},
 chair:function(j,o){var P=j.P,dir=o.flip?-1:1,x=P[0]-dir*6,y=P[1]+9,gy=o.gy;
  var bx=x-dir*14;return '<g '+st(OL,3)+'><path d="M'+r1(bx)+','+r1(y-46)+' L'+r1(bx)+','+gy+' M'+r1(bx)+','+r1(y)+' L'+r1(x+dir*14)+','+r1(y)+' L'+r1(x+dir*14)+','+gy+'"/></g>'+
  '<path d="M'+r1(bx)+','+r1(y-46)+' L'+r1(bx)+','+r1(y)+' L'+r1(x+dir*14)+','+r1(y)+'" '+st('#c98b5a',6)+' opacity=".0"/>'+
  '<rect x="'+r1(Math.min(bx,x+dir*14)-2)+'" y="'+r1(y-2)+'" width="'+r1(Math.abs(x+dir*14-bx)+4)+'" height="6" rx="3" fill="#c98b5a" stroke="'+OL+'" stroke-width="2"/>'+
  '<rect x="'+r1(bx-3)+'" y="'+r1(y-46)+'" width="6" height="36" rx="3" fill="#c98b5a" stroke="'+OL+'" stroke-width="2"/>'},
 ball:function(j,o){var P=j.P,r=Math.max(15,Math.min(24,(o.gy-P[1]-2)/2+(j.v==='f'?3:0))),x=P[0]+(o.ballx||0),y=o.gy-r;return '<circle cx="'+r1(x)+'" cy="'+r1(y)+'" r="'+r+'" fill="#8fc9e8" stroke="'+OL+'" stroke-width="2.4"/><path d="M'+r1(x-9)+','+r1(y-9)+' q5,-5 11,-4" '+st('#fff',3)+' opacity=".8"/>'},
 wall:function(j,o){var x=o.wallx!=null?o.wallx:(o.cx+(o.flip?-60:60));return '<rect x="'+(x-(o.flip?14:0))+'" y="8" width="14" height="'+(o.gy-8)+'" fill="#f7e6c4" stroke="'+OL+'" stroke-width="2"/>'},
 wedge:function(j,o){var P=j.P,N=j.N,dir=o.flip?-1:1,gy=o.gy,bx=N[0]-dir*14;return '<path d="M'+r1(P[0]+dir*2)+','+gy+' L'+r1(bx-dir*8)+','+gy+' L'+r1(bx-dir*8)+','+r1(N[1]-2)+' L'+r1(bx)+','+r1(N[1]-6)+' Z" fill="#cfe3f5" stroke="'+OL+'" stroke-width="2.2" stroke-linejoin="round"/>'},
 pillow:function(j,o){var H=j.H;return '<ellipse cx="'+r1(H[0])+'" cy="'+r1(o.gy-5)+'" rx="18" ry="6" fill="#fff" stroke="'+OL+'" stroke-width="2"/>'},
 bench:function(j,o){var N=j.N,dir=o.flip?-1:1,x0=N[0]-dir*30,x1=N[0]+dir*4,top=N[1]+8;return '<rect x="'+r1(Math.min(x0,x1))+'" y="'+r1(top)+'" width="34" height="'+r1(o.gy-top)+'" rx="5" fill="#b9a4d6" stroke="'+OL+'" stroke-width="2.2"/><rect x="'+r1(Math.min(x0,x1)-2)+'" y="'+r1(top-5)+'" width="38" height="9" rx="4" fill="#cdbbe6" stroke="'+OL+'" stroke-width="2"/>'},
 step:function(j,o){var x=o.stepx!=null?o.stepx:o.cx+10;return '<rect x="'+(x-24)+'" y="'+(o.gy-12)+'" width="48" height="12" rx="3" fill="#ffd38a" stroke="'+OL+'" stroke-width="2"/>'},
 counter:function(j,o){var x=o.wallx!=null?o.wallx:o.cx+(o.flip?-56:56);return '<rect x="'+(x-22)+'" y="'+(o.gy-62)+'" width="44" height="62" rx="4" fill="#f7e6c4" stroke="'+OL+'" stroke-width="2"/><rect x="'+(x-26)+'" y="'+(o.gy-66)+'" width="52" height="6" rx="3" fill="#d9b48a" stroke="'+OL+'" stroke-width="2"/>'},
 bottles:function(){return ''},
 towel:function(j,o){return '<rect x="'+r1(j.P[0]-30)+'" y="'+(o.gy-4)+'" width="60" height="4" rx="2" fill="#bfe3d0" stroke="'+OL+'" stroke-width="1.6"/>'}
};
/* magnified detail bubble (top corner), like a handbook close-up */
function anim(type,vals,dur,extra){return '<animateTransform attributeName="transform" type="'+type+'" values="'+vals+'" dur="'+dur+'s" repeatCount="indefinite"'+(extra||'')+' additive="sum"/>'}
var INSET={
 palms:function(d){var sk='#f8d9c2',sk2='#efc3a6',g='';
  // interlaced fingers seen from the palm side, palms pushed away; forearms turn in
  g+='<path d="M-15,26 L-10,8 M15,26 L10,8" '+st(OL,10)+'/><path d="M-15,26 L-10,8 M15,26 L10,8" '+st('#f5cf4f',6.5)+'/>';
  g+='<path d="M-17,6 C-19,-6 -14,-12 -6,-12 L6,-12 C14,-12 19,-6 17,6 C15,13 7,15 0,15 C-7,15 -15,13 -17,6 Z" '+fl(sk,2)+'/>';
  for(var i=0;i<8;i++){var x=-12.25+i*3.5;g+='<rect x="'+r1(x-1.6)+'" y="-19" width="3.2" height="9" rx="1.6" fill="'+(i%2?sk2:sk)+'" stroke="'+OL+'" stroke-width="1.2"/>'}
  g+='<path d="M-14,0 q3,6 9,7 M14,0 q-3,6 -9,7" '+st(OL,1.6)+'/><path d="M-4,2 q4,3 8,0" '+st('#d9a88c',1.3)+'/>';
  return '<g>'+anim('rotate','-14;14;-14',d,' calcMode="spline" keyTimes="0;.5;1" keySplines=".42 0 .58 1;.42 0 .58 1"')+g+'</g>'+
   '<path d="M-22,-4 A22,22 0 0 1 -12,-20" '+st(AR,2.6)+' marker-end="url(#ahI)"/><path d="M22,-4 A22,22 0 0 0 12,-20" '+st(AR,2.6)+' marker-end="url(#ahI)"/>'},
 foot:function(d){var sk='#f8d9c2',g='';
  var toes='';for(var i=0;i<5;i++){var y=-3+i*1.6,base=[17,y];toes+='<g transform="translate(17,'+r1(y-1)+')"><ellipse cx="4" cy="0" rx="4.2" ry="2.2" '+fl(sk,1.3)+'>'+'</ellipse>'+'<animateTransform attributeName="transform" type="rotate" values="'+((i-2)*-14)+';35;'+((i-2)*-14)+'" dur="'+d+'s" repeatCount="indefinite" additive="sum"/></g>'}
  g+='<g transform="translate(-12,-6)">'+anim('rotate','-30;32;-30',d,' calcMode="spline" keyTimes="0;.5;1" keySplines=".42 0 .58 1;.42 0 .58 1"')+
   '<g transform="translate(12,6)"><path d="M-17,-8 C-19,2 -16,7 -8,7 L16,4 C20,3 20,-4 16,-5 L-6,-9 Z" '+fl(sk,2)+'/>'+toes+'</g></g>';
  return '<g transform="translate(-2,-2) scale(.82)"><path d="M-15,-34 L-12,-8" '+st(OL,12)+'/><path d="M-15,-34 L-12,-8" '+st('#9a9aa6',8)+'/>'+g+'</g>'},
 thumbs:function(d){var sk='#f8d9c2',g='';
  g+='<path d="M-2,24 C-11,24 -12,14 -10,6 C-8,-2 -13,-10 -11,-18 C-9,-26 9,-27 11,-18 C13,-10 8,-2 9,8 C10,17 7,24 -2,24 Z" '+fl(sk,2)+'/>';
  [[-8,-24,3.6],[-2,-27,3.2],[3,-27,2.9],[7.5,-25,2.6],[11,-22,2.3]].forEach(function(t){g+='<circle cx="'+t[0]+'" cy="'+(t[1]+1)+'" r="'+t[2]+'" '+fl(sk,1.4)+'/>'});
  g+='<ellipse cx="-5" cy="2" rx="4" ry="9" fill="#f4a6a0" opacity=".45"/>';
  var th='<g>'+'<animateTransform attributeName="transform" type="translate" values="-5,12;-5,-6;-5,12" dur="'+(d*2)+'s" repeatCount="indefinite"/>'+
   '<ellipse cx="-4" cy="0" rx="4" ry="6" '+fl('#efc3a6',1.6)+'><animate attributeName="ry" values="6;5;6" dur="'+(d/2)+'s" repeatCount="indefinite"/></ellipse><ellipse cx="4" cy="0" rx="4" ry="6" '+fl('#efc3a6',1.6)+'><animate attributeName="ry" values="6;5;6" dur="'+(d/2)+'s" repeatCount="indefinite"/></ellipse>'+
   '<circle r="9" fill="none" stroke="'+AR+'" stroke-width="1.6"><animate attributeName="r" values="7;12;7" dur="'+(d/2)+'s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0;.9" dur="'+(d/2)+'s" repeatCount="indefinite"/></circle></g>';
  return g+th}
};
function insetSvg(name,dur,x,y,sc){if(!INSET[name])return '';return '<g transform="translate('+x+','+y+') scale('+(sc||1.18)+')"><circle r="31" fill="#fff" stroke="'+OL+'" stroke-width="2.2"/><clipPath id="icl'+UID+'"><circle r="29"/></clipPath><g clip-path="url(#icl'+UID+')">'+INSET[name](dur)+'</g></g>'}
/* main render */
function render(spec,opt){
 opt=opt||{};var id='m'+(++UID),bump=opt.bump!=null?opt.bump:0,dur=spec.dur||3,flip=!!spec.flip,gy=152;
 var kf=spec.kf.slice();if(opt.thumb){kf=[kf[spec.tk!=null?spec.tk:(kf.length>1?1:0)]]}else if(kf.length>1&&!spec.noLoop)kf.push(kf[0]);
 var js=kf.map(function(p){return fk(p,p.bump!=null?p.bump:bump)});
 // ground each frame (unless fixed), keep x from frame 0
 var j0=js[0],minx=1e9,maxx=-1e9;each(j0,function(k,p){if(RAD[k]==null)return;minx=Math.min(minx,p[0]-RAD[k]);maxx=Math.max(maxx,p[0]+RAD[k])});
 var cx=120+(spec.dx||0),dx=cx-(minx+maxx)/2;
 if(spec.groundFirst){var dy0=gy-lowY(js[0]);js=js.map(function(J,i){return shift(J,dx+(kf[i].sx||0),dy0+(kf[i].lift||0))})}
 else js=js.map(function(J,i){var p=kf[i];return shift(J,dx+(p.sx||0),(p.fixY!=null?p.fixY:gy-lowY(J))+(p.lift||0))});
 var o={gy:gy,cx:cx,flip:flip,ballx:spec.ballx,wallx:spec.wallx,stepx:spec.stepx};
 var v=js[0].v,s='';
 // scene
 var bg=opt.bg||'#fff3c8';
 if(spec.zoom&&!opt.thumb)s+='<rect x="-80" y="-80" width="400" height="330" fill="'+bg+'"/>';s+='<rect width="240" height="170" rx="18" fill="'+bg+'"/><circle cx="'+cx+'" cy="84" r="62" fill="#fffaf0" opacity=".9"/>';
 s+='<rect x="'+(spec.zoom?-80:0)+'" y="'+gy+'" width="'+(spec.zoom?400:240)+'" height="'+(spec.zoom?60:18)+'" fill="'+FL+'"/><line x1="0" y1="'+gy+'" x2="240" y2="'+gy+'" stroke="#e2cf98" stroke-width="2"/>';
 (spec.props||[]).forEach(function(pn){if(pn==='ballFront')s+=PROPS.ball(js[0],o);else if(PROPS[pn])s+=PROPS[pn](flip?mirrorJ(js[0]):js[0],o)});
 function mirrorJ(J){return J}
 function drawFig(js,v,face,headBehind,bump,hstyle){var D=function(f){return js.map(f)},fig='';
 if(v==='s'){
  // far limbs (darker)
  fig+=ap(D(function(J){return limb(J.HpF,J.KF,J.AF)}),dur,st(OL,12.5))+ap(D(function(J){return limb(J.HpF,J.KF,J.AF)}),dur,st(LEGD,8.5));
  fig+=ap(D(function(J){return foot(J.AF,J.TF)}),dur,st(OL,9))+ap(D(function(J){return foot(J.AF,J.TF)}),dur,st('#b3928e',5.5));
  fig+=ap(D(function(J){return limb(J.SF,J.EF,J.WF)}),dur,st(OL,10.5))+ap(D(function(J){return limb(J.SF,J.EF,J.WF)}),dur,st(CARDD,6.5));
  fig+=ap(D(function(J){return circ(J.WF,3.6)}),dur,fl(SKIN,2));
  // torso
  fig+=ap(D(torsoSide),dur,fl(TOP));
  fig+=ap(D(cardSide),dur,fl(CARD,2));
  // near leg
  fig+=ap(D(function(J){return limb(J.HpN,J.KN,J.AN)}),dur,st(OL,13))+ap(D(function(J){return limb(J.HpN,J.KN,J.AN)}),dur,st(LEGC,9));
  fig+=ap(D(function(J){return foot(J.AN,J.TN)}),dur,st(OL,9.5))+ap(D(function(J){return foot(J.AN,J.TN)}),dur,st(SHOE,6));
 }else{
  ['L','R'].forEach(function(k){
   fig+=ap(D(function(J){return limb(J['Hp'+k],J['K'+k],J['A'+k])}),dur,st(OL,13))+ap(D(function(J){return limb(J['Hp'+k],J['K'+k],J['A'+k])}),dur,st(LEGC,9));
   fig+=ap(D(function(J){return foot(J['A'+k],J['T'+k])}),dur,st(OL,10))+ap(D(function(J){return foot(J['A'+k],J['T'+k])}),dur,st(SHOE,6.5));
  });
  fig+=ap(D(torsoFront),dur,fl(TOP));
  if(bump>0.5)fig+=ap(D(bumpFront),dur,'fill="'+TOPD+'" stroke="'+OL+'" stroke-width="1.6" opacity=".55"');
  fig+=ap(D(function(J){return cardFront(J,-1)}),dur,fl(CARD,2))+ap(D(function(J){return cardFront(J,1)}),dur,fl(CARD,2));
 }
 // head
 var hv=D(function(J){return r1(J.H[0])+','+r1(J.H[1])}),hr=D(function(J){return r1(J.ha)});
  var headG='<g transform="translate('+hv[0]+')">'+at('translate',hv,dur)+'<g transform="rotate('+hr[0]+')">'+at('rotate',hr,dur)+headSvg(v,face,hstyle)+'</g></g>';
 if(headBehind)fig=headG+fig;
 // neck
 var neck=ap(D(function(J){var a=[J.N[0]-J.u[0]*1,J.N[1]-J.u[1]*1],b=[(J.N[0]+J.H[0])/2,(J.N[1]+J.H[1])/2];return 'M'+M(a)+' L'+M(b)}),dur,st(OL,9))+ap(D(function(J){var a=[J.N[0]-J.u[0]*1,J.N[1]-J.u[1]*1],b=[(J.N[0]+J.H[0])/2,(J.N[1]+J.H[1])/2];return 'M'+M(a)+' L'+M(b)}),dur,st(SKIN,5));
 fig=neck+fig;
 if(!headBehind)fig+=headG;
 // near arm(s) on top
 if(v==='s'){
  fig+=ap(D(function(J){return limb(J.SN,J.EN,J.WN)}),dur,st(OL,11))+ap(D(function(J){return limb(J.SN,J.EN,J.WN)}),dur,st(CARD,7));
  fig+=ap(D(function(J){return circ(J.WN,3.8)}),dur,fl(SKIN,2));
 }else{
  ['L','R'].forEach(function(k){
   fig+=ap(D(function(J){return limb(J['S'+k],J['E'+k],J['W'+k])}),dur,st(OL,11))+ap(D(function(J){return limb(J['S'+k],J['E'+k],J['W'+k])}),dur,st(CARD,7));
   fig+=ap(D(function(J){return circ(J['W'+k],3.8)}),dur,fl(SKIN,2));
  });
 }
 return fig}
 var D=function(f){return js.map(f)};
 // partner figure (behind), hands IK'd onto mom's bump
 var pjs=null;if(spec.partner&&!opt.thumb){var pk=spec.partner.kf.slice();if(pk.length>1&&!spec.noLoop)pk.push(pk[0]);var psc=spec.partner.scale||1;pjs=pk.map(function(p,i){var J=fk(p,0);J=shift(J,cx+(spec.partner.dx||22)-J.P[0],gy-lowY(J)+(p.lift||0));if(psc!==1){var ox=J.P[0];each(J,function(k,q){q[0]=ox+(q[0]-ox)*psc;q[1]=gy+(q[1]-gy)*psc})}return J});
  pjs.forEach(function(J,i){var m=js[i]||js[0],c=bumpC(m);ik(J,'L',[c[0]+2,c[1]-3],1);ik(J,'R',[c[0]+13,c[1]+3],-1)});}
 if(spec.handsTo){var ho=spec.handsOff||[[0,0],[0,0]];js.forEach(function(J){var T=J[spec.handsTo];if(!T)return;ik(J,'N',[T[0]+ho[0][0],T[1]+ho[0][1]],spec.bend||1);ik(J,'F',[T[0]+ho[1][0],T[1]+ho[1][1]],spec.bend||1)})}
 if(spec.handsOn==='bump')js.forEach(function(J){var c=bumpC(J),rx=7+(J.bump||0)*0.55;ik(J,'L',[c[0]-rx+4,c[1]+2],1);ik(J,'R',[c[0]+rx-8,c[1]+5],-1)});
 var fig='';
 if(pjs){setPal(PALP);fig+=drawFig(pjs,'f','smile',0,0,'partner');setPal(PAL0)}
 fig+=drawFig(js,v,spec.face||'smile',spec.headBehind,bump,'');
 if(pjs){setPal(PALP);var PD=function(f){return pjs.map(f)};['R'].forEach(function(k){fig+=ap(PD(function(J){return limb(J['S'+k],J['E'+k],J['W'+k])}),dur,st(OL,11))+ap(PD(function(J){return limb(J['S'+k],J['E'+k],J['W'+k])}),dur,st(CARD,7))});['L','R'].forEach(function(k){fig+=ap(PD(function(J){return circ(J['W'+k],3.8)}),dur,fl(SKIN,2))});setPal(PAL0)}
 // hand-held baby / bottles / ball between hands
 if(spec.hold){var hp=D(function(J){var a=J.WN||J.WL,b=J.WF||J.WR;return [(a[0]+b[0])/2,(a[1]+b[1])/2]});
  if(spec.hold==='baby')fig+=ap(hp.map(function(c){return circ([c[0],c[1]-4],9)}),dur,fl('#fff4dc',2))+ap(hp.map(function(c){return circ([c[0]+4,c[1]-8],5.5)}),dur,fl('#f2b544',1.8))+ap(hp.map(function(c){return circ([c[0]+1,c[1]-13],2.2)}),dur,fl('#f2b544',1.4));
  if(spec.hold==='bottle')fig+=ap(D(function(J){var a=J.WN||J.WL;return 'M'+M([a[0],a[1]-6])+' L'+M([a[0],a[1]+8])}),dur,st(OL,8))+ap(D(function(J){var a=J.WN||J.WL;return 'M'+M([a[0],a[1]-6])+' L'+M([a[0],a[1]+8])}),dur,st('#7fc8f8',4.5))+
   (v==='f'?ap(D(function(J){var a=J.WR;return 'M'+M([a[0],a[1]-6])+' L'+M([a[0],a[1]+8])}),dur,st(OL,8))+ap(D(function(J){var a=J.WR;return 'M'+M([a[0],a[1]-6])+' L'+M([a[0],a[1]+8])}),dur,st('#7fc8f8',4.5)):'');
 }
 if(flip)fig='<g transform="translate('+(2*cx)+',0) scale(-1,1)">'+fig+'</g>';
 s+=fig;
 // arrows / labels
 if(opt.thumb){var bx0=1e9,bx1=-1e9,by0=1e9;each(js[0],function(k,p){var rr=k==='H'?24:(RAD[k]||6);bx0=Math.min(bx0,p[0]-rr);bx1=Math.max(bx1,p[0]+rr);by0=Math.min(by0,p[1]-rr)});
  if(flip){var t0=2*cx-bx1,t1=2*cx-bx0;bx0=t0;bx1=t1}
  var vx=bx0-12,vw=bx1-bx0+24,vy=by0-10,vh=gy+10-vy;if(vw/vh<1.25){var nw=vh*1.25;vx-=(nw-vw)/2;vw=nw}else{var nh=vw/1.25;vy-=(nh-vh);vh=nh}
  if(vw>240){vw=240;vh=192;vx=0}vx=Math.max(0,Math.min(240-vw,vx));vy=Math.max(-20,vy);
  return '<svg class="ill mom thumb" viewBox="'+r1(vx)+' '+r1(vy)+' '+r1(vw)+' '+r1(vh)+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="-20" y="-40" width="280" height="230" fill="'+(opt.bg||'#fff3c8')+'"/>'+s+'</svg>'}
 (spec.arrows||[]).forEach(function(a){s+='<path d="'+a+'" '+st(AR,3.5)+' marker-end="url(#ah'+id+')" opacity=".9"/>'});
 if(spec.circ)spec.circ.forEach(function(k){var xs=0,ys=0,nn=0;js.forEach(function(J){if(J[k]){xs+=J[k][0];ys+=J[k][1];nn++}});if(!nn)return;var X0=xs/nn,Y0=ys/nn-4;if(flip)X0=2*cx-X0;var r=16,sd=X0<cx?-1:1;X0+=sd*8;function P(a){var t=a*Math.PI/180;return r1(X0+sd*Math.cos(t)*r)+','+r1(Y0-Math.sin(t)*r)}s+='<path d="M'+P(150)+' A'+r+','+r+' 0 1,'+(sd>0?1:0)+' '+P(-120)+'" '+st(AR,3)+' marker-end="url(#ah'+id+')" opacity=".85"/>'});
 if(spec.pulse&&js[0][spec.pulse]){var pp=js[0][spec.pulse],ppx=flip?2*cx-pp[0]:pp[0];s+='<circle cx="'+r1(ppx)+'" cy="'+r1(pp[1]-4)+'" r="6" fill="none" stroke="'+AR+'" stroke-width="2.4"><animate attributeName="r" values="4;12;4" dur="'+(spec.dur||4)+'s" repeatCount="indefinite"/><animate attributeName="opacity" values=".95;.1;.95" dur="'+(spec.dur||4)+'s" repeatCount="indefinite"/></circle>'}
 if(spec.inset)s+=insetSvg(spec.inset,spec.dur||3,Math.min(spec.insetX||200,201),Math.max(spec.insetY||40,39),spec.insetS);
 if(spec.label)s+='<text x="120" y="20" font-size="11" font-weight="800" fill="#7a4a2b" text-anchor="middle" font-family="system-ui,sans-serif">'+spec.label+'</text>';
 if(spec.breath)s+='<g transform="translate('+(spec.partner?cx-44:cx+(flip?-36:36))+',40)"><circle r="6" fill="#bfe6ff" opacity=".8"><animate attributeName="r" values="4;11;4" dur="'+(spec.dur||6)+'s" repeatCount="indefinite"/></circle></g>';
 var z=(!opt.thumb&&spec.zoom)||1,vb=z===1?'0 0 240 170':r1(120-120/z)+' '+r1(gy+8-(gy+8)/z)+' '+r1(240/z)+' '+r1(170/z);
 return '<svg class="ill mom" viewBox="'+vb+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true"><defs><marker id="ah'+id+'" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="'+AR+'"/></marker><marker id="ahI" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="'+AR+'"/></marker></defs>'+s+'</svg>';
}
window.MOM={render:render,fk:fk};
})();
