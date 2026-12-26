'use strict';
// ================= Render =================
const cover=new Image(),cavern=new Image();
cover.src = 'assets/title-cover.png';
cavern.src = 'assets/dungeon-background.png';
const serif='"Ember Title",Georgia,serif',mono='"Ember Numbers","Courier New",monospace',sans='"Ember Body",Arial,sans-serif';
// Canvas text does not wait for fonts, so request each face up front.
if(document.fonts)for(const face of ['400 16px '+serif,'700 16px '+serif,'400 16px '+sans,'700 16px '+sans,'700 16px '+mono])
 document.fonts.load(face,'A0').catch(()=>{});
const gold='#ffd285',milk='#fff0ce',mutedInk='#a9b9cf',cyan='#7ef5db';
let pointer=null,buttons=[],facing=1;
const inside=(b,x,y)=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h;
function hover(x,y,w,h){return pointer&&inside({x,y,w,h},pointer.x,pointer.y)}
cv.addEventListener('mousemove',e=>{pointer={x:e.clientX,y:e.clientY}});
cv.addEventListener('mouseleave',()=>pointer=null);
function rect(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
function grad(y,h,...colors){
 const g=ctx.createLinearGradient(0,y,0,y+h);
 colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
}
function glow(x,y,r,col,a=1){
 const alpha=ctx.globalAlpha,g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,col+'00');
 ctx.globalAlpha=alpha*a;rect(x-r,y-r,r*2,r*2,g);ctx.globalAlpha=alpha;
}
function type(str,x,y,col,size,align='left',font=mono,bold=true,width=9999){
 ctx.font=(bold?'bold ':'')+size+'px '+font;ctx.textAlign=align;ctx.textBaseline='middle';
 ctx.fillStyle='#030510';ctx.fillText(str,x+1,y+1,width);ctx.fillStyle=col;ctx.fillText(str,x,y,width);
}
function icon(name,x,y,s){ctx.drawImage(SPR[name].img,Math.round(x-s/2),Math.round(y-s/2),s,s)}
function diamond(x,y,s,col){ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);rect(-s/2,-s/2,s,s,col);ctx.restore()}
function spark(x,y,s,col){rect(x-s,y-1,2*s,2,col);rect(x-1,y-s,2,2*s,col);rect(x-1,y-1,2,2,'#fff')}
function cinders(now,n){
 if(soundOptions.reduced)return;
 const rand=rng(989);
 for(let i=0;i<n;i++){
  const t=(rand(1000)/1000+now/(6500+rand(6600)))%1;
  const x=Math.round(rand(VW)+Math.sin(t*9+i)*14),y=Math.round(VH*(1-t*.85));
  const s=rand(3)+1;
  ctx.globalAlpha=(.5+.5*Math.sin(11*t+i)**2)*Math.sin(t*Math.PI)*.85;
  const warm=state==='title'||depth<4||depth===10;
  rect(x,y,s,s,warm?(rand(2)?'#ffb14b':'#ff5f23'):realm().color);
  if(s>1)glow(x,y,6,warm?'#ff601c':theme.light,.6)
 }
 ctx.globalAlpha=1
}
function sconce(x,y,t){
 const p=T/32;
 ctx.save();ctx.translate(x+T/2,y);ctx.scale(p,p);
 rect(-3,10,6,16,'#150d1a');rect(-1,13,2,11,'#985236');rect(-1,16,1,8,'#ffaf48');
 rect(-6,9,12,5,'#180d16');rect(-4,13,8,3,'#432322');rect(-6,10,12,1,'#ffb641');
 for(let i=-4;i<6;i+=3)rect(i,11,1,3,'#96412a');
 const fire=depth>10?[theme.light,realm().color,'#fffbe0']:depth<4||depth===10?['#ff561b','#ffb41b','#fffbc0']:depth<7?['#0fbb8f','#4effcc','#ecffff']:['#9035fb','#dc91ff','#fff1e2'];
 glow(0,4,15,theme.light,.86);
 for(let i=0;i<12;i++){
  const dx=Math.round(Math.sin(t+i*.46)*i*.19),w=Math.ceil((12-i)/3.4);
  rect(dx-w,9-i,2*w,1,fire[0]);
  if(i<9)rect(dx-w+1,9-i,2*w-2,1,fire[1]);
  if(i<6)rect(dx-1,9-i,2,1,fire[2]);
 }
 for(let i=0;i<3;i++){let j=(t*.075+i*.33)%1;rect(Math.round(Math.sin(t*.6+i)*4),Math.round(2-j*12),1,1,'#ffe561')}
 ctx.restore()
}
function drawSprite(spr,e,sc,bob,flip=false,attackTime=0){
 const s=Math.round(T*sc),x=Math.round((e.rx+.5+(e.bt&&!soundOptions.reduced?e.bx*e.bt*.29:0))*T-camX),
 y=Math.round((e.ry+.5+(e.bt&&!soundOptions.reduced?e.by*e.bt*.29:0))*T-camY);
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle='#080517a6';ctx.beginPath();ctx.ellipse(0,T*.36,s*.29,T*.105,0,0,Math.PI*2);ctx.fill();
 if(flip)ctx.scale(-1,1);
 const top=Math.round(-.5*s-bob-Math.max(0,s-T)*.27),left=Math.round(-s*.5);
 // Keep the same body origin and ground shadow for the padded attack art.
 const pad=spr.attack || spr.wide?s/4:0,span=s+2*pad;
 if(spr.attack)knightAttackEffect(spr,attackTime,s,top);
 ctx.drawImage(spr.img,left-pad,top-pad,span,span);
 if(e.flash>0&&!soundOptions.reduced){ctx.globalAlpha=e.flash;ctx.drawImage(spr.flash,left-pad,top-pad,span,span)}
 ctx.restore();
}
// Uncover the destination in descending steps behind actors and hazards.
// A new turn cancels the wipe without needing to wait for a drawing frame.
function drawStairReveal(now) {
 const t=clamp((now-stairReveal)/280,0,1);
 if(t===1 || soundOptions.reduced || menu){stairReveal=null;return;}
 ctx.save();
 ctx.globalAlpha=.66*(1-t);
 const h=Math.ceil(VH/9);
 for(let i=0;i<9;i++){
  const w=Math.ceil(VW*clamp(1-1.55*t+i*.065,0,1));
  if(!w)continue;
  rect(VW-w,i*h,w,h,'#08091d');
  rect(VW-w,i*h,3,h,realm().color);
 }
 ctx.restore();
}
// Characters are taller than a tile. A prop just below one stands nearer to
// the viewer, so it waits and is drawn over that character's feet.
const TALL_PROPS=new Set([CHEST,EMPTY_CHEST,SITE,MERCHANT,BARREL,FOUNTAIN,DRY_FOUNTAIN]);
const overlapsFeet=(actor,x,y)=>y>actor.ry && y-actor.ry<1.5 && Math.abs(x-actor.rx)<1.3;
// A floating marker would land on someone standing directly above its prop.
const markerBlocked=(x,y)=>[player,...monsters].some(a=>y>a.ry && y-a.ry<1.5 && Math.abs(x-a.rx)<.6 && (a===player || vis[idx(a.x,a.y)]));
function openProgress(k,now){
 const fx=openings.get(k);
 return interactive(map[k])?0:fx?clamp((now-fx.start)/270,0,1):1;
}
function drawProp(k,sx,sy,now){
 const t=map[k];
 if(t===CHEST || t===EMPTY_CHEST)drawChest(sx,sy,k,now,openProgress(k,now));
 if(t===SITE)drawSite(siteAt(k),sx,sy,now);
 if(k===dungeon.mimic && vis[k] && (soundOptions.reduced || now%2800<430)){
  for(const dx of [.41,.59])rect(sx+T*dx,sy+T*.49,Math.max(2,T*.06),3,'#ff3867');
 }
 if(t===MERCHANT)drawMerchant(sx,sy,k,now);
 if(t===BARREL || t===SPLINTERS)drawBarrel(sx,sy,k);
 if(t===FOUNTAIN || t===DRY_FOUNTAIN)drawFountain(sx,sy,k,now);
}
function drawMonster(m,now,view){
 const flying=['bat','wraith','lich','watcher','drake','rivet','siren','moth','scribe','oracle','flare','eclipse'].includes(m.type),s=m.boss?1.53:ENEMY_SIZE[m.type] || 1.11;
 const u=(m.rx+.5)*T-camX,v=(m.ry+.5)*T-camY;
 const bob=soundOptions.reduced?0:flying?Math.sin(now/158+m.ph)*T*.08:Math.sin(now/290+m.ph)*T*.024;
 if(m.elite)glow(u,v,T*.77,ELITES[m.elite].color,.54);
 if(m.boss||m.type==='wraith')glow(u,v,T,theme.light,.52);
 if(m.boss && !soundOptions.reduced && introducingBoss())drawArrival(m,u,v,now);
 const sprite=m.type==='skeleton'?skeletonPose(m,Math.round(T*s)):m.boss?guardianPose(m,now):enemyPose(m,Math.round(T*s),now) || MON_SPR[m.type];
 const flip=m.type==='skeleton' ? skeletonFrames && !soundOptions.reduced && m.bt>0 && m.bx<0 : !m.boss && sprite.wide && facesLeft(m);
 drawSprite(sprite,m,s,m.cast?0:bob,flip);
 if(m.effects) drawAilments(m,u,v,Math.max(14,Math.round(T*.32)),view);
 const box={x:u-s*T/2,y:v-T*(m.boss?1.08:.88),w:s*T,h:T*(m.boss?1.8:1.5)};
 if(sprite.wide){const rise=T*Math.max(0,s*.77-.27-.88);box.y-=rise;box.h+=rise;}
 (m.boss?view.critical:view.sprites).push(box);
 if(!m.boss && m.hp<m.maxhp){
   const width=T*.75,y=v-T*(m.type==='treasure'?1.38:Math.max(.73,s*(.77+(ENEMY_CREST[m.type]||0)/64)-.17));
   rect(u-width/2-2,y-2,width+4,8,'#0e0817');rect(u-width/2,y,width,4,'#452236');
   rect(u-width/2,y,width*m.hp/m.maxhp,4,'#ff5653')
 }
 markSpecial(m,u,v);
}
function drawPlayer(now,view){
 if(Math.abs(player.x-player.rx)>.03)facing=Math.sign(player.x-player.rx);
 if(player.bt&&player.bx)facing=player.bx;
 if(player.companion){
  const bob=soundOptions.reduced?0:Math.sin(now/230)*T*.035;
  const u=(player.rx+.5)*T-camX-facing*T*.46,v=(player.ry+.5)*T-camY;
  icon(player.companion,u,v+(player.companion==='fox' ? .22 : -.44)*T+bob,T*.48);
 }
 if(player.focus && unique('stillwater'))glow((player.rx+.5)*T-camX,(player.ry+.8)*T-camY,T*.75,'#7be4ff',.6);
 drawEquippedHero(now);
 view.critical.push({x:(player.rx-.27)*T-camX,y:(player.ry-.52)*T-camY,w:T*1.54,h:T*1.72});
}
function drawWorld(now,view){
 prepareArt();
 drawVista(now);
 ctx.save();
 if(shake&&!soundOptions.reduced)ctx.translate(Math.sin(now*1.3)*shake*.45,Math.cos(now*.65)*shake*.45);
 const lights=[], scene=[];
 const actors=monsters.filter(m=>vis[idx(m.x,m.y)]);
 if(state!=='dead')actors.push(player);
 const x0=Math.max(0,Math.floor(camX/T)),y0=Math.max(0,Math.floor(camY/T)-1);
 const x1=Math.min(W-1,Math.floor((camX+VW)/T)),y1=Math.min(H-1,Math.floor((camY+VH)/T)+1);
 foundation(x0,y0,x1,y1);
 for(let y=y0;y<=y1;y++)
 for(let x=x0;x<=x1;x++){
  const k=idx(x,y);if(!seen[k])continue;
  const sx=x*T-camX,sy=y*T-camY,t=tiles[k]||stone(x,y);
  ctx.drawImage(t.img,sx,sy-T/2,T,T*1.5);
  if(map[k]===DOOR || map[k]===OPEN_DOOR)drawGate(sx,sy,k,openProgress(k,now));
  if(vis[k]){
    if(map[k]===STAIRS)view.critical.push({x:sx,y:sy,w:T,h:T});
    if(interactive(map[k]))view.sprites.push({x:sx-2,y:sy-T*.5,w:T+4,h:T*1.55});
  }
  const a=vis[k]?Math.min(.68,Math.pow(Math.hypot(x-player.rx,y-player.ry)/8.6,2)*.8):.78;
  // Farther props stay under the floor's shade, which would not reach them later.
  if(a<.12 && TALL_PROPS.has(map[k]) && actors.some(m=>overlapsFeet(m,x,y)))
    scene.push({y,draw:()=>drawProp(k,sx,sy,now)});
  else drawProp(k,sx,sy,now);
  if(map[k]===CRACKED_WALL && vis[k])drawCrack(sx,sy,k,now);
  if(hazards.has(k))drawHazard(sx,sy,k,now);
  if(trapFound.has(k))icon('trap',sx+T/2,sy+T*.68,T);
  if(a>.005){
   ctx.globalAlpha=a;
   const h=t.raised?T*.375:0;
   rect(sx,sy-h,T,T+h,'#03071a');ctx.globalAlpha=1;
  }
  if(vis[k]&&lamps.has(k))lights.push([sx,sy,k]);
  if(vis[k]&&map[k]===STAIRS&&stairsSealed()){
    rect(sx+2,sy+2,T-4,T-4,'#53142dab');
    icon('skull',sx+T/2,sy+T/2,T*.75);
  }else if(vis[k]&&map[k]===STAIRS){
    glow(sx+T*.5,sy+T*.5,T,'#ffb524',.29);
    if(!monsterAt(x,y)&&!(player.x===x&&player.y===y)){
      const cx=sx+T*.5,cy=sy-4+Math.round(Math.sin(now/290)*3);
      for(let i=-6;i<=6;i++){
        rect(cx+i,cy-Math.abs(i),1,5,'#412437');rect(cx+i,cy+1-Math.abs(i),1,3,'#ffe088')
      }
    }
  }
 }
 ctx.globalCompositeOperation='lighter';
 glow((player.rx+.5)*T-camX,(player.ry+.5)*T-camY,T*3.2,'#ffbc6a',.13);
 for(const [x,y,k] of lights){
  const f=Math.sin(k+now/95)*.03+Math.sin(now/48+k)*.02;
  glow(x+.5*T,y+T*.2,T*(2.7+f),theme.light,.33+f);
  glow(x+.5*T,y+T*.2,T*.93,theme.light,.50+f);
 }
 ctx.globalCompositeOperation='source-over';
 for(const [x,y,k] of lights)sconce(x,y,k+now/100);
 if(pointer&&!menu&&state==='play'&&!buttons.some(b=>inside(b,pointer.x,pointer.y))){
  const x=Math.floor((camX+pointer.x)/T),y=Math.floor((camY+pointer.y)/T);
  if(targetable(x,y)&&seen[idx(x,y)]){
   const c=vis[idx(x,y)]&&monsterAt(x,y)?'#ff655d':gold;
   rect(x*T-camX,y*T-camY,T,T,c+'1c');
   for(let a of [0,1])for(let b of [0,1]){
    const u=x*T-camX+a*(T-3)+1,v=y*T-camY+b*(T-3)+1;
    rect(u,v,a?-T/5:T/5,2,c);rect(u,v,2,b?-T/5:T/5,c)
   }
  }
 }
 if(stairReveal!==null)drawStairReveal(now);
 for(const k of travel)diamond((k%W+.5)*T-camX,((k/W|0)+.5)*T-camY,k===travel.at(-1)?9:4,gold);
 for(const it of items){
  if(!it.seen || map[idx(it.x,it.y)]===CHEST)continue;
  const k=idx(it.x,it.y),u=(it.x+.5)*T-camX,v=(it.y+.5)*T-camY;
  if(vis[k])view.sprites.push({x:u-T/2,y:v-T/2,w:T,h:T});
  const gear=isGear(it);
  const col=gear?quality(it).color:GEMS[it.kind]?.color||({potion:'#ff4461',gold:'#ffbf32',scrollMap:'#47aaff',scrollTele:'#bc72fb',amulet:'#26ffc1',dawn:'#ffcf4d',folio:'#ffed9e'})[it.kind]||'#98dfff';
  if(!vis[k])ctx.globalAlpha=.39;
  else{
   const rarity=it.rarity??0;
   glow(u,v,T*(['amulet','dawn'].includes(it.kind)?1.3:.62+rarity*.07),col,.3+rarity*.08+Math.sin(k+now/310)*.09);
   if(gear && rarity>=2){
    const height=T*(gear && it.unique ? 2.5+.12*Math.sin(now/260) : .55+rarity*.16);
    rect(u-T*.17,v-height,T*.34,height,grad(v-height,height,col+'00',col+'74'));
    for(let j=0;j<rarity;j++){
      const t=(now/1250+j/rarity+k*.17)%1;
      diamond(u+T*.25*Math.sin(k+j*5+t*2),v-t*height,2+Math.sin(t*Math.PI)*2,col);
    }
   }
   if((now/1700+k*.3)%1<.23)spark(u+T*.24,v-T*.27,4,col);
  }
  drawSprite(SPR[gear?gearArt(it):it.kind],{rx:it.x,ry:it.y},it.unique?1.15:['amulet','dawn'].includes(it.kind)?1.12:.87,Math.sin(now/310+k)*T*.04);
  if(gear)rankGems(it,u,v+T*.35,Math.max(4,T*.15));
  ctx.globalAlpha=1;
 }
 drawDanger(view);
 if(fallen)drawFallen(now);
 if(skeletonFalls.has(monsters))drawBoneFalls(now);
 for(const m of actors)scene.push({y:m.ry,draw:()=>m===player?drawPlayer(now,view):drawMonster(m,now,view)});
 // Farthest first. The hero comes last in a shared row.
 for(const thing of scene.sort((a,b)=>a.y-b.y))thing.draw();
 drawPower(now);

 // Angle a short slash along the attacker's actual lunge.
 for(const e of [player,...monsters]){
  if((e===player && meleeEffect) || soundOptions.reduced||e.bt<=0||!vis[idx(e.x,e.y)])continue;
  ctx.save();ctx.translate((e.rx+.5)*T-camX,(e.ry+.5)*T-camY);
  ctx.rotate(Math.atan2(e.by,e.bx)+(.45-e.bt)*1.75);ctx.scale(T,T);
  ctx.globalAlpha=Math.sin(e.bt*Math.PI)*.88;ctx.fillStyle=e===player?'#fff1bb':'#ff7063';
  ctx.beginPath();ctx.arc(0,0,.83,-.78,.78);ctx.quadraticCurveTo(.96,.05,.83*Math.cos(.78),-.83*Math.sin(.78));ctx.fill();
  ctx.restore()
 }
 drawTreasure(now);
 drawSpoils(now);
 drawJackpot(now);
 drawDiscovery(now);
 if(!soundOptions.reduced)for(const p of parts){
  ctx.globalAlpha=clamp(p.life*2,0,1);
  const x=p.x*T-camX,y=p.y*T-camY;
  glow(x,y,T*.16,p.col.length===7?p.col:'#ffd064',.5);diamond(x,y,T*.08,p.col)
 }
 drawDangerMarks(now);
 ctx.restore();
 if(player.hp/player.maxhp<.3&&state==='play'){
  const v=ctx.createRadialGradient(VW/2,VH/2,VH*.22,VW/2,VH/2,Math.max(VW,VH)*.62);
  v.addColorStop(0,'#70001000');v.addColorStop(1,'#e6122e');ctx.globalAlpha=soundOptions.reduced?.45:.45+Math.sin(now/260)*.1;
  rect(0,0,VW,VH,v);ctx.globalAlpha=1
 }
}
// Brass, slate and enamel interface

// Skull, sword, shoulders, ribs and legs separate and settle independently.
const bonePieces=[
  [0,0,36,25,-6,-.65],[36,5,12,28,4,1.2],
  [0,25,15,23,-7,.9],[15,25,21,11,5,.45],[15,36,21,12,0,-.2]
];
function drawBoneFalls(now){
  const falls=skeletonFalls.get(monsters);
  for(let i=falls.length-1;i>=0;i--){
    const {x,y,start}=falls[i],t=clamp((now-start)/360,0,1);
    if(t===1 || soundOptions.reduced || !skeletonFrames){
      falls.splice(i,1);
      continue;
    }
    if(!vis[idx(x,y)])continue;
    const unit=T*1.11/48;
    ctx.save();
    ctx.translate(Math.round((x+.5)*T-camX),Math.round((y+.5)*T-camY-T*.03));
    ctx.scale(unit,unit);
    ctx.globalAlpha=Math.min(1,(1-t)*3);
    for(const [u,v,w,h,dx,angle] of bonePieces){
      const drop=Math.min(1,t*t*1.65);
      ctx.save();
      ctx.translate(u+w/2-24+dx*t,v+h/2-24+(48-v-h)*drop-4*Math.sin(t*Math.PI));
      ctx.rotate(angle*t);
      ctx.drawImage(MON_SPR.skeleton.img,u,v,w,h,-w/2,-h/2,w,h);
      ctx.restore();
    }
    ctx.restore();
  }
  if(!falls.length)skeletonFalls.delete(monsters);
}
