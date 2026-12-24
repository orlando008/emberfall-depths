'use strict';
// ================= Level generation =================
function corridor(a, b) {
  const cH = (x1, x2, y) => { for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) if (map[idx(x, y)] === WALL) map[idx(x, y)] = FLOOR; };
  const cV = (y1, y2, x) => { for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) if (map[idx(x, y)] === WALL) map[idx(x, y)] = FLOOR; };
  if (gameRandom() < 0.5) { cH(a.cx, b.cx, a.cy); cV(a.cy, b.cy, b.cx); }
  else { cV(a.cy, b.cy, a.cx); cH(a.cx, b.cx, b.cy); }
}
function freeIn(r) {
  for (let t = 0; t < 60; t++) {
    const x = R(r.x, r.x + r.w - 1), y = R(r.y, r.y + r.h - 1);
    if (map[idx(x, y)] === FLOOR && !monsterAt(x, y) && !itemAt(x, y) && !(x === player.x && y === player.y)) return { x, y };
  }
  return null;
}
function monsterStats(type) {
  const b = MON[type], over = Math.max(0, depth - b.minD);
  const m = {maxhp: Math.round(b.hp * (1 + 0.12 * over)),
    atk: Math.round(b.atk * (1 + 0.06 * over)), def: b.def + Math.floor(over / 3)};
  m.maxhp = Math.round(m.maxhp*(1+enemyScaling().health*threatScale()));
  m.atk = enemyAttack(m.atk);
  if(player.journey==='plus' || player.cycle){
    const scale=trialStrength();
    m.maxhp=Math.round(m.maxhp*scale.hp)+scale.extraHP;
    m.atk+=scale.attack;m.def+=scale.def;
  }
  return m;
}
function spawn(type,x,y) {
  const b=MON[type];
  const m={type,x,y,rx:x,ry:y,name:b.name,...monsterStats(type),xp:b.xp,
    slow:!!b.slow,erratic:!!b.erratic,boss:!!b.boss,aware:0,flash:0,bt:0,bx:0,by:0,ph:gameRandom()*6};
  m.hp = m.maxhp; monsters.push(m); return m;
}
// Fit gates to single-tile passages just outside rooms. Keep junctions clear.
function placeDoors() {
  for (const r of rooms) {
    const candidates = [];
    function check(x, y, dx, dy) {
      if (isWall(x, y) || isWall(x + dx, y + dy)) return;
      if (!isWall(x + dy, y + dx) || !isWall(x - dy, y - dx)) return;
      for (let d = 0; d <= 2; d++) {
        if (map[idx(x + d * dx, y + d * dy)] === DOOR) return;
      }
      candidates.push(idx(x, y));
    }
    for (let x = r.x; x < r.x + r.w; x++) {
      check(x, r.y - 1, 0, -1);
      check(x, r.y + r.h, 0, 1);
    }
    for (let y = r.y; y < r.y + r.h; y++) {
      check(r.x - 1, y, -1, 0);
      check(r.x + r.w, y, 1, 0);
    }
    if (candidates.length) map[pick(candidates)] = DOOR;
  }
}

// Reserve wall space for objects without obstructing a room entrance.
function edgeSpot(r) {
  const spots = [];
  for (let y = r.y; y < r.y + r.h; y++) {
    for (let x = r.x; x < r.x + r.w; x++) {
      if (map[idx(x, y)] !== FLOOR || monsterAt(x, y) || itemAt(x, y) || traps.has(idx(x, y))) continue;
      if (x === player.x && y === player.y) continue;
      const dx = x === r.x ? -1 : x === r.x + r.w - 1 ? 1 : 0;
      const dy = y === r.y ? -1 : y === r.y + r.h - 1 ? 1 : 0;
      if (!dx && !dy) continue;
      if (map[idx(x + dx, y)] === CRACKED_WALL || map[idx(x, y + dy)] === CRACKED_WALL) continue;
      if (dx && !isWall(x + dx, y)) continue;
      if (dy && !isWall(x, y + dy)) continue;
      spots.push({x, y});
    }
  }
  return spots.length ? pick(spots) : null;
}
// Reserve solid rock for a 3x3 vault with a one-tile wall around it.
// Only the cracked stone exists yet, so mapping and teleport cannot bypass it.
function placeVault() {
  const choices = [];
  function check(x, y, dx, dy) {
    if (map[idx(x - dx, y - dy)] !== FLOOR) return;
    for (let d = 0; d <= 4; d++) for (let side = -2; side <= 2; side++) {
      const tx = x + dx * d + dy * side, ty = y + dy * d + dx * side;
      if (!inb(tx, ty) || map[idx(tx, ty)] !== WALL) return;
    }
    choices.push(idx(x, y));
  }
  for (const r of rooms) {
    for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
      check(x, r.y - 1, 0, -1);
      check(x, r.y + r.h, 0, 1);
    }
    for (let y = r.y + 1; y < r.y + r.h - 1; y++) {
      check(r.x - 1, y, -1, 0);
      check(r.x + r.w, y, 1, 0);
    }
    if (depth === 1 && choices.length) break;
  }
  if (!choices.length) return;
  // Favor a clue in view on the first floor, even on narrow screens.
  const nearby = depth === 1 ? choices.filter(k => Math.abs(k % W - player.x) <= 4) : [];
  const k = pick(nearby.length ? nearby : choices);
  map[k] = CRACKED_WALL;
  torches.delete(k);
}

function placeProps() {
  const candidates = rooms.slice(1, -1);
  while (candidates.length) {
    const [room] = candidates.splice(R(0, candidates.length - 1), 1);
    const spot = edgeSpot(room);
    if (!spot) continue;
    map[idx(spot.x, spot.y)] = FOUNTAIN;
    break;
  }
  for (let i = 0; i < rooms.length; i += 2) {
    const spot = edgeSpot(rooms[i]);
    if (spot) map[idx(spot.x, spot.y)] = BARREL;
  }
  placeVault();
}

// Use the position within the original supply roll. No extra random draws,
// empty chests, or changes to the odds of gold, healing and equipment.
function scrollDrop(kind, fraction) {
  const reserve = player[kind];
  const threshold = kind === 'scrollMap' ? 2 : 1;
  if (!fullCampaign() || depth <= 3 || reserve < threshold) return {kind};
  const keep = reserve < threshold + 2 ? .5 : 0;
  if (fraction < keep) return {kind};
  const gems = Object.keys(GEMS);
  return {kind: gems[Math.floor((fraction - keep) / (1 - keep) * gems.length)]};
}

function genLevel() {
  map = new Uint8Array(W * H).fill(WALL); seen = new Uint8Array(W * H); vis = new Uint8Array(W * H);
  monsters = []; items = []; traps = new Set(); trapFound = new Set(); torches = new Set(); summons = 0; travel = [];
  rooms = []; openings.clear(); bossIntro = null; powerEffect = meleeEffect = null;
  heroStep=stairReveal=fallen=jackpot=discovery=null; spoils=[];
  parts=[]; floats=[]; shake=0; gearNotice=null;
  if (player.journey==='rush')return generateArena();
  // Every daily floor starts at its own seed, regardless of earlier choices.
  if (player.journey==='daily')player.randomState=(Math.imul(dailyPlan(player.day).seed,2654435761)+depth*7919)>>>0;
  const guardian = guardianType();
  // Reserve an open arena beyond the ordinary rooms on guardian floors.
  if (guardian) {
    const x = W-9, y = R(2,H-10);
    rooms.push({x,y,w:7,h:7,cx:x+3,cy:y+3});
  }
  const target = 9 + Math.min(5, Math.floor(depth / 2));
  for (let t = 0; t < 500 && rooms.length < target; t++) {
    const w = R(4, 9), h = R(3, 7), x = R(1, W - w - (guardian ? 11 : 2)), y = R(2, H - h - 2);
    if (rooms.some(r => x < r.x + r.w + 2 && x + w + 2 > r.x && y < r.y + r.h + 2 && y + h + 2 > r.y)) continue;
    rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1) });
  }
  for (const r of rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) map[idx(x, y)] = FLOOR;
  rooms.sort((a, b) => a.cx - b.cx);
  for (let i = 1; i < rooms.length; i++) corridor(rooms[i - 1], rooms[i]);
  for (let i = 0; i < 3; i++) { const a = pick(rooms), b = pick(rooms); if (a !== b) corridor(a, b); }
  // torches on wall faces
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (map[idx(x, y)] === WALL && !isWall(x, y + 1) && gameRandom() < 0.07 && !torches.has(idx(x - 1, y)) && !torches.has(idx(x - 2, y))) torches.add(idx(x, y));
  }
  const start = rooms[0], end = rooms[rooms.length - 1];
  player.x = start.cx; player.y = start.cy; player.rx = player.x; player.ry = player.y;
  const hasExit=depth<MAXD || player.journey==='endless';
  if (hasExit) map[idx(end.cx, end.cy)] = STAIRS;
  if (guardian) {
    const boss = spawn(guardian, end.cx, end.cy - (hasExit ? 1 : 0));
    boss.arena = end;
  }
  placeDoors();
  const others = guardian ? rooms.slice(1,-1) : rooms.slice(1);
  const nm = 4 + Math.floor(Math.min(depth,12) * 1.6);
  const pool = Object.keys(MON).filter(k => !MON[k].boss && !MON[k].special && MON[k].minD <= depth && MON[k].maxD >= depth);
  for (let i = 0; i < nm; i++) { const p = freeIn(pick(others)); if (p) spawn(i === 0 ? realm().native : pick(pool), p.x, p.y); }
  const ni = 6 + R(0, 3);
  const chestRooms = [depth === 1 ? start : rooms[1], rooms[rooms.length >> 1], end];
  for (let i = 0; i < ni; i++) {
    const chest = i < chestRooms.length && edgeSpot(chestRooms[i]);
    const p = chest || freeIn(pick(rooms)); if (!p) continue;
    if (chest) map[idx(p.x, p.y)] = CHEST;
    const r = gameRandom(); let it;
    // Let the player try a colored upgrade in the very first room.
    if (depth === 1 && i === 0 && chest) it = makeGear(r < .5 ? 'weapon' : 'armor', true, true);
    else if (r < 0.28) it = { kind: 'gold', amt: R(4, 12) * depth };
    else if (r < 0.28 + potionChance(depth <= 3 ? .18 : .10)) it = { kind: 'potion' };
    else if (r < .54) it = { kind: 'gold', amt: R(3, 6) * depth };
    else if (r < 0.66) it = scrollDrop('scrollMap', (r - .54) / .12);
    else if (r < 0.77) it = scrollDrop('scrollTele', (r - .66) / .11);
    else it = makeGear(r < 0.89 ? 'weapon' : 'armor', !!chest);
    it.x = p.x; it.y = p.y; it.seen = false; items.push(it);
  }
  // Keep the original supply rolls. Each floor also offers a gem and two set pieces.
  const kinds=Object.keys(ACCESSORIES);
  for (const [room,item] of [
    [start,makeGear(kinds[(depth-1)%kinds.length],false)],
    [pick(others),makeGear(pick(kinds),true)],
    [pick(others),{kind:pick(Object.keys(GEMS))}]
  ]) {
    const pos=freeIn(room) || others.map(freeIn).find(Boolean);
    if (pos) items.push({...item,...pos,seen:false});
  }
  const nt = Math.floor(Math.min(depth,12) * 0.9);
  for (let i = 0; i < nt; i++) { const p = freeIn(pick(others)); if (p && map[idx(p.x, p.y)] === FLOOR) traps.add(idx(p.x, p.y)); }
  placeProps();
  placeMerchant();
  placeHazards(others);
  populateDungeon(others);
  placeFolio();
  computeFOV(); computeDist();
}

