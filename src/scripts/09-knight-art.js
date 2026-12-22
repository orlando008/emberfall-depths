'use strict';

// Both atlases must be usable before an outfit can change over. A failed load
// leaves the affected combinations on the original renderer, including attacks.
const knightSheets=new Map();
function knightLayers(arm,wpn) {
  return ['cape-'+arm+'-masks','back-arm-'+arm,'legs-'+arm,'torso-'+arm,
          'helmet-'+arm,'plume-masks','weapon-'+wpn,'front-arm-'+arm];
}
const knightKits=new Map();
for(const arm of [0,4])for(const wpn of [1,5]){
  const layers=knightLayers(arm,wpn);
  knightKits.set(arm+'-'+wpn,layers);
  for(const name of layers)for(const folder of ['','attack/']){
    const path=folder+name;
    if(knightSheets.has(path))continue;
    const image=new Image(),size=folder?96:64;
    knightSheets.set(path,null);
    image.onload=()=>{
      if(image.naturalWidth===size*(folder?7:6) &&
         image.naturalHeight===size*(name.endsWith('-masks')?4:1))knightSheets.set(path,image);
    };
    image.src='assets/heroes/knight/'+path+'.png';
  }
}

function knightOutfit(p,skin,frame,attackColumn) {
  const layers=knightKits.get(p.arm+'-'+p.wpn);
  if(!layers || !layers.every(name=>knightSheets.get(name)&&knightSheets.get('attack/'+name)))return;
  const attack=attackColumn!=null && !soundOptions.reduced;
  const column=attack?attackColumn:soundOptions.reduced?0:
    frame===4?5:frame===3?1:Math.abs(frame)===2?4:frame===1?2:frame===-1?3:0;
  const key=['roundhelm',p.arm,p.wpn,skin,attack?'attack':'normal',column].join('-');
  if(SPR[key])return key;
  const size=attack?96:64,x=size*column;
  const img=cnv(size),g=img.getContext('2d'),flash=cnv(size),mask=flash.getContext('2d');
  const colors=REGALIA[skin].colors;
  const tones=colors?['#110f1d',paint[colors[2]],paint[colors[1]],paint[colors[0]]]:
                     ['#110f1d','#721b35','#c62540','#ff5050'];
  for(const name of layers){
    const sheet=knightSheets.get((attack?'attack/':'')+name);
    if(!name.endsWith('-masks')){
      g.drawImage(sheet,x,0,size,size,0,0,size,size);
      continue;
    }
    // Reuse the flash buffer while tinting. Local images can taint the
    // canvas, so all four passes operate on alpha via compositing only.
    tones.forEach((color,row)=>{
      mask.globalCompositeOperation='copy';
      mask.drawImage(sheet,x,row*size,size,size,0,0,size,size);
      mask.globalCompositeOperation='source-in';
      mask.fillStyle=color;
      mask.fillRect(0,0,size,size);
      g.drawImage(flash,0,0);
    });
  }
  mask.globalCompositeOperation='copy';
  mask.drawImage(img,0,0);
  mask.globalCompositeOperation='source-in';
  mask.fillStyle='#fff';
  mask.fillRect(0,0,size,size);
  SPR[key]={img,flash,knight:true,attack,column,tier:p.wpn};
  return key;
}

// The large-cell strike has a distinct hand position for each direction.
// Mirror the complete pose for western targets. Side strikes finish low.
function knightStrike({x,y},t) {
  if(t<.32)return 0;
  if(!x)return y<0?2:5;
  if(y<0)return 3;
  if(y>0)return 4;
  return t<.68?6:1;
}

const knightSlashAnchors=[null,[52,37,45],[50,23,-90],[52,30,-45],
                          [51,44,45],[55,41,90],[42,40,0]];
function knightSlash(sprite,t,size,top) {
  if(t<.32)return;
  // Coordinates in the original 64px body space. Trail the blade from
  // its actual grip so the lunge, reflection and arc share one transform.
  const [x,y,degrees]=knightSlashAnchors[sprite.column];
  const angle=degrees*Math.PI/180;
  ctx.save();
  ctx.translate(-Math.floor(size/2),top);
  ctx.scale(size/64,size/64);
  ctx.globalAlpha=Math.min(1,(1-t)*5);
  ctx.strokeStyle='#fff1bccc';
  ctx.lineWidth=2;
  ctx.beginPath();
  ctx.arc(x,y,sprite.tier===5?29:17,angle-1.2+(t-.32)*.95,angle);
  ctx.stroke();
  ctx.restore();
}

let knightPixels=0;
const scaledKnights=new Map();
function scaleKnight(pose,size) {
  const pixels=Math.round(size*DPR);
  if(pixels%64===0)return pose;
  if(pixels!==knightPixels){
    scaledKnights.clear();
    knightPixels=pixels;
  }
  if(!scaledKnights.has(pose)){
    scaledKnights.set(pose,scalePixelPose(pose,Math.round(pixels*(pose.attack?1.5:1))));
  }
  return scaledKnights.get(pose);
}
