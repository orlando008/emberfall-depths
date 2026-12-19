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
    const [first,middle,last]=site.order;
    line('Touch the seals in order to open a secret passage and claim a gemstone.');
    const clue=el('div','inscription');
    const lines=depth<=3 ? [last+' follows '+middle+'.',first+' comes before '+middle+'.'] :
      depth<=6 ? [middle+' is neither first nor last.',last+' comes after '+first+'.'] :
      [first+' and '+last+' never touch.',first+' cannot be last.'];
    for (const text of lines) clue.append(el('div','',text));
    body.append(clue);
    const row=el('div','runes');
    for (const rune of RUNES) {
      const b=control('','',()=>act(rune));
      const i=site.order.indexOf(rune);
      b.disabled=i<site.progress;
      b.dataset.rune=rune;
      b.append(art(rune),el('strong','',(b.disabled?(i+1)+' · ':'')+rune));
      row.append(b);
    }
    const status=el('p','rune-feedback',message || 'A wrong seal resets the sequence.');
    status.setAttribute('role','status');
    body.append(row,status);
  } else {
    let label,disabled=false;
    if (kind==='shrine') {
      line('An ember floats above the altar. Its magic lasts until you descend.');
      body.append(el('p','bright','2 in 3 · Blessing grants +2 ATK and +1 DEF.'),
        el('p','risk','1 in 3 · Curse adds 2 damage to every melee hit you take.'));
      label='Invoke the shrine';
    } else if (kind==='rescue') {
      line(depth>10?'“Mara sent me to mark the way home. Spare a potion? I’ll give you my map.”':
        '“I know the way out, but I can barely stand. Can you spare a healing potion?”');
      line('Help the scout escape to receive 2 Embers and a Scroll of Mapping.');
      label=player.potions?'Give 1 potion · '+player.potions+' carried':'Return with a potion';
      disabled=!player.potions;
    } else {
      line('A golden warrior guards an old suit of armor and a rack of weapons.');
      line('Awaken it to fight for Epic or Legendary gear. Dodge its Sunburst by stepping away from the red tiles.');
      label='Challenge the Sentinel';
    }
    const accept=control(label,'primary',()=>act(kind));
    accept.disabled=disabled;
    body.append(accept);
  }
  const footer=el('footer');
  footer.append(el('span','',kind==='puzzle'?'Solving costs one turn.':'Accepting costs one turn.'),control('Leave','',closeMenu));
  dialog.append(body,footer);
}
