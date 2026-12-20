'use strict';

SPR.aurora=sprite([
  '........w........',
  '.......EwE.......',
  '..Y.....B.....Y..',
  '.YYY...YwY...YYY.',
  '..y...YwEwY...y..',
  'Y..B..YEBeY..B..Y',
  'YY.EB..YuY..BE.YY',
  'yYY.EB..Y..BE.YYy',
  '.yYYsEwYYYwEsYYy.',
  '.oYwYYyYwYyYYwYo.',
  '..oyYyYwEwYyYyo..',
  '..oyyyYEBBYyyyo..',
  '..oyYyyYBYyyYyo..',
  '..oyyyyyYyyyyyo..',
  '..YYYYYYYYYYYYY..',
  '..ooyooyooyooyo..'
]);

// Hall paintings use their own art stream. Opening the Hall cannot change
// the next daily roll, even with a run suspended mid-fight.
function trialBanner(id) {
  const c=cnv(160,38),g=c.getContext('2d'),rand=rng(1107);
  const color=TRIALS[id].color,ink='#0c1021';
  const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
  const disk=(x,y,r,col)=>{
    for(let i=-r;i<=r;i++){
      const w=Math.floor(Math.sqrt(r*r-i*i));
      box(x-w,y+i,2*w+1,1,col);
    }
  };
  g.imageSmoothingEnabled=false;
  box(0,0,160,38,ink);
  const sunset=g.createLinearGradient(0,0,0,36);
  sunset.addColorStop(0,ink);sunset.addColorStop(.66,color+'bc');sunset.addColorStop(1,ink);
  box(0,0,160,38,sunset);
  for(let i=0;i<49;i++)box(rand(160),rand(25),1,1,color);
  if(id==='endless'){
    for(let i=0;i<7;i++){
      const n=28-i*4;
      box(80-n,2+i*2,2*n,37,ink);
      box(81-n,3+i*2,2*n-2,35,color+'60');
    }
    for(let i=0;i<9;i++)box(78-i*2,20+i*2,4+i*4,1,color);
  } else {
    const sun=id==='rush'?80:id==='daily'?118:42;
    disk(sun,18,14,color);disk(sun,18,11,'#fff5b9');
    if(id==='daily')disk(sun+4,15,11,'#235667');
    for(let x=0;x<160;x++){
      const y=22+Math.floor(Math.sin(x/8)*4+Math.sin(x/14)*3)+rand(3);
      box(x,y,1,38-y,ink+'ad');
    }
    if(id==='rush') {
      for(const [i,m] of ['drake','eclipse','stag'].entries()){
        const s=i===1?35:25;
        g.drawImage(SPR[m].img,80+(i-1)*31-Math.floor(s/2),36-s,s,s);
      }
    } else {
      for(let i=0;i<13;i++){
        const x=rand(145),y=19+rand(15);
        box(x,y,9,19,ink);
        for(let j=0;j<7;j++)box(x+4-j,y-7+j,1+j*2,1,ink);
        box(x+2,y+2,2,3,color);box(x+6,y+2,1,3,color);
      }
    }
  }
  for(const x of [0,13,139,152]){
    const y=rand(9);
    box(x,y,8,38,ink);box(x+1,y+3,1,30,color+'72');box(x-2,y,12,3,ink);
    box(x-1,y+2,10,1,color);box(x+1,y+6,6,10,color+'98');
  }
  box(0,36,160,2,ink);box(0,35,160,1,color+'9c');
  c.setAttribute('aria-hidden','true');
  return c;
}

const trophyOrder=['daily','rush','dawn','endless','plus'];
function trophyGallery() {
  const c=cnv(336,88),g=c.getContext('2d'),rand=rng(8253);
  g.imageSmoothingEnabled=false;
  const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  const ink='#080919',brass='#bf7946';
  box(0,0,336,88,ink);
  for(let y=0;y<88;y+=6)for(let x=-9;x<336;x+=18){
    box(x+(y%12?8:0),y,17,5,['#27243d','#292743','#252038'][rand(3)]);
  }
  for(let y=71;y<88;y+=5){
    box(0,y,336,1,'#504057');
    for(let x=0;x<336;x+=32)box(x+(y%2?14:0),y,1,5,ink);
  }
  for(let i=0;i<6;i++){
    const x=13+62*i;
    box(x-5,0,11,75,ink);box(x-4,1,9,71,'#43344a');
    box(x-4,1,2,71,'#6e5160');box(x+2,0,2,71,'#281c33');
    for(const y of [1,6,62,68]){
      box(x-7,y,15,5,ink);box(x-7,y,15,3,brass);box(x-5,y,10,1,'#ffcb7b');
    }
    box(x-2,39,5,14,ink);box(x-4,39,9,3,brass);
    for(let j=0;j<8;j++){
      box(x-(j>>1),31+j,j+1,1,'#fb6426');
      if(j>2)box(x-1,31+j,3,1,'#fff485');
    }
    const glow=g.createRadialGradient(x,36,1,x,36,19);
    glow.addColorStop(0,'#ffb33599');glow.addColorStop(1,'#ff790000');
    box(x-19,17,38,38,glow);
  }
  trophyOrder.forEach((id,i)=>{
    const x=44+i*62,lit=profile.feats.includes(id),color=TRIALS[id]?.color||'#ffd470';
    const size=i===2?42:32,base=i===2?53:59;
    for(let j=0;j<52;j++){
      const w=Math.min(22,4+j*2);
      box(x-w,5+j,w*2+1,1,lit?color+'a0':'#4f4862');
      box(x-w+2,5+j,w*2-3,1,ink);
    }
    const glow=g.createRadialGradient(x,36,0,x,36,26);
    glow.addColorStop(0,lit?color+'cc':'#60547966');glow.addColorStop(1,'#08081600');
    box(x-25,9,51,51,glow);
    if(lit)for(let n=0;n<22;n++)box(x-19+rand(39),15+rand(35),1,1,color);
    g.globalAlpha=lit?1:.23;
    g.drawImage(SPR[FEATS[id][2]].img,x-size/2,base-size-2,size,size);
    g.globalAlpha=1;
    box(x-14,base,29,74-base,ink);box(x-12,base,25,71-base,'#665270');
    for(const y of [base,71]){
      box(x-16,y,33,5,ink);box(x-15,y,31,3,lit?brass:'#524659');box(x-13,y,27,1,lit?color:'#80708a');
    }
    if(!lit){
      box(x-3,35,7,7,'#c4b5a1');box(x-2,36,5,5,ink);
      box(x-5,39,11,8,ink);box(x-4,40,9,6,'#cead76');box(x,42,1,3,ink);
    }
    box(x-8,base+6,17,4,ink);box(x-7,base+7,15,2,lit?color:'#605371');
  });
  c.className='gallery';
  c.setAttribute('aria-label','Trophy room · '+trophyOrder.filter(k=>profile.feats.includes(k)).length+' of 5 trophies');
  return c;
}
