'use strict';

// Both atlases must be usable before an outfit can change over. A failed load
// leaves the affected combinations on the original renderer, including attacks.
const knightSheets=new Map();
// Only path-specific pieces vary. The visor sits behind the raised weapon
// and the mantle sits over the breastplate but under the front arm.
function knightLayers(id,arm,wpn,attack) {
  const layers=['back-arm-'+arm,'legs-'+arm,'torso-'+arm];
  if(id==='paladin'){
    layers.unshift('paladin-cape-masks');
    if(arm===0)layers.push('paladin-tabard');
    layers.push('paladin-sun','paladin-crest-masks','paladin-helmet');
  }else if(id==='berserker'){
    layers.unshift('berserker-cape-masks');
    layers.push('berserker-mantle','berserker-mane-masks','berserker-helmet');
  }else{
    layers.unshift('cape-'+arm+'-masks');
    layers.push('helmet-'+arm,'plume-masks');
  }
  if(wpn)layers.push('weapon-'+wpn);
  layers.push((attack && !wpn?'punch-':'front-arm-')+arm);
  return layers.map(name=>(attack?'attack/':'')+name);
}
const knightKits=new Map();
for(const id of ['knight','paladin','berserker']){
  const outfits=new Map(),pieces=new Set();
  knightKits.set(id,{outfits,pieces});
  for(let arm=0;arm<=4;arm++)for(let wpn=0;wpn<=5;wpn++){
    const kit=[knightLayers(id,arm,wpn,false),knightLayers(id,arm,wpn,true)];
    outfits.set(arm+'-'+wpn,kit);
    // A missing specialization sheet disables the whole path, even when
    // it is only used on a different armor tier (e.g. the tunic panel).
    for(const name of kit.flat()){
      if(name.includes(id+'-'))pieces.add(name);
    }
    for(const [index,layers] of kit.entries())for(const path of layers){
      if(knightSheets.has(path))continue;
      const image=new Image(),size=index?96:64;
      knightSheets.set(path,null);
      image.onload=()=>{
        if(image.naturalWidth===size*(index?7:6) &&
           image.naturalHeight===size*(path.endsWith('-masks')?4:1)){
          knightSheets.set(path,image);
          if(path==='attack/punch-3'){
            // The empty equipment slot used to show a sword. Use the intact
            // punch layer at full extension for the Fists inventory icon.
            const img=cnv(36);
            img.getContext('2d').drawImage(image,6*96+53,33,36,36,0,0,36,36);
            SPR['knight-weapon-0']={img};
          }
        }
      };
      image.src='assets/heroes/knight/'+path+'.png';
    }
  }
}

function knightOutfit(p,skin,frame,attackColumn) {
  const id=heroArt(p),path=knightKits.get(id);
  const kit=path?.outfits.get(p.arm+'-'+p.wpn);
  if(!kit)return;
  const attack=attackColumn!=null && !soundOptions.reduced;
  const column=attack?attackColumn:soundOptions.reduced?0:
    frame===4?5:frame===3?1:Math.abs(frame)===2?4:frame===1?2:frame===-1?3:0;
  const key=['roundhelm',id,p.arm,p.wpn,skin,attack?'attack':'normal',column].join('-');
  if(SPR[key])return key;
  for(const name of path.pieces)if(!knightSheets.get(name))return;
  if(!kit.every(paths=>paths.every(path=>knightSheets.get(path))))return;
  const layers=kit[Number(attack)];
  const size=attack?96:64,x=size*column;
  const img=cnv(size),g=img.getContext('2d'),flash=cnv(size),mask=flash.getContext('2d');
  const colors=REGALIA[skin].colors;
  const tones=colors?['#110f1d',paint[colors[2]],paint[colors[1]],paint[colors[0]]]:
                     ['#110f1d','#721b35','#c62540','#ff5050'];
  for(const name of layers){
    const sheet=knightSheets.get(name);
    if(!name.endsWith('-masks')){
      g.drawImage(sheet,x,0,size,size,0,0,size,size);
      continue;
    }
    // Reuse the flash buffer while tinting. Local images can taint the
    // canvas, so all four passes operate on alpha via compositing only.
    tones.forEach((color,row)=>{
      // The Paladin's tint masks carry the original cloth colors too.
      // Draw them verbatim in Original. Gold, fur and glints stay on row 0.
      if((id==='paladin' && !colors) || (row===0 && id!=='knight')){
        g.drawImage(sheet,x,row*size,size,size,0,0,size,size);
        return;
      }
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

// Impact centers sit just past the knuckles. Column 1 is retraction.
const punchImpact=[null,null,[51,6],[67,13],[66,57],[59,64],[74,35]];
function drawPunchImpact(column,t,impacts=punchImpact) {
  const point=impacts[column];
  if(!point || t>.72)return;
  const [x,y]=point;
  ctx.globalAlpha=Math.min(1,(.72-t)*5);
  ctx.fillStyle='#ffca69';
  for(const dx of [-1,1])for(const dy of [-1,1])ctx.fillRect(x+dx*3-1,y+dy*3-1,2,2);
  ctx.fillStyle='#fff6cd';
  ctx.fillRect(x-1,y-4,2,8);
  ctx.fillRect(x-4,y-1,8,2);
}
const knightArcRadius=[0,17,21,26,27,29];
const knightSlashAnchors=[null,[52,37,45],[50,23,-90],[52,30,-45],
                          [51,44,45],[57,41,90],[42,40,0]];
function knightAttackEffect(sprite,t,size,top) {
  if(t<.32)return;
  // Coordinates in the original 64px body space. Trail the blade from
  // its actual grip so the lunge, reflection and arc share one transform.
  ctx.save();
  ctx.translate(-Math.floor(size/2),top);
  ctx.scale(size/64,size/64);
  if(sprite.rogue){
    rogueAttackEffect(sprite,t);
    ctx.restore();
    return;
  }
  if(!sprite.tier){
    drawPunchImpact(sprite.column,t);
    ctx.restore();
    return;
  }
  const [x,y,degrees]=knightSlashAnchors[sprite.column];
  const angle=degrees*Math.PI/180;
  ctx.globalAlpha=Math.min(1,(1-t)*5);
  ctx.strokeStyle='#fff1bccc';
  ctx.lineWidth=2;
  ctx.beginPath();
  ctx.arc(x,y,knightArcRadius[sprite.tier],angle-1.2+(t-.32)*.95,angle);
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
