'use strict';

// Between-run choices are independent of the active dungeon and its menus.
const heroHall = document.getElementById('hall');
const hallPages = {heroes:'Heroes', legacy:'Legacy', feats:'Achievements'};
let hallPage, selectedHero;
function openHall() {
  selectedHero = profile.last;
  showHall('heroes');
  heroHall.showModal();
  heroHall.querySelector('.begin').focus({preventScroll:true});
}
function startDescent() {
  if (!heroHall.open || state==='play') return;
  heroHall.close();
  newGame(selectedHero);
}
function showHall(page, message='') {
  hallPage=page;
  const head=el('header'), purse=el('div','balance');
  purse.append(art('ember'),profile.embers+' Embers');
  const exit=control('×','close',()=>heroHall.close());
  exit.setAttribute('aria-label','Close hall');
  const audioButton=control('♫','audio',openSettings);
  audioButton.setAttribute('aria-label','Sound and motion');
  head.append(el('h2','','Hall of Heroes'),purse,audioButton,exit);
  const tabs=el('nav');
  for (const [key,label] of Object.entries(hallPages)) {
    const tab=control(label,'',()=>showHall(key));
    tab.setAttribute('aria-pressed',String(page===key));
    tabs.append(tab);
  }
  const body=el('div','content');
  if (page==='heroes') heroCards(body);
  if (page==='legacy') legacyRows(body);
  if (page==='feats') achievementRows(body);
  const foot=el('footer');
  const info=el('span','status',message || (page==='heroes' ? 'Choose a hero to descend.' :
    page==='legacy' ? 'Upgrades apply to every new run.' : 'Each achievement earns 2 Embers.'));
  info.setAttribute('role','status');
  const begin=control('Descend as '+HEROES[selectedHero].name,'begin',startDescent);
  foot.append(info,begin);
  heroHall.replaceChildren(head,tabs,body);
  if (!canSave) heroHall.append(el('small','warning','Progress is temporary here. Export it from Legacy before leaving.'));
  heroHall.append(foot);
  if (heroHall.open) tabs.querySelector('[aria-pressed=true]').focus({preventScroll:true});
}
function heroCards(body) {
  const cards=el('div','heroes');
  for (const [id,spec] of Object.entries(HEROES)) {
    const b=control('','hero',()=>{
      selectedHero=id;
      sfx('choose');
      for (const card of cards.children) card.setAttribute('aria-pressed',String(card===b));
      heroHall.querySelector('.begin').textContent='Descend as '+spec.name;
      heroHall.querySelector('.status').textContent=spec.name+' selected.';
    });
    b.style.setProperty('--hue',spec.color);
    b.setAttribute('aria-pressed',String(id===selectedHero));
    const portrait=el('span','portrait');
    portrait.append(art(id));
    const bio=el('span','bio');
    bio.append(el('strong','',spec.name),
      el('span','numbers',(spec.hp+profile.upgrades.heart*2)+' HP  ·  '+(8+spec.crit)+'% crit'),
      el('b','',spec.power),el('span','desc',spec.detail),
      el('small','',spec.cooldown+' turn cooldown'));
    b.append(portrait,bio);
    cards.append(b);
  }
  body.append(cards,el('p','hint','Pick a hero with 1–3 or tap a card. In combat, press F or tap your hero to use a power.'));
}

function legacyRows(body) {
  body.append(el('p','hint','Earn 1 Ember per floor descended, 2 per boss or achievement, and 5 for claiming the Amulet.'));
  for (const [key,perk] of Object.entries(LEGACY)) {
    const rank=profile.upgrades[key], cost=perk.prices[rank];
    const row=el('div','entry'), info=el('div');
    info.append(el('strong','',perk.name+'  ·  '+rank+'/'+perk.prices.length),el('span','desc',perk.effect));
    const buy=control(cost ? 'Unlock '+cost : 'Maxed','unlock',()=>{
      if (!buyLegacy(key)) return;
      const scroll=body.scrollTop;
      showHall('legacy',perk.name+' upgraded.');
      heroHall.querySelector('.content').scrollTop=scroll;
    });
    if (cost) buy.append(art('ember'));
    buy.disabled=!cost || profile.embers<cost;
    row.append(art(perk.icon),info,buy);
    body.append(row);
  }
  const saves=el('div','saves');
  const picker=el('input');
  picker.type='file';
  picker.accept='.json,application/json';
  picker.hidden=true;
  picker.onchange=async()=>{
    const file=picker.files[0];
    if (!file) return;
    picker.value='';
    try {
      if (file.size>65536) throw Error();
      const data=parseProfile(await file.text());
      if (!saves.isConnected || !heroHall.open) return;
      saves.replaceChildren(el('span','', 'Replace current progress with '+data.embers+' Embers and '+data.feats.length+' achievements?'),
        control('Cancel','',()=>showHall('legacy')),
        control('Replace','',()=>{
          profile=data;
          if (player) player.newFeats=[];
          selectedHero=profile.last;
          canSave=true;
          saveProfile();
          showHall('legacy','Progress imported.');
        }));
      saves.scrollIntoView({block:'nearest'});
    } catch { showHall('legacy','Invalid profile. Progress unchanged.'); }
  };
  saves.append(picker,control('Export profile','',()=>{
    const link=el('a');
    link.download='Emberfall-profile.json';
    link.href=URL.createObjectURL(new Blob([JSON.stringify(profile)],{type:'application/json'}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),5000);
  }),control('Import profile','',()=>picker.click()));
  body.append(saves);
}

function achievementRows(body) {
  body.append(el('p','hint',profile.feats.length+' / '+Object.keys(FEATS).length+' earned  ·  '+profile.kills+' kills  ·  Best depth '+Math.min(MAXD,best)));
  const records=el('div','records');
  for (const [key,spec] of Object.entries(HEROES)) {
    const wins=profile.wins[key], record=el('span','');
    record.append(art(key),spec.name+' · '+wins+(wins===1?' win':' wins'));
    records.append(record);
  }
  body.append(records);
  const recent = key => player?.newFeats?.includes(key) && profile.feats.includes(key);
  const entries = Object.entries(FEATS).sort(([a],[b])=>Number(!!recent(b))-Number(!!recent(a)));
  for (const [key,[title,description,kind]] of entries) {
    const earned=profile.feats.includes(key);
    const row=el('div','entry '+(earned?'earned':'locked')), info=el('div');
    info.append(el('strong','',title),el('span','desc',description));
    row.append(art(kind),info,el('small','',recent(key)?'New':earned?'Earned':'Locked'));
    body.append(row);
  }
}
heroHall.addEventListener('keydown',e=>{
  if (e.key==='Enter' && e.repeat) { e.preventDefault(); return; }
  if (hallPage==='heroes' && ['1','2','3'].includes(e.key)) {
    e.preventDefault();
    heroHall.querySelectorAll('.hero')[Number(e.key)-1].click();
    heroHall.querySelector('.begin').focus({preventScroll:true});
  }
});
