'use strict';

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
    ? {kind, tier: player.wpn, rarity: player.wpnRarity ?? 0}
    : {kind, tier: player.arm, rarity: player.armRarity ?? 0};
}
const gearName = it => (it.kind === 'weapon' ? WEAPONS : ARMORS)[it.tier].n;
const gearBase = it => it.kind === 'weapon' ? WEAPONS[it.tier].a : ARMORS[it.tier].d;
const gearPower = it => gearBase(it) + quality(it).bonus;
const pAtk = () => player.baseAtk + gearPower(equipped('weapon'));
const pDef = () => player.baseDef + gearPower(equipped('armor'));

let gearNotice = null, gearOpen = false;
function collectGear(it) {
  const current = equipped(it.kind);
  const diff = gearPower(it) - gearPower(current);
  const weapon = it.kind === 'weapon';
  const rank = quality(it);
  const title = rank.name + ' ' + gearName(it);
  let detail;
  if (diff > 0) {
    const before = weapon ? pAtk() : pDef();
    if (weapon) {
      player.wpn = it.tier;
      player.wpnRarity = it.rarity ?? 0;
    } else {
      player.arm = it.tier;
      player.armRarity = it.rarity ?? 0;
    }
    const stat = weapon ? 'ATK' : 'DEF';
    detail = `Equipped  ·  ${stat} ${before} → ${before + diff}`;
    floatT(player.x, player.y, '+' + diff + ' ' + stat, rank.color);
    burst(player.x, player.y, rank.color, 5 + 3 * rank.bonus);
  } else {
    // Retain the existing gear on a tie. Common salvage keeps its old price.
    const value = (5 * it.tier + 3 * rank.bonus) * depth;
    player.gold += value;
    detail = `Salvaged  ·  +${value} gold`;
    floatT(player.x, player.y, '+' + value + 'g', '#ffd56b');
  }
  gearNotice = {it, title, detail, start: performance.now()};
  addMsg(title + ' · ' + detail, rank.color);
}
