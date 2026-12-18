'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

// Load the game's classic scripts in their own shared scope, without a DOM.
function game() {
  const context = vm.createContext({
    assert, performance, innerWidth: 800, innerHeight: 600,
    document: { getElementById: () => ({getContext() {}}) },
    window: {}, addEventListener() {}, buttons: [], facing: 1, help: false
  });
  for (const file of ['00-setup', '02-game-data', '03-audio-and-effects', '04-level-generation',
    '05-visibility-and-pathing', '06-gameplay', '08-update']) {
    const filename = join(__dirname, '../src/scripts', file + '.js');
    vm.runInContext(readFileSync(filename, 'utf8'), context, {filename});
  }
  const run = code => vm.runInContext(code, context);
  run(`
    let seed = 366;
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    muted = true;
    newGame();
    function hall(tile) {
      map.fill(WALL);
      seen.fill(0);
      for (let x = 2; x <= 8; x++) map[idx(x, 5)] = FLOOR;
      player.x = 3; player.y = 5;
      monsters = []; items = []; traps.clear();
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

test('all ten depths keep objectives reachable and objects clear of spawns and traps', () => {
  game()(`
    for (let run = 0; run < 20; run++) for (depth = 1; depth <= MAXD; depth++) {
      genLevel();
      assert.ok(map.includes(DOOR));
      assert.ok(map.includes(CHEST));
      assert.equal(map[idx(player.x, player.y)], FLOOR);
      for (const m of monsters) assert.equal(map[idx(m.x, m.y)], FLOOR);
      for (const k of traps) assert.equal(map[k], FLOOR);
      for (let k = 0; k < map.length; k++) {
        if (map[k] === CHEST) assert.ok(itemAt(k % W, k / W | 0));
        if (map[k] === DOOR) assert.ok(!itemAt(k % W, k / W | 0));
      }
      const end = rooms.at(-1);
      if (depth === MAXD) assert.ok(monsterAt(end.cx, end.cy).boss);
      else assert.equal(map[idx(end.cx, end.cy)], STAIRS);
      // Explore all cardinal paths, opening every obstacle using real movement.
      monsters = []; traps.clear();
      const queue = new Set([idx(player.x, player.y)]);
      for (const k of queue) {
        for (const [dx, dy] of DIRS.slice(0, 4)) {
          player.x = k % W; player.y = k / W | 0;
          const n = idx(player.x + dx, player.y + dy);
          if (queue.has(n) || map[n] === WALL) continue;
          if (canOpen(map[n])) assert.ok(playerMove(dx, dy));
          assert.ok(playerMove(dx, dy));
          assert.equal(idx(player.x, player.y), n);
          queue.add(n);
        }
      }
      assert.equal(queue.size, map.filter(tile => tile !== WALL).length);
      assert.ok(queue.has(idx(end.cx, end.cy)));
      assert.equal(items.length, 0);
    }
  `);
});
