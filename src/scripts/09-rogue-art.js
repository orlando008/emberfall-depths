'use strict';

// The whole Rogue lives in two atlases, made by tools/rogue_art.py. Every row
// is one part and every column one pose, in the same order as the Knight.
// Cloth is stored as six tone masks, darkest first, so paths and regalia can
// dye it without reading pixels.
const ROGUE_ROWS=[...Array(7).keys()].map(n=>'cape-'+n);
for(const cloth of ['skirt','hood'])for(let n=1;n<=6;n++)ROGUE_ROWS.push(cloth+'-'+n);
for(let t=0;t<5;t++)ROGUE_ROWS.push('face-'+t);
for(let t=0;t<5;t++)for(const part of ['back-arm','legs','torso','pads','front-arm'])ROGUE_ROWS.push(part+'-'+t);
for(let w=1;w<=5;w++)ROGUE_ROWS.push('front-weapon-'+w);
for(let w=2;w<=5;w++)ROGUE_ROWS.push('back-weapon-'+w);

const rogueSheets={};
for(const [name,size,columns] of [['normal',64,6],['attack',96,7]]){
  const image=new Image();
  image.onload=()=>{
    if(image.naturalWidth===size*columns && image.naturalHeight===size*ROGUE_ROWS.length)rogueSheets[name]=image;
  };
  image.src='assets/heroes/rogue/'+name+'.png';
}

// Light, mid and dark cloth for the paths. The Rogue keeps the drawn teal.
const rogueCloth={assassin:['#b184f0','#7541b8','#3f2170'],ranger:['#a5d65c','#4f9440','#23532f']};
function clothTones([light,mid,dark]) {
  return [[dark,'#0009'],[dark,'#0003'],[mid,'#0005'],[mid],[light],[light,'#fff7']];
}

// Back to front. A strike passes in front of the hood. In the follow-through
// the second dagger crosses the body.
function rogueLayers(arm,wpn,column=null) {
  const cloth=name=>[1,2,3,4,5,6].map(n=>name+'-'+n);
  const back=[...(wpn>1?['back-weapon-'+wpn]:[]),'back-arm-'+arm];
  const front=[...(wpn?['front-weapon-'+wpn]:[]),'front-arm-'+arm];
  const strike=column>0, cross=column===1;
  return ['cape-0',...cloth('cape'),...(cross?[]:back),'legs-'+arm,'torso-'+arm,...cloth('skirt'),
    ...(cross?back:[]),...(strike?[]:front),'pads-'+arm,...cloth('hood'),'face-'+arm,...(strike?front:[])];
}

function rogueOutfit(p,skin,frame,attackColumn) {
  if(!rogueSheets.normal || !rogueSheets.attack)return;
  const id=heroArt(p),attack=attackColumn!=null && !soundOptions.reduced;
  const column=attack?attackColumn:soundOptions.reduced?0:
    frame===4?5:frame===3?1:Math.abs(frame)===2?4:frame===1?2:frame===-1?3:0;
  const key=['hooded',id,p.arm,p.wpn,skin,attack?'attack':'normal',column].join('-');
  if(SPR[key])return key;
  const sheet=rogueSheets[attack?'attack':'normal'],size=attack?96:64;
  const img=cnv(size),g=img.getContext('2d'),flash=cnv(size),mask=flash.getContext('2d');
  const dye=REGALIA[skin].colors;
  const colors=dye?[...dye].map(c=>paint[c]):rogueCloth[id];
  const tones=colors && clothTones(colors);
  for(const name of rogueLayers(p.arm,p.wpn,attack?column:null)){
    const at=[sheet,size*column,size*ROGUE_ROWS.indexOf(name),size,size,0,0,size,size];
    const tone=tones && /^(cape|skirt|hood)-[1-6]$/.test(name) && tones[name.at(-1)-1];
    if(!tone){g.drawImage(...at);continue;}
    mask.globalCompositeOperation='copy';
    mask.drawImage(...at);
    mask.globalCompositeOperation='source-in';
    mask.fillStyle=tone[0];
    mask.fillRect(0,0,size,size);
    if(tone[1]){
      mask.globalCompositeOperation='source-atop';
      mask.fillStyle=tone[1];
      mask.fillRect(0,0,size,size);
    }
    g.drawImage(flash,0,0);
  }
  mask.globalCompositeOperation='copy';
  mask.drawImage(img,0,0);
  mask.globalCompositeOperation='source-in';
  mask.fillStyle='#fff';
  mask.fillRect(0,0,size,size);
  // The Knight's renderer handles the shared cell sizes, scaling and flips.
  SPR[key]={img,flash,knight:true,rogue:true,attack,column,tier:p.wpn};
  return key;
}

// Grip and heading of each stab, in 64px body space.
const rogueThrusts=[null,null,[54,28,-88],[58,31,-45],[58,49,42],[55,52,82],[57,41,0]];
const rogueImpact=[null,null,[55,18],[65,24],[65,56],[56,62],[67,42]];
function rogueAttackEffect(sprite,t) {
  const {column,tier}=sprite;
  if(!tier){drawPunchImpact(column,t,rogueImpact);return;}
  ctx.globalAlpha=Math.min(1,(1-t)*4);
  if(column===1){
    if(tier<2)return;
    const end=-1+2.1*clamp((t-.68)/.2,0,1);
    ctx.lineWidth=2.2;
    for(const [r,color] of [[23,'#e0fff6'],[21,'#4fd8bbaa']]){
      ctx.strokeStyle=color;
      ctx.beginPath();
      ctx.arc(47,45,r,-1.1,end);
      ctx.stroke();
    }
    return;
  }
  const [x,y,degrees]=rogueThrusts[column],reach=Math.sin(Math.PI*clamp((t-.3)/.5,0,1));
  ctx.translate(x,y);
  ctx.rotate(degrees*Math.PI/180);
  ctx.fillStyle='#baffee';
  for(const [side,from,length] of [[-6,-2,17],[5,0,20],[8,-6,12]])ctx.fillRect(from,side,length*reach,1);
}
