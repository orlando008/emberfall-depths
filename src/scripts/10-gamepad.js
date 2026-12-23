'use strict';
// ================= Controller =================
// Play input becomes the same command events as the keyboard and the canvas
// buttons, so turns, throttles and warnings follow one set of rules.
const PAD_SETTLE=50, PAD_DELAY=280, PAD_REPEAT=130;
const ARROWS={'0,-1':'ArrowUp','0,1':'ArrowDown','-1,0':'ArrowLeft','1,0':'ArrowRight',
  '-1,-1':'KeyQ','1,-1':'KeyE','-1,1':'KeyZ','1,1':'KeyC'};
const padHeld=new Map();
let padWay='', padSince=0, padFired=false, padNext=0, padPlace='', padSpot=null, stickOn=false, padClock=0;

function press(code,repeat=false,target=window) {
  target.dispatchEvent(new KeyboardEvent('keydown',{code,key:code,repeat,bubbles:true,cancelable:true}));
}
function setPad(on) {
  if (usingPad===on) return;
  usingPad=on;
  document.documentElement.classList.toggle('pad',on);
}
for (const event of ['keydown','pointerdown']) {
  addEventListener(event,e=>{ if (e.isTrusted) setPad(false); },{capture:true,passive:true});
}
function padDirection(pad) {
  const held=i=>!!pad.buttons[i]?.pressed;
  let x=Number(held(15))-Number(held(14)), y=Number(held(13))-Number(held(12));
  if (!x && !y) {
    const u=pad.axes[0]||0, v=pad.axes[1]||0, size=Math.hypot(u,v);
    // Let go at a lower threshold than it takes to start, to stop jitter.
    stickOn=size>(stickOn?.35:.55);
    if (stickOn) {
      const turn=Math.round(Math.atan2(v,u)/(Math.PI/4))*Math.PI/4;
      x=Math.round(Math.cos(turn));y=Math.round(Math.sin(turn));
    }
  } else stickOn=false;
  return x||y ? x+','+y : '';
}
const openPanel=()=>document.activeElement?.closest?.('dialog[open]') || [...document.querySelectorAll('dialog[open]')].at(-1) || null;

// ----- Moving around panels -----
function padTargets(panel) {
  return [...panel.querySelectorAll('button,select,input,a[href],summary,[tabindex="0"]')].filter(node=>
    !node.disabled && node!==townCanvas && node.getClientRects().length && !node.closest('.land'));
}
const middle=r=>({x:(r.left+r.right)/2,y:(r.top+r.bottom)/2});
function padFocus(node) {
  node.focus({focusVisible:true});
  node.scrollIntoView({block:'nearest',inline:'nearest'});
  padSpot=middle(node.getBoundingClientRect());
}
// Redrawn panels drop their focused button. Pick up at the nearest one.
function padAnchor(panel) {
  const active=document.activeElement;
  if (active!==panel && panel.contains(active)) return active;
  const targets=padTargets(panel);
  if (!targets.length) return null;
  let node=targets.find(n=>n.matches('.primary')) || targets[0];
  if (padSpot) {
    const far=n=>{const c=middle(n.getBoundingClientRect());return Math.hypot(c.x-padSpot.x,c.y-padSpot.y);};
    node=targets.reduce((a,b)=>far(b)<far(a)?b:a);
  }
  padFocus(node);
  return node;
}
function padScroller(panel) {
  const scrolls=n=>n.scrollHeight>n.clientHeight+4 && /auto|scroll/.test(getComputedStyle(n).overflowY);
  for (let n=document.activeElement;n && panel.contains(n);n=n.parentElement) if (scrolls(n)) return n;
  return [panel,...panel.querySelectorAll('*')].find(scrolls) || null;
}
function padAdjust(node,step) {
  if (node.matches('select')) {
    const count=node.options.length;
    node.selectedIndex=(node.selectedIndex+step+count)%count;
    node.dispatchEvent(new Event('change',{bubbles:true}));
  } else {
    node.value=node.valueAsNumber+5*step;
    node.dispatchEvent(new Event('input',{bubbles:true}));
    node.dispatchEvent(new Event('change',{bubbles:true}));
  }
}
function padMove(panel,x,y) {
  const from=padAnchor(panel);
  if (!from) return;
  if (x && !y && from.matches('select,input[type=range]')) { padAdjust(from,x);return; }
  const a=from.getBoundingClientRect(), c=middle(a);
  let best=null,score=Infinity;
  for (const node of padTargets(panel)) {
    if (node===from) continue;
    const r=node.getBoundingClientRect(), m=middle(r);
    // Measure from edge to edge, and prefer things in the same row or column.
    const along=y ? (m.y-c.y)*y : (m.x-c.x)*x;
    const gap=y ? Math.max(0,y>0?r.top-a.bottom:a.top-r.bottom) : Math.max(0,x>0?r.left-a.right:a.left-r.right);
    const side=y ? Math.max(0,r.left-a.right,a.left-r.right) : Math.max(0,r.top-a.bottom,a.top-r.bottom);
    const drift=y ? Math.abs(m.x-c.x) : Math.abs(m.y-c.y);
    if (along<4 || (x && side>0)) continue;
    const value=gap+side*1.2+drift*.3+along*.1;
    if (value<score) {score=value;best=node;}
  }
  const scroller=y ? padScroller(panel) : null;
  if (scroller) {
    // Read through long text instead of jumping over it.
    const view=scroller.getBoundingClientRect(), r=best?.getBoundingClientRect();
    const beyond=!r || (y>0 ? r.top-view.bottom : view.top-r.bottom)>view.height*.4;
    const before=scroller.scrollTop;
    if (beyond && (!best || scroller.contains(best))) {
      scroller.scrollTop+=y*Math.max(60,view.height*.35);
      if (scroller.scrollTop!==before) return;
    }
  }
  if (best) padFocus(best);
}
function padBack(panel) {
  if (panel===village && document.activeElement!==townCanvas) { townCanvas.focus();return; }
  // Match Esc. A panel can refuse, as the level-up choice does.
  if (panel.dispatchEvent(new Event('cancel',{cancelable:true}))) panel.close();
}
function padInPanel(panel,button) {
  const command=PAD_COMMANDS[button];
  if (button===0) {
    if (panel===village && document.activeElement===townCanvas) { press('Enter',false,townCanvas);return; }
    const node=padAnchor(panel);
    if (node?.matches('select')) padAdjust(node,1);
    else node?.click();
  } else if (button===1) padBack(panel);
  else if (button===9 && (panel===settingsPanel || panel===dialog)) press(command);
  else if (panel===dialog && ['pack','skills','invite'].includes(menu) && (button===8 || button===6)) press(command);
}

// ----- Reading the controller -----
function padPress(button) {
  const panel=openPanel();
  if (panel) { padInPanel(panel,button);return; }
  if (state!=='play') {
    if (button===0 || button===9) press('Enter');
    else if (button===3) press('KeyV');
    else if (button===8) press('KeyO');
    return;
  }
  if (PAD_COMMANDS[button]) press(PAD_COMMANDS[button]);
}
function padStep(way,repeat) {
  const [x,y]=way.split(',').map(Number), panel=openPanel();
  if (!panel) { if (state==='play') press(ARROWS[way],repeat);return; }
  if (panel===village && document.activeElement===townCanvas) { if (!x || !y) press(ARROWS[way],repeat,townCanvas);return; }
  padMove(panel,x&&y?0:x,y);
}
function pollGamepad(now) {
  const elapsed=Math.min(50,now-padClock);
  padClock=now;
  if (!navigator.getGamepads) return;
  // Browsers still report buttons while another window has focus.
  const live=document.hasFocus();
  let way='',scroll=0;
  for (const pad of navigator.getGamepads()) {
    if (!pad?.connected) continue;
    const before=padHeld.get(pad.index), held=pad.buttons.map(b=>b.pressed);
    padHeld.set(pad.index,held);
    // A button already down when the controller appears is not a new press.
    if (!before || !live) continue;
    const pressed=held.flatMap((down,i)=>down && !before[i] && i<10 ? [i] : []);
    const move=padDirection(pad);
    if (pressed.length || move) { padStyle=styleOfPad(pad.id);setPad(true); }
    way=way || move;
    if (Math.abs(pad.axes[3]||0)>.25) scroll=pad.axes[3];
    for (const button of pressed) padPress(button);
  }
  if (!live) { padWay='';return; }
  const panel=openPanel(), place=(panel?.id || state)+':'+(panel===dialog?menu:'');
  if (place!==padPlace) {
    // A direction held while a panel opens waits for a fresh push.
    padPlace=place;padSpot=null;
    padNext=Infinity;padFired=!!way;padWay=way;
  }
  if (panel && usingPad) {
    if (panel!==village || document.activeElement!==townCanvas) padAnchor(panel);
    const scroller=scroll && padScroller(panel);
    if (scroller) scroller.scrollTop+=scroll*elapsed*.9;
  }
  if (way!==padWay) {
    // A tap can end before the diagonal wait does. It still counts.
    if (!way && padWay && !padFired) padStep(padWay,false);
    // Two d-pad buttons rarely land together. Wait to see if it is a diagonal.
    const turning=padWay && way;
    padWay=way;padSince=now;padFired=false;
    padNext=turning ? Math.max(now+PAD_SETTLE,Math.min(padNext,now+PAD_REPEAT)) : now+PAD_SETTLE;
  }
  if (!way || now<padNext) return;
  padStep(way,padFired);
  padNext=now+(padFired?PAD_REPEAT:PAD_DELAY);
  padFired=true;
}

// ================= Controls panel =================
const controlsPanel=document.getElementById('controls');
const keyList=controlsPanel.querySelector('.keys'), padList=controlsPanel.querySelector('.pads');
const keyStatus=controlsPanel.querySelector('[role=status]');
const padNames=document.getElementById('padNames');
let listening=null;
padNames.onchange=()=>{ choosePadNames(padNames.value);showControls(); };

function showControls(message='') {
  const focused=controlsPanel.contains(document.activeElement) && document.activeElement.dataset.command;
  keyList.replaceChildren(...Object.entries(COMMANDS).map(([command,name])=>{
    const row=el('div','bind'), b=control(listening===command?'Press a key':keyName(bindings[command]),'',()=>{
      listening=command;
      showControls('Press a key for '+name.toLowerCase()+'. Esc cancels.');
    });
    b.dataset.command=command;
    b.classList.toggle('changed',bindings[command]!==command);
    b.setAttribute('aria-label',name+': '+b.textContent);
    if (listening===command) b.setAttribute('aria-pressed','true');
    row.append(el('span','',name),b);
    return row;
  }));
  if (focused) keyList.querySelector('[data-command="'+focused+'"]').focus({preventScroll:true});
  const layout=[['Move','Stick or d-pad'],['Stairs · Select',padName(0)],['Wait · Back',padName(1)],['Class power',padName(2)],
    ['Specialization',padName(3)],['Healing potion',padName(4)],['Scroll of Mapping',padName(5)],['Scroll of Teleport',padName(7)],
    ['Skill tree',padName(6)],['Inventory',padName(8)],['Options',padName(9)],['Scroll a page','Right stick']];
  padList.replaceChildren(...layout.map(([name,label])=>{
    const row=el('div','bind');
    row.append(el('span','',name),el('kbd','',label));
    return row;
  }));
  const pad=[...(navigator.getGamepads?.() || [])].find(p=>p?.connected);
  controlsPanel.querySelector('.connected').textContent=!pad ? 'Press any button to connect' :
    pad.mapping==='standard' ? 'Connected' :
    'Connected with an unusual button layout. If buttons are mixed up, try Chrome or Edge.';
  padNames.value=padChoice;
  keyStatus.textContent=message;
}
function openControls() {
  listening=null;
  const pad=[...(navigator.getGamepads?.() || [])].find(p=>p?.connected);
  if (pad) padStyle=styleOfPad(pad.id);
  showControls();
  if (!controlsPanel.open) controlsPanel.showModal();
}
document.getElementById('openControls').onclick=openControls;
document.getElementById('closeControls').onclick=()=>controlsPanel.close();
document.getElementById('resetKeys').onclick=()=>{ listening=null;resetBindings();showControls('Keyboard controls reset.'); };
controlsPanel.addEventListener('close',()=>{listening=null;});
controlsPanel.addEventListener('cancel',e=>{
  if (!listening) return;
  e.preventDefault();
  listening=null;
  showControls();
});
controlsPanel.addEventListener('keydown',e=>{
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  e.stopPropagation();
  if (!listening || e.code==='Escape') return;
  e.preventDefault();
  if (e.repeat) return;
  if (!bindable(e.code)) { showControls('That key is reserved. Choose another.');return; }
  const command=listening, result=rebind(command,e.code);
  listening=null;
  showControls(COMMANDS[command]+' is now '+keyName(e.code)+'.'+
    (result.other?' '+COMMANDS[result.other]+' moved to '+keyName(bindings[result.other])+'.':''));
});
// Space activates a button on key up. Do not reopen the prompt after binding it.
controlsPanel.addEventListener('keyup',e=>{ if (e.code==='Space' && keyStatus.textContent.includes(' is now ')) e.preventDefault(); });
for (const event of ['gamepadconnected','gamepaddisconnected']) {
  addEventListener(event,e=>{
    if (event==='gamepaddisconnected') { padHeld.delete(e.gamepad.index);setPad(false); }
    else padStyle=styleOfPad(e.gamepad.id);
    if (controlsPanel.open && !listening) showControls();
  });
}
