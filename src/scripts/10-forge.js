'use strict';

function gearTabs() {
  const tabs=el('nav','gear-tabs');
  const entries=[['pack','Equipment','pack'],['forge','Blacksmith','anvil']];
  if (atShop) entries.push(['trade','Shop','merchant']);
  if (storyRun(player)) entries.push(['journal','Story','folio']);
  entries.push(['skills','Skills'+(skillPoints(player)?' +'+skillPoints(player):''),'star']);
  for (const [key,label,image] of entries) {
    const button=control('',key==='skills'?'study':'',()=>{menu=key; syncMenu()});
    button.dataset.tab=key;
    button.setAttribute('aria-pressed',String(menu===key));
    button.append(art(image),label);
    tabs.append(button);
  }
  dialog.append(tabs);
}

function itemDetails(node,item) {
  const relic=legendOf(item);
  if (relic) node.append(el('span','relic',gearName(item)+' · '+relic.text));
  const special=uniqueOf(item);
  if (special) {
    const idle=special.path && special.path!==player.path;
    node.append(el('span','relic unique',(special.path?PATHS[special.path].name+' only · ':'')+special.text+(idle?' No effect on your path.':'')));
  }
  if (item.relic) node.append(el('span','relic',relicOf(item).name+' · '+bonusText(relicOf(item).bonus)));
  for (const id of item.affixes||[]) {
    const a=AFFIXES[id];
    node.append(el('span','enchant',a.name+' · '+bonusText(a.bonus)));
  }
  if (item.gem) {
    const gem=GEMS[item.gem],line=el('span','stone');
    line.style.color=gem.color;
    line.append(art(item.gem),gem.name+' · '+bonusText(gem.bonus));
    node.append(line);
  }
}

function drawLoadout(body) {
  const panel=el('section','loadout');
  const name=el('div','hero-line');
  name.append(el('strong','',heroTitle(player)),el('small','',mode().name+' · Level '+player.lvl));
  const slots=el('div','gear-slots');
  const hero=el('div','portrait');
  hero.append(art(outfitArt(player)));
  slots.append(hero);
  for (const [kind,label] of Object.entries(SLOTS)) {
    const item=equipped(kind);
    const b=control('','slot'+(item?'':' empty-slot'),()=>{
      selectedSlot=kind;
      refreshMenu();
      dialog.querySelector('[data-slot="'+kind+'"]').focus({preventScroll:true});
    });
    b.dataset.slot=kind;
    b.setAttribute('aria-pressed',String(selectedSlot===kind));
    b.setAttribute('aria-label',label+' · '+(item?gearTitle(item):'Empty'));
    b.style.setProperty('--rank',item?quality(item).color:'#596681');
    b.append(art(item?gearArt(item):'prism-'+kind),el('span','',label));
    if (item?.gem) {
      const pin=art(item.gem);pin.className='pin';b.append(pin);
    }
    if (item?.forge) b.append(el('b','plus','+'+item.forge));
    slots.append(b);
  }
  panel.append(name,slots,stats());
  if(player.journey==='daily')panel.append(el('div','daily-rule',player.day+' · '+dailySummary()));
  const effects=gearBonuses();
  const extras=el('div','totals');
  for (const [stat,label] of Object.entries({dodge:'Dodge',impact:'Crit damage',healing:'Potion HP',fortune:'Loot gold',skill:'Power ('+hint('KeyF')+')',ward:'Charge resist'})) {
    const line=el('div');
    line.append(label,el('b','','+'+(effects[stat]+(stat==='skill' && player.companion==='owl'?1:0))+(['dodge','fortune'].includes(stat)?'%':'')));
    extras.append(line);
  }
  panel.append(extras);
  const sets=el('div','set-list');
  for (const [id,set] of Object.entries(SETS)) {
    const n=effects.sets[id]||0;
    if (!n) continue;
    const row=el('div','set-line');
    row.style.setProperty('--set',set.color);
    row.append(el('b','',set.name+' ×'+n),el('span',n>=2?'live':'','2 · '+bonusText(set.two)),
      el('span',n>=3?'live':'','3 · '+bonusText(set.three)));
    sets.append(row);
  }
  if (sets.childElementCount) panel.append(el('h3','','Set bonuses'),sets);
  if (menu==='pack') {
    const spec=heroOf();
    const powers=el('details','powers');
    powers.append(el('summary','',spec.power+' · '+hint('KeyF')+(pathOf()?'   /   '+pathOf().power+' · '+hint('KeyR'):'')),
      el('p','',spec.detail+' '+(cooldown()?cooldown()+' turns left.':'Ready.')));
    if (pathOf()) powers.append(el('p','',pathOf().detail+' '+(skillCooldown()?skillCooldown()+' turns left.':'Ready.')));
    if(player.companion){
      const ally=COMPANIONS[player.companion];
      powers.append(el('p','',ally.name+' · '+ally.effect));
    }
    panel.append(powers);
    const quest=profile.town.contract;
    if (quest) {
      const q=CONTRACTS[quest.id];
      const label=quest.progress===q.goal?'Claim at Guild Hall':quest.progress+'/'+q.goal;
      panel.append(el('p','',q.task+' · '+label));
    }
  }
  body.append(panel);
}

// One place to catch up: the goal, the story so far and the pages found.
function drawJournal(body) {
  const goal=el('div','goal');
  goal.append(el('small','','Your goal'),el('strong','',campaignGoal()));
  if (depth>10) {
    const lights=el('div','lights');
    LIGHTS.forEach((d,i)=>{
      const cell=el('div',i<lightsFreed()?'free':'');
      cell.append(art(BEYOND_GUARDIANS[i]),el('span','',i<lightsFreed()?'Free':'Depth '+d));
      lights.append(cell);
    });
    goal.append(lights);
  }
  const story=el('section');
  story.append(el('h3','','Story so far'));
  for (const [title,text] of storySoFar()) story.append(el('h4','',title),el('p','',text));
  body.append(goal,story);
  const pages=Object.entries(FOLIOS).filter(([d])=>profile.town.lore.includes('page'+d));
  const found=el('section');
  found.append(el('h3','','Lost pages · '+pages.length+' / '+Object.keys(FOLIOS).length));
  if (!pages.length) found.append(el('p','','Look for pages of Bram’s journal, starting on depth 2.'));
  for (const [, [title,text]] of pages) found.append(el('h4','',title),el('p','',text));
  body.append(found);
}

function drawSelection(body) {
  const item=equipped(selectedSlot);
  if (!item) {
    const empty=el('div','row missing');
    empty.append(art('prism-'+selectedSlot),el('div','',SLOTS[selectedSlot]+' slot empty. Find one in the dungeon or visit Copper.'));
    body.append(empty);
    return;
  }
  body.append(gearRow(item,false));
  if (menu==='pack' && item.tier) {
    const smith=control('','inspect',()=>{menu='forge';syncMenu()});
    smith.append(art('anvil'),item.gem?'Upgrade or change gem':'Upgrade or socket a gem');
    body.append(smith);
  }
}

function drawForge(body) {
  drawSelection(body);
  const kind=selectedSlot, item=equipped(kind);
  if (!item?.tier) {
    body.append(el('p','empty',item?'Find better armor before upgrading this slot.':'Select an equipped item above.'));
    return;
  }
  function perform(action,choice) {
    if (!body.isConnected || selectedSlot!==kind || !forgeGear(kind,action,choice)) return;
    const next=equipped(kind);
    const result=action==='upgrade'?'Upgraded to +'+next.forge :
      action==='reroll'?'New enchantment · '+AFFIXES[next.affixes[choice]].name :
      action==='remove'?'Gem returned to your pouch.':GEMS[choice].name+' socketed.';
    refreshMenu(result);
    const focus=dialog.querySelector('[data-action="'+action+'-'+choice+'"]:enabled');
    (focus || dialog.querySelector('[data-slot="'+kind+'"]')).focus({preventScroll:true});
  }
  function service(name,hint,action,choice,maxed=false) {
    const cost=forgePrice(item,action);
    const row=el('div','service'), info=el('div');
    info.append(el('b','',name),el('small','',hint));
    const b=control(maxed?'Maxed':(action==='upgrade'?'Upgrade':item.affixes?.length?'Reroll':'Enchant')+' · '+cost+'g',
      'primary',()=>perform(action,choice));
    b.dataset.action=action+'-'+choice;
    b.disabled=maxed || player.gold<cost;
    if (!maxed && b.disabled) b.title='Need '+(cost-player.gold)+' more gold';
    row.append(info,b);
    body.append(row);
  }
  body.append(el('h3','','Blacksmith services'));
  const power=gearPower(item),limit=temperLimit(),maxed=(item.forge||0)>=limit;
  service('Tempering · '+(item.forge||0)+'/'+limit,maxed?gearValue(item)+(!fullCampaign() || limit===4?'':' · Next level opens on depth '+(limit===2?14:20)):'+'+power+' → '+gearValue(item,power+1),'upgrade',0,maxed);
  if (item.affixes?.length) {
    item.affixes.forEach((id,i)=>service(AFFIXES[id].name+' · '+bonusText(AFFIXES[id].bonus),'Replace with a random new effect','reroll',i));
  } else service('First enchantment','Add a random effect','reroll',0);
  body.append(el('h3','','Gem socket · '+(item.gem?GEMS[item.gem].name:'Empty')));
  const gems=el('div','gems');
  for (const [id,gem] of Object.entries(GEMS)) {
    const b=control('','',()=>perform('socket',id));
    b.dataset.action='socket-'+id;
    b.disabled=!player.gems[id] || item.gem===id;
    b.style.setProperty('--gem',gem.color);
    b.append(art(id),el('b','',gem.name+' ×'+player.gems[id]),el('small','',bonusText(gem.bonus)));
    gems.append(b);
  }
  body.append(gems);
  if (item.gem) {
    const remove=control('Return '+GEMS[item.gem].name+' to pouch','remove',()=>perform('remove'));
    body.append(remove);
  }
  body.append(el('p','forge-note','Select a gem to socket it for free. Swapping or salvaging returns the gem. Find gems on the floor or buy them from Copper.'));
}
