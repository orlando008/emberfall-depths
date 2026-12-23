'use strict';
// ================= Input =================
const KEYS = { ArrowUp:[0,-1], KeyW:[0,-1], Numpad8:[0,-1], KeyK:[0,-1], ArrowDown:[0,1], KeyS:[0,1], Numpad2:[0,1], KeyJ:[0,1],
  ArrowLeft:[-1,0], KeyA:[-1,0], Numpad4:[-1,0], KeyH:[-1,0], ArrowRight:[1,0], KeyD:[1,0], Numpad6:[1,0], KeyL:[1,0],
  KeyQ:[-1,-1], Numpad7:[-1,-1], KeyE:[1,-1], Numpad9:[1,-1], KeyZ:[-1,1], Numpad1:[-1,1], KeyC:[1,1], Numpad3:[1,1] };
addEventListener('keydown', e => {
  if (e.target.tagName==='INPUT' || e.ctrlKey || e.altKey || e.metaKey) return;
  // Menus and the title keep their fixed keys. Commands follow the bindings.
  const code=commandFor(e);
  if (code === 'KeyM') {
    if (!e.repeat) {
      setMuted(!muted);
      if (settingsPanel.open) showSong();
      else if (state==='play') addMsg(muted ? 'Sound off.' : 'Sound on.', '#bbb');
    }
    return;
  }
  if (code === 'KeyO') {
    if (!e.repeat) settingsPanel.open ? closeSettings() : openSettings();
    return;
  }
  if (heroHall.open || settingsPanel.open) return;
  if (menu==='story') {
    if (code==='KeyP' && state==='play' && !e.repeat) saveAndExit();
    if (e.repeat || KEYS[code]) e.preventDefault();
    return;
  }
  if (state !== 'play' && e.repeat) return;
  if (state!=='play' && e.code==='KeyV') {e.preventDefault();openHall();openVillage();return;}
  if (state === 'title') { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); openHall(); } return; }
  if (state === 'dead' || state === 'win') { if (e.code === 'KeyR' || e.code === 'Enter') { e.preventDefault(); openHall(); } return; }
  if (code==='KeyP') {
    e.preventDefault();
    if (!e.repeat) saveAndExit();
    return;
  }
  if (menu==='invite' && ['KeyT','Escape','KeyG','KeyI'].includes(code)) {
    e.preventDefault();
    if (!e.repeat) answerSkillInvite(code==='KeyT');
    return;
  }
  if (code==='KeyT' && (!menu || menu==='skills' || menu==='pack')) {
    e.preventDefault();
    if (!e.repeat) {
      if (menu==='skills') closeMenu();
      else if (menu==='pack') menu='skills';
      else openMenu('skills');
    }
    return;
  }
  if (menu) {
    if (code === 'Escape' || code === 'KeyG' || code === 'KeyI') {
      e.preventDefault();
      if (!e.repeat && menu !== 'level') closeMenu();
    } else if (menu === 'level' && ['Digit1', 'Digit2', 'Digit3'].includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) chooseUpgrade(Number(e.code.slice(-1)) - 1);
    } else if (KEYS[code]) e.preventDefault();
    return;
  }
  if (code === 'KeyG' || code === 'KeyI') {
    e.preventDefault();
    if (!e.repeat) openMenu('pack');
    return;
  }
  if (e.repeat && (castingEnemy() || introducingBoss())) { e.preventDefault(); return; }
  if (e.repeat && ['KeyF','KeyR','Digit1','Digit2','Digit3'].includes(code)) return;
  const now = performance.now();
  if (e.repeat && now - lastKey < 110) { e.preventDefault(); return; }
  travel = [];
  let acted = false, handled = true;
  if (KEYS[code]) acted = playerMove(KEYS[code][0], KEYS[code][1]);
  else if (code === 'KeyF') acted = usePower();
  else if (code === 'KeyR') {
    if (player.path) acted=useSkill();
    else openMenu('skills');
  }
  else if (code === 'Space' || code === 'Period' && !e.shiftKey || code === 'Numpad5') { acted = true; }
  else if (code === 'Enter' || code === 'NumpadEnter' || e.key === '>') { descend(); }
  else if (code === 'Digit1') acted = useItem(1);
  else if (code === 'Digit2') acted = useItem(2);
  else if (code === 'Digit3') acted = useItem(3);
  else handled = false;
  if (handled) { e.preventDefault(); lastKey = now; }
  if (acted && state === 'play') endTurn();
});
cv.addEventListener('mousedown', e => {
  if (settingsPanel.open || heroHall.open || menu==='story') return;
  if (buttons.some(b=>b.code==='settings' && inside(b,e.clientX,e.clientY))) {
    openSettings();
    return;
  }
  if (state==='title') {
    const extra=buttons.find(b=>(b.code==='fullscreen' || b.code==='credits') && inside(b,e.clientX,e.clientY));
    if (extra) {
      e.preventDefault();
      if (extra.code==='credits') openCredits(); else toggleFullscreen();
      return;
    }
  }
  if (state !== 'play') {
    if(buttons.some(b=>b.code==='village'&&inside(b,e.clientX,e.clientY))){openHall();openVillage();return}
    if(state==='title'||buttons.some(b=>b.code==='replay'&&inside(b,e.clientX,e.clientY)))openHall();
    return
  }
  if (menu) return;
  const b=buttons.find(b=>inside(b,e.clientX,e.clientY));
  if(b){action(b.code);return}
  if (state !== 'play') return;
  const tx = Math.floor((e.clientX + camX) / T), ty = Math.floor((e.clientY + camY) / T);
  if (!inb(tx, ty)) return;
  if (tx === player.x && ty === player.y) { if (map[idx(tx, ty)] === STAIRS) descend(); return; }
  const dx = tx - player.x, dy = ty - player.y;
  const k=idx(tx,ty);
  // An adjacent tap is a bump. Pathfinding around a blocked corner would
  // silently spend turns and can move the hero into danger.
  if (Math.max(Math.abs(dx),Math.abs(dy))===1 &&
      (monsterAt(tx,ty) || (seen[k] && interactive(map[k])))) {
    travel=[];
    if (playerMove(dx,dy)) endTurn();
    return;
  }
  if (seen[k] && targetable(tx, ty)) { travel = findPath(tx, ty); travelT = 0; }
});
cv.addEventListener('contextmenu', e => e.preventDefault());

