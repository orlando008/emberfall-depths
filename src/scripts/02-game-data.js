'use strict';
// ================= Data =================
const W = 56, H = 36, FLOOR = 0, WALL = 1, STAIRS = 2, MAXD = 10;
const DOOR = 3, OPEN_DOOR = 4, CHEST = 5, EMPTY_CHEST = 6;
const BARREL = 7, SPLINTERS = 8, FOUNTAIN = 9, DRY_FOUNTAIN = 10, CRACKED_WALL = 11;
const MON = {
  rat:      { name:'Rat',      hp:6,   atk:3,  def:0, xp:3,   minD:1, maxD:3 },
  bat:      { name:'Bat',      hp:5,   atk:3,  def:0, xp:4,   minD:1, maxD:4, erratic:true },
  slime:    { name:'Slime',    hp:13,  atk:4,  def:1, xp:6,   minD:2, maxD:6, slow:true },
  goblin:   { name:'Goblin',   hp:12,  atk:5,  def:1, xp:8,   minD:2, maxD:7 },
  skeleton: { name:'Skeleton', hp:18,  atk:7,  def:2, xp:12,  minD:4, maxD:10 },
  orc:      { name:'Orc',      hp:28,  atk:9,  def:3, xp:18,  minD:5, maxD:10 },
  wraith:   { name:'Wraith',   hp:24,  atk:11, def:3, xp:24,  minD:7, maxD:10 },
  lich:     { name:'Lich',     hp:130, atk:17, def:5, xp:120, minD:10, maxD:10, boss:true }
};
const WEAPONS = [{ n:'Fists', a:0 }, { n:'Dagger', a:2 }, { n:'Short Sword', a:4 }, { n:'Longsword', a:6 }, { n:'War Axe', a:9 }, { n:'Runeblade', a:12 }];
const ARMORS = [{ n:'Rags', d:0 }, { n:'Leather', d:1 }, { n:'Chainmail', d:3 }, { n:'Plate', d:5 }, { n:'Mythril', d:7 }];
const DIRS = [[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]];

let map, seen, vis, dist, rooms, torches, monsters, items, traps, trapFound;
let depth = 1, player, turn = 0, state = 'title', log = [], floats = [], parts = [];
let shake = 0, travel = [], travelT = 0, camX = 0, camY = 0, best = 0, summons = 0, lastKey = 0, muted = false;
try { best = parseInt(localStorage.getItem('emberfall_best') || '0', 10) || 0; } catch (e) {}

const idx = (x, y) => y * W + x;
const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const wallTile = tile => tile === WALL || tile === CRACKED_WALL;
const isWall = (x, y) => !inb(x, y) || wallTile(map[idx(x, y)]);
const interactive = tile => tile === DOOR || tile === CHEST || tile === BARREL || tile === FOUNTAIN || tile === CRACKED_WALL;
const solid = (x, y) => isWall(x, y) || interactive(map[idx(x, y)]);
function targetable(x, y) {
  if (!inb(x, y)) return false;
  const k = idx(x, y);
  return map[k] === CRACKED_WALL ? !!vis[k] : map[k] !== WALL;
}
function canStep(x, y, dx, dy, allowInteraction = false) {
  const tx = x + dx, ty = y + dy;
  if (allowInteraction ? !targetable(tx, ty) : solid(tx, ty)) return false;
  if (dx && dy && (solid(x + dx, y) || solid(x, y + dy))) return false;
  return true;
}
const monsterAt = (x, y) => monsters.find(m => m.x === x && m.y === y);
const itemAt = (x, y) => items.find(i => i.x === x && i.y === y);
const pAtk = () => player.baseAtk + WEAPONS[player.wpn].a;
const pDef = () => player.baseDef + ARMORS[player.arm].d;

