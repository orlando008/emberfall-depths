'use strict';

const REALMS = [
  {name:'Cinder Keep',   color:'#ffc076', hazard:'vent',    native:'imp',      guardian:'warden', end:3},
  {name:'Sunken Grove',  color:'#72f5c9', hazard:'spores',  native:'sporecap', guardian:'briar',  end:6},
  {name:'Prism Vaults',  color:'#d9acff', hazard:'crystal', native:'watcher',  guardian:'drake',  end:9},
  {name:'Ashen Throne',  color:'#ff8861', hazard:'vent',    native:'wraith',   guardian:'lich',   end:10}
];
const realm = () => REALMS.find(r => depth <= r.end);
const guardianType = () => depth === realm().end ? realm().guardian : null;
const floorBoss = () => monsters.find(m => m.boss);
const stairsSealed = () => (depth < MAXD || player.journey==='endless') &&
  (!!floorBoss() || (depth===10 && player.journey!=='rush' && !player.amulet));
const sealHint = () => floorBoss() ? 'Defeat the '+floorBoss().name+' to break the seal.' : 'Claim the Emerald Amulet to open the way.';

// Regional enemies introduce the attack shapes their guardians use later.
Object.assign(MON, {
  imp:      {name:'Cinder Imp', hp:7, atk:3, def:0, xp:5, minD:1, maxD:3,
             skill:{name:'Firebolt', shape:'point', range:3, force:4, delay:4}},
  sporecap: {name:'Sporecap', hp:16, atk:6, def:1, xp:11, minD:4, maxD:6,
             skill:{name:'Spore burst', shape:'cross', range:4, force:7, delay:4}},
  watcher:  {name:'Prism Eye', hp:23, atk:9, def:2, xp:20, minD:7, maxD:9,
             skill:{name:'Ray', shape:'ray', range:5, force:11, delay:3}},
  warden:   {name:'Iron Warden', hp:32, atk:6, def:1, xp:18, minD:3, maxD:3, boss:true,
             skill:{name:'Hammer sweep', shape:'ring', range:1, force:8, delay:2}},
  briar:    {name:'Briar Queen', hp:64, atk:11, def:3, xp:32, minD:6, maxD:6, boss:true,
             skill:{name:'Thorn bloom', shape:'cross', range:5, force:12, delay:2}},
  drake:    {name:'Prism Drake', hp:104, atk:16, def:4, xp:50, minD:9, maxD:9, boss:true,
             skill:{name:'Prism breath', shape:'ray', range:6, force:17, delay:2}}
});

// Regional hazards are visible, unlike the existing hidden spike traps.
let hazards = new Set(), hazardSeen = false, bossIntro = null;
const hazardInfo = {
  vent:    {color:'#ff9b4d', hint:'Lava vents burn on every crossing.'},
  spores:  {color:'#baff6a', hint:'Spores poison for 3 turns. Potions cure poison.'},
  crystal: {color:'#deaaff', hint:'Crystal shards hurt you and adjacent enemies.'}
};

function placeHazards(roomsToUse) {
  hazards = new Set();
  hazardSeen = false;
  const candidates = [];
  for (const room of roomsToUse) {
    const spots = [];
    for (let y = room.y+1; y < room.y+room.h-1; y++) {
      for (let x = room.x+1; x < room.x+room.w-1; x++) {
        const k = idx(x,y);
        if (map[k] !== FLOOR || itemAt(x,y) || monsterAt(x,y) || traps.has(k)) continue;
        // Leave a walkable ring around every hazard, even before opening chests.
        if (DIRS.every(([a,b]) => !solid(x+a,y+b) && !traps.has(idx(x+a,y+b)))) spots.push(k);
      }
    }
    if (spots.length) candidates.push(pick(spots));
  }
  const count = 2 + Math.floor(depth / 3);
  while (candidates.length && hazards.size < count) {
    hazards.add(candidates.splice(R(0,candidates.length-1),1)[0]);
  }
}

function spotRegionFeatures() {
  if (!hazardSeen && [...hazards].some(k => vis[k])) {
    hazardSeen = true;
    const info = hazardInfo[realm().hazard];
    addMsg(info.hint,info.color);
  }
  const boss = floorBoss();
  if (!boss || boss.introduced || !vis[idx(boss.x,boss.y)]) return;
  boss.introduced = true;
  bossIntro = {boss, start:performance.now()};
  travel = [];
  sfx('arrival');
}

function introducingBoss() {
  return bossIntro && bossIntro.boss === floorBoss() && performance.now() - bossIntro.start < 2300;
}
