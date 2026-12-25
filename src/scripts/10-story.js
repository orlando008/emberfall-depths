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
  if(prop==='sill'){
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
// Emberfall itself. Light runs from 0, the darkest day, to 1, full morning.
const mixColor=(a,b,t)=>'#'+[1,3,5].map(i=>{
  const u=parseInt(a.slice(i,i+2),16),v=parseInt(b.slice(i,i+2),16);
  return Math.round(u+(v-u)*t).toString(16).padStart(2,'0');
}).join('');
function shadeOf(stops,t) {
  const k=clamp(t,0,1)*(stops.length-1),i=Math.min(stops.length-2,Math.floor(k));
  return mixColor(stops[i],stops[i+1],k-i);
}
function paintVillage(light,ember=false,near=true) {
  const back=cnv(360,144),front=cnv(360,144),random=rng(77);
  const sky=back.getContext('2d'),g=front.getContext('2d');
  const top=shadeOf(['#060818','#2b2a66','#3f78c8'],light),low=shadeOf(['#141a3c','#b8587a','#ffe0a0'],light);
  const hill=shadeOf(['#0d1230','#4a3a78','#7aa0c8'],light),hill2=shadeOf(['#090d24','#37295c','#4f8a78'],light);
  const ground=shadeOf(['#1a2148','#8d7fb4','#82bf5c'],light),ground2=shadeOf(['#121836','#6a5c98','#5a9a48'],light);
  const cap=shadeOf(['#39447c','#cfc4ee','#c8543c'],light*1.02),wall=shadeOf(['#1c1834','#6b4a5c','#d8a878'],light),beam=shadeOf(['#0e0c20','#3b2338','#7a4a34'],light);
  const box=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.floor(x),Math.floor(y),w,h);};
  const disk=(c,x,y,r,f)=>{for(let j=-r;j<=r;j++){const a=Math.floor(Math.sqrt(r*r-j*j));box(c,x-a,y+j,2*a+1,1,f);}};
  const fade=sky.createLinearGradient(0,0,0,112);
  fade.addColorStop(0,top);fade.addColorStop(1,low);box(sky,0,0,360,144,fade);
  for(let i=0;i<150;i++)if(random(100)>light*110)box(sky,random(360),random(70),1,1,i%4?'#c8d2ff88':'#ffffff');
  const sy=Math.round(104-light*66),sun=sky.createRadialGradient(262,sy,2,262,sy,70);
  if(light<.12){
    // The eclipse: a black sun with a thin burning edge.
    disk(sky,262,36,16,'#c8502c');disk(sky,262,36,15,'#ff9a4a');disk(sky,263,36,14,'#05060f');
  }else{
    sun.addColorStop(0,'#fff2b8');sun.addColorStop(.3,'#ffc864aa');sun.addColorStop(1,'#ffb04a00');
    box(sky,182,0,178,144,sun);disk(sky,262,sy,13,'#ffe690');disk(sky,262,sy,11,'#fffbe0');
  }
  for(const [base,size,c] of [[84,26,hill],[100,13,hill2]])for(let x=0;x<360;x++){
    const y=Math.floor(base-size*Math.abs(Math.sin(x/47+size))-6*Math.sin(x/13+size)-random(2));
    box(g,x,y,1,144-y,c);
    if(size>20 && light<.95 && y<72)box(g,x,y,1,Math.min(7,76-y),cap+'cc');
  }
  for(let x=0;x<360;x++){const y=112+Math.round(3*Math.sin(x/40));box(g,x,y,1,144-y,ground);if(random(3))box(g,x,y+random(28),2+random(6),1,ground2);}
  const lamp=light<.75;
  function house(x,y,w,h,lit=lamp) {
    box(g,x-w,y-h,w*2,h,'#0a0a18');box(g,x-w+1,y-h,w*2-2,h-1,wall);
    for(let i=0;i<w*2;i+=7)box(g,x-w+i,y-h,1,h,beam);
    box(g,x-w+1,y-h+Math.floor(h/2),w*2-2,1,beam);
    for(let i=0;i<=w*.8;i++)box(g,x-w-3+i*1.25,y-h-i,(w+3)*2-Math.floor(i*2.5),1,i<2?'#0a0a18':cap);
    const glow=lit?'#ffc65a':shadeOf(['#0c0f26','#40365c','#8fb8d8'],light);
    for(const u of w>12?[-w*.55,w*.35]:[-2]){box(g,x+u-1,y-h+4,7,8,'#0a0a18');box(g,x+u,y-h+5,5,6,glow);box(g,x+u+2,y-h+5,1,6,beam);}
    box(g,x-2,y-9,6,9,beam);
  }
  for(const [x,y,w,h] of [[118,112,9,13],[146,110,10,14],[214,110,10,14],[240,112,9,13],[318,114,11,15],[90,114,10,14]])house(x,y,w,h);
  // The bell tower, with a hook where the Dawn Ember belongs.
  box(g,168,42,26,72,'#0a0a18');box(g,169,43,24,71,wall);
  for(let y=50;y<112;y+=9)box(g,169,y,24,1,beam);
  box(g,172,50,18,20,'#0a0a18');box(g,173,51,16,18,ember?'#fff0b0':shadeOf(['#080a1a','#2c2144','#6a86a8'],light));
  for(let i=0;i<18;i++)box(g,163+i,42-i,36-2*i,1,i<2?'#0a0a18':cap);
  if(ember){
    const shine=g.createRadialGradient(181,60,2,181,60,64);
    shine.addColorStop(0,'#ffe890dd');shine.addColorStop(.4,'#ffbe5055');shine.addColorStop(1,'#ffbe5000');
    box(g,117,0,128,124,shine);disk(g,181,60,6,'#ffb03c');disk(g,181,60,4,'#fff6c8');
  }else{box(g,180,51,2,8,beam);}
  if(near){
    // Mara's house stands closest, with one window that is never dark.
    house(40,132,24,30,false);
    box(g,20,107,14,14,'#0a0a18');box(g,21,108,12,12,'#ffb84a');box(g,24,111,6,7,'#fff2b4');box(g,26,108,1,12,beam);
  }
  return {back,base:front,light:light<.12?'#8fa4ff':'#ffd27a',snow:light<.6};
}
function paintJournal() {
  const base=cnv(360,144),g=base.getContext('2d'),random=rng(12);
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
  box(0,0,360,144,'#1c1220');
  for(let y=0;y<144;y+=18)for(let x=0;x<360;x+=4)box(x,y+random(2),4,17,(y/18)%2?'#3a2230':'#43283440');
  const glow=g.createRadialGradient(300,30,4,300,30,190);
  glow.addColorStop(0,'#ffb85099');glow.addColorStop(1,'#ffb85000');box(0,0,360,144,glow);
  box(74,12,212,124,'#0c0814');box(76,12,208,121,'#6a3a28');
  for(const [x,flip] of [[80,0],[181,1]]){
    box(x,16,99,113,'#e8cf9a');box(x+1,16,97,111,'#f8e8bc');
    box(flip?x:x+92,16,7,113,'#d8b878');
    for(let i=0;i<90;i++)box(x+4+random(88),18+random(106),1+random(3),1,'#d9bd8455');
  }
  // Handwriting on the left. On the right, two figures under one sun.
  for(let r=0;r<11;r++)for(let x=0;x<62+random(20);x+=2){
    if(random(7)===0)continue;
    box(88+x,26+r*9-random(3),2,1+random(2),'#4a3040');
  }
  const ink='#4a3040';
  for(let i=0;i<24;i++){const a=i*Math.PI/12;box(246+13*Math.cos(a),38+13*Math.sin(a),2,2,'#c8742c');if(i%2)for(let q=17;q<22;q++)box(246+q*Math.cos(a),38+q*Math.sin(a),1,1,'#c8742c');}
  for(const [x,y,h,c] of [[214,62,46,'#2f7a50'],[240,84,24,'#b0502c']]){
    for(let i=0;i<h*.36;i++)box(x-h*.12-i*.22,y+h*.3+i*1.5,h*.24+i*.44,2,c+'aa');
    for(let i=0;i<20;i++){const a=i*Math.PI/10;box(x+h*.16*Math.cos(a),y+h*.12+h*.16*Math.sin(a),2,2,ink);}
    box(x-h*.09,y+h*.86,2,h*.18,ink);box(x+h*.07,y+h*.86,2,h*.18,ink);
  }
  for(let i=0;i<14;i++)box(223+i,92+Math.round(2*Math.sin(i/4)),2,1,ink);
  for(let x=0;x<76;x++)box(192+x,110+random(2),1,1,ink);
  return {base,light:'#ffd694'};
}
// Where the hero stands, what is next, and what is already done.
function paintRoute(stops) {
  const base=cnv(360,144),g=base.getContext('2d'),random=rng(31);
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
  box(0,0,360,144,'#0d1126');
  for(let i=0;i<500;i++)box(random(360),random(144),2+random(8),1,i%3?'#151b38':'#1b2347');
  for(let x=stops[0].x;x<stops.at(-1).x;x+=6)box(x,86+Math.round(5*Math.sin(x/22)),4,2,'#8a7a5c');
  return {base,light:'#ffd27a',stops};
}
const ROUTE=()=>[{x:42,label:'You',key:'hero'},{x:178,label:'Lich · 10',key:'lich',gem:'amulet'},{x:314,label:'King · 25',key:'eclipse',gem:'dawn'}];
const LIGHT_ROUTE=()=>[...LIGHTS.map((d,i)=>({x:38+i*66,label:String(d),key:BEYOND_GUARDIANS[i],sun:true})),{x:314,label:'King · 25',key:'eclipse',gem:'dawn'}];
function paintPanel(d,cue) {
  switch(cue){
    case 'village':return paintVillage(1,true);
    case 'theft':return paintVillage(.42,false,false);
    case 'father':return paintVillage(.3);
    case 'dark':return paintVillage(0);
    case 'village1':return paintVillage(.34);
    case 'village2':return paintVillage(.5);
    case 'village3':return paintVillage(.66);
    case 'village4':return paintVillage(.82);
    case 'dawn':case 'farewell':return paintVillage(1,true,cue==='dawn');
    case 'journal':return paintJournal();
    case 'route':return paintRoute(ROUTE());
    case 'lights':return paintRoute(LIGHT_ROUTE());
    case 'memory':return paintChapter(21);
    default:return paintChapter(d,cue==='sill'?'sill':undefined);
  }
}
// The caption and the final pose are available immediately. Animation never
// touches turns or the game's random numbers.
function drawChapter(now) {
  const stage=chapterStage;
  if(menu!=='story' || !stage || !stage.canvas.isConnected)return;
  const {back,base,canvas,light,snow,speaker,cue,start,stops}=stage,g=canvas.getContext('2d');
  const still=soundOptions.reduced,t=still?0:now/1000;
  const progress=still?1:clamp((now-start)/1400,0,1),bob=Math.round(Math.sin(t*2)*2);
  g.imageSmoothingEnabled=false;
  // Cast art is 64px and guardians 96px, so both keep the scene's own pixels.
  const draw=(key,x,y,size=64,flip=false,alpha=1)=>{
    g.save();g.globalAlpha=alpha;g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);
    g.drawImage(SPR[key].img,-size/2,-size,size,size);g.restore();
  };
  const glow=(x,y,r,color)=>{
    const shine=g.createRadialGradient(x,y,1,x,y,r);
    shine.addColorStop(0,color+'cc');shine.addColorStop(1,color+'00');
    g.fillStyle=shine;g.fillRect(x-r,y-r,r*2,r*2);
  };
  const hero=(x,y=140)=>draw(outfitArt(player),x,y);
  const spirit=(x,y=140,flip=true)=>{
    glow(x,y-34,46,'#2fe0a0');
    draw('bram',x,y+bob,64,flip,.82);
    for(let i=0;i<9;i++){g.fillStyle=i%3?'#83ffcf':'#fff';g.fillRect(Math.round(x-26+i*6),Math.round(y-8-(i*17+t*14)%58),1,2);}
  };
  if(back)g.drawImage(back,0,0);
  if(cue==='theft'){
    // He rises behind the rooftops with the village's sun in his grip.
    const y=212-68*(1-(1-progress)**3);
    glow(276,y-76,92,'#ff6a2c');
    draw('eclipse',276,y,144);
  }
  g.drawImage(base,0,0);
  if(cue==='theft'){
    const x=181+66*progress,y=60-22*Math.sin(progress*Math.PI)-6*progress;
    glow(x,y,30,'#ffd060');draw('dawn',x,y+13,26);
  }
  if(stops){
    const done=cue==='lights'?lightsFreed():0;
    stops.forEach(({x,label,key,gem,sun},i)=>{
      const boss=key!=='hero',won=sun && i<done;
      if(boss)glow(x,72,40,gem==='dawn'?'#ff7a30':sun?'#ffc040':'#30e0a0');
      if(key==='hero')hero(x,112);else draw(key,x,110,sun?62:92,false,won?.35:1);
      if(gem)draw(gem,x,32+bob,26);
      if(sun){glow(x,24,18,'#ffd050');draw('dawn',x,34+bob,20);}
      g.font='15px "Ember Numbers",monospace';g.textAlign='center';g.fillStyle='#070918';g.fillRect(x-34,116,68,17);
      g.fillStyle=gem==='dawn'?'#ffb27a':'#ffe6b0';g.fillText(label,x,129);
    });
    return;
  }
  if(snow && !still)for(let i=0;i<46;i++){
    g.fillStyle=i%4?'#dfe6ffaa':'#fff';
    g.fillRect(Math.floor((i*73+t*7+8*Math.sin(t+i))%360),Math.floor((i*37+t*(9+i%6))%144),1,i%5?1:2);
  }
  if(cue==='father'){
    // The road into the mountain, and the little girl he leaves behind.
    const x=212+34*progress;
    for(let i=0;i<86;i++){
      const w=Math.round(72*Math.sqrt(1-((85-i)/86)**2)+3*Math.sin(i*.7));
      g.fillStyle=i%7?'#2a2144':'#3b2f5c';g.fillRect(356-w,46+i,w+8,1);
    }
    for(let i=0;i<48;i++){
      const w=Math.round(24*Math.sqrt(1-(Math.max(0,24-i)/24)**2));
      g.fillStyle='#05040c';g.fillRect(332-w,84+i,w*2,1);
    }
    glow(x+18,112,26,'#ffb850');draw('bram',x,140);draw('mara',84,138,32);
    return;
  }
  if(cue==='dark'){glow(26,114,34+Math.sin(t*5)*2,'#ffb040');draw('mara',84,138,64);return;}
  if(cue==='village' || cue==='theft' || cue==='journal' || cue==='sill')return;
  if(cue==='dawn'){hero(262);return;}
  if(cue==='farewell'){hero(322);draw('mara',112,140);spirit(190);return;}
  if(/^village/.test(cue)){
    // Sunlight from the last guardian lands on the old well.
    const reach=still?1:clamp(progress*2,0,1);
    g.fillStyle='#ffe9a033';g.fillRect(288,0,30,140*reach);g.fillStyle='#fff4c877';g.fillRect(297,0,12,140*reach);
    glow(303,138,34,'#ffd870');draw('mara',112,140);
    return;
  }
  for(let i=0;i<40;i++){
    const x=Math.floor((i*73+t*9)%360),y=Math.floor((i*37+125-(t*11)%125)%125);
    g.fillStyle=i%3?light:'#fff';g.fillRect(x,depth===17?125-y:y,1,1);
  }
  if(cue==='memory'){draw('bram',186,132);return;}
  hero(cue==='reunion'?48:78);
  if(player.companion)draw(player.companion,cue==='reunion'?88:120,player.companion==='fox'?140:104+bob,22);
  if(cue==='reveal'){
    // The Lich comes apart, and the man inside is left standing.
    glow(236,92,64,'#2fe0a0');
    draw('bram',236,140,64,true,progress);draw('lich',236,136-10*progress,96,true,1-progress);
    if(!still)for(let i=0;i<34;i++){g.fillStyle=i%2?'#1a0a1c':'#5a1a30';g.globalAlpha=1-progress;g.fillRect(196+(i*29)%84,120-(i*13)%80-46*progress,3,3);}
    g.globalAlpha=1;
  }else if(cue==='bram')spirit(256);
  else if(cue==='reunion'){spirit(176,140,false);draw('mara',282,140,64,true);}
  else if(cue==='king'){glow(238,84,86,'#ff6a2c');draw('eclipse',238,142+bob,128);}
  else{
    if(depth>10 && speaker!==MARA)spirit(speaker===COPPER?200:270);
    if(speaker===COPPER)draw('copper',290,140,64,true);
    else if(speaker!==BRAM)draw('mara',282,140,64,true);
  }
}
function showChapter(body) {
  const scene=chapterFor(depth,player),i=player.storyPage,[who,words,cue]=scene.lines[i];
  const last=i===scene.lines.length-1,won=state==='win';
  if(chapterStage?.depth!==depth || chapterStage.cue!==cue){
    chapterStage={...paintPanel(depth,cue),canvas:cnv(360,144),depth,cue,start:performance.now()};
  }
  chapterStage.speaker=who;
  const {canvas,light}=chapterStage;
  dialog.style.setProperty('--chapter',light);
  canvas.setAttribute('aria-hidden','true');
  const caption=el('div','caption');
  caption.setAttribute('aria-live','polite');
  const title=el('h2','',scene.title);title.id='menuTitle';
  caption.append(el('small','',(won?'Epilogue':depth===1?'Prologue':realm().name+' · '+depth)+'   /   '+(i+1)+' of '+scene.lines.length),
    title,el('h3','',who),el('p','',words));
  // End every scene on what to do next.
  if(last && !won)caption.append(el('p','goal','Your goal: '+campaignGoal()));
  const foot=el('footer');
  const next=control(last?(won?'Run summary':'Explore'):'Continue','primary',()=>advanceChapter());
  foot.append(control('Skip scene','',()=>advanceChapter(true)),next);
  body.append(canvas,caption);
  dialog.append(body,foot);
}
