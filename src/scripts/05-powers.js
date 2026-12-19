'use strict';

function usePower() {
  if (state !== 'play' || menu) return false;
  const hero = heroOf();
  if (cooldown()) {
    addMsg(hero.power+' recharges in '+cooldown()+' turns.',hero.color);
    return false;
  }
  const range = m => Math.max(Math.abs(m.x-player.x),Math.abs(m.y-player.y));
  let foes = monsters.filter(m => {
    if (player.hero==='mage') return vis[idx(m.x,m.y)] && range(m)<=4 && dist[idx(m.x,m.y)]>0 && dist[idx(m.x,m.y)]<=4;
    return range(m)===1 && canStep(player.x,player.y,m.x-player.x,m.y-player.y);
  });
  if (!foes.length) {
    addMsg(player.hero==='mage' ? 'No clear target within four tiles.' : 'Move next to an enemy first.',hero.color);
    return false;
  }
  if (player.hero==='rogue') foes=[foes.sort((a,b)=>a.hp-b.hp)[0]];
  if (player.hero==='mage') foes=[foes.sort((a,b)=>Number(!!b.cast)-Number(!!a.cast)||range(a)-range(b))[0]];
  powerEffect={start:performance.now(),hero:player.hero,x:player.x,y:player.y,tx:foes[0].x,ty:foes[0].y};
  player.readyTurn=turn+hero.cooldown;
  player.bt=1;
  player.bx=Math.sign(foes[0].x-player.x);
  player.by=Math.sign(foes[0].y-player.y);
  travel=[];
  unlock('power');
  sfx(player.hero);
  burst(player.x,player.y,hero.color,10);
  for (const m of foes) {
    const damage = player.hero==='rogue' ? Math.max(1,2*pAtk()-m.def) :
      player.hero==='mage' ? pAtk()+2 : Math.max(1,pAtk()-m.def);
    m.hp-=damage;
    m.flash=1;
    if (player.hero==='knight') {
      m.cast=null;
      m.stunned=true;
      m.readyAt=Math.max(m.readyAt||0,turn+3);
    }
    if (player.hero==='mage') {
      for (let j=1;j<8;j++) burst(player.x+(m.x-player.x)*j/8,player.y+(m.y-player.y)*j/8,hero.color,3);
    }
    burst(m.x,m.y,hero.color,10);
    floatT(m.x,m.y,String(damage),hero.color);
    addMsg(hero.power+' hits the '+m.name+' for '+damage+'.',hero.color);
    if (m.hp<=0) {
      if (player.hero==='rogue') player.readyTurn-=2;
      kill(m);
    }
  }
  return true;
}
