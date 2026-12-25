// Chrono Lanza — hand-placed 16-bit pixel sprites (drawn from character strings, outlined at runtime)
export const PAL = {
 'k':[28,18,34],
 'p':[244,150,190],'P':[214,104,156],'q':[255,190,214],'w':[250,236,214],'W':[226,204,176],
 'n':[226,92,120],'e':[250,206,70],
 'h':[120,78,48],'H':[86,52,32],'f':[236,96,150],'F':[80,190,180],'y':[246,206,70],
 'g':[150,150,160],'G':[108,108,122],'d':[184,184,194],
 'r':[214,48,52],'R':[150,26,38],
 'b':[242,192,72],'B':[202,142,42],'c':[252,216,124],'m':[104,62,34],
 'l':[168,214,96],'L':[112,164,56],'v':[202,234,132],
 'a':[176,182,196],'A':[112,118,138],'u':[214,220,232],
 'C':[196,42,62],'D':[142,24,44],
 'x':[30,26,40],'X':[64,58,82],'z':[252,216,184],'Z':[228,178,148],
 'j':[156,156,164],'J':[112,112,124],'i':[192,192,200],
 'N':[122,80,46],'M':[84,52,30],'T':[248,248,248],'U':[208,208,216],'Q':[40,40,48],'E':[52,64,100],
 'O':[208,168,142],'o':[176,132,108],'I':[242,192,192],'V':[122,82,52],'Y':[92,60,38],'S':[152,106,68],
 's':[226,232,240],'t':[150,160,180],
 '1':[255,255,255],'5':[120,200,90],'6':[70,140,60],'7':[160,90,200],'8':[100,50,140],'9':[250,220,90],
 '0':[90,70,60],'&':[60,120,200],
};

const S = {};
S.pinco_d = [
".......hhhh.......",
"......hhhhhh...f..",
".....hhhhhhhh.ff..",
".....hhhhhhhhfyf..",
"....hhHHHHHHhhF...",
"...pppppppppppp...",
"..pppppppppppppp..",
".qqppppppppppppqq.",
".qqppkEEppkEEppqq.",
".qqppkEeppkeEppqq.",
"..ppppwwwwwwpppp..",
"..pppwwwwwwwwppp..",
"..pppwwwnnwwwppp..",
"...pppwwwwwwppp...",
"....pppppppppp....",
".....PrrrrrrP.....",
"....ggrrrrrrgg....",
"...gggggrrggggg...",
"..pggggggggggggp..",
"..pgggdggggdgggp..",
"..PggggggggggggP..",
"...gggggggggggg...",
"....gggggggggg.pp.",
"....ggg....ggg.pp.",
"....ppp....ppp..p.",
"....ppp....ppp....",
];
S.pinco_d2 = S.pinco_d.slice(0, 23).concat([
"....ggg....ggg.pp.",
"....ppp....ppp.pp.",
"...........ppp..p.",
]);
S.pinco_d3 = S.pinco_d.slice(0, 23).concat([
"....ggg....ggg.pp.",
"....ppp....ppp.pp.",
"....ppp........p..",
]);
S.pinco_u = [
".......hhhh.......",
"......hhhhhh...f..",
".....hhHHHHhh.ff..",
".....hHHhhHHhfyk..",
"....hhHHhhHHhhF...",
"...pphhhhhhhhhpp..",
"..ppphhhhhhhhhppp.",
".qqpphhhhhhhhppqq.",
".qqppphhhhhhpppqq.",
".qqppppppppppppqq.",
"..ppppprrrrppppp..",
"..pppppprrpppppp..",
"..pppppppppppppp..",
"...pppppppppppp...",
"....pppppppppp....",
".....rrrrrrrr.....",
"....ggrrrrrrgg....",
"...gggggggggggg...",
"..pggggGggGggggp..",
"..pggggggggggggp..",
"..PggggggggggggP..",
"...gggggggggggg.p.",
"....gggggggggg.pp.",
"....ggg....gggpp..",
"....ppp....ppp....",
"....ppp....ppp....",
];
S.pinco_s = [
".......hhhh.......",
"......hhhhhh......",
".....hhhhhhhh..f..",
".....hhhhhhhh.fy..",
"....hhHHHHHHhhF...",
"....pppppppppp....",
"...pppppppppppp...",
"...ppppppppppppq..",
"...ppppppkEEpppq..",
"...ppppppkEepppq..",
"...pppppwwwwwwww..",
"...ppppwwwwwwwwwn.",
"....pppwwwwwwwww..",
".....pppwwwwww....",
"......ppppppp.....",
"......rrrrrr......",
".....ggrrrrrg.....",
".....gggggggg.....",
".....ggggggggp....",
".....gggdggggp....",
".....gggggggg.....",
".....gggggggg.pp..",
"......gggggggpp...",
"......ggg.gggp....",
"......ppp.ppp.....",
"......ppp.ppp.....",
];
S.pinco_s2 = S.pinco_s.slice(0, 23).concat([
".....ggg...ggg....",
"....ppp.....ppp...",
"....ppp.....ppp...",
]);
S.pinco_atk = [
".......hhhh....ss.",
"......hhhhhh...ss.",
".....hhhhhhhh.fss.",
".....hhhhhhhhfyss.",
"....hhHHHHHHhhFss.",
"...ppppppppppppss.",
"..pppppppppppppss.",
".qqppppppppppppqs.",
".qqppkEEppkEEppqs.",
".qqppkEeppkeEppps.",
"..ppppwwwwwwpppps.",
"..pppwwwwwwwwppps.",
"..pppwwwnnwwwppps.",
"...pppwwwwwwppppps",
"....ppppppppppphhh",
".....PrrrrrrP..hh.",
"....ggrrrrrrgg....",
"...gggggrrggggg...",
"..pggggggggggggp..",
"..pgggdggggdgggp..",
"..PggggggggggggP..",
"...gggggggggggg...",
"....gggggggggg.pp.",
"....ggg....ggg.pp.",
"....ppp....ppp..p.",
"....ppp....ppp....",
];

S.pooh_d = [
"..................",
"...BB........BB...",
"..BbbB......BbbB..",
"..BbbbBBBBBBbbbB..",
"..bbbbbbbbbbbbbb..",
".bbbbbbbbbbbbbbbb.",
".bbbbbbbbbbbbbbbb.",
".bbbbkEEbbbbkEEbb.",
".bbbbkEEbbbbkEEbb.",
".bbbbbbccccbbbbbb.",
".bbbbbccmmccbbbbb.",
".bbbbbccccccbbbbb.",
"..bbbbckkkkcbbbb..",
"..bbbbbcrrcbbbbb..",
"...bbbbccccbbbb...",
"....bbbbbbbbbb....",
"..rrrrrrrrrrrrrr..",
".brrrrrrrrrrrrrrb.",
".brrrrrrrrrrrrrrb.",
".Bbrrrrrrrrrrrrbb.",
"..bbbbbbbbbbbbbb..",
"..bbbbbbbbbbbbbb..",
"...bbbbbbbbbbbb...",
"..................",
"...rrr......rrr...",
"...rRr......rRr...",
];
S.pooh_d2 = S.pooh_d.slice(0, 24).concat([
"..rrr........rrr..",
"..rRr........rRr..",
]);
S.pooh_u = [
"..................",
"...BB........BB...",
"..BbbB......BbbB..",
"..BbbbBBBBBBbbbB..",
"..bbbbbbbbbbbbbb..",
".bbbbbbbbbbbbbbbb.",
".bbbBbbbbbbbbBbbb.",
".bbbbBbbbbbbBbbbb.",
".bbbbbBBBBBBbbbbb.",
".bbbbbbbbbbbbbbbb.",
".bbbbbbbbbbbbbbbb.",
".bbbbbbbbbbbbbbbb.",
"..bbbbbbbbbbbbbb..",
"..bbbbbbbbbbbbbb..",
"...bbbbbbbbbbbb...",
"....bbbbbbbbbb....",
"..rrrrrrrrrrrrrr..",
".brrrrrRRrrrrrrrb.",
".brrrrrrrrrrrrrrb.",
".Bbrrrrrrrrrrrrbb.",
"..bbbbbbbbbbbbbb..",
"..bbbbbbbbbbbbbb..",
"...bbbbbbbbbbbb...",
"..................",
"...rrr......rrr...",
"...rRr......rRr...",
];
S.pooh_s = [
"..................",
".....BB......BB...",
"....BbbB....BbbB..",
"....BbbbBBBBbbbB..",
"....bbbbbbbbbbbb..",
"...bbbbbbbbbbbbbb.",
"...bbbbbbbbbbbbbb.",
"...bbbbbbbbkEEbbb.",
"...bbbbbbbbkEEbbb.",
"...bbbbbbbbbccccc.",
"...bbbbbbbbccmmcc.",
"...bbbbbbbbcccccc.",
"....bbbbbbbbckkkc.",
"....bbbbbbbbbcrrc.",
".....bbbbbbbcccc..",
"......bbbbbbbbb...",
"....rrrrrrrrrrrr..",
"...brrrrrrrrrrrrb.",
"...brrrrrrrrrrrrb.",
"...Bbrrrrrrrrrrbb.",
"....bbbbbbbbbbbb..",
"....bbbbbbbbbbbb..",
".....bbbbbbbbbb...",
"..................",
".....rrr....rrr...",
".....rRr....rRr...",
];

S.bean_d = [
"..........L.......",
".........LL.......",
"........LL........",
".......LL.....ss..",
"....LLLLL.....ss..",
"...aaaaaaa....ss..",
"..aaaaaaaaa...ss..",
"..aAAAAAAAa...ss..",
"..llllllllll..ss..",
".llllllllllll.ss..",
".lllkEEllkEEllss..",
".lllkEEllkEEllss..",
".llllllllllll.ss..",
".lllllkkkkllllss..",
".lllllk11kllllss..",
".llllllkklllllss..",
".LlllllllllllLss..",
"CCllllllllllllCs..",
"CCCllllllllllCChh.",
"CCCCllllllllCC....",
".CCCCllllllCC.....",
"..CCCllllllCC.....",
"...CCllllllC......",
"....llllllll......",
".....llLLll.......",
".......LL.........",
];
S.bean_u = S.bean_d.map((r, i) => (i >= 10 && i <= 15) ? r.replace(/[kE1]/g, 'l') : r);
S.bean_s = S.bean_d;

S.kaise_d = [
"..................",
"......xxxxxx......",
".....xxxxxxxx.....",
"....xxxxxxxxxx....",
"....xxxzzzzxxx....",
"....xxzzzzzzxx....",
"....xxzEzzEzxx....",
"....xxzzzzzzxx....",
"....xxzzZZzzxx....",
"....xxxzzzzxxx....",
"....xx.xxxx.xx....",
"...xxxjjjjjjxxx...",
"...xxjjjjjjjjxx...",
"...xxjjrjjjjjxx...",
"...zxjjjjjjjjxz...",
"...zxjjjjjjjjxz...",
"....xjjjjjjjjx....",
"....xjjjjjjjjx....",
"....xxjjjjjjxx....",
"....xxjjjjjjxx....",
"....xJJJJJJJJx....",
".....jj....jj.....",
".....jj....jj.....",
".....zz....zz.....",
"....TTT....TTT....",
"....TTT....TTT....",
];
S.kaise_d2 = S.kaise_d.slice(0, 21).concat([
".....jj....jj.....",
".....jj.....jj....",
".....zz.....zz....",
"....TTT.....TTT...",
"....TTT.....TTT...",
]);
S.kaise_u = S.kaise_d.map((r, i) => (i >= 4 && i <= 10) ? r.replace(/[zZE]/g, 'x') : r);
S.kaise_s = [
"..................",
".......xxxxxx.....",
"......xxxxxxxx....",
".....xxxxxxxxxx...",
".....xxxxzzzzxx...",
".....xxxzzzzzzx...",
".....xxxzzzEzzx...",
".....xxxzzzzzzx...",
".....xxxzzzzZzx...",
".....xxxxzzzzx....",
".....xxx.xxxx.....",
".....xxjjjjjjx....",
".....xjjjjjjjj....",
".....xjjjjjjjjz...",
".....xjjjjjjjj....",
".....xjjjjjjjj....",
".....xjjjjjjjx....",
".....xjjjjjjjx....",
".....xjjjjjjjx....",
".....xjjjjjjjx....",
".....xJJJJJJJx....",
"......jj..jj......",
"......jj..jj......",
"......zz..zz......",
".....TTT..TTT.....",
".....TTT..TTT.....",
];

S.asmon = [
"..................",
".....NNNNNNNN.....",
"....NNNNNNNNNN....",
"....NNNzzzzNNN....",
"....NNzzzzzzNN....",
"....NNzEzzEzNN....",
"....NNzzzzzzNN....",
"....NNzzZZzzNN....",
"....NNMMMMMMNN....",
"....NNMMMMMMNN....",
".....NMMMMMMN.....",
"......zzzzzz......",
"....TTTTTTTTTT....",
"...TTTTTTTTTTTT...",
"..zTTTTTTTTTTTTz..",
"..zTTTTTTTTTTTTz..",
"...TTTTTTTTTTTT...",
"....EEEEEEEEEE....",
"....EEEEEEEEEE....",
"....EEEE..EEEE....",
"....EEEE..EEEE....",
"....QQQQ..QQQQ....",
"....QQQQ..QQQQ....",
];
S.mogu = [
"..................",
"..................",
"......OOOOOO......",
".....OOOOOOOO.....",
"....OOOOOOOOOO....",
"....OOkOOOOkOO....",
"....OOkOOOOkOO....",
"....OOOOOOOOOO....",
"....OOOIIIIOOO....",
"....OOOIIIIOOO....",
"....OOOOOOOOOO....",
".....OOOOOOOO.....",
"...ooOOOOOOOOoo...",
"..VVVVVVVVVVVVVV..",
".VVSVVVVVVVVVSVVV.",
"VVVVVVYVVVVYVVVVVV",
".VVVVVVVVVVVVVVVV.",
"..YYYYYYYYYYYYYY..",
];
const folk = (hair, shirt, pants) => [
"..................",
".....HHHHHH.......".replace(/H/g, hair),
"....HHHHHHHH......".replace(/H/g, hair),
"...HHHHHHHHHH.....".replace(/H/g, hair),
"...HHHzzzzHHH.....".replace(/H/g, hair),
"...HHzzzzzzHH.....".replace(/H/g, hair),
"...HHzEzzEzHH.....".replace(/H/g, hair),
"...HHzzzzzzHH.....".replace(/H/g, hair),
"...HHzzZZzzHH.....".replace(/H/g, hair),
"....HzzzzzzH......".replace(/H/g, hair),
".....zzzzzz.......",
"......zzzz........",
"....SSSSSSSS......".replace(/S/g, shirt),
"...SSSSSSSSSS.....".replace(/S/g, shirt),
"..zSSSSSSSSSSz....".replace(/S/g, shirt),
"..zSSSSSSSSSSz....".replace(/S/g, shirt),
"..zSSSSSSSSSSz....".replace(/S/g, shirt),
"...SSSSSSSSSS.....".replace(/S/g, shirt),
"....SSSSSSSS......".replace(/S/g, shirt),
"....PPPPPPPP......".replace(/P/g, pants),
"....PPP..PPP......".replace(/P/g, pants),
"....PPP..PPP......".replace(/P/g, pants),
"....PPP..PPP......".replace(/P/g, pants),
"....000..000......",
"...0000..0000.....",
];
S.folk1 = folk('H', 'C', 'E');
S.folk2 = folk('y', '&', 'D');
S.folk3 = folk('x', '5', 'M');
S.folk4 = folk('M', '9', '6');
S.kid = [
"..................",
"..................",
".....HHHHHH.......".replace(/H/g,'o'),
"....HHHHHHHH......".replace(/H/g,'o'),
"....HzzzzzzH......".replace(/H/g,'o'),
"....HzEzzEzH......".replace(/H/g,'o'),
".....zzzzzz.......",
"....&&&&&&&.......",
"...&&&&&&&&z......",
"....&&&&&&&&......",
"....&&&..&&&......",
"....000..000......",
];

S.imp = [
"..................",
"...C..........C...",
"...CC........CC...",
"....CCCCCCCCCC....",
"...CCCCCCCCCCCC...",
"..DCCCCCCCCCCCCD..",
".DD.CC9CCCC9CC.DD.",
".D..CCkCCCCkCC..D.",
"....CCCkkkkCCC....",
".....CCCkkCCC.....",
"...DDCCCCCCCCDD...",
"..D.CCCCCCCCCC.D..",
"....CCCDDDDCCC....",
"....CCCC..CCCC....",
"....DDD....DDD....",
"...DDDD....DDDD...",
];
S.imp2 = S.imp.slice(0, 13).concat([
"...CCC....CCC.....",
"...DDD....DDD.....",
]);
S.goblin = [
"..................",
"..5............5..",
"..55..........55..",
"...555555555555...",
"..55555555555555..",
".5555555555555555.",
".55k995555k995555.",
".555k555555k55555.",
"..55555kkkk55555..",
"..6555k5555k5556..",
"...666666666666...",
"..55666666666655..",
".55.66yyyyyy66.55.",
"....6666666666.mm.",
"....666....666.mm.",
"....000....000....",
];
S.goblin2 = S.goblin.slice(0, 14).concat([
"...666....666.....",
"...000....000.....",
]);
S.guard = [
".........C........",
"........CCC.......",
".......CCCCC......",
"......aaaaaaa.....",
".....aaaaaaaaa....",
".....aAuuuuuAa....",
".....akkkkkkka....",
".....ak9kkk9ka....",
".....aaAkkkAaa....",
"....aaaaaaaaaaa...",
"..aaaAaaaaaaaAaaa.",
".aA.aauuuuuuuuaa.s",
".AA.aaaaaaaaaaa.ss",
"....aAAAAAAAAa..s.",
"....aaaaaaaaaaa.s.",
"....aaaaa.aaaaa.s.",
"....aaaaa.aaaaa.m.",
"....AAAAA.AAAAA.m.",
"...kkkkkk.kkkkkk..",
];
S.guard2 = S.guard.slice(0, 16).concat([
"...aaaa...aaaa..m.",
"...AAAA...AAAA..m.",
"..kkkkk...kkkkk...",
]);
S.boss = [
"C........CCCC........C",
"CC......CCCCCC......CC",
".CC....aaaaaaaa....CC.",
"..C...aaaaaaaaaa...C..",
".....aaAAAAAAAAaa.....",
".....aak9kaa9kkaa.....",
".....aaAkkkkkkAaa.....",
".....aaaAuuuuAaaa.....",
"....aaaaaaaaaaaaaa....",
"..DDaaaaaaaaaaaaaaDD..",
".DDDaaaaaaaaaaaaaaDDD.",
"DDDaAaaaaaaaaaaaaAaDDD",
"DDDAAaaaaaaaaaaaaAADDD",
".DDaAaaaCCCCCCCCaaaDD.",
"..D.aAaaC999999CaaD...",
"....aAaaCCCCCCCCAa....",
"....aaaaaaaaaaaaaa....",
"...aaaaaaaaaaaaaaaa...",
"...aaaaAAAAAAAAaaaa...",
"....aaaaaa..aaaaaa....",
"....aaaaaa..aaaaaa....",
"....AAAAAA..AAAAAA....",
"...AAAAAAA..AAAAAAA...",
"...kkkkkkk..kkkkkkk...",
];

function grid(rows) {
  const w = Math.max(...rows.map(r => r.length));
  return rows.map(r => r.padEnd(w, '.').split(''));
}
function outline(g) {
  const H = g.length, W = g[0].length;
  const out = g.map(r => r.slice());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (g[y][x] !== '.') continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < W && ny < H && g[ny][nx] !== '.' && g[ny][nx] !== 'k') { out[y][x] = 'k'; break; }
    }
  }
  return out;
}
const cache = new Map();
export function sprite(name, flip = false, tint = null) {
  const key = name + (flip ? '|f' : '') + (tint || '');
  if (cache.has(key)) return cache.get(key);
  const rows = S[name];
  if (!rows) throw new Error('no sprite ' + name);
  let g = grid(rows);
  const W0 = g[0].length;
  g = [new Array(W0 + 2).fill('.'), ...g.map(r => ['.', ...r, '.']), new Array(W0 + 2).fill('.')];
  g = outline(g);
  const c = document.createElement('canvas');
  c.width = g[0].length; c.height = g.length;
  const ctx = c.getContext('2d');
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y].length; x++) {
    const ch = g[y][x];
    if (ch === '.') continue;
    let col = PAL[ch] || [255, 0, 255];
    if (tint === 'gold') col = [Math.min(255, col[0] * 0.5 + 150), Math.min(255, col[1] * 0.5 + 120), col[2] * 0.4 + 20];
    if (tint === 'white') col = [255, 255, 255];
    if (tint === 'hurt') col = [255, col[1] * 0.4 + 60, col[2] * 0.4 + 60];
    ctx.fillStyle = 'rgb(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ')';
    ctx.fillRect(flip ? c.width - 1 - x : x, y, 1, 1);
  }
  cache.set(key, c);
  return c;
}
export const SPRITE_NAMES = Object.keys(S);
