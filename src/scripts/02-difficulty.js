'use strict';

const MODES = {
  normal: {name:'Normal', icon:'armor', color:'#78ebce', health:0, damage:0, boss:2, win:5,
    hint:'Classic enemies and a larger potion reserve.'},
  hard: {name:'Hard', icon:'warden', color:'#ffbf71', health:.11, damage:.10, boss:3, win:8,
    hint:'Tougher enemies and stronger special attacks.'},
  nightmare: {name:'Nightmare', icon:'lich', color:'#e6a4ff', health:.17, damage:.16, deep:{health:.23, damage:.20}, boss:4, win:12,
    hint:'Deadlier foes, slower recovery and weaker potions.'}
};
const mode = () => MODES[player?.difficulty] || MODES.normal;

// Ease in on the early floors. Apply the full modifier by the second guardian.
// Legacy upgrades always help, and never increase the enemy's stats.
function threatScale() {
  return Math.min(1,.5+depth/12);
}
// Challenges keep their original combat tuning, including inherited NG+ gear.
const TRIAL_SCALING = {
  hard: {health:.13, damage:.125},
  nightmare: {health:.25, damage:.23}
};
// Nightmare's lower regions answer the stronger gear found there.
function enemyScaling() {
  if (player.journey) return TRIAL_SCALING[player.difficulty] || mode();
  return (depth>=11 && mode().deep) || mode();
}
function enemyAttack(base) {
  return Math.round(base*(1+enemyScaling().damage*threatScale()));
}

function potionHealing() {
  return gearBonuses().healing + (player.difficulty==='nightmare' ? Math.max(12,Math.round(player.maxhp*.35)) :
    Math.max(15,Math.round(player.maxhp*.45)));
}

// Only new random loot responds to supplies. Never take bottles away,
// reroll generated items, or limit purchases and village preparations.
function potionReserve() {
  // The tougher foes of New Game Plus leave room for two more bottles.
  return (player.difficulty==='normal' ? 4 : 3) + (player.journey==='plus' ? 2 : 0);
}
// New Game Plus is a full campaign, so it shares
// the campaign's supply limits, region gear and deep forge.
const fullCampaign = () => !player.journey || player.journey==='plus';
function potionChance(chance) {
  if (!fullCampaign()) return chance;
  if (depth>10 && player.potions<2) return chance*1.5;
  const missing = potionReserve() - player.potions;
  return missing >= 2 ? chance : missing === 1 ? chance / 2 : 0;
}
