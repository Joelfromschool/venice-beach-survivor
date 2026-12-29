'use strict';
// v1.3.2 curation (runs after all clip files, before app.js):
//  - Kaise deprioritized: only 3 Kaise clips remain (Couples tab only, never in For You / Tokyo, low weight);
//    other clips she appeared in are recast (Pinco/Pooh) or made Asmon-solo (her lines become off-camera captions).
//  - Feed weights: Parenting and Baby Bean clips are boosted in For You (see app.js extend()).
(function(){
 const C=window.CLIPS;if(!C)return;
 const DROP=new Set(['k04','k06','k09']);
 const KEEP_KAISE=new Set(['k02','k08','y08']);
 const RECAST={x01:'pinco',x02:'pinco',x07:'pinco',x09:'pinco',x11:'pinco',sc06:'pinco',lu05:'pooh'};
 const SOLO=new Set(['k01','k03','k05','k07','k10']);
 const TXT=[['winter date tier list','winter night-out tier list'],['(by vibe, he disagreed)','(by vibe, Asmon disagreed)'],['冬デート格付け','冬のおでかけ格付け'],['彼は反対','アスモンは反対'],['#datenight','#tokyonights'],['けやき坂デートに一緒に行こ','けやき坂に一緒に行こ'],['#デート','#夜さんぽ'],['#tokyodate','#tokyonights'],['#東京デート','#東京おでかけ'],['#1 is our date this Friday 💙','#1 is our plan this Friday 💙'],['1位、金曜のデートで行く💙','1位、金曜に行く💙'],['POV: your date says “let’s just walk” 💙','POV: your bestie says “let’s just walk” 💙'],['POV：彼が「ちょっと歩こう」って 💙','POV：「ちょっと歩こう」💙'],['He found the roller coaster.','Asmon found the roller coaster.'],['彼がジェットコースターを発見。','アスモンがジェットコースターを発見。']];
 const fix=s=>{if(typeof s!=='string')return s;TXT.forEach(([a,b])=>{s=s.split(a).join(b)});return s};
 const walkTx=(sh,f)=>{(sh.tx||[]).forEach(f);(sh.panes||[]).forEach(p=>walkTx(p,f))};
 const walkA=(sh,f)=>{if(sh.a)sh.a=sh.a.map(f).filter(Boolean);(sh.panes||[]).forEach(p=>walkA(p,f))};
 for(let i=C.length-1;i>=0;i--)if(DROP.has(C[i].id))C.splice(i,1);
 C.forEach(c=>{
  if(KEEP_KAISE.has(c.id)){c.noFY=1;c.noTok=1;c.w=.3;c.also=(c.also||[]).filter(k=>k!=='tokyo');return}
  const who=RECAST[c.id];
  if(who){const pre=who==='pooh'?'c_pooh_':'c_pinco_';
   if(c.by==='kaise')c.by=who;c.also=(c.also||[]).filter(k=>k!=='couple');
   c.cap=c.cap.map(fix);
   c.shots.forEach(sh=>{walkA(sh,a=>{const m=/^kaise_(\d)$/.exec(a[0]);if(m)a[0]=pre+m[1];else if(a[0]==='w_couple_0')a[0]='w_pinco_0';else if(a[0]==='w_couple_1')a[0]='w_pinco_1';return a});
    walkTx(sh,t=>{t[2]=fix(t[2]);t[3]=fix(t[3]);const o=t[6];if(o&&o.who==='kaise')o.who=who})});
   (c.com||[]).forEach(x=>{if(x[0]==='kaise')x[0]='bronny';x[1]=fix(x[1]);x[2]=fix(x[2])})}
  if(SOLO.has(c.id)){
   c.shots.forEach(sh=>{walkA(sh,a=>/^kaise_\d$/.test(a[0])?null:a);if(sh.a&&sh.a.length===1)sh.a[0][1]=.5;
    walkTx(sh,t=>{const o=t[6];if(o&&o.who==='kaise'){t[2]='(her, off-camera) '+t[2];t[3]='（彼女・画面外）'+t[3];t[4]='sub';t[6]={}}})});
   (c.com||[]).forEach(x=>{if(x[0]==='kaise')x[0]='pinco'})}
  // fewer Kaise cameos elsewhere: her comments / live-chat lines go to other regulars
  let r=0;const alt=()=>['bronny','pinco'][r++%2];
  (c.com||[]).forEach(x=>{if(x[0]==='kaise')x[0]=alt()});
  if(c.live&&Array.isArray(c.live.chat))c.live.chat.forEach(x=>{if(Array.isArray(x)&&x[1]==='kaise')x[1]=alt()});
 });
})();
// Seasonal local events use the last day listed in each clip, in the event's local time.
// Expired clips leave discovery surfaces but remain in Saved, Liked, and direct links.
(function(){
 const C=window.CLIPS;if(!C)return;
 const by={};C.forEach(c=>by[c.id]=c);
 const now=Date.now();
 // These winter dates use Tokyo UTC+9 and Los Angeles UTC-8.
 function end(day,tz){const [y,m,d]=day.split('-').map(Number);return Date.UTC(y,m-1,d+1,tz==='JP'?-9:8)}
 function past(day,tz){const p=!!day&&now>=end(day,tz);return p}
 function setEnds(tz,map){for(const day in map)for(const id of map[day].split(' ')){if(by[id])by[id].endedAt=end(day,tz)}}
 setEnds('JP',{
  '2026-12-06':'pa03',
  '2026-12-25':'x02 x03 x05 x10 x11 bb01',
  '2026-12-27':'x07 bb09 bb10',
  '2026-12-31':'pa04 pa10',
  '2027-01-01':'bb13',
  '2027-01-11':'x04',
  '2027-02-14':'x06',
  '2027-04-04':'x08'
 });
 setEnds('LA',{
  '2026-12-20':'mz04',
  '2026-12-21':'lx05',
  '2026-12-23':'mz05 mz11 mz12',
  '2026-12-24':'lx06 mz09 mz13',
  '2026-12-27':'lx08 mz14',
  '2026-12-31':'mz03 lx09 mz10',
  '2027-01-01':'la07 la08 bb17 lx10',
  '2027-01-03':'la04 bb14 la15 lx02 mz02 mz07',
  '2027-01-09':'la03',
  '2027-01-10':'la02',
  '2027-01-17':'mz08',
  '2027-01-18':'lx03'
 });
 // NYELA ends at 1 am on New Year's Day.
 if(by.la07)by.la07.endedAt=Date.UTC(2027,0,1,9);

 const lists={
  x01:{tz:'JP',days:['2027-02-14','2026-12-25','2027-01-11','2026-12-25','2026-12-25'],
   title:n=>[`${n} Tokyo winter light-ups still on ✨`,`まだ楽しめる東京の冬イルミ${n}選 ✨`],
   cap:n=>[`${n} Tokyo winter light-ups still on ✨ save for later! #tokyo #illumination`,`まだ楽しめる東京の冬イルミ${n}選✨ 保存してね！ #東京 #イルミネーション`]},
  lx01:{tz:'LA',days:['2027-01-18','2027-01-03','2026-12-21','2026-12-31','2026-12-31'],
   title:n=>[`${n} West LA winter plans still on 🌊`,`まだ間に合う 西LAの冬プラン${n}選 🌊`],
   cap:n=>[`${n} West LA winter plans still happening 🌊 save this! #westLA #santamonica #babybean`,`まだ間に合う！西LAの冬プラン${n}選🌊 保存してね #西LA #サンタモニカ #ベビービーン`]},
  lx07:{tz:'LA',days:['2026-12-24','2026-12-31','2027-01-03','2026-12-31'],
   cap:n=>[`where it “snows” in LA ❄️ ${n} ${n===1?'spot':'spots'} + times #LAsnow #thegrove #palisadesvillage #babybean`,`LAで「雪」が降る場所❄️ ${n}か所＋時間 #ベビービーン`],keepOne:true},
  mz01:{tz:'LA',days:['2027-01-03','2026-12-31','2026-12-23',null,'2026-12-20'],
   title:n=>[`${n} MORE Westside winter plans ✨`,`西サイドの冬プラン${n}選 ✨`],
   cap:n=>[`${n} MORE Westside winter plans ✨🌴 Baby Bean’s list, save it! #westLA #beverlyhills #babybean`,`西サイドの冬プラン、おかわり${n}選✨🌴 ベビービーンのリスト、保存してね #ベビービーン`]},
  la01:{tz:'LA',days:['2027-01-10','2027-01-09','2027-01-03','2027-01-03'],
   title:n=>[`${n} LA holiday light nights 🎄`,`LAのホリデーイルミ${n}選 🎄`],
   cap:n=>[`${n} LA holiday light nights to save this season 🎄🌴 #losangeles #holidaylights`,`この冬保存したいLAのイルミ${n}選🎄🌴 #ロサンゼルス #イルミネーション`]}
 };
 for(const id in lists){
  const c=by[id],l=lists[id];if(!c)continue;
  const keep=l.days.map((d,i)=>past(d,l.tz)?-1:i+1).filter(i=>i>0);
  if(keep.length===l.days.length)continue;
  if(keep.length<2&&!(l.keepOne&&keep.length===1)){
   c.endedAt=Math.max(...l.days.filter(d=>d&&now>=end(d,l.tz)).map(d=>end(d,l.tz)));
   // Preserve the original video for anyone who saved it.
   continue;
  }
  c.shots=[c.shots[0],...keep.map(i=>c.shots[i])];
  const n=keep.length;
  keep.forEach((old,j)=>c.shots[j+1].tx.forEach(t=>{if(t[4]==='num')t[2]=t[3]=String(n-j)}));
  if(l.title){const v=l.title(n);c.shots[0].tx[0][2]=v[0];c.shots[0].tx[0][3]=v[1]}
  c.cap=l.cap(n);
  // Replace numbered comment references with the place names.
  const comment=(who,en,ja)=>{const k=(c.com||[]).find(x=>x[0]===who);if(k){k[1]=en;k[2]=ja}};
  const drop=who=>{c.com=(c.com||[]).filter(x=>x[0]!==who)};
  if(id==='x01')comment('bronny','Marunouchi is our plan 💙','丸の内に行く予定💙');
  if(id==='lx01'){
   if(keep.includes(2))comment('pinco','Swiss Winter Village is our Saturday 🎄💗','土曜はスイス・ウィンター・ビレッジに行く🎄💗');else drop('pinco');
   if(keep.includes(5))comment('bronny','free fireworks in Marina del Rey?? say less','マリナ・デル・レイで無料の花火？了解');else drop('bronny');
  }
  if(id==='mz01'){
   if(past(l.days[1],l.tz))drop('pinco');
   if(past(l.days[2],l.tz))drop('pooping');
  }
  if(id==='la01')comment('pinco','Descanso Gardens is my whole weekend 🌸💗','週末はデスカンソ・ガーデンズへ🌸💗');
 }

 function text(id,day,tz,match,en,ja){
  const c=by[id];if(!c||!past(day,tz))return;
  for(const sh of c.shots){
   sh.tx=(sh.tx||[]).filter(t=>{
    if(t[2]!==match)return true;
    if(en==null)return false;
    t[2]=en;t[3]=ja;return true;
   });
  }
 }
 text('x04','2026-12-25','JP','also: a ~10 m tree with red ornaments until Dec 25 🎄','Ebisu Garden Place · chandelier until Jan 11 ✨','恵比寿ガーデンプレイス・シャンデリアは1/11まで ✨');
 text('x06','2026-12-25','JP','+ Gyoko-dori lights Nov 27–Dec 25',null);
 text('la02','2026-12-25','LA','still closed: Dec 14–16, 24, 25, 31 · Jan 4–7','still closed: Dec 31 · Jan 4–7','残りの休み：12/31、1/4〜7');
 text('la02','2026-12-31','LA','still closed: Dec 31 · Jan 4–7','still closed: Jan 4–7','残りの休み：1/4〜7');
 text('la02','2026-12-31','LA','still closed: Dec 14–16, 24, 25, 31 · Jan 4–7','still closed: Jan 4–7','残りの休み：1/4〜7');
 text('la02','2027-01-07','LA','still closed: Jan 4–7','last glow night: Sun Jan 10 💙','最終日：1/10(日) 💙');
 text('lx02','2026-12-20','LA','Santa portraits Wed–Sun 3–7 pm, to Dec 20 (extra ticket)',null);
 text('lx02','2026-12-24','LA','Dec 24: 11 am–6 pm · Dec 31: 11 am–1 am','Dec 31: 11 am–1 am','12/31は11時〜翌1時');
 text('lx02','2027-01-01','LA','Dec 31: 11 am–1 am',null);
 text('lx02','2027-01-01','LA','Dec 24: 11 am–6 pm · Dec 31: 11 am–1 am','open to Jan 3','1/3まで');
 text('mz08','2026-12-19','LA','sensory-friendly show:\nSat Dec 19, 10:30 am',null);
 text('la04','2026-12-24','LA','Christmas Eve + New Year’s Eve: open till 10:30 pm 🎆','New Year’s Eve: open till 10:30 pm 🎆','大みそかは22:30まで 🎆');
 text('la04','2026-12-31','LA','New Year’s Eve: open till 10:30 pm 🎆','Harbor Glow · open through Jan 3 ✨','ハーバー・グロウは1/3まで ✨');
 text('la04','2026-12-31','LA','Christmas Eve + New Year’s Eve: open till 10:30 pm 🎆','Harbor Glow · open through Jan 3 ✨','ハーバー・グロウは1/3まで ✨');
 text('mz07','2026-12-25','LA','closed Dec 24, 25 + 31 · from $10','closed Dec 31 · from $10','12/31は休み・$10〜');
 text('mz07','2026-12-31','LA','closed Dec 24, 25 + 31 · from $10','open through Jan 3 · from $10','1/3まで・$10〜');
 text('mz07','2026-12-31','LA','closed Dec 31 · from $10','open through Jan 3 · from $10','1/3まで・$10〜');

 // Keep the winter tier lists while removing events that have ended.
 const tiers={
  x09:{tz:'JP',days:['2026-12-25','2027-02-28','2027-01-11','2026-12-25','2026-12-25']},
  la09:{tz:'LA',days:['2027-01-09','2027-01-03','2026-12-31','2027-01-01',null]}
 };
 for(const id in tiers){
  const c=by[id],l=tiers[id];if(!c)continue;
  const remove=l.days.map(d=>past(d,l.tz));
  c.endedAt=id==='x09'?end('2027-02-28','JP'):end('2027-01-09','LA');
  if(!remove.some(Boolean)||now>=c.endedAt)continue;
  const sh=c.shots[1],fx=sh.fx.find(f=>f[0]==='tier');
  let j=0;
  const items=[],labels=[],timing=[];
  l.days.forEach((d,i)=>{
   if(remove[i])return;
   const at=.6+j*1.6;j++;
   const item=fx[3].items[i].slice();item[2]=at;items.push(item);
   const t=sh.tx[i].slice();t[0]=at;t[1]=at+1.6;labels.push(t);timing.push(at);
  });
  const last=sh.tx[sh.tx.length-1].slice();last[0]=.6+j*1.6;
  fx[3].items=items;sh.tx=labels.concat([last]);
  sh.sx=timing.map(t=>[t,id==='x09'?'ding':'pop']);
  if(id==='x09')sh.sx.push([last[0],'crickets']);
 }

 // Bring upcoming New Year plans to the front of the LA tab.
 const nyeStart=Date.UTC(2026,11,27,8);
 for(const id of ['la07','lx09','la08','bb17','lx10']){
  const c=by[id];const active=!!c&&now>=nyeStart&&now<c.endedAt;

  if(active)c.seasonal=1;
 }
 const tokyoNewYear=['bb13','pa10','pa04'];
 for(const id of tokyoNewYear){const c=by[id];const active=!!c&&now>=Date.UTC(2026,11,26,15)&&now<c.endedAt;if(active)c.seasonal=1}

 // Rebuild feeds and clip content when a session returns after an event ends.
 const allDeadlines=[];
 C.forEach(c=>{if(c.endedAt)allDeadlines.push(c.endedAt)});
 for(const group of [lists,tiers])for(const id in group){
  const l=group[id];for(const d of l.days)if(d)allDeadlines.push(end(d,l.tz));
 }
 allDeadlines.push(nyeStart,Date.UTC(2026,11,26,15));
 for(const d of ['2026-12-19','2026-12-20','2026-12-24','2026-12-25','2026-12-31','2027-01-01','2027-01-07'])allDeadlines.push(end(d,'LA'));
 allDeadlines.push(end('2026-12-25','JP'));
 const stateAt=t=>allDeadlines.map(d=>t>=d?1:0).join('');
 const initial=stateAt(now);
 window.PINCO_SEASON_CHANGED=()=>stateAt(Date.now())!==initial;
})();
