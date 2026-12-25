'use strict';

// Write the dungeon and its rewards together so a reload can't replay a kill.
const SLOT_KEY='emberfall_slot_', ACTIVE_KEY='emberfall_active', HISTORY_LIMIT=20;
const validCount = (n,max=999999999) => Number.isSafeInteger(n) && n>=0 && n<=max;
const known = (table,key) => typeof key==='string' && Object.hasOwn(table,key);
const listOf = (xs,check) => Array.isArray(xs) && xs.every(check);
function freshProfile(index=0) {
  return {version:2, campaign:MAXD, trials:freshTrials(), challenge:null, town:freshTown(), name:'Player '+(index+1), difficulty:'normal', embers:0, earned:0, kills:0, best:0,
    last:'knight', feats:[], upgrades:{heart:0,purse:0,map:0,flask:0}, wins:{knight:0,rogue:0,mage:0},
    modeWins:{normal:0,hard:0,nightmare:0}, deaths:0, retired:0, history:[], uniques:[], run:null};
}
// Older history entries only have a total. Keep those totals intact.
function validRewards(h) {
  if (h.rewards===undefined) return true;
  const r=h.rewards;
  return ['timber','repeat','feats','daily'].every(k=>validCount(r?.[k])) &&
    r.repeat+r.feats+r.daily===h.earned && r.feats%FEAT_EMBERS===0 &&
    (!r.daily || (h.journey==='daily' && h.result==='win' && r.daily===3));
}
function validRun(d) {
  const size=W*H, tile=n=>validCount(n,size-1);
  const point=o=>validCount(o?.x,W-1) && validCount(o.y,H-1);
  const goods=o=>o && (validEquipment(o) || known(supplies,o.kind) || known(GEMS,o.kind));
  const alive=o=>point(o) && validCount(o.maxhp) && validCount(o.hp,o.maxhp) && o.hp>0;
  const p=d?.player;
  return d?.state==='play' && validCount(d.depth,MAXD) && d.depth>0 && validCount(d.turn) && validCount(d.summons)
    && alive(p) && validTrialRun(d) && validStory(d) && (p.amulet===undefined || (p.amulet===true && d.depth>=10))
    && validSkills(p) && validLoot(p) && !p.victory && known(HEROES,p.hero) && known(MODES,p.difficulty)
    && ['earned','kills','readyTurn','baseAtk','baseDef','lvl','xp','next','critBonus','drain','gold','potions',
      'scrollMap','scrollTele','poison','regen'].every(k=>validCount(p[k])) && p.lvl>0 && p.next>0
    && validEquipment({kind:'weapon',tier:p.wpn,rarity:p.wpnRarity,unique:p.wpnMods?.unique}) && validEquipment({kind:'armor',tier:p.arm,rarity:p.armRarity,unique:p.armMods?.unique})
    && (p.companion==null || known(COMPANIONS,p.companion)) && (p.timber===undefined || validCount(p.timber))
    && listOf(p.pack,o=>validEquipment(o) && validCount(o.found,MAXD) && o.found>0)
    && listOf(p.choices,c=>validCount(c?.level) && ['vigor','precision','drain'].includes(c.extra))
    && p.dailyBonus===undefined && (!p.newFeats || (listOf(p.newFeats,id=>known(FEATS,id))
      && p.newFeats.length*FEAT_EMBERS<=p.earned))
    && d.map?.length===size && listOf(d.map,n=>validCount(n,SITE))
    && d.seen?.length===size && listOf(d.seen,n=>validCount(n,1))
    && ['torches','traps','trapFound','hazards'].every(k=>listOf(d[k],tile))
    && listOf(d.rooms,r=>point(r) && validCount(r.w,W-r.x) && validCount(r.h,H-r.y)) && d.rooms.length>0
    && listOf(d.monsters,m=>alive(m) && validEffects(m) && known(MON,m.type) && ['atk','def','xp'].every(k=>validCount(m[k]))
      && (m.elite===undefined || (known(ELITES,m.elite) && !MON[m.type].special && !m.boss))
      && (m.escape===undefined || (m.type==='treasure' && validCount(m.escape,6) && m.escape>0))
      && (m.hoard===undefined || (m.type==='mimic' && (goods(m.hoard) ||
          (m.hoard?.kind==='gold' && validCount(m.hoard.amt)))))
      && (!m.cast || (MON[m.type].skill && listOf(m.cast,tile))))
    && listOf(d.items,o=>point(o) && (goods(o) || (o.kind==='amulet' && d.depth===10) ||
      (o.kind==='folio' && hasFolio(d.depth,p)) || (o.kind==='dawn' && d.depth===MAXD) || (o.kind==='gold' && validCount(o.amt))))
    && validDungeon(d)
    && listOf(d.stock,o=>goods(o) && validCount(o.left) && validCount(o.price));
}
function parseProfile(raw,index=0) {
  const data=JSON.parse(raw), out=freshProfile(index);
  if (![1,2].includes(data?.version) || !validCount(data.embers) || !validCount(data.kills) ||
      !validCount(data.best,MAXD+1) || !known(HEROES,data.last) ||
      !listOf(data.feats,id=>known(FEATS,id)) || data.feats.length>Object.keys(FEATS).length) throw Error('Invalid profile');
  Object.assign(out,{best:data.best,last:data.last,kills:data.kills,embers:data.embers,feats:[...new Set(data.feats)]});
  // Older profiles stored 11 as a victory marker for the ten-floor game.
  if (data.campaign===undefined && out.best===11) out.best=10;
  out.earned=out.embers;
  for (const key of Object.keys(LEGACY)) {
    if (!validCount(data.upgrades?.[key],LEGACY[key].prices.length)) throw Error('Invalid upgrade');
    out.upgrades[key]=data.upgrades[key];
    out.earned+=LEGACY[key].prices.slice(0,out.upgrades[key]).reduce((sum,n)=>sum+n,0);
  }
  for (const key of Object.keys(HEROES)) {
    if (!validCount(data.wins?.[key])) throw Error('Invalid win count');
    out.wins[key]=data.wins[key];
    out.modeWins.normal+=out.wins[key];
  }
  if (data.version===1) return out;
  if (data.trials!==undefined) {
    if (!validTrials(data.trials,out.feats)) throw Error('Invalid trophies');
    out.trials=data.trials;
  }
  if (data.challenge!==undefined && data.challenge!==null) {
    if (!validRun(data.challenge) || !data.challenge.player.journey ||
        (data.challenge.player.journey==='plus' && !out.feats.includes('dawn'))) throw Error('Invalid challenge');
    out.challenge=data.challenge;
  }
  if (data.uniques!==undefined) {
    if (!listOf(data.uniques,id=>known(UNIQUES,id))) throw Error('Invalid collection');
    out.uniques=[...new Set(data.uniques)];
  }
  if (data.town!==undefined) {
    if (!validTown(data.town)) throw Error('Invalid village');
    out.town=data.town;
  }
  if (typeof data.name!=='string' || !data.name.trim() || data.name.length>18 || !known(MODES,data.difficulty)
      || !['deaths','retired','earned'].every(k=>validCount(data[k]))
      || !listOf(data.history,h=>known(HEROES,h?.hero) && known(MODES,h.difficulty)
        && (h.path==null || (known(PATHS,h.path) && PATHS[h.path].hero===h.hero))
        && (h.journey===undefined || (known(TRIALS,h.journey) && validCount(h.floor) && h.floor>0))
        && (h.journey==='daily' ? validDay(h.day) : h.day===undefined)
        && ['win','dead','retired'].includes(h.result) && validCount(h.depth,MAXD) && h.depth>0
        && ['turn','kills','level','earned'].every(k=>validCount(h[k])) && validRewards(h) && validCount(h.date,8640000000000000))
      || data.history.length>HISTORY_LIMIT || (data.run!==null && (!validRun(data.run) || data.run.player.journey))) throw Error('Invalid save');
  if (data.run && data.run.player.trinkets===undefined) Object.assign(data.run.player,freshLoot());
  if (data.run && data.run.player.path===undefined) Object.assign(data.run.player,freshSkills());
  for (const key of Object.keys(MODES)) {
    if (!validCount(data.modeWins?.[key])) throw Error('Invalid difficulty record');
    out.modeWins[key]=data.modeWins[key];
  }
  for (const key of ['name','difficulty','deaths','retired','earned','history','run']) out[key]=data[key];
  return out;
}

// A collection carries the same profile objects as the original single
// export. Validate every slot before offering any of them for restore.
const BACKUP_KIND='emberfall-profiles';
function profileBackup() {
  return JSON.stringify({kind:BACKUP_KIND,version:1,activeSlot,profiles:slots.map(s=>s.data)});
}
function readBackup(raw) {
  const data=JSON.parse(raw);
  if(data?.kind===undefined)return {profiles:[parseProfile(raw,activeSlot)],activeSlot:0};
  if(data.kind!==BACKUP_KIND || data.version!==1 || !Array.isArray(data.profiles) ||
      data.profiles.length!==slots.length || !validCount(data.activeSlot,slots.length-1))
    throw Error('Invalid backup');
  return {activeSlot:data.activeSlot,profiles:data.profiles.map((item,i)=>parseProfile(JSON.stringify(item),i))};
}

// Restore a single destination per confirmation. A rejected storage write
// leaves the live profile intact. Temporary play requires a separate choice.
function restoreProfile(index,incoming,temporary=false) {
  if(state==='play' || !validCount(index,slots.length-1))return false;
  const data=parseProfile(JSON.stringify(incoming),index);
  if(!temporary){
    try { localStorage.setItem(SLOT_KEY+index,JSON.stringify(data)); }
    catch { return false; }
  }
  slots[index]={data,writable:!temporary};
  selectSlot(index);
  return true;
}

function readSlot(index) {
  const data=freshProfile(index);
  if (index===0) data.best=clamp(best,0,10);
  try {
    const saved=localStorage.getItem(SLOT_KEY+index) ?? (index===0 && localStorage.getItem('emberfall_profile_v1'));
    return {data:saved ? parseProfile(saved,index) : data,writable:true};
  } catch { return {data,writable:false}; }
}
const slots=[0,1,2].map(readSlot);
let activeSlot=0;
try {
  const last=Number(localStorage.getItem(ACTIVE_KEY));
  if (validCount(last,slots.length-1)) activeSlot=last;
} catch {}
let profile=slots[activeSlot].data, canSave=slots[activeSlot].writable;
best=profile.best;

function selectSlot(index) {
  if (state==='play' || !validCount(index,slots.length-1)) return;
  activeSlot=index;
  profile=slots[index].data;
  canSave=slots[index].writable;
  best=profile.best;
  player=null;
  state='title';
  try { localStorage.setItem(ACTIVE_KEY,String(index)); } catch {}
}
function saveProfile() {
  best=profile.best;
  slots[activeSlot].data=profile;
  if (!canSave) return;
  try { localStorage.setItem(SLOT_KEY+activeSlot,JSON.stringify(profile)); }
  catch { slots[activeSlot].writable=canSave=false; }
}

// Saves require plain, independent arrays. Both grids have a known size,
// so copy by index without expanding a typed-array iterator per checkpoint.
function snapshotGrid(grid) {
  const copy=new Array(grid.length);
  for(let i=0;i<grid.length;i++)copy[i]=grid[i];
  return copy;
}
function captureRun() {
  return {state,depth,turn,summons,player,dungeon,map:snapshotGrid(map),seen:snapshotGrid(seen),torches:[...torches],
    hazards:[...hazards],hazardSeen,traps:[...traps],trapFound:[...trapFound],monsters,items,rooms,stock};
}
function checkpoint(force=false) {
  if (state!=='play' || (!canSave && !force)) return;
  profile[saveKey(player)]=captureRun();
  saveProfile();
}
function restoreRun(d) {
  depth=d.depth; turn=d.turn; summons=d.summons; player=d.player; rooms=d.rooms;
  if (player.trinkets===undefined) Object.assign(player,freshLoot());
  map=Uint8Array.from(d.map); seen=Uint8Array.from(d.seen); vis=new Uint8Array(W*H);
  torches=new Set(d.torches); traps=new Set(d.traps); trapFound=new Set(d.trapFound);
  hazards=new Set(d.hazards); hazardSeen=!!d.hazardSeen;
  dungeon=d.dungeon ?? freshDungeon(); activeSite=null;
  monsters=d.monsters; items=d.items; stock=d.stock;
  for (const actor of [player,...monsters]) {
    actor.rx=actor.x; actor.ry=actor.y; actor.flash=actor.bt=0;
  }
  state='play'; travel=[]; log=[]; parts=[]; floats=[]; featNotices=[];
  gearNotice=bossIntro=powerEffect=meleeEffect=null; shake=0; help=false; facing=1;
  resumeStory();
  closeMenu();
  if (player.choices.length) openMenu('level');
  else if (player.storyPage!==undefined) openMenu('story');
  heroStep=stairReveal=fallen=jackpot=discovery=null; spoils=[];
  openings.clear(); computeFOV(); computeDist();
  addMsg('Run restored.','#94e8d5');
  if(player.journey==='daily')addMsg(dailySummary(),'#72f7d4');
  if (storyRun(player) && !menu) addMsg(campaignGoal(),'#ffd24a');
}
function finishRun(result,run) {
  const p=run.player;
  if (result==='dead') profile.deaths++;
  if (result==='retired') profile.retired++;
  profile.history.unshift({result,hero:p.hero,path:p.path,difficulty:p.difficulty,depth:run.depth,turn:run.turn,
    ...(p.journey?{journey:p.journey,floor:floorNumber(p,run.depth),day:p.day}:{}),
    level:p.lvl,kills:p.kills,earned:p.earned,rewards:runRewards(p),date:Date.now()});
  profile.history=profile.history.slice(0,HISTORY_LIMIT);
  profile[saveKey(p)]=null;
  saveProfile();
}
