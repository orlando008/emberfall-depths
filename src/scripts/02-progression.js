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

function placeMerchant() {
  stock = [];
  // Prefer the safe starting room. Leave doorways and the vault approach clear.
  for (const room of rooms) {
    const spot = edgeSpot(room);
    if (!spot) continue;
    map[idx(spot.x, spot.y)] = MERCHANT;
    const wares = ['weapon', 'armor'].map(kind => {
      const item = makeGear(kind, true, false, 1);
      return {...item, price: (12 + 6 * item.tier + 5 * item.rarity) * depth, left: 1};
    });
    stock = [
      {kind: 'potion', price: 9 * depth, left: 2},
      {kind: 'scrollMap', price: 5 * depth, left: 1},
      {kind: 'scrollTele', price: 7 * depth, left: 1},
      ...wares,
      {...makeGear(pick(Object.keys(ACCESSORIES)),true,false,1),price:16*depth,left:1},
      ...Object.keys(GEMS).map(kind=>({kind,price:6*depth,left:1}))
    ];
    return;
  }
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
