'use strict';

// Rays stop at doors and obstacles, including blocked diagonal corners.
function strikeTiles(m, skill) {
  const dx = player.x - m.x, dy = player.y - m.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > skill.range) return [];
  const target = idx(player.x, player.y);
  let tiles = [target];
  const shape=skill.second && m.hp*2<=m.maxhp ? skill.second : skill.shape;
  if (shape==='wave' || shape==='petals') {
    // A wave runs across the line of approach. Petals leave cardinal exits.
    const offsets=shape==='petals' ? DIRS.slice(4) :
      [-2,-1,1,2].map(n=>Math.abs(dx)>=Math.abs(dy)?[0,n]:[n,0]);
    for(const [a,b] of offsets) {
      const x=player.x+a,y=player.y+b;
      if(solid(x,y) || (x===m.x && y===m.y)) continue;
      if(shape==='wave' && solid(player.x+Math.sign(a),player.y+Math.sign(b))) continue;
      tiles.push(idx(x,y));
    }
  } else if (shape === 'ring') {
    tiles = DIRS.filter(([a,b]) => canStep(m.x,m.y,a,b)).map(([a,b]) => idx(m.x+a,m.y+b));
  } else if (shape === 'cross') {
    for (const [a,b] of DIRS.slice(0,4)) {
      const x = player.x+a, y = player.y+b;
      if (!solid(x,y) && (x !== m.x || y !== m.y)) tiles.push(idx(x,y));
    }
  } else if (shape === 'ray') {
    if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return [];
    const a = Math.sign(dx), b = Math.sign(dy);
    let x = m.x, y = m.y;
    tiles = [];
    while (tiles.length < skill.range && canStep(x,y,a,b)) {
      x += a; y += b;
      tiles.push(idx(x,y));
    }
  }
  if (!tiles.includes(target)) return [];
  // In a narrow passage, reduce the blast to a single tile. If surrounded,
  // fall back to ordinary combat instead of demanding an impossible dodge.
  const exits = DIRS.filter(([a,b]) => canStep(player.x,player.y,a,b)
    && !hazards.has(idx(player.x+a,player.y+b)) && !traps.has(idx(player.x+a,player.y+b))
    && !monsterAt(player.x+a,player.y+b));
  if (!exits.length) return [];
  return exits.some(([a,b]) => !tiles.includes(idx(player.x+a,player.y+b))) ? tiles : [target];
}

const castingEnemy = () => monsters.find(m => m.cast);
function strikeDamage(skill) {
  let dmg = Math.max(2,enemyAttack(skill.force)+trialStrength().attack - Math.floor(pDef() * .65));
  if (player.path==='paladin') dmg=Math.max(1,dmg-player.passive);
  dmg=Math.max(1,dmg-gearBonuses().ward);
  return legendary('helmet') ? Math.min(dmg,6) : dmg;
}
function resolveStrike(m) {
  const skill = MON[m.type].skill;
  const hit = m.cast.includes(idx(player.x,player.y));
  for (const k of m.cast) if (vis[k]) burst(k % W,k / W | 0,realm().color,5);
  m.cast = null;
  m.readyAt = turn + skill.delay + 1;
  if (hit) {
    travel = [];
    const dmg=settleHit(strikeDamage(skill));
    player.hp -= dmg; player.flash = 1; shake = 8;
    if (player.hp<=0) player.felledBy=m.name+' · '+skill.name;
    sfx('hurt'); floatT(player.x,player.y,String(dmg),'#ff755d');
    addMsg(`${skill.name} hits you for ${dmg}.`, '#ff9075');
  } else {
    sfx('miss'); addMsg(`You dodge ${skill.name}.`, '#82efce');
  }
}

// Finalize danger after other monsters move so an escape stays available.
function prepareStrike(m) {
  const skill = MON[m.type].skill;
  const tiles = strikeTiles(m,skill);
  if (!tiles.length) return;
  m.cast = tiles;
  travel = [];
  sfx('warning');
  addMsg(`${m.name} prepares ${skill.name}. Leave the marked tiles!`, '#ffab70');
}

function insideArena(m,x,y) {
  const r = m.arena;
  return !r || (x >= r.x && x < r.x+r.w && y >= r.y && y < r.y+r.h);
}

// A guardian holds the middle of its chamber so the hero can get through the
// door. Stepping inside wakes it, and its roar gives one more turn to move.
// A wound also wakes it, and anger brings it to the doorway for a while.
function guardianWaits(m) {
  if (!m.boss || !m.arena) return false;
  const inside=insideArena(m,player.x,player.y), hurt=m.hp<(m.lastHP??m.maxhp);
  m.lastHP=m.hp;
  if (!m.awake) {
    if (!inside && m.hp===m.maxhp) return true;
    m.awake=true;
    if (inside && m.hp===m.maxhp && player.journey!=='rush') {
      travel=[];
      sfx('warning');
      burst(m.x,m.y,realm().color,16);
      floatT(m.x,m.y-.4,'Roar!','#ffab70');
      addMsg(`The ${m.name.replace(/^The /,'')} roars as you enter!`,'#ffab70');
      return true;
    }
  }
  if (inside || !hurt) m.angry=inside ? 0 : Math.max(0,(m.angry||0)-1);
  else m.angry=4;
  return false;
}
// With the hero outside, a calm guardian walks back and leaves the door clear.
function returnToPost(m) {
  if (!m.boss || !m.arena || m.angry || insideArena(m,player.x,player.y)) return false;
  const {cx,cy}=m.arena, far=(x,y)=>Math.hypot(x-cx,y-cy);
  const step=DIRS.map(([a,b])=>[a,b,far(m.x+a,m.y+b)])
    .filter(([a,b])=>canStep(m.x,m.y,a,b) && !monsterAt(m.x+a,m.y+b))
    .sort((a,b)=>a[2]-b[2])[0];
  if (far(m.x,m.y)>1 && step && step[2]<far(m.x,m.y)) { m.x+=step[0];m.y+=step[1]; }
  return true;
}

function hazardHit(damage, label, color, kind=realm().hazard) {
  player.hp -= damage;
  if (player.hp<=0) player.felledBy=kind==='spores' ? 'poison' : label.toLowerCase();
  player.flash = 1;
  shake = 6;
  sfx(kind);
  floatT(player.x,player.y,String(damage),color);
  addMsg(label + ' · −' + damage + ' HP',color);
}

function tickPoison() {
  player.poison--;
  hazardHit(2,player.poison ? 'Poison · ' + player.poison + (player.poison === 1 ? ' turn left' : ' turns left') : 'Poison fades',hazardInfo.spores.color,'spores');
}

function triggerHazard(k) {
  travel = [];
  const kind = realm().hazard;
  const color = hazardInfo[kind].color;
  burst(player.x,player.y,color,20);
  if (kind === 'vent') {
    if (legendary('boots')) { addMsg('Ashwalkers shield you from the vent.','#ffb348'); return; }
    hazardHit(depth >= 10 ? 9 : 4,'Lava vent',color);
    return;
  }
  hazards.delete(k);
  if (kind === 'spores') {
    player.poison = 3; // First tick occurs at the end of this move.
    return;
  }
  hazardHit(7,'Shattering crystal',color);
  if (player.hp <= 0) return;
  for (const [dx,dy] of DIRS) {
    const m = monsterAt(player.x+dx,player.y+dy);
    if (!m || !canStep(player.x,player.y,dx,dy)) continue;
    m.hp -= 14;
    m.flash = 1;
    floatT(m.x,m.y,'14',color);
    if (m.hp <= 0) kill(m);
  }
}
