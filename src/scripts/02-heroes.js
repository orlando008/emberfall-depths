'use strict';

const HEROES = {
  knight: {name:'Knight', color:'#ffc36b', hp:30, crit:0, power:'Shield Bash', short:'Bash', cooldown:6,
    detail:'Strike every adjacent foe and stun them for one turn. Interrupts charged attacks.'},
  rogue: {name:'Rogue', color:'#66f6c2', hp:26, crit:12, power:'Ambush', short:'Ambush', cooldown:5,
    detail:'Hit the weakest adjacent foe for double attack. A killing blow cuts the cooldown by two turns.'},
  mage: {name:'Mage', color:'#d6a2ff', hp:24, crit:0, power:'Arc Bolt', short:'Bolt', cooldown:5,
    detail:'Blast the nearest visible foe within four tiles. Prioritizes enemies charging an attack.'}
};
const heroOf = () => HEROES[player.hero] || HEROES.knight;
const cooldown = () => Math.max(0,(player.readyTurn || 0)-turn);

const LEGACY = {
  heart: {name:'Hearthstone', icon:'heart', effect:'+2 starting and maximum HP per rank', prices:[4,10,18]},
  purse: {name:'Coin pouch', icon:'gold', effect:'+6 starting gold per rank', prices:[3,8,15]},
  map: {name:'Wayfinder', icon:'scrollMap', effect:'Start with a Scroll of Mapping', prices:[7]},
  flask: {name:'Apothecary', icon:'potion', effect:'Start with one extra healing potion', prices:[12]}
};
const FEATS = {
  first: ['First blood','Defeat your first enemy','weapon'],
  power: ['Battle arts','Use a class ability','star'],
  trade: ['Fair trade','Buy an item from Copper','merchant'],
  vault: ['Behind the stone','Break into a hidden vault','gold'],
  epic: ['Fine steel','Collect Epic or Legendary gear','armor'],
  veteran: ['Seasoned','Reach level 5 in one run','pack'],
  hunter: ['Monster hunter','Defeat 50 enemies across runs','skull'],
  warden: ['Broken seal','Defeat the Iron Warden','warden'],
  briar: ['Thornbreaker','Defeat the Briar Queen','briar'],
  drake: ['Shattered prism','Defeat the Prism Drake','drake'],
  lich: ['Ashes to ashes','Slay the Lich','lich'],
  leviathan:['Sound the depths','Free the Drowned Belfry','leviathan'],
  colossus:['Cold iron','Silence the Brass Colossus','colossus'],
  stag:['First bloom','Defeat the Winter Stag','stag'],
  oracle:['Open book','Defeat the Blind Oracle','oracle'],
  eclipse:['Empty throne','Break the Eclipse King’s crown','eclipse'],
  dawn:['First light','Bring the Dawn Ember home','dawn'],
  amulet: ['Emerald light','Claim the Emerald Amulet','amulet'],
  steady: ['Steady hand','Reach depth 6 on Normal','armor'],
  oath: ['Iron oath','Return the Dawn Ember on Hard','warden'],
  night: ['Nightbreaker','Return the Dawn Ember on Nightmare','lich'],
  trio: ['Three legends','Win with all three heroes','ember']
};

let featNotices = [];
function buyLegacy(key) {
  if (state==='play' || !Object.hasOwn(LEGACY,key)) return false;
  const cost = LEGACY[key].prices[profile.upgrades[key]];
  if (!cost || cost>profile.embers) return false;
  profile.upgrades[key]++;
  profile.embers-=cost;
  saveProfile();
  sfx('pick');
  return true;
}
function awardEmbers(n) {
  profile.embers+=n;
  profile.earned+=n;
  player.earned=(player.earned || 0)+n;
}
function unlock(id) {
  if (profile.feats.includes(id)) return;
  profile.feats.push(id);
  (player.newFeats ??= []).push(id);
  awardEmbers(2);
  featNotices.push(id);
  addMsg('Achievement · '+FEATS[id][0]+'  +2 Embers','#ffcb75');
  sfx('achievement');
}
function recordKill(m) {
  profile.kills++;
  townKill(m);
  unlock('first');
  if (profile.kills>=50) unlock('hunter');
  if (m.boss) {
    if(player.journey==='rush')profile.trials.rushBest=Math.max(profile.trials.rushBest,floorNumber(player,depth));
    awardEmbers(mode().boss);
    unlock(m.type);
  }
}
function recordFloor() {
  if(player.journey)return recordTrialFloor();
  profile.best = Math.max(profile.best,depth);
  if (depth>1) {awardEmbers(1);gainTimber(1);recordLore('descent');}
  if (depth===6 && player.difficulty==='normal') unlock('steady');
}
function recordVictory() {
  if (player.victory) return;
  player.victory=true;
  if(player.journey)return recordTrialWin();
  profile.trials.heirloom=player.wpn?{...equipped('weapon'),found:1}:null;
  profile.wins[player.hero]++;
  profile.best=MAXD+1;
  profile.modeWins[player.difficulty]++;
  awardEmbers(mode().win);
  if (player.difficulty==='hard') unlock('oath');
  if (player.difficulty==='nightmare') unlock('night');
  unlock('dawn');
  if (Object.values(profile.wins).every(n=>n>0)) unlock('trio');
}
