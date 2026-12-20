'use strict';

function drawSiteMenu(body,site,message) {
  const {kind}=site;
  const spec=SITES[kind];
  header(spec.name);
  dialog.style.setProperty('--site',spec.color);
  const stage=el('div','scene');
  stage.append(art(kind));
  body.append(stage);
  const line=text=>body.append(el('p','',text));
  function act(choice) {
    if (!body.isConnected) return;
    const result=chooseSite(site,choice);
    if (typeof result==='string') {
      refreshMenu(result);
      dialog.querySelector('.runes button:enabled')?.focus();
    } else syncMenu();
  }
  if (kind==='puzzle') {
    body.classList.add('seals');
    const runes=site.order.length===4?DEEP_RUNES:RUNES;
    line(runes===DEEP_RUNES ? 'Line up four seals to open a path and win a gem.' :
      'Use each seal once to open a passage and win a gem.');
    const clue=el('div','inscription');
    for (const text of sealClues(site)) clue.append(el('div','',text));
    body.append(clue);
    const entry=sealEntry(site);
    const row=el('div','runes');
    for (const rune of runes) {
      const b=control('','',()=>act(rune));
      const i=entry.indexOf(rune);
      b.disabled=i>=0;
      b.dataset.rune=rune;
      b.append(art(rune),el('strong','',(b.disabled?(i+1)+' · ':'')+rune));
      row.append(b);
    }
    const hint=runes===DEEP_RUNES ? (entry.length ? entry.join(' → ') : 'All four seals are checked together.') :
      'A wrong seal resets the sequence.';
    const status=el('p','rune-feedback',message || hint);
    status.setAttribute('role','status');
    body.append(row,status);
  } else {
    let label,disabled=false;
    if (kind==='shrine') {
      if(site.fate==='curse'){
        line('The flame demands a price. You have '+player.hp+' / '+player.maxhp+' HP.');
        body.append(el('p','bright','Restore all HP and cure poison now.'),
          el('p','risk','Take 2 extra damage from each melee hit until you descend.'));
        label='Accept the curse';
      } else {
        line('The flame offers a blessing until you descend.');
        body.append(el('p','bright','Gain +2 ATK and +1 DEF.'));
        label='Take the blessing';
      }
    } else if (kind==='rescue') {
      line(depth>10?'“Mara sent me to mark the way home. Spare a potion? I’ll give you my map.”':
        '“I know the way out, but I can barely stand. Can you spare a healing potion?”');
      line('Help the scout escape to receive 2 Embers and a Scroll of Mapping.');
      label=player.potions?'Give 1 potion · '+player.potions+' carried':'Return with a potion';
      disabled=!player.potions;
    } else {
      const stats=monsterStats('sentinel');
      line(stats.maxhp+' HP · '+stats.atk+' ATK · '+stats.def+' DEF');
      body.append(el('p','risk','Sunburst deals '+strikeDamage(MON.sentinel.skill)+' damage at your current defense. Leave the marked tiles.'),
        el('p','bright','Win a healing potion and an Epic or Legendary weapon or armor.'));
      line('You can skip this duel. It never seals the stairs.');
      label='Challenge the Sentinel';
    }
    const accept=control(label,'primary',()=>act(kind));
    accept.disabled=disabled;
    body.append(accept);
  }
  const footer=el('footer');
  if(kind==='puzzle' && site.order.length===4){
    const undo=control('Undo','',()=>act('undo'));
    undo.disabled=!site.entry.length;
    footer.append(undo);
  }
  footer.append(el('span','',kind==='puzzle'?'Solving costs one turn.':'Accepting costs one turn.'),control('Leave','',closeMenu));
  dialog.append(body,footer);
}
