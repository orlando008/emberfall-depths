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
for(let w=1;w<=5;w++)ROGUE_ROWS.push('back-weapon-'+w);
// The paths bring their own hood, face and signature gear in smaller atlases.
const hoodRows=[1,2,3,4,5,6].map(n=>'hood-'+n);
const ROGUE_PATH_ROWS={assassin:['tails','spikes',...hoodRows,'face'],ranger:['quiver','bow','loose',...hoodRows,'face']};
const rogueRows=sheet=>ROGUE_PATH_ROWS[sheet] || ROGUE_ROWS;

const rogueSheets={};
for(const sheet of ['body','assassin','ranger'])for(const [name,size,columns] of [['normal',64,6],['attack',96,12]]){
  const image=new Image(),file=(sheet==='body'?'':sheet+'-')+name;
  image.onload=()=>{
    if(image.naturalWidth===size*columns && image.naturalHeight===size*rogueRows(sheet).length)rogueSheets[file]=image;
  };
  image.src='assets/heroes/rogue/'+file+'.png';
}

// Six cloth tones for the paths, darkest first. The Rogue keeps the drawn teal.
const rogueCloth={assassin:['#23123f','#3f2170','#6236a0','#8a57d0','#b98df2','#e6d2ff'],
                  ranger:['#113c20','#1f5c2c','#3a8237','#67ad43','#a5d65c','#e2f7a0']};
function clothTones([light,mid,dark]) {
  return [[dark,'#0009'],[dark,'#0003'],[mid,'#0005'],[mid],[light],[light,'#fff7']];
}

// Back to front. A strike passes in front of the hood. In the follow-through
// the second dagger crosses the body. Names with a slash come from a path atlas.
function rogueLayers(id,arm,wpn,column=null,loose=false) {
  const cloth=name=>[1,2,3,4,5,6].map(n=>name+'-'+n);
  const own=id==='assassin' || id==='ranger',archer=id==='ranger';
  const strike=column>0,cross=column===1,shot=column>6;
  const arms={back:['back-arm-'+arm],front:['front-arm-'+arm]};
  if(archer){
    // At rest the bow is in front. For a strike the hands trade places.
    if(shot)arms.front.unshift(loose?'ranger/loose':'ranger/bow');
    else{
      arms[strike||column===0?'back':'front'].unshift('ranger/bow');
      if(wpn)arms[strike||column===0?'front':'back'].unshift((strike||column===0?'front':'back')+'-weapon-'+wpn);
    }
  }else{
    if(wpn>1)arms.back.unshift('back-weapon-'+wpn);
    if(wpn)arms.front.unshift('front-weapon-'+wpn);
  }
  const over=cross || shot;
  const behind=archer && column===10?arms.front.splice(0,1):[];
  return ['cape-0',...cloth('cape'),...(archer?['ranger/quiver']:own?['assassin/tails']:[]),
    ...(over?[]:arms.back),'legs-'+arm,'torso-'+arm,...cloth('skirt'),...(cross?arms.back:[]),
    ...(strike?[]:arms.front),...(own && !archer?['assassin/spikes']:[]),'pads-'+arm,...behind,
    ...cloth(own?id+'/hood':'hood'),own?id+'/face':'face-'+arm,
    ...(strike?arms.front:[]),...(shot?arms.back:[])];
}

function rogueOutfit(p,skin,frame,attackColumn,loose=false) {
  if(!rogueSheets.normal || !rogueSheets.attack)return;
  const id=heroArt(p);
  // Until its atlases load, a path wears the shared hood in its own cloth.
  const ready=!ROGUE_PATH_ROWS[id] || rogueSheets[id+'-normal'] && rogueSheets[id+'-attack'];
  const attack=attackColumn!=null && !soundOptions.reduced;
  const column=attack?attackColumn:soundOptions.reduced?0:
    frame===4?5:frame===3?1:Math.abs(frame)===2?4:frame===1?2:frame===-1?3:0;
  const key=['hooded',id,p.arm,p.wpn,skin,attack?'attack':'normal',column,Number(loose),Number(!!ready)].join('-');
  if(SPR[key])return key;
  const kind=attack?'attack':'normal',size=attack?96:64;
  const img=cnv(size),g=img.getContext('2d'),flash=cnv(size),mask=flash.getContext('2d');
  const dye=REGALIA[skin].colors;
  const tones=dye?clothTones([...dye].map(c=>paint[c])):rogueCloth[id]?.map(c=>[c]);
  for(const layer of rogueLayers(ready?id:'rogue',p.arm,p.wpn,attack?column:null,loose)){
    const [name,path]=layer.split('/').reverse(),sheet=rogueSheets[(path?path+'-':'')+kind];
    const at=[sheet,size*column,size*rogueRows(path).indexOf(name),size,size,0,0,size,size];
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
  SPR[key]={img,flash,knight:true,rogue:true,archer:id==='ranger',attack,column,tier:p.wpn};
  return key;
}

// Grip and heading of each stab, in 64px body space.
const rogueThrusts=[null,null,[54,28,-88],[58,31,-45],[58,49,42],[55,52,82],[57,41,0]];
const rogueImpact=[null,null,[55,18],[65,24],[65,56],[56,62],[67,42]];
// Powers borrow the strike poses. Pinning Shot draws and looses the bow.
function roguePower(now) {
  if(!powerEffect || powerEffect.hero!=='rogue' || soundOptions.reduced)return;
  const {start,path,x,y,tx,ty}=powerEffect,t=(now-start)/390,dx=tx-x,dy=ty-y;
  if(t>=1)return;
  if(path!=='ranger')return {column:knightStrike({x:Math.sign(dx),y:Math.sign(dy)},t),flip:dx<0,t};
  const turn=Math.round(Math.atan2(dy,Math.abs(dx))/(Math.PI/4));
  return {column:{'-2':10,'-1':8,0:7,1:9,2:11}[turn],flip:dx<0,t:0,loose:t>.3};
}
function rogueAttackEffect(sprite,t) {
  const {column,tier}=sprite;
  if(column>6)return;
  if(!tier){drawPunchImpact(column,t,rogueImpact);return;}
  ctx.globalAlpha=Math.min(1,(1-t)*4);
  if(column===1){
    if(tier<2 || sprite.archer)return;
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
