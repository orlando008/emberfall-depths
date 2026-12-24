'use strict';

// One set of screen-space measurements for the camera, HUD and labels.
// The input handlers use the resulting T and camera offsets for tile picking.
function playLayout() {
  const arena=player.journey==='rush' ? rooms[0] : null;
  const side=!!arena && VH<640 && VW>=540;
  const small=side || VW<1060 || VH<560, pad=small?8:18, ms=small?2:VW>1400?4:3;
  const mx=VW-pad-ms*W-20, s=small?Math.min(54,Math.floor((VW-120)/6)):66;
  const sy=VH-pad-s;
  const narrow=side || (VH<560 && VW>=520 && VW<640);
  const heroW=Math.min(276,mx-pad-8,narrow?Math.floor(VW*.30):276);
  const heroH=small?(VH>=510?111:83):136;
  const blocked=[{x:mx,y:pad,w:ms*W+20,h:ms*H+67},{x:pad,y:pad,w:heroW,h:heroH}];
  const view={small,pad,ms,mx,s,sy,heroW,heroH,side,blocked,critical:[],sprites:[]};
  T=normalTile;
  let cx=player.rx,cy=player.ry,x=VW/2,y=VH/2;
  if (arena) {
    // A fixed frame prevents lunges, movement and the expired intro from
    // shifting the targets. Short landscape screens have a left-hand rail.
    const left=side?pad+heroW+10:6,right=side?mx-10:VW-6;
    const top=side?6:small?155+(VH<680?70:98):pad+148;
    const bottom=side?sy-10:small?sy-70:VH-pad-140;
    T=Math.max(14,Math.floor(Math.min(T,(right-left)/(arena.w+.5),(bottom-top)/(arena.h+.8))));
    x=(left+right)/2;
    y=(top+bottom)/2;
    cx=arena.cx;cy=arena.cy;
  }
  camX=Math.round((cx+.5)*T-x);
  camY=Math.round((cy+.5)*T-y);
  return view;
}

function overlaps(a,b,gap=4) {
  return a.x<b.x+b.w+gap && a.x+a.w+gap>b.x && a.y<b.y+b.h+gap && a.y+a.h+gap>b.y;
}

function encounterBox(view,intro) {
  const {pad,heroW,heroH,mx,side,small,sy,critical}=view;
  const left=pad+heroW+10,right=mx-10,room=right-left;
  const wide=room>=184 && !side;
  const banner=intro && !side && (wide || VH>=680);
  const w=Math.min(banner?394:small?260:300,wide?room:side?heroW:VW-20);
  const x=wide?clamp(Math.round((VW-w)/2),left,right-w):side?pad:Math.round((VW-w)/2);
  const y=side?pad+heroH+10:wide?18:155;
  const h=62;
  const preferred={x,y,w,h:banner && w>=240?86:h};
  if (!critical.some(r=>overlaps(preferred,r,8)) &&
      !view.blocked.some(r=>overlaps(preferred,r))) return preferred;
  // Campaign guardians can approach from any direction. Prefer a smaller
  // card beside the action over masking the enemy, a warning or the seal.
  const width=Math.min(heroW,260);
  for (const pos of [
    {x:pad,y:pad+heroH+10,w:width,h},
    {x:VW-pad-width,y:pad+view.ms*H+77,w:width,h},
    {x:VW-pad-width,y:sy-h-12,w:width,h}
  ]) {
    if (pos.y+pos.h<sy && ![...view.blocked,...critical].some(r=>overlaps(pos,r))) return pos;
  }
  return labelBox(VW/2,y+h/2,Math.min(width,196),h,sy-8,[...view.blocked,...critical]);
}

// Try close positions first, then adjacent rows. Labels never occupy the
// action strip, even when the owner is moving off screen.
function labelBox(cx,cy,w,h,bottom,blocked) {
  const left=clamp(Math.round(cx-w/2),6,VW-w-6);
  const top=clamp(Math.round(cy-h/2),6,bottom-h);
  // A nearest free position must touch a blocker, or the preferred axis.
  // Score both axes so a nearby spot below beats a distant spot to one side.
  let best,score=Infinity;
  const rows=[top];
  for(const r of blocked)rows.push(Math.floor(r.y-h-4),Math.ceil(r.y+r.h+4));
  for(const y of rows){
    const dy=(top-y)**2;
    if(y<6 || y+h>bottom || dy>=score)continue;
    const band=blocked.filter(r=>y<r.y+r.h+4 && y+h+4>r.y);
    const columns=[left];
    for(const r of band)columns.push(Math.floor(r.x-w-4),Math.ceil(r.x+r.w+4));
    for(const x of columns){
      const d=dy+(left-x)**2;
      if(x<6 || x+w>VW-6 || d>=score)continue;
      const candidate={x,y,w,h};
      if(!band.some(r=>overlaps(candidate,r))){
        score=d;best=candidate;
        if(!d)return best;
      }
    }
  }
  return best;
}

function drawMapLabels(view) {
  if(state!=='play' || menu)return;
  const sites=dungeon.sites.filter(({k})=>vis[k] && map[k]===SITE &&
    Math.max(Math.abs(k%W-player.x),Math.abs((k/W|0)-player.y))<=1);
  if(!sites.length && !floats.length && !spoils.length)return;
  const blocked=[...view.blocked,...view.critical,...view.sprites,...buttons];
  const bottom=view.sy-8;
  function label(text,x,y,color,size,site=false,avoid=blocked) {
    const font=site?sans:mono;
    ctx.font='bold '+size+'px '+font;
    const w=Math.min(VW-14,Math.ceil(ctx.measureText(text).width)+14);
    const b=labelBox(x,y,w,size+7,bottom,avoid);
    if(!b)return;
    blocked.push(b);
    const mid=b.y+b.h/2;
    rect(b.x,b.y,b.w,b.h,site?'#080f22f5':'#080b20cf');
    if(site)rect(b.x,b.y,3,b.h,color);
    type(text,b.x+w/2,mid,color,size,'center',font,true,w-10);
  }
  // Rewards outlast hit numbers, so place them first. They may cover floor
  // items, which keeps the text beside the kill in a cluttered room.
  const firm=[...view.blocked,...view.critical,...buttons];
  for(const s of spoils){
    const x=(s.x+.5)*T-camX,y=(s.y+.5)*T-camY;
    const icons=[s.icon || []].flat().length,lines=[s.text].flat();
    if(icons){
      const w=T*(1+.85*(icons-1)),box={x:x-w/2,y:y-T*1.45,w,h:T};
      firm.push(box);blocked.push(box);
    }
    // Stack upwards from the pictures so the first line ends on top.
    const base=y-(icons?T*1.45+17:T*.95);
    for(let i=lines.length-1;i>=0;i--){
      const count=blocked.length;
      label(lines[i],x,base-26*(lines.length-1-i),(i||lines.length===1)&&!s.vivid?'#ffe2a0':s.color,15,true,firm);
      firm.push(...blocked.slice(count));
    }
  }
  for(const {k,kind} of sites){
    const site=SITES[kind];
    const row=k/W|0;
    const y=row>=player.y?(row+1)*T+18:(row-.5)*T-18;
    label(site.name,(k%W+.5)*T-camX,y-camY,site.color,13,true);
  }
  ctx.save();
  for(const f of floats){
    const rise=soundOptions.reduced?0:(1-f.life)*.8;
    ctx.globalAlpha=clamp(f.life*1.6,0,1);
    // Give effects a preferred row before resolving collisions with nearby
    // actors, status counters, other hits and the HUD.
    const size=clamp(Math.round(T*.36),12,24);
    const row=f.kind==='gear' ? 1 : f.kind==='status' ? -1 : 0;
    label(f.txt,(f.x+.5)*T-camX,(f.y-.5-rise)*T-camY+row*(size+12),
      f.col,size);
  }
  ctx.restore();
}
