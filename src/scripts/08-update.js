'use strict';
// ================= Update =================
function update(dt) {
  const now = performance.now();
  for (const [k, fx] of openings) if (now - fx.start > 900) openings.delete(k);
  const lerp = Math.min(1, dt * 16);
  if (player) {
    if (heroStep) {
      const {x,y,start,duration}=heroStep;
      const t=clamp((now-start)/duration,0,1);
      player.rx=x+(player.x-x)*t;
      player.ry=y+(player.y-y)*t;
      if (t===1 || soundOptions.reduced) heroStep=null;
    }
    updateActor(player,dt,heroStep?0:1);
    for (const m of monsters) updateActor(m,dt,lerp);
  }
  shake = Math.max(0, shake - dt * 40);
  // Compact in place in draw order, including frames with no effects.
  let kept=0;
  for (const f of floats) {
    f.life -= dt * 1.1;
    if(f.life>0)floats[kept++]=f;
  }
  floats.length=kept;
  kept=0;
  for (const p of parts) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += dt * 6; p.life -= dt;
    if(p.life>0)parts[kept++]=p;
  }
  parts.length=kept;
  if (state === 'play' && !menu && travel.length) {
    travelT -= dt;
    if (travelT <= 0) {
      travelT = 0.075;
      const before = visibleMonsters(), n = travel.shift();
      const nx = n % W, ny = (n / W) | 0;
      if (monsterAt(nx, ny) || !playerMove(nx - player.x, ny - player.y)) travel = [];
      else {
        endTurn();
        if (visibleMonsters() > before) { travel = []; addMsg('You spot something and stop.', '#fc8'); }
        if (itemAt(player.x, player.y)) travel = [];
      }
    }
  }
}

function updateActor(e,dt,lerp) {
  e.rx += (e.x - e.rx) * lerp; e.ry += (e.y - e.ry) * lerp;
  e.flash = Math.max(0, e.flash - dt * 6); e.bt = Math.max(0, e.bt - dt * 7);
}
