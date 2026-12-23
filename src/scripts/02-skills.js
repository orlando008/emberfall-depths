'use strict';

// Specializations live on the current hero. F keeps the class power and R
// uses the chosen path's power. Both cooldowns count actual dungeon turns.
function bleedTrait(effect) {
  return effect + (player?.journey ? '' : ' Each rank also weakens bleeding foes’ melee hits by 1 more.');
}
const PATHS = {
  paladin: {
    hero:'knight', name:'Paladin', color:'#ffe19a', power:'Judgment', short:'Judge', range:2, cooldown:7,
    detail:'Smite one foe for attack damage through armor. Stun for 1 turn and cancel its attack.',
    upgrade:'Radiant seal', boost:'+2 damage and heal 1 HP per rank on hit.',
    passive:'Sanctuary', trait:'Take 1 less damage per rank from charged attacks, down to 1.',
    mastery:'Holy ground', finish:'Shield Bash heals 2 HP per enemy hit.'
  },
  berserker: {
    hero:'knight', name:'Berserker', color:'#ff956a', power:'Rend', short:'Rend', range:1, cooldown:6,
    detail:'Cleave all adjacent foes for attack damage after armor. Bleed for 2 damage and weaken their melee hits for 3 turns.',
    upgrade:'Deep cuts', boost:'+1 bleed damage per turn per rank.',
    passive:'Fury', get trait() { return bleedTrait('Melee attacks deal +2 damage per rank at half HP or below.'); },
    mastery:'War cry', finish:'Shield Bash deals +4 damage to bleeding enemies.'
  },
  assassin: {
    hero:'rogue', name:'Assassin', color:'#ff86a9', power:'Viper fang', short:'Fang', range:1, cooldown:5,
    detail:'Pierce the weakest adjacent foe for attack damage through armor. Bleed for 3 damage and weaken its melee hits for 3 turns.',
    upgrade:'Serration', boost:'+2 impact damage and +1 bleed damage per turn per rank.',
    passive:'Exploit', get trait() { return bleedTrait('Melee attacks deal +2 damage per rank to bleeding enemies.'); },
    mastery:'Execution', finish:'Ambush deals +6 damage against foes at half HP or below.'
  },
  ranger: {
    hero:'rogue', name:'Shadow Ranger', color:'#9aeda2', power:'Pinning shot', short:'Pin', range:5, cooldown:7,
    detail:'Fire at one foe for attack damage after armor. Stun for 1 turn and interrupt its attack.',
    upgrade:'Broadhead', boost:'+3 arrow damage per rank.',
    passive:'Quick draw', trait:'Each kill cuts the remaining Pinning Shot cooldown by 1 turn per rank.',
    mastery:'Crossfire', get finish() {
      return player?.journey ? 'Ambush can strike from up to 3 tiles away.' :
        'Ambush reaches 3 tiles. Deal 1.5× attack at range or 2× up close, before armor.';
    }
  },
  pyro: {
    hero:'mage', name:'Pyromancer', color:'#ffac59', power:'Fireburst', short:'Flare', range:4, cooldown:7,
    detail:'Blast one foe for attack damage through armor. It and nearby foes burn for 2 damage on each of 3 turns.',
    upgrade:'Wildfire', boost:'+1 burn damage per turn per rank.',
    passive:'Kindling', trait:'Melee hits ignite foes for 1 damage per rank on each of 2 turns.',
    mastery:'Flashover', finish:'Arc Bolt deals +5 damage to burning foes.'
  },
  frost: {
    hero:'mage', name:'Frost Weaver', color:'#87e6ff', power:'Ice lance', short:'Ice', range:4, cooldown:7,
    detail:'Deal 60% attack damage through armor and interrupt one foe. Freeze it for 2 turns, or 1 for bosses.',
    upgrade:'Glacial edge', boost:'+2 lance damage per rank.',
    passive:'Ice armor', trait:'Take 1 less damage per rank from melee hits while Ice Lance recharges, down to 1.',
    mastery:'Shatter', finish:'Arc Bolt deals +6 damage to frozen enemies.'
  }
};
const pathOf = (p=player) => PATHS[p?.path];
const heroArt = p => p.path || p.hero;
const heroTitle = p => pathOf(p)?.name || HEROES[p.hero].name;
const skillCooldown = () => Math.max(0,(player.skillReady || 0)-turn);
const freshSkills = () => ({path:null,active:0,passive:0,mastery:0,skillReady:0});
const skillPoints = p => Math.min(6,p.lvl-1)-(p.path?1:0)-p.active-p.passive-p.mastery;
function validSkills(p) {
  if (p.skillInvite!==undefined && (p.skillInvite!==true || p.lvl<2)) return false;
  // Phase 6 runs have no skill fields. They receive all earned points on resume.
  if (Object.keys(freshSkills()).every(k=>p[k]===undefined)) return true;
  if (![p.active,p.passive].every(n=>validCount(n,2)) || !validCount(p.mastery,1)
      || !validCount(p.skillReady) || skillPoints(p)<0) return false;
  if (p.path===null) return !(p.active || p.passive || p.mastery || p.skillReady);
  return known(PATHS,p.path) && pathOf(p).hero===p.hero && (!p.mastery || (p.active && p.passive));
}
// Leave the skill step. Any unspent point stays available in the skill tree.
function finishSkillStep() {
  if (menu!=='invite') return;
  delete player.skillInvite;
  closeMenu();
  checkpoint();
}

function learnSkill(key) {
  if (state!=='play' || !['level','skills','invite'].includes(menu) || skillPoints(player)<1) return false;
  let name;
  const first=!player.path;
  if (first) {
    if (!known(PATHS,key) || PATHS[key].hero!==player.hero) return false;
    player.path=key;
    name=pathOf().name+' · '+pathOf().power;
  } else {
    const path=pathOf();
    if (key==='mastery') {
      if (!player.active || !player.passive || player.mastery) return false;
    } else if (!['active','passive'].includes(key) || player[key]>=2) return false;
    player[key]++;
    name=key==='active' ? path.upgrade : path[key];
  }
  sfx('magic');
  addMsg('Learned '+name+'.',pathOf().color);
  spoil(player,first ? [pathOf().name+'!',pathOf().power+' unlocked'] : name+' learned',0,
    first || key==='active' ? player.path+'Icon' : key==='passive' ? 'heart' : 'star',pathOf().color);
  if (menu==='invite' && skillPoints(player)<1) finishSkillStep();
  else checkpoint();
  return true;
}

const ailments = {
  burn:{name:'Burn',color:'#ff9a4b'}, bleed:{name:'Bleed',color:'#ff6985'},
  freeze:{name:'Freeze',color:'#87e6ff'}, stun:{name:'Stun',color:'#ffdf67'}
};
function validEffects(m) {
  return m.effects==null || (typeof m.effects==='object' && !Array.isArray(m.effects) &&
    Object.entries(m.effects).every(([id,fx])=>known(ailments,id) && validCount(fx?.left,3) && fx.left>0 &&
      validCount(fx.damage,5) && (['burn','bleed'].includes(id) ? fx.damage>0 : fx.damage===0)));
}
