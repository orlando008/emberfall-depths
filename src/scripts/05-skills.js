'use strict';

function inflict(m,id,left,damage=0) {
  const effects=m.effects ??= {};
  // A weak melee ignite must never overwrite a stronger Fireburst.
  if (effects[id] && effects[id].damage>damage) return;
  effects[id]={left,damage};
  if (id==='freeze' || id==='stun') {
    m.cast=null;
    m.readyAt=Math.max(m.readyAt||0,turn+left+2);
  }
  statusFeedback(m,id,left);
}
// Resolve before a monster acts, including on the casting turn. A kill here
// can open a level-up, but the current turn has already been charged.
function skipEnemyAction(m) {
  let skip=false;
  if (m.stunned) { delete m.stunned; skip=true; } // Phase 6 saved Shield Bash
  if (!m.effects) return skip;
  for (const [id,fx] of Object.entries(m.effects)) {
    if (fx.damage) {
      m.hp-=fx.damage;
      m.flash=1;
      floatT(m.x,m.y-.2,'−'+fx.damage,ailments[id].color);
      if (m.hp<=0) { kill(m); return true; }
    } else skip=true;
    if (--fx.left===0) delete m.effects[id];
  }
  return skip;
}
// Reward melee specialists for staying next to a bleeding opponent.
function bleedReduction() {
  const trained = player.path==='assassin' || player.path==='berserker';
  return 3 + (trained && !player.journey ? player.passive : 0);
}
function meleeBonus(m) {
  if (player.path==='berserker' && player.hp*2<=player.maxhp) return 2*player.passive;
  if (player.path==='assassin' && m.effects?.bleed) return 2*player.passive;
  return 0;
}
function masteryBonus(m) {
  if (!player.mastery) return 0;
  switch (player.path) {
    case 'berserker': return m.effects?.bleed ? 4 : 0;
    case 'assassin': return m.hp*2<=m.maxhp ? 6 : 0;
    case 'pyro': return m.effects?.burn ? 5 : 0;
    case 'frost': return m.effects?.freeze ? 6 : 0;
    default: return 0;
  }
}
function restoreHealth(amount) {
  const gain=Math.min(amount,player.maxhp-player.hp);
  if (gain<=0) return;
  player.hp+=gain;
  floatT(player.x,player.y,'+'+gain,'#88ffb8');
}
const targetRange = m => Math.max(Math.abs(m.x-player.x),Math.abs(m.y-player.y));
function powerTargets(range) {
  return monsters.filter(m=>{
    const k=idx(m.x,m.y);
    return vis[k] && dist[k]>0 && dist[k]<=range;
  }).sort((a,b)=>Number(!!b.cast)-Number(!!a.cast)||targetRange(a)-targetRange(b)||a.hp-b.hp);
}
// Splitstring's arrow keeps its heading past the first target.
function inShot(m,target) {
  const dx=target.x-player.x,dy=target.y-player.y,a=m.x-player.x,b=m.y-player.y;
  return a*dx+b*dy>0 && Math.abs(a*dy-b*dx)<=.5*Math.hypot(dx,dy);
}
function useSkill() {
  const path=pathOf();
  if (state!=='play' || menu || !path) return false;
  const debt=skillCooldown() && unique('redledger') ? bloodPrice() : 0;
  if (skillCooldown() && !debt) {
    addMsg(path.power+' recharges in '+skillCooldown()+' turns.',path.color);
    return false;
  }
  const targets=powerTargets(path.range);
  if (!targets.length) {
    addMsg(path.range===1?'Move next to a foe first.':'No visible foe within '+path.range+' clear steps.',path.color);
    return false;
  }
  if (debt) {
    if (player.hp<=debt) {
      addMsg('Rend would cost '+debt+' HP. You have '+player.hp+'.',path.color);
      return false;
    }
    player.hp-=debt;
    floatT(player.x,player.y,'−'+debt+' HP','#ff5f4a','status');
  }
  if (player.path==='assassin') targets.sort((a,b)=>a.hp-b.hp);
  const target=targets[0], rank=player.active;
  player.skillReady=turn+path.cooldown;
  travel=[];
  meleeEffect=null;
  powerEffect={start:performance.now(),hero:player.hero,path:player.path,x:player.x,y:player.y,tx:target.x,ty:target.y};
  sfx(player.path);
  unlock('power');
  addMsg(path.power+' · '+target.name,path.color);
  if (player.path==='pyro') {
    for (const other of monsters) {
      const dx=other.x-target.x, dy=other.y-target.y;
      if (other!==target && vis[idx(other.x,other.y)] && Math.max(Math.abs(dx),Math.abs(dy))===1 &&
          canStep(target.x,target.y,dx,dy)) {
        inflict(other,'burn',3,2+rank);
        burst(other.x,other.y,path.color,8);
      }
    }
  }
  const all=player.path==='berserker' || unique('dawnwall');
  for (const foe of all ? targets : unique('splitstring') ? targets.filter(m=>inShot(m,target)) : [target]) {
    let dmg=pAtk();
    switch (player.path) {
      case 'paladin': dmg+=2*rank; restoreHealth(rank); break;
      case 'berserker': dmg-=foe.def; if (unique('redledger')) restoreHealth(4); break;
      case 'assassin': dmg+=2*rank; break;
      case 'ranger': dmg+=3*rank-foe.def; break;
      case 'frost': dmg=Math.round(dmg*.6)+2*rank; break;
    }
    dmg=Math.max(1,dmg);
    foe.hp-=dmg; foe.flash=1;
    burst(foe.x,foe.y,path.color,12);
    floatT(foe.x,foe.y,String(dmg),path.color);
    if (foe.hp<=0) { kill(foe); continue; }
    switch (player.path) {
      case 'paladin': case 'ranger': inflict(foe,'stun',1); break;
      case 'assassin': inflict(foe,'bleed',3,3+rank); break;
      case 'berserker': inflict(foe,'bleed',3,2+rank); break;
      case 'pyro': inflict(foe,'burn',3,2+rank); break;
      case 'frost': inflict(foe,'freeze',foe.boss?1:2); break;
    }
  }
  return true;
}
