'use strict';

// Simulate normal runs using the shipped game logic. The navigator knows the
// route to the objective, but only picks up seen loot and never grants stats.
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {compileFunction} = require('node:vm');
const files = ['00-setup', '02-game-data', '02-controls', '02-regions', '02-loot', '02-equipment', '02-progression', '02-difficulty', '02-heroes', '02-skills', '02-living-dungeon', '02-town', '02-beyond', '02-challenges', '02-saves',
  '03-score', '03-synth', '03-audio-and-effects', '04-level-generation', '04-boss-rush', '05-visibility-and-pathing', '05-encounters', '05-powers', '05-skills', '06-gameplay'];
const code = files.map(f => readFileSync(join(__dirname, '../src/scripts', f + '.js'), 'utf8'));

// Compile the classic scripts in one scope. Isolate the simulated random stream
// and stub the canvas, keyboard and menu globals used by the browser.
const simulate = compileFunction([...code, 'return (' + play.toString() + ')(seed, explore, hero, difficulty, legacy, path, journey, variant);'].join('\n'),
  ['Math', 'document', 'window', 'innerWidth', 'innerHeight', 'addEventListener',
    'buttons', 'facing', 'help', 'seed', 'explore', 'hero', 'difficulty', 'legacy', 'path', 'journey', 'variant']);

function play(seed, explore, hero, difficulty, legacy, path, journey, variant) {
  if (path && PATHS[path]?.hero!==hero) throw Error('Choose a path for this hero');
  muted = true;
  Math.random = () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;
  const distance = m => Math.max(Math.abs(m.x-player.x),Math.abs(m.y-player.y));
  // Plan through closed doors and breakable objects. playerMove spends the
  // required turn on each interaction, then we replan after the monsters act.
  function route(goal) {
    const start = idx(player.x,player.y), queue = [start];
    const prev = new Int32Array(W*H).fill(-1);
    prev[start] = start;
    for (let i=0; i<queue.length; i++) {
      let k = queue[i];
      if (k === goal) {
        while (prev[k] !== start) k = prev[k];
        return [k%W-player.x, (k/W|0)-player.y];
      }
      const x = k%W, y = k/W|0;
      for (const [dx,dy] of DIRS) {
        const n = idx(x+dx,y+dy);
        if (prev[n] !== -1 || wallTile(map[n]) || map[n] === FOUNTAIN || map[n] === SITE ||
            (map[n] === MERCHANT && n !== goal) || !canStep(x,y,dx,dy,true)) continue;
        if (hazards.has(n) && n !== goal) continue;
        prev[n] = k;
        queue.push(n);
      }
    }
    throw Error('No route to tile ' + goal + ' on depth ' + depth);
  }
  function evade(m) {
    const options = DIRS.filter(([a,b]) => canStep(player.x,player.y,a,b) &&
      !monsterAt(player.x+a,player.y+b) && !m.cast.includes(idx(player.x+a,player.y+b)));
    const score = ([a,b]) => Math.max(Math.abs(player.x+a-m.x),Math.abs(player.y+b-m.y)) +
      (hazards.has(idx(player.x+a,player.y+b)) ? 50 : 0);
    return options.sort((a,b) => score(a)-score(b))[0];
  }

  if (legacy) {
    for (const [key,perk] of Object.entries(LEGACY)) profile.upgrades[key]=perk.prices.length;
    profile.town.ranks.temple=2;
    profile.town.blessings=Object.keys(BLESSINGS);
  }
  if(journey==='plus')profile.feats.push('dawn');
  const day=new Date(Date.UTC(2026,0,1+seed-1100)).toISOString().slice(0,10);
  const spend = explore === 'spend';
  const economy = {salvaged:0, shop:0, forge:0, refresh:0, refreshes:0,
    mapBought:0, mapUsed:0, teleBought:0, teleUsed:0, mapReplaced:0, teleReplaced:0};
  // Restore the original supply roll in the two untapered experiments.
  const drop = scrollDrop;
  scrollDrop = (kind, fraction) => {
    const item = variant === 'final' ? drop(kind, fraction) : {kind};
    if (item.kind !== kind) {
      if (!isGem(item.kind)) throw Error('Unexpected scroll replacement');
      economy[kind === 'scrollMap' ? 'mapReplaced' : 'teleReplaced']++;
    }
    return item;
  };
  newGame(hero,difficulty,journey,day);
  if (menu==='story') advanceChapter(true);
  // Observe actual gains, including failed purchases and healing at full HP.
  // Each run has its own compiled game scope. These wrappers never touch the
  // browser or consume random numbers.
  const snapshot = () => ({gold:player.gold, map:player.scrollMap, tele:player.scrollTele, potions:player.potions});
  const initial = snapshot(), checkpoints = {};
  function transaction(fn, key) {
    return (...args) => {
      const before = snapshot();
      const result = fn(...args);
      economy[key] += (player.gold-before.gold) * (key === 'salvaged' ? 1 : -1);
      if (key === 'shop') {
        economy.mapBought += player.scrollMap-before.map;
        economy.teleBought += player.scrollTele-before.tele;
      }
      return result;
    };
  }
  salvage = transaction(salvage, 'salvaged');
  purchase = transaction(purchase, 'shop');
  forgeGear = transaction(forgeGear, 'forge');
  refreshShop = transaction(refreshShop, 'refresh');
  const totals = {found:0, bought:0, guardians:0, used:0, potionHP:0, powerHP:0, dailyHP:0, springHP:0, regenHP:0, levelHP:0};
  function measure(fn, field, key) {
    return (...args) => {
      const before = player[field];
      const result = fn(...args);
      totals[key] += player[field] - before;
      return result;
    };
  }
  pickup = measure(pickup, 'potions', 'found');
  purchase = measure(purchase, 'potions', 'bought');
  // Mimic kills can call pickup themselves. Count that bottle only as loot.
  const slay = kill, slayGuardian = measure(kill, 'potions', 'guardians');
  kill = m => m.boss ? slayGuardian(m) : slay(m);
  // Route the same healing helper to its actual source.
  const heal = restoreHealth;
  function withHealingSource(fn, key) {
    const measured = measure(heal, 'hp', key);
    return (...args) => {
      const previous = restoreHealth;
      restoreHealth = measured;
      try { return fn(...args); } finally { restoreHealth = previous; }
    };
  }
  restoreHealth = measure(heal, 'hp', 'powerHP');
  enterEvent = withHealingSource(enterEvent, 'springHP');
  dailyHealing = withHealingSource(dailyHealing, 'dailyHP');
  gainXP = measure(gainXP, 'hp', 'levelHP');
  // Passive recovery happens between the start of a turn and monster actions.
  // The bot has no companion, shrine, or other healing within this interval.
  const finish = endTurn, act = monstersAct;
  let beforeTurn;
  endTurn = () => { beforeTurn = player.hp; return finish(); };
  monstersAct = () => {
    totals.regenHP += Math.max(0, player.hp - beforeTurn);
    return act();
  };
  if(journey==='daily')hero=player.hero;
  if(journey==='plus' && path){
    openMenu('skills');
    for(const id of [path,'active','passive','mastery','active','passive'])learnSkill(id);
    closeMenu();
  }
  if(journey==='rush' && path && skillPoints(player)>0){
    openMenu('skills');
    for(const id of [path,'active','passive','mastery','active','passive'])learnSkill(id);
    closeMenu();
  }
  let floor = 0, shop = false, loot;
  while (state === 'play' && turn < 5200) {
    if (menu === 'story') {advanceChapter(true);continue;}
    if (menu === 'level') {
      if (path) {
        for (const key of [path,'active','passive','mastery','active','passive']) {
          if (skillPoints(player) && learnSkill(key)) break;
        }
      }
      chooseUpgrade(player.lvl % 2 === 0 ? 1 : 0);
      continue;
    }
    if (menu === 'trade') {
      const gain = it => gearPower(it)-gearPower(equipped(it.kind));
      function buyGear() {
        for (const it of stock.filter(isGear).sort((a,b) => gain(b)-gain(a))) {
          if (it.left && gain(it)>0) purchase(it);
        }
      }
      buyGear();
      if (player.potions<3) purchase(stock[0]);
      if (spend && depth >= 11) {
        // Keep two potion prices in reserve and enough to buy an accessory.
        const offer = variant !== 'control' && refreshOffer();
        if (offer && offer.slots.length >= 2 && player.gold >= offer.fee + 34*depth &&
            refreshShop(offer)) {
          economy.refreshes++;
          buyGear();
        }
        openMenu('forge');
        for (const kind of ['weapon','armor']) {
          const item = equipped(kind);
          if (item.rarity >= 3 && player.gold >= forgePrice(item,'upgrade') + 18*depth) {
            forgeGear(kind,'upgrade');
          }
        }
      }
      closeMenu();
      shop = false;
      continue;
    }
    if (floor !== depth) {
      floor = depth;
      if (depth === 16) checkpoints.entry = snapshot();
      if (explore && journey!=='rush' && depth>1) {
        openMenu('pack');
        for (const it of [...player.pack]) salvage(it);
        closeMenu();
        shop = player.gold >= depth*9;
        if (spend && depth%3 === 0 && player.scrollMap >= 2 && useItem(2)) {
          economy.mapUsed++;
          endTurn();
          continue;
        }
      }
    }
    const boss = floorBoss(), caster = castingEnemy();
    if (boss?.type === 'eclipse' && vis[idx(boss.x,boss.y)]) checkpoints.king ??= snapshot();
    if (boss?.type === 'lich' && vis[idx(boss.x,boss.y)]) checkpoints.lich ??= snapshot();
    if (!caster && player.potions && player.hp <= .44*player.maxhp) {
      const hp = player.hp;
      if (useItem(1)) {
        totals.used++;
        totals.potionHP += player.hp - hp;
      }
      endTurn();
      continue;
    }
    const enemy = monsters.filter(m => distance(m) === 1 && canStep(player.x,player.y,m.x-player.x,m.y-player.y))
      .sort((a,b) => a.hp-b.hp)[0];
    if (spend && enemy && !boss && !player.potions && player.hp <= .3*player.maxhp &&
        player.scrollTele && useItem(3)) {
      economy.teleUsed++;
      loot = null;
      endTurn();
      continue;
    }
    // A finishing Ambush refunds cooldown. Use it before starting a bleed.
    const finisher=hero==='rogue' && enemy && !cooldown() && enemy.hp<=2*pAtk()-enemy.def+masteryBonus(enemy);
    if (player.path && !finisher && !skillCooldown() && (!caster || ['frost','ranger','paladin'].includes(path)) &&
        powerTargets(pathOf().range).length && useSkill()) {
      endTurn();
      continue;
    }
    if (hero && !cooldown() && (!caster || hero==='knight') &&
        (enemy || hero==='mage' && powerTargets(4).length || path==='ranger' && player.mastery && powerTargets(3).length) && usePower()) {
      endTurn();
      continue;
    }
    let step = caster && evade(caster);
    if (!step && enemy) step = [enemy.x-player.x,enemy.y-player.y];
    if (!step) {
      const amulet = items.find(it => it.kind === 'amulet' || it.kind === 'dawn');
      if (!items.includes(loot)) {
        loot = items.filter(it => it.seen && distance(it)>0 && distance(it)<=(explore ? 8 : 3))
          .sort((a,b) => distance(a)-distance(b))[0];
      }
      if (amulet) step = route(idx(amulet.x,amulet.y));
      else if (boss && vis[idx(boss.x,boss.y)]) step = route(idx(boss.x,boss.y));
      else if (shop) step = route(map.indexOf(MERCHANT));
      else if (loot) step = route(idx(loot.x,loot.y));
      else if (boss) step = route(idx(boss.x,boss.y));
      else if (map[idx(player.x,player.y)] === STAIRS) { descend(); continue; }
      else step = route(map.indexOf(STAIRS));
    }
    if (playerMove(...step) && state === 'play') endTurn();
    else if (!menu && state === 'play') throw Error('Invalid move on depth ' + depth);
  }
  if (state === 'play' && journey!=='endless') throw Error('Run exceeded 5200 turns');
  if (initial.potions + totals.found + totals.bought + totals.guardians - totals.used !== player.potions) {
    throw Error('Potion sources do not match remaining supplies');
  }
  // Count gross earnings, excluding the starting stock and Hall purchases.
  // The first clear of a date has its own bonus even on a veteran profile.
  Object.assign(totals,{turns:turn},runRewards(player));
  const end = checkpoints.end = snapshot();
  economy.spent = economy.shop + economy.forge + economy.refresh;
  economy.earned = end.gold - initial.gold + economy.spent - economy.salvaged;
  for (const key of ['map','tele']) {
    economy[key+'Found'] = end[key] - initial[key] + economy[key+'Used'] - economy[key+'Bought'];
  }
  return {state, depth, totals, economy, checkpoints,
    potionsAtLich:checkpoints.lich?.potions, potionsAtKing:checkpoints.king?.potions};
}

const documentStub = {getElementById: () => ({getContext() {}})};
function run(seed, explore, hero, difficulty, legacy, path, journey, variant = 'final') {
  return simulate(Object.create(Math), documentStub, {}, 800, 600, () => {}, [], 1, false,
    seed, explore, hero, difficulty, legacy, path, journey, variant);
}
module.exports = run;
if (require.main !== module) return;

const count = Number(process.argv[2] ?? 20);
if (!Number.isSafeInteger(count) || count < 1) throw Error('Supply a positive run count');
const hero = process.argv[3];
if (hero && !['knight','rogue','mage'].includes(hero)) throw Error('Choose knight, rogue or mage');
const path=process.argv[6]==='-'?undefined:process.argv[6],journey=process.argv[7];
if (journey && !['daily','rush','plus','endless'].includes(journey))throw Error('Choose daily, rush, plus or endless');
if (journey==='daily' && path)throw Error('Daily challenges set their own class. Use - for the path.');
const difficulty=process.argv[4] || 'normal', legacy=process.argv[5]==='max';
if (!['normal','hard','nightmare'].includes(difficulty)) throw Error('Choose normal, hard or nightmare');
for (const explore of journey==='rush'?[false]:[false,true]) {
  const totals = {};
  const deaths = Array(25).fill(0);
  let capped = 0, wins = 0, potions = 0, encounters = 0, finalPotions = 0, kings = 0;
  for (let n=0; n<count; n++) {
    const result = run(1100+n, explore, hero, difficulty, legacy, path, journey);
    for (const [key,amount] of Object.entries(result.totals)) totals[key] = (totals[key] || 0) + amount;
    if (result.state === 'win') wins++;
    else if (result.state === 'play') capped++;
    else deaths[result.depth-1]++;
    if (result.potionsAtKing !== undefined) { finalPotions+=result.potionsAtKing; kings++; }
    if (result.potionsAtLich !== undefined) {
      potions += result.potionsAtLich;
      encounters++;
    }
  }
  const rate = denominator => Object.fromEntries(['timber','repeat','feats','daily'].map(k =>
    [k,denominator ? +(totals[k]/denominator).toFixed(2) : null]));
  console.log(journey || 'campaign',difficulty, legacy?'max':'fresh', path || hero || 'Baseline', explore ? 'Explore and shop' : 'Direct', {
    wins, count, capped, deaths, totals,
    perRun:rate(count), per100Turns:rate(totals.turns/100),
    kings, meanPotionsAtKing: kings ? (finalPotions/kings).toFixed(1) : null,
    encounters, meanPotionsAtLich: encounters ? (potions/encounters).toFixed(1) : null
  });
}
