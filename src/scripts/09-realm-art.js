'use strict';

// All artwork ships with the game. The small procedural sprites remain
// available during decoding, and if the browser cannot display WebP.
function illustration(name) {
  const image=new Image();
  image.src='assets/realms/'+name+'.webp';
  return image;
}
const dawnCover=illustration('dawn'),heroPortraits=illustration('heroes');
const vistas=['upper','middle','lower'].map(illustration);
const guardians=illustration('guardians');

// The atlas has unequal row heights. Preserve the full silhouette and
// prepare a matching monochrome mask for the existing hit animation.
function prepareGuardians(){
  const bounds=[0,393,803,1254];
  REALMS.forEach(({guardian},i)=>{
    const row=Math.floor(i/3),h=bounds[row+1]-bounds[row];
    const img=cnv(96),flash=cnv(96),g=img.getContext('2d'),f=flash.getContext('2d');
    const scale=94/Math.max(h,418);
    g.imageSmoothingQuality='high';
    g.drawImage(guardians,i%3*418,bounds[row],418,h,48-209*scale,48-h*scale/2,418*scale,h*scale);
    f.drawImage(img,0,0);
    f.globalCompositeOperation='source-in';
    f.fillStyle='#fff';f.fillRect(0,0,96,96);
    SPR[guardian]={img,flash};
  });
}
if(guardians.complete && guardians.naturalWidth)prepareGuardians();
else guardians.onload=prepareGuardians;

// Reuse one opaque layer at native device resolution. Draw directly while
// panning or resizing, and only allocate once the same view repeats. The
// 4 megapixel limit bounds extra RGBA storage to 16 MiB on large displays.
let backdrop, previousView, paintedView;
function drawBackdrop(scene,paint) {
  const key=VW+'x'+VH+'@'+DPR+':'+scene;
  if(!cv.width || !cv.height || cv.width*cv.height>4194304){
    backdrop=paintedView=previousView=null;
    paint(ctx);
    return;
  }
  if(key!==paintedView){
    if(key!==previousView){
      previousView=key;
      paint(ctx);
      return;
    }
    if(!backdrop)backdrop=cnv(cv.width,cv.height);
    if(backdrop.width!==cv.width)backdrop.width=cv.width;
    if(backdrop.height!==cv.height)backdrop.height=cv.height;
    const g=backdrop.getContext('2d');
    g.setTransform(DPR,0,0,DPR,0,0);
    g.imageSmoothingEnabled=false;
    paint(g);
    paintedView=key;
  }
  ctx.save();
  ctx.resetTransform();
  ctx.drawImage(backdrop,0,0);
  ctx.restore();
}

// Scenery moves a fraction of a tile as the camera crosses a room. On
// narrow displays frame a side of the painting instead of stretching it.
function drawVista(now) {
  const id=REALMS.indexOf(realm()),art=vistas[Math.floor(id/3)];
  const moving=!soundOptions.reduced;
  const dx=moving?clamp((player.rx-W/2)/W,-.5,.5):0;
  const dy=moving?clamp((player.ry-H/2)/H,-.5,.5):0;
  const portrait=VW<VH*.86;
  const w=portrait?VH*1.5:VW*1.06;
  const h=portrait?VH*1.06:Math.max(VH*1.06,w*.47);
  const anchor=portrait?[0,.96,0,.03,.05,.96,.14,0,.45][id]:.5;
  const x=Math.round((VW-w)*anchor-dx*VW*.05);
  const y=Math.round((VH-h)*.5-dy*VH*.05);
  if(art.complete && art.naturalWidth){
    const left=clamp(x,VW-w,0);
    drawBackdrop(id+':'+left+':'+y,g=>{
      g.drawImage(art,0,(id%3)*512+4,1024,504,left,y,w,h);
      shadeVista(g);
    });
  }else{
    if(cavern.naturalWidth)ctx.drawImage(cavern,0,0,VW,VH);
    shadeVista(ctx);
  }
  if(!moving)return;
  // Seed atmospheric particles separately from the combat stream.
  const rand=rng(791+id),time=now/1000;
  ctx.save();
  for(let i=0;i<Math.min(92,Math.ceil(VW/14));i++){
    const t=(rand(1000)/1000+time/(8+rand(13)))%1;
    const u=Math.round(rand(VW)+Math.sin(t*10+i)*19);
    const v=Math.round(VH*(id===6 || id===1?t:1-t));
    const size=rand(3)+1;
    ctx.globalAlpha=Math.sin(t*Math.PI)*(.52+.37*Math.sin(t*19+i));
    if(id===4){
      ctx.strokeStyle='#90ecff';ctx.lineWidth=1;
      ctx.beginPath();ctx.arc(u,v,size,0,Math.PI*2);ctx.stroke();
      rect(u-1,v-size,2,1,'#e9ffff');
    } else if(id===1 || id===6){
      const color=id===1?'#93ffd0':'#ffbddd';
      rect(u,v,size*2,2,color);rect(u+Math.round(Math.sin(t*17)*size),v-1,size,3,color);
    } else if(id===7 || id===2) {
      if(size===3)spark(u,v,3,realm().color);
      else diamond(u,v,size,realm().color);
    } else {
      rect(u,v,size,size+1,rand(2)?'#ffb243':'#ff652c');
      if(size===3)glow(u,v,8,'#ff7b25',.75);
    }
  }
  ctx.restore();
}

function shadeVista(g){
  g.fillStyle=grad(0,VH,'#03081b9c','#090c2545','#05071a5c','#030414cc');
  g.fillRect(0,0,VW,VH);
  const mist=g.createRadialGradient(VW/2,VH/2,0,VW/2,VH/2,Math.max(VW,VH)*.59);
  mist.addColorStop(0,'#020519e6');mist.addColorStop(.37,'#05081dc9');
  mist.addColorStop(.8,'#04081d21');mist.addColorStop(1,'#05071477');
  g.fillStyle=mist;
  g.fillRect(0,0,VW,VH);
}

// A dark, descending rock shelf separates explored tiles from the distant
// scenery. Its outline depends only on revealed cells, never hidden walls.
function foundation(x0,y0,x1,y1) {
  const drop=Math.round(T*.6),accent=realm().color;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const k=idx(x,y);
    if(!seen[k])continue;
    const u=x*T-camX,v=y*T-camY;
    if(!seen[k+W]){
      rect(u-2,v+T,T+4,drop+3,'#050715');
      rect(u,v+T,T,drop,grad(v+T,drop,'#202037','#110f24','#080919'));
      const lip=v+T;
      rect(u,lip,T,1,accent+'8c');
      rect(u,lip+2,T,2,'#080a1c');
      for(let j=0;j<2;j++){
        const a=u+j*T/2;
        rect(a,lip+4,T/2-1,2,accent+'33');
        rect(a,lip+5,1,drop-6,'#090818');
        rect(a+2,lip+6,1,drop-9,accent+'24');
      }
      rect(u,lip+drop-3,T,1,accent+'50');
      if(k%3===0){
        diamond(u+T/2,lip+drop/2,T*.18,'#060818');
        diamond(u+T/2,lip+drop/2,T*.11,accent+'ad');
      }
    }
    for(const side of [-1,1]){
      if(x+side>=0 && x+side<W && seen[k+side])continue;
      const edge=side<0?u:u+T;
      rect(edge,v,side*4,T,'#06091b');
      rect(edge,v+2,side*2,T-4,accent+'48');
    }
    if(!seen[k-W])rect(u,v-3,T,3,'#06091b');
  }
}

// A different engraving for each guardian. Draw into the same cached
// floor tiles as the compass, so fog, treasure and danger always win.
const seals=[
  'M-22 -12 H22 L17 -4 H8 L4 1 V8 L14 13 V16 H-14 V13 L-5 8 V1 L-19 -6Z',
  'M0 21 Q-24 -3 -10 -18 L-8 -6 Q0 -11 12 -17 Q25 2 0 21 M0 20 Q-4 3 12 -12',
  'M0 -22 L15 -9 L10 11 L0 21 L-10 11 L-15 -9 Z M0 -22 L-6 -6 L0 21 L6 -6 Z M-15 -9 L-6 -6 H6 L15 -9',
  'M-20 -11 L-9 -2 L0 -17 L9 -2 L20 -11 L15 9 H-15 Z M-14 15 H14',
  'M-17 10 C-5 0 -18 -15 0 -15 S5 0 17 10 Z M-5 14 Q0 22 5 14 M0 -16 V-20',
  'M-19 -6 H-13 L-6 -13 V-19 H6 V-13 L13 -6 H19 V6 H13 L6 13 V19 H-6 V13 L-13 6 H-19 Z M0 -8 A8 8 0 1 0 .1 -8Z',
  'M6 -20 A20 20 0 1 0 6 20 Q-18 0 6 -20Z M11 -8 L13 -2 L19 0 L13 2 L11 8 L9 2 L3 0 L9 -2 Z',
  'M0 -23 L5 -6 L19 0 L5 6 L0 23 L-5 6 L-19 0 L-5 -6 Z M0 -7 L3 0 L0 7 L-3 0Z',
  'M0 -17 A17 17 0 1 0 .1 -17Z M0 -11 A11 11 0 1 0 .1 -11Z M0 -18 V-25 M0 18 V25 M-18 0 H-25 M18 0 H25'
];
let inlay;
function arenaInlay(g,dx,dy){
  if(Math.max(Math.abs(dx),Math.abs(dy))>3)return;
  const id=REALMS.indexOf(realm());
  if(inlay?.id!==id)inlay={id,image:engrave(id)};
  g.drawImage(inlay.image,(dx+3)*32,(dy+3)*32,32,32,0,16,32,32);
}
function engrave(id){
  const image=cnv(224),g=image.getContext('2d'),tone=REALMS[id].color;
  g.translate(112,112);
  const ring=(r,c,w)=>{
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();
  };
  ring(101,'#09092288',12);
  for(const r of [32,37,91,97,106])ring(r,tone+'66',1);
  ring(89,'#ffe29b66',1.5);
  for(let j=0;j<32;j++){
    g.rotate(Math.PI/16);
    g.fillStyle=tone+'77';g.fillRect(-1,98,2,j%2?3:6);
    if(j%4)continue;
    g.beginPath();g.moveTo(0,81);g.lineTo(9,49);g.lineTo(0,37);
    g.lineTo(-9,49);g.closePath();g.strokeStyle=tone+'52';g.lineWidth=1;g.stroke();
    g.fillStyle=tone+'2d';g.fill();
  }
  g.fillStyle='#090e2480';g.beginPath();g.arc(0,0,31,0,Math.PI*2);g.fill();
  const seal=new Path2D(seals[id]);
  g.strokeStyle=tone+'c9';g.lineWidth=1.6;g.lineJoin='round';
  g.fillStyle=tone+'55';g.fill(seal,'evenodd');g.stroke(seal);
  return image;
}

// Lanterns, the gate and the emerald glint in their own image coordinates.
function coverLight(x,y,w,h,tall,now){
  const gate=tall?[.60,.36]:[.713,.624];
  const lampY=tall?.222:.274,edge=tall?.089:.09;
  const gem=tall?[.497,.188]:[.494,.322];
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  for(const u of [edge,1-edge]){
    const t=now/150+u*17;
    glow(x+w*u,y+h*lampY,w*.084,'#ff8a29',.23+.07*Math.sin(t)+.04*Math.cos(t*2.3));
  }
  glow(x+w*gate[0],y+h*gate[1],w*.092,'#ffab38',.2+.1*Math.sin(now/450));
  const glint=Math.pow(Math.max(0,Math.cos(now/640)),15);
  ctx.globalAlpha=glint;
  spark(x+w*gem[0],y+h*gem[1],w*.018*glint,'#a0ffdf');
  ctx.restore();
}

// Keep the original sprite available until all five matching masks are ready.
const skeletonStrip=new Image();
let skeletonFrames;
skeletonStrip.onload=()=>{
  if(skeletonStrip.naturalWidth!==240 || skeletonStrip.naturalHeight!==48)return;
  skeletonFrames=Array.from({length:5},(_,i)=>{
    const img=cnv(48),flash=cnv(48),mask=flash.getContext('2d');
    img.getContext('2d').drawImage(skeletonStrip,i*48,0,48,48,0,0,48,48);
    mask.drawImage(img,0,0);
    mask.globalCompositeOperation='source-in';
    mask.fillStyle='#fff';
    mask.fillRect(0,0,48,48);
    return {img,flash};
  });
  MON_SPR.skeleton=skeletonFrames[0];
};
skeletonStrip.src='assets/realms/skeleton.png';

// Resolve fractional pixel coverage once per display size. A nearest-neighbor
// enlargement before filtering keeps the interior of each pixel crisp.
let skeletonSize=0;
const scaledBones=new Map();
function skeletonPose(m,size){
  if(!skeletonFrames)return MON_SPR.skeleton;
  const moving=Math.abs(m.x-m.rx)+Math.abs(m.y-m.ry)>.12;
  const pose=soundOptions.reduced?0:m.flash>0?4:m.bt>.55?2:m.bt>0?3:moving?1:0;
  const pixels=Math.round(size*DPR);
  if(pixels%48===0)return skeletonFrames[pose];
  if(skeletonSize!==pixels){
    scaledBones.clear();
    skeletonSize=pixels;
  }
  if(!scaledBones.has(pose)){
    scaledBones.set(pose,scalePixelPose(skeletonFrames[pose],pixels));
  }
  return scaledBones.get(pose);
}

function scalePixelPose(pose,pixels) {
  const scale=source=>{
    const n=source.width*4;
    const large=cnv(n),g=large.getContext('2d');
    g.imageSmoothingEnabled=false;
    g.drawImage(source,0,0,n,n);
    const result=cnv(pixels),dest=result.getContext('2d');
    dest.imageSmoothingQuality='high';
    dest.drawImage(large,0,0,pixels,pixels);
    return result;
  };
  return {...pose,img:scale(pose.img),flash:scale(pose.flash)};
}
