'use strict';

// Use native buttons for focus, keyboard activation and touch scrolling.
const dialog = document.getElementById('menu');
let displayedMenu = null, displayedChoice = null, confirming = null;
function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}
function art(kind) {
  const image = SPR[kind].img;
  const c = cnv(image.width, image.height);
  c.getContext('2d').drawImage(image, 0, 0);
  c.setAttribute('aria-hidden', 'true');
  return c;
}
function control(label, cls, action) {
  const b = el('button', cls, label);
  b.onclick = action;
  return b;
}
function gearInfo(item, compare) {
  const node = el('div','info');
  const rank = quality(item);
  const delta = gearPower(item) - gearPower(equipped(item.kind));
  const diff = compare ? (delta ? '  (' + (delta > 0 ? '+' : '') + delta + ')' : '  (equal)') : '';
  node.append(el('small','rank',rank.name+' · '+SLOTS[item.kind]),
    el('strong','',itemName(item)+(item.forge?' +'+item.forge:'')),
    el('span','power',gearValue(item)+diff));
  itemDetails(node,item);
  if (compare && item.set) {
    for (const line of setChanges(item)) node.append(el('span','set-change',line));
  }
  node.title=gearBase(item)+' base + '+rank.bonus+' rarity + '+(item.forge||0)+' forging'+(item.relic?' + '+relicOf(item).power+' region':'')+(uniqueGrowth(item)?' + '+uniqueGrowth(item)+' depth':'');
  return node;
}
function gearRow(item, compare) {
  const row = el('div','row gear'+(item.unique?' one-of-a-kind':''));
  row.style.setProperty('--accent', quality(item).color);
  row.append(art(gearArt(item)), gearInfo(item, compare));
  return row;
}
function header(title, badge) {
  const head = el('header');
  const h = el('h2','',title);
  h.id = 'menuTitle';
  if (badge) head.append(art(badge));
  head.append(h);
  if (menu !== 'level' && menu !== 'invite') {
    const purse = el('span','purse');
    purse.append(art('coin'), String(player.gold));
    const exit = control('×','exit',dismissMenu);
    exit.setAttribute('aria-label','Close');
    head.append(purse,exit);
  }
  dialog.append(head);
}
function stats() {
  const effects=gearBonuses();
  return el('div','stats', 'ATK ' + pAtk() + '   DEF ' + pDef() + '   CRIT ' +
    critChance(effects) + '%   HP/KILL +' + (player.drain+effects.drain));
}
function drawInventory(body) {
  drawSelection(body);
  body.append(el('h3','', 'Backpack  ·  ' + player.pack.length));
  if (!player.pack.length) {
    body.append(el('p','empty','Spare gear goes here. Your first item for each empty slot equips automatically.'));
  }
  for (const item of player.pack) {
    const row = gearRow(item, true);
    const actions = el('div','actions');
    if (item === confirming) {
      actions.append(control('Cancel','',() => refreshMenu()),
        control('Confirm +' + salvageValue(item) + 'g','danger',() => {
          salvage(item);
          refreshMenu('Salvaged ' + itemName(item) + ' for ' + salvageValue(item) + ' gold.');
        }));
    } else {
      actions.append(control('Equip','primary',() => {
        selectedSlot=item.kind;
        equipFromPack(item);
        refreshMenu('Equipped ' + gearTitle(item) + '.');
      }), control('Salvage +' + salvageValue(item) + 'g','',() => refreshMenu('Destroy ' + gearTitle(item) + '?'+(item.gem?' Gem returned.':''), item)));
    }
    row.append(actions);
    body.append(row);
  }
}
function drawRefresh(body) {
  if (player.journey || depth < 11) return;
  const offer = refreshOffer();
  if (!offer) {
    body.append(el('p','restock-note', dungeon.refreshed ? 'Gear refreshed on this floor' : 'All gear sold'));
    return;
  }
  const row = el('div','row restock');
  const info = el('div','info');
  const slots = offer.slots.map(item => SLOTS[item.kind]).join(' · ');
  const pending = confirming === stock;
  info.append(el('small','rank',pending ? 'Replace unsold gear?' : 'Once per floor'),
    el('strong','',slots), el('span','','Supplies and gems stay the same.'));
  row.append(info);
  if (pending) {
    const actions = el('div','actions');
    actions.append(control('Cancel','',() => refreshMenu()),
      control('Pay ' + offer.fee + 'g','primary',() => {
        if (refreshShop(offer)) refreshMenu('New gear on display. Paid ' + offer.fee + ' gold.');
        else refreshMenu('Check your gold and the remaining gear.');
      }));
    row.append(actions);
  } else {
    const button = control('Refresh ' + offer.fee + 'g','',() =>
      refreshMenu('New rolls can be weaker. Gear purchases cost extra.', stock));
    button.disabled = player.gold < offer.fee;
    row.append(button);
  }
  body.append(row);
}

function drawShop(body) {
  const advice={
    bells:'Walk along the length of the bell rope. A wave cuts across it.',
    brass:'Dodge the first shot, then keep a step back when the Colossus raises its fists.',
    orchard:'Petals strike the diagonals. Take a straight step out of the bloom.',
    stars:'A cross first, petals after. Watch the Oracle’s hands.',
    sun:'When the crown cracks, look for a gap on the diagonal.'
  };
  body.append(el('p','intro','“'+(advice[realm().track] || 'Best wares in the Depths. Take a look!')+'”'));
  const firstGear = stock.find(isGear);
  for (const item of stock) {
    if (item === firstGear) drawRefresh(body);
    const row = isGear(item) ? gearRow(item, true) : el('div','row');
    if (!isGear(item)) {
      const info=el('div','info'), gem=GEMS[item.kind], supply=supplies[item.kind];
      info.append(el('strong','',gem?gem.name:supply.name),
        el('span','',gem?'Socket · '+bonusText(gem.bonus):supply.effect),
        el('small','',item.left+' left  ·  '+(gem?player.gems[item.kind]:player[supply.slot])+' owned'));
      row.append(art(item.kind),info);
    }
    const buy = control(item.left ? 'Buy ' + item.price + 'g' : 'Sold out','primary buy',() => {
      const message = purchase(item);
      if (message) refreshMenu(message);
    });
    buy.disabled = !item.left || item.price > player.gold;
    row.append(buy);
    body.append(row);
  }
}
// Name the steps only when this level has both.
function levelStep(step,label) {
  return el('p','step','Step '+step+' of 2 · '+label);
}
function drawLevel(body) {
  const choice = player.choices[0];
  const bonus = choice.level % 2 === 0 ? '  ·  +1 attack' : '';
  if (skillPoints(player)>0) body.append(levelStep(1,'Stat'));
  body.append(el('div','reward','You gained +6 maximum HP' + bonus + '  ·  Healed'), el('h3','','Choose one upgrade'));
  const now={Might:['ATK',pAtk()],Guard:['DEF',pDef()]};
  const choices=el('div','choices');
  levelOptions().forEach((option,i) => {
    const b = control('', 'row choice', () => {
      if (choice === player.choices[0]) chooseUpgrade(i);
    });
    b.style.setProperty('--accent',option.color);
    const label = el('div','info'), from=now[option.name];
    label.append(el('strong','',option.name), el('span','',option.effect+(from?'  ·  '+from[0]+' '+from[1]+' → '+(from[1]+1):'')));
    b.append(art(option.icon),label,el('kbd','',String(i+1)));
    choices.append(b);
  });
  body.append(choices);
}
function drawSkillStep(body) {
  const points=skillPoints(player);
  header(player.path ? 'Spend your skill point'+(points>1?'s':'') : 'Choose your path','star');
  body.append(levelStep(2,'Skill'));
  drawSkillTree(body,true);
  const footer=el('footer');
  footer.append(el('span','','Not sure? Open Skills any time.'),
    control(points>1?'Save points':'Save point','',finishSkillStep));
  dialog.append(body,footer);
}
function refreshMenu(message, item) {
  const previous = dialog.querySelector('.body');
  const scroll = previous && displayedMenu === menu ? previous.scrollTop : 0;
  confirming = item;
  dialog.replaceChildren();
  dialog.className = menu;
  const body = el('div','body');
  if (menu==='story') {
    showChapter(body);
  } else if (menu === 'level') {
    header('Level ' + player.choices[0].level, 'star');
    drawLevel(body);
    dialog.append(body);
  } else if (menu==='invite') {
    drawSkillStep(body);
  } else if (menu==='site') {
    drawSiteMenu(body,activeSite,message);
  } else if (menu==='journal') {
    header('Story','folio');
    gearTabs();
    drawJournal(body);
    dialog.append(body);
  } else if (menu==='skills') {
    header('Skill tree','star');
    drawSkillTree(body);
    dialog.append(body,control('Back to inventory','',()=>{ menu='pack'; syncMenu(); }));
  } else {
    const trade=menu==='trade', forge=menu==='forge';
    header(trade?'Copper’s Shop':forge?'Blacksmith':'Inventory',trade?'merchant':forge?'anvil':null);
    gearTabs();
    if (trade) drawShop(body);
    else {
      drawLoadout(body);
      const detail=el('section','gear-detail');
      if (forge) drawForge(detail);
      else drawInventory(detail);
      body.append(detail);
    }
    const footer=el('footer');
    const status=el('span','',message || (trade?(depth === MAXD ? 'Final floor · Last chance to trade.' : 'Stock refreshes on the next floor.'):
      forge?'Choose a slot to work on. No turn cost.':player.earned+' Embers this run · Select a slot to inspect it.'));
    status.setAttribute('role','status');
    footer.append(status);
    if (!trade) footer.append(control('Save & exit','save',saveAndExit));
    dialog.append(body,footer);
  }
  displayedMenu = menu;
  displayedChoice = menu==='story'?player.storyPage:player.choices[0];
  if (!dialog.open) dialog.showModal();
  body.scrollTop = menu==='story'?0:scroll;
  if(menu==='story')dialog.querySelector('.primary').focus({preventScroll:true});
  if(menu==='invite')dialog.querySelector('.tree [aria-pressed=true]').focus({preventScroll:true});
}
function dismissMenu() {
  if (menu==='invite') finishSkillStep();
  else closeMenu();
}
dialog.addEventListener('cancel', e => {
  e.preventDefault();
  if (menu==='story') advanceChapter(true);
  else if (menu !== 'level') dismissMenu();
});
dialog.addEventListener('click', e => {
  if (e.target !== dialog || ['story','level','invite'].includes(menu)) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismissMenu();
});
function syncMenu() {
  if (state==='play' && !menu && player.skillInvite) openMenu('invite');
  if (!menu || (state !== 'play' && menu!=='story')) {
    if (dialog.open) dialog.close();
    displayedMenu = null;
  } else if (menu !== displayedMenu || displayedChoice !== (menu==='story'?player.storyPage:player.choices[0])) {
    refreshMenu();
  }
}
