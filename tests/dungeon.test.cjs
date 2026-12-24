'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

// Load the game's classic scripts in their own shared scope, without a DOM.
function game(localStorage, start=true, clock=performance) {
  const context = vm.createContext({
    assert, performance:clock, localStorage, innerWidth: 800, innerHeight: 600,
    document: { getElementById: () => ({getContext() {return {}}}) },
    window: {}, addEventListener() {}, buttons: [], facing: 1, help: false
  });
  for (const file of ['00-setup', '02-game-data', '02-controls', '02-regions', '02-loot', '02-equipment', '02-progression', '02-difficulty', '02-heroes', '02-skills', '02-living-dungeon', '02-town', '02-beyond', '02-challenges', '02-saves', '03-score', '03-synth', '03-audio-and-effects', '04-level-generation', '04-boss-rush',
    '05-visibility-and-pathing', '05-encounters', '05-powers', '05-skills', '06-gameplay', '08-update', '09-layout']) {
    const filename = join(__dirname, '../src/scripts', file + '.js');
    vm.runInContext(readFileSync(filename, 'utf8'), context, {filename});
  }
  const run = code => vm.runInContext(code, context);
  run(`
    let seed = 366;
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    muted = true;
    // Mechanics fixtures start after the opening dialogue.
    function startPlaying(...args) {
      newGame(...args);
      if (menu==='story') advanceChapter(true);
    }
    ${start ? 'startPlaying();' : ''}
    function hall(tile) {
      dungeon=freshDungeon();
      map.fill(WALL);
      seen.fill(0);
      for (let x = 2; x <= 8; x++) map[idx(x, 5)] = FLOOR;
      player.x = 3; player.y = 5;
      monsters = []; items = []; traps.clear(); hazards.clear();
      map[idx(4, 5)] = tile;
      computeFOV(); computeDist();
    }
  `);
  return run;
}

test('a shut door blocks sight, pursuit and travel even after mapping', () => {
  game()(`
    hall(DOOR);
    const door = idx(4, 5), beyond = idx(5, 5);
    const rat = spawn('rat', 6, 5);
    rat.aware = 20;
    assert.equal(vis[door], 1);
    assert.equal(vis[beyond], 0);
    assert.equal(dist[beyond], -1);
    player.scrollMap = 1;
    useItem(2);
    assert.equal(seen[beyond], 1);
    assert.equal(findPath(5, 5).length, 0);
    assert.equal(canStep(5, 5, -1, 0), false);
    monstersAct();
    assert.equal(rat.x, 6);

    travel = findPath(4, 5);
    update(.05);
    assert.equal(map[door], OPEN_DOOR);
    assert.equal(player.x, 3);
    assert.equal(turn, 1);
    assert.equal(vis[beyond], 1);
    assert.equal(dist[beyond], 2);
    assert.equal(rat.x, 5);
    assert.equal(travel.length, 0);
    assert.ok(playerMove(1, 0));
    assert.equal(player.x, 4);
  `);
});

test('a chest gives one reward, then allows movement across its tile', () => {
  game()(`
    hall(CHEST);
    items.push({kind: 'gold', amt: 47, x: 4, y: 5, seen: true});
    assert.equal(vis[idx(5, 5)], 1);
    assert.equal(findPath(5, 5).length, 0);
    assert.ok(playerMove(1, 0));
    endTurn();
    assert.equal(turn, 1);
    assert.equal(player.x, 3);
    assert.equal(player.gold, 47);
    assert.equal(map[idx(4, 5)], EMPTY_CHEST);
    assert.equal(items.length, 0);
    for (const dx of [1, -1, 1]) assert.ok(playerMove(dx, 0));
    assert.equal(player.gold, 47);
    genLevel();
    assert.equal(openings.size, 0);
  `);
});

test('interactions obey the same diagonal corners as attacks', () => {
  game()(`
    hall(DOOR);
    map[idx(4, 4)] = CHEST;
    map[idx(3, 4)] = FLOOR;
    assert.equal(playerMove(1, -1), false);
    assert.equal(map[idx(4, 4)], CHEST);
  `);
});

test('all 25 depths keep objectives reachable and objects clear of spawns and traps', () => {
  game()(`
    for (let run = 0; run < 20; run++) for (depth = 1; depth <= MAXD; depth++) {
      genLevel();
      assert.ok(map.includes(DOOR));
      assert.ok(map.includes(CHEST));
      assert.ok(map.includes(BARREL));
      assert.equal(map.filter(t => t === MERCHANT).length, 1);
      const shop = map.indexOf(MERCHANT);
      assert.ok(!itemAt(shop % W, shop / W | 0));
      assert.equal(map.filter(t => t === FOUNTAIN).length, 1);
      assert.equal(map.filter(t => t === CRACKED_WALL).length, 1);
      assert.equal(map[idx(player.x, player.y)], FLOOR);
      for (const m of monsters) assert.equal(map[idx(m.x, m.y)], FLOOR);
      for (const k of traps) assert.equal(map[k], FLOOR);
      assert.ok(hazards.size > 0);
      for (const k of hazards) {
        const x = k % W, y = k / W | 0;
        assert.equal(map[k], FLOOR);
        assert.ok(!traps.has(k) && !monsterAt(x,y) && !itemAt(x,y));
        assert.ok(DIRS.every(([a,b]) => !solid(x+a,y+b) && !traps.has(idx(x+a,y+b))));
        assert.ok(!insideArena({arena:rooms[0]},x,y));
        if (floorBoss()) assert.ok(!insideArena(floorBoss(),x,y));
      }
      for (let k = 0; k < map.length; k++) {
        if (map[k] === CHEST) assert.ok(itemAt(k % W, k / W | 0));
        if (map[k] === DOOR) assert.ok(!itemAt(k % W, k / W | 0));
      }
      const end = rooms.at(-1);
      const expected = {3:'warden', 6:'briar', 9:'drake', 10:'lich', 13:'leviathan', 16:'colossus', 19:'stag', 22:'oracle', 25:'eclipse'}[depth];
      assert.equal(monsters.filter(m => m.boss).length, expected ? 1 : 0);
      assert.equal(floorBoss()?.type, expected);
      assert.ok(monsters.some(m => m.type === realm().native));
      assert.equal(stairsSealed(), !!expected && depth < MAXD);
      if (expected) {
        assert.equal(floorBoss().arena, end);
        assert.ok(monsters.every(m => m.boss || !insideArena(floorBoss(),m.x,m.y)));
        for (const k of traps) assert.ok(!insideArena(floorBoss(), k%W, k/W|0));
      }
      if (depth === MAXD) assert.ok(monsterAt(end.cx, end.cy).boss);
      else assert.equal(map[idx(end.cx, end.cy)], STAIRS);
      // A player must be able to bypass every optional encounter.
      const reachable = new Set([idx(player.x, player.y)]);
      for (const k of reachable) {
        for (const d of [1, -1, W, -W]) {
          if (!wallTile(map[k + d]) && map[k + d] !== FOUNTAIN && map[k + d] !== MERCHANT && map[k + d] !== SITE) reachable.add(k + d);
        }
      }
      for (const site of dungeon.sites) {
        assert.ok([1,-1,W,-W].some(d=>reachable.has(site.k+d)));
      }
      assert.ok(reachable.has(idx(end.cx, end.cy)));
      assert.ok([1, -1, W, -W].some(d => reachable.has(shop + d)));
      assert.equal(reachable.size, map.filter(t => !wallTile(t) && t !== FOUNTAIN && t !== MERCHANT && t !== SITE).length);
      // The critical path never requires stepping onto a regional hazard.
      const safe = new Set([idx(player.x,player.y)]);
      for (const k of safe) {
        for (const d of [1,-1,W,-W]) {
          if (reachable.has(k+d) && !hazards.has(k+d)) safe.add(k+d);
        }
      }
      assert.equal(safe.size, reachable.size - hazards.size);
      // Explore all cardinal paths, opening every obstacle using real movement.
      monsters = []; dungeon.event=null; traps.clear(); hazards.clear();
      const queue = new Set([idx(player.x, player.y)]);
      for (const k of queue) {
        for (const [dx, dy] of DIRS.slice(0, 4)) {
          player.x = k % W; player.y = k / W | 0;
          const n = idx(player.x + dx, player.y + dy);
          if (queue.has(n) || map[n] === WALL || map[n] === MERCHANT || map[n]===SITE) continue;
          if (map[n] === CRACKED_WALL) computeFOV();
          if (map[n] === FOUNTAIN) player.hp--;
          if (interactive(map[n])) assert.ok(playerMove(dx, dy));
          if (monsterAt(n%W,n/W|0)?.type==='mimic') kill(monsterAt(n%W,n/W|0));
          assert.ok(playerMove(dx, dy));
          assert.equal(idx(player.x, player.y), n);
          queue.add(n);
        }
      }
      assert.equal(queue.size, reachable.size + 11); // fountain, entrance and 3x3 vault
      assert.equal(queue.size, map.filter(tile => tile !== WALL && tile !== MERCHANT && tile !== SITE).length);
      assert.ok(queue.has(idx(end.cx, end.cy)));
      assert.equal(items.length, 0);
    }
  `);
});

test('barrels break once and never award gold again', () => {
  game()(`
    for (const roll of [.1, .9]) {
      hall(BARREL);
      Math.random = () => roll;
      player.gold = 0;
      assert.equal(findPath(5, 5).length, 0);
      assert.equal(canStep(5, 5, -1, 0), false);
      travel = findPath(4, 5);
      travelT = 0;
      update(.05);
      assert.equal(map[idx(4, 5)], SPLINTERS);
      assert.equal(player.x, 3);
      const reward = player.gold;
      assert.equal(reward > 0, roll < .35);
      for (const dx of [1, -1, 1]) assert.ok(playerMove(dx, 0));
      assert.equal(player.gold, reward);
    }
  `);
});

test('a full-health visit saves the fountain and the turn, healing is capped and single-use', () => {
  game()(`
    for (const missing of [2, 20]) {
      hall(FOUNTAIN);
      player.hp = player.maxhp;
      const before = turn;
      travel = findPath(4, 5);
      travelT = 0;
      update(.05);
      assert.equal(turn, before);
      assert.equal(map[idx(4, 5)], FOUNTAIN);
      player.hp -= missing;
      assert.ok(playerMove(1, 0));
      endTurn();
      assert.equal(turn, before + 1);
      assert.equal(player.x, 3);
      assert.equal(player.hp, Math.min(player.maxhp, player.maxhp - missing + 9));
      assert.equal(map[idx(4, 5)], DRY_FOUNTAIN);
      player.hp = 1;
      assert.ok(playerMove(1, 0));
      assert.equal(player.hp, 1);
    }
  `);
});

test('the vault stays sealed through mapping and opens only from the marked wall', () => {
  game()(`
    const k = map.indexOf(CRACKED_WALL), x = k % W, y = k / W | 0;
    const [dx, dy] = DIRS.find(([a, b]) => !isWall(x - a, y - b));
    const cx = x + 2 * dx, cy = y + 2 * dy;
    player.scrollMap = 1;
    useItem(2);
    assert.equal(seen[idx(cx, cy)], 0);
    assert.equal(map[idx(cx, cy)], WALL);
    assert.ok(!itemAt(cx, cy));
    player.x = x - dx; player.y = y - dy;
    monsters = [];
    computeFOV(); computeDist();
    assert.equal(vis[k], 1);
    assert.equal(vis[idx(cx, cy)], 0);
    assert.equal(dist[k], -1);
    assert.equal(findPath(cx, cy).length, 0);
    travel = findPath(x, y);
    update(.05);
    assert.equal(turn, 1);
    assert.equal(map[k], FLOOR);
    assert.equal(map[idx(cx, cy)], CHEST);
    assert.equal(vis[idx(cx, cy)], 1);
    assert.equal(rooms.filter(r => r.vault).length, 1);
    const count = items.length;
    assert.ok(playerMove(dx, dy));
    assert.equal(items.length, count);
  `);
});

test('the starting chest is a colored upgrade and all generated equipment has a stable rarity', () => {
  game()(`
    for (let run = 0; run < 20; run++) {
      startPlaying();
      const r = rooms[0];
      const gift = items.find(it => it.x >= r.x && it.x < r.x + r.w && it.y >= r.y &&
        it.y < r.y + r.h && map[idx(it.x, it.y)] === CHEST);
      assert.ok(gift && isGear(gift) && gift.rarity >= 1);
      assert.ok(gearPower(gift) > gearPower(equipped(gift.kind)));
      for (depth = 1; depth <= MAXD; depth++) {
        genLevel();
        for (const it of items.filter(isGear)) {
          assert.ok(Number.isInteger(it.rarity) && RARITIES[it.rarity]);
          assert.ok(it.tier > 0 && gearName(it));
          const saved = JSON.parse(JSON.stringify(it));
          assert.equal(gearPower(it), gearPower(saved));
          assert.equal(quality(it), quality(saved));
        }
      }
    }
  `);
});

test('deeper floors favor better gear, and chests keep the higher of two rolls', () => {
  game()(`
    for (const floor of [1, 4, 7, 10, 13, 16, 19, 22, 25]) {
      const counts = [0, 0, 0, 0, 0];
      for (let i = 0; i < 100; i++) {
        Math.random = () => (i + .5) / 100;
        counts[rollRarity(floor, false)]++;
      }
      assert.deepEqual(counts, RARITY_ODDS[Math.floor((floor-1)/3)]);
    }
    const rolls = [.1, .99, .99, .1];
    Math.random = () => rolls.shift();
    assert.equal(rollRarity(10, true), 4);
    assert.equal(rollRarity(10, true), 4);
    assert.equal(rolls.length, 0);
  `);
});

test('weapons and armor upgrade by effective power, including lower base tiers', () => {
  game()(`
    function take(kind, tier, rarity) {
      const it = {kind, tier, rarity};
      items.push(it);
      pickup(it);
      assert.ok(!items.includes(it));
    }
    assert.equal(pAtk(), 5);
    assert.equal(pDef(), 0);
    take('weapon', 2, 0);  // Common Steel Sword, 4
    take('weapon', 1, 3);  // Epic Rusty Sword, 5
    assert.equal(player.wpn, 1);
    assert.equal(pAtk(), 8);
    take('weapon', 2, 1);  // Equal power
    take('weapon', 2, 0);  // Weaker
    assert.equal(player.wpnRarity, 3);
    assert.equal(player.gold, 0);
    assert.equal(player.pack.length, 4);
    openMenu('pack');
    salvage(player.pack[0]);
    salvage(player.pack[0]);
    closeMenu();
    assert.equal(player.gold, 23);
    take('weapon', 3, 0);  // Stronger, even at Common
    assert.equal(pAtk(), 9);
    assert.equal(player.wpnRarity, 0);
    take('armor', 1, 4);
    take('armor', 2, 0);
    assert.equal(player.arm, 1);
    assert.equal(pDef(), 5);
    openMenu('pack');
    salvage(player.pack[0]);
    closeMenu();
    assert.equal(player.gold, 33);
    assert.equal(pAtk(), 9);
    depth++;
    genLevel();
    assert.equal(pDef(), 5);
    startPlaying();
    assert.equal(pDef(), 0);
    assert.equal(pAtk(), 5);
    assert.equal(gearNotice, null);
  `);
});

test('combat applies rarity to both sides of a hit and legacy gear stays Common', () => {
  game()(`
    hall(CHEST);
    delete player.wpnRarity;
    delete player.armRarity;
    assert.equal(pAtk(), 5);
    assert.equal(pDef(), 0);
    items.push({kind:'weapon', tier:2, x:4, y:5});
    assert.ok(playerMove(1, 0));
    assert.equal(pAtk(), 7);
    assert.equal(player.wpnRarity, 0);
    player.wpnRarity = 2;
    player.arm = 1; player.armRarity = 3;
    const orc = spawn('orc', 4, 5);
    Math.random = () => .4; // No miss, crit or damage variation.
    attack(player, orc);
    assert.equal(orc.hp, orc.maxhp - (4 + 2 + 3 - orc.def));
    attack(orc, player);
    assert.equal(player.hp, player.maxhp - (orc.atk - 1 - 3));
  `);
});

test('pack swaps preserve stats and original value, and salvage can only happen once', () => {
  game()(`
    collectGear({kind:'weapon', tier:3, rarity:1});
    const starter = player.pack[0];
    assert.equal(pAtk(), 10);
    depth = 5; genLevel();
    openMenu('pack');
    equipFromPack(starter);
    assert.equal(pAtk(), 5);
    const sword = player.pack[0];
    assert.equal(salvageValue(sword), 18);
    salvage(starter);
    assert.equal(player.gold, 0);
    equipFromPack(sword);
    assert.equal(pAtk(), 10);
    const spare = player.pack[0];
    salvage(spare); salvage(spare);
    assert.equal(player.gold, 5);
    assert.equal(player.pack.length, 0);
    assert.equal(turn, 0);
    startPlaying();
    assert.equal(player.pack.length, 0);
    assert.equal(menu, null);
  `);
});

test('trading costs no turns and honors prices, limited stock and floor changes', () => {
  game()(`
    hall(MERCHANT);
    const [potion, mapping, teleport, sword, armor] = stock;
    player.gold = 0;
    travel = findPath(4, 5);
    update(.05);
    assert.equal(menu, 'trade');
    assert.equal(player.x, 3);
    assert.equal(turn, 0);
    assert.equal(findPath(5, 5).length, 0);
    assert.equal(purchase(potion), undefined);
    assert.equal(potion.left, 2);
    player.gold = 500;
    purchase(potion); purchase(potion); purchase(potion);
    assert.equal(player.potions, 3);
    assert.equal(player.gold, 500 - 2*potion.price);
    purchase(mapping); purchase(teleport);
    assert.equal(player.scrollMap, 1);
    assert.equal(player.scrollTele, 1);
    purchase(sword); purchase(armor);
    assert.equal(pAtk(), 3 + gearPower(sword));
    assert.equal(pDef(), gearPower(armor));
    const gold = player.gold;
    closeMenu();
    playerMove(1, 0);
    assert.equal(purchase(sword), undefined);
    assert.equal(player.gold, gold);
    assert.equal(turn, 0);
    closeMenu();
    depth++; genLevel();
    assert.equal(stock[0].left, 2);
    openMenu('trade');
    assert.equal(purchase(sword), undefined);
    assert.equal(player.gold, gold);
    assert.equal(stock[3].left, 1);
  `);
});

test('multiple levels pause a kill until all choices resolve, then enemies respond once', () => {
  game()(`
    hall(FLOOR);
    const foe = spawn('rat', 4, 5);
    foe.hp = 1;
    foe.xp = 53;
    const other = spawn('rat', 2, 5);
    Math.random = () => .4;
    travel = [idx(5, 5)];
    assert.ok(playerMove(1, 0));
    endTurn();
    assert.equal(menu, 'level');
    assert.equal(player.choices.length, 2);
    assert.equal(player.lvl, 3);
    assert.equal(travel.length, 0);
    assert.equal(turn, 0);
    assert.equal(other.bt, 0);
    const atk = pAtk(), def = pDef();
    chooseUpgrade(0);
    assert.equal(pAtk(), atk+1);
    assert.equal(turn, 0);
    chooseUpgrade(1);
    assert.equal(pDef(), def+1);
    assert.equal(menu, null);
    assert.equal(turn, 1);
    assert.equal(other.bt, 1);
    chooseUpgrade(0);
    assert.equal(turn, 1);
    assert.equal(pAtk(), atk+1);
  `);
});

test('special upgrades affect healing, player crits and per-kill recovery', () => {
  game()(`
    hall(FLOOR);
    player.choices = ['vigor','precision','drain'].map(extra => ({extra}));
    openMenu('level');
    chooseUpgrade(2); chooseUpgrade(2); chooseUpgrade(2);
    assert.equal(player.hp, 38);
    assert.equal(player.maxhp, 38);
    assert.equal(player.critBonus, 8);
    assert.equal(player.drain, 1);
    const random = Math.random;
    Math.random = () => .12;
    const rat = spawn('rat',4,5);
    player.hp = 10;
    attack(player, rat); // 4 damage doubled by the new critical chance
    assert.equal(monsters.length, 0);
    assert.equal(player.hp, 11);
    Math.random = random;
    startPlaying();
    assert.equal(player.drain, 0);
    assert.equal(player.critBonus, 0);
  `);
});

test('each guardian seals its stairs, rewards victory and leaves the Amulet to the Lich', () => {
  game()(`
    for (const d of [3,6,9]) {
      depth = d; genLevel();
      const boss = floorBoss(), end = rooms.at(-1);
      monsters = [boss];
      player.x = end.cx; player.y = end.cy;
      descend();
      assert.equal(depth, d);
      boss.awake = true;turn = 6; endTurn();
      assert.equal(summons, 0);
      assert.equal(castingEnemy(), boss);
      const {gold, potions} = player;
      kill(boss);
      while (menu === 'level') chooseUpgrade(0);
      assert.ok(!castingEnemy() && !stairsSealed());
      assert.equal(player.gold, gold + 8*d);
      assert.equal(player.potions, potions + 1);
      assert.ok(!items.some(it => it.kind === 'amulet'));
      descend();
      assert.equal(depth, d+1);
      if (d===9) assert.equal(menu,null);
      else {assert.equal(menu,'story');advanceChapter(true);}
    }
    const lich = floorBoss();
    monsters = [lich];
    player.x = lich.x; player.y = lich.y+1;
    items = [{x:lich.x, y:lich.y, kind:'gold', amt:5}];
    lich.awake = true;turn = 6; endTurn();
    assert.equal(summons, 1);
    kill(lich);
    while (menu === 'level') chooseUpgrade(0);
    assert.equal(itemAt(lich.x,lich.y).kind, 'amulet');
    assert.equal(state, 'play');
    assert.ok(stairsSealed());
    playerMove(0,-1);
    assert.equal(state, 'play');
    assert.ok(player.amulet && !stairsSealed());
    assert.equal(menu,'story');advanceChapter(true);
    playerMove(0,1);descend();
    assert.equal(depth,11);
    assert.equal(menu,'story');
    assert.equal(profile.wins.knight,0);
  `);
});

test('a warning stops travel and targets the original tile for exactly one turn', () => {
  game()(`
    hall(DOOR);
    spawn('imp',6,5);
    endTurn();
    assert.ok(!castingEnemy());
    hall(FLOOR);
    const imp = spawn('imp',6,5), hp = player.hp;
    travel = [idx(4,5)];
    endTurn();
    assert.deepEqual(imp.cast, [idx(3,5)]);
    assert.equal(travel.length,0);
    assert.equal(player.hp,hp);
    assert.ok(playerMove(-1,0));
    endTurn();
    assert.equal(player.hp,hp);
    assert.ok(!imp.cast && imp.readyAt > turn);
    hall(FLOOR);
    spawn('imp',6,5);
    endTurn(); endTurn();
    assert.equal(player.hp,hp-MON.imp.skill.force);
    assert.ok(!castingEnemy());
    endTurn();
    assert.ok(!castingEnemy());
  `);
});

test('sweeps, blooms and rays mark distinct tiles and respect obstacles', () => {
  game()(`
    hall(FLOOR);
    for (let y=2;y<=8;y++) for (let x=2;x<=10;x++) map[idx(x,y)]=FLOOR;
    player.x=5;
    const warden=spawn('warden',5,4);
    const ring=strikeTiles(warden,MON.warden.skill);
    assert.equal(ring.length,8);
    assert.ok(!ring.includes(idx(5,4)));
    monsters=[];
    const queen=spawn('briar',8,5);
    assert.deepEqual(strikeTiles(queen,MON.briar.skill),
      [idx(5,5),idx(5,4),idx(5,6),idx(4,5),idx(6,5)]);
    monsters=[];
    const drake=spawn('drake',8,5);
    map[idx(3,5)]=DOOR;
    assert.deepEqual(strikeTiles(drake,MON.drake.skill),[idx(7,5),idx(6,5),idx(5,5),idx(4,5)]);
    map[idx(6,5)]=WALL;
    assert.equal(strikeTiles(drake,MON.drake.skill).length,0);
    player.y=2;
    map[idx(7,5)]=WALL; // Blocks the first diagonal step from (8,5).
    assert.equal(strikeTiles(drake,MON.drake.skill).length,0);
  `);
});

test('specials leave an escape after movement and cannot stack in tight corridors', () => {
  game()(`
    hall(FLOOR);
    const spores = spawn('sporecap',6,5);
    spawn('imp',7,5);
    endTurn();
    assert.deepEqual(spores.cast,[idx(3,5)]);
    assert.equal(monsters.filter(m=>m.cast).length,1);
    hall(FLOOR);
    map[idx(2,5)]=WALL;
    spawn('imp',6,5);
    spawn('rat',5,5);
    endTurn();
    assert.ok(monsterAt(4,5));
    assert.ok(!castingEnemy());
  `);
});

test('routes bypass vents unless targeted, and the same vent can burn twice', () => {
  game()(`
    hall(FLOOR);
    const k = idx(4,5);
    hazards.add(k);
    assert.equal(findPath(5,5).length,0);
    assert.deepEqual(findPath(4,5),[k]);
    for (let x=3; x<=5; x++) map[idx(x,4)] = FLOOR;
    computeFOV();
    const path = findPath(5,5);
    assert.ok(path.length && !path.includes(k));
    const hp = player.hp;
    assert.ok(playerMove(1,0));
    assert.equal(player.hp,hp-4);
    assert.ok(playerMove(-1,0));
    depth=MAXD;
    assert.ok(playerMove(1,0));
    assert.equal(player.hp,hp-4-9);
    assert.ok(hazards.has(k));
  `);
});

test('spores deal three ticks of poison, with potions and fountains as cures', () => {
  game()(`
    depth = 4;
    for (const cure of ['none','potion','fountain']) {
      hall(FLOOR);
      const k = idx(4,5);
      hazards.add(k);
      player.hp = player.maxhp;
      playerMove(1,0); endTurn();
      assert.ok(!hazards.has(k));
      assert.equal(player.poison,2);
      assert.equal(player.hp,28);
      if (cure === 'potion') assert.ok(useItem(1));
      if (cure === 'fountain') {
        map[idx(5,5)] = FOUNTAIN;
        assert.ok(playerMove(1,0));
      }
      endTurn(); endTurn();
      assert.equal(player.poison,0);
      assert.equal(player.hp,cure === 'none' ? 24 : 30);
    }
    player.hp=2; player.poison=1; player.regen=20;
    endTurn();
    assert.equal(state,'dead');
  `);
});

test('a shattering crystal can kill adjacent monsters and queues level choices once', () => {
  game()(`
    depth=7; hall(FLOOR);
    const k=idx(4,5);
    hazards.add(k);
    player.xp=player.next-1;
    const foe=spawn('rat',5,5), far=spawn('orc',6,5);
    assert.ok(playerMove(1,0));
    endTurn();
    assert.equal(player.kills,1);
    assert.ok(!monsters.includes(foe) && !hazards.has(k));
    assert.equal(far.hp,far.maxhp);
    assert.equal(menu,'level');
    assert.equal(turn,0);
    chooseUpgrade(0);
    assert.equal(turn,1);
    assert.equal(player.lvl,2);
    hall(FLOOR);
    hazards.add(k);
    player.hp=7;
    playerMove(1,0); endTurn();
    assert.equal(state,'dead');
  `);
});

test('an attack is skipped when the only escape is a regional hazard or a spike trap', () => {
  game()(`
    hall(FLOOR);
    const imp = spawn('imp',6,5);
    hazards.add(idx(2,5)); traps.add(idx(4,5));
    assert.equal(strikeTiles(imp,MON.imp.skill).length,0);
    hazards.clear();
    assert.equal(strikeTiles(imp,MON.imp.skill).length,1);
  `);
});

test('first sight introduces each boss once without spending a turn or revealing it through doors', () => {
  game()(`
    for (const d of [3,6,9,10]) {
      depth=d; genLevel();
      assert.ok(!introducingBoss());
      hall(DOOR);
      const boss=spawn(guardianType(),6,5);
      computeFOV();
      assert.ok(!boss.introduced);
      travel=[idx(4,5)];
      map[idx(4,5)]=OPEN_DOOR;
      computeFOV();
      assert.equal(bossIntro.boss,boss);
      assert.ok(boss.introduced && introducingBoss());
      assert.equal(travel.length,0);
      assert.equal(turn,0);
      bossIntro=null;
      map[idx(4,5)]=DOOR;
      computeFOV();
      map[idx(4,5)]=OPEN_DOOR;
      computeFOV();
      assert.equal(bossIntro,null);
      kill(boss);
      while (menu === 'level') chooseUpgrade(0);
      assert.ok(!introducingBoss());
    }
  `);
});

test('Shield Bash interrupts attacks, stuns survivors and spends one turn', () => {
  game()(`
    hall(FLOOR);
    assert.equal(player.hero,'knight');
    assert.equal(usePower(),false);
    assert.equal(cooldown(),0);
    const imp=spawn('imp',4,5), bat=spawn('bat',2,5);
    imp.cast=[idx(3,5)];
    assert.ok(usePower());
    assert.equal(imp.cast,null);
    assert.ok(!monsters.includes(bat));
    endTurn();
    assert.equal(imp.hp,2);
    assert.equal(player.hp,30);
    assert.equal(turn,1);
    assert.equal(cooldown(),5);
    assert.equal(usePower(),false);
    assert.equal(turn,1);
    assert.equal(profile.kills,1);
    assert.ok(profile.feats.includes('power') && profile.feats.includes('first'));
  `);
});

test('a multi-kill from one power defers the monster response through all pending choices', () => {
  game()(`
    hall(FLOOR);
    player.xp=player.next-1;
    for (const x of [2,4]) {
      const bat=spawn('bat',x,5);
      bat.xp=20;
    }
    usePower(); endTurn();
    assert.equal(player.kills,2);
    assert.equal(player.choices.length,2);
    assert.equal(turn,0);
    chooseUpgrade(0); chooseUpgrade(1);
    assert.equal(turn,1);
    assert.equal(menu,null);
    assert.equal(profile.embers,4);
  `);
});

test('Ambush selects the weakest neighbor, refunds two turns on a kill and resets next run', () => {
  game()(`
    startPlaying('rogue'); hall(FLOOR);
    assert.equal(player.maxhp,26);
    assert.equal(player.critBonus,12);
    const orc=spawn('orc',4,5),rat=spawn('rat',2,5);
    usePower(); endTurn();
    assert.equal(orc.hp,orc.maxhp);
    assert.ok(!monsters.includes(rat));
    assert.equal(cooldown(),2);
    monsters=[];
    endTurn(); endTurn();
    assert.equal(cooldown(),0);
    const slime=spawn('slime',4,5);
    usePower();
    assert.equal(slime.hp,4);
    assert.equal(cooldown(),5);
    startPlaying('knight');
    assert.equal(cooldown(),0);
    assert.equal(player.critBonus,0);
    assert.equal(player.kills,0);
    assert.equal(profile.last,'knight');
  `);
});

test('Arc Bolt prioritizes charging enemies and refuses targets beyond its range or behind doors', () => {
  game()(`
    startPlaying('mage'); hall(DOOR);
    assert.equal(player.maxhp,24);
    spawn('imp',6,5);
    assert.equal(usePower(),false);
    hall(FLOOR);
    spawn('imp',8,5);
    assert.equal(usePower(),false);
    const rat=spawn('rat',4,5), imp=spawn('imp',7,5);
    imp.cast=[idx(player.x,player.y)];
    assert.ok(usePower());
    assert.equal(rat.hp,rat.maxhp);
    assert.ok(!monsters.includes(imp));
    assert.ok(!castingEnemy());
    assert.equal(cooldown(),5);
  `);
});

test('Embers, one-time achievements and permanent upgrades survive a reload and preserve the old best', () => {
  const values = new Map([['emberfall_best','6']]);
  const storage = {getItem: k=>values.get(k),setItem: (k,v)=>values.set(k,v)};
  game(storage)(`
    assert.equal(best,6);
    hall(FLOOR);
    kill(spawn('rat',4,5));
    kill(spawn('rat',2,5));
    assert.equal(profile.embers,2);
    collectGear({kind:'armor',tier:1,rarity:3});
    assert.equal(profile.embers,4);
    assert.equal(buyLegacy('heart'),false);
    die();
    assert.equal(buyLegacy('heart'),true);
    assert.equal(buyLegacy('heart'),false);
    assert.equal(profile.embers,0);
  `);
  game(storage)(`
    assert.equal(player.maxhp,32);
    assert.equal(player.hp,32);
    assert.equal(player.arm,0);
    assert.equal(player.earned,0);
    assert.equal(profile.kills,2);
    assert.equal(best,6);
    hall(FLOOR); kill(spawn('rat',4,5));
    assert.equal(profile.embers,0);
    assert.deepEqual(profile.feats,['first','epic']);
    die();profile.embers=100;
    for (const key of Object.keys(LEGACY)) {
      for (let n=profile.upgrades[key];n<LEGACY[key].prices.length;n++) assert.ok(buyLegacy(key));
      assert.equal(buyLegacy(key),false);
    }
    startPlaying('mage');
    assert.equal(player.hp,30);
    assert.equal(player.potions,2);
    assert.equal(player.scrollMap,1);
    assert.equal(player.gold,18);
  `);
});

test('guardian and descent awards repeat, while milestones and victory records are counted once', () => {
  game()(`
    for (const hero of ['knight','rogue','mage']) {
      startPlaying(hero);
      depth=3;genLevel();
      const boss=floorBoss();
      kill(boss);
      player.x=rooms.at(-1).cx;player.y=rooms.at(-1).cy;
      descend();
      assert.equal(player.earned,hero==='knight'?7:3);
      win();win();
      assert.equal(profile.wins[hero],1);
    }
    assert.equal(profile.best,26);
    assert.ok(profile.feats.includes('trio'));
    assert.equal(profile.embers,32);
  `);
});

test('corrupt or unavailable browser storage leaves the run playable and rejects invalid imports', () => {
  for (const storage of [
    {getItem:()=>'{'},
    {getItem:()=>null,setItem(){throw Error('storage full')}}
  ]) {
    game(storage)(`
      assert.equal(canSave,false);
      assert.equal(state,'play');
      assert.throws(()=>parseProfile('{}'));
      assert.throws(()=>parseProfile(JSON.stringify({...profile,embers:-2})));
      assert.throws(()=>parseProfile(JSON.stringify({...profile,feats:['fake']})));
      assert.throws(()=>parseProfile(JSON.stringify({...profile,upgrades:{...profile.upgrades,heart:42}})));
      assert.deepEqual(parseProfile(JSON.stringify(profile)),profile);
      assert.ok(player.hp>0);
    `);
  }
});

test('the run recap records a fatal strike or hazard and clears it for the next hero', () => {
  game()(`
    hall(FLOOR);
    const imp=spawn('imp',6,5);
    player.hp=2;
    imp.cast=[idx(3,5)];
    endTurn();
    assert.equal(state,'dead');
    assert.equal(player.felledBy,'Cinder Imp · Firebolt');
    startPlaying('mage');
    assert.equal(player.felledBy,undefined);
    hall(FLOOR);
    player.hp=1; player.poison=1;
    endTurn();
    assert.equal(player.felledBy,'poison');
    startPlaying();
    hall(FLOOR);
    player.hp=1;
    traps.add(idx(4,5));
    playerMove(1,0);endTurn();
    assert.equal(player.felledBy,'floor spikes');
  `);
});

function memoryStorage() {
  const data=new Map();
  return {getItem:key=>data.get(key) ?? null,setItem:(key,value)=>data.set(key,value)};
}

test('a collection restores both suspended runs and the village into just the chosen slot',()=>{
  const storage=memoryStorage();
  const raw=game(memoryStorage(),false)(`
    for(let i=0;i<3;i++){
      selectSlot(i);
      profile.name=['Rowan','Tess','Finch'][i];
      profile.embers=4+i;
      assert.ok(townAction('build','smith'));
      startPlaying('mage');
      depth=7;genLevel();recordFloor();beginChapter();advanceChapter();
      state='title';
      newGame('knight','normal','rush');
      player.y=player.ry=16;floorBoss().readyAt=0;computeFOV();computeDist();endTurn();
      assert.ok(floorBoss().cast);
      state='title';
    }
    selectSlot(1);
    profile.history.push({result:'retired',hero:'mage',difficulty:'normal',depth:2,
      turn:8,kills:1,level:1,earned:1,date:100});
    profileBackup();
  `);
  const run=game(storage,false);
  run(`
    for(let i=0;i<3;i++){
      selectSlot(i);profile.name='Original '+i;saveProfile();
    }
    const before=slots.map((s,i)=>localStorage.getItem(SLOT_KEY+i));
    const backup=readBackup(${JSON.stringify(raw)});
    assert.equal(backup.activeSlot,1);
    assert.deepEqual(backup.profiles.map(p=>p.name),['Rowan','Tess','Finch']);
    assert.equal(activeSlot,2);
    assert.equal(profile.name,'Original 2');
    assert.ok(restoreProfile(0,backup.profiles[1]));
    assert.equal(profile.name,'Tess');
    assert.equal(profile.history.length,1);
    assert.equal(activeSlot,0);
    assert.equal(best,7);
    assert.equal(profile.town.ranks.smith,1);
    assert.deepEqual(profile,backup.profiles[1]);
    for(const i of [1,2])assert.equal(localStorage.getItem(SLOT_KEY+i),before[i]);
    assert.ok(restoreProfile(2,backup.profiles[1]));
    profile.town.wood=50;saveProfile();
    assert.notEqual(slots[0].data.town.wood,50);
    assert.notEqual(backup.profiles[1].town.wood,50);
    selectSlot(0);
  `);
  game(storage,false)(`
    assert.equal(activeSlot,0);
    assert.equal(profile.name,'Tess');
    restoreRun(profile.challenge);
    assert.ok(floorBoss().cast.includes(idx(player.x,player.y)));
    assert.equal(turn,1);
    restoreRun(profile.run);
    assert.equal(depth,7);assert.equal(player.storyPage,1);
    assert.equal(menu,'story');
  `);
});

test('backup previews accept legacy saves and reject malformed collections without writing',()=>{
  game(memoryStorage(),false)(`
    saveProfile();
    const before=profileBackup(),saved=localStorage.getItem(SLOT_KEY+activeSlot);
    const single=readBackup(JSON.stringify(profile));
    assert.deepEqual(single.profiles,[profile]);
    const old={...profile,version:1,best:11,embers:2};
    delete old.campaign;
    assert.equal(readBackup(JSON.stringify(old)).profiles[0].best,10);
    const file=JSON.parse(before);
    for(const invalid of [null,{},[],{...file,kind:'unrelated'},{...file,version:2},
      {...file,activeSlot:3},{...file,profiles:[profile]},
      {...file,profiles:[profile,profile,{...profile,embers:-1}]}]){
      assert.throws(()=>readBackup(JSON.stringify(invalid)));
    }
    assert.throws(()=>readBackup('{'));
    assert.equal(profileBackup(),before);
    assert.equal(localStorage.getItem(SLOT_KEY+activeSlot),saved);
  `);
});

test('a failed restore preserves progress until the player explicitly chooses temporary play',()=>{
  const storage=memoryStorage();
  const run=game(storage,false);
  run(`
    profile.name='Existing';saveProfile();
    const current=profile,other=freshProfile(1);
    assert.equal(restoreProfile(3,other),false);
    assert.throws(()=>restoreProfile(0,{...other,name:''}));
    state='play';assert.equal(restoreProfile(0,other),false);state='title';
  `);
  const write=storage.setItem;
  storage.setItem=()=>{throw Error('Storage full')};
  run(`
    assert.equal(restoreProfile(0,other),false);
    assert.equal(profile,current);assert.equal(slots[0].data,current);
    assert.equal(canSave,true);
    assert.ok(restoreProfile(0,other,true));
    assert.equal(profile.name,other.name);
    assert.equal(canSave,false);
  `);
  storage.setItem=write;
  run(`
    profile.embers=30;saveProfile();
    assert.equal(readBackup(profileBackup()).profiles[0].embers,30);
  `);
  game(storage,false)(`assert.equal(profile.name,'Existing');assert.equal(profile.embers,0);`);
});

test('difficulty scales enemy stats, recovery and rewards while Legacy bonuses stay additive', () => {
  game()(`
    const stats=[];
    for (const id of ['normal','hard','nightmare']) {
      startPlaying('knight',id);
      depth=6; genLevel(); recordFloor();
      const boss=floorBoss();
      stats.push([boss.maxhp,boss.atk,enemyAttack(12),potionHealing()]);
      assert.equal(profile.feats.includes('steady'),id==='normal');
      const before=profile.embers;
      kill(boss);
      assert.equal(profile.embers-before,mode().boss+4);
      const paid=profile.embers;
      win(); win();
      assert.equal(profile.embers-paid,mode().win+(id==='normal'?2:4));
      assert.equal(profile.modeWins[id],1);
      assert.equal(profile.history[0].earned,player.earned);
      assert.equal(profile.run,null);
      assert.ok(profile.feats.includes({normal:'steady',hard:'oath',nightmare:'night'}[id]));
      profile=freshProfile();
    }
    assert.deepEqual(stats,[[64,11,12,15],[71,12,13,15],[75,13,14,12]]);
    profile.upgrades.heart=3;
    startPlaying('knight','nightmare');
    depth=6; genLevel();
    assert.equal(floorBoss().maxhp,75);
    assert.equal(player.maxhp,36);
    hall(FLOOR);
    player.hp=30;
    for (let i=0;i<13;i++) endTurn();
    assert.equal(player.hp,30);
    endTurn(); assert.equal(player.hp,31);
  `);
});

test('legacy migration preserves purchases, wins and the active slot across restarts', () => {
  const storage=memoryStorage();
  storage.setItem('emberfall_profile_v1',JSON.stringify({
    version:1,embers:7,kills:43,best:11,last:'mage',feats:['first','amulet'],
    upgrades:{heart:2,purse:1,map:0,flask:0},wins:{knight:0,rogue:0,mage:2}
  }));
  game(storage,false)(`
    assert.equal(profile.earned,24);
    assert.equal(profile.modeWins.normal,2);
    assert.equal(profile.history.length,0);
    startPlaying('mage','hard');
    assert.equal(player.hp,28);
    state='title'; selectSlot(1);
    assert.equal(profile.kills,0); assert.equal(best,0);
    profile.name='Second';
    startPlaying('rogue','nightmare'); endTurn();
    selectSlot(0); assert.equal(activeSlot,1);
  `);
  game(storage,false)(`
    assert.equal(activeSlot,1); assert.equal(profile.name,'Second');
    assert.equal(profile.run.turn,1);
    restoreRun(profile.run);
    assert.equal(player.hero,'rogue'); assert.equal(player.difficulty,'nightmare');
    die(); die();
    assert.equal(profile.deaths,1); assert.equal(profile.run,null);
    selectSlot(0);
    assert.equal(best,10); assert.equal(profile.run.player.hero,'mage');
    assert.equal(profile.run.turn,0);
    assert.equal(profile.kills,43); assert.equal(profile.embers,7);
    selectSlot(2); assert.equal(profile.run,null); assert.equal(profile.history.length,0);
  `);
});

test('reload preserves the marked strike, cooldown, fog and all pending choices before exactly one enemy turn', () => {
  const storage=memoryStorage();
  game(storage)(`
    hall(FLOOR); const foe=spawn('imp',6,5);
    prepareStrike(foe); player.readyTurn=4; traps.add(idx(7,5));
    hazards.add(idx(8,5)); trapFound.add(idx(2,5));
    gainXP(53); endTurn();
    assert.equal(player.choices.length,2);
    assert.equal(turn,0);
  `);
  game(storage,false)(`
    const saved=profile.run;
    restoreRun(saved);
    assert.equal(menu,'level'); assert.equal(cooldown(),4);
    assert.deepEqual([...map],saved.map); assert.deepEqual([...seen],saved.seen);
    assert.ok(hazards.has(idx(8,5)) && traps.has(idx(7,5)) && trapFound.has(idx(2,5)));
    assert.deepEqual(castingEnemy().cast,[idx(3,5)]);
    chooseUpgrade(0);
    assert.equal(turn,0); assert.equal(player.baseAtk,5);
  `);
  game(storage,false)(`
    restoreRun(profile.run);
    assert.equal(player.choices.length,1);
    chooseUpgrade(0);
    assert.equal(menu,null); assert.equal(turn,1); assert.equal(cooldown(),3);
    assert.equal(player.baseAtk,6);
    assert.equal(player.hp,player.maxhp-4);
    assert.equal(castingEnemy(),undefined);
  `);
});

test('zero-turn transactions and all 25 dungeon floors survive profile export and reload', () => {
  const storage=memoryStorage();
  game(storage)(`
    for (depth=1;depth<=MAXD;depth++) {
      genLevel(); checkpoint();
      const saved=parseProfile(JSON.stringify(profile));
      assert.deepEqual(saved.run.map,[...map]);
      restoreRun(saved.run);
      assert.equal(depth,saved.run.depth);
    }
    startPlaying('mage','hard');
    player.gold=1000; openMenu('trade');
    purchase(stock[0]); purchase(stock[3]);
    openMenu('pack');
    equipFromPack(player.pack[0]);
    assert.equal(player.wpn,1);
  `);
  game(storage,false)(`
    restoreRun(profile.run);
    assert.equal(turn,0); assert.equal(player.potions,2);
    assert.equal(stock[0].left,1); assert.equal(stock[3].left,0);
    assert.equal(player.wpn,1); assert.equal(player.pack.length,1);
    assert.equal(profile.earned,player.earned);
    openMenu('pack'); salvage(player.pack[0]);
  `);
  game(storage,false)(`
    assert.equal(profile.run.player.pack.length,0);
    for (const corrupt of [
      d=>d.map.pop(),d=>d.player.hero='invalid',d=>d.player.difficulty='impossible',
      d=>d.player.choices.push({level:2,extra:'fake'}),d=>d.stock[0].kind='broken',
      d=>d.monsters[0].cast=[-1],d=>d.player.arm=999
    ]) {
      const copy=JSON.parse(JSON.stringify(profile));
      corrupt(copy.run);
      assert.throws(()=>parseProfile(JSON.stringify(copy)));
    }
  `);
});

test('history keeps the latest 20 outcomes while lifetime totals continue', () => {
  const storage=memoryStorage();
  game(storage,false)(`
    for (let i=0;i<21;i++) {
      startPlaying(); turn=i; die();
    }
    startPlaying('mage','hard'); state='title'; finishRun('retired',profile.run);
    startPlaying('rogue','nightmare'); win();
  `);
  game(storage,false)(`
    assert.equal(profile.run,null);
    assert.equal(profile.deaths,21); assert.equal(profile.retired,1);
    assert.equal(profile.history.length,20);
    assert.deepEqual(profile.history.slice(0,3).map(h=>h.result),['win','retired','dead']);
    assert.equal(profile.history.at(-1).turn,3);
    assert.equal(profile.wins.rogue,1); assert.equal(profile.modeWins.nightmare,1);
  `);
});

test('all six paths spend earned points, enforce both branches and reset each run', () => {
  game()(`
    assert.equal(Object.keys(PATHS).length,6);
    for (const [id,spec] of Object.entries(PATHS)) {
      startPlaying(spec.hero);
      openMenu('skills');
      assert.equal(learnSkill(id),false);
      gainXP(20);
      assert.equal(skillPoints(player),1);
      assert.equal(learnSkill(spec.hero==='mage'?'assassin':'pyro'),false);
      assert.ok(learnSkill(id));
      assert.equal(learnSkill('passive'),false);
      chooseUpgrade(0);
      assert.equal(skillPoints(player),0);
      assert.equal(player.path,id);
      player.lvl=7; openMenu('skills');
      assert.equal(learnSkill(id),false);
      assert.ok(learnSkill('active'));
      assert.equal(learnSkill('mastery'),false);
      assert.ok(learnSkill('passive'));
      assert.ok(learnSkill('mastery'));
      assert.equal(learnSkill('mastery'),false);
      assert.ok(learnSkill('passive'));
      assert.equal(learnSkill('passive'),false);
      assert.ok(learnSkill('active'));
      assert.equal(skillPoints(player),0);
      assert.ok(validSkills(player));
      assert.equal(turn,0);
    }
    startPlaying();
    assert.equal(player.path,null);
    assert.equal(useSkill(),false);
  `);
});

test('Paladin interrupts a caster, heals on hit and resists charged attacks', () => {
  game()(`
    hall(FLOOR);
    Object.assign(player,{lvl:7,path:'paladin',active:2,passive:2,mastery:1,hp:15});
    const orc=spawn('orc',4,5), imp=spawn('sporecap',5,5);
    imp.cast=[idx(3,5)];
    assert.ok(useSkill());
    assert.equal(imp.hp,7);
    assert.equal(imp.cast,null);
    assert.equal(orc.hp,28);
    assert.equal(player.hp,17);
    assert.equal(skipEnemyAction(imp),true);
    assert.equal(skipEnemyAction(imp),false);
    assert.equal(cooldown(),0);
    assert.equal(skillCooldown(),7);
    assert.equal(useSkill(),false);
    assert.ok(usePower());
    assert.equal(player.hp,19);
    imp.cast=[idx(3,5)]; resolveStrike(imp);
    assert.equal(player.hp,14);
  `);
});

test('Berserker cleaves neighbors, gains Fury and sets up an empowered Shield Bash', () => {
  game()(`
    hall(FLOOR);
    Object.assign(player,{lvl:7,path:'berserker',active:2,passive:2,mastery:1});
    const a=spawn('orc',2,5), b=spawn('orc',4,5), c=spawn('orc',6,5);
    a.stunned=b.stunned=true;
    assert.ok(useSkill()); endTurn();
    assert.equal(a.hp,22);assert.equal(b.hp,22);
    assert.equal(c.hp,28);
    assert.equal(a.effects.bleed.left,2);
    assert.equal(meleeBonus(a),0);
    player.hp=15;
    assert.equal(meleeBonus(a),4);
    assert.ok(usePower());
    assert.equal(a.hp,16);assert.equal(b.hp,16);
    endTurn(); assert.equal(a.hp,12);
  `);
});

test('Assassin selects the weakest adjacent enemy and benefits from bleeding and low health', () => {
  game()(`
    startPlaying('rogue'); hall(FLOOR);
    Object.assign(player,{lvl:7,path:'assassin',active:2,passive:2,mastery:1});
    const a=spawn('orc',2,5), b=spawn('orc',4,5);
    b.hp=22;
    assert.ok(useSkill()); assert.equal(b.hp,13);
    assert.equal(meleeBonus(a),0);assert.equal(meleeBonus(b),4);
    assert.equal(masteryBonus(b),6);
    assert.equal(b.effects.bleed.damage,5);
    assert.ok(usePower()); assert.ok(!monsters.includes(b));
    assert.equal(a.hp,28);
  `);
});

test('Shadow Ranger respects blocked sight, interrupts and refunds its own cooldown on a kill', () => {
  game()(`
    startPlaying('rogue'); hall(DOOR);
    Object.assign(player,{lvl:7,path:'ranger',active:2,passive:2,mastery:1});
    const imp=spawn('imp',6,5);
    assert.equal(useSkill(),false);assert.equal(usePower(),false);
    assert.equal(skillCooldown(),0);assert.equal(turn,0);
    map[idx(4,5)]=FLOOR; computeFOV();computeDist();
    assert.ok(useSkill());endTurn();
    assert.equal(skillCooldown(),4);
    const orc=spawn('orc',6,5);
    assert.ok(usePower());assert.equal(orc.hp,23);
    turn=10;
    const watcher=spawn('watcher',8,5);
    watcher.cast=[idx(3,5)];
    assert.ok(useSkill());assert.equal(watcher.cast,null);
    assert.ok(skipEnemyAction(watcher));
  `);
});

test('Fireburst splashes adjacent targets and burns once per turn without repeating kill credit or turns', () => {
  const storage=memoryStorage();
  game(storage)(`
    startPlaying('mage'); hall(FLOOR);
    Object.assign(player,{lvl:4,path:'pyro',active:1,passive:1,xp:19});
    const a=spawn('orc',5,5), b=spawn('rat',6,5);
    a.stunned=b.stunned=true;
    assert.ok(useSkill()); endTurn();
    assert.equal(a.hp,20);assert.equal(b.hp,3);
    inflict(a,'burn',2,1);
    assert.equal(a.effects.burn.damage,3);
    assert.equal(a.effects.burn.left,2);
    a.stunned=true;endTurn();
    assert.equal(menu,'level'); assert.equal(turn,2);
    assert.equal(player.kills,1); assert.equal(profile.kills,1);
  `);
  game(storage,false)(`
    restoreRun(profile.run);assert.equal(menu,'level');
    assert.equal(monsters[0].effects.burn.left,1);
    assert.equal(skillCooldown(),5);
    assert.ok(learnSkill('mastery'));
    chooseUpgrade(1);
    assert.equal(turn,2);
    assert.equal(masteryBonus(monsters[0]),5);
    monsters[0].stunned=true;endTurn();
    assert.equal(monsters[0].effects.burn,undefined);
    assert.equal(profile.kills,1); assert.equal(player.kills,1);
  `);
});

test('Ice Lance freezes for two actions, one on bosses, and Shatter works during the window', () => {
  game()(`
    startPlaying('mage'); hall(FLOOR);
    Object.assign(player,{lvl:7,path:'frost',active:2,passive:2,mastery:1});
    const orc=spawn('orc',4,5);
    assert.ok(useSkill());endTurn();
    assert.equal(orc.hp,21);assert.equal(orc.effects.freeze.left,1);
    assert.ok(usePower());endTurn();
    assert.equal(orc.hp,8);assert.equal(orc.effects.freeze,undefined);
    assert.equal(player.hp,24);
    Math.random=()=>.5;
    attack(orc,player);assert.equal(player.hp,16);
    turn=10;
    const boss=spawn('warden',2,5);boss.cast=[idx(3,5)];
    useSkill();assert.equal(boss.cast,null);
    assert.ok(skipEnemyAction(boss));assert.equal(skipEnemyAction(boss),false);
  `);
});

test('Phase 6 runs receive saved level points and imports reject impossible paths and statuses', () => {
  const storage=memoryStorage();
  game(storage)(`
    player.lvl=5;checkpoint();
    const data=JSON.parse(JSON.stringify(profile));
    for (const key of Object.keys(freshSkills())) delete data.run.player[key];
    const migrated=parseProfile(JSON.stringify(data));
    assert.equal(skillPoints(migrated.run.player),4);
    for (const bad of [{path:'frost'},{path:'paladin',mastery:1},{passive:1},
        {path:'berserker',active:3},{path:'berserker',active:2,passive:2},{skillReady:-1}]) {
      const copy=JSON.parse(JSON.stringify(migrated));
      Object.assign(copy.run.player,bad);
      assert.throws(()=>parseProfile(JSON.stringify(copy)));
    }
    for (const effects of [{burn:{damage:3,left:42}},{freeze:{damage:3,left:1}},{bogus:{damage:1,left:2}}]) {
      const copy=JSON.parse(JSON.stringify(migrated));
      copy.run.monsters[0].effects=effects;
      assert.throws(()=>parseProfile(JSON.stringify(copy)));
    }
  `);
});

test('bleeding weakens melee hits through the last tick and expires before the next turn', () => {
  game()(`
    hall(FLOOR); const orc=spawn('orc',4,5); player.hp=player.maxhp=60;
    Math.random=()=>.5;
    inflict(orc,'bleed',3,2);
    for (let i=0;i<3;i++) endTurn();
    assert.equal(orc.hp,22);
    assert.equal(player.hp,39);
    endTurn(); assert.equal(orc.hp,22); assert.equal(player.hp,29);
  `);
});

test('class gear keeps all base stats, rarity bonuses and salvage prices across both paths', () => {
  game()(`
    const names=new Set();
    const expected={
      knight:['Rusty Sword','Worn Tunic','Runeblade','Mythril Plate'],
      rogue:['Iron Dagger','Tattered Leathers','Deathfangs','Nightweave Armor'],
      mage:['Wooden Staff','Faded Robes','Staff of Eternity','Celestial Robes']
    };
    for (const hero of Object.keys(HEROES)) {
      startPlaying(hero);
      const items=[equipped('weapon'),equipped('armor'),{kind:'weapon',tier:5},{kind:'armor',tier:4}];
      assert.deepEqual(items.map(it=>gearName(it)),expected[hero]);
      assert.equal(pAtk(),5);assert.equal(pDef(),0);
      for (const [id,path] of Object.entries(PATHS)) {
        if (path.hero!==hero) continue;
        player.path=id;
        for (const kind of ['weapon','armor']) {
          for (let i=0;i<5;i++) {
            const tier=kind==='weapon'?i+1:i;
            const base=(kind==='weapon'?[2,4,6,9,12]:[0,1,3,5,7])[i];
            for (let rarity=0;rarity<5;rarity++) {
              const it={kind,tier,rarity,found:3};
              names.add(gearName(it));
              assert.equal(gearPower(it),base+rarity);
              assert.equal(salvageValue(it),3*(5*tier+3*rarity));
              assert.equal(gearArt(it),hero+'-'+kind+'-'+tier);
            }
          }
        }
      }
    }
    assert.equal(names.size,30);
  `);
});

test('Phase 7 gear resolves from the saved hero without rerolling loot or changing prices', () => {
  const storage=memoryStorage();
  game(storage)(`
    startPlaying('mage');
    player.wpnRarity=3; player.wpnFound=1;
    player.pack=[{kind:'weapon',tier:2,rarity:1,found:1}];
    stock[3]={kind:'weapon',tier:1,rarity:2,price:41,left:1};
    stock[4]={kind:'armor',tier:2,rarity:3,price:74,left:0};
    items.push({kind:'armor',tier:3,rarity:2,x:2,y:3,seen:true});
    checkpoint();
  `);
  game(storage,false)(`
    const incoming=JSON.parse(localStorage.getItem('emberfall_slot_0'));
    restoreRun(profile.run);
    assert.equal(gearTitle(equipped('weapon')),'Epic Wooden Staff');
    assert.equal(gearPower(equipped('weapon')),5);
    assert.equal(gearTitle(player.pack[0]),'Uncommon Apprentice Staff');
    assert.equal(salvageValue(player.pack[0]),13);
    assert.equal(gearTitle(stock[3]),'Rare Wooden Staff');
    assert.equal(gearTitle(stock[4]),'Epic Enchanted Robes');
    assert.equal(gearTitle(items.at(-1)),'Rare Archmage Robes');
    checkpoint();
    const saved=parseProfile(JSON.stringify(profile));
    assert.deepEqual(saved.run.items,incoming.run.items);
    assert.deepEqual(saved.run.stock,incoming.run.stock);
    assert.deepEqual(saved.run.player.pack,incoming.run.player.pack);
  `);
});

test('weapon attacks are single melee strikes with class-specific feedback and no extra turns', () => {
  game()(`
    for (const [hero,style] of Object.entries({knight:'sword',rogue:'dagger',mage:'staff'})) {
      startPlaying(hero); hall(FLOOR); player.wpn=5;
      const foe=spawn('orc',5,5);
      assert.equal(meleeEffect,null);
      playerMove(1,0);
      assert.equal(player.x,4); assert.equal(foe.hp,foe.maxhp);
      const random=Math.random;
      Math.random=()=>.4;
      assert.ok(playerMove(1,0));
      Math.random=random;
      assert.equal(foe.hp,foe.maxhp-(pAtk()-foe.def));
      assert.equal(player.x,4);
      assert.equal(meleeEffect.tier,5);
      assert.equal(EQUIPMENT[player.hero].swing,style);
      endTurn();assert.equal(turn,1);
    }
  `);
});

for(const path of [null,'paladin','berserker']){
  test((path||'knight')+' starts a punch with unchanged melee damage and turn count',()=>{
    game()(`
      hall(FLOOR);
      player.path=${JSON.stringify(path)};
      player.wpn=0;
      const foe=spawn('orc',4,5);
      const random=Math.random;
      Math.random=()=>.4;
      assert.ok(playerMove(1,0));
      Math.random=random;
      assert.equal(meleeEffect.tier,0);
      assert.equal(meleeEffect.x,1);
      assert.equal(foe.hp,foe.maxhp-Math.max(1,pAtk()-foe.def));
      assert.equal(turn,0);
      endTurn();
      assert.equal(turn,1);
    `);
  });
}

test('all 49 equipment, gem and forge icons and 225 equipped hero sprites have distinct, unclipped pixel designs', () => {
  const run=game();
  run(`document.createElement=()=>({getContext:()=>({fillRect(){}})});`);
  for (const file of ['01-pixel-art','01-hero-art','01-path-art','09-equipment-art','09-loot-art','09-trophy-art']) {
    run(readFileSync(join(__dirname,'../src/scripts',file+'.js'),'utf8'));
  }
  run(`
    function checkArt(key) {
      const {rows,img}=SPR[key];
      const left=(img.width-Math.max(...rows.map(r=>r.length)))>>1;
      const top=(img.height-rows.length)>>1;
      rows.forEach((row,y)=>{
        for (let x=0;x<row.length;x++) {
          if (row[x]==='.') continue;
          assert.ok(paint[row[x]],key);
          assert.ok(x+left>0 && x+left<img.width-1 && y+top>0 && y+top<img.height-1,key);
        }
      });
      return rows.join('/');
    }
    const portraits=new Set(),icons=new Set();
    for (const hero of Object.keys(HEROES)) {
      const paths=Object.keys(PATHS).filter(id=>PATHS[id].hero===hero);
      for (let wpn=1;wpn<=5;wpn++) {
        icons.add(checkArt(gearArt({kind:'weapon',tier:wpn},hero)));
        icons.add(checkArt(gearArt({kind:'armor',tier:wpn-1},hero)));
        for (let arm=0;arm<5;arm++) for (const path of [null,...paths]) {
          const p={hero,path,wpn,arm};
          portraits.add(checkArt(outfitArt(p)));
          assert.notEqual(outfitArt(p,true),outfitArt(p));
        }
      }
    }
    assert.equal(icons.size,30);
    assert.equal(portraits.size,225);
    checkArt('aurora');
    for(const hero of Object.keys(HEROES)) {
      const paths=Object.keys(PATHS).filter(k=>PATHS[k].hero===hero);
      for(const path of [null,...paths]) for(const swing of [false,true]){
        const p={hero,path,wpn:5,arm:4};
        const styles=Object.keys(REGALIA).map(id=>checkArt(outfitArt(p,swing,id)));
        assert.equal(new Set(styles).size,6);
      }
    }
    const accessoryIcons=new Set();
    for (const kind of Object.keys(ACCESSORIES)) {
      for (const set of Object.keys(SETS)) {
        const key=gearArt({kind,set});
        accessoryIcons.add(checkArt(key).replace(/[A-Za-z]/g,ch=>finishes[set][ch] || paint[ch]));
      }
    }
    assert.equal(accessoryIcons.size,15);
    assert.equal(new Set([...Object.keys(GEMS),'anvil'].map(checkArt)).size,4);
  `);
});

test('each depth offers set pieces, loose stones and gem stock with valid rarity rolls',()=>{
  game()(`
    for (depth=1;depth<=MAXD;depth++) {
      genLevel();
      const pieces=items.filter(it=>isAccessory(it.kind));
      assert.equal(pieces.length,2);
      assert.equal(pieces[0].kind,Object.keys(ACCESSORIES)[(depth-1)%5]);
      assert.ok(items.some(it=>isGem(it.kind)));
      assert.equal(stock.filter(it=>isGem(it.kind)).length,3);
      assert.ok(stock.some(it=>isAccessory(it.kind)));
      for (const it of [...items,...stock].filter(isGear)) {
        assert.ok(validEquipment(it));
        assert.equal(it.affixes.length,[0,1,1,2,2][it.rarity]);
      }
      assert.ok(validRun(captureRun()));
    }
    for (const kind of Object.keys(SLOTS)) {
      const it=makeGear(kind,true,false,4);
      assert.equal(new Set(it.affixes).size,2);
      assert.ok(legendOf(it)?.text);
    }
  `);
});

test('matching set thresholds follow swaps and a wearable amulet never grants victory',()=>{
  game()(`
    hall(FLOOR);
    const piece=(kind,set)=>({kind,tier:1,rarity:0,set});
    const base=pAtk();
    for (const kind of ['helmet','boots','pendant']) {
      const it=piece(kind,'cinder');
      items.push(it);pickup(it);
    }
    assert.equal(state,'play');
    assert.equal(gearBonuses().impact,3);assert.equal(pAtk(),base+1);
    openMenu('pack');
    for (const kind of ['helmet','boots','pendant']) {
      collectGear(piece(kind,'grove'));
      const changes=setChanges(player.pack[0]);
      if (kind==='helmet') assert.deepEqual(changes,['Lose Cinder · +1 ATK']);
      if (kind==='boots') assert.deepEqual(changes,['Lose Cinder · +3 critical damage','Gain Wildwood · +4 potion HP']);
      if (kind==='pendant') assert.deepEqual(changes,['Gain Wildwood · +1 HP per kill']);
      equipFromPack(player.pack[0]);
      assert.equal(pAtk(),base);
    }
    assert.equal(gearBonuses().impact,0);assert.equal(gearBonuses().drain,1);
    assert.equal(potionHealing(),20);
    player.hp-=3;kill(spawn('rat',4,5));
    assert.equal(player.hp,player.maxhp-2);
    for (const kind of ['helmet','boots','pendant']) {
      collectGear(piece(kind,'prism'));equipFromPack(player.pack[0]);
    }
    assert.equal(gearBonuses().dodge,5);assert.equal(pDef(),1);
    assert.equal(gearBonuses().drain,0);assert.equal(player.pack.length,6);
    closeMenu();
    assert.ok(!player.amulet);
    depth=10;genLevel();
    const quest={kind:'amulet'};items.push(quest);pickup(quest);
    assert.ok(player.amulet);
    assert.equal(state,'play');
  `);
});

test('the blacksmith checks costs, slot and enchantment bounds without spending turns',()=>{
  game()(`
    const base=pAtk();
    player.gold=100;
    assert.equal(forgeGear('weapon','upgrade'),false);
    openMenu('forge');
    assert.equal(forgeGear('armor','upgrade'),false);
    assert.equal(forgeGear('helmet','upgrade'),false);
    assert.equal(forgeGear('weapon','reroll',-1),false);
    assert.equal(forgeGear('weapon','reroll',1),false);
    assert.ok(forgeGear('weapon','reroll',0));
    assert.equal(equipped('weapon').affixes.length,1);
    assert.ok(forgeGear('weapon','upgrade'));assert.ok(forgeGear('weapon','upgrade'));
    assert.equal(forgeGear('weapon','upgrade'),false);
    assert.equal(player.gold,61);assert.equal(pAtk(),base+2);
    collectGear({kind:'weapon',tier:5,rarity:3,affixes:['keen','cruel']});
    assert.equal(equipped('weapon').forge,2);
    menu='pack';equipFromPack(player.pack[0]);menu='forge';
    assert.ok(forgeGear('weapon','reroll',1));
    const mods=equipped('weapon').affixes;
    assert.equal(mods[0],'keen');assert.ok(!['keen','cruel'].includes(mods[1]));
    assert.equal(player.gold,54);
    player.gold=6;
    assert.equal(forgeGear('weapon','reroll',0),false);
    assert.equal(forgeGear('weapon','upgrade'),false);
    assert.deepEqual(equipped('weapon').affixes,mods);
    assert.equal(player.gold,6);assert.equal(turn,0);
  `);
});

test('buying, socketing, exchanging and salvaging conserve every gemstone',()=>{
  game()(`
    player.gold=100;
    openMenu('trade');
    const ruby=stock.find(it=>it.kind==='ruby');
    assert.ok(purchase(ruby));assert.equal(purchase(ruby),undefined);
    assert.equal(player.gold,94);assert.equal(player.gems.ruby,1);
    const stone={kind:'sapphire'};items.push(stone);pickup(stone);
    menu='forge';
    assert.equal(forgeGear('weapon','socket','emerald'),false);
    assert.ok(forgeGear('weapon','socket','ruby'));
    assert.equal(gearBonuses().impact,3);
    assert.ok(forgeGear('weapon','socket','sapphire'));
    assert.equal(gearBonuses().impact,0);assert.equal(gearBonuses().ward,1);
    assert.equal(player.gems.ruby,1);
    assert.ok(forgeGear('weapon','remove'));assert.equal(forgeGear('weapon','remove'),false);
    assert.equal(player.gems.sapphire,1);
    assert.ok(forgeGear('weapon','socket','ruby'));
    collectGear({kind:'weapon',tier:3,rarity:2});
    assert.equal(equipped('weapon').gem,'ruby');
    menu='pack';equipFromPack(player.pack[0]);
    assert.equal(gearBonuses().impact,0);
    const old=player.pack[0];salvage(old);salvage(old);
    assert.deepEqual(player.gems,{ruby:1,sapphire:1,emerald:0});
    assert.equal(player.gold,99);assert.equal(turn,0);
  `);
});

test('campaign guardians offer a tier 2 weapon, Epic or better weapon, Legendary accessory, then Amulet',()=>{
  game()(`
    for (const floor of [3,6,9,10]) {
      depth=floor;genLevel();
      const boss=floorBoss(), old=new Set(items);
      if (floor===9) items.push({kind:'potion',x:boss.x,y:boss.y});
      kill(boss);
      const reward=items.find(it=>!old.has(it) && it.kind!=='potion');
      if (floor===10) {assert.equal(reward.kind,'amulet');continue;}
      if (floor===3) {
        assert.equal(reward.tier,2);
        assert.ok(reward.rarity>=1);
      }
      if (floor===6) assert.ok(reward.rarity>=3);
      if (floor===9) assert.ok(reward.rarity>=4);
      assert.ok(floor<9?reward.kind==='weapon':isAccessory(reward.kind));
      assert.equal(itemAt(reward.x,reward.y),reward);
      assert.ok(validEquipment(reward));
    }
  `);
});

test('legendary weapons modify their class power and Attuned adds damage',()=>{
  game()(`
    for (const hero of Object.keys(HEROES)) {
      startPlaying(hero);hall(FLOOR);
      collectGear({kind:'weapon',tier:2,rarity:4,affixes:['attuned','keen']});
      assert.equal(itemName(equipped('weapon')),LEGENDS[hero].name);
      const foe=spawn('orc',4,5);
      foe.hp=foe.maxhp=100;
      player.hp-=5;
      assert.ok(usePower());
      const base=hero==='mage'?pAtk()+2:(hero==='rogue'?2:1)*pAtk()-foe.def;
      assert.equal(foe.hp,100-base-1);
      assert.equal(player.hp,player.maxhp-(hero==='knight'?3:5));
      assert.equal(cooldown(),heroOf().cooldown-(hero==='mage'?2:0));
      if (hero==='rogue') assert.deepEqual(foe.effects.bleed,{left:3,damage:3});
    }
  `);
});

test('legendary armor and accessories protect against hazards and alter combat and potion effects',()=>{
  game()(`
    hall(FLOOR);
    const relic=kind=>collectGear({kind,tier:1,rarity:4,...(kind==='armor'?{}:{set:'cinder'})});
    const foe=spawn('drake',4,5);
    relic('helmet');relic('boots');
    foe.cast=[idx(3,5)];resolveStrike(foe);
    traps.add(idx(3,5));hazards.add(idx(3,5));onEnter();
    assert.equal(player.hp,player.maxhp-6);
    relic('gloves');relic('armor');
    Math.random=()=>.1;
    attack(player,foe);
    assert.deepEqual(foe.effects.burn,{left:3,damage:3});
    player.hp=9;attack(foe,player);
    assert.equal(player.hp,9-Math.ceil((foe.atk-pDef()-1)/2));
    relic('ring');relic('pendant');
    turn=13;player.readyTurn=18;
    kill(spawn('rat',5,5));assert.equal(cooldown(),4);
    assert.ok(useItem(1));assert.equal(cooldown(),0);
    assert.equal(player.skillReady,0);
    assert.ok(validRun(captureRun()));
    player.lvl=2;openMenu('skills');assert.ok(learnSkill('paladin'));closeMenu();
    player.skillReady=20;
    kill(spawn('rat',6,5));assert.equal(skillCooldown(),6);
    player.potions++;player.hp=1;
    assert.ok(useItem(1));assert.equal(skillCooldown(),0);
  `);
});

test('old saves gain empty slots and a forged loadout survives export, reload and profile switching',()=>{
  const storage=memoryStorage();
  game(storage)(`
    const old=JSON.parse(JSON.stringify(profile));
    delete old.run.player.trinkets; delete old.run.player.gems;
    restoreRun(parseProfile(JSON.stringify(old)).run);
    assert.deepEqual(player.trinkets,{});assert.equal(player.gems.ruby,0);
    depth=3;genLevel();
    collectGear({kind:'ring',tier:1,rarity:2,set:'grove',affixes:['gilded']});
    player.gold=200;player.gems.emerald=1;openMenu('forge');
    assert.ok(forgeGear('ring','socket','emerald'));assert.ok(forgeGear('ring','upgrade'));
    assert.ok(forgeGear('weapon','upgrade'));
    assert.equal(player.gold,152);
    const raw=JSON.stringify(profile);
    restoreRun(parseProfile(raw).run);
    assert.equal(gearBonuses().fortune,14);assert.equal(gearBonuses().crit,3);
    for (const corrupt of [
      p=>p.gems.ruby=-1,p=>p.wpnMods.forge=5,p=>p.wpnMods.relic='sun',p=>p.trinkets.ring.relic='unknown',p=>p.trinkets.ring.kind='boots',
      p=>p.trinkets.ring.found=0,p=>p.trinkets.ring.set='unknown',
      p=>p.trinkets.ring.affixes=['keen','keen'],p=>p.trinkets.ring.gem='glass'
    ]) {
      const copy=JSON.parse(raw);corrupt(copy.run.player);
      assert.throws(()=>parseProfile(JSON.stringify(copy)));
    }
    state='title';selectSlot(1);startPlaying('mage');
    assert.equal(equipped('ring'),null);
    state='title';selectSlot(0);
  `);
  game(storage,false)(`
    restoreRun(profile.run);
    assert.equal(equipped('ring').gem,'emerald');
    assert.equal(equipped('weapon').forge,1);
    const money={kind:'gold',amt:100};items.push(money);pickup(money);
    assert.equal(player.gold,266);
  `);
});

test('sockets alter actual critical hits and charged damage only while equipped',()=>{
  game()(`
    hall(FLOOR);
    const foe=spawn('watcher',4,5);
    foe.hp=100;
    player.gems={ruby:1,emerald:1,sapphire:1};
    collectGear({kind:'ring',tier:1,set:'grove',rarity:0});
    openMenu('forge');
    assert.ok(forgeGear('weapon','socket','ruby'));
    assert.ok(forgeGear('ring','socket','emerald'));
    closeMenu();Math.random=()=>.10;
    const damage=Math.max(1,pAtk()-foe.def-1);
    attack(player,foe);assert.equal(foe.hp,100-2*damage-3);
    openMenu('forge');assert.ok(forgeGear('ring','socket','sapphire'));closeMenu();
    const hp=foe.hp;
    attack(player,foe);assert.equal(foe.hp,hp-damage);
    foe.cast=[idx(3,5)];resolveStrike(foe);
    assert.equal(player.hp,player.maxhp-10);
  `);
});

test('optional sites, elite modifiers and disguised chests leave the opening chest and guardians alone',()=>{
  game()(`
    const mods=new Set(),kinds=new Set();
    for (let d=1;d<=MAXD;d++) {
      depth=d;genLevel();
      assert.ok(validRun(captureRun()));
      assert.equal(monsters.filter(m=>m.elite).length,d>=5?2:1);
      for (const m of monsters.filter(m=>m.elite)) {
        mods.add(m.elite);assert.ok(!m.boss && !MON[m.type].special);
      }
      if (depth===1) assert.equal(dungeon.mimic,null);
      if (depth===2) assert.ok(dungeon.mimic);
      if (dungeon.mimic!==null) {
        const k=dungeon.mimic;
        assert.equal(map[k],CHEST);
        assert.ok(!inRoom(rooms[0],k%W,k/W|0));
      }
      for (const s of dungeon.sites) {
        kinds.add(s.kind);
        assert.equal(map[s.k],SITE);
        assert.ok(!traps.has(s.k) && !hazards.has(s.k));
        assert.ok(!monsterAt(s.k%W,s.k/W|0) && !itemAt(s.k%W,s.k/W|0));
        if (floorBoss()) assert.notEqual(s.room,rooms.length-1);
      }
    }
    assert.equal(mods.size,4);assert.equal(kinds.size,4);
  `);
});

test('elite stats apply once and vampirism heals only damage actually dealt',()=>{
  game()(`
    hall(FLOOR);
    const a=spawn('rat',4,5),b=spawn('rat',5,5),c=spawn('rat',6,5);
    makeElite(a,'iron');makeElite(b,'fierce');makeElite(c,'stout');
    makeElite(a,'iron');
    assert.equal(a.def,2);assert.equal(b.atk,5);assert.equal(c.maxhp,9);
    const vampire=spawn('orc',7,5);
    makeElite(vampire,'leech');
    vampire.hp=5;Math.random=()=>.5;
    attack(vampire,player);assert.equal(vampire.hp,8);
    Math.random=()=>.99;attack(vampire,player);assert.equal(vampire.hp,8);
    const before=player.gold;
    kill(vampire);assert.equal(player.gold,before+3);
  `);
});

test('treasure goblins flee, pause, expire without kill credit and pay on capture',()=>{
  game()(`
    hall(FLOOR);
    const runner=spawn('treasure',4,5);
    monstersAct();
    assert.equal(runner.x,5);assert.equal(runner.escape,6);
    monstersAct();assert.equal(runner.x,5);
    for (let i=0;i<5;i++) monstersAct();
    assert.equal(monsters.length,0);
    assert.equal(player.kills,0);assert.equal(player.gold,0);
    assert.equal(player.hp,player.maxhp);
    const caught=spawn('treasure',4,5);
    kill(caught);
    assert.equal(player.gold,12);assert.equal(player.kills,1);
    assert.equal(Object.values(player.gems).reduce((a,b)=>a+b),1);
  `);
});

test('mimics reveal without a free attack and preserve the original loot through save and reload',()=>{
  const store=memoryStorage();
  game(store)(`
    hall(CHEST);
    dungeon.mimic=idx(4,5);
    items.push({kind:'gold',amt:23,x:4,y:5,seen:true});
    travel=[idx(5,5)];
    assert.ok(playerMove(1,0));endTurn();
    assert.equal(player.hp,player.maxhp);
    assert.equal(dungeon.mimic,null);assert.equal(items.length,0);
    assert.equal(player.gold,0);assert.equal(travel.length,0);
    assert.equal(map[idx(4,5)],EMPTY_CHEST);
    assert.equal(monsters[0].type,'mimic');
  `);
  game(store,false)(`
    restoreRun(profile.run);
    const m=monsterAt(4,5);assert.equal(m.hoard.amt,23);
    kill(m);kill(m);assert.equal(player.kills,1);assert.equal(player.gold,28);assert.equal(items.length,0);
    assert.ok(playerMove(1,0));assert.equal(player.gold,28);
  `);
});

function encounterGame(store) {
  const run=game(store);
  run(`
    function approach(kind,d) {
      depth=d;genLevel();monsters=[];dungeon.event=null;
      const site=dungeon.sites.find(s=>s.kind===kind);
      assert.ok(site,kind);
      const x=site.k%W,y=site.k/W|0;
      const [a,b]=DIRS.slice(0,4).find(([a,b])=>!solid(x-a,y-b));
      player.x=x-a;player.y=y-b;
      computeFOV();computeDist();
      assert.equal(playerMove(a,b),false);
      assert.equal(menu,'site');assert.equal(activeSite,site);
      return site;
    }
  `);
  return run;
}

test('shrine outcomes persist, can be declined and expire when the floor changes',()=>{
  encounterGame(memoryStorage())(`
    let shrine=approach('shrine',1);
    closeMenu();
    assert.equal(chooseSite(shrine,'shrine'),false);
    assert.equal(turn,0);assert.equal(dungeon.aura,null);
    visitSite(shrine.k);
    shrine.fate='blessing';
    const atk=pAtk(),def=pDef();
    assert.ok(chooseSite(shrine,'shrine'));
    assert.equal(turn,1);assert.equal(pAtk(),atk+2);assert.equal(pDef(),def+1);
    assert.equal(chooseSite(shrine,'shrine'),false);
    restoreRun(parseProfile(JSON.stringify(profile)).run);
    assert.equal(dungeon.aura,'blessing');assert.equal(pAtk(),atk+2);
    shrine=approach('shrine',3);
    assert.equal(pAtk(),atk);assert.equal(pDef(),def);
    shrine.fate='curse';
    assert.ok(chooseSite(shrine,'shrine'));
    const attacker=spawn('rat',4,5);Math.random=()=>.5;
    const hp=player.hp;
    attack(attacker,player);
    assert.equal(player.hp,hp-attacker.atk-3);
  `);
});

test('one potion rescues one scout and a voluntary duel never changes the guardian seal',()=>{
  encounterGame(memoryStorage())(`
    const scout=approach('rescue',2);
    player.potions=0;
    assert.equal(chooseSite(scout,'rescue'),false);assert.equal(turn,0);
    player.potions=1;
    const before=profile.embers;
    assert.ok(chooseSite(scout,'rescue'));
    assert.equal(turn,1);assert.equal(player.potions,0);
    assert.equal(player.scrollMap,1);assert.equal(profile.embers,before+2);
    assert.equal(chooseSite(scout,'rescue'),false);
    const duel=approach('duel',2);
    const oldHP=player.hp;
    assert.ok(chooseSite(duel,'duel'));
    assert.equal(player.hp,oldHP);
    const sentinel=monsters.find(m=>m.type==='sentinel');
    assert.ok(sentinel && !sentinel.boss && !stairsSealed());
    kill(sentinel);
    assert.ok(gearNotice.it.rarity>=3);
    assert.equal(floorBoss(),undefined);
    assert.equal(player.potions,1);
  `);
});

test('rune mistakes reset progress, partial answers persist and solving carves the tunnel once',()=>{
  encounterGame(memoryStorage())(`
    const s=approach('puzzle',1);
    const [a,b,c]=s.order;
    assert.ok(s.tunnel.every(n=>map[n]===WALL));
    chooseSite(s,a);chooseSite(s,c);assert.equal(s.progress,0);
    chooseSite(s,a);assert.equal(s.progress,1);assert.equal(turn,0);
    restoreRun(parseProfile(JSON.stringify(profile)).run);
    visitSite(s.k);
    const resumed=activeSite;
    assert.equal(resumed.progress,1);
    chooseSite(resumed,b);
    assert.equal(chooseSite(resumed,c),true);
    assert.equal(turn,1);
    assert.ok(s.tunnel.every(n=>map[n]===FLOOR));
    assert.equal(map[s.k],FLOOR);
    assert.ok(map.includes(CRACKED_WALL));
    assert.equal(chooseSite(resumed,c),false);
    assert.equal(Object.values(player.gems).reduce((a,b)=>a+b),1);
    assert.ok(validRun(captureRun()));
  `);
});

test('room events trigger once, interrupt travel and give the player time to react',()=>{
  game()(`
    hall(FLOOR);rooms=[{x:4,y:4,w:3,h:3}];
    dungeon.event={kind:'cache',room:0};
    enterEvent();assert.equal(player.scrollTele,0);
    travel=[idx(5,5)];
    playerMove(1,0);assert.equal(player.scrollTele,1);assert.equal(travel.length,0);
    enterEvent();assert.equal(player.scrollTele,1);
    dungeon.event={kind:'spring',room:0};player.hp-=10;player.readyTurn=9;player.poison=2;
    enterEvent();assert.equal(player.hp,player.maxhp-2);assert.equal(cooldown(),0);assert.equal(player.poison,0);
    map[idx(4,4)]=FLOOR;map[idx(4,6)]=FLOOR;
    dungeon.event={kind:'swarm',room:0};
    enterEvent();assert.equal(monsters.length,2);
    monstersAct();assert.equal(player.hp,player.maxhp-2);
    assert.equal(dungeon.event,null);
  `);
});

test('pre-encounter runs resume and malformed encounter data is rejected',()=>{
  encounterGame(memoryStorage())(`
    const s=approach('puzzle',1);
    checkpoint();
    const raw=JSON.stringify(profile);
    for (const change of [
      d=>d.aura='unknown',d=>d.mimic=-1,d=>d.event={kind:'spring',room:999},
      d=>d.sites.find(s=>s.kind==='puzzle').order=['Sun','Sun','Moon'],
      d=>d.sites.find(s=>s.kind==='puzzle').tunnel=[0],
      d=>d.sites.find(s=>s.kind==='puzzle').progress=3
    ]) {
      const data=JSON.parse(raw);change(data.run.dungeon);
      assert.throws(()=>parseProfile(JSON.stringify(data)));
    }
    const old=JSON.parse(raw);
    for (const site of old.run.dungeon.sites) old.run.map[site.k]=FLOOR;
    delete old.run.dungeon;
    restoreRun(parseProfile(JSON.stringify(old)).run);
    assert.deepEqual(dungeon,freshDungeon());
    assert.ok(validRun(captureRun()));
  `);
});

test('Emberfall rebuilds in two stages per profile and only between runs',()=>{
  const store=memoryStorage();
  game(store,false)(`
    const t=profile.town;
    assert.equal(t.wood,4);
    assert.equal(townAction('brew'),false);
    assert.ok(townAction('build','alchemist'));
    assert.equal(t.wood,1);
    assert.equal(townAction('build','alchemist'),false);
    assert.ok(townAction('brew'));
    startPlaying();
    assert.equal(player.potions,2);
    assert.equal(t.potions,0);
    t.wood=10;
    assert.equal(townAction('build','alchemist'),false);
    die();
    assert.ok(townAction('build','alchemist'));
    assert.equal(townAction('build','alchemist'),false);
    for(let i=0;i<3;i++)assert.ok(townAction('brew'));
    assert.equal(townAction('brew'),false);
    assert.equal(t.wood,2);
    selectSlot(1);assert.deepEqual(profile.town,freshTown());
    selectSlot(0);
  `);
  game(store,false)(`
    assert.equal(profile.town.ranks.alchemist,2);
    startPlaying();assert.equal(player.potions,4);
    die();startPlaying();assert.equal(player.potions,1);
  `);
});

test('the village smith charges only for valid work and prepares one class weapon',()=>{
  game(memoryStorage(),false)(`
    const t=profile.town,it=t.starter;
    t.wood=14;
    assert.equal(townAction('temper',it),false);
    townAction('build','smith');
    assert.ok(townAction('temper',it));
    assert.equal(townAction('temper',it),false);
    assert.equal(townAction('temper',{...it}),false);
    townAction('build','smith');
    assert.ok(townAction('temper',it));
    assert.equal(townAction('enchant',it,1),false);
    assert.ok(townAction('enchant',it,0));
    const old=it.affixes[0];
    assert.ok(townAction('enchant',it,0));assert.notEqual(it.affixes[0],old);
    assert.equal(t.wood,2);
    assert.ok(validTown(t));
    startPlaying('mage');
    assert.equal(gearName(equipped('weapon')),'Wooden Staff');
    assert.equal(equipped('weapon').forge,2);
    assert.deepEqual(equipped('weapon').affixes,it.affixes);
    assert.deepEqual(t.starter,freshStarter());
    die();startPlaying('knight');assert.equal(pAtk(),5);
  `);
});

test('Temple blessings stack with Legacy and preparations wait for a new run',()=>{
  const store=memoryStorage();
  game(store)(`
    checkpoint();state='title';
    profile.embers=10;profile.town.wood=20;profile.upgrades.heart=1;
    townAction('build','temple');
    assert.equal(townAction('bless','stone'),false);
    assert.ok(townAction('bless','life'));
    assert.equal(townAction('bless','life'),false);
    townAction('build','temple');
    assert.ok(townAction('bless','stone'));
    townAction('build','tavern');
    assert.equal(townAction('hire','owl'),false);
    assert.ok(townAction('hire','fox'));
    assert.equal(profile.embers,0);
    townAction('build','alchemist');townAction('brew');
  `);
  game(store,false)(`
    restoreRun(profile.run);
    assert.deepEqual([player.hp,player.baseDef,player.companion,player.potions],[30,0,null,1]);
    die();startPlaying();
    assert.deepEqual([player.hp,player.maxhp,player.baseDef,player.companion,player.potions],[35,35,1,'fox',2]);
    hall(FLOOR);player.hp-=6;
    for(let i=0;i<2;i++)kill(spawn('rat',4,5));
    assert.equal(player.hp,29);
    kill(spawn('rat',4,5));assert.equal(player.hp,31);
    die();startPlaying('rogue');
    assert.deepEqual([player.hp,player.baseDef,player.companion,player.potions],[31,1,null,1]);
  `);
});

test('the dusk owl empowers F and cannot be hired alongside a fox',()=>{
  game(memoryStorage(),false)(`
    profile.embers=2;profile.town.wood=8;
    townAction('build','tavern');townAction('build','tavern');
    assert.ok(townAction('hire','owl'));
    assert.equal(townAction('hire','fox'),false);
    assert.equal(profile.embers,1);
    startPlaying('mage');hall(FLOOR);
    const target=spawn('rat',4,5);
    target.hp=target.maxhp=50;target.def=0;
    assert.ok(usePower());
    assert.equal(target.hp,50-pAtk()-3);
  `);
});

test('Guild contracts span deaths, stop at their target and pay exactly once',()=>{
  const store=memoryStorage();
  game(store,false)(`
    townAction('build','guild');
    assert.equal(townAction('accept','boss'),false);
    assert.ok(townAction('accept','hunt'));
    assert.equal(townAction('accept','aid'),false);
    startPlaying();hall(FLOOR);
    for(let i=0;i<4;i++)kill(spawn('rat',4,5));
    die();assert.equal(townAction('claim','hunt'),false);
  `);
  game(store,false)(`
    const t=profile.town;
    assert.equal(t.contract.progress,4);
    startPlaying();hall(FLOOR);
    for(let i=0;i<8;i++)kill(spawn('rat',4,5));
    assert.equal(t.bestiary.rat,12);assert.equal(t.contract.progress,10);
    die();
    const before=profile.embers,total=profile.earned;
    assert.equal(townAction('claim','aid'),false);
    assert.ok(townAction('claim','hunt'));
    assert.equal(townAction('claim','hunt'),false);
    assert.equal(t.wood,3);assert.equal(profile.embers,before+1);assert.equal(profile.earned,total+1);
  `);
});

test('guardian and elite bounties distinguish targets and record timber and lore',()=>{
  game(memoryStorage(),false)(`
    const t=profile.town;
    t.wood=8;townAction('build','guild');townAction('build','guild');
    townAction('accept','boss');startPlaying();
    for(const d of [3,6]){
      depth=d;recordFloor();genLevel();
      const guardian=floorBoss();
      kill(guardian);kill(guardian);
    }
    assert.equal(t.contract.progress,2);
    assert.equal(t.wood,3);assert.equal(player.timber,3);
    assert.deepEqual(t.lore,['descent','warden','briar']);
    die();assert.ok(townAction('claim','boss'));
    assert.ok(townAction('accept','elite'));
    startPlaying();hall(FLOOR);
    kill(spawn('rat',4,5));kill(spawn('sentinel',4,5));
    assert.equal(t.contract.progress,0);
    for(let i=0;i<3;i++){
      const rat=spawn('rat',4,5);makeElite(rat,'iron');kill(rat);
    }
    die();assert.ok(townAction('claim','elite'));
    assert.equal(t.wood,12);
  `);
});

test('scout rescue gives timber, a chronicle and Guild credit once',()=>{
  encounterGame(memoryStorage())(`
    die();townAction('build','guild');townAction('accept','aid');startPlaying();
    const s=approach('rescue',2);
    assert.ok(chooseSite(s,'rescue'));
    assert.equal(chooseSite(s,'rescue'),false);
    const t=parseProfile(JSON.stringify(profile)).town;
    assert.equal(t.wood,2);assert.equal(t.contract.progress,1);
    assert.deepEqual(t.lore,['scout']);
    die();assert.ok(townAction('claim','aid'));
  `);
});

test('Treasury moves gear without duplication and limits returns to the original save',()=>{
  const store=memoryStorage();
  game(store)(`
    depth=6;genLevel();
    collectGear({kind:'ring',tier:1,rarity:3,set:'grove'});
    for(let i=0;i<3;i++)collectGear({kind:'ring',tier:1,rarity:2,set:'prism',gem:'emerald',affixes:['keen']});
    checkpoint();state='title';
    const t=profile.town,bag=profile.run.player.pack;
    t.wood=10;townAction('build','treasury');townAction('build','smith');
    const ring=bag[0];
    assert.equal(townAction('deposit',player.trinkets.ring),false);
    assert.ok(townAction('deposit',ring));
    assert.equal(townAction('deposit',ring),false);
    assert.ok(townAction('return',t.vault[0]));
    assert.equal(bag.at(-1).found,6);
    assert.ok(townAction('deposit',ring));
    assert.ok(townAction('temper',ring));
    assert.ok(townAction('deposit',bag[0]));
    assert.equal(townAction('deposit',bag[0]),false);
    assert.ok(townAction('pack',t.vault[0]));
    assert.equal(bag.length,1);
  `);
  game(store,false)(`
    const t=profile.town;
    restoreRun(profile.run);assert.equal(player.pack.length,1);
    assert.equal(t.vault.length,2);
    die();startPlaying('rogue');
    assert.equal(player.pack.length,1);assert.equal(t.vault.length,1);
    const it=player.pack[0];
    assert.deepEqual([it.found,it.set,it.gem,it.affixes[0],it.forge],[1,'prism','emerald','keen',1]);
    checkpoint();state='title';
    assert.equal(townAction('return',t.vault[0]),false);
    finishRun('retired',profile.run);startPlaying();
    assert.equal(player.pack.length,0);assert.equal(t.vault.length,1);
  `);
});

test('pre-village saves migrate and malformed town records are rejected',()=>{
  game(memoryStorage())(`
    const old=JSON.parse(JSON.stringify(profile));
    delete old.town;delete old.run.player.timber;delete old.run.player.companion;
    const migrated=parseProfile(JSON.stringify(old));
    assert.deepEqual(migrated.town,freshTown());
    assert.deepEqual(migrated.run,old.run);
    for(const bad of [
      {wood:-1},{potions:1},{companion:'fox'},{blessings:['life']},{bestiary:{rat:-1}},
      {lore:['warden','warden']},{starter:{...freshStarter(),affixes:['keen']}},
      {ranks:{...freshTown().ranks,guild:1},contract:{id:'hunt',progress:11}},
      {ranks:{...freshTown().ranks,treasury:1},vault:[{item:freshStarter(),packed:'yes',returnable:true}]}
    ])assert.throws(()=>parseProfile(JSON.stringify({...old,town:{...freshTown(),...bad}})),/Invalid village/);
  `);
});

test('a saved Lich arena without stairs opens on pickup and resumes the same story line',()=>{
  const store=memoryStorage();
  game(store)(`
    depth=10;genLevel();recordFloor();
    map[map.indexOf(STAIRS)]=FLOOR;
    const boss=floorBoss();monsters=[boss];
    player.x=boss.x;player.y=boss.y+1;
    kill(boss);
    while(menu==='level')chooseUpgrade(0);
    checkpoint();
    const old=JSON.parse(JSON.stringify(profile));
    delete old.campaign;
    profile=parseProfile(JSON.stringify(old));
    restoreRun(profile.run);
    assert.equal(map.includes(STAIRS),false);
    assert.ok(playerMove(0,-1));endTurn();
    assert.equal(map[idx(player.x,player.y)],STAIRS);
    assert.equal(profile.wins.knight,0);
    assert.ok(profile.feats.includes('amulet'));
    assert.equal(stairsSealed(),false);
    assert.equal(menu,'story');
    assert.equal(turn,1);
    advanceChapter(true);
    descend();assert.equal(depth,11);
    assert.equal(menu,'story');assert.equal(player.storyPage,0);
    advanceChapter();assert.equal(player.storyPage,1);
    assert.equal(turn,1);
  `);
  game(store,false)(`
    assert.equal(profile.best,11);
    restoreRun(profile.run);
    assert.equal(menu,'story');assert.equal(player.storyPage,1);
    assert.equal(turn,1);
    advanceChapter(true);
    assert.equal(menu,null);assert.equal(player.storyPage,undefined);
    assert.equal(turn,1);assert.equal(player.amulet,true);
    restoreRun(parseProfile(JSON.stringify(profile)).run);
    assert.equal(menu,null);assert.equal(depth,11);
  `);
});

test('every later guardian changes its warning pattern without moving a pending strike',()=>{
  game(memoryStorage())(`
    for(const d of [13,16,19,22,25]){
      depth=d;genLevel();
      const b=floorBoss(),skill=MON[b.type].skill;
      monsters=[b];player.x=b.x;player.y=b.y+1;
      const first=strikeTiles(b,skill);
      assert.ok(first.includes(idx(player.x,player.y)));
      prepareStrike(b);
      b.hp=Math.floor(b.maxhp/2);
      const second=strikeTiles(b,skill);
      assert.notDeepEqual(first.slice().sort(),second.slice().sort());
      for(const tiles of [first,second]){
        assert.ok(tiles.includes(idx(player.x,player.y)));
        assert.ok(DIRS.some(([x,y])=>canStep(player.x,player.y,x,y) &&
          !monsterAt(player.x+x,player.y+y) && !tiles.includes(idx(player.x+x,player.y+y))));
      }
      checkpoint();
      restoreRun(parseProfile(JSON.stringify(profile)).run);
      assert.deepEqual(floorBoss().cast,first);
      const [a,c]=DIRS.find(([x,y])=>canStep(player.x,player.y,x,y) &&
        !monsterAt(player.x+x,player.y+y) && !first.includes(idx(player.x+x,player.y+y)));
      player.x+=a;player.y+=c;
      const hp=player.hp;resolveStrike(floorBoss());assert.equal(player.hp,hp);
    }
  `);
});

test('lost pages are safe optional pickups and their Library entries survive death',()=>{
  const store=memoryStorage();
  game(store)(`
    for(let pass=0;pass<2;pass++)for(depth=1;depth<=25;depth++){
      if(depth===1)delete player.lastSealPattern; // Each pass starts a new descent.
      genLevel();
      const pages=items.filter(o=>o.kind==='folio');
      assert.equal(pages.length,[2,5,8,12,15,18,21,24].includes(depth)?1:0);
      if(!pages.length)continue;
      const {x,y}=pages[0],k=idx(x,y);
      assert.equal(map[k],FLOOR);
      assert.ok(!traps.has(k) && !hazards.has(k) && !monsterAt(x,y));
      checkpoint();restoreRun(parseProfile(JSON.stringify(profile)).run);
      player.x=x;player.y=y;onEnter();
      assert.ok(!itemAt(x,y) && profile.town.lore.includes('page'+depth));
    }
    depth=25;die();
  `);
  game(store,false)(`
    assert.deepEqual(profile.town.lore,['page2','page5','page8','page12','page15','page18','page21','page24']);
    for(const id of profile.town.lore)assert.ok(CHRONICLES[id][1]);
  `);
});

test('the last four stairs require their own guardian and the final throne has no exit',()=>{
  game(memoryStorage())(`
    for(const d of [13,16,19,22]){
      depth=d;genLevel();
      const b=floorBoss(),r=rooms.at(-1),before=new Set(items);
      player.x=r.cx;player.y=r.cy;
      descend();assert.equal(depth,d);assert.ok(stairsSealed());
      kill(b);while(menu==='level')chooseUpgrade(1);
      assert.ok(!stairsSealed());
      assert.ok(items.some(o=>!before.has(o) && o.rarity>=4));
      assert.ok(profile.town.lore.includes(b.type));
      descend();assert.equal(depth,d+1);
      assert.equal(menu,'story');advanceChapter(true);
    }
    depth=25;genLevel();
    assert.equal(map.indexOf(STAIRS),-1);assert.equal(floorBoss().type,'eclipse');
  `);
});

test('the Dawn Ember survives reload and its epilogue grants exactly one victory',()=>{
  const store=memoryStorage();
  game(store)(`
    depth=25;genLevel();const b=floorBoss();monsters=[b];
    player.x=b.x;player.y=b.y+1;items.push({kind:'gold',amt:10,x:b.x,y:b.y});
    kill(b);while(menu==='level')chooseUpgrade(0);
    assert.equal(itemAt(b.x,b.y).kind,'dawn');
    assert.equal(state,'play');assert.equal(profile.history.length,0);
    checkpoint();
  `);
  game(store,false)(`
    restoreRun(profile.run);
    assert.ok(playerMove(0,-1));
    assert.equal(state,'win');assert.equal(menu,'story');assert.equal(profile.run,null);
    const earned=profile.earned;advanceChapter();advanceChapter(true);win();
    assert.equal(menu,null);assert.equal(profile.earned,earned);
    assert.ok(profile.feats.includes('dawn') && profile.feats.includes('eclipse'));
    assert.equal(profile.wins.knight,1);assert.equal(profile.best,26);
    assert.equal(profile.history.length,1);assert.equal(profile.history[0].depth,25);
  `);
  game(store,false)(`
    assert.equal(profile.run,null);assert.equal(profile.best,26);assert.equal(profile.modeWins.normal,1);
  `);
});

test('invalid story positions and misplaced campaign rewards cannot be imported',()=>{
  game(memoryStorage())(`
    for(const d of [1,2,10,11,12,21,25]){
      depth=d;genLevel();checkpoint();
      const data=JSON.parse(JSON.stringify(profile));
      data.run.player.storyPage=d===1?4:d===11?3:0;
      assert.throws(()=>parseProfile(JSON.stringify(data)),/Invalid save/);
      delete data.run.player.storyPage;
      data.run.items.push({kind:d===25?'folio':'dawn',x:player.x,y:player.y});
      assert.throws(()=>parseProfile(JSON.stringify(data)),/Invalid save/);
    }
  `);
});

const challengeHelpers=`
  function takeGate(){
    const k=map.indexOf(STAIRS);
    assert.ok(k>=0);
    player.x=k%W;player.y=k/W|0;
    descend();
  }
  function clearGuardian(){
    assert.ok(floorBoss());
    kill(floorBoss());
    while(menu==='level')chooseUpgrade(1);
  }
`;

test('a held direction can start another step before the first lands, with no extra turn',()=>{
  for(const reduced of [true,false]){
    let now=100;
    const run=game(memoryStorage(),true,{now:()=>now});
    run(`
      soundOptions.reduced=${reduced};
      hall(FLOOR);
      player.rx=3;player.ry=5;
      assert.ok(playerMove(1,0));endTurn();
      update(.016);
      assert.equal(player.rx,soundOptions.reduced?4:3);
      assert.equal(player.x,4);
    `);
    now+=110;
    run(`
      update(.016);
      const origin=player.rx;
      if(!soundOptions.reduced)assert.ok(origin>3 && origin<4);
      assert.ok(playerMove(1,0));endTurn();
      update(.016);
      assert.equal(player.rx,soundOptions.reduced?5:origin);
      assert.equal(player.x,5);
      assert.equal(turn,2);
    `);
    now+=150;
    run(`
      update(.016);
      assert.equal(player.rx,5);
      assert.equal(heroStep,null);
      assert.equal(turn,2);
    `);
  }
});

test('stairs commit before the next input and the same Daily saves resume with either motion setting',()=>{
  const checkpoints=[];
  for(const reduced of [false,true]){
    checkpoints.push(game(memoryStorage(),false)(challengeHelpers+`
      soundOptions.reduced=${reduced};
      newGame('rogue','normal','daily','2026-12-20');
      takeGate();
      assert.equal(depth,2);
      assert.equal(stairReveal===null,soundOptions.reduced);
      const destination=localStorage.getItem(SLOT_KEY+activeSlot);
      assert.equal(parseProfile(destination).challenge.depth,2);
      endTurn();
      assert.equal(stairReveal,null);
      assert.equal(turn,1);
      const after=localStorage.getItem(SLOT_KEY+activeSlot);
      restoreRun(parseProfile(destination).challenge);
      assert.equal(stairReveal,null);
      assert.equal(heroStep,null);
      endTurn();
      assert.equal(turn,1);
      assert.equal(player.randomState,parseProfile(after).challenge.player.randomState);
      JSON.stringify([destination,after]);
    `));
  }
  assert.equal(checkpoints[0],checkpoints[1]);
});

test('moving, reloading a live warning and interrupting it spend the same turns with motion off',()=>{
  const replay=reduced=>game(memoryStorage(),false)(`
    soundOptions.reduced=${reduced};
    newGame('knight','normal','rush');
    const m=floorBoss();
    player.y=player.ry=m.y+2;
    m.readyAt=0;
    assert.ok(playerMove(0,-1));endTurn();
    assert.ok(m.cast);
    const slot=SLOT_KEY+activeSlot;
    const warning=localStorage.getItem(slot);
    restoreRun(parseProfile(warning).challenge);
    assert.ok(floorBoss().cast);
    assert.ok(usePower());endTurn();
    assert.equal(floorBoss().cast,null);
    assert.equal(turn,2);
    JSON.stringify([warning,localStorage.getItem(slot)]);
  `);
  assert.equal(replay(true),replay(false));
});

test('all guardian poses track the current cast across reload, interrupt, death and release',()=>{
  const run=game(memoryStorage(),false);
  run(readFileSync(join(__dirname,'../src/scripts/09-guardian-poses.js'),'utf8'));
  run(`
    const MON_SPR={};
    // Substitute tiny frames for the browser's canvas during this logic test.
    preparePose=(base,id,phase)=>({id,phase});
    newGame('knight','normal','rush');
    for(const d of RUSH_DEPTHS){
      depth=d;genLevel();turn=0;
      const m=floorBoss(),base=MON_SPR[m.type]={};
      player.y=player.ry=m.y+1;computeFOV();computeDist();
      assert.equal(guardianPose(m,0),base);
      if(m.type==='lich'){
        turn=6;
        assert.equal(guardianPose(m,10).phase,1);
        assert.equal(guardianPose(m,200).phase,2);
        assert.equal(castingEnemy(),undefined);
        checkpoint();
        restoreRun(parseProfile(localStorage.getItem(SLOT_KEY+activeSlot)).challenge);
        const lich=floorBoss();
        assert.equal(guardianPose(lich,210).phase,1);
        inflict(lich,'freeze',1);
        assert.equal(guardianPose(lich,220),base);
        endTurn();
        assert.equal(summons,0);
        turn=13;endTurn();
        assert.equal(summons,1);
        assert.equal(guardianPose(lich,230),base);
        turn=20;summons=4;
        assert.equal(guardianPose(lich,240),base);
        continue;
      }
      prepareStrike(m);
      assert.ok(m.cast.includes(idx(player.x,player.y)));
      checkpoint();
      const saved=localStorage.getItem(SLOT_KEY+activeSlot);
      assert.equal(guardianPose(m,30).phase,1);
      assert.equal(guardianPose(m,190).phase,2);
      assert.equal(guardianPose(m,6000).phase,2);
      assert.equal(turn,0);
      inflict(m,'stun',1);
      assert.equal(guardianPose(m,6001),base);
      restoreRun(parseProfile(saved).challenge);
      const restored=floorBoss();
      assert.equal(guardianPose(restored,6100).phase,1);
      soundOptions.reduced=true;
      assert.equal(guardianPose(restored,6100).phase,2);
      assert.ok(restored.cast.includes(idx(player.x,player.y)));
      restored.hp=0;
      assert.equal(guardianPose(restored,6100),base);
      restored.hp=restored.maxhp;
      soundOptions.reduced=false;
      resolveStrike(restored);
      assert.equal(guardianPose(restored,6200),base);
      player.hp=player.maxhp;
    }
  `);
});

test('older profiles gain separate checkpoints and keep campaign supplies across challenges',()=>{
  const storage=memoryStorage();
  const campaign=game(storage)(`
    const old=JSON.parse(JSON.stringify(profile));
    delete old.trials;delete old.challenge;
    profile=parseProfile(JSON.stringify(old));
    assert.equal(profile.challenge,null);
    assert.deepEqual(profile.trials,freshTrials());
    profile.town.ranks.alchemist=2;profile.town.potions=2;
    const original=JSON.stringify(profile.run);
    state='title';
    newGame('mage','hard','endless');
    assert.equal(player.potions,1);
    assert.equal(profile.town.potions,2);
    turn=18;checkpoint();
    assert.equal(JSON.stringify(profile.run),original);
    original;
  `);
  const run=game(storage,false);
  assert.equal(run('JSON.stringify(profile.run)'),campaign);
  run(`
    assert.equal(profile.challenge.turn,18);
    selectSlot(1);assert.equal(profile.challenge,null);assert.equal(profile.run,null);
    selectSlot(0);restoreRun(profile.run);
    assert.equal(player.hero,'knight');
    die();
    assert.equal(profile.run,null);
    restoreRun(profile.challenge);
    assert.equal(turn,18);
    assert.equal(player.hero,'mage');
    state='title';startPlaying();
    assert.equal(player.potions,3);
    state='title';finishRun('retired',profile.challenge);
    assert.equal(profile.challenge,null);
    assert.equal(profile.run.player.potions,3);
    assert.equal(profile.history[0].journey,'endless');
  `);
});

test('daily floors repeat across profiles, prior decisions and animation effects, including the next saved roll',()=>{
  const run=game(memoryStorage(),false);
  run(challengeHelpers+`
    const day='2026-12-19';
    const floor=()=>JSON.stringify([map,monsters,items,stock,dungeon,[...traps],player.randomState]);
    newGame('knight','normal','daily',day);
    const first=floor(),start=JSON.stringify(player);
    takeGate();const second=floor();
    state='title';selectSlot(1);
    profile.upgrades={heart:3,purse:3,map:1,flask:1};
    profile.town.ranks.temple=2;profile.town.blessings=['life','stone'];
    newGame('mage','nightmare','daily',day);
    assert.equal(JSON.stringify(player),start);
    assert.equal(floor(),first);
    for(let i=0;i<12;i++)gameRandom();
    checkpoint();
    const saved=parseProfile(JSON.stringify(profile)).challenge;
    const rolls=()=>[gameRandom(),R(1,17),pick(['a','b','c'])];
    const expected=rolls();
    restoreRun(saved);
    burst(player.x,player.y,'#fff',30);
    assert.deepEqual(rolls(),expected);
    takeGate();assert.equal(floor(),second);
    newGame('mage','normal','daily','2026-12-20');
    assert.notEqual(floor(),first);
    assert.notEqual(player.hero,dailyPlan(day).hero);
  `);
});

test('daily exit requires the Warden and awards the date bonus once while retaining the fastest clear',()=>{
  game(memoryStorage(),false)(challengeHelpers+`
    function clear(day,turns,bonus){
      newGame('mage','hard','daily',day);
      takeGate();takeGate();takeGate();
      assert.equal(depth,3);assert.equal(state,'play');
      clearGuardian();turn=turns;
      const before=profile.embers;
      takeGate();
      assert.equal(state,'win');
      assert.equal(profile.embers,before+bonus);
      assert.equal(profile.challenge,null);
      assert.equal(profile.history[0].day,day);
      const rewards=profile.history[0].rewards;
      assert.equal(rewards.daily,bonus ? 3 : 0);
      assert.equal(rewards.repeat,2);
      assert.equal(rewards.timber,2);
    }
    const day='2026-12-19';
    clear(day,170,5);clear(day,135,0);clear(day,156,0);
    clear('2026-12-20',121,3);
    assert.equal(profile.trials.days[day],135);
    assert.equal(profile.modeWins.normal,0);
    assert.equal(profile.best,0);
    assert.ok(profile.feats.includes('daily'));
    assert.ok(!profile.feats.includes('dawn'));
    profile.trials.skin='daily';
    assert.equal(parseProfile(JSON.stringify(profile)).trials.skin,'daily');
  `);
});

test('Boss Rush gates heal and rearm across nine arenas with no Amulet or campaign victory',()=>{
  game(memoryStorage(),false)(challengeHelpers+`
    newGame('rogue','normal','rush');
    const depths=[3,6,9,10,13,16,19,22,25];
    for(const [i,d] of depths.entries()){
      assert.equal(depth,d);
      assert.equal(monsters.length,1);
      assert.equal(stock.length,0);
      checkpoint();
      restoreRun(parseProfile(JSON.stringify(profile)).challenge);
      assert.equal(floorBoss().type,REALMS[i].guardian);
      if(d<25){takeGate();assert.equal(depth,d);}
      turn+=10;clearGuardian();
      assert.equal(profile.trials.rushBest,i+1);
      assert.ok(!items.some(o=>o.kind==='amulet'));
      assert.ok(validRun(captureRun()));
      if(d<25){
        player.hp=1;player.readyTurn=turn+6;
        takeGate();
        assert.equal(player.hp,1+Math.ceil(player.maxhp*.35));
        assert.equal(cooldown(),0);
        assert.equal(player.wpn,Math.min(5,3+i));
      }
    }
    pickup(items.find(o=>o.kind==='dawn'));
    assert.equal(state,'win');
    assert.equal(profile.trials.rushTurns,90);
    assert.equal(profile.wins.rogue,0);
    assert.ok(profile.feats.includes('rush'));
    assert.ok(!profile.feats.includes('dawn'));
    assert.notEqual(menu,'story');
  `);
});

test('Endless loops through the lower realms, saves increasing danger and records the actual floor',()=>{
  game(memoryStorage(),false)(challengeHelpers+`
    newGame('knight','normal','endless');
    let last=0;
    for(let cycle=1;cycle<=2;cycle++){
      depth=25;genLevel();
      const hp=floorBoss().hp;
      assert.ok(hp>last); last=hp;
      takeGate();assert.equal(depth,25);
      clearGuardian();
      assert.ok(!items.some(o=>o.kind==='dawn'));
      takeGate();
      assert.equal(depth,11);
      assert.notEqual(menu,'story');
      assert.equal(player.cycle,cycle);
      assert.equal(profile.trials.endlessBest,11+cycle*15);
      restoreRun(parseProfile(JSON.stringify(profile)).challenge);
      assert.equal(floorNumber(player,depth),11+cycle*15);
    }
    assert.ok(profile.feats.includes('endless'));
    die();
    assert.equal(profile.history[0].floor,41);
    assert.equal(profile.best,0);
    assert.equal(profile.trials.endlessBest,41);
  `);
});

test('New Game Plus requires campaign victory and carries an independent class-adaptive weapon',()=>{
  game(memoryStorage(),false)(`
    startPlaying('mage','normal','plus');
    assert.equal(profile.challenge,null);
    startPlaying();
    const base=spawn('rat',3,5);
    wear({kind:'weapon',tier:5,rarity:4,forge:1,gem:'ruby',affixes:['keen','cruel'],found:25});
    depth=25;win();
    assert.ok(profile.feats.includes('dawn'));
    profile=parseProfile(JSON.stringify(profile));
    startPlaying('mage','normal','plus');
    assert.equal(player.lvl,7);assert.equal(skillPoints(player),6);
    assert.equal(gearName(equipped('weapon')),'Staff of Eternity');
    assert.deepEqual(equipped('weapon'),profile.trials.heirloom);
    assert.equal(player.wpnFound,1);
    assert.equal(player.wpnMods.gem,'ruby');
    player.wpnMods.affixes.pop();
    assert.equal(profile.trials.heirloom.affixes.length,2);
    const tougher=spawn('rat',3,5);
    assert.ok(tougher.hp>base.hp && tougher.atk>base.atk && tougher.def>base.def);
    depth=25;win();
    assert.equal(profile.wins.mage,0);
    assert.equal(profile.trials.plusWins,1);
    assert.ok(profile.feats.includes('plus'));
    profile.trials.heirloom=null;
    startPlaying('rogue','normal','plus');
    assert.equal(player.wpnRarity,3);assert.equal(player.wpn,5);
    assert.ok(validRun(captureRun()));
  `);
});

test('profile import rejects invalid challenge data, locked regalia and swapped save slots',()=>{
  game(memoryStorage())(`
    newGame('knight','normal','daily','2026-12-19');
    const raw=JSON.stringify(profile);
    const invalid=change=>{
      const copy=JSON.parse(raw);
      change(copy);
      assert.throws(()=>parseProfile(JSON.stringify(copy)));
    };
    invalid(p=>p.trials.skin='rush');
    invalid(p=>p.trials.days['2026-02-29']=99);
    invalid(p=>p.trials.rushBest=10);
    invalid(p=>p.challenge.player.randomState=4294967296);
    invalid(p=>p.challenge.player.day='bad date');
    invalid(p=>p.challenge.depth=4);
    invalid(p=>p.run=p.challenge);
    invalid(p=>p.challenge=p.run);
    invalid(p=>p.run.player.cycle=3);
  `);
});

test('campaign potion odds respond to supplies while saved bottles, loot and shop purchases remain available',()=>{
  game(memoryStorage())(`
    for(const difficulty of ['normal','hard','nightmare']){
      startPlaying('knight',difficulty);
      const reserve=difficulty==='normal'?4:3;
      player.potions=reserve-2;
      assert.equal(potionChance(.10),.10);
      player.potions++;
      assert.equal(potionChance(.10),.05);
      player.potions++;
      assert.equal(potionChance(.10),0);
      const potion={kind:'potion',x:player.x,y:player.y,seen:true};
      items.push(potion);
      pickup(potion);
      assert.equal(player.potions,reserve+1);
      player.gold=500;
      openMenu('trade'); purchase(stock[0]); closeMenu();
      assert.equal(player.potions,reserve+2);
      player.potions=24;
      checkpoint(true);
      restoreRun(parseProfile(JSON.stringify(profile)).run);
      assert.equal(player.potions,24);
      depth=3;genLevel();
      assert.ok(!items.some(it=>it.kind==='potion'));
      const gold=player.gold;
      kill(floorBoss());
      assert.equal(player.gold-gold,36);
      assert.equal(player.potions,24);
    }
  `);
});

test('low supplies restore enemy drops and a guardian can give one bottle beyond the reserve',()=>{
  game()(`
    hall(FLOOR);
    Math.random=()=>.37;
    player.potions=3;
    kill(spawn('rat',4,5));
    assert.equal(items.length,0);
    player.potions=2;
    kill(spawn('rat',4,5));
    assert.equal(items[0].kind,'potion');
    player.potions=4;
    depth=3;
    kill(spawn('warden',5,5));
    assert.equal(player.potions,5);
    assert.equal(player.gold,24);
  `);
});

test('Fury and Exploit weaken bleeding melee hits by another point per rank in campaigns',()=>{
  game()(`
    for (const path of ['berserker','assassin']) {
      startPlaying(PATHS[path].hero);
      hall(FLOOR);
      Object.assign(player,{path,lvl:7,hp:60,maxhp:60});
      const orc=spawn('orc',4,5);
      const random=Math.random;
      Math.random=()=>.5;
      inflict(orc,'bleed',3,2);
      for (let rank=0;rank<=2;rank++) {
        player.passive=rank;
        const hp=player.hp;
        endTurn();
        assert.equal(hp-player.hp,7-rank);
      }
      const hp=player.hp;
      endTurn();
      assert.equal(hp-player.hp,10);
      Math.random=random;
    }
  `);
});

test('challenges keep the original loot, combat scaling and bleed rules',()=>{
  game()(`
    profile.feats.push('dawn');
    for (const journey of ['daily','rush','plus','endless']) {
      startPlaying('knight','nightmare',journey,'2026-01-01');
      player.potions=12;
      assert.equal(potionChance(.18),journey==='plus'?0:.18);
      if(journey==='daily') {
        depth=3;genLevel();
        const count=items.length;
        kill(floorBoss());
        assert.equal(items.length,count);
        assert.equal(player.potions,13);
        continue;
      }
      Object.assign(player,{path:'berserker',passive:2});
      assert.equal(bleedReduction(),3);
      depth=6;genLevel();
      assert.equal(enemyAttack(12),15);
      assert.equal(enemyScaling().health,.25);
      const old=new Set(items);
      kill(floorBoss());
      assert.equal(player.potions,13);
      if(journey==='rush') assert.equal(items.length,0);
      else assert.equal(items.find(it=>!old.has(it)).rarity,4);
    }
  `);
});

test('the campaign Queen guarantees Epic but a lucky roll can still yield Legendary gear',()=>{
  game()(`
    depth=6;
    Math.random=()=>.25;
    assert.equal(guardianGear('briar').rarity,3);
    Math.random=()=>.999;
    assert.equal(guardianGear('briar').rarity,4);
  `);
});

test('Crossfire trades damage for distance in the campaign and keeps full Ambush damage in trials',()=>{
  game()(`
    for (const [journey,x,damage] of [[undefined,4,7],[undefined,6,5],['endless',6,7]]) {
      startPlaying('rogue','normal',journey);
      hall(FLOOR);
      Object.assign(player,{path:'ranger',lvl:7,active:2,passive:2,mastery:1});
      const foe=spawn('orc',x,5);
      assert.equal(pAtk(),5);
      assert.ok(usePower());
      assert.equal(foe.hp,foe.maxhp-damage);
    }
  `);
});

test('below the Lich only low stocks qualify for extra supplies, with no change to challenges',()=>{
  game()(`
    player.potions=1;
    depth=10;
    assert.equal(potionChance(.10),.10);
    depth=11;
    assert.equal(potionChance(.10),.10*1.5);
    player.potions=2;
    assert.equal(potionChance(.10),.10);
    newGame('mage','normal','endless');
    depth=11;
    assert.equal(potionChance(.10),.10);
  `);
});

test('the ledger and Copper lead into the bargain, with the keeper’s memory confined to Plus',()=>{
  game(memoryStorage(),false)(`
    profile.feats.push('dawn');
    const campaign={amulet:true}, plus={...campaign,journey:'plus'};
    for(const d of Object.keys(CHAPTERS).map(Number)){
      for(const journey of ['daily','rush','endless']){
        assert.equal(chapterFor(d,{journey,amulet:true}),undefined);
      }
      for(const p of [campaign,plus]){
        const lines=chapterFor(d,p)?.lines || [];
        assert.equal(lines.some(([who])=>who===KEEPER_MEMORY),p===plus && d===21);
      }
    }
    assert.equal(chapterFor(21,campaign),undefined);
    assert.equal(chapterFor(17,campaign),CHAPTERS[17]);
    assert.equal(chapterFor(17,plus).lines[1][2],'peel');
    assert.equal(chapterFor(21,plus),CHAPTERS[21]);
    for(const p of [campaign,plus]){
      const ledger=chapterFor(20,p).lines;
      assert.deepEqual(ledger.slice(0,2).map(line=>line[2]),['ledger','signed']);
      assert.match(ledger[1][1],/green thumbprint/);
      assert.equal(ledger[2][0],LICH_ECHO);
      assert.deepEqual(ledger.filter(line=>line[2]==='father').map(line=>line[0]),['Mara · Scout',LICH_ECHO,'Mara · Scout']);
      assert.equal(ledger.at(-1),CHAPTERS[20].lines[2]);
      const offer=chapterFor(23,p).lines;
      assert.deepEqual(offer.slice(0,2).map(([who,,cue])=>[who,cue]),[['Copper','chain'],['Copper','pin']]);
      assert.equal(offer[2],CHAPTERS[23].lines[0]);
      assert.deepEqual(offer.slice(3,-1).map(line=>line[2]),p===plus?['window']:[]);
      assert.equal(offer.at(-1),CHAPTERS[23].lines[1]);
      assert.equal(chapterFor(25,p),CHAPTERS[25]);
    }
  `);
});

test('unversioned saves finish the original scene and use revised lines at the next chapter',()=>{
  game(memoryStorage(),false)(`
    profile.feats.push('dawn');
    for(const journey of [undefined,'plus']){
      startPlaying('knight','normal',journey);
      player.amulet=true;
      for(const d of [17,20,23]){
        depth=d;genLevel();recordFloor();
        const original=CHAPTERS[d].lines;
        for(let i=0;i<original.length;i++){
          player.storyPage=i;checkpoint();
          restoreRun(parseProfile(localStorage.getItem(SLOT_KEY+activeSlot))[saveKey(player)]);
          assert.equal(menu,'story');
          assert.equal(chapterFor(d,player).lines[player.storyPage],original[i]);
          advanceChapter();
          if(i+1<original.length){
            assert.equal(chapterFor(d,player).lines[player.storyPage],original[i+1]);
            advanceChapter(true);
          }
          assert.equal(menu,null);
          assert.equal(player.storyPage,undefined);
        }
      }
      depth=20;genLevel();beginChapter();checkpoint();
      assert.equal(player.storyRevision,2);
      assert.equal(chapterFor(depth,player).lines[0][2],'ledger');
      assert.ok(validRun(captureRun()));
      player.storyRevision=99;
      assert.equal(validRun(captureRun()),false);
      player.storyRevision=2;
      delete player.storyPage;
      assert.equal(validRun(captureRun()),false);
      player.storyPage=0;
      advanceChapter(true);
    }
  `);
});

test('reading, resuming and skipping the campaign and Plus chapters preserve turns and rewards',()=>{
  for(const plus of [false,true]) for(const skip of [false,true]){
    game(memoryStorage(),false)(challengeHelpers+`
      const plus=${plus}, skip=${skip}, visited=[];
      if(plus) profile.feats.push('dawn');
      newGame('knight','normal',plus?'plus':undefined);
      const totals=()=>JSON.stringify([turn,seed,items,stock,player.pack,player.potions,player.gems,
        player.scrollMap,player.scrollTele,player.earned,player.gold,player.kills,runRewards(player),
        profile.embers,profile.town.wood,profile.history]);
      function reload(){
        profile=parseProfile(localStorage.getItem(SLOT_KEY+activeSlot));
        restoreRun(profile[saveKey(player)]);
      }
      function readScene(){
        visited.push(depth);
        const before=totals(), lines=chapterFor(depth,player).lines;
        for(let i=0;i<(skip?1:lines.length);i++){
          if(!skip && state==='play') reload();
          assert.equal(menu,'story');
          assert.equal(player.storyPage,i);
          assert.deepEqual(chapterFor(depth,player).lines[i],lines[i]);
          advanceChapter(skip);
        }
        assert.equal(menu,null);
        assert.equal(player.storyPage,undefined);
        assert.equal(player.storyRevision,undefined);
        if(state==='play'){
          assert.equal(log.at(-1).text,campaignGoal());
          reload();
          assert.equal(menu,null);
          assert.equal(log.at(-1).text,campaignGoal());
        }
        assert.deepEqual(totals(),before);
      }
      for(let d=1;d<=25;d++){
        assert.equal(depth,d);
        if(d===10 || d===25) assert.equal(menu,null);
        if(menu==='story') readScene();
        const boss=floorBoss();
        if(boss){
          monsters=[boss];
          clearGuardian();
          if(d===10 || d===25){
            assert.equal(menu,null);
            player.x=boss.x;player.y=boss.y;
            onEnter();
            if(d===10) endTurn();
            readScene();
          }
        }
        if(d<25) takeGate();
      }
      assert.deepEqual(visited,[1,4,7,10,11,14,17,20,...(plus?[21]:[]),23,25]);
      assert.equal(state,'win');
      assert.equal(profile[saveKey(player)],null);
      assert.equal(profile.history.length,1);
      assert.equal(turn,1);
    `);
  }
});

test('an upgrade earned on the pickup turn returns to the Amulet scene after reload',()=>{
  game(memoryStorage())(challengeHelpers+`
    depth=10;genLevel();recordFloor();
    const boss=floorBoss();monsters=[boss];
    clearGuardian();
    player.x=boss.x;player.y=boss.y;onEnter();
    gainXP(player.next);
    endTurn();
    restoreRun(parseProfile(JSON.stringify(profile)).run);
    assert.equal(menu,'level');
    chooseUpgrade(0);
    assert.equal(menu,'story');assert.equal(player.storyPage,0);
    advanceChapter(true);
    assert.equal(turn,1);assert.equal(stairsSealed(),false);
    assert.ok(!items.some(o=>o.kind==='amulet'));
  `);
});

test('only story runs get the early pages and only Plus gets the keeper memory',()=>{
  game(memoryStorage(),false)(challengeHelpers+`
    for(const journey of ['daily','endless']){
      newGame('mage','normal',journey);
      assert.equal(menu,null);
      takeGate();
      assert.equal(depth,2);
      assert.ok(!items.some(o=>o.kind==='folio'));
      items.push({kind:'folio',x:player.x,y:player.y});
      assert.equal(validRun(captureRun()),false);
    }
    startPlaying();
    for(const d of [10,21]){
      depth=d;genLevel();player.storyPage=0;
      assert.equal(validRun(captureRun()),false);
      delete player.storyPage;
      assert.ok(validRun(captureRun()));
    }
  `);
});

test('a new village can brew immediately, hire after a defeat and grow over multiple descents',()=>{
  game(memoryStorage(),false)(challengeHelpers+`
    const t=profile.town;
    assert.ok(townAction('build','alchemist'));
    assert.ok(townAction('brew'));
    assert.equal(t.wood,0);
    startPlaying();
    takeGate();takeGate();clearGuardian();die();
    assert.equal(t.wood,2);
    startPlaying();
    takeGate();die();
    assert.ok(townAction('build','tavern'));
    assert.ok(townAction('hire','fox'));
    startPlaying();
    assert.equal(player.companion,'fox');
    for(let d=1;d<=MAXD;d++){
      assert.equal(depth,d);
      if(menu==='story') advanceChapter(true);
      const boss=floorBoss();
      if(boss){
        clearGuardian();
        if(d===10 || d===MAXD){
          player.x=boss.x;player.y=boss.y;onEnter();advanceChapter(true);
        }
      }
      if(d<MAXD)takeGate();
    }
    assert.equal(state,'win');
    assert.equal(t.wood,21);
    const h=profile.history[0];
    assert.equal(h.rewards.repeat,47);
    assert.equal(h.rewards.timber,21);
    assert.equal(h.earned,h.rewards.repeat+h.rewards.feats);
    assert.ok(townAction('build','tavern'));
    assert.equal(t.wood,16);
    assert.ok(townAction('hire','owl'));
    assert.ok(townAction('brew'));
    assert.ok(t.wood<5*townPrice(0)+6*townPrice(1));
  `);
});

test('Boss Rush milestones pay once, with separate achievements, clear timber and bounty credit',()=>{
  game(memoryStorage(),false)(challengeHelpers+`
    profile.town.wood=8;
    townAction('build','guild');townAction('build','guild');
    townAction('accept','boss');
    for(const [index,difficulty] of ['normal','normal','hard','nightmare'].entries()){
      newGame('knight',difficulty,'rush');
      const before=profile.embers,prize={normal:1,hard:2,nightmare:3}[difficulty];
      for(let round=1;round<=9;round++){
        clearGuardian();
        checkpoint();
        restoreRun(parseProfile(JSON.stringify(profile)).challenge);
        assert.equal(runRewards(player).repeat,Math.floor(round/3)*prize);
        assert.equal(player.timber,0);
        assert.equal(profile.town.contract.progress,Math.min(index,2));
        if(round<9)takeGate();
      }
      pickup(items.find(o=>o.kind==='dawn'));
      win();
      const h=profile.history[0];
      assert.equal(profile.embers-before,h.earned);
      assert.equal(h.rewards.timber,1);
      assert.equal(h.rewards.repeat,3*prize);
      assert.equal(h.rewards.feats,index===0?player.newFeats.length*2:0);
      assert.equal(profile.town.wood,index+1);
      assert.equal(profile.town.contract.progress,Math.min(index+1,2));
      profile=parseProfile(JSON.stringify(profile));
    }
    assert.ok(townAction('claim','boss'));
    assert.equal(profile.town.wood,9);
    assert.equal(townAction('claim','boss'),false);
    newGame('knight','normal','rush');
    clearGuardian();takeGate();clearGuardian();die();
    assert.equal(profile.history[0].rewards.repeat,0);
    assert.equal(profile.town.wood,9);
  `);
});

test('prior balances, mixed building ranks, unsplit history and suspended rewards survive import',()=>{
  game(memoryStorage(),false)(challengeHelpers+`
    profile.town.wood=35;profile.embers=11;
    townAction('build','temple');townAction('build','temple');
    townAction('build','tavern');
    startPlaying();takeGate();die();
    delete profile.history[0].rewards;
    startPlaying();takeGate();takeGate();clearGuardian();checkpoint();
    const old=JSON.stringify(profile);
    const imported=parseProfile(old);
    assert.deepEqual(imported.town,profile.town);
    assert.equal(imported.embers,profile.embers);
    assert.equal(imported.earned,profile.earned);
    assert.deepEqual(imported.history,profile.history);
    profile=imported;restoreRun(profile.run);
    const original=runRewards(player);
    die();
    assert.deepEqual(profile.history[0].rewards,original);
    assert.equal(profile.history[1].rewards,undefined);
    for(const patch of [{timber:-1},{repeat:90},{daily:3},{feats:1}]){
      profile.history[0].rewards={...original,...patch};
      assert.throws(()=>parseProfile(JSON.stringify(profile)));
    }
  `);
});

test('all nine Boss Rush intros leave room for the guardian, exit and hero at both motion settings',()=>{
  game(memoryStorage(),false)(`
    for(const [width,height] of [[1600,900],[1280,720],[390,844],[320,568],[844,390],[667,320],[568,320]]){
      innerWidth=width;innerHeight=height;resize();
      for(const reduced of [false,true]){
        soundOptions.reduced=reduced;
        newGame('knight','normal','rush');
        for(const d of RUSH_DEPTHS){
          depth=d;genLevel();
          const view=playLayout(),boss=floorBoss(),camera=[camX,camY,T];
          const card=encounterBox(view,true);
          const room=rooms[0];
          const area={x:room.x*T-camX,y:room.y*T-camY,w:room.w*T,h:room.h*T};
          assert.ok(card && !overlaps(area,card,0));
          assert.ok(!view.blocked.some(r=>overlaps(area,r,0)));
          assert.ok(area.x>=0 && area.x+area.w<=VW && area.y>=0 && area.y+area.h<=view.sy);
          const pos={x:(boss.x-.27)*T-camX,y:(boss.y-.6)*T-camY,w:T*1.54,h:T*1.8};
          assert.ok(!overlaps(pos,card,0));
          const u=(player.x+.5)*T-camX,v=(player.y-.5)*T-camY;
          assert.equal(Math.floor((u+camX)/T),player.x);
          assert.equal(Math.floor((v+camY)/T),player.y-1);
          player.ry--;bossIntro=null;
          const compact=encounterBox(playLayout(),false);
          assert.ok(!overlaps(area,compact,0));
          assert.deepEqual([camX,camY,T],camera);
        }
      }
      startPlaying();playLayout();
      assert.equal(T,normalTile);
      assert.ok(Math.abs((player.x+.5)*T-camX-width/2)<=.5);
    }
  `);
});

test('encounter cards move away from an occupied tile and captions fit between HUD and actors',()=>{
  game()(`
    for(const [w,h] of [[1600,900],[390,844],[844,390],[568,320]]){
      innerWidth=w;innerHeight=h;resize();
      const v=playLayout();
      const first=encounterBox(v,false);
      const seal={x:first.x+first.w/2-12,y:first.y+5,w:24,h:24};
      v.critical.push(seal);
      const card=encounterBox(v,false);
      assert.ok(card && !overlaps(card,seal));
      const avoid=[...v.blocked,card,seal,{x:w/2-50,y:h/2-42,w:100,h:84}];
      const bottom=v.sy-8;
      for(const [x,y,width] of [[w/2,h/2,126],[-20,-10,64],[w+10,h+10,64],[w/2,h+70,48],[w/2,h/2,48]]){
        const b=labelBox(x,y,width,22,bottom,avoid);
        assert.ok(b && b.x>=6 && b.y>=6 && b.x+b.w<=w-6 && b.y+b.h<=bottom);
        assert.ok(!avoid.some(a=>overlaps(a,b)));
        avoid.push(b);
      }
    }
  `);
});

test('Shield Bash consolidates status feedback for one turn without combining damage rolls',()=>{
  game()(`
    hall(FLOOR);
    const a=spawn('orc',2,5),b=spawn('orc',4,5);
    const hp=a.hp;
    assert.ok(usePower());
    assert.ok(a.hp<hp && b.hp<hp);
    assert.equal(floats.filter(f=>f.txt===String(hp-a.hp)).length,2);
    inflict(a,'stun',1);
    assert.deepEqual(floats.filter(f=>f.status).map(f=>f.txt),['Stun ×2']);
    assert.equal(log.filter(m=>m.text.includes('Stun')).length,1);
    assert.ok(a.effects.stun && b.effects.stun);
    endTurn();
    inflict(b,'stun',1);
    assert.deepEqual(floats.filter(f=>f.status).map(f=>f.txt),['Stun ×2','Stun']);
    assert.equal(log.filter(m=>m.text.includes('Stun')).length,2);
  `);
});

test('each Hall inscription admits exactly one order and every later clue matters',()=>{
  game()(`
    function permutations(runes){
      return runes.length ? runes.flatMap(a=>permutations(runes.filter(b=>b!==a)).map(rest=>[a,...rest])) : [[]];
    }
    // Solve the displayed words independently of the template indices.
    function matches(order,line){
      const [a,b,c]=line.match(/Sun|Moon|Leaf|Star/g).map(id=>order.indexOf(id));
      if(line.includes('goes first'))return a===0;
      if(line.includes('follows'))return a===b+1;
      if(line.includes('before'))return a<b;
      if(line.includes('somewhere between'))return b<a && a<c || c<a && a<b;
      if(line.includes('closer to'))return Math.abs(a-b)<Math.abs(a-c);
      if(line.startsWith('One seal lies between'))return Math.abs(a-b)===2;
      if(line.includes('never touches'))return Math.abs(a-b)>1;
      if(line.includes('touches'))return Math.abs(a-b)===1;
      if(line.includes('neither'))return a!==0 && a!==order.length-1;
      if(line.includes('first or last'))return a===0 || a===order.length-1;
      assert.fail(line);
    }
    const orders=permutations(DEEP_RUNES);
    function verify(site,choices){
      const clues=sealClues(site);
      const solve=lines=>choices.filter(o=>lines.every(line=>matches(o,line)));
      assert.deepEqual(solve(clues),[site.order],clues.join(' '));
      if(site.order.length===4) for(let i=0;i<clues.length;i++)
        assert.ok(solve(clues.filter((_,j)=>i!==j)).length>1,clues.join(' '));
    }
    const tutorial=permutations(RUNES);
    for(const order of tutorial)verify({order},tutorial);
    for(depth of [4,11])for(const order of orders)for(let k=0;k<3;k++)verify({order,k},orders);
    const signatures=new Set();
    for(const [pattern,rules] of Object.entries(SEAL_PATTERNS)){
      // Renaming the symbols or shuffling the clues cannot make a new pattern.
      const signature=rules.map(([kind])=>kind).sort().join(',');
      assert.ok(!signatures.has(signature),pattern);
      signatures.add(signature);
      for(const order of orders)verify({order,pattern},orders);
    }
    assert.deepEqual(sealClues({order:['Leaf','Moon','Sun','Star'],pattern:'crossing'}),[
      'Moon lies somewhere between Leaf and Star.',
      'Sun is closer to Star than to Leaf.',
      'Sun immediately follows Moon.'
    ]);
  `);
});

test('even unopened Halls rotate reasoning across gaps, reloads and the depth 11 boundary',()=>{
  game(memoryStorage())(`
    const seenPatterns=new Set();
    let boundaries=0;
    for(let n=0;n<10;n++){
      seed=2371*(n+1);
      startPlaying();
      assert.equal(player.lastSealPattern,undefined);
      let last,previousDepth;
      for(depth=4;depth<=25;depth++){
        genLevel();
        const site=dungeon.sites.find(s=>s.kind==='puzzle');
        if(site){
          assert.notEqual(site.pattern,last);
          assert.equal(sealClues(site).length,depth<11?3:4);
          if(previousDepth===10 && depth===11)boundaries++;
          previousDepth=depth;
          last=site.pattern;
          seenPatterns.add(last);
        }
        assert.equal(player.lastSealPattern,last);
        if([6,10,11,12].includes(depth)){
          checkpoint();
          restoreRun(parseProfile(localStorage.getItem(SLOT_KEY+activeSlot)).run);
          assert.equal(player.lastSealPattern,last);
        }
      }
    }
    assert.ok(boundaries);
    assert.deepEqual([...seenPatterns].sort(),Object.keys(SEAL_PATTERNS).sort());
  `);
});

test('the same obelisk cannot repeat its last pattern or advance the loot stream',()=>{
  game()(`
    function replay(previous){
      seed=7124;
      depth=10;
      player.lastSealPattern=previous;
      genLevel();
      const site=dungeon.sites.find(s=>s.kind==='puzzle');
      const pattern=site.pattern;
      const result={k:site.k,order:site.order,clues:sealClues(site)};
      depth=11;genLevel();
      return {pattern,result,loot:JSON.stringify([items,stock,monsters,seed])};
    }
    const a=replay(),b=replay(a.pattern);
    assert.deepEqual(replay(),a);
    assert.notEqual(a.pattern,b.pattern);
    assert.equal(a.result.k,b.result.k);
    assert.deepEqual(a.result.order,b.result.order);
    assert.equal(a.loot,b.loot);
    const cursor=seed;
    for(let i=0;i<50;i++)chooseSealPattern(i);
    assert.equal(seed,cursor);
  `);
});

test('a wrong half guess survives leaving and reload, then Undo allows one earned reward',()=>{
  encounterGame(memoryStorage())(`
    const s=approach('puzzle',11),[a,b,c,d]=s.order;
    const clues=sealClues(s);
    chooseSite(s,a);chooseSite(s,c);closeMenu();
    const saved=parseProfile(localStorage.getItem(SLOT_KEY+activeSlot)).run;
    for(const id of [null,0,'toString','missing','crossing']){
      const copy=JSON.parse(JSON.stringify(saved));
      copy.dungeon.sites.find(v=>v.kind==='puzzle').pattern=copy.player.lastSealPattern=id;
      assert.equal(validRun(copy),false);
    }
    restoreRun(saved);
    visitSite(s.k);
    const resumed=activeSite;
    assert.equal(resumed.pattern,s.pattern);
    assert.deepEqual(sealClues(resumed),clues);
    assert.deepEqual(resumed.entry,[a,c]);
    chooseSite(resumed,'undo');
    assert.deepEqual(resumed.entry,[a]);
    chooseSite(resumed,b);chooseSite(resumed,c);
    assert.equal(turn,0);
    assert.ok(resumed.tunnel.every(k=>map[k]===WALL));
    assert.equal(chooseSite(resumed,d),true);
    assert.equal(chooseSite(resumed,d),false);
    assert.equal(turn,1);
    assert.ok(resumed.tunnel.every(k=>map[k]===FLOOR));
    assert.equal(Object.values(player.gems).reduce((a,b)=>a+b),1);
    restoreRun(parseProfile(localStorage.getItem(SLOT_KEY+activeSlot)).run);
    assert.equal(player.lastSealPattern,s.pattern);
    assert.equal(dungeon.sites.some(v=>v.kind==='puzzle'),false);
  `);
});

test('suspended four-seal Halls without IDs keep their original tile clues and guess',()=>{
  encounterGame(memoryStorage())(`
    for(const floor of [4,11]){
      const s=approach('puzzle',floor);
      delete s.pattern;
      delete player.lastSealPattern;
      const [a,b,c,d]=s.order;
      chooseSite(s,b);
      const lines=sealClues(s);
      assert.ok(!lines.some(line=>/closer|somewhere/.test(line)));
      checkpoint();restoreRun(parseProfile(localStorage.getItem(SLOT_KEY+activeSlot)).run);
      visitSite(s.k);
      assert.deepEqual(sealClues(activeSite),lines);
      assert.deepEqual(activeSite.entry,[b]);
      chooseSite(activeSite,'undo');
      for(const id of [a,b,c])chooseSite(activeSite,id);
      assert.equal(chooseSite(activeSite,d),true);
    }
  `);
});

test('deep seals allow undo, save guesses without revealing correctness, and pay out once',()=>{
  encounterGame(memoryStorage())(`
    const s=approach('puzzle',4);
    const [a,b,c,d]=s.order;
    assert.ok(d);
    chooseSite(s,b);
    assert.deepEqual(s.entry,[b]);
    assert.equal(chooseSite(s,b),false);
    chooseSite(s,'undo');
    assert.equal(chooseSite(s,'undo'),false);
    for(const id of [b,a,c])chooseSite(s,id);
    assert.deepEqual(s.entry,[b,a,c]);
    restoreRun(parseProfile(JSON.stringify(profile)).run);
    visitSite(s.k);
    const resumed=activeSite;
    assert.deepEqual(resumed.entry,[b,a,c]);
    chooseSite(resumed,d);
    assert.deepEqual(resumed.entry,[]);
    assert.equal(turn,0);
    for(const bad of [null,['Star','Star'],['Bogus'],[a,b,c,d]]){
      const copy=JSON.parse(JSON.stringify(captureRun()));
      copy.dungeon.sites.find(v=>v.kind==='puzzle').entry=bad;
      assert.equal(validRun(copy),false);
    }
    for(const id of [a,b,c])chooseSite(resumed,id);
    assert.equal(chooseSite(resumed,d),true);
    assert.equal(turn,1);
    assert.equal(chooseSite(resumed,d),false);
    assert.ok(resumed.tunnel.every(k=>map[k]===FLOOR));
    assert.equal(Object.values(player.gems).reduce((a,b)=>a+b),1);
  `);
});

test('three-seal checkpoints from earlier versions still finish on deep floors',()=>{
  encounterGame(memoryStorage())(`
    const site=approach('puzzle',11);
    site.order=[...RUNES];
    site.progress=2;
    delete site.entry;
    delete site.pattern;
    delete player.lastSealPattern;
    checkpoint();
    restoreRun(parseProfile(JSON.stringify(profile)).run);
    visitSite(site.k);
    assert.deepEqual(sealEntry(activeSite),['Sun','Moon']);
    assert.equal(chooseSite(activeSite,'Star'),false);
    assert.equal(chooseSite(activeSite,'Leaf'),true);
  `);
});

test('a cursed bargain cures poison only on acceptance and the duel preview matches the fight',()=>{
  encounterGame(memoryStorage())(`
    const s=approach('shrine',1);
    s.fate='curse';
    player.hp=3;player.poison=4;player.potions=0;
    closeMenu();
    assert.equal(chooseSite(s,'shrine'),false);
    assert.equal(player.hp,3);assert.equal(player.poison,4);assert.equal(turn,0);
    visitSite(s.k);
    assert.equal(chooseSite(s,'shrine'),true);
    assert.equal(player.hp,player.maxhp);assert.equal(player.poison,0);
    assert.equal(dungeon.aura,'curse');
    player.difficulty='nightmare';
    const duel=approach('duel',8);
    const cursor=seed,preview=monsterStats('sentinel'),damage=strikeDamage(MON.sentinel.skill);
    closeMenu();
    assert.equal(seed,cursor);assert.equal(turn,1);
    assert.equal(chooseSite(duel,'duel'),false);
    assert.equal(monsters.length,0);
    visitSite(duel.k);
    assert.ok(chooseSite(duel,'duel'));
    const m=monsters[0];
    assert.deepEqual({maxhp:m.maxhp,atk:m.atk,def:m.def},preview);
    const hp=player.hp;
    m.cast=[idx(player.x,player.y)];resolveStrike(m);
    assert.equal(player.hp,hp-damage);
    kill(m);kill(m);
    assert.equal(player.potions,1);
    assert.ok(gearNotice.it.rarity>=3);
  `);
});

test('all Daily rules rotate independently from hero and kit, survive reload and expire outside Daily',()=>{
  game(memoryStorage(),false)(challengeHelpers+`
    const days=new Map(),combinations=new Set();
    for(let i=0;i<60;i++){
      const date=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
      const {kit,hero,rule}=dailyPlan(date);
      combinations.add([kit,hero,rule.name].join('/'));
      days.set(rule.name,date);
    }
    assert.equal(combinations.size,60);
    function start(rule){
      newGame('knight','normal','daily',days.get(rule));
      assert.equal(dailyRule().name,rule);
      checkpoint();
      restoreRun(parseProfile(JSON.stringify(profile)).challenge);
      assert.equal(dailyRule().name,rule);
      assert.ok(log.at(-1).text.includes(rule));
    }
    for(const late of [0,1]){
      start('Quick march');
      for(const target of [85,170]){
        player.hp=5;turn=target+late;assert.equal(dailyRule().danger(),4*late);takeGate();
        assert.equal(player.hp,late?5:15);
      }
    }
    assert.equal(dailyRule().danger(),0);
    start('Last stand');
    assert.equal(dailyRule().danger(),3);
    const full=pAtk();player.hp=player.maxhp/2;
    assert.equal(pAtk(),full);
    player.hp--;assert.equal(pAtk(),full+3);
    start('Hunters’ feast');
    assert.equal(dailyRule().danger(),3);
    player.hp=5;
    for(let i=1;i<=3;i++){
      kill(spawn('rat',4,5));
      assert.equal(player.hp,i<3?5:10);
    }
    assert.equal(dailyRule().danger(),0);
    takeGate();
    assert.equal(dailyRule().danger(),3);
    start('First strike');
    assert.equal(dailyRule().danger(),0);
    turn=149;const early=pAtk();turn++;
    assert.equal(pAtk(),early-2);
    assert.equal(dailyRule().danger(),4);
    start('Empty belt');
    player.potions=9;assert.equal(dailyRule().danger(),4);
    player.potions=1;player.hp=4;
    assert.equal(dailyRule().danger(),1);
    const armed=pAtk();assert.ok(useItem(1));
    assert.equal(pAtk(),armed+2);player.potions++;
    assert.equal(pAtk(),armed);
    startPlaying();
    assert.equal(dailyRule(),null);
    player.hp=1;player.potions=0;player.kills=3;
    dailyHealing('kill');dailyHealing('gate');
    assert.equal(player.hp,1);
  `);
});

test('the next Daily reset is midnight UTC across calendar and daylight saving boundaries',()=>{
  game()(`
    for(const [today,next] of [['2026-03-08','2026-03-09'],['2026-11-01','2026-11-02'],
      ['2026-12-31','2027-01-01'],['2028-02-28','2028-02-29']]){
      assert.equal(dailyReset(today).toISOString(),next+'T00:00:00.000Z');
      assert.equal(localResetLabel(today),new Date(next+'T00:00Z').toLocaleString(undefined,{
        weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'
      }));
    }
  `);
});

test('Daily melee risk stacks with curses and leaves telegraphed damage unchanged',()=>{
  game(memoryStorage(),false)(`
    newGame('knight','normal','daily','2026-01-03');
    assert.equal(dailyRule().name,'Last stand');
    hall(FLOOR);
    gameRandom=()=>.5;
    const rat=spawn('rat',4,5);
    const hp=player.hp;
    attack(rat,player);
    const damage=hp-player.hp;
    assert.equal(damage,Math.max(1,rat.atk-pDef()+1)+3);
    player.hp=hp;
    dungeon.aura='curse';
    assert.equal(extraMeleeDamage(),5);
    attack(rat,player);
    assert.equal(hp-player.hp,damage+2);
    const m=spawn('sentinel',6,5);
    m.cast=[idx(player.x,player.y)];
    player.hp=hp;
    resolveStrike(m);
    assert.equal(hp-player.hp,strikeDamage(MON.sentinel.skill));
  `);
});

test('resumed Daily attempts keep their date and only improve the record on a faster retry',()=>{
  const storage=memoryStorage();
  const day='2026-11-01';
  for(const turns of [213,189,240]){
    game(storage,false)(challengeHelpers+`
      newGame('knight','normal','daily','${day}');
      takeGate();takeGate();clearGuardian();turn=${turns};checkpoint();
    `);
    game(storage,false)(challengeHelpers+`
      restoreRun(profile.challenge);
      assert.equal(player.day,'${day}');
      takeGate();
      assert.equal(state,'win');
      assert.equal(profile.trials.days[player.day],${turns===213?213:189});
      assert.equal(profile.history[0].rewards.daily,${turns===213?3:0});
    `);
  }
});

test('Copper quotes unsold gear only, charges once and restores the exact stock and receipt', () => {
  game(memoryStorage())(`
    depth=11; genLevel(); player.gold=5000; openMenu('trade');
    purchase(stock[0]);
    const stale=refreshOffer();
    purchase(stock[3]);
    assert.equal(refreshShop(stale),false);
    const before=stock.slice(), gold=player.gold, time=turn;
    const quote=refreshOffer();
    assert.equal(quote.fee,264);
    assert.deepEqual(quote.slots,[before[4],before[5]]);
    assert.equal(refreshShop(quote),true);
    assert.equal(turn,time);
    assert.equal(player.gold,gold-264);
    for (const [i,item] of stock.entries()) {
      const old=before[i];
      if (quote.slots.includes(old)) {
        assert.equal(item.kind,old.kind);
        assert.equal(item.left,1);
        assert.notDeepEqual(item,old);
        assert.equal(purchase(old),undefined);
      } else assert.equal(item,old);
    }
    assert.equal(refreshShop(quote),false);
    const saved=parseProfile(localStorage.getItem(SLOT_KEY+activeSlot)).run;
    assert.equal(saved.player.gold,gold-264);
    assert.deepEqual(saved.stock,stock);
    assert.equal(saved.dungeon.refreshed,true);
    restoreRun(saved); openMenu('trade');
    assert.equal(refreshOffer(),null);
    assert.equal(refreshShop(quote),false);
    assert.ok(purchase(stock[4]));
    closeMenu(); depth=12; genLevel(); openMenu('trade');
    assert.equal(refreshOffer().fee,288);
    assert.equal(refreshShop(quote),false);
  `);
});

test('old checkpoints get a fresh offer, with no free, empty or off-menu refresh', () => {
  game(memoryStorage())(`
    depth=10; genLevel(); openMenu('trade');
    assert.equal(refreshOffer(),null);
    closeMenu(); depth=11; genLevel(); checkpoint();
    const saved=parseProfile(localStorage.getItem(SLOT_KEY+activeSlot)).run;
    assert.equal(saved.dungeon.refreshed,undefined);
    assert.equal(validRun({...saved,dungeon:{...saved.dungeon,refreshed:'yes'}}),false);
    restoreRun(saved); openMenu('trade');
    const quote=refreshOffer(), before=JSON.stringify(stock), cursor=seed;
    player.gold=quote.fee-1;
    assert.equal(refreshShop(quote),false);
    assert.equal(seed,cursor);
    assert.equal(player.gold,quote.fee-1);
    assert.equal(JSON.stringify(stock),before);
    player.gold=5000; closeMenu();
    assert.equal(refreshShop(quote),false);
    openMenu('trade');
    for (const it of quote.slots) purchase(it);
    assert.equal(refreshOffer(),null);
    assert.equal(refreshShop(quote),false);
    assert.equal(dungeon.refreshed,undefined);
  `);
});

test('scroll reserves taper independently, preserving early drops, all purchased scrolls and challenges', () => {
  game()(`
    player.scrollMap=player.scrollTele=9;
    depth=3;
    for (const kind of ['scrollMap','scrollTele']) assert.equal(scrollDrop(kind,.99).kind,kind);
    depth=4;
    const cursor=seed;
    for (const [kind,threshold] of [['scrollMap',2],['scrollTele',1]]) {
      for (let n=0;n<=6;n++) {
        player[kind]=n;
        const rolls=Array.from({length:60},(_,i)=>scrollDrop(kind,(i+.5)/60).kind);
        const kept=n<threshold?60:n<threshold+2?30:0;
        assert.equal(rolls.filter(k=>k===kind).length,kept);
        for (const gem of Object.keys(GEMS)) assert.equal(rolls.filter(k=>k===gem).length,(60-kept)/3);
      }
    }
    assert.equal(seed,cursor);
    depth=16; genLevel(); openMenu('trade'); player.gold=9999;
    for (const kind of ['scrollMap','scrollTele']) {
      purchase(stock.find(it=>it.kind===kind));
      assert.equal(player[kind],7);
    }
    for (const id of Object.keys(TRIALS)) {
      player.journey=id;
      assert.equal(refreshOffer(),null);
      for (const kind of ['scrollMap','scrollTele']) assert.equal(isGem(scrollDrop(kind,.99).kind),id==='plus');
    }
  `);
});

test('replacing scrolls keeps all other generated loot, geometry and randomness identical', () => {
  game()(`
    depth=14;
    const generate = reserve => {
      seed=493;
      delete player.lastSealPattern; // Replay with the same Hall history as well as the same seed.
      player.scrollMap=player.scrollTele=reserve;
      genLevel();
      return JSON.parse(JSON.stringify({items,stock,rooms,map,dungeon,seed}));
    };
    const regular=generate(0), full=generate(8);
    let changed=0;
    regular.items.forEach((item,i)=>{
      if (item.kind==='scrollMap' || item.kind==='scrollTele') {
        assert.ok(isGem(full.items[i].kind));
        item.kind=full.items[i].kind;
        changed++;
      }
    });
    assert.ok(changed);
    assert.deepEqual(regular,full);
  `);
});

test('campaign Legendaries below the Lich gain their region and leave it behind at the end of the run',()=>{
  game(memoryStorage())(`
    depth=10;assert.equal(makeGear('weapon',true,false,4).relic,undefined);
    for(const [d,id] of [[11,'bells'],[16,'brass'],[17,'orchard'],[22,'stars'],[25,'sun']]){
      depth=d;
      const cursor=seed,it=makeGear('weapon',true,false,4),after=seed;
      assert.equal(it.relic,id);
      assert.equal(itemName(it),RELICS[id].name+' Oathcleaver');
      seed=cursor;player.journey='endless';
      const plain=makeGear('weapon',true,false,4);
      delete player.journey;
      assert.equal(plain.relic,undefined);assert.equal(seed,after);
      assert.equal(gearPower(it),gearPower(plain)+RELICS[id].power);
      assert.ok(validEquipment(it) && !validEquipment({...it,rarity:3}));
    }
  `);
});

test('the deep forge opens at depths 14 and 20 of the campaign and charges for the current floor',()=>{
  game(memoryStorage())(`
    player.gold=99999;
    wear({kind:'weapon',tier:5,rarity:4,found:9,affixes:['keen','cruel']});
    const temper=()=>{menu='forge';return forgeGear('weapon','upgrade')};
    assert.ok(temper() && temper());assert.equal(temper(),false);
    depth=14;let gold=player.gold;
    assert.ok(temper());assert.equal(gold-player.gold,90*14);assert.equal(temper(),false);
    depth=20;gold=player.gold;
    assert.ok(temper());assert.equal(gold-player.gold,150*20);assert.equal(temper(),false);
    assert.equal(equipped('weapon').forge,4);
    checkpoint();
    assert.equal(parseProfile(localStorage.getItem(SLOT_KEY+activeSlot)).run.player.wpnMods.forge,4);
    const packed=carryGear({...equipped('weapon'),relic:'sun'});
    assert.deepEqual([packed.forge,packed.relic,packed.found],[2,undefined,1]);
    player.journey='plus';assert.equal(temperLimit(),4);
    player.journey='endless';assert.equal(temperLimit(),2);
  `);
});

test('Boss Rush trains heroes for Hard and Nightmare without changing Normal',()=>{
  game(memoryStorage(),false)(`
    for(const [difficulty,level] of Object.entries(RUSH_LEVELS)){
      newGame('mage',difficulty,'rush');
      assert.equal(player.lvl,level);assert.equal(skillPoints(player),level-1);
      assert.equal(player.maxhp,24+6*(level-1));assert.equal(player.hp,player.maxhp);
      assert.equal(player.choices.length,0);assert.ok(validRun(captureRun()));
      if(level>1)assert.match(log[0].text,/skill point/);
    }
  `);
});

test('a guardian leaves a visual fall that never reaches the save or the next floor',()=>{
  game(memoryStorage())(`
    depth=3;genLevel();
    const {type,x,y}=floorBoss();
    kill(floorBoss());
    assert.deepEqual([fallen.type,fallen.x,fallen.y],[type,x,y]);
    assert.equal(captureRun().fallen,undefined);
    genLevel();assert.equal(fallen,null);
  `);
});

// Exercise the same input listeners and prompt dispatch as the browser.
// Native dialog rendering is covered by the viewport playtest.
function inputGame(store,start=true) {
  const run=game(store,start);
  run(`
    const listeners={}, settingsPanel={}, heroHall={};
    cv.addEventListener=addEventListener=(name,fn)=>{listeners[name]=fn};
    const key=code=>listeners.keydown({code,target:cv,preventDefault(){}});
    const tap=(x,y)=>listeners.mousedown({clientX:(x+.5)*T-camX,clientY:(y+.5)*T-camY});
  `);
  run(readFileSync(join(__dirname,'../src/scripts/07-input.js'),'utf8'));
  run('document.getElementById=()=>({addEventListener(){}})');
  run(readFileSync(join(__dirname,'../src/scripts/10-menus.js'),'utf8'));
  run('refreshMenu=()=>{displayedMenu=menu}');
  return run;
}

test('keys, taps and queued steps share all four diagonal corner checks for chests and Halls',()=>{
  inputGame()(`
    const directions={KeyQ:[-1,-1],KeyE:[1,-1],KeyZ:[-1,1],KeyC:[1,1]};
    for(const [code,[dx,dy]] of Object.entries(directions)){
      for(const tile of [CHEST,SITE])for(const action of ['key','tap','travel'])for(let mask=0;mask<4;mask++){
        closeMenu();hall(FLOOR);
        const x=player.x,y=player.y,k=idx(x+dx,y+dy);
        map[idx(x+dx,y)]=mask&1?WALL:FLOOR;
        map[idx(x,y+dy)]=mask&2?DOOR:FLOOR;
        map[k]=tile;seen[k]=1;log=[];
        if(tile===CHEST)items.push({kind:'gold',amt:9,x:x+dx,y:y+dy});
        else dungeon.sites.push({kind:'puzzle',order:[...RUNES],progress:0,k});
        const before=turn,coins=player.gold;
        if(action==='key')key(code);
        if(action==='tap')tap(x+dx,y+dy);
        if(action==='travel'){
          // A side may become blocked after the next step was queued.
          travel=[k];travelT=0;update(.1);
        }
        update(.1);
        assert.equal(travel.length,0);
        assert.equal(player.x,x);assert.equal(player.y,y);
        assert.equal(turn-before,!mask && tile===CHEST?1:0);
        assert.equal(player.gold-coins,!mask && tile===CHEST?9:0);
        assert.equal(map[k],!mask && tile===CHEST?EMPTY_CHEST:tile);
        assert.equal(menu,!mask && tile===SITE?'site':null);
        if(mask)assert.match(log.at(-1).text,/Corner blocked/);
      }
    }
  `);
});

test('a distant tap walks up to an object and performs its legal diagonal interaction once',()=>{
  inputGame()(`
    for(const tile of [CHEST,SITE]){
      closeMenu();hall(FLOOR);
      map.fill(WALL);seen.fill(1);
      for(let x=3;x<=5;x++)for(let y=3;y<=5;y++)map[idx(x,y)]=FLOOR;
      const k=idx(5,3);
      map[k]=tile;
      if(tile===CHEST)items.push({kind:'gold',amt:4,x:5,y:3});
      else dungeon.sites.push({kind:'puzzle',order:[...RUNES],progress:0,k});
      const before=turn;
      tap(5,3);
      assert.deepEqual(travel,[idx(4,4),k]);
      update(.1);update(.1);update(.1);
      assert.equal(turn-before,tile===CHEST?2:1);
      assert.equal(menu,tile===SITE?'site':null);
      assert.equal(map[k],tile===CHEST?EMPTY_CHEST:SITE);
      assert.equal(travel.length,0);
    }
  `);
});

test('the skill step follows the stat, survives reload and keeps a saved point',()=>{
  const store=memoryStorage();
  inputGame(store)(`
    gainXP(player.next);endTurn();
    assert.equal(menu,'level');
    assert.equal(player.skillInvite,undefined);
    chooseUpgrade(0);syncMenu();
    assert.equal(menu,'invite');assert.equal(turn,1);
  `);
  inputGame(store,false)(`
    restoreRun(profile.run);syncMenu();
    assert.equal(menu,'invite');
    key('Escape');syncMenu();
    assert.equal(menu,null);
    assert.equal(skillPoints(player),1);assert.equal(turn,1);
  `);
  inputGame(store,false)(`
    restoreRun(profile.run);syncMenu();
    assert.equal(menu,null);
    // Each new point is offered once, and none are lost by saving them.
    while(player.lvl<7){
      gainXP(player.next);chooseUpgrade(0);syncMenu();
      assert.equal(menu,'invite');key('KeyT');syncMenu();
      assert.equal(menu,null);
    }
    assert.equal(skillPoints(player),6);
    assert.equal(turn,1);assert.equal(player.path,null);
  `);
});

test('spending the last point closes the skill step in every mode and shows what was learned',()=>{
  inputGame()(`
    for(const args of [['knight','normal'],['mage','hard'],['rogue','nightmare'],['knight','normal','daily'],['mage','normal','endless']]){
      startPlaying(...args);
      const id=Object.keys(PATHS).find(k=>PATHS[k].hero===player.hero);
      while(skillPoints(player))player.path?learnSkill('active'):(menu='skills',learnSkill(id));
      menu=null;player.path=null;player.active=player.passive=player.mastery=0;player.lvl=1;spoils=[];
      gainXP(player.next);chooseUpgrade(1);syncMenu();
      assert.equal(menu,'invite');
      const before=turn;
      assert.ok(learnSkill(id));syncMenu();
      assert.equal(menu,null);assert.equal(turn,before);
      assert.equal(player.skillInvite,undefined);
      assert.equal(spoils.at(-1).text[0],PATHS[id].name+'!');
      assert.ok(validRun(JSON.parse(JSON.stringify(captureRun()))));
    }
  `);
});

test('the skill step waits for queued stats and stays open while points remain',()=>{
  inputGame()(`
    startPlaying();gainXP(53);endTurn();chooseUpgrade(0);syncMenu();
    assert.equal(menu,'level');assert.equal(turn,0);
    chooseUpgrade(1);syncMenu();
    assert.equal(menu,'invite');assert.equal(turn,1);
    assert.equal(skillPoints(player),2);
    learnSkill('paladin');syncMenu();
    assert.equal(menu,'invite');assert.equal(skillPoints(player),1);
    assert.ok(validRun(JSON.parse(JSON.stringify(captureRun()))));
    const bad=JSON.parse(JSON.stringify(captureRun()));
    bad.player.skillInvite='yes';
    assert.equal(validRun(bad),false);
  `);
});

test('a refreshed status counts targets once across movement and differing durations',()=>{
  game()(`
    hall(FLOOR);
    const a=spawn('orc',2,5),b=spawn('orc',4,5);
    inflict(a,'stun',1);a.x=5;
    inflict(a,'stun',2);inflict(b,'stun',1);
    assert.deepEqual(floats.map(f=>f.txt),['Stun ×2']);
    assert.match(log.at(-1).text,/2 foes · Stun .1–2 turns/);
    assert.equal(a.effects.stun.left,2);assert.equal(b.effects.stun.left,1);
  `);
});

test('Prism breath, HP, stun counts, separate damage rolls and a gear gain share a crowded frame',()=>{
  const run=game();
  run(`
    const SPR={},sprite=()=>({}),icon=()=>{},rect=()=>{},sans='',serif='',mono='',milk='',cyan='',gold='',mutedInk='';
    const labels=[];
    function type(text,x,y,col,size){labels.push({text,x,y,size});}
    ctx.measureText=text=>({width:text.length*9});
    ctx.save=ctx.restore=()=>{};
  `);
  for(const file of ['09-regions','10-interface-rendering']){
    run(readFileSync(join(__dirname,'../src/scripts/'+file+'.js'),'utf8'));
  }
  run(`
    panel=()=>{};
    depth=9;hall(FLOOR);
    const boss=spawn('drake',6,5),foe=spawn('orc',4,5);
    vis.fill(1);prepareStrike(boss);
    inflict(foe,'stun',1);inflict(foe,'stun',1);
    floatT(4,5,'8','#fff');floatT(4,5,'7','#fff');
    collectGear({kind:'armor',tier:1,rarity:0});
    assert.equal(floats.find(f=>f.kind==='gear').txt,'+1 DEF');
    for(const [w,h] of [[1600,900],[390,844],[568,320],[320,568]]){
      innerWidth=w;innerHeight=h;resize();player.rx=player.x;player.ry=player.y;
      const v=playLayout();
      labels.length=0;
      for(const k of [...boss.cast,idx(boss.x,boss.y),idx(5,4)]){
        v.critical.push({x:(k%W)*T-camX,y:(k/W|0)*T-camY,w:T,h:T});
      }
      encounterHUD(v,boss);
      const card=v.blocked.at(-1);
      assert.ok(!v.critical.some(r=>overlaps(card,r)));
      const warning=labels.find(t=>t.text.startsWith('Prism breath'));
      assert.ok(labels.some(t=>t.text.includes('Move off red!')));
      assert.ok(labels.find(t=>t.text==='104/104').y>=warning.y+18);
      labels.length=0;
      drawMapLabels(v);
      assert.deepEqual(labels.map(l=>l.text).sort(),['+1 DEF','7','8','Stun']);
      const boxes=labels.map(l=>({x:l.x-l.text.length*4.5,y:l.y-l.size/2,w:l.text.length*9,h:l.size}));
      for(const [i,box] of boxes.entries()){
        assert.ok(![...v.critical,...v.blocked,...boxes.slice(0,i)].some(b=>overlaps(box,b,0)));
      }
    }
    labels.length=0;
    newGame('knight','normal','daily','2026-01-01');
    dungeon.aura='curse';
    drawMiniTerrain=()=>{};
    const diamond=()=>{}, glow=()=>{};
    const v=playLayout();
    mini(v.mx+10,v.pad+36,v.ms,true,0);
    drawConditions(v);
    for(const text of [realm().name,dailyRule().name,'Cursed','Take +'+extraMeleeDamage()+' melee damage']){
      assert.ok(labels.some(l=>l.text===text),text);
    }
  `);
});

test('catching a Treasure Goblin banks its loot and announces the same reward',()=>{
  const run=game();
  run(`hall(FLOOR);depth=4;
    const before=player.gold,gems=Object.values(player.gems).reduce((a,b)=>a+b,0);
    const m=spawn('treasure',5,5);kill(m);
    assert.equal(player.gold,before+48);
    assert.equal(Object.values(player.gems).reduce((a,b)=>a+b,0),gems+1);
    assert.equal(jackpot.gold,48);assert.ok(player.gems[jackpot.gem]);
    assert.deepEqual([jackpot.x,jackpot.y],[5,5]);`);
});

test('elites, mimics and sentinels show the same rewards they bank',()=>{
  const run=game();
  run(`hall(FLOOR);depth=4;
    function reward(type,extra={}) {
      hall(FLOOR);spoils=[];floats=[];
      const m=spawn(type,5,5);Object.assign(m,extra);
      const gold=player.gold,potions=player.potions;
      kill(m);
      assert.equal(spoils.length,1);
      return {gold:player.gold-gold,potions:player.potions-potions,...spoils[0]};
    }
    let r=reward('goblin',{elite:'iron'});
    assert.equal(r.gold,12);assert.equal(r.text,'+12 gold');
    r=reward('mimic',{hoard:{x:5,y:5,kind:'gold',amt:30}});
    assert.equal(r.text,'+'+r.gold+' gold');assert.ok(r.gold>=50);assert.equal(floats.some(f=>/g$/.test(f.txt)),false);
    r=reward('mimic',{hoard:{x:5,y:5,kind:'potion'}});
    assert.equal(r.gold,20);assert.equal(r.potions,1);assert.equal(r.text,'+20 gold · Healing potion');
    r=reward('sentinel');
    assert.equal(r.potions,1);assert.equal(r.text,'+1 potion');
    hall(FLOOR);spoils=[];kill(spawn('goblin',5,5));assert.equal(spoils.length,0);`);
});

test('rewards outside combat announce exactly what they paid',()=>{
  const run=game();
  run(`
    function visit(site,choice) {
      hall(FLOOR);spoils=[];
      const k=idx(4,5);map[k]=SITE;
      const s={k,...site};dungeon.sites=[s];visitSite(k);
      return chooseSite(s,choice);
    }
    player.potions=1;
    const embers=profile.embers,wood=profile.town.wood,maps=player.scrollMap;
    assert.ok(visit({kind:'rescue'},'rescue'));
    assert.equal(profile.embers,embers+2);assert.equal(profile.town.wood,wood+1);assert.equal(player.scrollMap,maps+1);
    assert.deepEqual(Array.from(spoils[0].text),['Scout rescued!','+2 Embers · +1 timber','+1 Scroll of Mapping']);
    assert.deepEqual(Array.from(spoils[0].icon),['ember','timber','scrollMap']);

    assert.ok(visit({kind:'shrine',fate:'blessing'},'shrine'));
    assert.equal(spoils[0].text[1],'+2 ATK · +1 DEF');

    hall(FLOOR);spoils=[];
    const flask={x:3,y:5,kind:'potion'};items.push(flask);pickup(flask);
    assert.equal(spoils[0].text,'+1 potion');assert.equal(spoils[0].icon,'potion');
    map[idx(4,5)]=EMPTY_CHEST;
    const ruby={x:4,y:5,kind:'ruby'};items.push(ruby);pickup(ruby);
    assert.equal(spoils[1].text,'+1 '+GEMS.ruby.name);assert.equal(spoils[1].icon,null);
  `);
});

test('a guardian shows its gold, potion, Embers and timber without counting achievements',()=>{
  const run=game();
  run(`hall(FLOOR);depth=3;spoils=[];player.potions=0;
    const boss=spawn('warden',5,5);boss.boss=true;
    const before=purse(),gold=player.gold;
    kill(boss);
    const got=payout(before),show=spoils.find(s=>s.text[0]==='Guardian defeated!');
    assert.ok(player.newFeats.length>0);
    assert.equal(show.text[1],'+'+(player.gold-gold)+' gold · +1 potion');
    assert.equal(show.text[2],got.text);assert.match(got.text,/Ember.*timber/);`);
});

test('characters and props are drawn from the far row to the near one',()=>{
  const run=game();
  run('globalThis.Image=class {addEventListener() {}};cv.addEventListener=()=>{}');
  run(readFileSync(join(__dirname,'../src/scripts/09-world-rendering.js'),'utf8').replace("'use strict';",''));
  run(`
    const {x,y}=player, order=[], none=()=>{};
    Object.assign(globalThis,Object.fromEntries('prepareArt drawVista foundation glow rect diamond sconce icon drawDanger drawPower drawTreasure drawSpoils drawJackpot drawDiscovery drawDangerMarks'.split(' ').map(n=>[n,none])));
    for(const n of ['save','restore','translate','drawImage'])ctx[n]=none;
    globalThis.tiles={};globalThis.stone=()=>({});globalThis.lamps=new Set();
    globalThis.fallen=null;globalThis.skeletonFalls=new Set();
    monsters.length=items.length=0;hazards.clear();trapFound.clear();map.fill(FLOOR);map[idx(x,y+1)]=MERCHANT;map[idx(x+1,y-1)]=BARREL;
    spawn('skeleton',x-1,y+1);spawn('rat',x-1,y);
    vis.fill(1);seen.fill(1);T=32;VW=W*T;VH=H*T;camX=camY=0;
    drawMerchant=()=>order.push('merchant');drawBarrel=()=>order.push('barrel');
    drawPlayer=()=>order.push('hero');drawMonster=m=>order.push(m.type);
    drawWorld(0,{sprites:[],critical:[]});
    assert.deepEqual([...order],['barrel','rat','hero','merchant','skeleton']);
  `);
});

test('a guardian keeps its door clear, wakes with a roar and chases only while hurt',()=>{
  inputGame()(`
    for(const d of [3,6,9,10,13,25]){
      depth=d;genLevel();closeMenu();
      const boss=floorBoss(),a=boss.arena,post=[boss.x,boss.y];
      const distance=m=>Math.max(Math.abs(m.x-player.x),Math.abs(m.y-player.y));
      monsters=[boss];traps.clear();hazards.clear();items=[];
      player.maxhp=player.hp=9999;
      // Cut a straight hall into the west side of the chamber.
      for(let y=a.y-1;y<=a.y+a.h;y++)map[idx(a.x-1,y)]=WALL;
      for(let x=a.x;x<a.x+a.w;x++)for(let y=a.y;y<a.y+a.h;y++)if(map[idx(x,y)]!==STAIRS)map[idx(x,y)]=FLOOR;
      for(let n=1;n<=4;n++)map[idx(a.x-n,a.cy)]=FLOOR;
      const stand=x=>{player.x=player.rx=x;player.y=player.ry=a.cy;};
      stand(a.x-1);
      for(let i=0;i<9;i++)endTurn();
      assert.ok(vis[idx(boss.x,boss.y)]);
      assert.deepEqual([boss.x,boss.y],post);assert.equal(boss.cast,undefined);
      assert.equal(player.hp,9999);
      // The first step inside earns a roar, not a hit.
      stand(a.x);endTurn();
      assert.ok(boss.awake);assert.deepEqual([boss.x,boss.y],post);
      assert.equal(player.hp,9999);
      for(let i=0;i<6;i++)endTurn();
      assert.ok(distance(boss)<=2);
      // Backing out sends it home, so the threshold is free again.
      stand(a.x-3);
      for(let i=0;i<8;i++)endTurn();
      assert.ok(Math.hypot(boss.x-a.cx,boss.y-a.cy)<=1);
      // A shot from the hall brings it to the door until it calms down.
      stand(a.x-3);boss.hp-=5;
      const before=distance(boss);endTurn();endTurn();endTurn();
      assert.ok(distance(boss)<before || boss.cast || boss.slow);
      for(let i=0;i<14;i++)endTurn();
      assert.ok(Math.hypot(boss.x-a.cx,boss.y-a.cy)<=1);
    }
    // A sleeping, calm or angry guardian saves like any other.
    startPlaying();depth=3;genLevel();closeMenu();
    const boss=floorBoss();
    for(const state of [{},{awake:true,lastHP:20,angry:3}]){
      Object.assign(boss,state);
      assert.ok(validRun(JSON.parse(JSON.stringify(captureRun()))));
    }
  `);
});

// Put a path and one unique on a fresh hero in a small room.
const wearing=`
  function wearing(id,path=UNIQUES[id].path){
    startPlaying(path?PATHS[path].hero:'knight');hall(FLOOR);
    map.fill(FLOOR);sightVersion++;depth=9;
    if(path){player.path=path;player.active=1;}
    player.maxhp=player.hp=200;player.baseAtk=20;
    const it=makeUnique(id);
    if(isAccessory(it.kind))wear({...it,found:9});else {wear({...it,found:9});}
    player.trinkets[it.kind]&&(player.trinkets[it.kind].affixes=[]);
    assert.ok(unique(id));assert.ok(validLoot(player));
  }
  function foe(dx,dy,hp=900){const m=spawn('orc',player.x+dx,player.y+dy);m.hp=m.maxhp=hp;m.def=0;computeFOV();computeDist();return m;}
`;
test('path uniques reshape their power and sleep on another path',()=>{
  inputGame()(wearing+`
    wearing('dawnwall');
    let a=foe(1,0),b=foe(-1,0),c=foe(3,0);
    assert.ok(useSkill());assert.ok(a.hp<900 && b.hp<900);assert.equal(c.hp,900);
    player.path='berserker';assert.ok(!unique('dawnwall'));

    wearing('redledger');a=foe(1,0);
    assert.ok(useSkill());assert.equal(player.hp,200);
    const hurt=a.hp;assert.ok(useSkill());
    assert.equal(player.hp,188);assert.ok(a.hp<hurt);
    player.hp=16;assert.ok(!useSkill());assert.equal(player.hp,16);

    wearing('splitstring');a=foe(2,0);b=foe(4,0);c=foe(2,2);
    assert.ok(useSkill());
    assert.ok(a.hp<900 && b.hp<900 && b.effects.stun);assert.equal(c.hp,900);

    wearing('secondshadow');a=foe(1,0,1);b=foe(-1,0);
    const t=turn,life=player.hp;
    assert.ok(usePower());while(menu==='level')chooseUpgrade(0);
    endTurn();assert.equal(turn,t);assert.equal(player.hp,life);
    endTurn();assert.equal(turn,t+1);
  `);
});

test('Cinderheart chains fire, Winterglass spreads ice, and each kill counts once',()=>{
  inputGame()(wearing+`
    wearing('cinderheart');
    const line=[1,2,3].map(n=>foe(n,0,2));
    for(const m of line)inflict(m,'burn',3,1);
    const far=foe(5,0),kills=player.kills;
    kill(line[0]);
    assert.equal(player.kills,kills+3);assert.deepEqual([...monsters],[far]);assert.equal(far.hp,900);
    menu=null;player.choices=[];
    wearing('winterglass');
    const x=foe(1,0),y=foe(2,0),z=foe(4,0);
    inflict(x,'freeze',2);kill(x);
    assert.ok(y.effects.freeze);assert.equal(z.effects,undefined);
  `);
});

test('Glass Crown, Debtor’s Band and Stillwater Boots pay both ways',()=>{
  inputGame()(wearing+`
    wearing('glasscrown');assert.equal(settleHit(10),12);
    wearing('debtorsband');player.gold=50;
    assert.equal(settleHit(9),5);assert.equal(player.gold,14);assert.equal(settleHit(10),9);assert.equal(settleHit(10),10);
    wearing('stillwater');
    waitTurn();assert.ok(player.focus);
    const roll=gameRandom;gameRandom=()=>.999;
    const m=foe(1,0);attack(player,m);
    assert.ok(900-m.hp>=2*(pAtk()-1));assert.equal(player.focus,undefined);
    const left=m.hp;attack(player,m);assert.equal(m.hp,left);
    gameRandom=roll;
  `);
});

test('uniques drop once per run, never equip themselves, and stay in the collection',()=>{
  const store=memoryStorage();
  game(store)(`
    depth=13;genLevel();gameRandom=()=>.01;player.path='paladin';player.lvl=2;
    const boss=floorBoss();player.hp=player.maxhp=500;
    kill(boss);while(menu==='level')chooseUpgrade(0);
    const it=items.find(o=>o.unique);
    assert.ok(GUARDIAN_UNIQUES.leviathan.includes(it.unique));
    assert.equal(rollUnique([it.unique],1),null);
    pickup(it);
    assert.equal(player.pack[0].unique,it.unique);
    assert.ok(!unique(it.unique));
    assert.equal(discovery.fresh,true);
    assert.ok(!rollUnique(['redledger'],1));
    menu='pack';equipFromPack(player.pack[0]);menu=null;
    assert.ok(unique(it.unique));
    assert.ok(!legendary(it.kind));
    const power=[9,14,20].map(d=>{depth=d;return gearPower(equipped(it.kind));});depth=13;
    assert.deepEqual(power,[power[0],power[0]+1,power[0]+2]);
    checkpoint(true);
  `);
  game(store,false)(`
    assert.equal(profile.uniques.length,1);
    restoreRun(profile.run);
    assert.ok(unique(profile.uniques[0]));
    const old=JSON.parse(JSON.stringify(profile));delete old.uniques;old.run=null;
    assert.equal(parseProfile(JSON.stringify(old)).uniques.length,0);
    old.uniques=['nope'];assert.throws(()=>parseProfile(JSON.stringify(old)));
    assert.ok(!validEquipment({kind:'ring',tier:1,rarity:5,unique:'dawnwall',set:'prism'}));
    assert.ok(!validEquipment({kind:'ring',tier:1,rarity:5,set:'prism'}));
    startPlaying('knight','normal','daily');depth=9;
    assert.equal(rollUnique(Object.keys(UNIQUES),1),null);
  `);
});
