'use strict';
function panel(x,y,w,h,hot=false){
 x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
 const layer=(m,c,d)=>{
  rect(x+m+d,y+m,w-2*(d+m),h-2*m,c);
  rect(x+m,y+m+d,w-2*m,h-2*(d+m),c)
 };
 layer(-2,'#020411cc',6);layer(0,hot?'#ffe39a':'#ac7e4a',5);layer(1,'#362132',5);
 layer(3,'#76523e',3);layer(4,hot?grad(y,h,'#4a3534','#231823'):grad(y,h,'#192438fa','#0b101ffc'),3);
 rect(x+8,y+4,w-16,1,hot?'#ffcf8370':'#92bdf533');
 rect(x+8,y+h-5,w-16,1,'#000518c2');
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  ctx.save();ctx.translate(x+w*i,y+h*j);ctx.scale(1-i*2,1-j*2);
  rect(5,0,10,2,'#d99d56');rect(0,5,2,10,'#c1884d');
  rect(2,2,5,5,'#8e562d');rect(3,3,3,3,'#ffe4a1');
  rect(7,2,3,1,'#84502c');rect(2,7,1,3,'#84502c');ctx.restore()
 }
}
function bar(x,y,w,frac,hp){
 const a=hp?'#ff6267':'#51e6cd',b=hp?'#ad203d':'#138790';
 rect(x-1,y-1,w+2,12,'#495066');rect(x,y,w,10,'#060a16');
 const v=Math.round((w-2)*clamp(frac,0,1));rect(x+1,y+1,v,8,grad(y,9,a,b));rect(x+1,y+1,v,1,hp?'#ffb192':'#bafff3');
 for(let i=1;i<5;i++)rect(x+Math.round(i*w/5),y,1,10,'#06091766');
}
function heroPanel(x,y,w,height,compact){
 const p=player,tiny=w<240;
 buttons.push({x,y,w,h:height,code:'KeyG'});
 panel(x,y,w,height,menu==='pack'||hover(x,y,w,height));
 if(!tiny){
  rect(x+13,y+12,56,56,'#876441');rect(x+14,y+13,54,54,'#10101f');
  if(heroPortraits.naturalWidth){
   ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   const column={knight:0,rogue:1,mage:2}[p.hero];
   ctx.drawImage(heroPortraits,column*512+34,219,444,356,x+14,y+13,54,43);
   ctx.restore();
  }else ctx.drawImage(SPR[outfitArt(player)].img,x+14,y+9,54,54);
  rect(x+14,y+56,54,14,'#311829');type('LV '+p.lvl,x+41,y+63,gold,12,'center');
 }
 const u=x+(tiny?13:82),v=x+w-15;
 [['heart','HP',p.hp,p.maxhp],['star','XP',p.xp,p.next]].forEach(([ico,title,value,max],j)=>{
   const top=y+19+j*31;
   const poisoned = !j && p.poison > 0;
   icon(ico,u+7,top,18);
   type(poisoned ? 'Poison '+p.poison : title,u+21,top,poisoned?'#baff6a':j?cyan:'#ffa5a7',12,'left',mono,true,v-u-88);
   type(value+' / '+max,v,top,milk,13,'right');bar(u,top+10,v-u,value/max,!j)
 });
 if(compact)return;
 rect(x+14,y+79,w-28,1,'#445067');
 icon(gearArt(equipped('weapon')),x+25,y+95,24);type('ATK '+pAtk(),x+43,y+96,milk,13);
 icon(gearArt(equipped('armor')),x+25,y+117,24);type('DEF '+pDef(),x+43,y+118,milk,13);
 for(const [kind,cy] of [['weapon',y+96],['armor',y+118]]){
   const item=equipped(kind);
   type(itemName(item),x+103,cy,quality(item).color,13,'left',sans,true,79);
   rankGems(item,x+25,cy+9,5);
 }
 icon('coin',v-55,y+95,18);icon('skull',v-55,y+117,18);
 type(p.gold,v,y+96,gold,14,'right');type(p.kills,v,y+118,milk,14,'right')
}
// The terrain changes on a new floor, a turn or a map reveal. Draw live
// markers separately so pickups, enemies and the player pulse stay current.
let miniTerrain;
function paintTerrain(g,x,y,ms){
 g.fillStyle='#080c18';g.fillRect(x,y,W*ms,H*ms);
 const hazardColor=hazardInfo[realm().hazard].color;
 for(let k=0;k<W*H;k++){
  if(!seen[k])continue;
  const tile=map[k];
  g.fillStyle=hazards.has(k)?hazardColor:wallTile(tile)?'#2d344c':
   tile===MERCHANT?'#ffe289':tile===FOUNTAIN?'#48efea':tile===DOOR?'#bf7448':
   tile===STAIRS?'#ffb24a':vis[k]?'#8696aa':'#495970';
  g.fillRect(x+k%W*ms,y+(k/W|0)*ms,ms,ms);
 }
}
function drawMiniTerrain(x,y,ms){
 // Fractional device pixels need the original edge antialiasing.
 if(!Number.isInteger(DPR))return paintTerrain(ctx,x,y,ms);
 if(!miniTerrain || miniTerrain.map!==map || miniTerrain.turn!==turn || miniTerrain.version!==sightVersion){
  const image=miniTerrain?.image || cnv(W,H);
  paintTerrain(image.getContext('2d'),0,0,1);
  miniTerrain={image,map,turn,version:sightVersion};
 }
 ctx.drawImage(miniTerrain.image,x,y,W*ms,H*ms);
}
function mini(x,y,ms,compact,now){
 const w=W*ms,h=H*ms;
 panel(x-10,y-36,w+20,h+67);
 type(realm().name,x+w/2,y+h+15,realm().color,compact?12:15,'center',serif,true,w-4);
 const label=player.journey?stageLabel(player,depth):(compact?'D':'Depth ')+depth+' · '+mode().name;
 const counter=compact && player.journey!=='daily'?'Lv '+player.lvl:'Turn '+turn;
 const counterW=counter.length*7.3;
 type(label,x+2,y-17,mode().color,compact?11:14,'left',sans,true,w-counterW-10);
 type(counter,x+w-3,y-17,mutedInk,12,'right');
 rect(x-1,y-1,w+2,h+2,'#4d5261');
 drawMiniTerrain(x,y,ms);
 for(const site of dungeon.sites)if(seen[site.k])diamond(x+(site.k%W+.5)*ms,y+((site.k/W|0)+.5)*ms,ms*1.7,SITES[site.kind].color);
 for(const it of items)if(it.seen){
   if(it.kind==='folio' || it.kind==='dawn' || it.kind==='amulet'){
     const u=x+(it.x+.5)*ms,v=y+(it.y+.5)*ms;
     diamond(u,v,8,'#0b1025');
     diamond(u,v,6,it.kind==='folio'?'#fff':it.kind==='dawn'?gold:cyan);
   } else rect(x+it.x*ms,y+it.y*ms,ms,ms,isGear(it)&&map[idx(it.x,it.y)]!==CHEST?quality(it).color:'#ffc353');
 }
 for(const m of monsters)if(vis[idx(m.x,m.y)])rect(x+m.x*ms,y+m.y*ms,ms,ms,'#ff414b');
 const px=x+(player.x+.5)*ms,py=y+(player.y+.5)*ms;
 glow(px,py,12+2*Math.sin(now/210),'#33ffd6',.83);diamond(px,py,7,'#07474d');diamond(px,py,5,'#fff');
}
function drawConditions(view){
 const rule=dailyRule(),aura=dungeon.aura;
 if(!rule && !aura)return;
 const risk=extraMeleeDamage(), lines=[];
 if(rule)lines.push([rule.name,gold]);
 if(aura==='blessing')lines.push(['Blessed · +2 ATK / DEF',cyan]);
 if(aura==='curse')lines.push(['Cursed','#ff9aaf']);
 if(risk)lines.push(['Take +'+risk+' melee damage','#ff9aaf']);
 const {pad,heroW,heroH,sy}=view;
 const w=Math.min(heroW,176),h=lines.length*17+10;
 const box=labelBox(pad+w/2,pad+heroH+9+h/2,w,h,sy-6,[...view.blocked,...view.critical,...buttons]);
 if(!box)return;
 view.blocked.push(box);
 rect(box.x,box.y,w,h,'#080f22f5');
 rect(box.x,box.y,3,h,risk?'#ff9aaf':cyan);
 lines.forEach(([text,color],i)=>type(text,box.x+11,box.y+14+i*17,color,13,'left',sans,true,w-18));
}
let help=false;
function action(code){
 if(code==='help'){help=!help;return}
 if(code==='journal'){openMenu('journal');return}
 window.dispatchEvent(new KeyboardEvent('keydown',{code}))
}
// Corner labels are tight, so PlayStation face buttons use their symbols.
const PAD_MARKS={Cross:'✕',Circle:'○',Square:'□',Triangle:'△'};
function keyMark(command,x,y,color){
 const name=hint(command),mark=PAD_MARKS[name];
 type(mark||name,x,y+(mark?1:0),color,mark?17:name.length>3?10:12,'left',mark?'Arial,sans-serif':mono);
}
function slot(x,y,s,j,small,onStairs){
 const key=['Digit1','Digit2','Digit3',onStairs?'Enter':'Space'][j];
 const name=['potion','scrollMap','scrollTele'][j],count=[player.potions,player.scrollMap,player.scrollTele][j];
 const hot=hover(x,y,s,s);
 buttons.push({x,y,w:s,h:s,code:key});
 panel(x,y,s,s,hot||j===3&&onStairs);
 if(j<3){
  if(count)glow(x+s/2,y+s/2,s*.46,['#ff515b','#3f96f8','#c657ff'][j],.35);
  ctx.globalAlpha=count?1:.5;icon(name,x+s*.49,y+s*.47,s*.83);ctx.globalAlpha=1;
  keyMark(key,x+7,y+11,gold);
  type(count,x+s-8,y+s-12,count?'#ffffff':mutedInk,15,'right')
 }else{
  if(usingPad)keyMark(key,x+7,y+11,gold);
  type(onStairs?'↓':'Ⅱ',x+s/2,y+s*.4,gold,small?18:24,'center',serif);
  type(onStairs?(stairsSealed()?'Sealed':player.journey==='daily' && depth===3?'Finish':'Down'):'Wait',x+s/2,y+s*.72,milk,small?11:13,'center',sans)
 }
}
function sound(x,y,s){
 const hot=hover(x,y,s,s);
 buttons.push({x,y,w:s,h:s,code:'settings'});panel(x,y,s,s,hot);
 ctx.save();ctx.translate(x+s/2,y+s/2);ctx.scale(s/42,s/42);
 const c=muted?mutedInk:gold;rect(-10,-4,5,8,c);
 for(let j=0;j<6;j++)rect(-6+j,-4-j,1,8+j*2,c);
 ctx.strokeStyle=c;ctx.lineWidth=2;
 if(muted){ctx.beginPath();ctx.moveTo(3,-4);ctx.lineTo(10,4);ctx.moveTo(3,4);ctx.lineTo(10,-4);ctx.stroke()}
 else for(let r of [6,10]){ctx.beginPath();ctx.arc(-1,0,r,-.9,.9);ctx.stroke()}
 ctx.restore()
}
// Repeated status effects can change a log entry in place. Rewrap only
// when the text or its layout changes. Discarded entries can be collected.
const wrappedMessages=new WeakMap();
function messages(x,y,w,rows,small){
 if(!log.length)return {x,y,w,h:0};
 const lh=small?17:21,size=small?12:14,last=log.at(-1),txt=[];
 ctx.font='bold '+size+'px '+sans;
 for(let i=Math.max(0,log.length-rows);i<log.length;i++){
  const l=log[i];
  let wrap=wrappedMessages.get(l);
  if(!wrap || wrap.text!==l.text || wrap.w!==w || wrap.size!==size){
   wrap={w,size,text:l.text,lines:[]};
   let line='';
   for(const word of l.text.split(' ')){
    if(line&&ctx.measureText(line+' '+word).width>w-40){wrap.lines.push([line,l]);line=''}
    line+=(line?' ':'')+word
   }
   wrap.lines.push([line,l]);
   wrappedMessages.set(l,wrap);
  }
  txt.push(...wrap.lines);
 }
 const show=txt.slice(-rows),h=show.length*lh+20;
 panel(x,y-h,w,h);
 show.forEach(([v,l],j)=>{
  const u=y-h+20+lh*j;
  ctx.globalAlpha=l===last?1:.68;
  if(l===last&&(!j||show[j-1][1]!==l))diamond(x+15,u,5,gold);
  type(v,x+27,u,l.color==='#888'?mutedInk:l.color,size,'left',sans,l===last,w-38);
 });
 ctx.globalAlpha=1;
 return {x,y:y-h,w,h};
}
// The current goal stays on screen, just above the messages.
function goalTab(box){
 if(!storyRun(player) || VH<460 || log.at(-1)?.text===campaignGoal())return box;
 const h=22,y=box.y-h-3;
 panel(box.x,y,box.w,h);
 type('Goal',box.x+10,y+h/2+1,gold,12,'left',sans,true);
 type(campaignGoal(),box.x+42,y+h/2+1,milk,12,'left',sans,false,box.w-52);
 buttons.push({x:box.x,y,w:box.w,h,code:'journal'});
 return {x:box.x,y,w:box.w,h:box.y+box.h-y};
}
function drawHUD(now,view){
 buttons=[];
 const {small,pad,ms,mx,s,sy,heroW,side}=view;
 heroPanel(pad,pad,heroW,view.heroH,small);
 mini(mx+10,pad+36,ms,small,now);
 const onStairs=map[idx(player.x,player.y)]===STAIRS;
 const gap=small?4:10;
 const n=small||onStairs?6:5,sx=Math.round((VW-n*(s+gap)+gap)/2);
 powerSlot(sx,sy,s);
 skillSlot(sx+s+gap,sy,s);
 for(let i=0;i<n-2;i++)slot(sx+(i+2)*(s+gap),sy,s,i,small,onStairs);
 if(small){
  packButton(sx-48,sy+(s-42)/2,true);
  sound(sx+n*(s+gap),sy+(s-42)/2,42);
  const rows=side?(VH>=360?3:2):VH<460?1:2;
  view.blocked.push(goalTab(messages(pad,sy-8,side?heroW:Math.min(480,VW-pad*2),rows,true)));
  if(VH>=510){
   const w=heroW;
   rect(pad+10,pad+79,w-20,1,'#445067');let a=pad+8;
   for(const [ico,val] of [['weapon',pAtk()],['armor',pDef()],['coin',player.gold],['skull',player.kills]]){
    const gear=ico==='weapon'||ico==='armor'?equipped(ico):null;
    icon(gear?gearArt(gear):ico,a+9,pad+94,20);
    if(gear)rankGems(gear,a+9,pad+102,4);
    type(val,a+21,pad+95,gear?quality(gear).color:milk,12,'left',mono,true,(w-16)/4-21);a+=(w-16)/4
   }
  }
 }else{
  view.blocked.push(goalTab(messages(pad,VH-pad,Math.min(452,sx-pad*2),5,false)));
  const x=VW-pad-165,y=VH-pad-42;
  packButton(x-115,y,false);
  buttons.push({x,y,w:114,h:42,code:'help'});
  panel(x,y,114,42,help||hover(x,y,114,42));
  type(help?'Close  ×':'Controls  ?',x+57,y+22,milk,14,'center',sans);
  sound(x+123,y,42);
  if(help){
   const h=hint,ways=(...ids)=>ids.map(h).join(' ');
   const lines=usingPad ? [['Move','Stick or d-pad'],['Attack / use','Move into target'],['Wait',h('Space')],['Use item',[1,2,3].map(n=>h('Digit'+n)).join(' / ')],
     ['Class power',h('KeyF')],['Specialization',h('KeyR')],['Skill tree',h('KeyT')],['Descend',h('Enter')],['Inventory',h('KeyI')],['Save & exit','In the inventory'],['Options / controls',h('KeyO')]] :
     [['Inventory',h('KeyI')+' / hero panel'],['Move',ways('KeyW','KeyA','KeyS','KeyD')+' / arrows'],['Diagonal',ways('KeyQ','KeyE','KeyZ','KeyC')],['Attack / use','Move into target'],['Travel','Click a tile'],['Wait',h('Space')],['Use item',[1,2,3].map(n=>h('Digit'+n)).join(' / ')],['Powers / skills',h('KeyF')+' + '+h('KeyR')+' / '+h('KeyT')],['Descend','Enter'],['Save & exit',h('KeyP')],['Options / mute',h('KeyO')+' / '+h('KeyM')]];
   const left=VW-pad-298,top=y-274;
   panel(left,top,298,263);buttons.push({x:left,y:top,w:298,h:263,code:'help'});
   lines.forEach(([k,v],i)=>{type(k,left+18,top+21+22*i,gold,14,'left',sans);type(v,VW-pad-18,top+21+22*i,milk,13,'right')})
  }
 }
 if(state==='play'&&!menu){
   const boss=floorBoss();
   const target=castingEnemy() || (boss && vis[idx(boss.x,boss.y)] && boss) ||
      monsters.find(m=>m.type==='sentinel' && vis[idx(m.x,m.y)]) ||
      monsters.find(m=>m.elite && vis[idx(m.x,m.y)] && targetRange(m)<=4);
   if(target)encounterHUD(view,target);
   else if(!jackpot && !discovery){
     const notice=featBanner(now,view);
     if(notice)view.blocked.push(notice);
     else drawGearNotice(now,small,mx);
   }
   drawConditions(view);
 }
 cv.style.cursor=buttons.some(b=>pointer&&inside(b,pointer.x,pointer.y))?'pointer':'crosshair';
}
function mainButton(x,y,w,h,name,now){
 const hot=hover(x-w/2,y-h/2,w,h);
 ctx.save();ctx.translate(Math.round(x-w/2),Math.round(y-h/2));
 glow(w/2,h/2,w*.54,'#ee5215',hot?.5:.23+.06*Math.sin(now/340));
 panel(0,0,w,h,true);
 rect(5,5,w-10,h-10,grad(4,h-8,hot?'#d35522':'#9f361f','#752017','#40111a'));
 rect(6,6,w-12,2,'#ec8746');rect(6,h-8,w-12,1,'#932e1e');
 for(let u of [21,w-21]){diamond(u,h/2,9,'#f4a853');diamond(u,h/2,5,'#ffe9a6')}
 type(name,w/2,h/2+2,'#fff1c6',Math.round(h*.4),'center',serif,true,w-68);ctx.restore()
}
function drawTitle(now){
 buttons=[];cv.style.cursor='pointer';
 const x=VW/2,portrait=VW/VH<.85;
 const tall=portrait && dawnCover.complete && dawnCover.naturalWidth;
 const art=tall?dawnCover:cover;
 const ratio=tall?941/1672:1672/941;
 const w=tall?Math.min(VW*1.08,VH*ratio):Math.min(VH*ratio,VW*1.36);
 const h=w/ratio,top=(VH-h)*(tall?.35:.28);
 const left=(VW-w)/2;
 const paint=g=>{
  g.fillStyle='#050711';g.fillRect(0,0,VW,VH);
  if(cavern.naturalWidth)g.drawImage(cavern,0,0,VW,VH);
  if(!art.naturalWidth)return;
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(art,left,top,w,h);g.imageSmoothingEnabled=false;
  if(left>0){
    for(const edge of [-1,1]){
      const u=x+edge*w/2,shade=g.createLinearGradient(u,0,u-edge*w*.08,0);
      shade.addColorStop(0,'#040610');shade.addColorStop(1,'#04061000');
      g.fillStyle=shade;g.fillRect(u,top,-edge*w*.08,h);
      g.fillStyle='#040610';g.fillRect(u,0,edge*left,VH);
    }
  }
  if(top>0){
    g.fillStyle=grad(top,h*.05,'#050711','#05071100');
    g.fillRect(0,0,VW,top+h*.05);
  }
 };
 if(art.complete && art.naturalWidth && cavern.complete)drawBackdrop(tall?'tall':'wide',paint);
 else paint(ctx);
 if(!art.naturalWidth)type('EMBERFALL DEPTHS',x,VH*.28,gold,44,'center',serif,true,VW*.92);
 else if(!soundOptions.reduced)coverLight(left,top,w,h,tall,now);
 const fade=top+h*(tall?.69:.70);
 rect(0,fade,VW,VH-fade,grad(fade,h*.30,'#03040c00','#05050ec9','#050711'));
 cinders(now,Math.round(VW/12));
 const bh=Math.min(60,VH*.077,VW*.145),bw=Math.min(312,bh*5.45);
 const y=portrait?Math.min(VH-bh-95,top+h*.79):Math.min(VH*.803,top+h*.89);
 mainButton(x,y,bw,bh,profile.run || profile.challenge?'CONTINUE':'CHOOSE HERO',now);
 const miniSize=clamp(VH*.019,11,16);
 if(portrait){
   type('Claim the Amulet on depth 10.',x,y+bh*.95,milk,16,'center',serif,true,VW*.94);
   type('Bring the Dawn Ember home from depth 25.',x,y+bh*.95+23,cyan,16,'center',serif,true,VW*.94);
   type('Tap a tile to move, attack or interact',x,y+bh*.95+59,mutedInk,13,'center',sans,false,VW*.9);
 }else{
   type('Claim the Amulet on depth 10. Bring the Dawn Ember home from depth 25.',x,y+bh*.97,milk,miniSize+2,'center',serif,true,VW*.94);
   type(hint('Enter')+' for Hall of Heroes    ·    '+(usingPad?'Stick or d-pad':'WASD or arrows')+' to move    ·    Move into enemies or objects to interact',x,y+bh*1.49,mutedInk,miniSize-1,'center',sans,true,VW*.94)
 }
 sound(VW-55,13,42);
 titleDetails();
 if(best)type(best>MAXD?'◆  Dawn restored  ◆':'◆  Best depth  '+best+'  ◆',x,portrait?y+bh*.95+82:VH*.976,gold,miniSize-1,'center');
}
function drawEnd(now){
 buttons=[];
 const won=state==='win',x=VW/2,y=VH/2,accent=won?cyan:'#ff987e';
 rect(0,0,VW,VH,'#030510cb');
 const sc=Math.min(1,(VW-24)/494,(VH-26)/436);
 ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);
 panel(-247,-218,494,436);
 const color=won?'#21efb2':'#e34731';
 glow(0,-150,102,color,.34);
 if(won){
   for(let i=0;i<24;i++){
     const a=i*Math.PI/12+(soundOptions.reduced?0:now/4600);
     const r=62+24*Math.sin(i*5.1);
     diamond(r*Math.cos(a),-153+r*.63*Math.sin(a),i%3===0?6:3,i%2?cyan:gold);
   }
 }
 icon(won?(TRIALS[player.journey]?.icon||'dawn'):'skull',0,-154,87);
 type(won?'VICTORY':'YOU HAVE FALLEN',0,-93,accent,32,'center',serif);
 const reason=won?trialResult():
   player.felledBy?'Felled by '+player.felledBy+'.':'Your descent has ended.';
 type(reason,0,-61,milk,17,'center',serif,true,444);
 rect(-218,-35,436,118,'#080e1f');
 icon(outfitArt(player),-173,4,65);
 type(heroTitle(player)+'  ·  Level '+player.lvl+'  ·  '+mode().name,-128,-7,pathOf()?.color || heroOf().color,19,'left',serif,true,334);
 type(realm().name+'  ·  '+stageLabel(player,depth),-128,17,mutedInk,15,'left',sans,true,330);
 rect(-204,38,408,1,'#39314a');
 const stats=[['skull',player.kills,'kills'],['coin',player.gold,'gold'],['star',turn,'turns']];
 stats.forEach(([kind,n,label],i)=>{
   const u=-186+136*i;
   icon(kind,u,61,23);
   type(n+' '+(n===1?label.replace(/s$/,''):label),u+19,62,milk,Math.max(15,Math.ceil(12/sc)),'left',sc<.8?sans:mono,true,103);
 });
 icon('ember',-159,109,25);
 type('+'+player.earned+' Embers this run   ·   '+profile.embers+' total',9,109,gold,16,'center',sans,true,304);
 const reward=player.newFeats?.find(k=>REGALIA[k]);
 type('+'+(player.timber||0)+' timber'+(reward?'  ·  '+REGALIA[reward].name+' unlocked in Trophies':' for Emberfall'),0,130,'#ecc38a',13,'center',sans,true,425);
 mainButton(-113,171,211,48,'VISIT EMBERFALL',now);
 mainButton(113,171,211,48,'HALL OF HEROES',now);
 ctx.restore();
 sound(x+247*sc-55,y-218*sc+12,42);
 buttons.push({code:'village',x:x-219*sc,y:y+147*sc,w:211*sc,h:48*sc});
 buttons.push({code:'replay',x:x+7*sc,y:y+147*sc,w:211*sc,h:48*sc});
 cv.style.cursor=pointer&&buttons.some(b=>inside(b,pointer.x,pointer.y))?'pointer':'default';
}

function powerSlot(x,y,s) {
  const spec=heroOf(), left=cooldown();
  buttons.push({x,y,w:s,h:s,code:'KeyF'});
  panel(x,y,s,s,hover(x,y,s,s));
  if (!left) glow(x+s/2,y+s*.45,s*.53,spec.color,.52);
  ctx.globalAlpha=left?.45:1;
  icon(outfitArt(player),x+s/2,y+s*.42,s*.74);
  ctx.globalAlpha=1;
  if (left) type(left,x+s/2,y+s*.45,milk,17,'center');
  keyMark('KeyF',x+6,y+10,spec.color);
  type(spec.short,x+s/2,y+s*.79,spec.color,s<55?10:12,'center',sans,true,s-10);
}

function skillSlot(x,y,s) {
  const path=pathOf(), left=skillCooldown(), points=skillPoints(player);
  const color=path?.color || (points?cyan:gold);
  buttons.push({x,y,w:s,h:s,code:path?'KeyR':'KeyT'});
  panel(x,y,s,s,hover(x,y,s,s));
  if (!left && (path || points)) glow(x+s/2,y+s*.45,s*.52,color,.42);
  ctx.globalAlpha=left?.4:1;
  icon(path?player.path+'Icon':'star',x+s/2,y+s*.43,s*.58);
  ctx.globalAlpha=1;
  const debt=left && unique('redledger');
  if (debt) type('−'+bloodPrice()+' HP',x+s/2,y+s*.44,player.hp>bloodPrice()?'#ff8b78':mutedInk,s<55?11:14,'center',mono,true,s-6);
  else if (left) type(left,x+s/2,y+s*.44,milk,17,'center');
  keyMark(path?'KeyR':'KeyT',x+6,y+10,color);
  type(path?.short || 'Skills',x+s/2,y+s*.79,color,s<55?10:12,'center',sans,true,s-8);
  if (points) {
    diamond(x+s-5,y+4,12,'#62f2c8');
    type(points,x+s-5,y+4,'#11182b',11,'center');
  }
}

let noticeId, noticeStart;
function featBanner(now,view) {
  const {small,mx,side,heroW,pad,heroH}=view;
  const id=featNotices[0];
  if (!id) return false;
  if (noticeId!==id) {noticeId=id;noticeStart=now;}
  if (now-noticeStart>2100) {featNotices.shift();noticeId=null;return false;}
  const w=side?heroW:Math.min(270,VW-24), left=small?292:304;
  const fits=mx-left>=w+8;
  if (!side && !fits && VH<600) return false;
  const x=side?pad:fits?clamp((VW-w)/2,left,mx-8-w):(VW-w)/2;
  const y=side?pad+heroH+10:fits?18:156;
  const [name,,badge]=FEATS[id];
  panel(x,y,w,56,true);
  icon(badge,x+28,y+28,40);
  type('ACHIEVEMENT   +2 EMBERS',x+53,y+17,gold,12,'left',mono,true,w-65);
  type(name,x+53,y+37,milk,17,'left',serif,true,w-65);
  return {x,y,w,h:56};
}
