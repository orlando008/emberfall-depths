'use strict';

// Campaign and challenge checkpoints share a profile but never a backpack.
const TRIALS={
  daily:{name:'Daily challenge',icon:'star',color:'#72f7d4'},
  rush:{name:'Boss Rush',icon:'eclipse',color:'#ff9368'},
  endless:{name:'Endless',icon:'oracle',color:'#caadff'},
  plus:{name:'New Game Plus',icon:'aurora',color:'#ffda82'}
};
const RUSH_DEPTHS=REALMS.map(r=>r.end);
const DAILY_KITS=[
  {name:'Field medic',detail:'Two extra potions'},
  {name:'Cartographer',detail:'Three mapping scrolls'},
  {name:'Duelist',detail:'Start with +2 attack'},
  {name:'Iron skin',detail:'Start with +2 defense'}
];
// Five rules rotate independently of the three heroes and four kits.
// Read the run's UTC date, including after midnight or a suspended game.
const DAILY_RULES=[
  {name:'Quick march',detail:'Descend by turns 85 and 170 to heal 10 HP each time. Overdue on either floor? Take +4 melee damage until you descend.',
    gate:()=>turn<=85*depth?10:0, danger:()=>depth<3 && turn>85*depth?4:0},
  {name:'Last stand',detail:'Take +3 melee damage. Gain +3 ATK below half health.',
    attack:()=>player.hp*2<player.maxhp?3:0, danger:()=>3},
  {name:'Hunters’ feast',detail:'Take +3 melee damage until you reach 3, 6 and 9 total kills on floors 1, 2 and 3. Every third kill heals 5 HP.',
    kill:()=>player.kills%3===0?5:0, danger:()=>player.kills<3*depth?3:0},
  {name:'First strike',detail:'Gain +2 ATK for 150 turns. After that, lose the bonus and take +4 melee damage.',
    attack:()=>turn<150?2:0, danger:()=>turn>=150?4:0},
  {name:'Empty belt',detail:'Take +1 melee damage per potion carried, up to +4. Gain +2 ATK with no potions.',
    attack:()=>player.potions===0?2:0, danger:()=>Math.min(4,player.potions)}
];
const REGALIA={
  classic:{name:'Original'},
  daily:{name:'Tideglass',colors:'Eet',crest:['....E....','.T.eEe.T.','.etTEetT.','..eetee..']},
  rush:{name:'Hellfire',colors:'HRr',crest:['H.......H','Ry.....yR','.RH.y.HR.','.rRHyHRr.','..rrRrr..']},
  endless:{name:'Nightfall',colors:'VPp',crest:['.P.....P.','p..V.V..p','pPV...VPp','.ppVPVpp.','..vpppv..']},
  dawn:{name:'Sunward',colors:'Yyo',crest:['....Y....','Y..yYy..Y','yY.ywy.Yy','.oyyYyyo.','..ooooo..']},
  plus:{name:'Aurora',colors:'sBu',crest:['...s.s...','B..EsE..B','uB.sBs.Bu','.uBsesBu.','..uBBBu..']}
};
Object.assign(FEATS,{
  daily:['Against the clock','Complete a daily challenge','star'],
  rush:['Nine crowns','Defeat all nine guardians in Boss Rush','eclipse'],
  endless:['Past the sun','Reach floor 26 in Endless','oracle'],
  plus:['Dawn twice','Complete New Game Plus','aurora']
});
const freshTrials=()=>({skin:'classic',days:{},rushBest:0,rushTurns:null,endlessBest:0,plusWins:0,heirloom:null});
const saveKey=p=>p.journey?'challenge':'run';
const trialName=p=>TRIALS[p.journey]?.name || 'Campaign';
const currentDay=()=>new Date().toISOString().slice(0,10);
const dailyReset=day=>new Date(Date.parse(day)+86400000);
function localResetLabel(day) {
  return dailyReset(day).toLocaleString(undefined,{
    weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'
  });
}
const validDay=s=>typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s;

function dailyPlan(day) {
  const seed=Math.floor(Date.parse(day)/86400000);
  const heroes=Object.keys(HEROES);
  return {day,seed,hero:heroes[Math.abs(seed)%heroes.length],kit:Math.abs(seed)%DAILY_KITS.length,
    rule:DAILY_RULES[Math.abs(seed)%DAILY_RULES.length]};
}
function dailyRule() {
  return player?.journey==='daily' ? dailyPlan(player.day).rule : null;
}
function extraMeleeDamage() {
  return (dungeon.aura==='curse'?2:0) + (dailyRule()?.danger() || 0);
}
function dailyHealing(event) {
  const rule=dailyRule();
  const amount=rule?.[event]?.();
  if (!amount || player.hp<=0 || player.hp>=player.maxhp) return;
  const gain=Math.min(amount,player.maxhp-player.hp);
  restoreHealth(gain);
  addMsg(rule.name+' · +'+gain+' HP.','#72f7d4');
}
function dailySummary() {
  const rule=dailyRule();
  return rule.name+' · '+rule.detail;
}
function validTrials(t,feats) {
  const it=t?.heirloom;
  return t && known(REGALIA,t.skin) && (t.skin==='classic' || feats.includes(t.skin)) &&
    validCount(t.rushBest,RUSH_DEPTHS.length) && (t.rushTurns===null || validCount(t.rushTurns)) &&
    validCount(t.endlessBest) && validCount(t.plusWins) &&
    t.days && typeof t.days==='object' && !Array.isArray(t.days) &&
    Object.entries(t.days).every(([day,n])=>validDay(day) && validCount(n)) &&
    (it===null || (validEquipment(it) && it.kind==='weapon' && it.tier>0 && it.found===1));
}
function validTrialRun(d) {
  const p=d.player;
  if(p.journey!=='endless' && p.cycle!==undefined)return false;
  if(p.journey!=='daily' && (p.day!==undefined || p.randomState!==undefined))return false;
  if(p.journey===undefined)return true;
  if(!known(TRIALS,p.journey) || (p.storyPage!==undefined && p.journey!=='plus'))return false;
  switch(p.journey) {
    case 'daily':return d.depth<=3 && validDay(p.day) && p.hero===dailyPlan(p.day).hero &&
      p.difficulty==='normal' && validCount(p.randomState,0xffffffff);
    case 'rush':return RUSH_DEPTHS.includes(d.depth);
    case 'endless':return validCount(p.cycle,10000000) && (!p.cycle || d.depth>=11);
    case 'plus':return true;
  }
}
function floorNumber(p,d) {
  if(p.journey==='endless')return d+15*p.cycle;
  if(p.journey==='rush')return RUSH_DEPTHS.indexOf(d)+1;
  return d;
}
function stageLabel(p,d) {
  const n=floorNumber(p,d);
  if(p.journey==='rush')return 'Boss '+n+' / '+RUSH_DEPTHS.length;
  if(p.journey==='daily')return 'Daily · '+n+' / 3';
  if(p.journey==='endless')return 'Endless · '+n;
  if(p.journey==='plus')return 'NG+ · '+n;
  return 'Depth '+n;
}
// Guardians scale from the first arena, before a new hero can earn a level.
const RUSH_LEVELS={normal:1,hard:2,nightmare:4};
function trainForRush(level) {
  while (player.lvl<level) {
    player.lvl++;player.next=Math.round(player.next*1.35+6);
    player.maxhp+=6;
    if (player.lvl%2) player.baseDef++;
    else player.baseAtk++;
  }
  player.hp=player.maxhp;
}
function prepareTrial(day) {
  player.timber=0;
  player.companion=null;
  if(player.journey==='daily') {
    player.day=day;
    const kit=dailyPlan(day).kit;
    if(kit===0)player.potions+=2;
    if(kit===1)player.scrollMap+=3;
    if(kit===2)player.baseAtk+=2;
    if(kit===3)player.baseDef+=2;
    return;
  }
  if(player.journey==='rush') {
    depth=RUSH_DEPTHS[0];
    player.potions=2;
    player.wpn=2;player.arm=1;
    trainForRush(RUSH_LEVELS[player.difficulty]);
    return;
  }
  applyBlessings();
  if(player.journey==='endless')player.cycle=0;
  if(player.journey==='plus'){
    // Legacy victories have no weapon snapshot. The fallback is class adaptive.
    const relic=profile.trials.heirloom || {kind:'weapon',tier:5,rarity:3,found:1,affixes:['keen','attuned']};
    wear(relic);
    player.arm=3;
    player.lvl=7;player.next=160;player.baseAtk+=3;player.baseDef+=3;
    player.maxhp+=36;player.hp=player.maxhp;
  }
}
function trialStrength() {
  if(player.journey==='plus')return {hp:1.30,extraHP:14,attack:Math.max(4,9-Math.floor(depth/4)),def:3};
  const cycle=player.journey==='endless'?player.cycle:0;
  return {hp:1+.25*cycle,extraHP:0,attack:cycle*4,def:cycle*2};
}
function recordTrialFloor() {
  if(player.journey!=='endless')return;
  const n=floorNumber(player,depth);
  profile.trials.endlessBest=Math.max(n,profile.trials.endlessBest);
  if(n>=26)unlock('endless');
}
function recordTrialWin() {
  const t=profile.trials;
  switch(player.journey) {
    case 'daily':
      if(!Object.hasOwn(t.days,player.day)){
        player.dailyBonus=3;
        awardEmbers(player.dailyBonus);
      }
      t.days[player.day]=Math.min(turn,t.days[player.day]??Infinity);
      break;
    case 'rush':
      t.rushTurns=Math.min(turn,t.rushTurns??Infinity);
      gainTimber(1);
      advanceQuest('boss');
      break;
    case 'plus':
      t.plusWins++;
      awardEmbers(mode().win+5);
      break;
  }
  unlock(player.journey);
}
function trialIntro() {
  switch(player.journey){
    case 'daily':return player.day+' · '+DAILY_KITS[dailyPlan(player.day).kit].detail+'. Exit floor 3 in the fewest turns.';
    case 'rush':return 'Boss Rush · '+(player.lvl>1?'Spend '+skillPoints(player)+' skill points with '+hint('KeyT')+'. ':'')+'Defeat all nine guardians. Step onto the stairs between arenas.';
    case 'endless':return 'Endless · Survive as many floors as you can. Each loop strengthens the enemies.';
    case 'plus':return 'New Game Plus · Spend six skill points with '+hint('KeyT')+'. The Depths have grown stronger.';
  }
}
function trialResult() {
  const t=profile.trials;
  switch(player.journey) {
    case 'daily':return player.day+' · '+(t.days[player.day]===turn?'Daily best · ':'')+turn+' turns';
    case 'rush':return 'Nine guardians defeated · Best '+t.rushTurns+' turns';
    case 'plus':return 'New Game Plus · '+t.plusWins+' cleared';
    default:return 'You brought the Dawn Ember home.';
  }
}
