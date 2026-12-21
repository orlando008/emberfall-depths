'use strict';

function resumeButton(saved) {
  const p=saved.player;
  const b=control('','resume',()=>{
    heroHall.close();
    restoreRun(saved);
  });
  const info=el('div');
  const title=p.journey?trialName(p)+' · '+heroTitle(p):heroTitle(p)+' · '+MODES[p.difficulty].name;
  const location=p.day?p.day+' · '+saved.depth+'/3':stageLabel(p,saved.depth);
  info.append(el('strong','','Resume '+title),
    el('span','desc',location+' · Turn '+saved.turn+' · '+p.hp+'/'+p.maxhp+' HP'));
  b.dataset.save=saveKey(p);
  b.append(art(outfitArt(p)),info,el('span','','▶'));
  return b;
}

function startTrial(id,day) {
  if(!heroHall.open || state==='play' || (id==='plus' && !profile.feats.includes('dawn')))return;
  if(id==='daily' && day!==currentDay()){showHall('trials','A new daily challenge is ready.');return;}
  const launch=()=>{
    heroHall.close();
    newGame(selectedHero,selectedMode,id,day);
  };
  const saved=profile.challenge;
  if(!saved){launch();return;}
  hallPage='confirm';
  const content=heroHall.querySelector('.content');
  content.replaceChildren(el('strong','','Retire '+trialName(saved.player)+'?'),
    el('p','desc','You will lose the current challenge at '+stageLabel(saved.player,saved.depth)+'. Your campaign save stays safe.'));
  const cancel=control('Cancel','',()=>showHall('trials'));
  const start=control('Retire & start','begin',()=>{
    if(profile.challenge!==saved || !heroHall.open)return;
    if(id==='daily' && day!==currentDay()){showHall('trials','A new daily challenge is ready.');return;}
    finishRun('retired',saved);
    launch();
  });
  heroHall.querySelector('footer').replaceChildren(el('span','status',TRIALS[id].name),cancel,start);
  cancel.focus();
}

let resetTimer;
function challengeCards(body) {
  const t=profile.trials,day=currentDay(),plan=dailyPlan(day);
  // Refresh an open list at UTC midnight. Never replace a confirmation
  // or interrupt a run. startTrial also rechecks the date after tab sleep.
  clearTimeout(resetTimer);
  resetTimer=setTimeout(()=>{
    if(heroHall.open && hallPage==='trials' && body.isConnected)
      showHall('trials','A new daily challenge is ready.');
  },Math.max(0,dailyReset(day)-Date.now())+50);
  if(profile.challenge)body.append(resumeButton(profile.challenge));
  const settings=el('div','trial-settings');
  function choose(label,options,current,changed){
    const select=el('select');
    for(const [key,spec] of Object.entries(options))select.add(new Option(spec.name,key));
    select.value=current;
    select.onchange=()=>{changed(select.value);sfx('choose');};
    const field=el('label','',label);
    field.append(select);settings.append(field);
  }
  choose('Hero',HEROES,selectedHero,value=>selectedHero=value);
  choose('Difficulty',MODES,selectedMode,value=>selectedMode=value);
  settings.append(el('small','','Daily rules are fixed.'));
  const copy={
    daily:[day+' UTC · '+HEROES[plan.hero].name+' · Normal',DAILY_KITS[plan.kit].detail+'. Defeat the Warden and exit floor 3 in the fewest turns.',
      Object.hasOwn(t.days,day)?'Best · '+t.days[day]+' turns':'First clear today · +3 Embers'],
    rush:['9 arenas · Start at level '+RUSH_LEVELS.hard+' on Hard, '+RUSH_LEVELS.nightmare+' on Nightmare','Gates heal 35%, reset powers and improve gear. Every third boss pays 1, 2 or 3 Embers on Normal, Hard or Nightmare. Clear all nine for 1 timber.',
      t.rushTurns!==null?'Best · '+t.rushTurns+' turns':'Best · '+t.rushBest+' of 9 bosses'],
    endless:['No final floor','Pass the Eclipse King to loop through the lower regions. Enemies grow stronger with every loop.',
      'Best · Floor '+t.endlessBest],
    plus:['25 floors · Stronger foes','Start at level 7 with six skill points and '+(profile.feats.includes('dawn') && !t.heirloom?'an Epic weapon for your class.':'a copy of your last winning weapon.'),
      profile.feats.includes('dawn')?'Clears · '+t.plusWins:'Win the 25-floor campaign to unlock']
  };
  const grid=el('div','trial-grid');
  for(const [id,spec] of Object.entries(TRIALS)){
    const locked=id==='plus' && !profile.feats.includes('dawn');
    const card=el('section','trial-card');
    card.style.setProperty('--accent',spec.color);
    const [tag,desc,stat]=copy[id];
    const title=el('strong','',spec.name);
    const action=control(locked?'Locked':'Start','',()=>startTrial(id,day));
    action.dataset.trial=id;action.disabled=locked;
    action.setAttribute('aria-label',(locked?'Locked · ':'Start ')+spec.name);
    const foot=el('div','trial-foot');
    foot.append(el('small','',stat),action);
    card.append(trialBanner(id),title,el('small','',tag),el('span','desc',desc));
    if(id==='daily'){
      const rule=el('div','daily-rule');
      rule.append(el('b','',plan.rule.name),' · '+plan.rule.detail);
      const reset=el('time','reset','Local reset · '+localResetLabel(day));
      reset.dateTime=dailyReset(day).toISOString();
      card.append(rule,reset);
    }
    card.append(foot);
    grid.append(card);
  }
  body.append(settings,grid);
}

function trophyRoom(body) {
  const t=profile.trials,days=Object.keys(t.days).sort().reverse();
  const total=trophyOrder.filter(k=>profile.feats.includes(k)).length;
  const stats=el('div','milestones');
  for(const [name,n] of [['Trophies',total+'/5'],['Achievements',profile.feats.length+'/'+Object.keys(FEATS).length],
    ['Bestiary',Object.keys(profile.town.bestiary).length+'/'+Object.keys(MON).length],
    ['Lore',profile.town.lore.length+'/'+Object.keys(CHRONICLES).length]]){
    const line=el('div');
    line.append(el('strong','',n),el('small','',name));stats.append(line);
  }
  const title=el('div','trophy-heading');
  title.append(el('strong','','Trophy room'),el('small','','Daily wins · '+days.length));
  body.append(title,trophyGallery(),stats);
  const heading=el('div','trophy-heading');
  heading.append(el('strong','','Hero regalia'),el('small','','Cosmetic only'));
  body.append(heading);
  const outfits=el('div','wardrobe');
  for(const [key,spec] of Object.entries(REGALIA)){
    const locked=key!=='classic' && !profile.feats.includes(key);
    const b=control('','',()=>{
      if(locked)return;
      t.skin=key;saveProfile();sfx('choose');
      const scroll=body.scrollTop;
      showHall('trophies',spec.name+' equipped for all heroes.');
      heroHall.querySelector('.content').scrollTop=scroll;
      heroHall.querySelector('[data-skin="'+key+'"]').focus({preventScroll:true});
    });
    b.disabled=locked;b.dataset.skin=key;
    b.setAttribute('aria-pressed',String(t.skin===key));
    const preview=art(outfitArt({hero:selectedHero,arm:2,wpn:2},false,key));
    b.append(preview,el('b','',spec.name),el('small','',locked?'Locked':t.skin===key?'Worn':'Equip'));
    outfits.append(b);
  }
  body.append(outfits);
  const results={
    dawn:profile.feats.includes('dawn')?'Cleared':'Collect the Dawn Ember',
    daily:days.length?days.length+(days.length===1?' day':' days'):'Exit floor 3',
    rush:t.rushTurns!==null?t.rushTurns+' turns':t.rushBest+'/9 defeated',
    endless:'Floor '+t.endlessBest,
    plus:t.plusWins+(t.plusWins===1?' clear':' clears')
  };
  for(const k of trophyOrder){
    const [name,goal,icon]=FEATS[k];
    const row=el('div','entry '+(profile.feats.includes(k)?'earned':'locked')),info=el('div');
    info.append(el('strong','',name+' · '+REGALIA[k].name),el('span','desc',goal));
    row.append(art(icon),info,el('small','',results[k]));body.append(row);
  }
  if(days.length){
    const history=el('details','daily-records');
    history.append(el('summary','','Daily records · Fewest turns'));
    for(const day of days){
      history.append(el('p','',day+' · '+HEROES[dailyPlan(day).hero].name+' · '+t.days[day]+' turns'));
    }
    body.append(history);
  }
}
