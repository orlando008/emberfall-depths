'use strict';

// Saves contain slots and tiers. Resolve the class at display time, including
// old saves, unopened chests and stock. No item needs a second identity.
const WEAPONS = [0,2,4,6,9,12];
const ARMORS = [0,1,3,5,7];
const EQUIPMENT = {
  knight: {
    weapon:['Fists','Rusty Sword','Steel Sword','Longsword','Greatsword','Runeblade'],
    armor:['Worn Tunic','Chainmail','Scale Armor','Plate Armor','Mythril Plate'],
    swing:'sword'
  },
  rogue: {
    weapon:['Fists','Iron Dagger','Twin Daggers','Serrated Daggers','Shadow Blades','Deathfangs'],
    armor:['Tattered Leathers','Leather Armor','Studded Leather','Shadow Garb','Nightweave Armor'],
    swing:'dagger'
  },
  mage: {
    weapon:['Fists','Wooden Staff','Apprentice Staff','Crystal Staff','Archmage Staff','Staff of Eternity'],
    armor:['Faded Robes','Apprentice Robes','Enchanted Robes','Archmage Robes','Celestial Robes'],
    swing:'staff'
  }
};
const gearName = (it,hero=player.hero) => isAccessory(it.kind) ?
  SETS[it.set].name+' '+SLOTS[it.kind] : EQUIPMENT[hero][it.kind][it.tier];
const itemName = (it,hero=player.hero) => uniqueOf(it)?.name || (it.relic?relicOf(it).name+' ':'') + (legendOf(it,hero)?.name || gearName(it,hero));
const gearArt = (it,hero=player.hero) => it.unique ? 'unique-'+it.unique : isAccessory(it.kind) ? it.set+'-'+it.kind : hero+'-'+it.kind+'-'+it.tier;

// Base equipment tier and rarity are independent. Old runs lack rarity and
// retain their original stats as Common gear.
const RARITIES = [
  { name: 'Common',    color: '#d0d9ec', bonus: 0 },
  { name: 'Uncommon',  color: '#74ed91', bonus: 1 },
  { name: 'Rare',      color: '#64bdff', bonus: 2 },
  { name: 'Epic',      color: '#d399ff', bonus: 3 },
  { name: 'Legendary', color: '#ffb348', bonus: 4 },
  { name: 'Unique',    color: '#ff5f4a', bonus: 4 }
];

// Percent chance for each rarity, in the order above. Chests keep the
// better of two rolls. Starting gear chests and guardian rewards have rarity floors.
const RARITY_ODDS = [
  [65, 27,  7,  1, 0], // 1–3
  [54, 29, 13,  3, 1], // 4–6
  [44, 31, 17,  6, 2], // 7–9
  [35, 31, 21, 10, 3], // 10–12
  [25, 30, 25, 15, 5], // 13–15
  [20, 27, 28, 18, 7], // 16–18
  [15, 25, 30, 21, 9], // 19–21
  [10, 23, 30, 25,12], // 22–24
  [ 8, 20, 30, 28,14]  // 25
];
function rollRarity(floor, chest) {
  const weights = RARITY_ODDS[Math.floor((floor - 1) / 3)];
  let roll = gameRandom() * 100;
  if (chest) roll = Math.max(roll, gameRandom() * 100);
  for (let i = 0; i < weights.length; i++) {
    if (roll < weights[i]) return i;
    roll -= weights[i];
  }
  throw new Error('Rarity weights must total 100');
}

const isGear = it => Object.hasOwn(SLOTS,it.kind);
const quality = it => RARITIES[it.rarity ?? 0];

function makeGear(kind, chest, starting = false, minimum = 0) {
  if (isAccessory(kind)) {
    const rarity=Math.max(minimum,rollRarity(depth,chest));
    return {kind,tier:1,rarity,...rollMods(kind,rarity),...regionalRelic(rarity)};
  }
  const weapon = kind === 'weapon';
  const tier = Math.floor(depth / (weapon ? 2 : 2.2)) + R(0, 1);
  const maxTier = (weapon ? WEAPONS : ARMORS).length - 1;
  const rarity = Math.max(minimum,starting ? 1 : 0, rollRarity(depth, chest));
  return {kind, tier: clamp(tier, 1, maxTier), rarity, ...rollMods(kind,rarity), ...regionalRelic(rarity)};
}

function guardianGear(type) {
  if (type==='warden' && !player.journey) {
    const weapon=makeGear('weapon',true,false,1);
    weapon.tier=2;
    return weapon;
  }
  if (type==='briar') return makeGear('weapon',true,false,player.journey ? 4 : 3);
  if (type==='drake') return makeGear(pick(Object.keys(ACCESSORIES)),true,false,4);
  if (depth>10) return makeGear(pick(Object.keys(SLOTS)),true,false,4);
  return null;
}

function equipped(kind) {
  if (isAccessory(kind)) {
    const it=player.trinkets[kind];
    return it ? {...it,...copyMods(it)} : null;
  }
  const slot=kind==='weapon'?'wpn':'arm';
  return {kind,tier:player[slot],rarity:player[slot+'Rarity']??0,found:player[slot+'Found']??1,
    ...copyMods(player[slot+'Mods'] || {})};
}
const gearBase = it => isAccessory(it.kind) ? 1 : (it.kind === 'weapon' ? WEAPONS : ARMORS)[it.tier];
const gearPower = it => it ? gearBase(it) + quality(it).bonus + (it.forge||0) + (relicOf(it)?.power||0) + uniqueGrowth(it) : 0;
const pAtk = () => player.baseAtk + gearPower(equipped('weapon')) + gearBonuses().attack + (dungeon.aura==='blessing'?2:0) + (dailyRule()?.attack?.() || 0);
const pDef = () => player.baseDef + gearPower(equipped('armor')) + gearBonuses().defense + (dungeon.aura==='blessing'?1:0);

let gearNotice = null;
const gearTitle = it => quality(it).name + ' ' + itemName(it);
const gearStat = it => isAccessory(it.kind) ? ACCESSORIES[it.kind].stat : it.kind==='weapon' ? 'attack' : 'defense';
const gearValue = (it,amount=gearPower(it)) => bonusText({[gearStat(it)]:amount});
// Lock the salvage value to the depth of acquisition, even after swapping.
const salvageValue = it => (5 * it.tier + 3 * quality(it).bonus) * it.found;

function wear(it) {
  if (isAccessory(it.kind)) {
    player.trinkets[it.kind]=it;
    return;
  }
  const slot = it.kind === 'weapon' ? 'wpn' : 'arm';
  player[slot+'Mods']=copyMods(it);
  player[slot] = it.tier;
  player[slot + 'Rarity'] = it.rarity;
  player[slot + 'Found'] = it.found;
}

function collectGear(it) {
  if (it.rarity >= 3) unlock('epic');
  const item = {kind: it.kind, tier: it.tier, rarity: it.rarity ?? 0, found: depth, ...copyMods(it)};
  const current = equipped(it.kind);
  const diff = gearPower(item) - gearPower(current);
  const title = gearTitle(item), rank = quality(item);
  let detail = 'Added to pack';
  // A unique changes how the hero fights, so wearing it is always a choice.
  if (item.unique) {
    player.pack.unshift(item);
    const fresh=!profile.uniques.includes(item.unique);
    if (fresh) profile.uniques.push(item.unique);
    discovery={id:item.unique,fresh,start:performance.now()};
    gearNotice=null;
    sfx('unique');
    addMsg(title+' · '+detail+'. '+uniqueOf(item).text,rank.color);
    return detail;
  }
  if (!current) {
    wear(item);
    detail='Equipped · '+gearValue(item);
  } else if (!isAccessory(it.kind) && diff>0 && !current.gem && !current.forge && (current.rarity??0)<4) {
    const before = it.kind === 'weapon' ? pAtk() : pDef();
    if (current.tier) player.pack.unshift(current);
    wear(item);
    detail = `Equipped  ·  ${BONUS[gearStat(it)].trim()} ${before} → ${before + diff}`;
    floatT(player.x, player.y, gearValue(it,diff), rank.color, 'gear');
    burst(player.x, player.y, rank.color, 5 + 3 * rank.bonus);
  } else {
    player.pack.unshift(item);
  }
  gearNotice = {it: item, title, detail, start: performance.now()};
  addMsg(title + ' · ' + detail, rank.color);
  return detail;
}

function equipFromPack(item) {
  const i = player.pack.indexOf(item);
  if (i < 0 || menu !== 'pack') return;
  const old = equipped(item.kind);
  if (old?.tier) player.pack[i] = old;
  else player.pack.splice(i, 1);
  wear(item);
  addMsg('Equipped ' + gearTitle(item) + '.', quality(item).color);
  sfx('gear');
  checkpoint();
}

function salvage(item) {
  const i = player.pack.indexOf(item);
  if (i < 0 || menu !== 'pack') return;
  player.pack.splice(i, 1);
  if (item.gem) player.gems[item.gem]++;
  const price = salvageValue(item);
  player.gold += price;
  addMsg(`Salvaged ${gearTitle(item)} for ${price} gold.`, '#ffd56b');
  sfx('gold');
  checkpoint();
}
