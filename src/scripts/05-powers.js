'use strict';

function usePower() {
  if (state !== 'play' || menu) return false;
  const hero = heroOf();
  if (cooldown()) {
    addMsg(hero.power+' recharges in '+cooldown()+' turns.',hero.color);
    return false;
  }
  const range=player.hero==='mage' ? 4 : player.path==='ranger' && player.mastery ? 3 : 1;
  let foes=powerTargets(range);
  if (!foes.length) {
    addMsg(range>1?'No clear target within '+range+' tiles.':'Move next to an enemy first.',hero.color);
    return false;
  }
  if (player.hero==='rogue') foes=[foes.sort((a,b)=>a.hp-b.hp)[0]];
  if (player.hero==='mage') foes=[foes[0]];
  meleeEffect=null;
  powerEffect={start:performance.now(),hero:player.hero,x:player.x,y:player.y,tx:foes[0].x,ty:foes[0].y};
  player.readyTurn=turn+hero.cooldown;
  const relic=legendary('weapon');
  if (relic && player.hero==='mage') player.readyTurn-=2;
  if (relic && player.hero==='knight') restoreHealth(2);
  player.bt=1;
  player.bx=Math.sign(foes[0].x-player.x);
  player.by=Math.sign(foes[0].y-player.y);
  travel=[];
  unlock('power');
  sfx(player.hero);
  burst(player.x,player.y,hero.color,10);
  for (const m of foes) {
    // Crossfire trades some damage for safety. A close Ambush still hits at full strength.
    const ranged = player.path==='ranger' && !player.journey && targetRange(m)>1;
    let damage = player.hero==='rogue' ? Math.max(1,Math.round((ranged ? 1.5 : 2)*pAtk())-m.def) :
      player.hero==='mage' ? pAtk()+2 : Math.max(1,pAtk()-m.def);
    damage+=masteryBonus(m)+gearBonuses().skill+(player.companion==='owl'?1:0);
    m.hp-=damage;
    m.flash=1;
    if (player.hero==='knight') {
      if (m.hp>0) inflict(m,'stun',1);
      if (player.path==='paladin' && player.mastery) restoreHealth(2);
    }
    if (player.hero==='mage') {
      for (let j=1;j<8;j++) burst(player.x+(m.x-player.x)*j/8,player.y+(m.y-player.y)*j/8,hero.color,3);
    }
    burst(m.x,m.y,hero.color,10);
    floatT(m.x,m.y,String(damage),hero.color);
    addMsg(hero.power+' hits the '+m.name+' for '+damage+'.',hero.color);
    if (m.hp<=0) {
      if (player.hero==='rogue') player.readyTurn-=2;
      if (unique('secondshadow')) {
        player.freeTurn=true;
        floatT(player.x,player.y,'Free turn!','#d9a5ff','status');
      }
      kill(m);
    } else if (relic && player.hero==='rogue') inflict(m,'bleed',3,3);
  }
  return true;
}
