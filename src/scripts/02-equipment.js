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
const gearName = (it,hero=player.hero) => EQUIPMENT[hero][it.kind][it.tier];
const gearArt = (it,hero=player.hero) => hero+'-'+it.kind+'-'+it.tier;

// Base equipment tier and rarity are independent. Old runs lack rarity and
// retain their original stats as Common gear.
const RARITIES = [
  { name: 'Common',    color: '#d0d9ec', bonus: 0 },
  { name: 'Uncommon',  color: '#74ed91', bonus: 1 },
  { name: 'Rare',      color: '#64bdff', bonus: 2 },
  { name: 'Epic',      color: '#d399ff', bonus: 3 },
  { name: 'Legendary', color: '#ffb348', bonus: 4 }
];

// Percent chance for each rarity, in the order above. Chests keep the
// better of two rolls. Only the starting chest has a minimum rarity.
const RARITY_ODDS = [
  [65, 27,  7,  1, 0], // 1–3
  [54, 29, 13,  3, 1], // 4–6
  [44, 31, 17,  6, 2], // 7–9
  [35, 31, 21, 10, 3]  // 10
];
function rollRarity(floor, chest) {
  const weights = RARITY_ODDS[Math.floor((floor - 1) / 3)];
  let roll = Math.random() * 100;
  if (chest) roll = Math.max(roll, Math.random() * 100);
  for (let i = 0; i < weights.length; i++) {
    if (roll < weights[i]) return i;
    roll -= weights[i];
  }
  throw new Error('Rarity weights must total 100');
}

const isGear = it => it.kind === 'weapon' || it.kind === 'armor';
const quality = it => RARITIES[it.rarity ?? 0];

function makeGear(kind, chest, starting = false) {
  const weapon = kind === 'weapon';
  const tier = Math.floor(depth / (weapon ? 2 : 2.2)) + R(0, 1);
  const maxTier = (weapon ? WEAPONS : ARMORS).length - 1;
  const rarity = Math.max(starting ? 1 : 0, rollRarity(depth, chest));
  return {kind, tier: clamp(tier, 1, maxTier), rarity};
}

function equipped(kind) {
  return kind === 'weapon'
    ? {kind, tier: player.wpn, rarity: player.wpnRarity ?? 0, found: player.wpnFound ?? 1}
    : {kind, tier: player.arm, rarity: player.armRarity ?? 0, found: player.armFound ?? 1};
}
const gearBase = it => (it.kind === 'weapon' ? WEAPONS : ARMORS)[it.tier];
const gearPower = it => gearBase(it) + quality(it).bonus;
const pAtk = () => player.baseAtk + gearPower(equipped('weapon'));
const pDef = () => player.baseDef + gearPower(equipped('armor'));

let gearNotice = null;
const gearTitle = it => quality(it).name + ' ' + gearName(it);
const gearStat = it => it.kind === 'weapon' ? 'ATK' : 'DEF';
// Lock the salvage value to the depth of acquisition, even after swapping.
const salvageValue = it => (5 * it.tier + 3 * quality(it).bonus) * it.found;

function wear(it) {
  const slot = it.kind === 'weapon' ? 'wpn' : 'arm';
  player[slot] = it.tier;
  player[slot + 'Rarity'] = it.rarity;
  player[slot + 'Found'] = it.found;
}

function collectGear(it) {
  if (it.rarity >= 3) unlock('epic');
  const item = {kind: it.kind, tier: it.tier, rarity: it.rarity ?? 0, found: depth};
  const current = equipped(it.kind);
  const diff = gearPower(item) - gearPower(current);
  const title = gearTitle(item), rank = quality(item);
  let detail = 'Added to pack';
  if (diff > 0) {
    const before = it.kind === 'weapon' ? pAtk() : pDef();
    if (current.tier) player.pack.unshift(current);
    wear(item);
    detail = `Equipped  ·  ${gearStat(it)} ${before} → ${before + diff}`;
    floatT(player.x, player.y, '+' + diff + ' ' + gearStat(it), rank.color);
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
  if (old.tier) player.pack[i] = old;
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
  const price = salvageValue(item);
  player.gold += price;
  addMsg(`Salvaged ${gearTitle(item)} for ${price} gold.`, '#ffd56b');
  sfx('gold');
  checkpoint();
}
