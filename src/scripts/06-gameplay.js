'use strict';
// ================= Game flow =================
function newGame(hero='knight',difficulty='normal',journey,day=currentDay()) {
  if (journey!==undefined && !known(TRIALS,journey))return;
  if (journey==='plus' && !profile.feats.includes('dawn'))return;
  if (journey==='daily'){
    if(!validDay(day))return;
    hero=dailyPlan(day).hero;difficulty='normal';
  }
  if (!Object.hasOwn(HEROES,hero) || !Object.hasOwn(MODES,difficulty)) return;
  const spec=HEROES[hero], perks=journey==='daily' || journey==='rush' ? {heart:0,purse:0,map:0,flask:0} : profile.upgrades;
  const health=spec.hp+2*perks.heart;
  if(!journey){profile.last=hero; profile.difficulty=difficulty;}
  featNotices=[];
  closeMenu(); gearNotice = null;
  help=false;facing=1;buttons=[];depth = 1; turn = 0; log = []; floats = []; parts = [];
  player = { x: 0, y: 0, rx: 0, ry: 0, hero, difficulty, ...freshSkills(), ...freshLoot(), earned: 0, readyTurn: 0, hp: health, maxhp: health, baseAtk: 3, baseDef: 0, lvl: 1, xp: 0, next: 20,
    pack: [], choices: [], critBonus: spec.crit, drain: 0,
    wpn: 1, arm: 0, wpnRarity: 0, armRarity: 0, gold: perks.purse*6, potions: 1+perks.flask, scrollMap: perks.map, scrollTele: 0, kills: 0, poison: 0, regen: 0, flash: 0, bt: 0, bx: 0, by: 0 };
  if(journey){player.journey=journey;prepareTrial(day);}
  else prepareDescent();
  state='play';
  genLevel();
  recordFloor();
  addMsg(trialIntro() || campaignGoal(), '#ffd24a');
  if (journey==='daily') addMsg(dailySummary(),'#72f7d4');
  if (depth===1) beginChapter();
  checkpoint();
}
function descend() {
  if (map[idx(player.x, player.y)] !== STAIRS) { addMsg('There are no stairs here.', '#888'); return; }
  const journey=player.journey;
  if (menu || (depth>=MAXD && journey!=='endless')) return;
  if (stairsSealed()) { addMsg(sealHint(), '#ffac70'); return; }
  if (journey==='daily') {
    if (depth===3) return win();
    dailyHealing('gate');
  }
  if (journey==='rush')depth=RUSH_DEPTHS[RUSH_DEPTHS.indexOf(depth)+1];
  else if(depth===MAXD){player.cycle++;depth=11;}
  else depth++;
  const before=purse();
  recordFloor();sfx('stairs');genLevel();
  const paid=payout(before);
  if (paid.text) spoil(player,paid.text,0,paid.icons,'#ffbd61');
  if (depth<MAXD && depth!==10) beginChapter();
  checkpoint();
  if (!soundOptions.reduced) stairReveal=performance.now();
  const boss = floorBoss();
  const goal = journey==='rush' ? 'Defeat the '+boss.name+'.' :
    journey==='daily' && depth===3 ? 'Defeat the Warden and take the stairs to finish.' :
    depth === MAXD && journey!=='endless' ? 'Defeat the Eclipse King and reclaim the Dawn Ember.' :
    depth===10 ? 'Defeat the Lich and take the Emerald Amulet.' :
    boss ? sealHint() : 'Find the stairs.';
  addMsg(`${realm().name} · ${stageLabel(player,depth)}. ${goal}`, realm().color);
}
function gainXP(n) {
  player.xp += n;
  while (player.xp >= player.next) {
    player.xp -= player.next; player.lvl++; player.next = Math.round(player.next * 1.35 + 6);
    if (player.lvl>=5) unlock('veteran');
    player.maxhp += 6; player.hp = Math.min(player.maxhp, player.hp + Math.ceil(player.maxhp * 0.35));
    if (player.lvl % 2 === 0) player.baseAtk++;
    player.choices.push({level: player.lvl, extra: pick(['vigor', 'precision', 'drain'])});
    openMenu('level');
    addMsg(`You reach level ${player.lvl}!`, '#ffd24a'); floatT(player.x, player.y - 0.4, 'LEVEL UP', '#ffd24a'); sfx('level');
  }
}
function kill(m) {
  const index=monsters.indexOf(m);
  if (index<0) return;
  const before=purse();
  monsters.splice(index,1); player.kills++; recordKill(m);
  const paid=payout(before);
  if (m.boss) fallen={type:m.type,x:m.x,y:m.y,start:performance.now()};
  if (m.type === "skeleton") dropSkeleton(m);
  // With motion on, the guardian itself breaks apart. Keep its sparks sparse.
  burst(m.x, m.y, m.boss ? realm().color : '#c8c0d8', m.boss ? 10 : 12); sfx('kill');
  addMsg(`The ${m.name} is slain.`, '#f9a');
  uniqueDeath(m);
  if(player.journey==='daily')dailyHealing('kill');
  const drain=player.drain+gearBonuses().drain;
  if (legendary('ring')) {
    player.readyTurn=Math.max(0,player.readyTurn-1);
    player.skillReady=Math.max(0,player.skillReady-1);
  }
  if (drain && player.hp < player.maxhp) {
    const restored = Math.min(drain, player.maxhp - player.hp);
    player.hp += restored;
    floatT(player.x, player.y, '+' + restored, '#75f5ab');
  }
  if (player.path==='ranger') player.skillReady=Math.max(0,player.skillReady-player.passive);
  gainXP(m.xp);
  if ((m.type==='lich' && player.journey!=='rush') || (m.type==='eclipse' && player.journey!=='endless')) {
    const final=m.type==='eclipse';
    playFarewell(m.type);
    if (paid.text) spoil({x:m.x,y:m.y},['Guardian defeated!',paid.text],0,paid.icons,'#ffd682');
    items.unshift({x:m.x,y:m.y,kind:final?'dawn':'amulet',seen:true});
    dropUnique(rollUnique(GUARDIAN_UNIQUES[m.type],UNIQUE_ODDS.guardian),m);
    if (!final && storyRun(player)) addMsg('The Lich whispers, “'+LAST_WORDS+'”','#a2f9d8');
    addMsg(final?'The crown breaks! Pick up the Dawn Ember.':'Claim the Emerald Amulet to unlock the stairs.', '#7f7');
    return;
  }
  if (m.boss) {
    const bottle = !!player.journey || player.potions <= potionReserve();
    const gold = depth * (bottle ? 8 : 12);
    player.gold += gold;
    if (bottle) player.potions++;
    // The guardian has its own collapse, so leave the monster type out.
    const freed=storyRun(player) && LIGHTS.includes(depth) ? 'Sunlight freed · '+lightsFreed()+' of 4' : '';
    if (freed) addMsg('A piece of sunlight flies home to Emberfall. '+lightsFreed()+' of 4 are free.','#ffd86b');
    spoil({x:m.x,y:m.y},['Guardian defeated!',freed,'+'+gold+' gold'+(bottle?' · +1 potion':''),paid.text].filter(Boolean),20,
      [...(bottle?['potion']:[]),...paid.icons],'#ffd682');
    if(player.journey==='rush'){
      sfx('seal');addMsg('Arena clear! Take the stairs to heal and improve your equipment.','#ffd682');
      return;
    }
    const found=rollUnique(GUARDIAN_UNIQUES[m.type]||[],UNIQUE_ODDS.guardian);
    const relic=!found && guardianGear(m.type);
    if (relic) {
      const pos=itemAt(m.x,m.y) ? freeIn(m.arena || rooms.at(-1)) : {x:m.x,y:m.y};
      if (pos) {
        items.push({...relic,...pos,seen:true});
        addMsg(itemName(relic)+' dropped!','#ffbf66');
      } else collectGear(relic);
    }
    sfx('seal');
    dropUnique(found,m);
    addMsg(`Stairs unsealed! +${gold} gold${bottle ? ' and a potion' : ' (extra gold for stocked supplies)'}.`, '#ffd682');
    return;
  }
  if (specialReward(m) || itemAt(m.x, m.y)) return;
  const r = gameRandom();
  if (r < 0.32) items.push({ x: m.x, y: m.y, kind: 'gold', amt: R(3, 8) * depth, seen: true });
  else if (r < 0.32 + potionChance(depth <= 3 ? .06 : .03)) items.push({ x: m.x, y: m.y, kind: 'potion', seen: true });
}
function attack(a, d, weakened=false) {
  const isP = a === player;
  if (isP && (player.wpn || player.hero==='knight')) {
    meleeEffect={start:performance.now(),x:d.x-player.x,y:d.y-player.y,tier:player.wpn};
    if(player.wpn)sfx(EQUIPMENT[player.hero].swing);
  }
  a.bx = Math.sign(d.x - a.x); a.by = Math.sign(d.y - a.y); a.bt = 1;
  const bonus=gearBonuses(), focused=isP && !!player.focus && unique('stillwater');
  if (gameRandom() > (isP ? 0.9 : 0.8-bonus.dodge/100) && !focused) {
    floatT(d.x, d.y, 'miss', '#aaa'); sfx('miss');
    addMsg(isP ? `You miss the ${d.name}.` : `The ${a.name} misses you.`, '#888'); return;
  }
  const atk = isP ? pAtk() : a.atk, def = d === player ? pDef() : d.def;
  let dmg = Math.max(1, atk - def + R(-1, 2));
  const crit = gameRandom() < (isP ? critChance(bonus)/100 : 0.08) || focused;
  if (focused) delete player.focus;
  if (crit) dmg = dmg*2 + (isP ? bonus.impact : 0);
  if (crit && isP && unique('glasscrown')) dmg*=2;
  if (isP) dmg+=meleeBonus(d);
  else if (weakened) dmg=Math.max(1,dmg-bleedReduction());
  else if (player.path==='frost' && skillCooldown()) dmg=Math.max(1,dmg-player.passive);
  if (!isP) dmg+=extraMeleeDamage();
  if (!isP && legendary('armor') && player.hp<=player.maxhp*.3) dmg=Math.ceil(dmg/2);
  if (!isP) dmg=settleHit(dmg);
  d.hp -= dmg; d.flash = 1;
  if (!isP && a.elite==='leech') {
    const gain=Math.min(3,dmg,a.maxhp-a.hp);
    if (gain>0) { a.hp+=gain; floatT(a.x,a.y,'+'+gain,'#ff8fa4'); }
  }
  if (d === player) {
    if (player.hp<=0) player.felledBy='the '+a.name;
    shake = Math.min(14, 4 + dmg); sfx('hurt');
    floatT(d.x, d.y, String(dmg), '#ff5050');
    addMsg(`The ${a.name} ${crit ? 'savagely ' : ''}hits you for ${dmg}.`, '#f77');
  } else {
    sfx(crit ? 'crit' : 'hit');
    floatT(d.x, d.y, (crit ? '!' : '') + dmg, crit ? '#ffd24a' : '#ffffff');
    addMsg(`You ${crit ? 'CRIT' : 'hit'} the ${d.name} for ${dmg}.`, crit ? '#ffd24a' : '#ddd');
    if (d.hp <= 0) kill(d);
    else if (crit && legendary('gloves')) inflict(d,'burn',3,3);
    else if (player.path==='pyro' && player.passive) inflict(d,'burn',2,player.passive);
  }
}
// An opened chest already lifts its contents out. Add the name to that.
function showPickup(it,text,color) {
  const chest=map[idx(it.x,it.y)]===EMPTY_CHEST;
  spoil({x:it.x,y:it.y},text,0,chest?null:it.kind,color);
}
function pickup(it = itemAt(player.x, player.y)) {
  if (!it) return;
  items.splice(items.indexOf(it), 1);
  if (it.kind!=='amulet' && !it.unique) sfx(isGear(it) ? (it.rarity>=3?'rare':'gear') : it.kind==='gold'?'gold':'pick');
  if (isGear(it)) { collectGear(it); return; }
  if (isGem(it.kind)) {
    player.gems[it.kind]++;
    addMsg(GEMS[it.kind].name+' found · Socket it at the forge.',GEMS[it.kind].color);
    showPickup(it,'+1 '+GEMS[it.kind].name,GEMS[it.kind].color);
    return;
  }
  switch (it.kind) {
    case 'gold': it.amt+=Math.round(it.amt*gearBonuses().fortune/100); player.gold += it.amt; addMsg(`You pick up ${it.amt} gold.`, '#f2c94c'); floatT(player.x, player.y, '+' + it.amt + 'g', '#f2c94c'); break;
    case 'potion': player.potions++; addMsg('You find a healing potion. ['+hint('Digit1')+'] to drink.', '#ff8a9a'); showPickup(it,'+1 potion','#ff8a9a'); break;
    case 'scrollMap': player.scrollMap++; addMsg('You find a Scroll of Mapping. ['+hint('Digit2')+'] to read.', '#7ac0ff'); showPickup(it,'+1 Scroll of Mapping','#7ac0ff'); break;
    case 'scrollTele': player.scrollTele++; addMsg('You find a Scroll of Teleport. ['+hint('Digit3')+'] to read.', '#d890ff'); showPickup(it,'+1 Scroll of Teleport','#d890ff'); break;
    case 'amulet':
      player.amulet=true;
      unlock('amulet');sfx('seal');
      // Phase 10 saves have no staircase on the original final floor.
      if (!map.includes(STAIRS)) {
        map=map.slice();map[idx(player.x,player.y)]=STAIRS;
      }
      addMsg('The Amulet reveals a passage beneath the throne. Descend the stairs.','#72ffe4');
      if (depth===10) beginChapter();
      break;
    case 'folio': {
      const key='page'+depth;
      recordLore(key);travel=[];
      addMsg(CHRONICLES[key][0]+' · Read in Equipment or the Library.','#ffe498');
      showPickup(it,'Lost page found','#ffe498');
      break;
    }
    case 'dawn': win();if(player.journey!=='rush')beginChapter();break;
  }
}
function onEnter() {
  pickup();
  if (state !== 'play') return;
  const k = idx(player.x, player.y);
  enterEvent();
  if (hazards.has(k)) triggerHazard(k);
  if (traps.has(k)) {
    traps.delete(k); trapFound.add(k);
    if (legendary('boots')) { addMsg('Ashwalkers deflect the spikes.','#ffb348'); return; }
    const dmg = R(2, 4) + Math.min(depth,12); player.hp -= dmg; player.flash = 1; shake = 8; sfx('hurt');
    floatT(player.x, player.y, String(dmg), '#ff5050');
    if (player.hp<=0) player.felledBy='floor spikes';
    addMsg(`Spikes shoot from the floor! You take ${dmg} damage.`, '#f77');
  }
  if (map[k] === STAIRS) addMsg(stairsSealed() ? sealHint() :
    player.journey==='daily' && depth===3?'Press '+hint('Enter')+' or tap Finish to complete the daily challenge.':
    'Stairs lead down. Press ['+hint('Enter')+'] to descend.', '#ffd24a');
}
function breakObstacle(x, y) {
  player.bx = x - player.x; player.by = y - player.y; player.bt = 1;
  const k = idx(x, y);
  if (map[k] === BARREL) {
    map[k] = SPLINTERS;
    sfx('smash'); burst(x, y, '#c27b42', 9); burst(x, y, '#eab367', 4);
    if (gameRandom() < .35) {
      const amt = R(1, 4) * depth;
      player.gold += amt;
      openings.set(k, {start: performance.now(), loot: 'coin'});
      floatT(player.x, player.y, '+' + amt + 'g', '#ffd56b');
      addMsg(`You find ${amt} gold in the barrel.`, '#ffd56b');
    } else addMsg('The empty barrel splinters.', '#c49c83');
    return;
  }

  // The only open neighbor is the entrance. Carve away from it, even
  // after restoring a run. A new map also refreshes the cached masonry.
  const [dx, dy] = DIRS.find(([a, b]) => !isWall(x - a, y - b));
  const cx = x + dx * 2, cy = y + dy * 2;
  map = map.slice();
  map[k] = FLOOR;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    map[idx(cx + i, cy + j)] = FLOOR;
  }
  rooms.push({x: cx - 1, y: cy - 1, w: 3, h: 3, cx, cy, vault: true});
  map[idx(cx, cy)] = CHEST;
  items.push({x: cx, y: cy, kind: pick(['potion', 'scrollMap', 'scrollTele']), seen: false});
  for (const side of [-1, 1]) {
    items.push({x: cx + dx + side * dy, y: cy + dy + side * dx, kind: 'gold', amt: R(3, 6) * depth, seen: false});
  }
  unlock('vault');
  sfx('crumble'); shake = 7;
  burst(x, y, '#9fa6be', 16); burst(x, y, '#ffcb67', 8);
  addMsg('The wall gives way. A hidden vault!', '#ffd56b');
}

function interact(x, y) {
  const k = idx(x, y);
  switch (map[k]) {
    case SITE: return visitSite(k);
    case MERCHANT:
      openMenu('trade');
      return false; // Browsing never advances the dungeon.
    case BARREL:
    case CRACKED_WALL:
      breakObstacle(x, y);
      break;
    case FOUNTAIN: {
      const hp = Math.min(player.maxhp - player.hp, Math.ceil(player.maxhp * .3));
      if (!hp) { addMsg('At full health. The fountain can wait.', '#92eaff'); return false; }
      player.hp += hp; player.poison = 0;
      map[k] = DRY_FOUNTAIN;
      sfx('spring'); burst(x, y, '#4cdaff', 12); burst(player.x, player.y, '#66ffce', 10);
      floatT(player.x, player.y, '+' + hp, '#81ffd8');
      addMsg(`You recover ${hp} HP. The fountain runs dry.`, '#81ffd8');
      break;
    }
    case CHEST: {
      const loot = itemAt(x, y);
      if (loot && dungeon.mimic===k) { revealMimic(k,loot); break; }
      map[k] = EMPTY_CHEST;
      openings.set(k, {start: performance.now(), loot: loot && isGear(loot) ? gearArt(loot) : loot?.kind, color: loot && isGear(loot) ? quality(loot).color : null});
      sfx('chest'); burst(x, y, '#ffd57a', 12);
      pickup(loot);
      break;
    }
    case DOOR:
      map[k] = OPEN_DOOR;
      openings.set(k, {start: performance.now()});
      sfx('door'); addMsg('You slide the door open.', '#e2c398');
      break;
  }
  return true;
}

function playerMove(dx, dy) {
  const nx = player.x + dx, ny = player.y + dy;
  if (!canStep(player.x, player.y, dx, dy, true)) {
    if (dx && dy && targetable(nx,ny)) {
      travel=[];
      addMsg('Corner blocked. Both side tiles must be clear.', '#ffce91');
    }
    return false;
  }
  const m = monsterAt(nx, ny);
  if (m) {
    attack(player, m); return true;
  }
  const k = idx(nx, ny);
  if (interactive(map[k])) return interact(nx, ny);
  // Start at the current rendered position even on a quick reversal.
  // Automatic travel can issue the next step in half the usual time.
  heroStep=soundOptions.reduced ? null : {
    x:player.rx,y:player.ry,start:performance.now(),duration:travel.length?75:150
  };
  if(dx) facing=Math.sign(dx);
  player.x = nx; player.y = ny; sfx('step');
  onEnter();
  return true;
}
function randomStep(m) {
  const opts = DIRS.filter(([dx, dy]) => canStep(m.x, m.y, dx, dy) && !monsterAt(m.x + dx, m.y + dy) && !(m.x + dx === player.x && m.y + dy === player.y));
  if (opts.length) { const [dx, dy] = pick(opts); m.x += dx; m.y += dy; }
}
function summonDue(at) {
  return at%7===0 && summons<4;
}
function summonSpace(x,y) {
  return !solid(x,y) && !monsterAt(x,y) && !(x===player.x && y===player.y);
}
function monstersAct() {
  let charging = null;
  for (const m of monsters.slice()) {
    if (player.hp <= 0 || state !== 'play') return;
    if (m.hp <= 0) continue;
    // The last bleed tick still weakens this action.
    const weakened=!!m.effects?.bleed;
    if (skipEnemyAction(m)) continue;
    if (vis[idx(m.x, m.y)]) m.aware = 20; else if (m.aware > 0) m.aware--;
    if (m.type==='treasure') { flee(m); continue; }
    if (m.cast) { resolveStrike(m); continue; }
    if (guardianWaits(m)) continue;
    const skill = MON[m.type].skill;
    if (skill && !charging && turn >= (m.readyAt ?? 0) && vis[idx(m.x,m.y)] && strikeTiles(m,skill).length) {
      charging = m;
      continue;
    }
    if (m.slow && turn % 2) continue;
    const dx = Math.sign(player.x - m.x), dy = Math.sign(player.y - m.y);
    const adj = Math.max(Math.abs(player.x - m.x), Math.abs(player.y - m.y)) === 1 && canStep(m.x, m.y, dx, dy);
    if (!adj && returnToPost(m)) continue;
    if (m.aware > 0) {
      if (m.type === 'lich' && summonDue(turn)) {
        const spots = DIRS.map(([a, b]) => [m.x + a, m.y + b]).filter(([x, y]) => summonSpace(x,y));
        if (spots.length) { const [sx, sy] = pick(spots); const s = spawn('skeleton', sx, sy); s.aware = 20; summons++; burst(sx, sy, '#40ff90', 10); sfx('magic'); addMsg('The Lich raises a skeleton!', '#c9b8ff'); }
      }
      if (adj) { attack(m, player, weakened); continue; }
      if (m.erratic && gameRandom() < 0.4) { randomStep(m); continue; }
      let bd = dist[idx(m.x, m.y)]; if (bd < 0) bd = 999;
      let best = null;
      for (const [ddx, ddy] of DIRS) {
        const nx = m.x + ddx, ny = m.y + ddy;
        if (!insideArena(m,nx,ny) || !canStep(m.x, m.y, ddx, ddy) || monsterAt(nx, ny) || (nx === player.x && ny === player.y)) continue;
        const nd = dist[idx(nx, ny)];
        if (nd >= 0 && nd < bd) { bd = nd; best = [nx, ny]; }
      }
      if (best) { m.x = best[0]; m.y = best[1]; }
    } else if (!m.boss && !m.arena && gameRandom() < 0.3) randomStep(m);
  }
  if (charging && player.hp > 0) prepareStrike(charging);
}
function endTurn() {
  stairReveal=null;
  // A killing blow can award multiple choices. Resolve them before the
  // monsters respond, then finish this one turn exactly once.
  if (state!=='play') return;
  if (player.choices.length) { player.deferredTurn = true; checkpoint(); return; }
  if (player.freeTurn) {
    delete player.freeTurn;
    computeFOV(); computeDist(); checkpoint();
    return;
  }
  turn++;
  if (player.poison > 0) tickPoison();
  else if (player.hp > 0 && ++player.regen >= (player.difficulty==='nightmare' ? 14 : Math.max(9, 12 - player.lvl))) { player.regen = 0; if (player.hp < player.maxhp) player.hp++; }
  if (player.hp <= 0) { die(); return; }
  computeFOV(); computeDist();
  monstersAct();
  if (player.hp <= 0 && state === 'play') die();
  else checkpoint();
}
function die() {
  if (state!=='play') return;
  closeMenu();
  state = 'dead'; player.hp = 0; travel = []; sfx('die'); burst(player.x, player.y, '#ff5050', 24);
  addMsg('You have fallen...', '#f55');
  finishRun('dead',{player,depth,turn});
}
function win() {
  if (state!=='play') return;
  state = 'win'; travel = [];
  // The epilogue starts with the bells. Its fanfare waits for the last page.
  if (!storyRun(player)) sfx('victory');
  recordVictory();
  finishRun('win',{player,depth,turn});
}
function useItem(n) {
  if (n === 1) {
    if (!player.potions) { addMsg('You have no potions.', '#888'); return false; }
    if (player.hp >= player.maxhp) { addMsg('You are already at full health.', '#888'); return false; }
    player.potions--; player.poison = 0;
    if (legendary('pendant')) player.readyTurn=player.skillReady=0;
    const h = potionHealing();
    player.hp = Math.min(player.maxhp, player.hp + h); sfx('potion'); burst(player.x, player.y, '#ff8a9a', 10);
    floatT(player.x, player.y, '+' + h, '#7f7'); addMsg(`You drink a potion and recover ${h} HP.`, '#7f7'); return true;
  }
  if (n === 2) {
    if (!player.scrollMap) { addMsg('You have no Scrolls of Mapping.', '#888'); return false; }
    player.scrollMap--; sightVersion++; sfx('magic');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!isWall(x, y)) { seen[idx(x, y)] = 1; for (const [dx, dy] of DIRS) if (inb(x + dx, y + dy)) seen[idx(x + dx, y + dy)] = 1; }
    }
    for (const it of items) it.seen = true;
    addMsg('The scroll reveals the layout of this floor.', '#7ac0ff'); return true;
  }
  if (n === 3) {
    if (!player.scrollTele) { addMsg('You have no Scrolls of Teleport.', '#888'); return false; }
    player.scrollTele--; sfx('magic'); burst(player.x, player.y, '#d890ff', 16);
    for (let t = 0; t < 400; t++) {
      const x = R(1, W - 2), y = R(1, H - 2);
      if (map[idx(x, y)] === FLOOR && !hazards.has(idx(x,y)) && !monsterAt(x, y) && Math.hypot(x - player.x, y - player.y) > 12) {
        heroStep=null; player.x = x; player.y = y; player.rx = x; player.ry = y; break;
      }
    }
    burst(player.x, player.y, '#d890ff', 16); addMsg('The world twists around you!', '#d890ff');
    onEnter(); return true;
  }
  return false;
}

