'use strict';

function backupControls(all) {
  const box=el('section','backup');
  const info=el('div');
  info.append(el('strong','',all?'Profile backups':profile.name+'’s backup'),
    el('span','desc',all?'Save all three profiles in one file. Restore one slot at a time.':
      'Includes the village, trophies, history and both saved runs.'));
  const picker=el('input');
  picker.type='file';
  picker.accept='.json,application/json';
  picker.hidden=true;
  const status=el('span','backup-status');
  status.setAttribute('role','status');
  const save=control(all?'Back up all 3':'Export profile','',()=>{
    const link=el('a');
    link.download=all?'Emberfall-profiles-'+new Date().toISOString().slice(0,10)+'.json':'Emberfall-profile.json';
    const raw=all?profileBackup():JSON.stringify(profile);
    link.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),5000);
  });
  const load=control(all?'Restore file…':'Import profile','',()=>picker.click());
  picker.onchange=async()=>{
    const file=picker.files[0];
    if(!file)return;
    picker.value='';
    if(file.size>4*1024*1024){
      status.textContent='Choose an Emberfall backup under 4 MB.';
      return;
    }
    load.disabled=true;
    status.textContent='Checking the backup…';
    try {
      const backup=readBackup(await file.text());
      if(box.isConnected && heroHall.open)previewBackup(backup);
    } catch {
      status.textContent='Could not read this backup. All profiles are unchanged.';
    } finally {
      load.disabled=false;
    }
  };
  const buttons=el('div','saves');
  buttons.append(save,load,picker);
  box.append(art('pack'),info,buttons,status);
  return box;
}

function backupSummary(data) {
  const card=el('div','backup-summary');
  const hero=data.run?.player || data.challenge?.player || {hero:data.last,wpn:1,arm:0};
  const title=el('div');
  title.append(el('strong','',data.name),el('small','',data.embers+' Embers · '+data.town.wood+' timber'));
  const head=el('div','backup-hero');
  head.append(art(outfitArt(hero,false,data.trials.skin)),title);
  card.append(head);
  for(const [label,run] of [['Campaign',data.run],['Challenge',data.challenge]]){
    const row=el('div','backup-run');
    row.append(el('small','',label));
    if(run){
      const p=run.player;
      row.append(el('span','',heroTitle(p)+' · '+stageLabel(p,run.depth)),
        el('span','desc',(p.day?p.day+' · ':'')+'Turn '+run.turn+' · '+p.hp+'/'+p.maxhp+' HP'));
    }else row.append(el('span','desc','No saved run'));
    card.append(row);
  }
  const buildings=Object.values(data.town.ranks).filter(Boolean).length;
  const count=(n,word)=>n+' '+word+(n===1?'':'s');
  card.append(el('span','desc',count(buildings,'building')+' · '+count(data.feats.length,'achievement')));
  return card;
}

function previewBackup(backup) {
  const body=heroHall.querySelector('.content'),foot=heroHall.querySelector('footer');
  const columns=el('div','backup-columns');
  const note=el('p','restore-note');
  note.setAttribute('role','status');
  const cancel=control('Cancel','',()=>showHall(hallPage));
  const confirm=control('','begin',()=>apply(false));
  const temporary=control('Play temporarily','',()=>apply(true));
  const actions=el('div','restore-actions');
  actions.append(cancel,temporary,confirm);
  function choice(label,profiles,selected){
    const column=el('div','backup-choice'),select=el('select');
    const heading=el('label','',label);
    if(selected===null)select.add(new Option('Choose a slot…',''));
    profiles.forEach((data,i)=>select.add(new Option((i+1)+' · '+data.name,i)));
    select.value=selected===null?'':String(selected);
    select.disabled=profiles.length===1;
    const detail=el('div');
    function refresh(){
      detail.replaceChildren();
      if(select.value!=='')detail.append(backupSummary(profiles[select.value]));
    }
    select.onchange=()=>{refresh();update();};
    refresh();
    heading.append(select);
    column.append(heading,detail);
    columns.append(column);
    return select;
  }
  const source=choice('From the backup',backup.profiles,backup.activeSlot);
  const destination=choice('On this device',slots.map(s=>s.data),null);
  function update(){
    const ready=destination.value!=='';
    temporary.hidden=true;
    confirm.disabled=!ready;
    confirm.textContent=ready?'Replace slot '+(Number(destination.value)+1):'Restore';
    note.textContent=ready?'Replace '+slots[destination.value].data.name+' and both saves with '+backup.profiles[source.value].name+'? Other slots stay unchanged.':
      'Choose where to restore this profile. Nothing changes until you confirm.';
  }
  function apply(inMemory){
    if(!columns.isConnected || !heroHall.open || destination.value==='' || state==='play')return;
    const index=Number(destination.value);
    if(!restoreProfile(index,backup.profiles[source.value],inMemory)){
      note.textContent='This browser could not save the profile. Nothing changed. Retry or play temporarily and export before closing.';
      confirm.textContent='Retry';
      temporary.hidden=false;
      return;
    }
    selectedHero=profile.last;
    selectedMode=profile.difficulty;
    showHall('profiles',profile.name+' loaded in slot '+(index+1)+(inMemory?' for this session only.':'.'));
    if(backup.profiles.length>1){
      const again=control('Restore another','restore-more',()=>previewBackup(backup));
      heroHall.querySelector('footer .begin').before(again);
    }
  }
  update();
  body.replaceChildren(columns);
  body.scrollTop=0;
  foot.replaceChildren(note,actions);
  (source.disabled?destination:source).focus({preventScroll:true});
}
