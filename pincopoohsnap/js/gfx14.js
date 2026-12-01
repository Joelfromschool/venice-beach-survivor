'use strict';
// Pinco Pooh Snap v1.4 graphics layer: colour grade, painted-style sky with drifting clouds and
// distant ranges, sparkling water, ambient particles, crisper ground, lit cut-outs with squash &
// stretch, pooled particles, rounder crowd folk and a proper camera viewfinder.
(function(){
const V3=THREE.Vector3,C=THREE.Color;
// ---------- per-course art direction ----------
const GC={
 venice:{exp:.97,cover:.40,mtn:.85,city:0,motes:'sun',sat:1.12},
 abbot:{exp:.97,cover:.34,mtn:.55,city:0,motes:'pollen',sat:1.12},
 santamonica:{exp:1.04,cover:.5,mtn:.55,city:0,motes:'bokeh',sat:1.1,dusk:1},
 ucla:{exp:.97,cover:.36,mtn:.55,city:0,motes:'pollen',sat:1.12},
 shibuya:{exp:1.06,cover:.16,mtn:0,city:1,motes:'neon',sat:1.15,night:1},
 tokyo:{exp:.97,cover:.32,mtn:.35,city:.9,motes:'petal',sat:1.1},
 yoyogi:{exp:.97,cover:.36,mtn:.3,city:.35,motes:'leaf',sat:1.12},
 uehara:{exp:.97,cover:.38,mtn:.3,city:.7,motes:'pollen',sat:1.1},
 thailand:{exp:.97,cover:.46,mtn:1.15,city:0,motes:'gold',sat:1.14,karst:1},
 maui:{exp:.97,cover:.42,mtn:1.25,city:0,motes:'gold',sat:1.14},
 hawaii:{exp:.97,cover:.40,mtn:1.0,city:0,motes:'sun',sat:1.14},
};
const GFX=window.GFX={GC,cfg:GC.venice,dpr:1,
 // ---------- colour grade (same curve in GLSL + JS so fog/sky/world agree) ----------
 grade(c){const s=this.cfg.sat||1.12,e=this.cfg.exp||1;const f=x=>{x=Math.max(0,x*e);let v=Math.pow(x,1/2.2);if(v>.8)v=.8+.2*(1-Math.exp(-(v-.8)*5));v=Math.min(1,v);const sm=v*v*(3-2*v);v=v+(sm-v)*.22;return Math.pow(v,2.2);};
  const r=f(c.r),g=f(c.g),b=f(c.b);const l=.2126*r+.7152*g+.0722*b;return new C(Math.max(0,l+(r-l)*s),Math.max(0,l+(g-l)*s),Math.max(0,l+(b-l)*s));},
};
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
`uniform float uGradeSat;
vec3 CustomToneMapping( vec3 color ) {
 vec3 x=max(color*toneMappingExposure,0.);vec3 v=pow(x,vec3(1./2.2));
 vec3 hi=step(.8,v);v=mix(v,.8+.2*(1.-exp(-(v-.8)*5.)),hi);v=min(v,1.);
 v=mix(v,v*v*(3.-2.*v),.22);x=pow(v,vec3(2.2));float l=dot(x,vec3(.2126,.7152,.0722));
 return max(vec3(l)+(x-vec3(l))*GRADE_SAT,0.);
}`);
// saturation is a compile-time define so it costs nothing; it is set per course before materials compile
GFX.setSat=function(s){const key='GRADE_SAT';THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace(/uniform float uGradeSat;\n/,'').replace(/#define GRADE_SAT [0-9.]+\n/,'');
 THREE.ShaderChunk.tonemapping_pars_fragment='#define GRADE_SAT '+s.toFixed(3)+'\n'+THREE.ShaderChunk.tonemapping_pars_fragment;};
GFX.setSat(1.12);

// ---------- noise helpers shared by shaders ----------
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.07+vec2(1.7,9.2);a*=.5;}return s;}`;

// ---------- sky ----------
W.skyMat=function(){const V=this.VIS,g=GFX.cfg;const night=V.night&&!V.dusk,dusk=!!V.dusk;
 const hor=new C(V.hor),top=new C(V.top),ring=new C(V.ringC||0x9fb59a);
 const far=hor.clone().lerp(new C(night?0x2a2050:dusk?0x6a4a7a:0x7d97b8),night?.6:.42);const near=hor.clone().lerp(ring,night?.75:dusk?.7:.62).multiplyScalar(night?.8:.95);
 const cl=night?new C(0x6a5aa0):dusk?new C(0xffc6a8):new C(0xffffff),cs=night?new C(0x2a2256):dusk?new C(0x8a5a8a):new C(0xb8c8de);
 const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{uTop:{value:top},uHor:{value:hor},uSun:{value:new V3(...V.sun).normalize()},uSunC:{value:new C(V.sunC)},uNight:{value:night?1:0},uDusk:{value:dusk?1:0},uTime:this.U.uTime,
   uCover:{value:g.cover},uCloudC:{value:cl},uCloudS:{value:cs},uMtn:{value:g.mtn},uMtnA:{value:far},uMtnB:{value:near},uCity:{value:g.city},uWater:{value:this.co.water||0},uKarst:{value:g.karst?1:0}},
  vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 uTop,uHor,uSun,uSunC,uCloudC,uCloudS,uMtnA,uMtnB;uniform float uNight,uDusk,uTime,uCover,uMtn,uCity,uWater,uKarst;varying vec3 vD;
${NOISE}
void main(){vec3 d=normalize(vD);float h=d.y;vec3 sun=normalize(uSun);float sd=max(dot(d,sun),0.);
 float t=pow(clamp(h,0.,1.),.5);vec3 c=mix(uHor,uTop,smoothstep(0.,1.,t));
 c=mix(c,uHor,(1.-smoothstep(0.,.1,h))*.5);
 c+=uSunC*(pow(sd,5.)*.18+pow(sd,40.)*.25)*(1.-uNight*.8);
 if(uNight>.5){vec3 q=floor(d*260.);float r=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);float tw=.6+.4*sin(uTime*3.+r*40.);c+=step(.9965,r)*smoothstep(.06,.4,h)*vec3(.95,.92,1.)*tw;
  vec3 md=normalize(vec3(.35,.42,.84));float mm=dot(d,md);c+=vec3(1.,.96,.88)*smoothstep(.9991,.9994,mm)*.9+vec3(.5,.45,.8)*pow(max(mm,0.),60.)*.25;}
 float az=atan(d.x,d.z);vec2 ca=vec2(cos(az),sin(az));
 // clouds on a virtual dome layer, lit from the sun side
 if(h>0.&&uCover>0.){vec2 uv=d.xz/(h+.16)*2.4+vec2(uTime*.02,uTime*.008);float n=fbm(uv)*.78+fbm(uv*3.3+5.)*.22;
  float th=.64-.3*uCover;float cov=smoothstep(th,th+.11,n);vec2 so=normalize(sun.xz+vec2(1e-4))*.09;float nl=fbm(uv+so)*.78+fbm((uv+so)*3.3+5.)*.22;
  float lit=clamp(.55+(n-nl)*4.5,0.,1.);vec3 cc=mix(uCloudS,uCloudC,lit);cc=mix(cc,uCloudC*1.04,(1.-smoothstep(th,th+.2,n))*.6);
  cc+=uSunC*pow(sd,5.)*.35*(1.-uNight);float wisp=smoothstep(.62,.9,fbm(uv*vec2(4.,1.4)+9.))*.16*(1.-uNight*.6);
  c=mix(c,cc,clamp(cov*.97+wisp*(1.-cov),0.,1.)*smoothstep(.01,.14,h));}
 c+=uSunC*(smoothstep(.9993,.9997,sd)*2.2+pow(sd,420.)*.9)*(1.-uNight);
 // far ranges (two layers, atmospheric perspective)
 if(uMtn>0.){float side=(uWater!=0.&&d.x*uWater>.0)?.35:1.;
  float r1=(.03+.075*fbm(ca*2.1+3.))*uMtn*side;if(uKarst>.5)r1+=pow(max(0.,n2(ca*14.+2.)-.55),1.5)*.25*side;
  float r2=(.008+.04*fbm(ca*4.3+11.))*uMtn*side;
  if(h<r1){float k=clamp(h/max(r1,.001),0.,1.);c=mix(c,mix(uMtnA,uHor,.55-.35*k),smoothstep(r1,r1-.004,h));}
  if(h<r2){float k=clamp(h/max(r2,.001),0.,1.);c=mix(c,mix(uMtnB,uMtnA,.25-.2*k),smoothstep(r2,r2-.003,h));}}
 if(uCity>0.){float cx=az*46.;float bi=floor(cx);float bh=(.012+.06*pow(h21(vec2(bi,3.)),2.)+.03*step(.9,h21(vec2(bi,7.))))*uCity;
  if(h<bh){vec3 bc=mix(uMtnA,uHor,.35);if(uNight>.5){bc=vec3(.10,.08,.22);float wx=fract(cx*5.),wy=fract(h*420.);float lit=step(.55,h21(vec2(floor(cx*5.),floor(h*420.))));c=mix(c,bc+lit*step(.25,wx)*step(wx,.75)*step(.3,wy)*step(wy,.75)*vec3(1.,.82,.5)*.6,1.);}
   else c=mix(c,bc,.85);}}
 if(h<0.)c=mix(c,uHor*.96,clamp(-h*6.,0.,1.));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`});return m;};
// billboard clouds are replaced by the sky shader's clouds
W.clouds=function(){};

// ---------- water ----------
W.waterMat=function(){const V=this.VIS,U=this.U;const hor=new C(V.hor),top=new C(V.top);
 return this.wMat=new THREE.ShaderMaterial({fog:false,
  uniforms:{uTime:U.uTime,uDeep:{value:new C(V.deep||0x1a7fc8)},uShal:{value:new C(V.shal||0x5fe0e6)},uSky:{value:hor},uTop:{value:top},uSide:{value:this.co.water||1},uFogC:{value:GFX.grade(hor)},uFogN:{value:80},uFogF:{value:620},uSun:{value:new V3(...V.sun).normalize()},uSunC:{value:new C(V.sunC)}},
  vertexShader:`uniform float uTime;varying vec3 vW;varying float vFd;
   void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=sin(w.x*.23+uTime*1.5)*.13+sin(w.z*.29+uTime*1.1)*.11+sin((w.x+w.z)*.61+uTime*2.4)*.05;vW=w.xyz;vec4 mv=viewMatrix*w;vFd=-mv.z;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float uTime,uSide,uFogN,uFogF;uniform vec3 uDeep,uShal,uSky,uTop,uFogC,uSun,uSunC;varying vec3 vW;varying float vFd;
   void main(){float sh=31.+sin(vW.z*.045)*3.2+sin(vW.z*.13)*1.1;float d=uSide*vW.x-sh;
    float k=clamp(d/45.,0.,1.);vec3 c=mix(uShal,uDeep,pow(k,.6));
    vec2 p=vW.xz;float t=uTime;
    vec3 n=normalize(vec3(cos(p.x*.9+t*1.3)*.09+cos(p.x*.37-p.y*.52+t*.7)*.12+cos(p.x*2.3+p.y*1.7-t*2.1)*.05,1.,cos(p.y*.8-t*1.1)*.09+cos(p.x*1.9-p.y*2.6+t*1.7)*.05));
    vec3 Vd=normalize(cameraPosition-vW);vec3 R=reflect(-Vd,n);
    float fr=.04+.96*pow(1.-clamp(dot(n,Vd),0.,1.),5.);vec3 sky=mix(uSky,uTop,smoothstep(0.,.6,R.y));
    c=mix(c,sky,clamp(fr*1.1,0.,.85));
    float sp=pow(max(dot(R,normalize(uSun)),0.),220.);c+=uSunC*sp*2.6;
    float gl=step(.985,fract(sin(dot(floor(p*3.),vec2(12.9,78.2)))*43758.5+t*.6))*pow(max(dot(R,normalize(uSun)),0.),24.);c+=gl*.7;
    float wave=fract(d*.085-t*.16);float band=smoothstep(.0,.05,wave)*(1.-smoothstep(.05,.16,wave))*(1.-smoothstep(4.,26.,d));
    float foam=(1.-smoothstep(-.6,2.2,d+sin(vW.z*.7+t*2.)*.5))*.9;
    c=mix(c,vec3(1.),clamp(foam+band*.7,0.,1.));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    gl_FragColor.rgb=mix(gl_FragColor.rgb,uFogC,smoothstep(uFogN,uFogF,vFd));
    #include <encodings_fragment>
   }`});};

// ---------- halos: never smear across the lens when close; dimmer by day ----------
const haloOrig=W.haloMat;
W.haloMat=function(){const m=haloOrig.call(this);const day=!(this.VIS.night);
 m.vertexShader=m.vertexShader.replace('vA=1.-smoothstep(uFogF*.4,uFogF,-mv.z);','vA=(1.-smoothstep(uFogF*.4,uFogF,-mv.z))*smoothstep(5.,13.,-mv.z)*'+(day?'.45':'1.')+';');
 m.vertexShader=m.vertexShader.replace('min(150.,','min(90.,');return m;};

// ---------- crisper ground: 2x canvases + a shared micro-detail map ----------
const cvOrig=W.canvasTex;
W.canvasTex=function(w,h,fn){if(!this._hi)return cvOrig.call(this,w,h,fn);const k=this._hi;return cvOrig.call(this,w*k,h*k,(g,W2,H2)=>{g.scale(k,k);fn(g,w,h);});};
for(const name of['groundTex','pathTex']){const o=W[name];W[name]=function(kind){const key=(name==='groundTex'?'gt_':'pt_')+kind;if(this.tex[key])return this.tex[key];this._hi=2;let t;try{t=o.call(this,kind);}finally{this._hi=0;}t.anisotropy=GFX.aniso||8;return t;};}
GFX.detailTex=function(){if(this._det)return this._det;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const id=g.createImageData(256,256);
 const h=(x,y)=>{let n=(x*374761393+y*668265263)|0;n=(n^(n>>>13))*1274126177;return((n^(n>>>16))>>>0)/4294967295;};
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){let v=0,a=.5;for(let o=0;o<4;o++){const s=4<<o;const fx=x/256*s,fy=y/256*s;const xi=Math.floor(fx),yi=Math.floor(fy),xf=fx-xi,yf=fy-yi;const u=xf*xf*(3-2*xf),w=yf*yf*(3-2*yf);
   const A=h(xi%s,yi%s),B=h((xi+1)%s,yi%s),Cc=h(xi%s,(yi+1)%s),D=h((xi+1)%s,(yi+1)%s);v+=a*(A+(B-A)*u+(Cc-A)*w+(A-B-Cc+D)*u*w);a*=.5;}
  v=v*.82+h(x*7+1,y*13+5)*.18;const i=(y*256+x)*4;const q=Math.max(0,Math.min(255,v*255|0));id.data[i]=id.data[i+1]=id.data[i+2]=q;id.data[i+3]=255;}
 g.putImageData(id,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=GFX.aniso||8;return this._det=t;};
GFX.addDetail=function(mat,scale,amt){if(!mat||mat.userData.det)return;mat.userData.det=1;const T=this.detailTex();const prev=mat.onBeforeCompile;
 mat.onBeforeCompile=function(s,r){if(prev)prev.call(this,s,r);s.uniforms.uDet={value:T};
  s.fragmentShader='uniform sampler2D uDet;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n#ifdef USE_MAP\n{float dd=texture2D(uDet,vUv*'+scale.toFixed(2)+').r*.6+texture2D(uDet,vUv*'+(scale*4.7).toFixed(2)+').r*.4;diffuseColor.rgb*=1.+(dd-.5)*'+amt.toFixed(2)+';}\n#endif');};
 const ck=mat.customProgramCacheKey?mat.customProgramCacheKey.bind(mat):null;mat.customProgramCacheKey=()=>(ck?ck():'')+'det'+scale+amt;mat.needsUpdate=true;};

// ---------- ambient particles (pure GPU: wrap around the camera, no per-frame CPU) ----------
GFX.motes=function(S,kind){if(!kind)return null;const n={petal:240,leaf:170,neon:200,bokeh:150,pollen:150,sun:110,gold:150}[kind]||140;
 const B=48;const pos=new Float32Array(n*3),seed=new Float32Array(n);for(let i=0;i<n;i++){pos[i*3]=Math.random()*B;pos[i*3+1]=Math.random()*14;pos[i*3+2]=Math.random()*B;seed[i]=Math.random();}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aSeed',new THREE.BufferAttribute(seed,1));
 const fall=kind==='petal'||kind==='leaf';const add=kind==='neon'||kind==='bokeh'||kind==='sun'||kind==='gold';
 const col={petal:[1,.72,.84],leaf:[.95,.72,.25],neon:[.8,.5,1],bokeh:[1,.72,.42],pollen:[1,.97,.8],sun:[1,1,.92],gold:[1,.9,.5]}[kind];
 const size={petal:.26,leaf:.3,neon:.32,bokeh:.6,pollen:.06,sun:.07,gold:.08}[kind];
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,fog:false,
  uniforms:{uTime:W.U.uTime,uCam:{value:new V3()},uScale:{value:window.innerHeight*GFX.dpr},uCol:{value:new C(...col)},uSize:{value:size}},
  defines:{FALL:fall?1:0,SHAPE:kind==='petal'?1:kind==='leaf'?2:0},
  vertexShader:`attribute float aSeed;uniform float uTime,uScale,uSize;uniform vec3 uCam;varying float vA,vRot,vS;
   void main(){vec3 p=position;float B=${B.toFixed(1)};
    #if FALL==1
     p.y-=uTime*(.55+aSeed*.6);p.x+=sin(uTime*.8+aSeed*20.)*1.4+uTime*.45;p.z+=cos(uTime*.6+aSeed*13.)*1.1;
    #else
     p.y+=sin(uTime*.45+aSeed*30.)*.9;p.x+=sin(uTime*.27+aSeed*10.)*1.6;p.z+=cos(uTime*.31+aSeed*17.)*1.6;
    #endif
    vec3 rel=mod(p-uCam+B*.5,B)-B*.5;rel.y=mod(p.y-uCam.y+5.,14.)-5.;
    vec4 mv=viewMatrix*vec4(uCam+rel,1.);float dz=-mv.z;
    gl_PointSize=clamp(uSize*(.6+aSeed*.9)*uScale/max(dz,.5),1.,${fall?'40.':'18.'});
    vA=smoothstep(B*.5,B*.28,length(rel.xz))*smoothstep(.8,3.,dz);vS=aSeed;
    vRot=uTime*(.8+aSeed*2.2)+aSeed*6.28;
    #if FALL==0
     vA*=.55+.45*sin(uTime*(1.+aSeed*2.)+aSeed*40.);
    #endif
    gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 uCol;varying float vA,vRot,vS;
   void main(){vec2 q=gl_PointCoord-.5;float cs=cos(vRot),sn=sin(vRot);q=vec2(cs*q.x-sn*q.y,sn*q.x+cs*q.y);float a;vec3 c=uCol;
    #if SHAPE==1
     q.y*=1.6;a=1.-smoothstep(.2,.26,length(q)+abs(q.x)*.4);c*=.85+.3*(.5-q.y);
    #elif SHAPE==2
     q.x*=1.9;a=1.-smoothstep(.22,.27,length(q)+abs(q.y)*.3);c=mix(c,vec3(.85,.4,.15),vS*.6)*(.9+.2*q.x);
    #else
     a=pow(max(0.,1.-length(q)*2.),1.6);
    #endif
    if(a<.02)discard;gl_FragColor=vec4(c,a*vA);}`});
 const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.renderOrder=8;S.add(pts);return pts;};

// ---------- v1.4.1: scenery next to the rail dissolves (dither) instead of clipping the camera ----------
GFX.nfU={value:1};
GFX.nearFade=function(mat){if(!mat||mat.userData.nf||mat.transparent)return;mat.userData.nf=1;const prev=mat.onBeforeCompile,pk=mat.customProgramCacheKey&&mat.customProgramCacheKey!==THREE.Material.prototype.customProgramCacheKey?mat.customProgramCacheKey.bind(mat):null;
 mat.onBeforeCompile=function(s,r){if(prev)prev.call(this,s,r);
  s.vertexShader='varying float vNfD;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvNfD=length(mvPosition.xyz);');
  s.uniforms.uNfK=GFX.nfU;s.fragmentShader='varying float vNfD;uniform float uNfK;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{float nf=smoothstep(.8*uNfK,1.5*uNfK,vNfD);if(nf<.999){vec2 q=floor(gl_FragCoord.xy);vec2 h=floor(q*.5);float b=fract(h.x*.5+h.y*h.y*.75)*.25+fract(q.x*.5+q.y*q.y*.75)+.03;if(nf<b)discard;}}');};
 mat.customProgramCacheKey=()=>(pk?pk():'')+'|nf';mat.needsUpdate=true;};
// ---------- v1.4.1: 2x sign/mural atlas so banner lettering stays crisp ----------
W.atlasInit=function(){const k=2;const c=document.createElement('canvas');c.width=c.height=1024*k;this.atC=c;const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);g.fillStyle='#fff';g.fillRect(0,0,1024,1024);this.atG=g;this.atX=0;this.atY=0;this.atRow=0;
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=GFX.aniso||8;this.atT=t;};
// crisp sign lettering: solid darker outline + hard drop instead of a soft translucent halo
const darker=(c,k)=>{const x=new C();try{x.setStyle(c);}catch(e){return 'rgba(0,0,0,.6)';}x.multiplyScalar(k);return '#'+x.getHexString();};
const signOrig=W.signUV;
W.signUV=function(text,bg,fg,opt){opt=opt||{};if(opt.neon)return signOrig.call(this,text,bg,fg,opt);const w=opt.w||256,h=opt.h||64;const r=this.atAlloc(w,h);const g=this.atG;g.save();g.translate(r.x,r.y);
 g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=opt.edge||'rgba(255,255,255,.9)';g.lineWidth=6;g.strokeRect(5,5,w-10,h-10);
 const F=fs=>`900 ${fs}px "Chewy","Hiragino Sans","Arial Rounded MT Bold","Arial Black",sans-serif`;g.textAlign='center';g.textBaseline='middle';let fs=opt.fs||h*.62;g.font=F(fs);while(g.measureText(text).width>w*.86&&fs>10){fs-=2;g.font=F(fs);}
 const ol=darker(fg,.42);g.lineJoin='round';g.miterLimit=2;
 g.fillStyle=ol;g.fillText(text,w/2+fs*.03,h/2+2+fs*.05);
 g.lineWidth=Math.max(2,fs*.1);g.strokeStyle=ol;g.strokeText(text,w/2,h/2+2);g.fillStyle=fg;g.fillText(text,w/2,h/2+2);
 g.restore();this.atT.needsUpdate=true;return this.atUV(r);};
// ---------- course build hook ----------
const buildOrig=W.build;
W.build=function(co,S){GFX.cfg=GC[co.id]||GC.venice;const cv=buildOrig.call(this,co,S);const V=this.VIS,g=GFX.cfg,R=G.renderer;
 if(R){R.toneMapping=THREE.CustomToneMapping;const qe=/[?&]exp=([0-9.]+)/.exec(location.search);R.toneMappingExposure=qe?+qe[1]:(g.exp||1);}
 // fog matches the graded horizon so the world melts into the sky
 const fc=GFX.grade(new C(V.hor));S.fog=new THREE.Fog(fc,V.night?50:95,V.night?470:680);S.background=fc.clone();
 // lights: slightly cooler sky fill, warmer key, firmer shadows
 const qh=/[?&]hi=([0-9.]+)/.exec(location.search),qd=/[?&]di=([0-9.]+)/.exec(location.search);const hk=qh?+qh[1]:(V.night?.9:.7),dk=qd?+qd[1]:(V.night?1:.93);
 S.traverse(o=>{if(o.isHemisphereLight){o.intensity*=hk;}if(o.isDirectionalLight){o.intensity*=dk;if(o.castShadow&&GFX.hiShadow){o.shadow.mapSize.set(2048,2048);const sc=o.shadow.camera;sc.left=sc.bottom=-44;sc.right=sc.top=44;sc.updateProjectionMatrix();}}});
 // micro detail on ground / paths / strips
 S.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;const m=o.material;if(m.isMeshLambertMaterial&&m.map&&o.receiveShadow&&!o.castShadow){GFX.addDetail(m,o===this.ground?9:2.2,o===this.ground?.34:.26);}});
 this.motes=GFX.motes(S,g.motes);
 if(!/[?&]nonf/.test(location.search)){const M=this.MATS||{};for(const k of['std','fol','glass','glow','sign','signB','scr'])GFX.nearFade(M[k]);S.traverse(o=>{if(o.isInstancedMesh&&o.material&&!Array.isArray(o.material))GFX.nearFade(o.material);});}
 return cv;};
const updOrig=W.update;
W.update=function(dt,t,cam){updOrig.call(this,dt,t,cam);if(this.motes)this.motes.material.uniforms.uCam.value.copy(cam.position);GFX.nfU.value=1+((typeof G!=='undefined'&&G.zoom)||1)*.6-.6;GFX.tick(dt);};

// ---------- rounder, friendlier crowd folk (instanced: clothes, skin, pants, hair) ----------
W.makeCrowd=function(S){const L=this.CR;if(!L.length)return;const n=L.length;const night=this.VIS.night;
 const merge=(parts)=>{const pos=[],nor=[],col=[],idx=[];let o=0;for(const [g,c,m] of parts){const gg=g.clone();if(m)gg.applyMatrix4(m);const P=gg.attributes.position,N=gg.attributes.normal;const cc=new C(c);
   for(let i=0;i<P.count;i++){pos.push(P.getX(i),P.getY(i),P.getZ(i));nor.push(N.getX(i),N.getY(i),N.getZ(i));col.push(cc.r,cc.g,cc.b);}
   if(gg.index){for(const k of gg.index.array)idx.push(k+o);}else for(let i=0;i<P.count;i++)idx.push(o+i);o+=P.count;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);return g;};
 const M4=(x,y,z,rx,rz,sx,sy,sz)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,0,rz||0)),new V3(sx||1,sy||1,sz||1));
 const torso=new THREE.LatheGeometry([[0,0],[.25,0],[.29,.08],[.28,.35],[.26,.55],[.2,.66],[.08,.7],[0,.7]].map(p=>new THREE.Vector2(p[0],p[1])),10);
 const cap=r=>new THREE.CapsuleGeometry?new THREE.CapsuleGeometry(r,.32,2,6):new THREE.CylinderGeometry(r,r,.5,8);
 const sph=(r,a,b)=>new THREE.SphereGeometry(r,a||12,b||9);
 const gShirt=merge([[torso,0xffffff,M4(0,.62,0,0,0,1,1,.82)],[cap(.085),0xffffff,M4(-.31,1.08,0,0,.32,1,.62,1)],[cap(.085),0xffffff,M4(.31,1.08,0,0,-.32,1,.62,1)]]);
 const gSkin=merge([[sph(.235,12,8),0xffffff,M4(0,1.6,0)],[new THREE.CylinderGeometry(.07,.08,.14,6,1,true),0xffffff,M4(0,1.36,0)],[cap(.06),0xffffff,M4(-.38,.86,0,0,.22,1,.7,1)],[cap(.06),0xffffff,M4(.38,.86,0,0,-.22,1,.7,1)],[sph(.075,6,4),0xffffff,M4(-.42,.7,0)],[sph(.075,6,4),0xffffff,M4(.42,.7,0)],[sph(.05,5,4),0xf0b8a0,M4(0,1.56,.225,0,0,1,.8,.7)]]);
 const gPants=merge([[cap(.11),0xffffff,M4(-.12,.34,0,0,0,1,1.05,1)],[cap(.11),0xffffff,M4(.12,.34,0,0,0,1,1.05,1)],[new THREE.CylinderGeometry(.28,.27,.18,10,1,true),0xffffff,M4(0,.64,0,0,0,1,1,.82)],[sph(.12,6,4),0x5a5a5a,M4(-.12,.05,.05,0,0,1,.55,1.5)],[sph(.12,6,4),0x5a5a5a,M4(.12,.05,.05,0,0,1,.55,1.5)]]);
 const gHair=merge([[new THREE.SphereGeometry(.25,12,6,0,Math.PI*2,0,1.45),0xffffff,M4(0,1.64,-.02)],[sph(.12,6,5),0xffffff,M4(0,1.62,-.2,0,0,1,1.1,.8)],[sph(.033,4,3),0x111111,M4(-.08,1.63,.215)],[sph(.033,4,3),0x111111,M4(.08,1.63,.215)]]);
 // eyes are tinted near-black by being tiny and dark in vertex colour (hair tint multiplies them)
 const bob=s=>{s.uniforms.uTime=this.U.uTime;s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*1.7+instanceMatrix[3].z*1.3;float hop=step(.5,fract(ph*.37));transformed.y+=abs(sin(uTime*3.2+ph))*.12*hop;transformed.x+=sin(uTime*1.5+ph)*.035*position.y;transformed.z+=sin(uTime*1.1+ph)*.02*position.y;');};
 const rnd=()=>this.rnd();const mats=[];
 const mk=(g,cols)=>{const m=new THREE.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=bob;m.customProgramCacheKey=()=>'crowd14';const im=new THREE.InstancedMesh(g,m,n);
  L.forEach((p,i)=>{const s=p.s*(.88+rnd()*.24);im.setMatrixAt(i,MX(p.x,p.y,p.z,p.ry,s,s*(.94+rnd()*.12),s));im.setColorAt(i,new C(cols(i)));});im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=!night;im.receiveShadow=false;S.add(im);return im;};
 const shirts=[0xff5a8a,0x4ac0ff,0xffd23a,0x7ae05a,0xb07aff,0xff8a3a,0xffffff,0x3a5bd0,0xff3a5a,0x2fd0b0,0xffb0d0,0xa0e8ff];const skins=[0xffd9b8,0xf1c08f,0xd49a6a,0xa86e45,0x7a4a2a,0xffe2c8];
 const pants=[0x3a4a7a,0x2a2f3a,0x6a7a9a,0xe8dcc0,0x4a3a2a,0x8a5ab0,0x2f6a5a];const hair=[0x2a1a12,0x3a2a1a,0x111111,0x6a4020,0xd8b060,0xb05a2a,0x4a4a4a];
 mk(gShirt,()=>this.pick(shirts));mk(gSkin,()=>this.pick(skins));mk(gPants,()=>this.pick(pants));mk(gHair,()=>this.pick(hair));};

// ---------- pooled, nicer particles ----------
FX.pool=[];
FX.t=function(k){if(this.tex[k])return this.tex[k];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,64);
 const glow=(col,r)=>{const gr=g.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,7);g.fill();};
 const star=(R,r,n,fill,stroke)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,rr=i%2?r:R;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}g.closePath();g.lineJoin='round';if(stroke){g.lineWidth=9;g.strokeStyle=stroke;g.stroke();}g.fillStyle=fill;g.fill();};
 const heart=(s,fill)=>{g.save();g.scale(s,s);g.beginPath();g.moveTo(0,18);g.bezierCurveTo(-34,-6,-22,-34,0,-16);g.bezierCurveTo(22,-34,34,-6,0,18);g.closePath();g.lineWidth=8;g.strokeStyle='#fff';g.stroke();g.fillStyle=fill;g.fill();g.restore();};
 switch(k){
  case'star':glow('rgba(255,230,120,.55)',60);star(44,19,5,'#ffd23a','#fff');g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(-10,-14,7,4,-.6,0,7);g.fill();break;
  case'spark':glow('rgba(255,255,255,.6)',46);star(48,7,4,'#ffffff',null);break;
  case'heart':glow('rgba(255,120,160,.35)',58);heart(1.45,'#ff4a7a');g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(-14,-12,7,4,-.5,0,7);g.fill();break;
  case'cool':glow('rgba(80,240,255,.45)',54);star(40,9,4,'#bff8ff',null);break;
  case'shadow':{g.setTransform(1,0,0,1,0,0);const gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(20,10,30,.55)');gr.addColorStop(.45,'rgba(20,10,30,.32)');gr.addColorStop(1,'rgba(20,10,30,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);break;}
  case'conf':g.fillStyle='#fff';g.fillRect(-26,-14,52,28);break;
  case'crumb':g.fillStyle='#c8945a';g.beginPath();g.arc(0,0,26,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(-8,-8,9,0,7);g.fill();break;
  case'dirt':g.fillStyle='#7a5232';g.beginPath();g.arc(0,0,28,0,7);g.fill();g.fillStyle='rgba(255,220,180,.25)';g.beginPath();g.arc(-8,-9,10,0,7);g.fill();break;
  case'coin':g.fillStyle='#fff';g.beginPath();g.arc(0,0,54,0,7);g.fill();g.fillStyle='#ffc93a';g.beginPath();g.arc(0,0,46,0,7);g.fill();g.strokeStyle='#d99a10';g.lineWidth=6;g.beginPath();g.arc(0,0,33,0,7);g.stroke();g.fillStyle='#b8760a';g.font='900 50px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('$',0,4);g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(-18,-20,12,6,-.7,0,7);g.fill();break;
  case'cash':g.fillStyle='#fff';g.fillRect(-58,-34,116,68);g.fillStyle='#5cbf5a';g.fillRect(-52,-28,104,56);g.strokeStyle='#2e7d32';g.lineWidth=5;g.strokeRect(-44,-20,88,40);g.fillStyle='#eaffea';g.beginPath();g.arc(0,0,17,0,7);g.fill();g.fillStyle='#2e7d32';g.font='900 30px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('$',0,2);break;
  default:{const glyph={z:['Z','#6a8aff'],note:['♪','#ff4ab0'],petal:['❀','#ffb7d5'],steam:['~','#ffffff'],drop:['●','#ffb21a']}[k]||['•','#fff'];
   g.font='bold 96px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=12;g.strokeStyle='#ffffff';if(k!=='steam')g.strokeText(glyph[0],0,6);g.fillStyle=glyph[1];g.fillText(glyph[0],0,6);}}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return this.tex[k]=t;};
FX.spawn=function(S,k,pos,vel,life,size,col){let m=this.pool.pop();if(!m){m=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,toneMapped:false}));}
 const mt=m.material;mt.map=this.t(k);mt.color.set(col||0xffffff);mt.opacity=1;mt.rotation=k==='spark'||k==='star'?Math.random()*.6-.3:0;mt.blending=k==='spark'||k==='cool'?THREE.AdditiveBlending:THREE.NormalBlending;
 m.position.copy(pos);const sz=(size||.5)*(k==='spark'||k==='star'||k==='heart'||k==='cool'?1.25:1);m.scale.setScalar(sz);m.userData.s0=sz;S.add(m);
 this.list.push({m,v:vel?vel.clone():new V3(),life,max:life,g:k==='conf'||k==='crumb'||k==='drop'||k==='coin'||k==='dirt'?-6:k==='cash'?-2.2:0,spin:k==='conf'||k==='cash'?8:k==='star'?2:0,pop:k!=='conf'&&k!=='crumb'&&k!=='dirt'});};
FX.update=function(dt,S){for(let i=this.list.length-1;i>=0;i--){const p=this.list[i];p.life-=dt;if(p.life<=0){S.remove(p.m);this.pool.push(p.m);this.list.splice(i,1);continue;}
  p.v.y+=p.g*dt;p.m.position.addScaledVector(p.v,dt);const u=1-p.life/p.max;p.m.material.opacity=Math.min(1,p.life/p.max*2.2);if(p.spin)p.m.material.rotation+=dt*p.spin;
  if(p.pop){const k=u<.15?.4+u/.15*.75:1.15-Math.min(.15,(u-.15)*.4);p.m.scale.setScalar(p.m.userData.s0*k);}}};
FX.clear=function(S){for(const p of this.list){S.remove(p.m);this.pool.push(p.m);}this.list=[];};

// ---------- lit cut-outs: grounded feet, sun-side rim light, course tint ----------
GFX.litCutout=function(mat,U){mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.fragmentShader='uniform vec2 uRim;uniform vec3 uRimC;uniform float uRimK,uFoot;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
#ifdef USE_MAP
 {float aO=texture2D(map,vUv+uRim).a;float aO2=texture2D(map,vUv+uRim*2.2).a;float rim=clamp(diffuseColor.a-(aO*.6+aO2*.4),0.,1.);
  diffuseColor.rgb*=mix(uFoot,1.,smoothstep(.0,.22,vUv.y));diffuseColor.rgb*=.97+.06*vUv.y;
  diffuseColor.rgb+=uRimC*rim*uRimK;}
#endif`);};mat.customProgramCacheKey=()=>'cut14';mat.needsUpdate=true;};
const AP=Actor.prototype;const ctorInit=function(a){if(a._g14)return;a._g14=1;const V=W.VIS||{};const night=V.night&&!V.dusk,dusk=!!V.dusk;
 a.U14={uRim:{value:new THREE.Vector2(.006,.004)},uRimC:{value:new C(night?0xc8a0ff:dusk?0xffb27a:0xfff2d0)},uRimK:{value:.5},uFoot:{value:a.ch.mound?.9:.8}};
 for(const m of a.mats)GFX.litCutout(m,a.U14);a._pp=a.pos.clone();a._ds=a.dir;a._lp=a.pose;a._pop=0;a._land=0;a._py=0;
 // softer two-tone contact shadow
 a.shadow.material.map=FX.t('shadow');a.shadow.material.needsUpdate=true;};
const updA=AP.update;
AP.update=function(dt,t){ctorInit(this);const prevPose=this.pose;updA.call(this,dt,t);const m=this.mesh,ch=this.ch,G0=this.G;
 if(this.pose!==this._lp){this._lp=this.pose;this._pop=1;}
 this._pop=Math.max(0,this._pop-dt*4.2);const pop=Math.sin(this._pop*Math.PI)*.11;
 const y=this.y||0;if(this._py>.12&&y<.03)this._land=1;this._py=y;this._land=Math.max(0,this._land-dt*5.5);const land=Math.sin(this._land*Math.PI)*.16;
 const calm=(this.state==='idle'||this.state==='look'||this.state==='wave'||this.state==='campose')?1:0;const br=Math.sin(t*2.3+this.idx*1.7)*.02*calm;
 const dir=this.dir||1;this._ds+=(dir-this._ds)*Math.min(1,dt*9);let fl=this._ds;if(Math.abs(fl)<.08)fl=.08*Math.sign(fl||1);
 const sx=Math.abs(m.scale.x)*fl;m.scale.x=sx*(1+pop*.7+land*.8-br*.5);m.scale.y*=(1-pop*.45-land+br);
 const mv=this.pos.distanceTo(this._pp)/Math.max(dt,1e-3);this._pp.copy(this.pos);
 if(mv>.6&&!ch.mound&&this.state!=='sleep')m.rotation.z+=Math.sin(t*11+this.idx)*.065;
 if(ch.mound){this.grp.position.y=0;m.rotation.z*=.2;m.scale.y*=1+Math.min(.18,y*.35);if(mv>.6&&Math.random()<dt*10)FX.spawn(this.S,'dirt',this.pos.clone().add(new V3((Math.random()-.5)*1.2,.3,(Math.random()-.5)*1.2)),new V3((Math.random()-.5)*2,2+Math.random()*2,(Math.random()-.5)*2),.7,.16);
  this.shadow.scale.set(Math.abs(sx)*1.05,Math.abs(sx)*.5,1);}
 // rim from the sun direction relative to the camera (stronger when back-lit)
 const cam=G0.cam,sd=W.sunDir;if(sd&&this.U14){const toC=cam.position.clone().sub(this.pos).setY(0).normalize();const right=new V3(toC.z,0,-toC.x);const sr=sd.x*right.x+sd.z*right.z;
  const back=Math.max(0,-(sd.x*toC.x+sd.z*toC.z));const flip=fl<0?-1:1;this.U14.uRim.value.set(-Math.sign(sr||1)*flip*(.004+.004*Math.abs(sr)),-.006);
  this.U14.uRimK.value=(W.VIS.night?.55:.32)+back*.55;}};
// Mogu never leaves his mound: no lying down, no sideways tumbling
const wake0=AP.wake;AP.wake=function(){wake0.call(this);if(this.ch.mound)this.rz=0;};

// ---------- adaptive resolution to hold 60fps ----------
GFX.fps={n:0,t:0,lvl:0};
GFX.tick=function(dt){const R=G.renderer;if(!R||!(dt>0))return;const F=this.fps;F.n++;F.t+=dt;if(F.t<2.5)return;const fps=F.n/F.t;F.n=0;F.t=0;
 const maxPR=Math.min(2,window.devicePixelRatio||1);const cur=R.getPixelRatio();
 if(fps<50&&cur>1){R.setPixelRatio(Math.max(1,cur-.25));G.resize();}else if(fps>58.5&&cur<maxPR&&(F.up=(F.up||0)+1)>3){F.up=0;R.setPixelRatio(Math.min(maxPR,cur+.25));G.resize();}};

// ---------- title: painted postcards of every course, slowly drifting ----------
GFX.titleBg=function(){const box=document.getElementById('tBg');if(!box||typeof COURSES==='undefined')return;const L=box.querySelectorAll('i');let k=Math.floor(Math.random()*COURSES.length),cur=0;const v=window.__BUILD__||'';
 const show=()=>{const id=COURSES[k%COURSES.length].id;k++;const nx=L[1-cur];const im=new Image();im.onload=()=>{nx.style.backgroundImage=`url(${im.src})`;nx.classList.remove('kb');void nx.offsetWidth;nx.classList.add('on','kb');L[cur].classList.remove('on');cur=1-cur;box.classList.add('ready');};im.src=`art/bg_${id}.webp?v=${v}`;};
 show();setInterval(()=>{const t=document.getElementById('sTitle');if(t&&t.classList.contains('on')&&!document.hidden)show();},7000);};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>GFX.titleBg());else setTimeout(()=>GFX.titleBg(),0);
})();
