'use strict';

const village=document.getElementById('village');
const villageMap=village.querySelector('.land');
const townPanel=village.querySelector('.services');
const townCanvas=villageMap.querySelector('canvas');
const townG=townCanvas.getContext('2d');
let landscape,townSelection,townHero,townRoute,townTick,restoration;
const townDoors=Object.entries(BUILDINGS);
const townRank=['Ruins','Restored','Masterwork'];

function openVillage() {
  if (!heroHall.open || village.open || state==='play') return;
  townHero={x:216,y:148,facing:1,stride:0};
  restoration=null;
  townSelection=null;townRoute=[];townTick=0;
  landscape=paintVillage(profile.town.ranks);
  villageMap.querySelectorAll('button').forEach(b=>b.remove());
  for (const [id,b] of townDoors) {
    const sign=control('','',()=>walkTo(b.x,b.y,id));
    sign.dataset.door=id;
    sign.classList.toggle('south',b.y>160);
    sign.style.left=b.x/432*100+'%';
    sign.style.top=(b.y-32)/320*100+'%';
    sign.append(el('span','',b.name));
    villageMap.append(sign);
  }
  townDetails();
  village.showModal();
  townCanvas.focus({preventScroll:true});
}
village.addEventListener('close',()=>{
  landscape=restoration=null;
  showHall('heroes');focusStart();
});
village.querySelector('.back').onclick=()=>village.close();

function walkTo(x,y,key=null) {
  restoration=null;
  townSelection=key;
  const a=townHero,route=[];
  // A new destination can be selected halfway across a bridge.
  if (a.y!==y) {
    const bridge=[112,320].sort((u,v)=>(Math.abs(a.x-u)+Math.abs(x-u))-(Math.abs(a.x-v)+Math.abs(x-v)))[0];
    const cross=a.y!==148 && a.y!==282?a.x:bridge;
    route.push({x:cross,y:a.y},{x:cross,y});
  }
  route.push({x,y});
  townRoute=route;
  if (soundOptions.reduced) {a.x=x;a.y=y;townRoute=[];}
  if (key) sfx('step');
  townDetails();
}

townCanvas.onclick=e=>{
  const rect=townCanvas.getBoundingClientRect();
  const x=(e.clientX-rect.left)*432/rect.width,y=(e.clientY-rect.top)*320/rect.height;
  const door=townDoors.find(([,b])=>Math.abs(b.x-x)<43 && y>b.y-93 && y<b.y-16);
  if (door) walkTo(door[1].x,door[1].y,door[0]);
  else walkTo(clamp(x,32,400),y<181?148:282);
};
village.addEventListener('keydown',e=>{
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.repeat && e.code==='Enter') {e.preventDefault();return;}
  const dir=KEYS[e.code];
  if (dir && (!dir[0] || !dir[1])) {
    e.preventDefault();e.stopPropagation();
    const here=townRoute.at(-1) || townHero, [dx,dy]=dir;
    const row=clamp(here.y+134*dy,148,282);
    const candidates=townDoors.filter(([,b])=>b.y===row && (!dx || (b.x-here.x)*dx>0));
    const next=candidates.sort((a,b)=>Math.abs(here.x-a[1].x)-Math.abs(here.x-b[1].x))[0];
    if (next) walkTo(next[1].x,row,next[0]);
    townCanvas.focus({preventScroll:true});
  } else if (e.code==='Enter' && e.target===townCanvas) {
    e.preventDefault();
    townPanel.querySelector('button:enabled')?.focus();
  }
});

function drawVillage(now) {
  const g=townG,hero=townHero,t=soundOptions.reduced?0:now;
  // A tile takes 150 ms here too. Services remain usable while walking.
  let distance=soundOptions.reduced ? Infinity : clamp((now-townTick)*.18,0,40);
  townTick=now;
  while (distance>0 && townRoute.length) {
    const to=townRoute[0],dx=to.x-hero.x,dy=to.y-hero.y,len=Math.hypot(dx,dy);
    if (dx) hero.facing=Math.sign(dx);
    hero.stride=(hero.stride+Math.min(len,distance))%27;
    if (len<=distance) {hero.x=to.x;hero.y=to.y;distance-=len;townRoute.shift();}
    else {hero.x+=dx*distance/len;hero.y+=dy*distance/len;break;}
  }
  g.imageSmoothingEnabled=false;
  g.drawImage(landscape,0,0);
  for(let i=0;i<31;i++) {
    const x=Math.floor((t/55+59*i)%432);
    if(Math.abs(x-112)<19 || Math.abs(x-320)<19) continue;
    g.fillStyle='#dbffff82';g.fillRect(x,171+i*7%13,2+i%4,1);
  }
  for(const [id,b] of townDoors){
    const rank=profile.town.ranks[id];
    if(rank===2)tradeActivity(g,id,b,t);
    if (!rank || !['smith','tavern','alchemist'].includes(id)) continue;
    for(let i=0;i<5;i++){
      const a=(t/2000+i*.2)%1;
      g.fillStyle='rgba(255,211,168,'+(.55-a*.54)+')';
      g.fillRect(b.x+17+Math.floor(10*a),b.y-(rank===2?101:90)-Math.floor(a*18),3+Math.floor(a*6),3);
    }
  }
  if(restoration)drawRestoration(g,now);
  for(let i=0;i<27;i++){
    const a=i*346;
    g.fillStyle=Math.sin(t/600+a)>.3?'#fff7a4':'#ffe98246';
    g.fillRect(Math.round((i*49)%430+Math.sin(a+t/1550)*5),Math.round(91+i*37%211+Math.cos(a+t/880)*4),1,2);
  }
  const x=Math.round(hero.x),y=Math.round(hero.y)+3;
  g.fillStyle='#17243299';g.fillRect(x-10,y-3,21,5);
  g.save();g.translate(x,y);g.scale(hero.facing,1);
  const frame=heroFrame(t,townRoute.length?hero.stride/27:null);
  const pose=outfitArt({hero:selectedHero,wpn:1,arm:0},false,profile.trials.skin,frame);
  g.drawImage(SPR[pose].img,-14,-26,28,28);
  g.restore();
  const companion=profile.town.companion;
  if(companion)g.drawImage(SPR[companion].img,x-hero.facing*16-7,y-14,15,15);
}

// Paint over the finished building. Closing, changing destinations or
// buying another service can discard this entire effect without a refund.
function drawRestoration(g,now) {
  const {key,start}=restoration,t=clamp((now-start)/960,0,1);
  if(t===1 || soundOptions.reduced){restoration=null;return;}
  const b=BUILDINGS[key];
  g.save();
  g.translate(b.x,b.y-32);
  for(const side of [-1,1]){
    const x=side*20,lit=clamp((t-(side===-1?.32:.46))*5,0,1);
    g.globalAlpha=1-lit;
    g.fillStyle='#242035';g.fillRect(x-5,-21,10,13);
    g.fillStyle='#60546b';g.fillRect(x-1,-21,2,13);g.fillRect(x-5,-15,10,1);
    g.globalAlpha=Math.sin(lit*Math.PI);
    const glow=g.createRadialGradient(x,-15,1,x,-15,21);
    glow.addColorStop(0,'#fffac5');glow.addColorStop(1,'#ff932200');
    g.fillStyle=glow;g.fillRect(x-21,-36,42,42);
    const lift=clamp(t*2.4-(side===1?.18:0),0,1);
    g.save();
    g.globalAlpha=1-lift**3;
    g.translate(side*lift*17,-12-42*lift);
    g.rotate(side*(.61+lift*1.7));
    g.fillStyle='#301c26';g.fillRect(-14,-3,28,6);
    g.fillStyle='#a56036';g.fillRect(-13,-2,26,4);
    g.fillStyle='#ffc579';g.fillRect(-13,-2,26,1);
    g.fillStyle='#413549';g.fillRect(-10,0,2,1);g.fillRect(9,0,2,1);
    g.restore();
  }
  // Stable offsets keep the dust independent of gameplay randomness.
  for(let i=0;i<32;i++){
    const age=clamp((t-(i%7)*.045)*1.48,0,1);
    const x=(i%2?-1:1)*(4+i%13+age*(i%19+11));
    const y=3-(1-age)*(i%8+3)-Math.sin(age*Math.PI)*(i%14+2);
    g.globalAlpha=Math.sin(age*Math.PI)*.75;
    g.fillStyle=i%4?'#edbb85':'#fff1bf';
    g.fillRect(Math.round(x),Math.round(y),i%4+2,i%3+2);
  }
  g.restore();
}

function townDetails(message='') {
  const t=profile.town,id=townSelection,b=BUILDINGS[id],rank=t.ranks[id];
  const total=Object.values(t.ranks).filter(Boolean).length;
  const purse=village.querySelector('.funds');
  purse.replaceChildren(art('timber'),t.wood+' timber',art('ember'),profile.embers+' Embers');
  for(const sign of villageMap.querySelectorAll('button')){
    const key=sign.dataset.door;
    sign.setAttribute('aria-pressed',String(key===id));
    sign.setAttribute('aria-label',BUILDINGS[key].name+' · '+townRank[t.ranks[key]]);
    sign.dataset.rank=t.ranks[key];
  }
  const body=el('div','service-list');
  function text(content,cls='') {body.append(el('p',cls,content));}
  function heading(label) {body.append(el('h4','',label));}
  function act(label,action,key,disabled=false,index) {
    const btn=control(label,'',event=>{
      if (!body.isConnected || (action==='build' && event.detail>1)) return;
      const result=townAction(action,key,index);
      if (!result) return;
      const keyboard=btn.matches(':focus-visible');
      const position=[...body.querySelectorAll('button')].indexOf(btn);
      restoration=null;
      if (action==='build') {
        landscape=paintVillage(t.ranks);
        if(!soundOptions.reduced)restoration={key,start:performance.now()};
      }
      const scroll=townPanel.scrollTop;
      townDetails(result);
      townPanel.scrollTop=action==='build'?0:scroll;
      if (keyboard) {
        const next=townPanel.querySelectorAll('button')[position];
        (next && !next.disabled?next:townCanvas).focus({preventScroll:true});
      }
    });
    btn.dataset.service=action;
    btn.disabled=disabled;
    return btn;
  }
  function line(title,detail,button,icon) {
    const row=el('div','v-row'),info=el('div');
    if(icon)row.append(art(icon));
    info.append(el('strong','',title));
    if(detail)info.append(el('small','',detail));
    row.append(info);
    if(button)row.append(button);
    body.append(row);
    return row;
  }
  const banner=el('div','place');
  banner.style.setProperty('--hue',b?.color||'#ffcc73');
  const name=el('div');
  name.append(el('small','',b?townRank[rank]+' · '+rank+'/2':total+' of 7 buildings restored'),el('h3','',b?.name||'Village square'));
  banner.append(art(b?.icon||'ember'),name);
  if (!b) {
    text(total?'Choose a building to use its services or improve it.':'The roads are open again. Choose a ruin on the map to restore your first building.');
    text('In the campaign, earn 1 timber on each even depth, for each guardian and for each rescued scout.');
    heading('Next run');
    const prep=[];
    if(t.potions)prep.push('+'+t.potions+' healing potions');
    if(t.companion)prep.push(COMPANIONS[t.companion].name);
    if(t.starter.forge || t.starter.affixes?.length)prep.push('Forged starting weapon');
    const packed=t.vault.filter(v=>v.packed).length;
    if(packed)prep.push(packed+' Treasury item'+(packed===1?'':'s'));
    for(const k of t.blessings)prep.push(BLESSINGS[k].effect);
    text(prep.join(' · ') || 'Prepare a weapon at the Blacksmith or brew a potion at the Alchemist. Resuming a save keeps supplies in town.');
    if(t.contract) {
      const q=CONTRACTS[t.contract.id];
      line(q.name,t.contract.progress+'/'+q.goal+' · Visit the Guild Hall',null,'weapon');
    }
  } else {
    text(b.intro);
    if(rank<2){
      const cost=townPrice(rank);
      text(rank?b.upgrade:'Restore this building to open its doors.','muted');
      const build=act((rank?'Upgrade':'Restore')+' · '+cost+' timber','build',id,t.wood<cost);
      build.className='restore';
      body.append(build);
      if(t.wood<cost)text('Need '+(cost-t.wood)+' more timber.','muted');
    }
    if(rank){
      const pack=profile.run?.player.pack || [];
      const label=(it,hero=selectedHero)=>(legendOf(it,hero)?.name || gearName(it,hero))+(it.forge?' +'+it.forge:'');
      const details=it=>[quality(it).name,gearValue(it),...(it.affixes||[]).map(a=>AFFIXES[a].name),it.gem && GEMS[it.gem].name].filter(Boolean).join(' · ');
      if(id==='smith'){
        const work=(item,hero=selectedHero)=>{
          const row=line(label(item,hero),details(item),null,gearArt(item,hero));
          const actions=el('div','work');
          const capped=(item.forge||0)>=rank;
          actions.append(act(capped?'At limit':'Temper','temper',item,capped || !t.wood));
          (item.affixes?.length?item.affixes:[null]).forEach((a,i)=>{
            actions.append(act(a?'Reroll '+AFFIXES[a].name:'Enchant','enchant',item,!t.wood,i));
          });
          row.after(actions);
        };
        heading('Next starting weapon');
        text('Each service costs 1 timber. Tempering adds one point. Rerolling replaces one effect.','muted');
        work(t.starter);
        if(t.vault.length){heading('Treasury');for(const v of t.vault)work(v.item);}
        if(pack.length){heading('Saved backpack');for(const it of pack)work(it,profile.run.player.hero);}
      }
      if(id==='alchemist'){
        heading('Next run');
        line('Healing potion',t.potions+' / '+brewLimit(rank)+' prepared',act('Brew · 1 timber','brew',null,!t.wood || t.potions>=brewLimit(rank)),'potion');
      }
      if(id==='tavern'){
        heading('Next run');
        for(const [k,c] of Object.entries(COMPANIONS))if(c.rank<=rank){
          line(c.name,c.effect,act(t.companion===k?'Hired':'Hire · 1 Ember','hire',k,!!t.companion || !profile.embers),k);
        }
        heading('By the hearth');
        const rumors=['Watch the lids on the second floor. A real chest never blinks red.','The Briar Queen carries a Legendary weapon.','A scout always needs a potion. Keep one for the road.'];
        if(rank===2)rumors.push('The Prism Drake guards a Legendary accessory.','The Sentinel strikes in a ring. Back away when it raises its arms.');
        const tip=el('p','rumor');
        let i=(profile.kills+profile.best)%rumors.length;
        const next=()=>{tip.textContent='“'+rumors[i++%rumors.length]+'”';};
        next();body.append(tip,control('Hear another rumor','',next));
      }
      if(id==='guild'){
        heading(t.contract?'Active contract':'Choose one contract');
        if(rank===2 && (!t.contract || t.contract.id==='boss'))
          text('Each full Boss Rush clear counts as one guardian for Break the seals.','muted');
        for(const [k,q] of Object.entries(CONTRACTS)){
          if(q.rank>rank || (t.contract && t.contract.id!==k))continue;
          const reward=q.wood+' timber · '+q.embers+' Ember'+(q.embers===1?'':'s');
          const n=t.contract?.progress;
          line(q.name,q.task+' · '+reward,t.contract?
            act(n===q.goal?'Claim':n+' / '+q.goal,'claim',k,n<q.goal):act('Accept','accept',k));
        }
      }
      if(id==='library'){
        const entries=Object.entries(t.bestiary);
        heading('Bestiary · '+entries.length+' / '+Object.keys(MON).length);
        if(!entries.length)text('Defeat creatures to record them here.');
        for(const [k,n] of entries){
          const m=MON[k];
          const notes=rank===2?' · Base HP '+m.hp+' · ATK '+m.atk+' · DEF '+m.def+(m.skill?' · '+m.skill.name:''):'';
          line(m.name,n+' slain'+notes,null,k);
        }
        heading('Lost pages · '+t.lore.filter(k=>k.startsWith('page')).length+' / '+Object.keys(FOLIOS).length);
        for(const [n,page] of Object.entries(FOLIOS)){
          if(t.lore.includes('page'+n))line(...page,null,'folio');
          else text('Missing page · Depth '+n,'muted');
        }
        heading('Chronicles');
        if(!t.lore.length)text('Descend to depth 2 to discover your first page.');
        for(const k of t.lore){
          if(k.startsWith('page'))continue;
          if(rank===1 && MON[k]){text('Sealed page · Upgrade to read.','muted');continue;}
          line(...CHRONICLES[k]);
        }
      }
      if(id==='temple'){
        heading('Permanent blessings');
        for(const [k,v] of Object.entries(BLESSINGS))if(v.rank<=rank){
          const owned=t.blessings.includes(k);
          line(v.name,v.effect,act(owned?'Granted':v.cost+' Embers','bless',k,owned || profile.embers<v.cost));
        }
      }
      if(id==='treasury'){
        heading('Vault · '+t.vault.length+' / '+vaultLimit(rank));
        text('Pack an item for the next run or leave it here for safekeeping. Gear adapts to your hero. Packed gear keeps its powers and uses depth 1 prices.','muted');
        for(const v of t.vault){
          line(label(v.item),details(v.item),null,gearArt(v.item));
          const actions=el('div','work');
          actions.append(act(v.packed?'Unpack':'Pack for next run','pack',v));
          if(profile.run && v.returnable)actions.append(act('Return to save','return',v));
          body.append(actions);
        }
        heading('Saved backpack');
        if(!pack.length)text('Use Save & exit in the dungeon to bring spare gear here before your run ends.');
        for(const item of pack){
          const hero=profile.run.player.hero;
          line(label(item,hero),details(item),act('Store','deposit',item,t.vault.length>=vaultLimit(rank)),gearArt(item,hero));
        }
      }
    }
  }
  townPanel.replaceChildren(banner,body);
  townPanel.scrollTop=0;
  village.querySelector('[role=status]').textContent=message || (!canSave?'Temporary progress. Export from Legacy before leaving.':
    b?'Select another building or return to the square.':'Tap a building or use arrow keys to walk. Enter focuses a service.');
}
village.querySelector('.square').onclick=()=>walkTo(216,148);
