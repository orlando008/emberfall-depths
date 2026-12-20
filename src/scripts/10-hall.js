'use strict';

// Between-run choices are independent of the active dungeon and its menus.
const heroHall = document.getElementById('hall');
const hallPages = {heroes:'Heroes', legacy:'Legacy', feats:'Achievements', profiles:'Profiles',trials:'Challenges',trophies:'Trophies'};
let hallPage, selectedHero, selectedMode;
function saveAndExit() {
  if (state!=='play') return;
  checkpoint(true);
  closeMenu(); syncMenu();
  state='title';
  travel=[];
  openHall();
}
function chooseProfile(index) {
  selectSlot(index);
  selectedHero=profile.last;
  selectedMode=profile.difficulty;
  showHall('heroes');
  focusStart();
}
function focusStart() {
  (heroHall.querySelector('.resume') || heroHall.querySelector('.begin')).focus({preventScroll:true});
}
function openHall() {
  selectedHero=profile.last;
  selectedMode=profile.difficulty;
  showHall('heroes');
  heroHall.showModal();
  focusStart();
}
function startLabel() {
  return (profile.run?'New run · ':'Descend as ')+HEROES[selectedHero].name;
}
function startDescent() {
  if (!heroHall.open || state==='play') return;
  if (profile.run) {
    const saved=profile.run;
    hallPage='confirm';
    const content=heroHall.querySelector('.content');
    content.replaceChildren(el('strong','','Retire this run?'),
      el('p','desc','Your '+heroTitle(saved.player)+' on depth '+saved.depth+' will be added to history. You keep your Embers and achievements, but cannot resume this run.'));
    const footer=heroHall.querySelector('footer');
    const cancel=control('Cancel','',()=>{showHall('heroes'); focusStart();});
    footer.replaceChildren(el('span','status',HEROES[selectedHero].name+' · '+MODES[selectedMode].name),
      cancel,control('Retire & start','begin',()=>{
        finishRun('retired',saved);
        beginRun();
      }));
    cancel.focus();
    return;
  }
  beginRun();
}
function beginRun() {
  heroHall.close();
  newGame(selectedHero,selectedMode);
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
  if (page==='profiles') profileRows(body);
  if (page==='trials') challengeCards(body);
  if (page==='trophies') trophyRoom(body);
  const foot=el('footer');
  const info=el('span','status',message || (page==='heroes' ? profile.name+' · '+MODES[selectedMode].name :
    page==='trials' ? 'One separate challenge save. Campaign gear and supplies stay safe.' :
    page==='trophies' ? 'Earn trophies to unlock new regalia.' :
    page==='legacy' ? 'Upgrades apply to campaigns, Endless and New Game Plus.' : page==='profiles' ? 'Each profile has its own saves and Legacy.' : 'Each achievement earns 2 Embers.'));
  info.setAttribute('role','status');
  const begin=page==='heroes' ? control(startLabel(),'begin',startDescent) :
    control('Heroes','begin',()=>{showHall('heroes'); focusStart();});
  foot.append(info);
  if (page==='heroes') {
    const visit=control('','visit',openVillage);
    visit.append(art('timber'),'Visit Emberfall');
    foot.append(visit);
  }
  foot.append(begin);
  heroHall.replaceChildren(head,tabs,body);
  if (!canSave) heroHall.append(el('small','warning','Progress is temporary here. Export it from Legacy before leaving.'));
  heroHall.append(foot);
  if (heroHall.open) tabs.querySelector('[aria-pressed=true]').focus({preventScroll:true});
}
function heroCards(body) {
  if(profile.run)body.append(resumeButton(profile.run));
  if(profile.challenge)body.append(resumeButton(profile.challenge));
  const modes=el('div','modes'), details=el('p','hint');
  modes.setAttribute('role','group');
  modes.setAttribute('aria-label','Difficulty for a new run');
  function updateMode() {
    const mode=MODES[selectedMode];
    for (const b of modes.children) b.setAttribute('aria-pressed',String(b.dataset.id===selectedMode));
    details.replaceChildren(mode.hint,el('br'),el('small','',mode.boss+' Embers per boss · '+mode.win+' for victory'));
  }
  for (const [key,spec] of Object.entries(MODES)) {
    const b=control('','',()=>{
      selectedMode=key;
      updateMode();
      heroHall.querySelector('.status').textContent=profile.name+' · '+spec.name;
      sfx('choose');
    });
    b.dataset.id=key;
    b.style.setProperty('--hue',spec.color);
    b.append(art(spec.icon),spec.name);
    modes.append(b);
  }
  updateMode();
  body.append(modes,details);
  const cards=el('div','heroes');
  for (const [id,spec] of Object.entries(HEROES)) {
    const b=control('','hero',()=>{
      selectedHero=id;
      sfx('choose');
      for (const card of cards.children) card.setAttribute('aria-pressed',String(card===b));
      heroHall.querySelector('.begin').textContent=startLabel();
      heroHall.querySelector('.status').textContent=profile.name+' · '+MODES[selectedMode].name;
    });
    b.style.setProperty('--hue',spec.color);
    b.setAttribute('aria-pressed',String(id===selectedHero));
    const portrait=el('span','portrait');
    portrait.dataset.hero=id;
    portrait.append(art(outfitArt({hero:id,wpn:1,arm:0})));
    const bio=el('span','bio');
    bio.append(el('strong','',spec.name),
      el('span','numbers',(spec.hp+profile.upgrades.heart*2+(profile.town.blessings.includes('life')?3:0))+' HP  ·  '+(8+spec.crit)+'% crit'),
      el('b','',spec.power),el('span','desc',spec.detail),
      el('small','',spec.cooldown+' turn cooldown'));
    b.append(portrait,bio);
    cards.append(b);
  }
  body.append(cards,el('p','hint','Pick a hero with 1–3 or tap a card. Open skills with T. Choose a path at level 2.'));
}

function legacyRows(body) {
  body.append(el('p','hint','Earn 1 Ember per descent and 2 per achievement. Boss and victory rewards vary by difficulty.'));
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
      if (file.size>1048576) throw Error();
      const data=parseProfile(await file.text(),activeSlot);
      if (!saves.isConnected || !heroHall.open) return;
      saves.replaceChildren(el('span','', 'Replace '+profile.name+' and both save slots with '+data.embers+' Embers and '+data.feats.length+' achievements?'),
        control('Cancel','',()=>showHall('legacy')),
        control('Replace','',()=>{
          profile=data;
          state='title';
          player=null;
          selectedHero=profile.last;
          selectedMode=profile.difficulty;
          slots[activeSlot].writable=canSave=true;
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
  body.append(saves,el('p','hint','Includes '+profile.name+'’s upgrades, trophies, history and both saves.'));
}

function profileRows(body) {
  const list=el('div','modes slots');
  for (const [index,{data}] of slots.entries()) {
    const b=control('','',()=>chooseProfile(index));
    b.setAttribute('aria-pressed',String(index===activeSlot));
    b.append(art(outfitArt(data.run?.player || data.challenge?.player || {hero:data.last,wpn:1,arm:0},false,data.trials.skin)),el('span','',data.name),
      el('small','',[data.run && 'Depth '+data.run.depth,data.challenge && trialName(data.challenge.player)].filter(Boolean).join(' · ') || 'No saved run'));
    list.append(b);
  }
  const rename=el('form','rename'), input=el('input');
  input.value=profile.name;
  input.maxLength=18;
  input.setAttribute('aria-label','Profile name');
  rename.append(input,el('button','','Rename'));
  rename.onsubmit=e=>{
    e.preventDefault();
    if (!input.value.trim()) { input.focus(); return; }
    profile.name=input.value.trim();
    saveProfile();
    showHall('profiles','Profile renamed.');
  };
  const stats=el('p','hint');
  stats.append(profile.kills+' kills · '+profile.earned+' Embers earned · Best depth '+Math.min(MAXD,profile.best),
    el('br'),profile.deaths+' fallen · '+profile.retired+' retired',el('br'),
    'Wins · '+Object.entries(profile.modeWins).map(([id,n])=>MODES[id].name+' '+n).join(' · '));
  body.append(list,rename,stats,el('strong','','Recent runs'));
  if (!profile.history.length) body.append(el('p','hint','Your last '+HISTORY_LIMIT+' finished runs will appear here.'));
  for (const h of profile.history) {
    const row=el('div','entry'), info=el('div');
    const label={win:'Victory',dead:'Fallen',retired:'Retired'}[h.result];
    info.append(el('strong','',(h.journey?trialName(h)+' · ':'')+label+' · '+heroTitle(h)+' · '+MODES[h.difficulty].name),
      el('span','desc',(h.journey==='endless'?'Floor '+h.floor:stageLabel(h,h.depth)+(h.day?' · '+h.day:''))+' · Level '+h.level+' · '+h.kills+' kills · '+h.turn+' turns'),
      el('small','',new Date(h.date).toLocaleDateString()+' · +'+h.earned+' Embers'+(h.rewards?' · +'+h.rewards.timber+' timber':'')));
    if (h.rewards) {
      const {repeat,feats,daily}=h.rewards;
      info.append(el('br'),el('small','','Play +'+repeat+
        (feats?' · Achievements +'+feats:'')+(daily?' · Daily +'+daily:'')));
    }
    row.append(art(h.journey?TRIALS[h.journey].icon:h.result==='win'?(h.depth===MAXD?'dawn':'amulet'):heroArt(h)),info);
    body.append(row);
  }
}

function achievementRows(body) {
  body.append(el('p','hint',profile.feats.length+' / '+Object.keys(FEATS).length+' earned  ·  '+profile.kills+' kills  ·  Best depth '+Math.min(MAXD,best)));
  const records=el('div','records');
  for (const [key,spec] of Object.entries(HEROES)) {
    const wins=profile.wins[key], record=el('span','');
    record.append(art(outfitArt({hero:key,wpn:1,arm:0})),spec.name+' · '+wins+(wins===1?' win':' wins'));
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
  if (hallPage==='heroes' && e.code==='KeyV') {e.preventDefault();openVillage();return;}
  if (hallPage==='heroes' && ['1','2','3'].includes(e.key)) {
    e.preventDefault();
    heroHall.querySelectorAll('.hero')[Number(e.key)-1].click();
    heroHall.querySelector('.begin').focus({preventScroll:true});
  }
});
