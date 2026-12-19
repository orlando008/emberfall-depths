'use strict';

const MODES = {
  normal: {name:'Normal', icon:'armor', color:'#78ebce', health:0, damage:0, boss:2, win:5,
    hint:'Classic enemy strength and healing.'},
  hard: {name:'Hard', icon:'warden', color:'#ffbf71', health:.13, damage:.125, boss:3, win:8,
    hint:'Tougher enemies and stronger special attacks.'},
  nightmare: {name:'Nightmare', icon:'lich', color:'#e6a4ff', health:.25, damage:.23, boss:4, win:12,
    hint:'Deadlier foes, slower recovery and weaker potions.'}
};
const mode = () => MODES[player?.difficulty] || MODES.normal;

// Ease in on the early floors. Apply the full modifier by the second guardian.
// Legacy upgrades always help, and never increase the enemy's stats.
function threatScale() {
  return Math.min(1,.5+depth/12);
}
function enemyAttack(base) {
  return Math.round(base*(1+mode().damage*threatScale()));
}

function potionHealing() {
  return gearBonuses().healing + (player.difficulty==='nightmare' ? Math.max(12,Math.round(player.maxhp*.35)) :
    Math.max(15,Math.round(player.maxhp*.45)));
}
