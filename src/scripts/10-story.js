'use strict';

// Reuse the painted backdrop until the scene or its foreground prop changes.
let chapterStage;
function paintChapter(d,prop) {
  const base=cnv(360,144),g=base.getContext('2d'),random=rng(3100+d);
  const tint={
    1:['#1e163e','#8c465e','#ffc364','#6d3a56','#34223c'],
    4:['#061b33','#187176','#88ffcc','#174957','#0a273b'],
    7:['#24103f','#7d3caf','#e3aeff','#552579','#331953'],
    10:['#1b1125','#763137','#8affd1','#54263b','#2b1b32'],
    21:['#231231','#98445b','#ffcd78','#683044','#321732'],
    11:['#10203d','#1d6482','#69e9fb','#17506b','#102843'],
    14:['#43172b','#9b3228','#ffbd59','#762634','#3d1b29'],
    17:['#2a1744','#923d76','#ffb3ba','#6b315c','#392242'],
    20:['#090d33','#303291','#7ce4fa','#292466','#17133c'],
    23:['#2b111e','#ae3428','#ffcb65','#75202c','#381226'],
    25:['#774673','#ff8561','#fff2a2','#b05250','#613051']
  }[d];
  const [sky,haze,light,far,near]=tint,ink='#090a1a';
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
  function disk(x,y,r,c) {
    for(let j=-r;j<=r;j++){
      const a=Math.floor(Math.sqrt(r*r-j*j));
      box(x-a,y+j,2*a+1,1,c);
    }
  }
  const gradient=g.createLinearGradient(0,0,0,115);
  gradient.addColorStop(0,sky);gradient.addColorStop(.65,haze);gradient.addColorStop(1,light);
  box(0,0,360,144,gradient);
  // Arrival scenes look out on the same painted horizon as the dungeon.
  // Keep the flashback and the sunrise in their own palettes.
  const id=REALMS.findIndex(r=>d<=r.end),art=vistas[Math.floor(id/3)];
  const scenic=d!==21 && d!==25 && art?.naturalWidth;
  if(scenic){
    g.drawImage(art,0,(id%3)*512+6,1024,400,0,0,360,141);
    const shade=g.createLinearGradient(0,0,0,122);
    shade.addColorStop(0,sky+'20');shade.addColorStop(.6,sky+'45');shade.addColorStop(1,ink+'e0');
    box(0,0,360,122,shade);
  }
  for(let i=0;i<200;i++)box(random(360),random(82),1,1,i%5?'#fff8cd85':light);
  if(!scenic || d===1){
    const sun=d===25?209:189,sy=d===25?76:52,r=d===23?40:28;
    const halo=g.createRadialGradient(sun,sy,3,sun,sy,87);
    halo.addColorStop(0,light+'e0');halo.addColorStop(1,light+'00');
    box(85,0,209,144,halo);
    disk(sun,sy,r,light);disk(sun,sy,r-2,'#fffbe1');
    if(d!==25)disk(sun+(d===23?0:7),sy-(d===23?0:6),r-4,d===23?ink:scenic?sky:haze);
    for(let i=0;i<35;i++)box(random(344),random(70)+20,random(42)+2,random(3)+1,sky+'3d');
    for(let i=0;i<2;i++)for(let x=0;x<360;x++){
      const y=Math.floor(91+i*12-Math.abs(x-180)*.16+Math.sin(x/14+i*7)*7+Math.sin(x/4)*2+random(3));
      box(x,y,1,145-y,i?near:far);
    }
  }
  const tower=(x,y,w,c)=>{
    box(x-w,y,w*2,125-y,c);box(x-w-2,y,4+2*w,3,ink);
    for(let i=0;i<w*2;i++)box(x-(i>>1),y-w*2+i,i+1,1,i%6?c:ink);
    box(x,y-w*2-6,1,9,c);
    for(let j=y+6;j<112;j+=10)for(let u=x-w+3;u<x+w-1;u+=5)if(random(3))box(u,j,2,4,light);
  };
  function shine(x,y,r,color) {
    const glow=g.createRadialGradient(x,y,1,x,y,r);
    glow.addColorStop(0,color+'cc');glow.addColorStop(1,color+'00');
    box(x-r,y-r,r*2,r*2,glow);
  }
  function bell(x,y) {
    box(x-1,0,3,y,ink);
    for(let i=0;i<19;i++){
      const w=5+Math.floor(i*i/41);
      box(x-w,y+i,2*w+1,1,ink);box(x+w-2,y+i,2,1,'#b26742');
    }
    box(x-15,y+18,31,3,ink);box(x-14,y+20,29,1,'#fab563');disk(x,y+24,3,ink);
  }
  // The bent eighth ray matches the punch in the Prism Vaults.
  function familyStamp() {
    disk(182,65,27,ink);disk(182,65,25,'#f1a24e');disk(182,65,22,'#642c45');
    disk(182,65,9,'#ffd16b');disk(182,65,6,'#ff933e');
    for(let j=0;j<8;j++)for(let k=12;k<20;k++){
      const angle=j*Math.PI/4+(j===7 && k>15?(k-15)*.085:0);
      box(181+k*Math.cos(angle),64+k*Math.sin(angle),3,3,'#ffdf8e');
    }
  }
  if(d===1 || d===11 || d===25) {
    if(!scenic || d===1){
      for(let i=0;i<12;i++)tower(random(351),82+random(20),4+random(7),near);
      tower(76,52,14,near);tower(281,62,11,near);
    }
    if(d===11){
      box(0,101,360,43,'#12415f');
      for(let i=0;i<400;i++)box(random(360),102+random(35),2+random(16),1,i%4?'#227e9d':'#8de9dc');
      for(const x of [44,115,248,313])bell(x,34);
    } else if(d===1){
      // The scout's lamp is the one warm light close to the player.
      for(let i=0;i<15;i++)tower(i*26,101+random(12),8+random(5),ink);
      box(234,0,3,50,ink);
      for(let j=0;j<9;j++)box(233-j,44+j,5+j*2,1,ink);
      box(224,52,23,27,ink);box(227,54,17,20,'#653329');
      box(229,56,13,17,near);box(234,55,2,19,ink);
      box(222,75,27,3,'#653329');box(224,78,23,1,'#ffda72');
    }
  } else if(d===4) {
    for(const side of [-1,1]){
      for(let j=0;j<112;j++){
        const x=180+side*(145-j*.57+6*Math.sin(j/13));
        box(x-9,j,18,2,ink);box(x-3,j,2,2,near);
        if(j>68)box(x+side*(j-68),j,6,3,ink);
      }
      for(let j=0;j<105;j++){
        const x=180+side*(random(126)+45),y=random(23);
        disk(x,y,6+random(10),j%2?near:far);
        if(j%5===0)box(x,y,1,18+random(35),near);
      }
    }
    for(const x of [130,231])bell(x,36);
    box(0,97,360,25,near);
    for(let i=0;i<180;i++)box(random(355),97+random(25),3+random(10),1,i%5?far:light);
    for(const x of [46,59,67,293,301,311]){
      const y=81+random(15);
      shine(x,y,14,'#48fbad');box(x-1,y,3,99-y,near);
      disk(x,y,5,light);box(x-5,y,11,5,far);box(x-5,y,11,1,'#fffbd5');
    }
  } else if(d===7) {
    // Faceted crystal banks flank the old die stamped into a chain link.
    for(const side of [-1,1])for(let i=0;i<18;i++){
      const x=180+side*(53+random(100)),h=30+random(76);
      for(let j=0;j<h;j++){
        const u=x+side*(h-j)*.18,w=Math.min(11,Math.floor(j*.55));
        box(u-w,115-h+j,w,1,far);box(u,115-h+j,w+1,1,near);
        box(u-w,115-h+j,1,1,light);
        if(j<21)box(u,115-h+j,w,1,'#a370ef');
      }
    }
    for(let i=0;i<27;i++){
      const x=i*14,y=21+44*Math.sin(i*Math.PI/26);
      disk(x,y,10,ink);disk(x,y,8,'#d38348');disk(x,y,5,near);
      box(x-5,y-7,7,2,'#ffe391');
    }
    familyStamp();
  } else if(d===10 || d===21) {
    const memory=d===21;
    disk(184,49,46,ink);box(138,49,93,67,ink);
    disk(184,49,40,near);box(144,49,81,66,near);
    box(147,49,75,66,ink);
    for(let i=0;i<7;i++){
      box(111-i*6,97+4*i,146+i*12,4,near);
      box(111-i*6,97+4*i,146+i*12,1,far);
    }
    for(const x of [54,112,258,311]){
      box(x-10,0,21,94,ink);box(x-5,0,7,92,near);
      for(let j=0;j<5;j++)box(x-12,18*j,25,3,far);
      box(x-15,87,31,10,ink);
    }
    if(memory){
      box(180,19,7,78,light);shine(183,56,61,'#ff9c39');
      box(187,19,2,78,'#ffedc5');
      bell(230,26);box(229,51,2,45,'#ffbe6d');
      for(let j=0;j<14;j++)box(181-2*j,97+2*j,7+4*j,2,j%2?light:'#d36e35');
    } else {
      for(let i=0;i<7;i++)box(155+i*9,34+Math.abs(i-3)*7,6,60-Math.abs(i-3)*7,far);
      box(152,77,65,20,near);box(152,77,65,3,'#c77b45');
      for(const x of [153,207]){box(x,65,9,31,ink);disk(x+4,65,5,'#dc8453');}
      shine(184,55,46,'#1ae7a6');
    }
  } else if(d===14) {
    for(let x=9;x<360;x+=23){
      const y=42+random(55);box(x,y,11,119-y,near);box(x-2,y,15,4,ink);
      box(x,y+6,9,2,light);
      for(let i=0;i<6;i++)disk(x+4+i*3,y-5-i*5,4+i,sky+'78');
    }
    for(const x of [52,283]){
      disk(x,85,30,ink);disk(x,85,25,haze);disk(x,85,21,near);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        box(x+30*Math.cos(a)-4,81+30*Math.sin(a),8,8,ink);
        for(let k=0;k<23;k++)box(x+k*Math.cos(a),85+k*Math.sin(a),2,2,ink);
      }
    }
  } else if(d===17) {
    for(const side of [-1,1]){
      for(let j=0;j<100;j++){
        const x=180+side*(140-j*.3+12*Math.sin(j/12));
        box(x,120-j,15,2,ink);
        if(j>55)box(x+side*(54-j),120-j,30,3,ink);
      }
      for(let i=0;i<180;i++){
        const x=180+side*(54+random(117)),y=12+random(29);
        disk(x,y,4+random(11),[near,far,'#bd5582'][i%3]);
        if(i%3===0)box(x,y,4,2,light);
      }
    }
  } else if(d===20) {
    for(const x of [9,58,263,312]){
      box(x,0,40,124,ink);
      for(let y=3;y<119;y+=16){
        for(let i=2;i<37;i+=4)box(x+i,y+random(4),3,11,pickBinding(random));
        box(x,y+13,40,2,'#a07c60');
      }
    }
    for(let i=0;i<6;i++){
      const x=123+i*23,y=26+Math.round(Math.sin(i*2)*19);
      disk(x,y,3,light);disk(x,y,2,'#fffbe2');
    }
  } else {
    for(let j=0;j<17;j++){
      const x=j*22,y=55+random(50);
      box(x,y,12,122-y,near);box(x,y,12,2,light);
    }
    for(let i=0;i<32;i++)box(148-i,91+i,82+2*i,1,i%5?near:light);
  }
  // Foreground arch, rim-lit stone walkway and torches.
  for(let i=0;i<360;i++) {
    const a=Math.abs(i-180)/180;
    box(i,0,1,Math.floor(3+31*a**6+random(3)),ink);
  }
  for(const x of [0,337]){
    box(x,0,23,126,ink);
    for(let y=19;y<123;y+=17)box(x,y,23,1,near);
    box(x-4,31,31,6,ink);box(x-3,110,29,13,ink);
  }
  box(0,122,360,22,ink);
  for(let x=0;x<360;x+=18){
    box(x,122,17,9,near);box(x,122,17,1,light);box(x+random(12),125,6,2,far);
    box(x-8,132,17,6,near);
  }
  if(prop==='ledger'){
    // A brass-bound ledger on a reading stand. Seven ink signatures and
    // an empty eighth rule remain in the same place across the page turn.
    box(115,114,130,9,ink);box(118,115,124,2,'#ba7550');
    box(122,10,116,104,ink);box(124,12,112,100,'#784032');
    box(127,15,106,95,'#bd7846');box(135,14,96,94,'#fff0bb');
    box(135,17,94,90,'#e8bd77');box(140,18,87,88,'#f9da94');
    for(let i=0;i<240;i++)box(141+random(82),19+random(84),2,1,'#b55c3030');
    for(const x of [125,227])for(const y of [12,103]){
      box(x,y,9,9,'#965332');box(x,y,8,7,'#ffca66');disk(x+4,y+3,2,'#734338');
    }
    for(const y of [28,49,70,91]){
      box(126,y,13,5,'#532636');box(127,y,11,2,'#ffd673');
    }
    box(145,22,76,1,'#ad673c');
    disk(183,22,5,'#a66337');disk(183,22,3,'#ffe491');
    for(let i=0;i<8;i++){
      const y=33+i*9;
      disk(148,y-2,2,'#b57a47');
      box(154,y,67,1,'#bf8952');
      if(i===7)break;
      const width=34+random(26);
      for(let x=0;x<width;x++){
        const h=x<6?5:1+random(3);
        const dy=Math.round(Math.sin(x*.67+i)*h);
        box(155+x,y-3+dy,2,1,'#503651');
        if(x%11===1)box(156+x,y-6,1,6,'#503651');
      }
      box(159,y-1,width-8,1,'#503651');
    }
    box(255,1,1,46,'#ffd97c');box(274,1,1,46,'#ffd97c');
  } else if(prop==='chain'){
    // Link the original punch to the rope and the bell above Mara.
    bell(302,52);
    box(287,73,31,2,'#f3ad60');box(301,77,3,38,'#592424');box(302,77,1,38,'#ffc25d');
    for(let i=-9;i<=9;i++){
      const x=182+16*i,y=65-Math.floor(i*i*.46);
      if(i%2){
        box(x-12,y-4,25,9,ink);box(x-11,y-2,23,5,'#a34e2e');
        box(x-10,y-2,21,2,'#ffd277');
      }else{
        disk(x,y,13,ink);disk(x,y,11,'#c86537');disk(x,y,8,'#ffbf58');
        disk(x,y,6,ink);box(x-6,y-10,12,2,'#ffe597');
      }
    }
    box(178,64,9,54,ink);box(180,64,5,53,'#e99049');
    box(166,96,34,10,ink);box(168,98,30,5,'#bd693c');
    box(170,98,26,2,'#ffdd83');
    familyStamp();
  } else if(prop==='peel'){
    shine(182,59,44,'#ff9948');
    for(let i=0;i<88;i++){
      const x=176+Math.round(16*Math.sin(i*.16)),y=65+Math.floor(i*.54);
      box(x,y,5,3,'#ad1d40');box(x,y,4,1,'#ffa845');
    }
    disk(176,56,13,ink);disk(189,56,13,ink);
    disk(176,56,11,'#ffb947');disk(189,56,11,'#ffb947');
    disk(182,61,10,'#ffb947');disk(182,55,10,'#fff0b4');
    box(181,37,3,10,'#6b342a');box(184,38,11,4,'#80d759');box(188,35,9,3,'#b8ef61');
  } else if(prop==='window'){
    box(142,15,80,100,ink);box(145,18,74,94,'#c07842');
    box(148,21,68,88,'#221f46');box(138,110,88,6,ink);
    box(139,110,86,2,'#ffca6b');
    for(let i=0;i<46;i++)box(149+random(65),22+random(78),1,1,'#8176ba');
  }
  else if(prop==='sill'){
    // Look out at the sunrise from inside, past the lamp nobody needs now.
    const wall='#4b2742',shade='#35193a',wood='#8c4a2d',edge='#ffc56f';
    box(0,0,360,12,shade);box(0,12,92,132,wall);box(268,12,92,132,wall);box(92,108,176,36,wall);
    for(let i=0;i<150;i++){
      const x=random(360),y=12+random(130);
      if(x<88 || x>272 || y>118)box(x,y,3+random(8),1,shade);
    }
    for(const x of [86,174,262]){box(x,8,12,100,ink);box(x+2,10,8,98,wood);box(x+3,10,1,98,edge);}
    box(86,8,188,10,ink);box(88,10,184,6,wood);box(88,10,184,1,edge);
    box(98,56,164,7,ink);box(98,58,164,3,wood);
    for(const [x,d] of [[70,1],[290,-1]])for(let y=6;y<112;y++){
      const w=17+Math.round(3*Math.sin(y/9)+y*.05);
      box(x-w/2,y,w,1,'#a83b4c');box(x-d*3,y,2,1,'#d8636a');box(x+d*5,y,1,1,'#6f2440');
    }
    box(72,106,216,13,ink);box(74,107,212,9,'#b96b39');box(74,107,212,2,'#ffe09a');box(74,114,212,2,'#6d3428');
    // The little lamp, out at last.
    box(116,83,19,25,ink);box(119,86,13,17,'#6d526b');box(121,87,3,14,'#b79bb0');
    box(115,103,21,4,'#b8743a');box(118,80,15,4,'#b8743a');box(123,75,5,5,'#7c4a30');
    // A long shadow, then the apple with the sun behind it.
    box(196,109,34,3,'#7a3c2a');
    disk(219,96,11,ink);disk(213,97,11,ink);
    disk(219,96,9,'#c4242f');disk(213,97,9,'#c4242f');disk(212,95,6,'#ef4a3d');
    box(208,90,5,4,'#ffb27c');box(209,90,2,2,'#fff1cf');box(224,92,3,8,'#7d1a34');
    box(215,82,3,8,'#5b2f22');box(218,81,9,4,'#6fbf4c');box(221,79,7,3,'#aee86a');
  }
  return {base,light};
}
// The caption and the final pose are available immediately. Animation only
// reveals the ink and moves the pin, independently of turns and game RNG.
function ledgerLight(g,progress) {
  if(!progress)return;
  g.save();
  const glow=g.createRadialGradient(185,95,5,185,95,58);
  glow.addColorStop(0,'#28ffc9');glow.addColorStop(1,'#18e4b500');
  g.globalAlpha=Math.min(1,progress*4);
  g.fillStyle=glow;g.fillRect(126,38,118,100);
  g.fillStyle='#83ffcf99';
  g.beginPath();g.moveTo(264,59);g.lineTo(215,100);g.lineTo(147,98);g.closePath();g.fill();
  g.fillStyle='#efffff';g.fillRect(145,99,78,1);
  g.beginPath();g.rect(144,86,81*progress,15);g.clip();
  g.fillStyle='#00554b';
  for(let i=0;i<11;i++){
    const r=Math.round(5*Math.sqrt(1-((i-5)/5)**2));
    g.fillRect(152-r,88+i,1+2*r,1);
  }
  g.fillStyle='#9affd8';
  for(let i=0;i<3;i++)g.fillRect(150+i*2,90+i%2,1,6);
  for(let x=0;x<57;x++){
    const y=94+Math.round((x<11?4:2)*Math.sin(x*.72)-Math.sin(x*.3));
    g.fillStyle='#086458';g.fillRect(162+x,y,2,2);
    g.fillStyle='#f1ffdc';g.fillRect(162+x,y-1,2,1);
  }
  g.restore();
}
function drawChapter(now) {
  const stage=chapterStage;
  if(menu!=='story' || !stage || !stage.canvas.isConnected)return;
  const {base,canvas,light}=stage,g=canvas.getContext('2d');
  const t=soundOptions.reduced?0:now/1000;
  g.imageSmoothingEnabled=false;g.drawImage(base,0,0);
  for(let i=0;i<48;i++){
    const x=Math.floor((i*73+t*9)%360),y=Math.floor((i*37+125-(t*11)%125)%125);
    g.fillStyle=i%3?light:'#fff';g.fillRect(x,depth===17?125-y:y,i%4?1:2,1);
  }
  if(depth===1 && player.storyPage>0){
    const glow=g.createRadialGradient(235,65,1,235,65,48+Math.sin(t*6)*2);
    glow.addColorStop(0,'#ff963cdd');glow.addColorStop(1,'#ff963c00');
    g.fillStyle=glow;g.fillRect(185,15,100,100);
    g.fillStyle=light;g.fillRect(229,56,13,17);
    g.fillStyle='#a64518';g.fillRect(234,55,2,19);
    g.fillStyle='#fffbd9';g.fillRect(232,63,7,7);g.fillRect(234,60,3,11);
  }
  const draw=(key,x,y,size,flip=false)=>{
    g.save();g.translate(x,Math.round(y));if(flip)g.scale(-1,1);
    g.drawImage(SPR[key].img,-size/2,-size,size,size);g.restore();
  };
  const bob=Math.round(Math.sin(t*2)*3);
  const {speaker,cue,prop,start}=stage;
  const progress=soundOptions.reduced ? 1 : clamp((now-start)/650,0,1);
  if(prop==='ledger'){
    ledgerLight(g,cue==='signed'?progress:0);
    draw('amulet',265,77+bob,44);
  }
  if(prop==='chain'){
    const shift=cue==='pin'?Math.round(23*(1-(1-progress)**3)):0;
    g.fillStyle='#190f25';g.fillRect(151+shift,86,62,10);
    g.fillStyle='#ae592f';g.fillRect(153+shift,88,58,6);
    g.fillStyle='#ffdd87';g.fillRect(154+shift,88,56,2);
    g.fillStyle='#fff0ac';g.fillRect(153+shift,91,4,2);
    draw('copper',139,125,46);
    draw('mara',298,125,44,true);
  }
  if(prop==='window'){
    g.globalAlpha=.7;draw('mara',184,109,70);g.globalAlpha=1;
    g.fillStyle='#accbff39';
    for(let i=0;i<57;i++){
      g.fillRect(149+i,82-i,4,9);g.fillRect(149+i,96-i,4,3);
    }
    g.fillStyle='#eec191';g.fillRect(148,52,68,2);
  }
  const echo=speaker===LICH_ECHO, reunion=cue==='father';
  if(!prop && !reunion && [11,14,17,20,23].includes(depth) && !echo){
    g.globalAlpha=depth===23?1:.68;
    draw(realm().guardian,189,depth===23?99+bob:103+bob,depth===23?86:60);
    g.globalAlpha=1;
  }
  if(prop==='sill')return;
  draw(outfitArt(player),prop==='chain'?79:95,125,44);
  if(echo || reunion){
    g.globalAlpha=.7;
    if(reunion)draw('keeper',190,96+bob,50);
    else draw('lich',184,88+bob,55,true);
    g.globalAlpha=1;
    for(let i=0;i<8;i++){
      g.fillStyle='#83ffcf';
      g.fillRect(134+6*i,97-i*2+bob,2,2);
    }
    if(reunion)draw('mara',267,125,42,true);
  } else if(speaker===KEEPER_MEMORY) {
    draw('keeper',185,107,46);
  } else if(speaker!=='Eclipse King' && prop!=='chain'){
    draw(speaker==='Copper' || prop==='ledger'?'copper':'mara',267,125,42,true);
  }
  if(depth===25) draw('dawn',133,96+bob,20);
  else if(depth>=10 && prop!=='ledger') draw('amulet',prop==='chain'?105:133,96+bob,20);
  if(player.companion)draw(player.companion,prop==='chain'?44:65,player.companion==='fox'?124:92+bob,22);
}
function showChapter(body) {
  const scene=chapterFor(depth,player),i=player.storyPage,[who,words,cue]=scene.lines[i];
  const last=i===scene.lines.length-1,won=state==='win';
  const prop=cue==='signed'?'ledger':cue==='father'?undefined:cue==='pin'?'chain':cue;
  if(chapterStage?.depth!==depth || chapterStage.prop!==prop){
    chapterStage={...paintChapter(depth,prop),canvas:cnv(360,144),depth,prop};
  }
  Object.assign(chapterStage,{speaker:who,cue,start:performance.now()});
  const {canvas,light}=chapterStage;
  dialog.style.setProperty('--chapter',light);
  canvas.setAttribute('aria-hidden','true');
  const caption=el('div','caption');
  caption.setAttribute('aria-live','polite');
  const title=el('h2','',scene.title);title.id='menuTitle';
  caption.append(el('small','',(won?'Epilogue':realm().name+' · '+depth)+'   /   '+(i+1)+' of '+scene.lines.length),
    title,el('h3','',who),el('p','',words));
  const foot=el('footer');
  const next=control(last?(won?'Run summary':'Explore'):'Continue','primary',()=>advanceChapter());
  foot.append(control('Skip scene','',()=>advanceChapter(true)),next);
  body.append(canvas,caption);
  dialog.append(body,foot);
}
