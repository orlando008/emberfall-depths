'use strict';
// ================= Loop =================
let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.imageSmoothingEnabled = false;
  if (state === 'title') drawTitle(now);
  else {
    update(dt);
    ctx.fillStyle = '#07060b'; ctx.fillRect(0, 0, VW, VH);
    drawWorld(now); drawHUD(now);
    if (state === 'dead' || state === 'win') drawEnd(now);
  }
  syncMenu();
  updateScore();
  requestAnimationFrame(frame);
}
// ================= Keep run across page reloads =================
const hot = window.claude && window.claude.hot;
if (hot) hot.snapshot(() => state === 'play' ? { state, depth, turn, summons, player,
  map: Array.from(map), seen: Array.from(seen), torches: [...torches], hazards: [...hazards], hazardSeen, traps: [...traps], trapFound: [...trapFound],
  monsters, items, rooms, stock } : {});
function boot(d) {
  try {
    if (d && d.state === 'play' && d.map) {
      depth = d.depth; turn = d.turn; summons = d.summons; player = d.player; rooms = d.rooms;
      map = Uint8Array.from(d.map); seen = Uint8Array.from(d.seen); vis = new Uint8Array(W * H);
      torches = new Set(d.torches); traps = new Set(d.traps); trapFound = new Set(d.trapFound);
      hazards = new Set(d.hazards ?? []); hazardSeen = !!d.hazardSeen; bossIntro = null;
      monsters = d.monsters; items = d.items; travel = []; log = []; state = 'play';
      if (!Object.hasOwn(HEROES,player.hero)) player.hero='knight';
      player.earned ??= 0; player.readyTurn ??= 0;
      player.pack ??= []; player.choices ??= [];
      player.critBonus ??= 0; player.drain ??= 0;
      stock = d.stock ?? [];
      closeMenu();
      if (player.choices.length) openMenu('level');
      openings.clear(); computeFOV(); computeDist(); addMsg('Run restored.', '#888');
    }
  } catch (e) { state = 'title'; }
  syncMenu();
  requestAnimationFrame(frame);
}
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data || {});
