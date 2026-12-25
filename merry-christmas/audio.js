var Snd=(function(){
var carolBus,carolBuf=null,carolSrc=null,carolOn=false,carolAt=0,carolWall=0,carolRaw=null,carolFail=false,synthT=0,synthN=0,synthQ=null;
/* The sung carol is a pre-rendered MP3; fetched up front so the first tap only has to decode it. */
var carolFetch=fetch('assets/carol.mp3?v=1.1.2').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(a){carolRaw=a;decodeCarol()}).catch(function(){carolFail=true});
var ctx,master,mus,sfx,noiseBuf,timer=0,step=0,nextT=0,t0=0,musicOn=true,sfxOn=true,SPB=60/108,CV=.95;
function init(){
 if(!ctx){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  ctx=new AC();var comp=ctx.createDynamicsCompressor();comp.connect(ctx.destination);
  master=ctx.createGain();master.gain.value=.85;master.connect(comp);
  mus=ctx.createGain();mus.gain.value=musicOn?.55:0;mus.connect(master);
  sfx=ctx.createGain();sfx.gain.value=sfxOn?1:0;sfx.connect(master);
  noiseBuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);var d=noiseBuf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  carolBus=ctx.createGain();carolBus.gain.value=musicOn?CV:0;carolBus.connect(master);decodeCarol();
  var s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,22050);s.connect(ctx.destination);s.start(0);
 }
 if(ctx.state!=='running')ctx.resume();
}
function decodeCarol(){if(!ctx||!carolRaw)return;var a=carolRaw;carolRaw=null;var bad=function(){carolFail=true};
 try{var p=ctx.decodeAudioData(a,function(b){carolBuf=b;if(carolOn&&!carolSrc)launch(.05)},bad);if(p&&p.catch)p.catch(function(){})}catch(e){bad()}}
function launch(delay){carolSrc=ctx.createBufferSource();carolSrc.buffer=carolBuf;carolSrc.loop=true;carolSrc.connect(carolBus);carolAt=ctx.currentTime+delay;carolSrc.start(carolAt);carolWall=performance.now()+delay*1000}
/* Backup if the MP3 cannot load or decode: the same melody and timing on chimes and sleigh bells. */
function synthTick(){if(!carolOn||carolBuf||!carolFail)return;if(!synthQ){synthQ=[];CAROL.lines.forEach(function(l){synthQ=synthQ.concat(l.s)});synthN=0;synthT=ctx.currentTime+.1;carolAt=synthT}
 while(synthQ[synthN]&&synthT+synthQ[synthN][0]<ctx.currentTime+.4){var n=synthQ[synthN++],t=synthT+n[0];box(carolBus,n[2]+12,t,n[1]+.4,.2);box(carolBus,n[2],t,n[1]+.2,.12);noise(carolBus,t,.08,.06,'highpass',6000,1)}
 if(synthN>=synthQ.length&&ctx.currentTime>synthT+CAROL.len){synthT+=CAROL.len;synthN=0}}
var synthTimer=0;
function stopCarol(){carolOn=false;if(carolSrc){try{carolSrc.stop()}catch(e){}carolSrc.disconnect();carolSrc=null}clearInterval(synthTimer);synthTimer=0;synthQ=null}
function startCarol(delay){stopCarol();if(timer){clearInterval(timer);timer=0;if(mus){mus.gain.cancelScheduledValues(ctx.currentTime);mus.gain.value=0}}
 carolOn=true;carolAt=0;carolWall=performance.now()+(delay||.08)*1000;if(!ctx)return;
 carolBus.gain.cancelScheduledValues(ctx.currentTime);carolBus.gain.value=musicOn?CV:0;
 if(carolBuf)launch(delay||.08);else synthTimer=setInterval(synthTick,80)}
/* Seconds into the song (loops), or -1 when no carol is playing / not started yet. */
function carolPos(){if(!carolOn)return -1;var p;
 if(ctx&&ctx.state==='running'){if(!carolAt)return -1;p=ctx.currentTime-carolAt}else p=(performance.now()-carolWall)/1000;
 return p<0?-1:p%CAROL.len}
function hz(m){return 440*Math.pow(2,(m-69)/12)}
function tone(out,type,f,t,dur,vol,f2,att){var o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur*.8);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+(att||.008));g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05)}
function noise(out,t,dur,vol,type,f,q,f2){var s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+dur);b.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.4);s.stop(t+dur+.05)}
function box(out,m,t,d,v){tone(out,'sine',hz(m),t,d,v);tone(out,'triangle',hz(m+12),t,d*.45,v*.22);tone(out,'sine',hz(m)*3.01,t,d*.18,v*.08)}
/* Original 16-bar tune "Lantern Snow" in D major, written for this game. Eighth-note grid, 0 = rest. */
var MEL=[
 74,0,78,81,0,79,78,0, 76,0,79,83,81,0,0,0, 78,81,0,86,85,0,81,0, 83,0,81,79,78,0,76,0,
 74,0,78,81,0,79,78,0, 79,83,0,86,83,0,81,0, 78,0,76,78,79,0,73,76, 74,0,0,81,86,0,0,0,
 83,0,83,86,0,83,79,0, 81,0,78,74,0,0,78,81, 83,0,85,86,0,83,0,79, 81,0,0,76,81,0,0,0,
 79,0,83,0,86,83,79,0, 78,81,0,78,74,0,78,0, 76,79,0,83,81,0,73,0, 74,0,78,0,86,0,0,0];
var CH=[[50,54,57],[52,55,59],[50,54,57],[55,59,62],[50,54,57],[55,59,62],[45,49,52],[50,54,57],[55,59,62],[50,54,57],[55,59,62],[45,49,52],[55,59,62],[50,54,57],[45,49,52],[50,54,57]];
function play(i,t){var bar=Math.floor(i/8),k=i%8,c=CH[bar],m=MEL[i];
 if(m){box(mus,m,t,.9,.17);if(k===0||k===4)box(mus,m+12,t+.012,.5,.045)}
 if(k===0||k===4){tone(mus,'triangle',hz(c[0]-12+(k?7:0)),t,SPB*1.6,.2,0,.03)}
 if(k===2||k===6){c.forEach(function(n,j){tone(mus,'sine',hz(n+12),t+j*.018,.5,.04)})}
 if(k%2===1){noise(mus,t,.09,.05,'bandpass',6800,3);noise(mus,t+.045,.07,.03,'bandpass',8200,4)}
 if(k===0&&bar%4===0)[86,90,93].forEach(function(n,j){box(mus,n,t+j*.07,.8,.035)})}
function tick(){if(!ctx)return;if(nextT<ctx.currentTime-.3){nextT=ctx.currentTime+.05}while(nextT<ctx.currentTime+.25){play(step%128,nextT);nextT+=SPB/2;step++}}
function startMusic(){stopCarol();if(!ctx||timer)return;mus.gain.cancelScheduledValues(ctx.currentTime);mus.gain.value=musicOn?.55:0;step=0;nextT=t0=ctx.currentTime+.08;timer=setInterval(tick,60);tick()}
function beat(){var cp=carolPos();if(carolOn)return cp<0?0:Math.max(0,(cp-CAROL.down)/CAROL.beat);if(ctx&&ctx.state==='running'&&timer)return Math.max(0,(ctx.currentTime-t0)/SPB);return performance.now()/1000/SPB}
function duck(sec){if(!ctx||!musicOn)return;var t=ctx.currentTime;
 if(carolOn){carolBus.gain.cancelScheduledValues(t);carolBus.gain.setTargetAtTime(CV*.3,t,.05);carolBus.gain.setTargetAtTime(CV,t+sec,.4);return}
 mus.gain.cancelScheduledValues(t);mus.gain.setTargetAtTime(.14,t,.05);mus.gain.setTargetAtTime(.55,t+sec,.4)}
var CLUE={
 pinco:function(t){tone(sfx,'sine',700,t,.16,.22,1500);tone(sfx,'sine',900,t+.2,.14,.18,1700);for(var i=0;i<14;i++)tone(sfx,'triangle',95+(i%2)*14,t+.4+i*.045,.05,.2)},
 pooh:function(t){[0,.2,.4].forEach(function(d,i){tone(sfx,'sine',420-i*50,t+d,.15,.35,150)});tone(sfx,'sine',2300,t+.62,.3,.12);tone(sfx,'sine',3100,t+.66,.25,.07)},
 babybean:function(t){for(var i=0;i<7;i++){noise(sfx,t+i*.07,.035,.25,'bandpass',2500,5);if(i%2)box(sfx,88+[0,4,7,12][(i-1)/2%4|0],t+i*.07,.4,.12)}},
 mrbean:function(t){[0,.26].forEach(function(d){[220,587,911,1433].forEach(function(f,i){tone(sfx,i?'square':'triangle',f,t+d,.45,i?.05:.3)});noise(sfx,t+d,.08,.4,'highpass',2000,1)})},
 kaise:function(t){noise(sfx,t,.3,.16,'highpass',3500,.7,7000);noise(sfx,t+.25,.3,.13,'highpass',6000,.7,3000);[76,80,83].forEach(function(n,i){box(sfx,n,t+.5+i*.05,1,.13)})},
 asmon:function(t){for(var i=0;i<8;i++)noise(sfx,t+i*.1,.07,i%2?.22:.38,'highpass',5200,1);[96,100,103].forEach(function(n,i){box(sfx,n,t+.2+i*.18,.25,.06)})},
 mogu:function(t){tone(sfx,'sine',130,t,.3,.6,50);noise(sfx,t,.15,.3,'lowpass',400,1);[93,98,95,102].forEach(function(n,i){box(sfx,n,t+.28+i*.09,.5,.1)})},
 bronny:function(t){[0,.3,.52,.68,.8].forEach(function(d,i){tone(sfx,'sine',140,t+d,.2,.55-i*.08,330-i*10);noise(sfx,t+d,.05,.2,'lowpass',900,1)})},
 pooping:function(t){[2093,2637].forEach(function(f,i){tone(sfx,'sine',f,t+i*.14,.45,.16);tone(sfx,'sine',f*1.51,t+i*.14,.3,.05)});[62,66,69,74,78,81,86].forEach(function(n,i){tone(sfx,'triangle',hz(n),t+.35+i*.05,.7,.13)})},
 star:function(t){[74,78,81,86,90].forEach(function(n,i){tone(sfx,'sine',hz(n),t+i*.08,1.6,.1,0,.15)})}};
return {init:init,startMusic:startMusic,beat:beat,
 state:function(){return ctx?ctx.state:'none'},
 startCarol:startCarol,carolPos:carolPos,carolInfo:function(){return{on:carolOn,decoded:!!carolBuf,failed:carolFail,playing:!!carolSrc,gain:carolBus?carolBus.gain.value:0}},
 setMusic:function(v){musicOn=v;if(carolBus){carolBus.gain.cancelScheduledValues(ctx.currentTime);carolBus.gain.value=v?CV:0}if(mus){mus.gain.cancelScheduledValues(ctx.currentTime);mus.gain.value=v?.55:0}},
 setSfx:function(v){sfxOn=v;if(sfx)sfx.gain.value=v?1:0},
 clue:function(id){if(!ctx)return;duck(1.3);CLUE[id](ctx.currentTime+.02)},
 tap:function(){if(!ctx)return;box(sfx,86,ctx.currentTime,.25,.12)},
 pop:function(){if(!ctx)return;var t=ctx.currentTime;tone(sfx,'sine',300,t,.12,.5,900);noise(sfx,t,.05,.3,'highpass',1500,1);noise(sfx,t+.08,.2,.2,'bandpass',3000,.8)},
 rip:function(){if(!ctx)return;var t=ctx.currentTime;for(var i=0;i<12;i++)noise(sfx,t+i*.028,.05,.2+Math.random()*.25,'bandpass',1500+i*220+Math.random()*900,1.2)},
 fanfare:function(){if(!ctx)return;duck(2);var t=ctx.currentTime;noise(sfx,t,.25,.3,'bandpass',2500,.7,600);[[74,0],[78,.11],[81,.22],[86,.33],[81,.5],[86,.62]].forEach(function(n){box(sfx,n[0],t+.12+n[1],.9,.2)});[62,66,69].forEach(function(n){tone(sfx,'triangle',hz(n),t+.75,1.2,.1,0,.05)})},
 secret:function(){if(!ctx)return;duck(2);var t=ctx.currentTime;[74,78,81,85,86,90,93,98].forEach(function(n,i){box(sfx,n,t+i*.09,1.4,.14)})}
};
})();
