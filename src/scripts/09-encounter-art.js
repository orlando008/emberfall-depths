'use strict';

// Shared silhouettes for in-world encounters and their interaction panels.
SPR.shrine=crest([
  '.........Y','........Yw','.......Yww','......yYwY','....y.YwYy',
  '...Yo.yYyy','..Yy...yoR','.Yo.....Rf','..s.......','..Yy.....s',
  '..oYYssssY','...osYyyYo','....ccbba.','....yoYyyo','....cgttte',
  '....bgetEw','...scagttt','..Yyyooooo','.sccbccccc','.baaaaaaaa'
],22);
SPR.puzzle=crest([
  '.........E','........EB','.......BsE','......BccB','.....Bsscb',
  '....Bcsscc','...Bccbaaa','...scakkkk','...sbakk.E','...sba..EB',
  '...cba.EBw','...cba..EB','...cbakk.E','...bbakkkk','...bcbbaaa',
  '...EccBssB','...scbbbbb','..wssccccc','.Bcbabbbbb','.baaaaaaaa'
],22);
// The story cast is drawn by tools/cast_art.py, one 64px cell each. The small
// sprites below stand in until it loads.
const cast=new Image();
cast.onload=()=>{
  if(cast.naturalWidth!==320 || cast.naturalHeight!==64)return;
  ['mara','bram','copper','merchant','rescue'].forEach((name,i)=>{
    const img=cnv(64);
    img.getContext('2d').drawImage(cast,64*i,0,64,64,0,0,64,64);
    SPR[name]={...SPR[name],img};
  });
};
cast.src='assets/cast.png';
// Mara keeps the lantern and sea-green hood seen at the village window.
SPR.mara=sprite([
  '...............ww...','......Eee......w....','....EeTttt..www.ww..',
  '...EeTtgttg....w....','..ETtgkkkkg....w....','..etkkhhihkk........',
  '...gkhikhnk...nhh...','..egkhikhnk...hin...','..tgkmnhnnm..onn....',
  '...gttggteetggo.....','....EeETttgtgg......','...gettyYbgg........',
  '..hhtttbcaghh.......','..nnnnggttbbaann....','...nbbbaaa.bbbmmn...',
  '..ttggggda..mmmmm...','.....mmmm...........'
],{},22);
// Bram, Mara's father, in the green hood he left home in.
SPR.bram=sprite([
  '......EEttt.........','....EeTtttttg.......','...EeTtggggttg......','...ETtgkkkkkgtg.....',
  '...ettkhhihhkgg.....','...gtkhikhikhkg.....','...gtkhhiihhhkg.....','...ggksccsccskg.....',
  '....gkcsssssckg.....','...ettgcssscgttg....','..eTttggcscggtttg...','..eTtgttYyYttgttg...',
  '.eTtggtttottttgtg...','.hnttgtttotttgthn...','.hhntgttYoYttgnhh...','..nttggttottggttn...',
  '..gttggttottgggtg...','..gtttgttotttgttg...','...ggtggtotggttg....','....mmmm..mmmm......',
  '...mmmmm..mmmmm.....'
],{},24);
// Copper away from the shop counter, for the scenes where he has work to do.
SPR.copper=sprite([
  '.....yYyyyo..........','..om..mttttgg..mo....','..oHmgtTTTtttgmHo....','..oyHmtTTtttgmHyo....',
  '..ooymggyygggmyoo....','...moyyyYYyyyoom.....','...oHyyoyyyoyyHo.....','..oHyhkkhnhkkhyHo....',
  '.oohhnskiihksnhhoo...','..mhiihhkkhhiihm.....','...mnhiiwwiihnm..o...','....gtmiihhmtg..yYo..',
  '...tTttmyymtTtghoyo..','..gtTtggyoggttgoyYo..','..ghhggttttgghhgyoo..','..nhngtTttttgnhnyo...',
  '....gttYYYYttg.......','....gtgmmmmgtg.......','....mhhm..mhhm.......','....mhho..ohhm.......',
  '...ommmo..ommmo......'
],{},26);
// Amber trail hat, trailing scarf, birch staff and a bandaged knee.
// The same resting pose appears in the dungeon and on the rescue card.
SPR.rescue=sprite([
  '..................YY',
  '.......yyYYy......Yo',
  '......Yyyyooo.....no',
  '.....Yyyyooom.....no',
  '.....rrRHHRrr.....ho',
  '..YYYyyyyooyyyyo..no',
  '.yoooookmmmmmoooo.no',
  '......mnnhhhnm....ho',
  '.....omnhhhkhi....ho',
  '......mnnnhhnm..ihno',
  '..RHHrrrrRRRRrrbhhno',
  'HHrr..rRfrrrYbcb..no',
  'rr...acBccYobba...ho',
  '....acBubboaaacss.no',
  '...acBuubnhhswwsc.no',
  '..abcubaammmscccn.no',
  '.auuababbbaaa.mmmoho',
  'aaabbammmo....ommmno',
  '...mmmmmmm...mmmmmmo'
],{y:'#f2a532',Y:'#ffe482',o:'#ae5c23',B:'#789aca',u:'#364a85',r:'#b72c3f',R:'#ff513a',H:'#ff9162'},22);
SPR.sentinel=crest([
  '.............Y','..Y.........Yw','..YY.......YwY','..yYY....YYwYy',
  '...yYYY.YwwYyo','...oyYYYsYyyoo','....oysccYyYww','.....sYykkkkyY',
  '....YsyykREwyY','..YYyscyykkkyY','.YsYyocbyyoyoY','.Yyyobcbaoyyyy',
  '..YooYyscbaaaY','..obcYysYsbYyy','..scbboYyyBEwE','..cbabaoyy.BEB',
  '..ysYy.boYyyBY','..YYyo..ybbYYo','..ooo..Yyyobbb','......YysbyooY',
  '.....Yysbyoyyy','....YysbboYyob','....bcbbaoyaa.','....Yyyooob...',
  '...YssYYyob...','..oyyyooooa...'
],30);
SPR.duel=SPR.sentinel;
SPR.mimic=crest([
  '......yyyyyyy','....YyYohhnnn','...YYyonnhhhm','..YhyoRwwRrrk',
  '..yoyoHYYrrrk','..YYyyyyoyyyy','..oksskkkswkk','....s....sc..',
  '.........s...','............H','.....w.....RH','..w..sc...rRH',
  '..YyYsyyyRRHR','..oyooohhRHHr','..oyonnnnrRrr','..YysYYyyyrry',
  '.sbbcoooooyyo','..bbba.......'
],28);
SPR.treasure=sprite([
  '.........yy.........','.......yyYYy........','......yhhnnmm.......',
  '.....YhYyYyon.......','....yhiYynnom...L...',
  '...yhihhnom..LLLLg..','..yhinnoo.gLGLlllg.L',
  '..yhhyYYng.gllgggglG','..oyyyooog.gYwklYwk.',
  '..oyhnnnmm.gllLLllg.','...ommmoooo.glwkkwl.',
  '...oYhhnyylllggggo..','....ohhnyyggyyYyomm.',
  '.....ommom..oyyog...','......ggllggggllg...',
  '.....gllg....gllg...','....ommm.....ommmmo.'
],22);
SPR.Sun=crest(['.......Y','..Y....Y','...Y....','.....yyy','....yYYw','...yYYww','YY.yYwww','...yYYww','....yYYw','.....yyy','...Y....','..Y....Y','.......Y'],18);
SPR.Moon=sprite(['......wws....','....wss......','...wsc.......','..wwc........','.wwsc........','.wssc........','.wssc.......s','.sssc......ss','..sssc....ss.','..csssssssc..','...Bcccccc...','.....BBB.....'],{},18);
SPR.Leaf=sprite(['..........LLG','......LLLLGGL','....LLGGGGLlL','...LLGGGllLLL','..LLGGllLLLll','.LLGGllLLLll.','.LLGllLLLlll.','.LLllLLllll..','.LllLllggg...','..llgggg.....','.ll..........','ll...........'],{},18);

SPR.Star=SPR.star;

// Each of the nine floor tiles reveals its portion of the mosaic when seen.
function sealMosaic(g,dx,dy) {
  g.save();
  g.beginPath();g.rect(0,16,32,32);g.clip();
  g.translate(16-dx*32,32-dy*32);
  g.fillStyle='#0c1449aa';g.beginPath();g.arc(0,0,43,0,Math.PI*2);g.fill();
  for (const r of [19,38,42]) {
    g.strokeStyle=r===38?'#ac934c':'#7297dd';
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();
  }
  for (let i=0;i<24;i++) {
    g.rotate(Math.PI/12);g.fillStyle='#b4dfff';g.fillRect(-1,39,2,2);
  }
  const four=dungeon.sites.some(s=>s.kind==='puzzle' && s.order.length===4);
  const seals=four ? [['Sun',0,-26],['Star',26,0],['Moon',0,26],['Leaf',-26,0]] :
    [['Sun',0,-26],['Moon',-23,13],['Leaf',23,13]];
  for (const [id,x,y] of seals) {
    g.fillStyle='#172342';g.beginPath();g.arc(x,y,11,0,Math.PI*2);g.fill();
    g.globalAlpha=.8;g.drawImage(SPR[id].img,x-9,y-9,18,18);
  }
  g.restore();
}

function drawSite(site,x,y,now) {
  const {kind,k}=site,color=SITES[kind].color;
  const u=x+T/2,v=y+T/2;
  const wave=soundOptions.reduced?0:Math.sin(now/380+k);
  glow(u,v,T*.91,color,.29+wave*.06);
  icon(kind,u,v-T*.08,T*1.14);
  if (!vis[k] || markerBlocked(k%W,k/W|0)) return;
  const top=y-T*.28+wave*2;
  diamond(u,top,T*.29,'#080b20');
  diamond(u,top,T*.21,color);
  diamond(u,top,T*.1,'#ffffff');
}

function markSpecial(m,x,y) {
  const elite=ELITES[m.elite];
  if (elite) {
    const px=x+T*.37,py=y-T*.46;
    diamond(px,py,T*.32,'#070d1b');
    diamond(px,py,T*.24,elite.color);
    type(elite.name[0],px,py+1,'#ffffff',Math.max(9,T*.19),'center');
  }
  if (m.type==='treasure') {
    icon('coin',x-T*.18,y-T*1.04,T*.36);
    type(String(m.escape??6),x+T*.12,y-T*1.02,gold,14,'center');
  }
}
