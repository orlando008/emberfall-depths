'use strict';

// The guardian is still the only enemy that seals a floor. These enemies
// enter via encounters, never through the regular monster pool.
Object.assign(MON,{
  treasure:{name:'Treasure Goblin',hp:8,atk:0,def:0,xp:5,minD:1,special:true},
  mimic:{name:'Mimic',hp:14,atk:5,def:1,xp:10,minD:2,special:true},
  sentinel:{name:'Gilded Sentinel',hp:34,atk:7,def:2,xp:24,minD:2,special:true,
    skill:{name:'Sunburst',shape:'ring',range:1,force:11,delay:3}}
});
const ELITES={
  iron:{name:'Ironclad',color:'#8bccff',hint:'+2 defense'},
  fierce:{name:'Fierce',color:'#ff915a',hint:'+2 attack'},
  leech:{name:'Vampiric',color:'#ff6e96',hint:'Heals on melee hits'},
  stout:{name:'Stalwart',color:'#98f2af',hint:'50% more health'}
};
const SITES={
  shrine:{name:'Shrine of Embers',color:'#ffb255'},
  rescue:{name:'Stranded scout',color:'#ffbd61'},
  puzzle:{name:'Hall of Seals',color:'#a0baff'},
  duel:{name:'Gilded Sentinel',color:'#ffe28c'}
};
const RUNES=['Sun','Moon','Leaf'];
const DEEP_RUNES=[...RUNES,'Star'];

// Keep the original tile-based lookup for suspended four-seal puzzles.
const LEGACY_INSCRIPTIONS=[
  [['before',0,1],['apart',0,2],['far',0,3]],
  [['next',2,3],['before',0,2],['follows',1,2]],
  [['inner',1],['follows',2,3],['follows',0,1]],
  [['far',0,2],['before',1,3],['next',1,2],['before',0,1]],
  [['inner',2],['next',0,1],['apart',1,3],['before',1,3]],
  [['end',3],['far',0,3],['before',1,3],['far',0,2]]
];
// Numbers index the solution, never the buttons. Keys persist in saves.
// Each pattern has a different set of clue types, even ignoring clue order.
const SEAL_PATTERNS={
  crossing: [['between',1,0,3],['closer',2,3,0],['follows',1,2]],
  bridge:   [['before',2,3],['between',1,3,0],['far',3,1]],
  edge:     [['end',3],['closer',2,3,0],['before',0,1]],
  gap:      [['apart',3,1],['between',2,1,3],['follows',0,1]],
  center:   [['closer',3,1,0],['follows',0,1],['inner',2]],
  pair:     [['next',2,1],['follows',0,1],['between',2,3,1]],

  arch:     [['between',2,3,1],['far',2,0],['closer',1,0,3],['before',2,3]],
  step:     [['next',1,0],['closer',2,3,0],['between',2,3,1],['follows',2,3]],
  reach:    [['inner',2],['apart',0,2],['before',0,1],['closer',1,0,3]],
  hinge:    [['closer',3,2,0],['end',3],['follows',0,1],['between',1,0,3]],
  split:    [['far',0,2],['follows',0,1],['closer',1,2,3],['next',2,3]],
  span:     [['apart',3,1],['between',2,3,1],['before',2,3],['closer',1,0,3]],
  flank:    [['end',3],['before',0,1],['between',1,0,2],['far',0,3]],
  link:     [['before',2,3],['next',1,0],['inner',1],['between',2,3,0]]
};
function chooseSealPattern(k) {
  // Use existing floor data so later loot, enemies and rewards keep their rolls.
  const choices=Object.keys(SEAL_PATTERNS).filter(id=>id!==player.lastSealPattern &&
    SEAL_PATTERNS[id].length===(depth>=11?4:3));
  return choices[(Math.floor(k/4)+depth) % choices.length];
}
const sealEntry=site=>site.order.length===4 ? site.entry : site.order.slice(0,site.progress);
function sealClues(site) {
  const order=site.order;
  if(order.length===3)return [order[0]+' goes first.',order[2]+' follows '+order[1]+'.'];
  const pattern=SEAL_PATTERNS[site.pattern] ?? LEGACY_INSCRIPTIONS[(depth>=11?3:0)+site.k%3];
  return pattern.map(([kind,i,j,k])=>{
    const a=order[i],b=order[j],c=order[k];
    switch(kind){
      case 'between':return a+' lies somewhere between '+b+' and '+c+'.';
      case 'closer':return a+' is closer to '+b+' than to '+c+'.';
      case 'before':return a+' comes before '+b+'.';
      case 'apart':return 'One seal lies between '+a+' and '+b+'.';
      case 'far':return a+' never touches '+b+'.';
      case 'next':return a+' touches '+b+'.';
      case 'follows':return b+' immediately follows '+a+'.';
      case 'inner':return a+' is neither first nor last.';
      case 'end':return a+' is first or last.';
    }
  });
}
const EVENTS=['cache','spring','swarm'];
const freshDungeon=()=>({sites:[],aura:null,mimic:null,event:null});
let dungeon=freshDungeon(), activeSite=null;
const siteAt=k=>dungeon.sites.find(s=>s.k===k);
const inRoom=(r,x,y)=>x>=r.x && y>=r.y && x<r.x+r.w && y<r.y+r.h;

function makeElite(m,id) {
  if (m.boss || MON[m.type].special || m.elite) return;
  m.elite=id;
  m.name=ELITES[id].name+' '+m.name;
  if (id==='iron') m.def+=2;
  if (id==='fierce') m.atk+=2;
  if (id==='stout') m.hp=m.maxhp=Math.ceil(m.maxhp*1.5);
  m.xp+=3;
}

// Keep a path around every optional encounter, including the hazard-free
// approaches to shops, other sites and the cracked vault.
function safeSite(k) {
  const x=k%W,y=k/W|0;
  if (dungeon.sites.some(s=>s.tunnel && s.tunnel.at(-1)+s.tunnel[0]-s.k===k)) return false;
  if (map[k]!==FLOOR || itemAt(x,y) || monsterAt(x,y) || hazards.has(k) || traps.has(k) ||
      (player.x===x && player.y===y)) return false;
  if (DIRS.some(([dx,dy])=>hazards.has(idx(x+dx,y+dy)))) return false;
  const walkable=n=>!wallTile(map[n]) && map[n]!==MERCHANT && map[n]!==FOUNTAIN && map[n]!==SITE && !hazards.has(n);
  // A replacement path for all walkable neighbors proves the tile isn't a bottleneck.
  const sides=[1,-1,W,-W],near=sides.map(d=>k+d).filter(walkable);
  if (!near.length || sides.some(d=>map[k+d]===CRACKED_WALL)) return false;
  for (const d of sides) {
    const t=map[k+d];
    if ([SITE,MERCHANT,FOUNTAIN].includes(t) && !sides.some(b=>k+d+b!==k && walkable(k+d+b))) return false;
  }
  const reached=new Set([near[0]]);
  for (const n of reached) {
    if (near.every(t=>reached.has(t))) return true;
    for (const d of sides) if (n+d!==k && walkable(n+d)) reached.add(n+d);
  }
  return false;
}

// Only cut through solid rock. Leave both the unopened vault and the
// guardian arena intact. The tunnel doesn't exist until the puzzle is solved.
function passageFrom(k) {
  const crack=map.indexOf(CRACKED_WALL),arena=floorBoss()?.arena;
  for (const step of [1,-1,W,-W]) {
    const path=[];
    for (let n=k+step;path.length<=6;n+=step) {
      const x=n%W,y=n/W|0;
      if (x<=0 || x>=W-1 || y<=0 || y>=H-1 || (arena && inRoom(arena,x,y))) break;
      if (map[n]===FLOOR && path.length && !hazards.has(n) && !traps.has(n)) return path;
      if (map[n]!==WALL || (crack>=0 && Math.max(Math.abs(x-crack%W),Math.abs(y-(crack/W|0)))<=5)) break;
      path.push(n);
    }
  }
}
function placeSite(kind,roomsToTry) {
  for (const room of roomsToTry) {
    const spots=[];
    for (let x=room.x;x<room.x+room.w;x++) for (let y=room.y;y<room.y+room.h;y++) {
      const k=idx(x,y);
      if (![1,-1,W,-W].some(d=>map[k+d]===WALL)) continue;
      const tunnel=kind==='puzzle'?passageFrom(k):null;
      if (kind==='puzzle' && !tunnel) continue;
      if (safeSite(k)) spots.push({k,kind,room:rooms.indexOf(room),tunnel});
    }
    if (!spots.length) continue;
    const site=pick(spots);
    if (kind==='shrine') site.fate=R(1,3)===1?'curse':'blessing';
    if (kind==='puzzle') {
      const pool=[...RUNES];
      site.order=[];
      while (pool.length) site.order.push(pool.splice(R(0,pool.length-1),1)[0]);
      // Insert the fourth seal without advancing the seeded loot stream.
      if(depth>3){
        site.order.splice((site.k+depth)%4,0,'Star');
        site.entry=[];
        site.pattern=chooseSealPattern(site.k);
        // The hero carries the last pattern past skipped, solved and absent Halls.
        player.lastSealPattern=site.pattern;
      } else site.progress=0;
    }
    map[site.k]=SITE;
    dungeon.sites.push(site);
    return site;
  }
}

function populateDungeon(others) {
  dungeon=freshDungeon();
  activeSite=null;
  const candidates=[...others];
  function place(kind,pool) {
    const s=placeSite(kind,pool);
    if (s && candidates.includes(rooms[s.room])) candidates.splice(candidates.indexOf(rooms[s.room]),1);
  }
  if (depth%2) place('shrine',depth===1?[rooms[0],...candidates]:candidates);
  if (depth%3!==0) place('puzzle',candidates);
  if (depth%2===0) place('rescue',candidates);
  if ([2,5,8,10,12,15,18,21,24].includes(depth)) place('duel',candidates);
  const regular=monsters.filter(m=>!m.boss);
  for (let i=0;i<(depth>=5?2:1) && regular.length;i++) {
    makeElite(regular.splice(R(0,regular.length-1),1)[0],pick(Object.keys(ELITES)));
  }
  if (depth===1 || gameRandom()<.45) {
    for (let i=0;i<8;i++) {
      const p=freeIn(pick(others));
      if (!p || traps.has(idx(p.x,p.y)) || hazards.has(idx(p.x,p.y))) continue;
      spawn('treasure',p.x,p.y);
      break;
    }
  }
  if (depth>=2 && (depth===2 || gameRandom()<.38)) {
    const chests=items.filter(it=>map[idx(it.x,it.y)]===CHEST && others.some(r=>inRoom(r,it.x,it.y)));
    if (chests.length) {
      const it=pick(chests);
      dungeon.mimic=idx(it.x,it.y);
    }
  }
  dungeon.event={room:rooms.indexOf(pick(candidates.length?candidates:others)),kind:pick(EVENTS)};
}

function enterEvent() {
  const event=dungeon.event;
  if (!event || !inRoom(rooms[event.room],player.x,player.y)) return;
  dungeon.event=null;
  travel=[];
  if (event.kind==='swarm') {
    const options=DIRS.map(([a,b])=>[player.x+a,player.y+b]).filter(([x,y])=>
      canStep(player.x,player.y,x-player.x,y-player.y) && map[idx(x,y)]===FLOOR &&
      !monsterAt(x,y) && !hazards.has(idx(x,y)) && !traps.has(idx(x,y)));
    if (options.length>=3) {
      for (const [x,y] of options.slice(0,2)) spawn('bat',x,y).stunned=true;
      addMsg('The ceiling stirs! Two bats drop beside you.','#ffa686');
      sfx('warning');
      return;
    }
  }
  if (event.kind==='spring') {
    player.poison=0;
    restoreHealth(8);
    player.readyTurn=player.skillReady=0;
    spoil(player,'Healed · Powers ready',0,null,'#85ffcd');
    addMsg('A warm wind heals you and readies both powers.','#85ffcd');
  } else {
    player.scrollTele++;
    spoil(player,['Lost pack found','+1 Scroll of Teleport'],0,'scrollTele','#ffce7c');
    addMsg('A lost pack holds a Scroll of Teleport.','#ffce7c');
  }
  sfx('spring');
  burst(player.x,player.y,'#85ffcd',12);
}

function visitSite(k) {
  const site=siteAt(k);
  if (site) {activeSite=site;openMenu('site');}
  return false;
}
function chooseSite(site,choice) {
  if (state!=='play' || menu!=='site' || !site || site!==activeSite || siteAt(site.k)!==site) return false;
  const {k,kind}=site,x=k%W,y=k/W|0;
  if (map[k]!==SITE || Math.max(Math.abs(x-player.x),Math.abs(y-player.y))!==1 ||
      !canStep(player.x,player.y,x-player.x,y-player.y,true)) return false;
  let cue='spring',message;
  if (kind==='puzzle') {
    const deep=site.order.length===4,entry=sealEntry(site);
    if(deep && choice==='undo' && entry.length){
      entry.pop();
      checkpoint();
      return 'Last seal removed.';
    }
    if (!site.order.includes(choice) || entry.includes(choice)) return false;
    entry.push(choice);
    // The introduction checks each press. Later halls judge the whole
    // sequence together so the first three presses reveal no answers.
    const complete=entry.length===site.order.length;
    if ((!deep || complete) && entry.some((id,i)=>id!==site.order[i])) {
      if(deep)site.entry=[];
      else site.progress=0;
      sfx('miss');checkpoint();
      return 'The seals reset. Try another order.';
    }
    if (!complete) {
      if(!deep)site.progress=entry.length;
      sfx('socket');checkpoint();
      return deep ? entry.join(' → ') : 'The seal lights up.';
    }
    map=map.slice();
    for (const n of site.tunnel) {map[n]=FLOOR;torches.delete(n);}
    const gem=pick(Object.keys(GEMS));
    player.gems[gem]++;
    cue='seal';
    recordLore('puzzle');
    spoil({x,y},['Secret passage opened!','+1 '+GEMS[gem].name],0,gem,GEMS[gem].color);
    message='Secret passage opened! +1 '+GEMS[gem].name+'.';
  } else if (choice!==kind) return false;
  else if (kind==='rescue') {
    if (!player.potions) return false;
    player.potions--;
    const before=purse();
    awardEmbers(2);
    gainTimber(1);recordLore('scout');advanceQuest('aid');
    player.scrollMap++;
    const paid=payout(before);
    spoil({x,y},['Scout rescued!',paid.text,'+1 Scroll of Mapping'],0,[...paid.icons,'scrollMap'],SITES.rescue.color);
    cue='gold';
    message='Scout rescued! +2 Embers and a Scroll of Mapping.';
  } else if (kind==='shrine') {
    dungeon.aura=site.fate;
    const cursed=site.fate==='curse';
    if(cursed){
      player.poison=0;
      restoreHealth(player.maxhp);
    }
    message=cursed?'Health restored. Cursed! +2 melee damage taken this floor.':'Blessed! +2 ATK and +1 DEF this floor.';
    spoil({x,y},cursed?['Health restored','Cursed: +2 melee damage taken']:['Blessed this floor','+2 ATK · +1 DEF'],0,
      cursed?'heart':['weapon','armor'],cursed?'#ff7298':SITES.shrine.color);
    cue=cursed?'curse':'blessing';
  } else if (kind==='duel') {
    const m=spawn('sentinel',x,y);
    m.arena=rooms[site.room];
    m.stunned=true;
    cue='arrival';
    message='The Sentinel awakens! Win a potion and Epic or better gear.';
  }
  map[k]=FLOOR;
  dungeon.sites.splice(dungeon.sites.indexOf(site),1);
  closeMenu();
  sfx(cue);
  const color=cue==='curse'?'#ff7298':SITES[kind].color;
  burst(x,y,color,18);addMsg(message,color);
  endTurn();
  return true;
}

function revealMimic(k,loot) {
  dungeon.mimic=null;
  items.splice(items.indexOf(loot),1);
  map[k]=EMPTY_CHEST;
  const m=spawn('mimic',loot.x,loot.y);
  m.hoard=loot;
  m.stunned=true;
  travel=[];
  burst(m.x,m.y,'#ff875a',14);
  sfx('mimic');
  addMsg('Teeth! Defeat the Mimic to claim the chest.','#ff9577');
}

function flee(m) {
  if (!m.aware && m.escape===undefined) return;
  if (m.escape===undefined) {
    m.escape=7;
    travel=[];sfx('gold');
    addMsg('Treasure Goblin! Catch it before it vanishes.','#ffdc73');
    floatT(m.x,m.y,'Catch it!','#ffdc73','status');
  }
  if (!--m.escape) {
    monsters.splice(monsters.indexOf(m),1);
    burst(m.x,m.y,'#ffd269',12);
    addMsg('The Treasure Goblin slipped away.','#ffdf94');
    floatT(m.x,m.y,'Got away!','#ffdf94','status');
    return;
  }
  // Pause to juggle the bag every other turn so melee heroes can catch up.
  if (m.escape%2) return;
  let best=dist[idx(m.x,m.y)],dest;
  for (const [a,b] of DIRS) {
    const x=m.x+a,y=m.y+b,k=idx(x,y);
    if (dist[k]<=best || !canStep(m.x,m.y,a,b) || monsterAt(x,y) || hazards.has(k) || traps.has(k)) continue;
    best=dist[k];dest={x,y};
  }
  if (dest) Object.assign(m,dest);
}

// Name and picture for the contents a Mimic was guarding.
const HOARD_NAMES={potion:'Healing potion',scrollMap:'Scroll of Mapping',scrollTele:'Scroll of Teleport',folio:'Lost page'};
function hoardLabel(it) {
  if (isGear(it)) return {name:itemName(it),icon:gearArt(it),color:quality(it).color};
  if (isGem(it.kind)) return {name:GEMS[it.kind].name,icon:it.kind,color:GEMS[it.kind].color};
  return {name:HOARD_NAMES[it.kind],icon:it.kind};
}
function specialReward(m) {
  if (m.type==='mimic') {
    const it=m.hoard,shown=floats.length,shows=spoils.length;
    let gold=5*depth;
    if (it) {
      items.push(it);
      pickup(it);
      spoils.length=Math.min(spoils.length,shows);
    }
    player.gold+=gold;
    if (it?.kind==='gold') {
      // Show one total instead of a separate number for the chest.
      gold+=it.amt;
      floats.length=shown;
    }
    const loot=it && it.kind!=='gold' ? hoardLabel(it) : null;
    spoil(m,'+'+gold+' gold'+(loot?.name?' · '+loot.name:''),12,loot?.icon,loot?.color);
    sfx('gold');
    addMsg('Mimic defeated! +'+5*depth+' gold.','#ffdc73');
    dropUnique(rollUnique(Object.keys(UNIQUES),UNIQUE_ODDS.hoard),m);
  } else if (m.type==='treasure') {
    const gem=pick(Object.keys(GEMS));
    player.gems[gem]++;
    player.gold+=12*depth;
    jackpot={x:m.x,y:m.y,gold:12*depth,gem,start:performance.now()};
    shake=6;sfx('jackpot');
    addMsg('Caught! +'+12*depth+' gold and '+(gem==='emerald'?'an ':'a ')+GEMS[gem].name+'.','#ffdc73');
    dropUnique(rollUnique(Object.keys(UNIQUES),UNIQUE_ODDS.hoard),m);
  } else if (m.type==='sentinel') {
    player.potions++;
    spoil(m,'+1 potion',0,'potion','#ff8a9a');
    addMsg('Sentinel defeated! +1 healing potion.','#8cf1c3');
    collectGear(makeGear(pick(['weapon','armor']),true,false,3));
    sfx('rare');
  } else if (m.elite) {
    player.gold+=3*depth;
    spoil(m,'+'+3*depth+' gold',6,null,ELITES[m.elite].color);
    sfx('gold');
    addMsg('Elite defeated! +'+3*depth+' gold.','#ffdc73');
  } else return false;
  return true;
}

function validDungeon(d) {
  const data=d.dungeon;
  const last=d.player.lastSealPattern;
  if (last!==undefined && (d.depth<4 || !known(SEAL_PATTERNS,last) ||
      (d.depth<11 && SEAL_PATTERNS[last].length!==3))) return false;
  const count=d.map.filter(t=>t===SITE).length;
  if (data===undefined) return count===0; // Phase 8 or earlier
  if (data?.refreshed !== undefined && (data.refreshed !== true || d.depth < 11 || d.player.journey)) return false;
  const room=n=>validCount(n,d.rooms.length-1);
  if (!data || ![null,'blessing','curse'].includes(data.aura) ||
      (data.event!==null && (!room(data.event?.room) || !EVENTS.includes(data.event.kind))) ||
      (data.mimic!==null && (!validCount(data.mimic,W*H-1) || d.map[data.mimic]!==CHEST ||
        !d.items.some(it=>idx(it.x,it.y)===data.mimic && it.kind!=='amulet')))) return false;
  if (!Array.isArray(data.sites) || count!==data.sites.length || count>4 ||
      new Set(data.sites.map(s=>s?.k)).size!==count) return false;
  return data.sites.every(s=>{
    if (!known(SITES,s?.kind) || !room(s.room) || !validCount(s.k,W*H-1) || d.map[s.k]!==SITE ||
        !inRoom(d.rooms[s.room],s.k%W,s.k/W|0)) return false;
    if (s.kind==='shrine') return ['blessing','curse'].includes(s.fate);
    if (s.kind!=='puzzle') return true;
    if (!Array.isArray(s.order)) return false;
    const runes=d.depth>3 && s.order.length===4 ? DEEP_RUNES : RUNES;
    if (s.pattern!==undefined && (runes!==DEEP_RUNES || s.pattern!==last ||
        SEAL_PATTERNS[s.pattern].length!==(d.depth>=11?4:3))) return false;
    if (runes===DEEP_RUNES) {
      if(!Array.isArray(s.entry) || s.entry.length>3 || new Set(s.entry).size!==s.entry.length ||
          !s.entry.every(id=>runes.includes(id)))return false;
    } else if(!validCount(s.progress,2))return false;
    if (s.order.length!==runes.length ||
        !runes.every(id=>s.order.includes(id)) || !Array.isArray(s.tunnel) || !s.tunnel.length || s.tunnel.length>6) return false;
    const step=s.tunnel[0]-s.k;
    return [1,-1,W,-W].includes(step) && s.tunnel.every((k,i)=>k===s.k+step*(i+1) &&
      k%W>0 && k%W<W-1 && k>W && k<W*(H-1) && d.map[k]===WALL);
  });
}
