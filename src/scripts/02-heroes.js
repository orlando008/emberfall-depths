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
  amulet: ['Emerald light','Claim the Emerald Amulet','amulet'],
  trio: ['Three legends','Win with all three heroes','ember']
};

const PROFILE_KEY = 'emberfall_profile_v1';
let canSave = true, featNotices = [];
function freshProfile() {
  return {version:1, embers:0, kills:0, best:0, last:'knight', feats:[],
    upgrades:{heart:0,purse:0,map:0,flask:0}, wins:{knight:0,rogue:0,mage:0}};
}
function parseProfile(raw) {
  const data = JSON.parse(raw);
  const valid = (n,max=999999999) => Number.isSafeInteger(n) && n>=0 && n<=max;
  if (data?.version !== 1 || !valid(data.embers) || !valid(data.kills) ||
      !valid(data.best,MAXD+1) || !Object.keys(HEROES).includes(data.last) ||
      !Array.isArray(data.feats) || data.feats.length>Object.keys(FEATS).length ||
      data.feats.some(id=>!Object.keys(FEATS).includes(id))) throw Error('Invalid profile');
  const out = freshProfile();
  for (const key of Object.keys(LEGACY)) {
    if (!valid(data.upgrades?.[key],LEGACY[key].prices.length)) throw Error('Invalid upgrade');
    out.upgrades[key]=data.upgrades[key];
  }
  for (const key of Object.keys(HEROES)) {
    if (!valid(data.wins?.[key])) throw Error('Invalid win count');
    out.wins[key]=data.wins[key];
  }
  return {...out, best:data.best, last:data.last, kills:data.kills, embers:data.embers, feats:[...new Set(data.feats)]};
}
function loadProfile() {
  try {
    const saved = localStorage.getItem(PROFILE_KEY);
    if (saved) return parseProfile(saved);
  } catch { canSave=false; }
  const p = freshProfile();
  p.best = clamp(best,0,MAXD+1);
  return p;
}
let profile = loadProfile();
best = profile.best;
function saveProfile() {
  best = profile.best;
  if (!canSave) return;
  try { localStorage.setItem(PROFILE_KEY,JSON.stringify(profile)); }
  catch { canSave=false; }
}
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
  saveProfile();
}
function recordKill(m) {
  profile.kills++;
  unlock('first');
  if (profile.kills>=50) unlock('hunter');
  if (m.boss) {
    awardEmbers(2);
    unlock(m.type);
  }
  saveProfile();
}
function recordFloor() {
  profile.best = Math.max(profile.best,depth);
  if (depth>1) awardEmbers(1);
  saveProfile();
}
function recordVictory() {
  if (player.victory) return;
  player.victory=true;
  profile.wins[player.hero]++;
  profile.best=MAXD+1;
  awardEmbers(5);
  unlock('amulet');
  if (Object.values(profile.wins).every(n=>n>0)) unlock('trio');
  saveProfile();
}
