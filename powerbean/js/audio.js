/* Power Bean Fitness audio: original procedural music, beeps and voice cues (Web Audio + speechSynthesis) */
(function(){
"use strict";
var ctx=null,master=null,musicGain=null,sfxGain=null,timer=0,step=0,nextT=0,playing=false,duck=1;
function ac(){
 if(ctx)return ctx;
 var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
 ctx=new C();master=ctx.createGain();master.gain.value=0.9;master.connect(ctx.destination);
 musicGain=ctx.createGain();musicGain.gain.value=0.0;musicGain.connect(master);
 sfxGain=ctx.createGain();sfxGain.gain.value=0.5;sfxGain.connect(master);
 return ctx;
}
function unlock(){var c=ac();if(c&&c.state==='suspended')c.resume();}
// --- original tune "Bean Bounce" (F major, 116 bpm). Chords: F  Dm  Bb  C / F  Am  Bb  C
var BPM=116,SPB=60/BPM/4; // 16th note length
function mid(n){return 440*Math.pow(2,(n-69)/12)}
var CH=[[53,57,60],[50,53,57],[46,50,53],[48,52,55],[53,57,60],[45,48,52],[46,50,53],[48,52,55]];
var BASS=[41,38,34,36,41,33,34,36];
// melody per bar: 16 steps, 0 = rest, numbers are midi notes (composed for this app)
var MEL=[
 [72,0,0,74,0,72,0,69,0,0,67,0,69,0,0,0],
 [69,0,0,0,65,0,67,0,69,0,72,0,0,0,0,0],
 [70,0,0,69,0,67,0,65,0,0,67,0,0,69,0,0],
 [67,0,0,0,0,0,64,0,67,0,0,70,0,72,0,0],
 [72,0,77,0,0,76,0,74,0,72,0,0,74,0,0,0],
 [76,0,0,0,72,0,69,0,0,72,0,0,0,0,0,0],
 [74,0,0,72,0,70,0,0,69,0,70,0,72,0,0,0],
 [72,0,0,0,74,0,0,0,76,0,0,0,77,0,0,0]
];
function tone(t,f,d,type,vol,dest,att){
 var o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+(att||0.008));g.gain.exponentialRampToValueAtTime(0.0001,t+d);
 o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+0.05);
}
function noise(t,d,vol,hp){
 var len=Math.floor(ctx.sampleRate*d),b=ctx.createBuffer(1,len,ctx.sampleRate),a=b.getChannelData(0);
 for(var i=0;i<len;i++)a[i]=(Math.random()*2-1)*(1-i/len);
 var s=ctx.createBufferSource();s.buffer=b;var f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=hp||6000;
 var g=ctx.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(musicGain);s.start(t);
}
function kick(t){var o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+0.12);
 g.gain.setValueAtTime(0.5,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.18);o.connect(g);g.connect(musicGain);o.start(t);o.stop(t+0.2)}
function sched(){
 while(nextT<ctx.currentTime+0.15){
  var bar=Math.floor(step/16)%8,s=step%16,t=nextT;
  if(s%4===0)kick(t);
  if(s%2===1)noise(t,0.04,0.07);
  if(s===4||s===12)noise(t,0.12,0.12,1800);
  if(s===0||s===6||s===8||s===14)tone(t,mid(BASS[bar]),SPB*1.8,'triangle',0.32,musicGain);
  if(s%4===2){var c=CH[bar];for(var k=0;k<3;k++)tone(t,mid(c[k]+12),SPB*1.5,'square',0.022,musicGain);}
  var m=MEL[bar][s];if(m)tone(t,mid(m),SPB*2.6,'triangle',0.13,musicGain,0.01);
  step++;nextT+=SPB;
 }
}
var A={
 unlock:unlock,
 musicOn:function(){var c=ac();if(!c)return;unlock();if(playing)return;playing=true;nextT=c.currentTime+0.08;step=0;
  musicGain.gain.cancelScheduledValues(c.currentTime);musicGain.gain.setValueAtTime(0.0001,c.currentTime);musicGain.gain.exponentialRampToValueAtTime(0.5*duck,c.currentTime+0.6);
  timer=setInterval(sched,40);},
 musicOff:function(){if(!ctx||!playing)return;playing=false;clearInterval(timer);musicGain.gain.cancelScheduledValues(ctx.currentTime);musicGain.gain.setValueAtTime(musicGain.gain.value,ctx.currentTime);musicGain.gain.linearRampToValueAtTime(0,ctx.currentTime+0.25);},
 isPlaying:function(){return playing},
 duck:function(on){duck=on?0.35:1;if(ctx&&playing){musicGain.gain.setTargetAtTime(0.5*duck,ctx.currentTime,0.08)}},
 beep:function(kind){var c=ac();if(!c)return;unlock();var t=c.currentTime+0.01;
  if(kind==='tick')tone(t,880,0.12,'sine',0.35,sfxGain);
  else if(kind==='go')tone(t,1320,0.35,'sine',0.45,sfxGain);
  else if(kind==='rep')tone(t,660,0.08,'sine',0.22,sfxGain);
  else if(kind==='switch'){tone(t,784,0.12,'sine',0.35,sfxGain);tone(t+0.14,988,0.18,'sine',0.35,sfxGain)}
  else if(kind==='done'){[784,988,1175,1568].forEach(function(f,i){tone(t+i*0.11,f,0.25,'triangle',0.3,sfxGain)})}
  else if(kind==='tap')tone(t,520,0.06,'sine',0.18,sfxGain);
 },
 say:function(text,lang){
  try{var ss=window.speechSynthesis;if(!ss||!text)return;ss.cancel();var u=new SpeechSynthesisUtterance(text);
   u.lang=lang==='ja'?'ja-JP':'en-US';u.rate=lang==='ja'?1.05:1.02;u.pitch=1.15;
   var vs=ss.getVoices()||[],pref=vs.filter(function(v){return v.lang&&v.lang.replace('_','-').indexOf(u.lang.slice(0,2))===0});
   if(pref.length)u.voice=pref[0];
   u.onstart=function(){A.duck(true)};u.onend=u.onerror=function(){A.duck(false)};ss.speak(u);
  }catch(e){}
 },
 hush:function(){try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){};A.duck(false)}
};
window.PB_AUDIO=A;
})();
