'use strict';
function cnv(w,h=w) {const c=document.createElement('canvas'); c.width=w;c.height=h;return c}
const paint={
 k:'#0b0918',d:'#232039',a:'#3d415e',b:'#666f91',c:'#a7b9d3',s:'#dbe9f6',w:'#fffef1',
 f:'#48172d',r:'#a22037',R:'#eb3532',H:'#ff8353',m:'#603123',o:'#ad5724',y:'#ffa832',Y:'#ffe584',
 g:'#20544a',l:'#529c4a',L:'#9cda52',G:'#ddfc80',e:'#31ffd3',E:'#c4fff3',t:'#0e887e',T:'#21cead',
 v:'#402464',p:'#7342b9',P:'#bc76ff',V:'#f4cbff',n:'#ad7d5d',h:'#e1b88c',i:'#ffe4b2',B:'#39a4ff',u:'#344793'
};
function sprite(rows,pal={},dim=22) {
  const c=cnv(dim),g=c.getContext('2d'), fl=cnv(dim),fg=fl.getContext('2d');
  const x0=(dim-Math.max(...rows.map(r=>r.length)))>>1,y0=(dim-rows.length)>>1;
  const colors={...paint,...pal};
  for(let outline=1;outline>=0;outline--) rows.forEach((row,y)=>[...row].forEach((ch,x)=>{
    if(ch==='.') return;
    const X=x+x0,Y=y+y0;
    if(outline){g.fillStyle='#060511';g.fillRect(X-1,Y,3,1);g.fillRect(X,Y-1,1,3)}
    else {g.fillStyle=colors[ch];g.fillRect(X,Y,1,1);fg.fillStyle='white';fg.fillRect(X,Y,1,1)}
  }));
  return {img:c,flash:fl,rows}
}
const knight=[
'....RRHHHRR.........',
'..RHHRRRRRRR........',
'.RRRrrfffrRRr.......',
'Rrf..r..myYyo.......',
'r......bcswwsc......',
'......bcswsccbb.....',
'......bcscbbcbs.....',
'.....acswwsssssc....',
'.....aybkkkkkkkk...w',
'.....abakkeekekk..sw',
'.....dabccbbbcbb..sc',
'....Rrrabckckckb..sc',
'...rRHHRrabbbbaf..sc',
'...rscbbRRRRryr...sc',
'..rrcbbaaffoybcs.ysc',
'..Rrabdcbcccaba..oYyo',
'.rrfbcdmmyYomd.bcbo.',
'.rffabdcbmmabcdad.m.',
'rffrdabbd..abbda..y.',
'ff..bcca...acccb....',
'...daaaa...daaaaa...'];
const bat=[
'pPp..............pPp',
'p..pp..........pp..p',
'vp..Pp..p..p..pP..pv',
'.pPppv.pp..pp.vppPp.',
'.pvpPpvPPppPPvpPpvp.',
'.vvpvpvpvvvvpvpvpvv.',
'.v.vvpvkRkkRkvpvv.v.',
'....vvvvyvvyvvvv....',
'.....v.vvwwvv.v.....',
'........vvvv........',
'.......p....p.......'];
const scroll=['..oyyyyyyyyyyo','..yiwwwwwwwwiy','..yhiiiiiiihho','...mhnnnnnnho.','...ohiiBBBBho.','...ohiiBuuiho.','..ohiiBBiBiho.','..ohiiuBBiho..','..ohiiiiiihm..','.myyyyyyyyyy..','oYwiiiiiiihyo.','ohhnnnnnnnnyo.','.ommmmmmmmm...'];
const SPR={
 player:sprite(knight,{},24),
 rat:sprite([
 '.....ba.............',
 '....bchb.....a..nn..',
 '...aabhba.bbbba...h.',
 '...bcbaaabccbbbba..h',
 '..bccbbbbbbbaaaba..n',
 '.bbkRkabaaabbbabad.n',
 'bcckyabbbaaacbbbaa.n',
 'Hhiihbbbbdaabbbaadn.',
 '.nnnhhaaaaddaaadd...',
 '....w..dan...dnn....',
 '......nhh...nhh.....'],{a:'#554057',b:'#937484',c:'#c59999',n:'#db7184'}),
 bat:sprite(bat), batDown:sprite(bat.map((r,i)=>r.slice(0,6).replace(/./g,(_,j)=>bat[10-i][j])+r.slice(6,14)+bat[10-i].slice(14))),
 slime:sprite([
 '.......eeee.......',
 '.....eEwwwEe......',
 '....EwwEeeeeee....',
 '...eEweTTTTTTTe...',
 '..TEeeTTTTTTTTeT..',
 '..TeTTkkTTTTkkTT..',
 '.TeTTTkkTTTTkkTTt.',
 '.TTTTTkkTTTTkkTTt.',
 'tTTTTTTTTttTTTTTtt',
 'tTeTTtttttttttTett',
 'gtttgggttgggtttttg',
 '.gggggggggggggggg.']),
 goblin:sprite([
 '.......LLL.........',
 '.....LGGLLLl.......',
 '....LGLGLLLll......',
 'G..LLLGLLLLLll...G.',
 'LLlgllLLLllglglLLL.',
 '.LnlkkkllkkkllhnL..',
 '..lgkYRglRYkgllg...',
 '...glggLLgglllg....',
 '....lLwiikwwlg...s.',
 '.....gllllggg...sc.',
 '....oyomrrrmno..sc.',
 '...LlmooyyomlL..cb.',
 '..lLgmnnoyomgll.yy.',
 '..gggmmmyymmmglgo..',
 '....lgmmmmmglg..m..',
 '....lg.....glg.....',
 '...oom.....moo.....']),
 skeleton:sprite([
 '.....iiiwwii......',
 '....iwwwwwwih.....',
 '...hwwiiiiiihh....',
 '...hiikkhikkii....',
 '...hhkRkkkRkih....',
 '....niihkhihn.....',
 '.....nkikiih....s.',
 '....aa.hhhh....sc.',
 '...bcbahdhbc...sc.',
 '...a.hhiihh.a..cb.',
 '...h.ddihdd.h..cb.',
 '...h.nhiihn.h..ba.',
 '...i.ddhidd.ihyyo.',
 '.....rryrr.....m..',
 '.....nh..hn....o..',
 '.....ih..hi.......',
 '.....nd..dn.......',
 '....iih..hii......']),
 orc:sprite([
 '.......rrrrrr.......',
 '......rrfrrff.......',
 '.....lLLLLLLll......',
 '..g.llLGGLLLLll.g...',
 '..lllggllLllgglll...',
 '...glkRkgggkRklg....',
 '...glgggLLLggglg....',
 '...wLLgglllggLLw....',
 '.b.iwlkfkkkfklwi.b..',
 'cscahiiiiiiiiihaasc.',
 'cbabyggLLLLLggybabc.',
 'adyadllommmmlladayd.',
 '.lllgLLLlooLLLglglg.',
 'LLlglllllooylllggLLl',
 'lllgmmmmyYYymmmmglll',
 '.gggooorrffrrooogg..',
 '....gllgrrrrgllg....',
 '....lll......lll....',
 '...ommm......mmmo...']),
 wraith:sprite([
 '.......PPPP.......',
 '......PVVPPp......',
 '.....PPpppppp.....',
 '....PPpvvvvvpp....',
 '....Ppvkkkkkvp....',
 '...ppvkeekekkvp...',
 '...vpvkkkkkkvpv...',
 '..pPPppvvvvppPpp..',
 '.pPvpvppPPppvpvPp.',
 '.pvvvvppeepvvvvvp.',
 'Ppv.vvpvppvpvv.vpP',
 'ee..vppvvvvppv..ee',
 'e...ppvvvvvvpp...e',
 '...PpvvpvvpvvpP...',
 '..Ppv..ppvv..vpP..',
 '..p...Pv..p...p...',
 '.P...P....P.......']),
 lich:sprite([
 '........Y.......e..',
 '....y..yYy..y..eEe.',
 '....YyoyEyoYy.eEwEe',
 '....oYyYYYyYo..eEe.',
 '....hoiihiioh.y.e.y',
 '....ihkkhkkhi..yYy.',
 '....hnEkkkEnh...o..',
 '.....nikkkin....y..',
 '..yppnhihihnppy.o..',
 '.yPPpphhhhhppPPyo..',
 'ypvvvpypppyvvvvpyo.',
 'ppvpvvoyEyo.vpvppo.',
 'ih.ppvvoyovvpp.hih.',
 'h..ypvpoyo.pvy.ho..',
 '...yppvyoyvppy..o..',
 '..yppvyo.oyvppy.o..',
 '..yppyo...oyppy.o..',
 '.yppyo..e..oyppyo..',
 '.pvy...e.e...yvp...','pv............vpo..']),
 potion:sprite(['....oyyyo....','....mnnnm....','...swwsssc...','....cwbcb....','....csbab....','..cswwssbbc..','.swHRRRRRHbc.','cswRRHHHRRrbb','cwHRRHRRRRrrb','cwwRRRRRRRrrb','csRRRRRRRrrrb','.cRrrrrrrrrb.','.bcrrrrrrfcb.','..bcccccccb..','...abbbbba...']),
 gold:sprite(['........YYYYY....','.......YwwwYYy...','.......yoooooo...','..YYYY.YyyyyYy...','.YwwwwYyoooooo...','.yoooooYYYYYYYYY.','.YyyyYYyoooYwwwwY','.yoooooYYYYyooooy','YYYYYYYyoooyyyyyy','yoooooyyyyyyoooom','.mmmmmmmmmmmmmmm.']),
 weapon:sprite(['...............ww','.............wwsc','............wwscb','...........wwscb.','..........wwscb..','.........wwscb...','........wwscb....','..Y....wwscb.....','..yy..wwscb......','...yywwscb.......','....yYscb........','....mYyy.........','...oro.yy........','..oro...yY.......','.yro.............','YYy..............','oy...............']),
 armor:sprite(['..cc........cc..','.swwcb....bcsws.','cwssscbyyycssssc','cbabbcsyyyccbbba','aa.cccccycccc.ab','...cccbbybbbc...','...bbcccyccbb...','...abcccycbba...','...aabccycbaa...','...bbabbybabb...','..cbbcccycccbb..','..abbbccycbbaa..','...aaabbbbbaa...']),
 scrollMap:sprite(scroll), scrollTele:sprite(scroll,{B:'#b94cfc',u:'#6425a3'}),
 amulet:sprite(['y...........y','oY.........Yo','.oy.......yo.','..yy.....yy..','....oYYyo....','.....yy......','....yYYy.....','...yYEETy....','..yYEweTTy...','.yYEweeTtgy..','yYEweeTTtggy.','.yYeeTTtggy..','..yYTTtggy...','...yYtggy....','....yYgy.....','.....yy......']),
 trap:sprite(['..s......s.....s..','..sc.....sc....sc.','.csb....csb...csb.','.ccb....ccb...ccb.','bcbab..bcbab.bcbab','adddddddddddddddda']),
 heart:sprite(['.RRR...RRR.','RwwRR.RHHRR','RwHRRRRRRRR','RRRRRRRRRRr','.RRRRRRRRr.','..rRRRRrr..','...rRRrr...','....rrr....','.....r.....'],{},14),
 star:sprite(['.....e.....','....eEe....','....eEe....','...eEwEe...','.eeEwwwEee.','eEEwwwwwEEe','.ttEwwwEtt.','...tEwEt...','....tEt....','....tEt....','.....t.....'],{},14),
 skull:sprite(['...sssss...','.sswwwsssc.','.swssssscc.','csssssssscc','cskkkskkksc','cckkkskkkcc','.bccckcccb.','...cscsc...','...bcbcb...'],{},14),
 coin:sprite(['..YYYYY..','.YwwwYYy.','YwyooyYYy','YyyYyoyYy','YyyYyoyYy','YyyYyoyYy','Yyyoyyyyo','.yyyyyyo.','..ooooo..'],{},12)
};
const MON_SPR=SPR;
// A tile cache per floor. The artwork has its own random stream.
function rng(seed) {
  let a=seed|0;
  return n=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return Math.floor(a/4294967296*n)}
}
let artMap,tiles,lamps,flags,theme;
const regions=[
 {wall:'#192442',floor:'#152548',leaf:['#15252b','#225043','#376049','#74a552'],light:'#ff6816',banner:'#992336'},
 {wall:'#0a3942',floor:'#0c3e45',leaf:['#142738','#156164','#337e74','#85d995'],light:'#51ffbc',banner:'#00695c'},
 {wall:'#32184e',floor:'#2d164b',leaf:['#231a3b','#392f62','#584193','#997fe1'],light:'#b277ff',banner:'#5931a2'},
 {wall:'#3b1426',floor:'#33101b',leaf:['#301420','#5d1d2a','#aa322d','#fb7736'],light:'#ff4213',banner:'#9a152c'}
];
function prepareArt(){
  if(artMap===map)return;
  theme=regions[REALMS.indexOf(realm())];artMap=map;tiles=[];lamps=new Set(torches);flags=new Set();
  // Give each room wall sconces where space allows, without changing sight or pathing.
  for(const r of rooms){
    const row=[];
    for(let x=r.x;x<r.x+r.w;x++) if(map[idx(x,r.y-1)]===WALL)row.push(idx(x,r.y-1));
    for(const k of [row[0],row.at(-1)])if(k!=null&&![...lamps].some(l=>Math.abs(l-k)<3))lamps.add(k);
    const mid=row.filter(k=>!lamps.has(k)&&isWall(k%W,(k/W|0)-1));
    if(mid.length>=2)flags.add(mid[mid.length>>1]);
  }
}
// Engrave the compass into the cached tiles so fog hides it tile by tile.
function compass(box, dx, dy, r) {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const a = Math.abs(dx * 32 + x - 15.5), b = Math.abs(dy * 32 + y - 15.5);
    const u = Math.max(a, b), v = Math.min(a, b);
    const radius = Math.round(Math.hypot(u, v));
    const spoke = Math.floor(Math.min(u + 3 * v, 1.85 * u + 1.2 * (u - v)));
    let color;
    if (radius === 35 || radius === 30 || spoke === 41) color = '#15182b91';
    else if (radius === 34 || radius === 31 || spoke === 40) color = '#c9996180';
    else if (spoke < 40) {
      const sameSide = (dx * 32 + x < 16) === (dy * 32 + y < 16);
      color = (a < b) === sameSide ? '#ac865136' : '#18193264';
    }
    if (radius < 10) color = radius === 9 ? '#c999617a' : '#191a315c';
    if (color && r(14)) box(x, y, 1, 1, color);
  }
}
function stone(tx,ty){
  const k=idx(tx,ty),r=rng(k*1129+depth*458+77),c=cnv(32,48),g=c.getContext('2d');
  const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y+16,w,h)};
  const dot=(x,y,col)=>box(x,y,1,1,col);
  const edge='#0a0b19',grout='#151727', shade='#262c43',light='#78859c';
  // Individual dressed stones, chipped edges and irregular mineral flecks.
  function block(x,y,w,h,top){
    const p=top?['#343c54','#434b64','#4c556e','#3d475e']:['#2d344e','#383f59','#444a62','#30364f'];
    const col=p[r(p.length)];
    box(x,y,w-1,h-1,col);
    box(x,y,w-1,1,top?'#6c7890':'#555d78');
    box(x,y+1,1,h-3,'#ffffff13');
    box(x+w-2,y+1,1,h-2,'#0b112940');
    box(x,y+h-2,w-1,1,'#10132688');
    box(x,y,1+r(2),1,grout);dot(x+w-2,y+h-2,grout);
    if(r(3))box(x+2,y,2+r(w-4),1,'#d6def52b');
    for(let i=0;i<w*h/15;i++)box(x+1+r(w-4),y+1+r(h-3),r(3)+1,r(2)+1,r(2)?'#cbeeff0c':'#0907191e');
  }
  function ivy(x,y,len){
    box(x,y,1,len,theme.leaf[0]);
    for(let j=0;j<len;j+=2) {
      let u=x+r(4)-2;
      box(u,y+j,2,3,theme.leaf[0]); box(u,y+j,2,2,theme.leaf[1+r(2)]);
      dot(u,y+j,r(2)?theme.leaf[3]:theme.leaf[2]);
    }
  }
  if(!wallTile(map[k])){
    box(0,0,32,32,'#25283c');
    const base=['#484b60','#42475c','#42495c','#3c4258','#45495e','#3f455a'][r(6)];
    box(0,0,31,31,base);
    box(1,0,29,1,'#ffffff21');box(0,1,1,28,'#ffffff14');
    box(30,2,1,29,'#06082036');box(1,30,29,1,'#10122655');
    for(const [x,y] of [[0,0],[29,0],[0,29],[29,29]])box(x,y,2,2,'#292d43');
    for(let i=0;i<33;i++)box(1+r(26),1+r(27),1+r(5),1+r(3),r(2)?'#080f2110':'#bcdfff0b');
    for(let i=0;i<4;i++)box(1+r(26),r(2)*30,1+r(4),1,'#25283c');
    if(r(4)===0){
      let x=4+r(23),dx=x<14?1:-1;
      for(let y=0;y<12+r(8);y++){
        if(r(3))x+=dx;
        dot(x+1,y,'#636379');dot(x,y,'#2a2d43');if(!r(5)){dot(x-1,y,'#313349');dot(x-2,y+1,'#313349')}
        if(!r(5))dx=-dx;
      }
    }
    const N=isWall(tx,ty-1),S=isWall(tx,ty+1),A=isWall(tx-1,ty),B=isWall(tx+1,ty);
    for(let i=0;i<8;i++){
      const col=i<2?'#04071848':'#04071a1a';
      if(N)box(0,i,32,1,col);
      if(S)box(0,31-i,32,1,col);
      if(A)box(i,0,1,32,col);
      if(B)box(31-i,0,1,32,col);
    }
    if(N||S||A||B)for(let i=0;i<r(14);i++){
      const x=A?r(7):B?24+r(6):r(30),y=N?r(7):S?24+r(6):r(30);
      box(x,y,2+r(2),2,'#171927');box(x,y,2,1,r(2)?'#596076':'#52604e');
    }
    // Worn brass inlay along room edges, interrupted at doors.
    for(const [side,angle] of [[N,0],[B,1],[S,2],[A,3]]){
      if(!side||(N&&S)||(A&&B))continue;
      g.save();g.translate(16,32);g.rotate(angle*Math.PI/2);g.translate(-16,-32);
      box(0,4,32,2,'#21203385');box(0,4,32,1,'#bd94613f');
      box(13,4,6,2,'#282033');box(15,2,2,6,'#765b51');box(14,3,4,3,'#806453');box(15,4,2,1,'#bea070');
      if(!r(3))for(let i=0;i<11;i++){
        const x=r(30),y=r(4);
        box(x,y,2+r(3),2,theme.leaf[r(2)]);dot(x,y,theme.leaf[2]);
      }
      g.restore();
    }
    if(!N&&!S&&!A&&!B&&r(6)===0){
      for(let j=0;j<5;j++){
        let x=3+r(22),y=3+r(22);
        box(x,y+1,3,2,'#23273d');box(x+1,y,2,2,'#676777');box(x+2,y,1,1,'#9192a0')
      }
    }
    box(0,0,32,32,theme.floor+'44');
    const room = rooms.find(room => Math.abs(tx-room.cx) <= 1 && Math.abs(ty-room.cy) <= 1);
    if (player.journey==='rush') {
      arenaInlay(g,tx-rooms[0].cx,ty-rooms[0].cy);
    } else if (room?.vault) {
      // One jade-and-gold mosaic spanning the whole vault.
      box(0,0,32,32,'#003e42a6');
      const dx = tx-room.cx, dy = ty-room.cy;
      for (let y=0; y<32; y++) for (let x=0; x<32; x++) {
        const a = Math.abs(dx*32+x-15.5), b = Math.abs(dy*32+y-15.5);
        const edge = Math.max(a,b), diamond = a+b;
        if (edge === 44.5 || diamond === 36) dot(x,y,'#c59653');
        else if (edge === 42.5 || diamond === 33 || diamond === 39) dot(x,y,'#438480');
        else if (edge < 42 && diamond % 16 === 0) dot(x,y,'#88d9b32e');
        if (Math.min(a,b) + Math.abs(edge-36) < 4) dot(x,y,'#7ae3c2');
      }
    } else if (room && dungeon.sites.some(s=>s.kind==='puzzle' && rooms[s.room]===room)) {
      sealMosaic(g,tx-room.cx,ty-room.cy);
    } else if (room && (room === rooms[0] || (room.w >= 5 && room.h >= 5 && room.cx % 2))) {
      compass(box, tx-room.cx, ty-room.cy, r);
    }
    // Ferns grow into the corners, leaving the walking line clear.
    if ((N || S) && (A || B) && map[k] === FLOOR) {
      g.save();
      if (B) { g.translate(32,0); g.scale(-1,1); }
      if (S) { g.translate(0,64); g.scale(1,-1); }
      for (let j=0; j<24; j++) {
        const x=r(17), y=r(17-x);
        box(x,y,3,3,theme.leaf[0]);
        box(x,y,2,2,theme.leaf[1+r(2)]);
        if (!r(3)) dot(x,y,theme.leaf[3]);
      }
      for (let i=0; i<3; i++) {
        const x=3+r(10), y=3+r(9);
        box(x,y,3,3,'#14162a');
        box(x,y,2,2,theme.banner);
        dot(x,y,'#ffb267');
      }
      g.restore();
    }
    if(map[k]===STAIRS){
      box(2,3,28,26,'#110e21');box(3,3,26,1,'#ffc669');
      for(let i=0;i<5;i++){
        box(4,25-i*4,24-i*3,3,'#4a4351');box(4,25-i*4,24-i*3,1,'#c4af8d');
      }
      for(let j=0;j<5;j++)box(19+j,8+j,10-j*2,1,'#ffe588');
      box(22,5,4,4,'#ffe588');
    }
  } else {
    const face=!isWall(tx,ty+1),raised=face&&isWall(tx,ty-1);
    const topY=raised?-12:0;
    const pillar=face&&(isWall(tx-1,ty+1)||isWall(tx+1,ty+1));
    box(0,topY,32,32-topY,grout);
    if(face){
      for(let j=0;j<3;j++){
        const w=(j%2?16:9)+r(6);
        block(0,2+j*9,w,9);block(w,2+j*9,32-w,9);
      }
      box(0,28,32,4,edge);box(0,28,32,2,shade);
      box(0,2,32,6,'#09081a66');
      if(pillar){
        box(6,0,20,32,edge);
        for(let j=0;j<3;j++)block(8,3+j*8,17,8,true);
        for(const y of [2,25]){box(4,y,24,6,edge);block(5,y,23,5,true)}
      }
      block(0,topY,33,4-topY,true);
      box(0,2,32,2,'#242037');box(0,1,32,1,light);
    }else{
      const vertical=!isWall(tx-1,ty)||!isWall(tx+1,ty);
      if(vertical){
        block(0,0,8,32);block(8,0,17,32,true);block(25,0,7,32);
        box(7,0,1,31,light);box(25,0,1,31,'#616b82');
        box(!isWall(tx-1,ty)?29:0,0,3,32,edge);
      }else{
        block(0,0,32,9,true);block(0,9,32,15,true);block(0,24,32,8);
        box(0,8,32,1,'#8994a5');box(0,23,32,1,grout);
        box(0,26,32,6,'#0a091961');
      }
      if(!vertical&&isWall(tx,ty-1)&&(!isWall(tx+1,ty-1)||!isWall(tx-1,ty-1))){
        box(1,1,30,30,edge);block(2,2,29,29,true);box(6,6,20,20,grout);block(7,7,19,19,true);
        box(12,12,8,8,grout);box(13,13,6,6,'#766054');box(14,14,4,2,'#aa8561');
      }
    }
    if(!face){
      const L=!isWall(tx-1,ty),R=!isWall(tx+1,ty),U=!isWall(tx,ty-1);
      if(L||R){
        for(const side of [L?0:-1,R?1:-1])if(side>=0){
          g.save();if(side){g.translate(32,0);g.scale(-1,1)}
          box(0,0,2,32,edge);box(2,0,2,31,'#8790a5');box(4,0,2,31,'#484861');
          box(6,0,2,32,'#191b30');box(2,2,1,5+r(17),'#c6c6cd');
          if(!(R&&L))box(19,0,13,32,'#070a1a7a');
          g.restore()
        }
      }else if(U){
        box(0,0,32,2,'#15122a');box(1,2,30,2,'#85879a');box(1,4,15+r(12),1,'#aa9f98');
        box(0,8,32,3,grout);block(0,10,12+r(9),12);box(0,22,32,10,'#0a091998');
        if(!r(4))for(let i=0;i<5;i++)ivy(4+r(22),2+r(7),5+r(14));
      }
      box(0,0,32,32,theme.wall+'65');
    }else box(0,topY,32,32-topY,theme.wall+'34');
    if(!r(3)||pillar){
      let x=2+r(6);
      for(let n=1+r(4);n>0;n--)ivy(x+r(6)-3,topY+2+r(3),4+r(16));
    }
    if(flags.has(k)){
      box(6,2,20,2,'#342030');box(6,1,20,1,'#dca05f');
      for(let j=0;j<14;j++){
        const h=18+Math.min(j,13-j);
        box(9+j,3,1,h,'#551b36');
        box(9+j,3,1,h-2,j===1||j===12?'#ba693b':j%4===0?'#311b34':theme.banner);
      }
      for(let j=0;j<6;j++){box(15-(j<3?j:5-j),9+j,2,1,'#f4b757');box(15+(j<3?j:5-j),9+j,2,1,'#f4b757')}
      box(15,15,2,4,'#eca650');
    }
  }
  regionalStone(box,r,tx,ty);
  return tiles[k]={img:c,raised:wallTile(map[k])&&!isWall(tx,ty+1)&&isWall(tx,ty-1)}
}
