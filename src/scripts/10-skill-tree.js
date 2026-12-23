'use strict';

// Share the same tree between level-up and the backpack. Inspecting a
// specialization is free. Only the explicit Learn button spends a point.
// The first level-up shows just the two paths, with later talents as a note.
function drawSkillTree(host,step=false) {
  const opened=performance.now();
  const tree=el('section','tree');
  host.append(tree);
  let preview=player.path || Object.keys(PATHS).find(id=>PATHS[id].hero===player.hero);
  // Start on something the next point can buy.
  let selected=!player.path ? 'path' : player.active<2 && !(player.active && !player.passive) ? 'active' :
    player.passive<2 && !(player.passive && player.active && !player.mastery) ? 'passive' : 'mastery';
  function render() {
    const points=skillPoints(player), path=PATHS[preview], simple=step && !player.path;
    tree.classList.toggle('simple',simple);
    tree.style.setProperty('--branch',path.color);
    const head=el('div','tree-head');
    head.append(art(outfitArt(player)),el('strong','',HEROES[player.hero].name+' skills'),
      el('span','',points+' point'+(points===1?'':'s')));
    const fork=el('div','fork');
    for (const [id,spec] of Object.entries(PATHS)) {
      if (spec.hero!==player.hero) continue;
      const card=control('','path',()=>{
        preview=id;
        selected='path';
        render();
        tree.querySelector('[data-id="'+id+'"]').focus({preventScroll:true});
      });
      card.style.setProperty('--hue',spec.color);
      card.dataset.id=id;
      card.setAttribute('aria-pressed',String(preview===id));
      card.disabled=!!player.path && player.path!==id;
      card.append(art(outfitArt({...player,path:id})),el('strong','',spec.name),el('small','',spec.power));
      if (simple) card.append(el('p','',spec.detail));
      fork.append(card);
    }
    const nodes=el('div','nodes');
    nodes.classList.add(preview===fork.firstChild.dataset.id?'left':'right');
    const options={
      active:[path.upgrade,preview+'Icon',hint('KeyR'),path.boost],
      passive:[path.passive,'heart','Passive',path.trait],
      mastery:[path.mastery,'star',hint('KeyF'),path.finish]
    };
    for (const [key,[name,image,kind]] of Object.entries(options)) {
      const rank=player[key], max=key==='mastery'?1:2;
      const b=control('','talent '+key,()=>{
        selected=key;
        render();
        tree.querySelector('.'+key).focus({preventScroll:true});
      });
      b.setAttribute('aria-pressed',String(selected===key));
      const label=el('span');
      label.append(el('b','',name),el('small','',kind+' · '+rank+'/'+max));
      b.append(art(image),label);
      nodes.append(b);
    }
    const info=el('div','skill-info');
    info.setAttribute('aria-live','polite');
    const root=selected==='path', mastery=selected==='mastery';
    const name=root ? path.power : options[selected][0];
    const tip=root ? path.detail : options[selected][3];
    const title=root ? name+' · '+path.range+' tile'+(path.range===1?'':'s')+' · '+path.cooldown+' turn cooldown' : name;
    info.append(el('strong','',title),el('div','',tip));
    let reason='';
    if (!root && !player.path) reason='Learn '+path.name+' first';
    else if (root && player.path) reason='Learned · Press '+hint('KeyR')+' or tap the ability';
    else if (mastery && !(player.active && player.passive)) reason='Requires both branches';
    else if (!root && player[selected]>=(mastery?1:2)) reason='Fully learned';
    else if (!points) reason=player.lvl<7 ? 'Next point at level '+(player.lvl+1) : 'All points spent';
    const learn=control(reason || (root?(simple?'Become '+(/^[AEIOU]/.test(path.name)?'an ':'a ')+path.name:'Choose '+path.name+' for this run'):'Learn '+name)+' · 1 pt','primary learn',()=>{
      // A double tap on the stat must not spend the point as well.
      if (step && performance.now()-opened<350) return;
      if (learnSkill(root?preview:selected)) {
        if (selected==='path' && skillPoints(player)) selected='active';
        if (!menu) return;
        render();
        tree.querySelector('[aria-pressed=true]').focus({preventScroll:true});
      }
    });
    learn.disabled=!!reason;
    if (simple) {
      const later=el('p','later','Later points improve '+path.power+' and unlock '+path.passive+' and '+path.mastery+'.');
      tree.replaceChildren(fork,later,learn);
    } else tree.replaceChildren(head,...(step?[]:[fork]),nodes,info,learn);
    // The path is settled by now, so the skill step skips the portraits.
    nodes.classList.toggle('rootless',step);
  }
  render();
}
