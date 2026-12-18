'use strict';
// ================= Update =================
function update(dt) {
  const now = performance.now();
  for (const [k, fx] of openings) if (now - fx.start > 900) openings.delete(k);
  const lerp = Math.min(1, dt * 16);
  const ents = player ? [player, ...(monsters || [])] : [];
  for (const e of ents) {
    e.rx += (e.x - e.rx) * lerp; e.ry += (e.y - e.ry) * lerp;
    e.flash = Math.max(0, e.flash - dt * 6); e.bt = Math.max(0, e.bt - dt * 7);
  }
  shake = Math.max(0, shake - dt * 40);
  for (const f of floats) { f.life -= dt * 1.1; f.y -= dt * 0.9; }
  floats = floats.filter(f => f.life > 0);
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += dt * 6; p.life -= dt; }
  parts = parts.filter(p => p.life > 0);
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

