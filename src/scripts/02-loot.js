'use strict';

// 'amulet' is reserved for the quest item. A wearable amulet is a pendant.
const ACCESSORIES = {
  helmet: {name:'Helmet',stat:'crit'},
  gloves: {name:'Gloves',stat:'impact'},
  boots: {name:'Boots',stat:'dodge'},
  ring: {name:'Ring',stat:'fortune'},
  pendant: {name:'Amulet',stat:'healing'}
};
const SLOTS = {weapon:'Weapon',armor:'Armor',helmet:'Helmet',gloves:'Gloves',boots:'Boots',ring:'Ring',pendant:'Amulet'};
const BONUS = {
  crit:'% critical chance', impact:' critical damage', dodge:'% melee dodge', fortune:'% gold',
  healing:' potion HP', skill:' class power damage', ward:' charged attack resist',
  attack:' ATK', defense:' DEF', drain:' HP per kill'
};
const SETS = {
  cinder:{name:'Cinder',color:'#ff9958',two:{impact:3},three:{attack:1}},
  grove:{name:'Wildwood',color:'#7eefab',two:{healing:4},three:{drain:1}},
  prism:{name:'Prism',color:'#91cfff',two:{dodge:4},three:{defense:1}}
};
const AFFIXES = {
  keen:{name:'Keen',bonus:{crit:2}},
  cruel:{name:'Cruel',bonus:{impact:2}},
  nimble:{name:'Nimble',bonus:{dodge:1}},
  gilded:{name:'Gilded',bonus:{fortune:10}},
  blessed:{name:'Blessed',bonus:{healing:2}},
  attuned:{name:'Attuned',bonus:{skill:1}}
};
const GEMS = {
  ruby:{name:'Ruby',color:'#ff7881',bonus:{impact:3}},
  sapphire:{name:'Sapphire',color:'#79c9ff',bonus:{ward:1}},
  emerald:{name:'Emerald',color:'#70f6b5',bonus:{crit:3}}
};
const LEGENDS = {
  knight:{name:'Oathcleaver',text:'Shield Bash heals 2 HP per cast.'},
  rogue:{name:'Widow’s Bite',text:'Ambush makes survivors bleed for 3 damage on each of 3 turns.'},
  mage:{name:'Stormcaller',text:'Arc Bolt recharges 2 turns sooner.'},
  armor:{name:'Ironroot',text:'Halves melee damage while at or below 30% HP.'},
  helmet:{name:'Daybreak Crown',text:'Charged attacks cannot deal more than 6 damage.'},
  gloves:{name:'Coalgrip',text:'Melee crits ignite the target for 3 damage on each of 3 turns.'},
  boots:{name:'Ashwalkers',text:'Lava vents and floor spikes deal no damage.'},
  ring:{name:'Reaper’s Coil',text:'Each kill reduces both power cooldowns by 1 turn.'},
  pendant:{name:'Heart of Dawn',text:'Drinking a potion readies both powers.'}
};
// Below the Lich, campaign Legendaries take on the character of their region.
// They keep the class power above and add a bonus that grows with depth.
const RELICS = {
  bells:{name:'Tidebound',power:1,bonus:{ward:1,healing:4}},
  brass:{name:'Foundry',power:1,bonus:{impact:5}},
  orchard:{name:'Moonlit',power:1,bonus:{drain:1}},
  stars:{name:'Starlit',power:2,bonus:{skill:2}},
  sun:{name:'Dawnlit',power:2,bonus:{crit:4,ward:1}}
};
// Uniques change how a power or a fight works. They trade the Legendary power
// of their slot for their own. A path's unique sleeps on every other path.
const UNIQUES = {
  dawnwall:{name:'Dawnwall',kind:'armor',path:'paladin',tag:'Judgment strikes every foe in range',
    text:'Judgment strikes every foe in range instead of one.'},
  redledger:{name:'Red Ledger',kind:'weapon',path:'berserker',tag:'Use Rend early by paying HP',
    text:'Rend heals 4 HP per foe hit. Use it while it recharges for 8% of your maximum HP.'},
  secondshadow:{name:'Second Shadow',kind:'boots',path:'assassin',tag:'Ambush kills give a free turn',
    text:'Killing with Ambush gives you a free turn.'},
  splitstring:{name:'Splitstring',kind:'gloves',path:'ranger',tag:'Pinning Shot pierces the whole line',
    text:'Pinning Shot strikes and stuns every foe in its line.'},
  cinderheart:{name:'Cinderheart',kind:'pendant',path:'pyro',tag:'Burning foes explode when they die',
    text:'Burning foes explode when they die, hurting and igniting everything beside them.'},
  winterglass:{name:'Winterglass',kind:'weapon',path:'frost',tag:'Slain frozen foes freeze their neighbors',
    text:'Killing a frozen foe freezes everything beside it.'},
  glasscrown:{name:'Glass Crown',kind:'helmet',tag:'Crits hit twice as hard. So do your mistakes',
    text:'+10% critical chance, and melee crits deal double damage. Enemies deal 20% more to you.'},
  debtorsband:{name:'Debtor’s Band',kind:'ring',tag:'Gold pays for half of every enemy hit',
    text:'Gold pays for half of every enemy hit. Each point costs gold equal to the depth.'},
  stillwater:{name:'Stillwater Boots',kind:'boots',tag:'Wait a turn, then land a sure crit',
    text:'After you wait a turn, your next melee attack always hits and crits.'}
};
// Each guardian favors a few, so a missing piece can be hunted.
const GUARDIAN_UNIQUES = {
  drake:['splitstring','cinderheart','stillwater'],
  lich:['redledger','winterglass','glasscrown'],
  leviathan:['dawnwall','secondshadow','debtorsband'],
  colossus:['dawnwall','redledger','stillwater'],
  stag:['secondshadow','splitstring','glasscrown'],
  oracle:['cinderheart','winterglass','debtorsband'],
  eclipse:Object.keys(UNIQUES)
};
const UNIQUE_ODDS = {guardian:.3,hoard:.06};
const uniqueOf = it => UNIQUES[it?.unique];
const unique = id => {
  const u=UNIQUES[id];
  return equipped(u.kind)?.unique===id && (!u.path || u.path===player.path);
};
// Uniques wake further on the way down, so an early find stays worth wearing.
const uniqueGrowth = it => it.unique && state==='play' && fullCampaign() ? (depth>=14)+(depth>=20) : 0;
function makeUnique(id) {
  const {kind}=UNIQUES[id];
  const tier=isAccessory(kind) ? 1 : (kind==='weapon'?WEAPONS:ARMORS).length-1;
  return {kind,tier,rarity:5,unique:id,...rollMods(kind,5)};
}
// Never repeat one the hero already carries or has left on this floor.
function rollUnique(pool,chance) {
  if (!fullCampaign() || depth<5) return null;
  const held=[...Object.keys(SLOTS).map(equipped),...player.pack,...items].map(it=>it?.unique);
  const open=pool.filter(id=>!held.includes(id) && (!UNIQUES[id].path || UNIQUES[id].path===player.path));
  return open.length && gameRandom()<chance ? makeUnique(pick(open)) : null;
}
function dropUnique(it,at) {
  if (!it) return false;
  const pos=itemAt(at.x,at.y) ? freeIn(at.arena || rooms.find(r=>inRoom(r,at.x,at.y)) || rooms.at(-1)) : {x:at.x,y:at.y};
  if (!pos) { collectGear(it); return true; }
  items.push({...it,...pos,seen:true});
  spoil(pos,'Unique · '+itemName(it),0,null,quality(it).color);
  Object.assign(spoils.at(-1),{vivid:true,time:3200});
  sfx('unique');
  addMsg(itemName(it)+' dropped!',quality(it).color);
  return true;
}
const bloodPrice = () => Math.ceil(player.maxhp*.08);
// Glass Crown and Debtor's Band settle an enemy hit. Returns the health lost.
function settleHit(dmg) {
  if (unique('glasscrown')) dmg=Math.ceil(dmg*1.2);
  if (!unique('debtorsband')) return dmg;
  const paid=Math.min(Math.floor(dmg/2),Math.floor(player.gold/depth));
  if (paid) {
    player.gold-=paid*depth;
    floatT(player.x,player.y,'−'+paid*depth+'g','#ffd56b','status');
  }
  return dmg-paid;
}
// A dying foe passes its burn or its ice to everything beside it.
function uniqueDeath(m) {
  const blaze=m.effects?.burn && unique('cinderheart'), shatter=m.effects?.freeze && unique('winterglass');
  if (!blaze && !shatter) return;
  const color=pathOf().color;
  burst(m.x,m.y,color,24);
  sfx(player.path);
  for (const other of monsters.filter(o=>Math.max(Math.abs(o.x-m.x),Math.abs(o.y-m.y))===1 && !wallTile(map[idx(o.x,o.y)]))) {
    if (other.hp<=0 || !monsters.includes(other)) continue;
    if (shatter) { inflict(other,'freeze',other.boss?1:2); continue; }
    const dmg=3+Math.floor(depth/3);
    other.hp-=dmg; other.flash=1;
    floatT(other.x,other.y,String(dmg),color);
    if (other.hp<=0) kill(other);
    else inflict(other,'burn',3,2+player.active);
  }
}
function waitTurn() {
  if (unique('stillwater') && !player.focus) {
    player.focus=true;
    floatT(player.x,player.y,'Focused','#9defff','status');
  }
  return true;
}
const relicOf = it => RELICS[it?.relic];
const regionalRelic = rarity => rarity===4 && fullCampaign() && depth>=11 && depth<=MAXD ? {relic:realm().track} : {};
const isAccessory = kind => Object.hasOwn(ACCESSORIES,kind);
const isGem = kind => Object.hasOwn(GEMS,kind);
const legendOf = (it,hero=player.hero) => it?.rarity===4 ? LEGENDS[it.kind==='weapon'?hero:it.kind] : null;
const legendary = kind => equipped(kind)?.rarity===4;
const freshLoot = () => ({trinkets:{},gems:{ruby:0,sapphire:0,emerald:0}});
const bonusText = bonus => Object.entries(bonus).map(([stat,n])=>'+'+n+BONUS[stat]).join(' · ');

function rollMods(kind,rarity) {
  const pool=Object.keys(AFFIXES);
  const affixes=[];
  const count=rarity>=3?2:rarity>0?1:0;
  while (affixes.length<count) affixes.push(pool.splice(R(0,pool.length-1),1)[0]);
  const mods={affixes};
  if (isAccessory(kind)) mods.set=pick(Object.keys(SETS));
  return mods;
}
function copyMods(item) {
  const mods={};
  if (item.affixes) mods.affixes=[...item.affixes];
  if (item.gem) mods.gem=item.gem;
  if (item.set) mods.set=item.set;
  if (item.forge) mods.forge=item.forge;
  if (item.relic) mods.relic=item.relic;
  if (item.unique) mods.unique=item.unique;
  return mods;
}

// Recompute on demand. Swapping, crafting, and restoring never apply a bonus twice.
function gearBonuses() {
  const totals={sets:{}};
  for (const id of Object.keys(BONUS)) totals[id]=0;
  function add(bonus) {
    for (const [stat,n] of Object.entries(bonus)) totals[stat]+=n;
  }
  for (const kind of Object.keys(SLOTS)) {
    const item=equipped(kind);
    if (!item) continue;
    if (isAccessory(kind)) totals[ACCESSORIES[kind].stat]+=gearPower(item);
    for (const id of item.affixes || []) add(AFFIXES[id].bonus);
    if (item.gem) add(GEMS[item.gem].bonus);
    if (item.relic) add(relicOf(item).bonus);
    if (item.unique==='glasscrown') totals.crit+=10;
    if (item.set) totals.sets[item.set]=(totals.sets[item.set]||0)+1;
  }
  for (const [id,n] of Object.entries(totals.sets)) {
    if (n>=2) add(SETS[id].two);
    if (n>=3) add(SETS[id].three);
  }
  return totals;
}
// Swapping a single accessory can cross at most one threshold in each set.
function setChanges(item) {
  const from=equipped(item.kind)?.set, to=item.set;
  if (!to || from===to) return [];
  const {sets}=gearBonuses(), changes=[];
  function threshold(id,count,verb) {
    if (count!==2 && count!==3) return;
    const set=SETS[id],bonus=count===2?set.two:set.three;
    changes.push(verb+' '+set.name+' · '+bonusText(bonus));
  }
  if (from) threshold(from,sets[from],'Lose');
  threshold(to,(sets[to]||0)+1,'Gain');
  return changes;
}

const critChance = bonuses => Math.min(100,8+player.critBonus+bonuses.crit);
// The regular two tempers follow the item's own depth. The deep forge opens
// on depths 14 and 20 of the campaign and charges for the current floor.
const DEEP_TEMPER = [90,150];
const temperLimit = () => !fullCampaign() || depth<14 ? 2 : depth<20 ? 3 : 4;
function forgePrice(item,action) {
  const forge=item.forge||0;
  if (action==='upgrade' && forge>=2) return DEEP_TEMPER[Math.min(1,forge-2)]*depth;
  return (action==='upgrade' ? 12+8*forge : 7) * item.found;
}
// Gear that leaves for another run returns to its ordinary form.
function carryGear(item) {
  const copy={...item,...copyMods(item),found:1};
  delete copy.relic;
  if (copy.forge>2) copy.forge=2;
  return copy;
}
function rerollAffix(item,choice) {
  const list=item.affixes || [];
  if (!Number.isInteger(choice) || choice<0 || choice>=Math.max(1,list.length)) return false;
  list[choice]=pick(Object.keys(AFFIXES).filter(id=>!list.includes(id)));
  item.affixes=list;
  return true;
}
function forgeGear(kind,action,choice) {
  if (state!=='play' || menu!=='forge' || !Object.hasOwn(SLOTS,kind)) return false;
  const item=equipped(kind);
  if (!item?.tier || !validCount(item.found,MAXD) || !item.found) return false;
  let cost=0;
  if (action==='socket') {
    if (!isGem(choice) || player.gems[choice]<1 || item.gem===choice) return false;
    if (item.gem) player.gems[item.gem]++;
    player.gems[choice]--;
    item.gem=choice;
  } else if (action==='remove') {
    if (!item.gem) return false;
    player.gems[item.gem]++;
    delete item.gem;
  } else {
    cost=forgePrice(item,action);
    if (player.gold<cost) return false;
    if (action==='upgrade') {
      if ((item.forge||0)>=temperLimit()) return false;
      item.forge=(item.forge||0)+1;
    } else if (action==='reroll') {
      if (!rerollAffix(item,choice)) return false;
    } else return false;
  }
  player.gold-=cost;
  wear(item);
  sfx(cost?'hammer':'socket');
  checkpoint();
  return true;
}

function validMods(item,accessory=false) {
  return item && typeof item==='object' && !Array.isArray(item) &&
    (item.affixes===undefined || (listOf(item.affixes,id=>known(AFFIXES,id)) &&
      item.affixes.length<=2 && new Set(item.affixes).size===item.affixes.length)) &&
    (item.forge===undefined || validCount(item.forge,4)) &&
    (item.relic===undefined || known(RELICS,item.relic)) &&
    (item.gem===undefined || known(GEMS,item.gem)) &&
    (accessory ? known(SETS,item.set) : item.set===undefined);
}
function validEquipment(item) {
  if (!item || !known(SLOTS,item.kind) || !validCount(item.rarity,RARITIES.length-1)) return false;
  if (item.relic!==undefined && item.rarity!==4) return false;
  if ((item.unique!==undefined)!==(item.rarity===5) ||
      (item.unique!==undefined && (!known(UNIQUES,item.unique) || UNIQUES[item.unique].kind!==item.kind))) return false;
  const extra=isAccessory(item.kind);
  return validMods(item,extra) && (extra ? item.tier===1 :
    validCount(item.tier,(item.kind==='weapon'?WEAPONS:ARMORS).length-1));
}
function validLoot(p) {
  for (const slot of ['wpn','arm']) {
    if (p[slot+'Mods']!==undefined && (!validMods(p[slot+'Mods']) ||
        (p[slot+'Mods'].relic!==undefined && p[slot+'Rarity']!==4))) return false;
    const found=p[slot+'Found'];
    if (found!==undefined && (!validCount(found,MAXD) || found<1)) return false;
  }
  if (p.trinkets===undefined && p.gems===undefined) return true;
  return p.gems && Object.keys(p.gems).length===Object.keys(GEMS).length &&
    Object.keys(GEMS).every(id=>validCount(p.gems[id])) &&
    p.trinkets && typeof p.trinkets==='object' && !Array.isArray(p.trinkets) &&
    Object.entries(p.trinkets).every(([kind,item])=>isAccessory(kind) && item?.kind===kind &&
      validEquipment(item) && validCount(item.found,MAXD) && item.found>0);
}
