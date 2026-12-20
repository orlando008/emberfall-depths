'use strict';

SPR.fox=sprite([
  '.o.......o....','oyy.....yyo...','oywyyyyywyh...','.yoooyoooy....',
  '.ykyhyhyky..ww','.wwhyoyhww..iw','..iiwkwiih.yyo','...wwwwwyyyyo.',
  '...oywyyoyyo..','...moyyomm....','...mm..mm.....'
],{},16);
SPR.owl=crest(['B......','BB...BB','ubBssBc','bBbbbbc','bYwYbbY','bykycsy','byyysco','ubbbcco','uBcswww','ubcbscs','..cbscb','..byy..'],16);
SPR.timber=sprite(['.........mmm..','........mhhhm.','.......mhnynm.','......mhnhhom.',
  '.....mhnhhom..','....mhnhnom...','...mhnhhom....','..mhnhnom.....',
  '.mhhhnom......','miiihmm.......','mhnnhm........','mhnnhm........','.mhhm.........','..mm..........'],{},16);

// Paint the land and masonry once per rebuild. Effects use their own clock
// and a fixed art seed, independent of loot rolls and dungeon generation.
function paintVillage(ranks) {
  const land=cnv(432,320),g=land.getContext('2d'),rand=rng(46582);
  g.imageSmoothingEnabled=false;
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
  const dot=(x,y,c)=>box(x,y,1,1,c);
  const pickColor=colors=>colors[rand(colors.length)];
  function disk(x,y,r,c) {
    for(let i=-r;i<=r;i++) {
      const span=Math.floor(Math.sqrt(r*r-i*i));
      box(x-span,y+i,span*2+1,1,c);
    }
  }
  function shine(x,y,r,color) {
    const fill=g.createRadialGradient(x,y,0,x,y,r);
    fill.addColorStop(0,color);fill.addColorStop(1,color.slice(0,7)+'00');
    box(x-r,y-r,2*r,2*r,fill);
  }
  const ink='#191829',wood='#552e2b',oak='#9e5430',brass='#ecac53';
  const sky=['#504475','#80517e','#b75976','#e37469','#fb9664','#ffc476','#ffe59e'];
  sky.forEach((c,i)=>box(0,i*8,432,9,c));
  shine(218,37,115,'#ffa749bc');
  disk(218,36,17,'#ffe595');disk(218,36,14,'#fff5bd');
  for(let i=0;i<68;i++){
    const x=rand(430),y=rand(42);
    box(x,y,rand(29)+4,1,y>24?'#fff6af72':'#ffac8966');
    if(i%3===0)box(x+4,y-2,rand(15)+2,2,'#ffab934f');
  }
  for(let layer=0;layer<3;layer++){
    for(let x=0;x<432;x++){
      const y=Math.floor(28+layer*15+10*Math.sin((x+layer*55)/24)+4*Math.cos(x/8)+
        3*Math.sin(x/6+layer)+rand(3)-Math.abs(x-216)*.063);
      box(x,y,1,98-y,['#91516b','#593e61','#27354e'][layer]);
      if(layer===0 && x%22<8)box(x,y,1,rand(6)+1,'#ec9483');
    }
  }
  function pine(x,y,h,distant=false) {
    const palette=distant?['#252d48','#323951','#424361']:['#112234','#143839','#21604c','#49804e'];
    const width=Math.floor(h*.27);
    if(!distant){box(x-width,y-2,width*2,4,'#0a1d2c80');box(x-2,y-10,4,11,ink);box(x-1,y-9,2,9,wood);}
    for(let tier=3;tier>=0;tier--){
      const top=y-h+Math.floor(tier*h*.145),len=Math.floor(h*(.34+tier*.035));
      for(let j=0;j<len;j++){
        const w=Math.floor(j/len*width*(.53+tier*.18))+rand(2);
        box(x-w,top+j,2*w+1,2,palette[0]);
        if(j<len-3)box(x-w+1,top+j,Math.max(1,Math.floor(w*1.5)),1,palette[1]);
        if(w && rand(4))box(x-w+1,top+j,rand(w)+1,1,palette[2]);
        if(!distant && w && !rand(3))box(x-w,top+j,2,1,palette[3]);
      }
    }
  }
  for(let i=0;i<126;i++)pine(rand(432),70+rand(20),14+rand(34),true);
  box(0,75,432,245,'#345c42');
  for(let i=0;i<3800;i++){
    const x=rand(432),y=75+rand(245);
    box(x,y,2+rand(10),1+rand(4),pickColor(['#28493b','#2c5239','#34583a','#416d40','#4f7540']));
    if(!rand(3)){box(x,y,2,2,'#699041');dot(x+1,y-1,'#9daa4d');}
    if(!rand(13))box(x,y,2,2,pickColor(['#f5b74e','#d78971','#f6dc94']));
  }
  for(let x=0;x<435;x+=7+rand(12))pine(x,85+rand(13),30+rand(34));
  function road(x,y,w,h) {
    box(x-2,y-2,w+4,h+4,'#514033');box(x,y,w,h,'#936541');
    for(let i=0;i<w*h/6;i++){
      const u=x+rand(w),v=y+rand(h);
      box(u,v,rand(5)+1,rand(2)+1,pickColor(['#6d4c38','#a5744b','#b18650','#c4955b']));
      if(i%5===0)box(u,v-1,2,1,'#d5a569');
    }
  }
  for(const x of [112,320])road(x-9,145,18,138);
  for(const y of [148,282])road(27,y-9,376,18);
  for(const b of Object.values(BUILDINGS))road(b.x-9,b.y-32,18,24);
  for(let x=0;x<432;x++){
    const top=164+Math.floor(Math.sin(x/16)*2)+rand(2),h=23+rand(4);
    box(x,top-2,1,h+6,'#132735');
    box(x,top+1,1,h,'#176284');box(x,top+4,1,h-7,'#267f99');
    box(x,top+1,1,1,'#43b9b7');box(x,top+h-2,1,2,'#449797');
    if(x%4===0)for(const y of [top-3,top+h+1]){
      box(x,y,4,3,'#263541');box(x,y,3,1,'#697275');
    }
  }
  for(let i=0;i<180;i++)box(rand(432),170+rand(15),1+rand(6),1,pickColor(['#42a6aa','#2a6c95','#8bd9ce']));
  shine(217,177,24,'#ffa84169');
  for(const x of [112,320]){
    box(x-14,157,28,42,ink);
    for(let y=158;y<198;y+=4){
      box(x-12,y,24,3,pickColor(['#874327','#9d5632','#844a35']));
      box(x-10,y,19,1,'#daa15d');box(x-7+rand(8),y+1,8,1,wood);
    }
    for(const side of [-12,12]){
      box(x+side-2,156,4,42,wood);box(x+side-1,156,2,42,'#d58a4c');
      for(const y of [155,174,194]) {
        box(x+side-3,y-2,6,7,ink);box(x+side-2,y-2,4,4,'#c99855');box(x+side-1,y-2,2,2,'#ffe69a');
      }
    }
  }
  function lantern(x,y) {
    box(x-2,y-12,4,13,ink);box(x-1,y-11,1,10,oak);
    box(x-3,y-17,7,8,ink);box(x-2,y-16,5,5,brass);box(x-1,y-15,3,3,'#fff7ba');
    box(x-4,y-18,9,2,ink);shine(x,y-14,15,'#ffb33098');
  }
  for(const x of [17,100,125,308,332,414])for(const y of [155,290])lantern(x,y);
  for(const x of [145,245,346])for(const y of [158,299]){
    box(x,y,35,2,ink);box(x,y-3,35,2,oak);
    for(let j=0;j<=4;j++){box(x+j*8,y-6,3,10,wood);box(x+j*8,y-6,3,2,brass);}
  }
  for(const x of [8,424,143,286])pine(x,245,43+rand(19));
  for(const x of [5,428])for(const y of [122,150,273])pine(x,y,36+rand(15));

  function manor(id,b,level) {
    const x=b.x,y=b.y-32;
    const local=rng(x*77+y),broken=level===0,master=level===2;
    const colors={
      smith:['#632537','#b73f2b','#f58336'],alchemist:['#194453','#217572','#62cca1'],
      tavern:['#6c2933','#b2552a','#ff9f42'],guild:['#56223d','#a33046','#ed6357'],
      library:['#342758','#62449c','#c486ec'],temple:['#2d4564','#497ab0','#98dce5'],
      treasury:['#163b58','#256188','#64bcda']
    };
    const [dark,roof,light]=colors[id];
    const paint=(u,v,w,h,c)=>box(x+u,y+v,w,h,c);
    const stone=id==='temple'||id==='treasury'||id==='guild';
    const width=stone?33:30;
    const wall=broken?'#786353':stone?'#9391a0':'#e1aa69';
    function beam(u,v,endU,endV) {
      const n=Math.max(Math.abs(endU-u),Math.abs(endV-v));
      for(const [size,color] of [[5,ink],[3,'#885844'],[1,'#d99e63']]){
        for(let i=0;i<=n;i++){
          const a=u+(endU-u)*i/n,b=v+(endV-v)*i/n;
          paint(a+Number(size<5),b+Number(size<5),size,size,color);
        }
      }
    }
    function top(cx,base,w,height) {
      for(let j=0;j<height;j++){
        const a=Math.floor((j+1)*w/height);
        const left=-a, right=a;
        const v=base-height+j;
        paint(cx+left-2,v,right-left+5,2,ink);
        paint(cx+left,v,right-left+1,1,j%5===4?dark:roof);
        paint(cx+left,v,Math.max(1,Math.floor(a*.55)),1,j%5===4?dark:light);
        if(j%5===0)for(let p=left+2;p<right;p+=7)paint(cx+p,v,2,1,light);
        if(j%5===3)for(let p=left+3;p<right;p+=6)paint(cx+p,v,1,1,dark);
      }
      paint(cx-w-2,base,w*2+5,3,ink);paint(cx-w,base,w*2,1,brass);
      paint(cx-2,base-height-3,5,4,ink);paint(cx-1,base-height-4,3,4,brass);
    }
    function window(u,v) {
      paint(u-5,v-6,10,13,ink);paint(u-4,v-5,8,10,broken?'#2a2b38':'#ff962e');
      paint(u-3,v-4,6,7,broken?'#424451':'#fff59e');
      paint(u-1,v-5,2,10,wood);paint(u-4,v,8,1,wood);
      paint(u-6,v+6,12,2,broken?'#504149':brass);
      if(broken)for(let j=0;j<6;j++)paint(u-6+j*2,v+3-j,3,2,'#976441');
      else shine(x+u,y+v,13,'#ffb54a70');
    }
    g.save();
    if (broken && ['guild','library','tavern'].includes(id)) {
      g.translate(2*x,0);g.scale(-1,1);
    }
    paint(-width-3,-3,width*2+9,8,'#14233294');
    paint(-width-2,-34,width*2+4,35,ink);
    paint(-width,-32,width*2,29,wall);
    for(let j=0;j<5;j++)for(let i=0;i<8;i++){
      paint(-width+1+i*7+local(3),-30+j*6,5,2,stone?'#4a475b5e':'#51223738');
    }
    for(let i=0;i<width*2;i+=6){
      paint(i-width,-5,5,5,'#494355');paint(i-width,-5,5,2,'#8e837e');
    }
    for(const u of [-width,-10,8,width-3]){
      paint(u,-33,4,30,ink);paint(u,-32,2,27,stone?'#585775':oak);
    }
    paint(-width,-30,width*2,4,wood);
    paint(-8,-21,16,21,ink);
    if(broken){
      beam(-11,-19,7,-5);beam(-11,-5,7,-19);
    } else {
      // A lit passage and a door swung out toward the street.
      paint(-6,-18,12,18,'#a04729');paint(-5,-16,9,15,'#ffac3f');
      paint(-5,-12,9,11,'#ffe28a');
      for(let j=0;j<5;j++) paint(3+j,-17+j,1,17,j%2?wood:oak);
      paint(5,-8,2,2,'#ffdf7e');
      shine(x-2,y-3,14,'#ff982375');
    }
    paint(-11,0,22,2,broken?'#72626a':'#ffe69b');paint(-13,2,26,2,'#54454a');
    for(const u of [-20,20])window(u,-15);
    const height={temple:38,treasury:15,guild:30,alchemist:29,tavern:18,library:26,smith:22}[id];
    if(broken){
      // Only one slope survives. Leave daylight between the snapped rafters.
      const ridge=-34-Math.floor(height*.66);
      beam(-width-3,-34,-10,ridge);
      beam(-12,ridge-4,-5,-33);
      beam(5,-34,12,ridge+local(8));
      beam(17,ridge+6,width-3,-33);
      paint(-width-2,-35,width*2+4,4,ink);
      for(let i=0;i<width-8;i++){
        const edge=-34+Math.floor((ridge+34)*i/(width-8));
        paint(-width+i,edge,1,-33-edge,i%7?'#4b3741':'#92645a');
        paint(-width+i,edge,1,2,'#ae7455');
      }
      for(let i=0;i<32;i++){
        const u=local(38)-10,v=local(9)-4;
        paint(u,v,5,3,ink);paint(u,v,4,2,local(2)?'#85808a':'#695a52');
      }
      beam(17,-7,36,0);
      for(let i=0;i<16;i++) {
        const u=local(10)-width;
        paint(u,-31,1,local(12)+5,'#294131');paint(u,-28+local(8),3,3,'#618141');
      }
      g.restore();
      return;
    }
    if(id==='tavern'||id==='smith'||id==='alchemist'){
      const h=master?66:55;
      paint(14,-h,11,h-30,ink);paint(16,-h+1,7,h-32,'#8b584d');paint(12,-h,15,5,ink);
      paint(13,-h+1,13,2,master?brass:'#db8861');
      if(master) for(let j=7;j<20;j+=6)paint(15,-h+j,9,2,brass);
    }
    top(0,-33,width+4,height);
    if(id==='temple'){
      // Rose window in a high gable.
      disk(x,y-53,7,ink);disk(x,y-53,6,brass);disk(x,y-53,5,'#6c5baa');
      for(let j=-4;j<=4;j++){
        paint(j,-53,1,1,'#b5fbff');paint(0,-53+j,1,1,'#b5fbff');
      }
      shine(x,y-53,13,'#ffe49096');
    }
    if(id==='treasury'){
      for(let u=-21;u<=21;u+=7){
        paint(u-2,-40,6,8,ink);paint(u-1,-39,4,6,wall);
        paint(u-1,-39,4,1,brass);
      }
      // The open vault door rests beside the entrance.
      disk(x+18,y-11,9,ink);disk(x+18,y-11,8,'#c9853c');disk(x+18,y-11,6,dark);
      paint(17,-14,3,7,brass);paint(15,-12,7,3,brass);
    }
    if(id==='tavern'){
      top(-18,-34,14,22);
      window(-18,-36);
    }
    if(id==='guild' || id==='treasury' || id==='temple'){
      for(const u of [-29,29]){
        const h=master?48:36;
        paint(u-7,-h,14,h,ink);paint(u-5,-h+2,10,h-3,'#6a667b');
        paint(u-5,-h+2,3,h-3,'#9c93a0');
        for(let j=4;j<h-2;j+=6)paint(u-5,-h+j,10,1,'#423c51');
        paint(u-1,-h+7,3,8,'#ffce63');
        if(id==='temple'||(master && id!=='treasury'))top(u,-h,8,id==='temple'?18:11);
        else for(let j=-7;j<=5;j+=6)paint(u+j,-h-3,3,5,'#938692');
      }
    }
    if(id==='alchemist'||id==='library'){
      paint(-23,-44,16,15,ink);paint(-21,-43,12,13,wall);
      window(-15,-37);top(-15,-44,10,13);
    }
    if(id==='smith'){
      paint(-28,-22,16,18,ink);paint(-26,-15,12,9,'#b73724');
      for(let i=0;i<10;i++)paint(-25+i,-10-local(6),1,6,'#ffcf50');
      shine(x-20,y-10,15,'#ff7416c9');
    }
    if(id==='tavern'){
      for(let i=0;i<11;i++){
        if(i>=4 && i<=6)continue;
        paint(-33+6*i,-24,6,7,i%2?'#f2cd7e':'#922e30');
        paint(-33+6*i,-17,6,2,i%2?'#b98850':'#64182b');
      }
    }
    lantern(x-32,y+3);
    if(master){
      lantern(x+32,y+3);
      for(let i=-30;i<=30;i+=6)paint(i,-33,2,2,'#fff7a5');
      // A distinct skyline and working frontage for each trade.
      if(id==='smith'){
        paint(-34,-64,12,33,ink);paint(-32,-62,8,27,'#8f4a39');
        for(let v=-63;v<-35;v+=8)paint(-33,v,10,2,brass);
        paint(-36,-67,16,5,ink);paint(-35,-66,14,2,'#ff9f39');
        paint(12,-13,16,4,ink);paint(15,-13,12,1,'#c4ddff');
        paint(17,-9,6,6,ink);paint(13,-4,14,3,ink);
      } else if(id==='alchemist'){
        disk(x-19,y-50,11,ink);disk(x-19,y-50,9,'#6398a5');
        paint(-24,-69,10,14,ink);paint(-22,-68,6,14,'#85d3db');
        paint(-25,-70,12,4,wood);paint(-24,-70,10,2,brass);
        for(let j=0;j<9;j++){
          const w=Math.floor(Math.sqrt(81-j*j));
          paint(-19-w,-50+j,2*w+1,1,j<2?'#aaffca':'#15cb8e');
        }
        paint(-25,-55,3,4,'#ecffff');shine(x-19,y-47,19,'#52ffac76');
      } else if(id==='tavern'){
        for(let i=0;i<69;i++){
          const v=-48+Math.floor(9*Math.sin(i*Math.PI/68));
          paint(i-34,v,1,2,wood);
          if(i%8===2)for(let j=0;j<5;j++)paint(i-36+Math.floor(j/2),v+2+j,5-2*Math.floor(j/2),1,i%16===2?'#ff6956':'#fff095');
        }
        for(const u of [-29,28]){
          paint(u-5,-12,11,13,ink);paint(u-4,-11,9,11,oak);
          for(const v of [-10,-4])paint(u-4,v,9,2,brass);
        }
        g.drawImage(SPR.fox.img,x+10,y-13,15,15);
      } else if(id==='guild'){
        for(const u of [-29,29]){
          paint(u-1,-77,2,19,ink);paint(u-2,-78,4,4,brass);
          paint(u-6,-32,12,24,ink);paint(u-5,-31,10,20,'#ae1738');
          for(let j=-3;j<=3;j++)paint(u+j,-23+Math.abs(j),1,7-2*Math.abs(j),brass);
        }
      } else if(id==='library'){
        for(const u of [-21,21]){
          paint(u-8,-20,16,19,wood);
          for(const v of [-12,-4])for(let j=0;j<5;j++){
            const h=4+local(4);
            paint(u-7+j*3,v-h,2,h,[brass,'#d284eb','#72c6af','#e56454'][local(4)]);
          }
        }
        paint(-13,-60,26,3,brass);
      } else if(id==='temple'){
        for(const u of [-29,29]){
          paint(u-5,-44,10,13,ink);paint(u-3,-41,6,8,brass);
          paint(u-4,-35,8,2,'#fff2ae');paint(u-1,-33,2,2,brass);
        }
        shine(x,y-53,22,'#ffe57f8a');
      } else if(id==='treasury'){
        for(let i=0;i<3;i++){
          const u=-23+5*i;
          for(let j=0;j<[4,6,3][i];j++){
            paint(u,-4-2*j,5,2,'#bd6427');paint(u,-4-2*j,4,1,'#ffe56c');
          }
        }
        for(const u of [-29,29]){
          disk(x+u,y-56,6,ink);disk(x+u,y-56,5,brass);disk(x+u,y-56,3,'#ffe777');
          paint(u-1,-58,2,5,'#db8638');
        }
      }
    }
    g.restore();
  }
  for(const [id,b] of Object.entries(BUILDINGS)){
    manor(id,b,ranks[id]);
    const x=b.x,sy=b.y-65;
    disk(x,sy,11,ink);disk(x,sy,10,ranks[id]?brass:'#806347');disk(x,sy,9,'#211f32');
    g.drawImage(SPR[b.icon].img,x-9,sy-9,18,18);
  }
  for(let x=-5;x<451;x+=9+rand(12))pine(x,333+rand(12),30+rand(27));
  return land;
}

// All effects use the village clock, frozen at zero with reduced motion.
function tradeActivity(g,id,b,t) {
  const pixel=(x,y,w,h,c)=>{
    g.fillStyle=c;g.fillRect(b.x+Math.round(x),b.y-32+Math.round(y),w,h);
  };
  const gold='#fff19d',ice='#e5ffff';
  const wave=Math.sin(t/420);
  switch(id){
    case 'smith':
      for(let i=0;i<9;i++){
        const a=(i/9+t/1100)%1;
        pixel(-28+Math.sin(i*13+a*5)*5,-68-a*18,1,2,a<.45?gold:'#ff9240');
      }
      break;
    case 'alchemist':
      for(let i=0;i<6;i++){
        const a=(i/6+t/2000)%1;
        pixel(-19+3*Math.sin(a*9+i),-47-a*16,2,2,ice);
      }
      break;
    case 'tavern':
      for(let i=0;i<9;i++)pixel(-32+i*8,-45+9*Math.sin((i*8+2)*Math.PI/68),2,2,
        Math.sin(t/430+i)>.1?gold:'#f48c46');
      break;
    case 'guild':
      for(const u of [-29,29])for(let j=0;j<17;j++){
        const v=-75+2*Math.sin(j/4-t/270);
        pixel(u+1+j,v,1,10-Math.floor(j/4),'#a91f40');
        pixel(u+1+j,v,1,2,'#ff9f61');
      }
      break;
    case 'library':
      for(let j=-12;j<=12;j++){
        const v=-68+Math.floor((12-Math.abs(j))*.35);
        pixel(j,v,1,6,j?'#ffe8b3':'#874453');
        pixel(j,v+6,1,2,'#742b52');
      }
      for(let i=0;i<9;i++) pixel(i,-64-i*.5+wave*i*.7,1,2,ice);
      break;
    case 'temple':
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2+t/1600;
        pixel(13*Math.sin(a)-1,13*Math.cos(a)-54,3,3,gold);
      }
      break;
    case 'treasury':
      for(const u of [-29,29]){
        const size=1+Math.round(2+2*Math.sin(t/350+u));
        pixel(u-size,-56,size*2+1,1,ice);
        pixel(u,-56-size,1,size*2+1,ice);
      }
      break;
  }
}
