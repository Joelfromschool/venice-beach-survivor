/* Mommy Bean audio: original procedural music ("Little Bean Lullaby" + "Bubble Bath Bop"), sfx and voice cues. Web Audio + speechSynthesis. */
(function(){
"use strict";
var ctx=null,master=null,musicGain=null,sfxGain=null,timer=0,step=0,nextT=0,playing=false,duck=1,song='lull';
function ac(){
 if(ctx)return ctx;var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
 ctx=new C();master=ctx.createGain();master.gain.value=0.9;master.connect(ctx.destination);
 musicGain=ctx.createGain();musicGain.gain.value=0;musicGain.connect(master);
 sfxGain=ctx.createGain();sfxGain.gain.value=0.55;sfxGain.connect(master);return ctx;
}
function unlock(){var c=ac();if(c&&c.state==='suspended')c.resume()}
function mid(n){return 440*Math.pow(2,(n-69)/12)}
function tone(t,f,d,type,vol,dest,att,f2){
 var o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d*0.8);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+(att||0.008));g.gain.exponentialRampToValueAtTime(0.0001,t+d);
 o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+0.05);
}
function bell(t,f,d,vol){tone(t,f,d,'sine',vol,musicGain,0.004);tone(t,f*2.01,d*0.5,'sine',vol*0.28,musicGain,0.004);tone(t,f*3.98,d*0.25,'sine',vol*0.1,musicGain,0.003)}
function noise(t,d,vol,hp,dest){
 var len=Math.max(1,Math.floor(ctx.sampleRate*d)),b=ctx.createBuffer(1,len,ctx.sampleRate),a=b.getChannelData(0);
 for(var i=0;i<len;i++)a[i]=(Math.random()*2-1)*(1-i/len);
 var s=ctx.createBufferSource();s.buffer=b;var f=ctx.createBiquadFilter();f.type=hp<0?'lowpass':'highpass';f.frequency.value=Math.abs(hp||6000);
 var g=ctx.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(dest||musicGain);s.start(t);
}
/* Song 1: "Little Bean Lullaby" (original). G major, 3/4 feel, 84 bpm, music-box + soft pad. 8 bars x 12 steps (8ths in 3/4 -> 6, doubled for swing room) */
var L={bpm:84,steps:12,
 ch:[[55,59,62],[52,55,59],[48,52,55],[50,54,57],[55,59,62],[47,50,55],[48,52,57],[50,54,57]],
 bass:[43,40,36,38,43,35,36,38],
 mel:[[71,0,0,0,74,0,72,0,71,0,69,0],[67,0,0,0,0,0,64,0,67,0,69,0],[72,0,0,0,71,0,69,0,67,0,64,0],[66,0,0,0,69,0,0,0,0,0,0,0],
      [71,0,0,0,74,0,76,0,74,0,72,0],[71,0,0,0,67,0,0,0,71,0,74,0],[76,0,0,0,74,0,72,0,71,0,69,0],[67,0,0,0,0,0,0,0,0,0,0,0]]};
/* Song 2: "Bubble Bath Bop" (original). C major, 112 bpm, bouncy marimba */
var B={bpm:112,steps:16,
 ch:[[48,52,55],[45,48,52],[41,45,48],[43,47,50],[48,52,55],[45,48,52],[41,45,48],[43,47,50]],
 bass:[36,33,29,31,36,33,29,31],
 mel:[[76,0,79,0,76,0,72,0,74,0,76,0,0,0,72,0],[69,0,72,0,0,0,76,0,74,0,0,72,0,0,0,0],[77,0,76,0,74,0,72,0,74,0,0,0,69,0,0,0],[71,0,74,0,77,0,0,76,74,0,0,0,0,0,0,0],
      [76,0,79,0,81,0,79,0,76,0,79,0,0,0,84,0],[81,0,0,79,0,76,0,0,72,0,74,0,76,0,0,0],[77,0,0,76,74,0,72,0,74,0,77,0,76,0,74,0],[72,0,0,0,76,0,0,0,79,0,0,0,84,0,0,0]]};
function sched(){
 var S=song==='bath'?B:L,spb=60/S.bpm/(S.steps===12?3:4);
 while(nextT<ctx.currentTime+0.15){
  var bar=Math.floor(step/S.steps)%8,s=step%S.steps,t=nextT;
  if(song==='bath'){
   if(s%4===0)tone(t,mid(S.bass[bar]),spb*1.6,'triangle',0.3,musicGain);
   if(s%4===2){var c=S.ch[bar];for(var k=0;k<3;k++)tone(t,mid(c[k]+12),spb*1.2,'sine',0.05,musicGain)}
   if(s%2===1)noise(t,0.03,0.04,7000);
   var m=S.mel[bar][s];if(m){tone(t,mid(m),spb*2.2,'triangle',0.12,musicGain,0.005);tone(t,mid(m)*2,spb*0.6,'sine',0.03,musicGain,0.003)}
   if(s===14&&bar%2===1)tone(t,mid(84),0.12,'sine',0.05,musicGain,0.003,mid(96));
  }else{
   if(s===0){tone(t,mid(S.bass[bar]),spb*10,'sine',0.22,musicGain,0.08);var c2=S.ch[bar];for(var k2=0;k2<3;k2++)tone(t,mid(c2[k2]),spb*11,'triangle',0.028,musicGain,0.3)}
   if(s===4||s===8){var c3=S.ch[bar];tone(t,mid(c3[(s/4)|0]+12),spb*3,'sine',0.04,musicGain,0.02)}
   var m2=S.mel[bar][s];if(m2)bell(t,mid(m2),spb*5,0.11);
  }
  step++;nextT+=spb;
 }
}
var A={
 unlock:unlock,
 musicOn:function(which){var c=ac();if(!c)return;unlock();which=which||'lull';if(playing&&song===which)return;if(playing){clearInterval(timer)}song=which;playing=true;nextT=c.currentTime+0.08;step=0;
  musicGain.gain.cancelScheduledValues(c.currentTime);musicGain.gain.setValueAtTime(0.0001,c.currentTime);musicGain.gain.exponentialRampToValueAtTime(0.5*duck,c.currentTime+0.8);timer=setInterval(sched,40)},
 musicOff:function(){if(!ctx||!playing)return;playing=false;clearInterval(timer);musicGain.gain.cancelScheduledValues(ctx.currentTime);musicGain.gain.setValueAtTime(musicGain.gain.value,ctx.currentTime);musicGain.gain.linearRampToValueAtTime(0,ctx.currentTime+0.3)},
 isPlaying:function(){return playing},
 duck:function(on){duck=on?0.35:1;if(ctx&&playing)musicGain.gain.setTargetAtTime(0.5*duck,ctx.currentTime,0.08)},
 beep:function(kind){var c=ac();if(!c)return;unlock();var t=c.currentTime+0.01;
  if(kind==='tick')tone(t,880,0.12,'sine',0.3,sfxGain);
  else if(kind==='go')tone(t,1175,0.35,'sine',0.4,sfxGain);
  else if(kind==='rep')tone(t,660,0.08,'sine',0.2,sfxGain);
  else if(kind==='switch'){tone(t,784,0.12,'sine',0.3,sfxGain);tone(t+0.14,988,0.18,'sine',0.3,sfxGain)}
  else if(kind==='done'){[784,988,1175,1568].forEach(function(f,i){tone(t+i*0.11,f,0.28,'triangle',0.28,sfxGain)})}
  else if(kind==='tap')tone(t,520,0.06,'sine',0.16,sfxGain);
  else if(kind==='good'){tone(t,988,0.1,'sine',0.25,sfxGain);tone(t+0.09,1319,0.18,'sine',0.25,sfxGain)}
  else if(kind==='bad'){tone(t,330,0.22,'triangle',0.25,sfxGain,0.01,220)}
  else if(kind==='splash'){noise(t,0.35,0.35,-1800,sfxGain);noise(t+0.05,0.2,0.15,3000,sfxGain)}
  else if(kind==='bubble'){for(var i=0;i<3;i++)tone(t+i*0.06,500+Math.random()*500,0.08,'sine',0.12,sfxGain,0.004,1400+Math.random()*600)}
  else if(kind==='pour'){noise(t,0.9,0.18,-1200,sfxGain)}
  else if(kind==='coo'){tone(t,620,0.35,'sine',0.18,sfxGain,0.04,880);tone(t+0.32,880,0.3,'sine',0.14,sfxGain,0.03,700)}
  else if(kind==='kick'){tone(t,180,0.12,'sine',0.35,sfxGain,0.005,90)}
  else if(kind==='star'){[1047,1319,1568,2093].forEach(function(f,i){tone(t+i*0.08,f,0.3,'sine',0.22,sfxGain)})}
 },
 /* intro squeak: mirrors the high chirp in the reference clip (rising 620 -> 1180 Hz) */
 squeak:function(){var c=ac();if(!c)return;unlock();var t=c.currentTime+0.01;tone(t,620,0.28,'square',0.06,sfxGain,0.01,1180);tone(t,620,0.3,'sine',0.25,sfxGain,0.01,1180);tone(t+0.34,1100,0.22,'sine',0.2,sfxGain,0.01,900);tone(t+0.62,900,0.3,'sine',0.16,sfxGain,0.01,1250)},
 hum:function(){var c=ac();if(!c)return;unlock();var t=c.currentTime+0.01;[0,0.45,0.9,1.35].forEach(function(d,i){tone(t+d,[196,220,247,220][i],0.42,'sine',0.12,sfxGain,0.06)})},
 say:function(text,lang){
  try{var ss=window.speechSynthesis;if(!ss||!text)return;ss.cancel();var u=new SpeechSynthesisUtterance(text);
   u.lang=lang==='ja'?'ja-JP':'en-US';u.rate=lang==='ja'?1.0:0.98;u.pitch=1.15;
   var vs=ss.getVoices()||[],pref=vs.filter(function(v){return v.lang&&v.lang.replace('_','-').indexOf(u.lang.slice(0,2))===0});if(pref.length)u.voice=pref[0];
   u.onstart=function(){A.duck(true)};u.onend=u.onerror=function(){A.duck(false)};ss.speak(u)}catch(e){}
 },
 hush:function(){try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){};A.duck(false)}
};
window.MB_AUDIO=A;
})();
