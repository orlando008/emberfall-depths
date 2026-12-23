'use strict';

let selectedSlot='weapon';
let menu = null, stock = [], atShop = false;
function closeMenu() {
  atShop = false;
  menu = null;
  buttons = [];
}
function openMenu(name) {
  if (name==='pack' || name==='trade') selectedSlot='weapon';
  atShop = name === 'trade';
  travel = []; help = false; buttons = []; gearNotice = null;
  menu = name;
}

const supplies = {
  potion: {name: 'Healing potion', slot: 'potions', get effect() { return 'Cure poison and restore '+potionHealing()+' HP'; }},
  scrollMap: {name: 'Scroll of Mapping', slot: 'scrollMap', effect: 'Reveal the floor layout'},
  scrollTele: {name: 'Scroll of Teleport', slot: 'scrollTele', effect: 'Escape to a distant tile'}
};

function merchantGear(kind) {
  const item = makeGear(kind, true, false, 1);
  const price = isAccessory(kind) ? 16 : 12 + 6 * item.tier + 5 * item.rarity + (item.relic ? 20 : 0);
  return {...item, price: price * depth, left: 1};
}

function placeMerchant() {
  stock = [];
  // Prefer the safe starting room. Leave doorways and the vault approach clear.
  for (const room of rooms) {
    const spot = edgeSpot(room);
    if (!spot) continue;
    map[idx(spot.x, spot.y)] = MERCHANT;
    const wares = ['weapon', 'armor'].map(merchantGear);
    stock = [
      {kind: 'potion', price: 9 * depth, left: 2},
      {kind: 'scrollMap', price: 5 * depth, left: 1},
      {kind: 'scrollTele', price: 7 * depth, left: 1},
      ...wares,
      merchantGear(pick(Object.keys(ACCESSORIES))),
      ...Object.keys(GEMS).map(kind=>({kind,price:6*depth,left:1}))
    ];
    return;
  }
}

function refreshOffer() {
  if (state !== 'play' || menu !== 'trade' || player.journey || depth < 11 || dungeon.refreshed) return null;
  const slots = stock.filter(item => isGear(item) && item.left > 0);
  return slots.length ? {fee: 24 * depth, slots} : null;
}

function refreshShop(offer) {
  // A purchase or a change of floor invalidates a pending quote.
  const current = refreshOffer();
  if (!current || !Array.isArray(offer?.slots) || current.fee !== offer.fee || player.gold < current.fee ||
      current.slots.length !== offer.slots.length || current.slots.some((it,i) => it !== offer.slots[i])) return false;
  stock = stock.map(old => {
    if (!current.slots.includes(old)) return old;
    const item = merchantGear(old.kind);
    // An identical roll still owes the player a different bonus.
    if (item.rarity === old.rarity && item.tier === old.tier && item.set === old.set &&
        item.affixes.every(id => old.affixes?.includes(id))) rerollAffix(item,0);
    return item;
  });
  player.gold -= current.fee;
  dungeon.refreshed = true;
  checkpoint();
  sfx('pick');
  return true;
}

function purchase(item) {
  if (menu !== 'trade' || !stock.includes(item) || item.left <= 0 || player.gold < item.price) return;
  player.gold -= item.price;
  item.left--;
  unlock('trade');
  sfx('pick');
  if (isGear(item)) {
    const message=gearTitle(item) + ' · ' + collectGear(item);
    checkpoint();
    return message;
  }
  if (isGem(item.kind)) {
    player.gems[item.kind]++;
    checkpoint();
    return GEMS[item.kind].name+' added to your pouch.';
  }
  const supply = supplies[item.kind];
  player[supply.slot]++;
  checkpoint();
  const message = supply.name + ' added to your supplies.';
  addMsg(message, '#ffdd98');
  return message;
}

const upgrades = {
  might: {name: 'Might', icon: 'weapon', effect: '+1 attack', color: '#ffab74', apply: p => p.baseAtk++},
  guard: {name: 'Guard', icon: 'armor', effect: '+1 defense', color: '#84cdff', apply: p => p.baseDef++},
  vigor: {name: 'Vitality', icon: 'heart', effect: '+8 maximum HP and heal 8 HP', color: '#ff8897',
    apply: p => { p.maxhp += 8; p.hp += 8; }},
  precision: {name: 'Keen edge', icon: 'star', effect: '+8% critical hit chance', color: '#85f4da', apply: p => p.critBonus += 8},
  drain: {name: 'Soul harvest', icon: 'skull', effect: 'Recover 1 more HP per kill', color: '#dcadff', apply: p => p.drain++}
};
const levelOptions = () => ['might', 'guard', player.choices[0].extra].map(key => upgrades[key]);
function chooseUpgrade(index) {
  if (menu !== 'level' || !player.choices.length) return;
  const choice = levelOptions()[index];
  if (!choice) return;
  choice.apply(player);
  player.choices.shift();
  // A level is two short steps: a stat, then a skill point if there is one.
  // The second waits behind any remaining stat choices and story pages.
  if (!player.choices.length && skillPoints(player)>0) player.skillInvite=true;
  sfx('magic');
  addMsg(choice.name + ' · ' + choice.effect, choice.color);
  if (!player.choices.length) {
    closeMenu();
    if (player.storyPage!==undefined) openMenu('story');
    if (player.deferredTurn) {
      player.deferredTurn = false;
      return endTurn();
    }
  }
  checkpoint();
}
