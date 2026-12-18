'use strict';

// Sliding leaves share one mirrored half. The brass seal splits as they part.
const gateLeaf = sprite([
  '..bbbbbcccccccba',
  '.bhnnnnnnnhhhnhb',
  'bhoommmommmommoa',
  'ahmnommnommnomna',
  'abybbbaabbbbbaaa',
  'adoaadddadddaddd',
  'ahmnoomnommnomna',
  'anomommnoomnomna',
  'anooommnommnomno',
  'anooommnommnomoy',
  'anooommnommnomyY',
  'abcbbbaabbbboyYw',
  'adYaddddaddoyYwk',
  'amooommnomoyYwkt',
  'amoormmnmoyYwktT',
  'amoormmnomyYwktE',
  'amoormmnomoyYktT',
  'amoommmnommoyykt',
  'adomooodadddoyyk',
  'abYbbbbabbbbaoyy',
  'admmmmmommmommoy',
  'amoommmommmommmo',
  'amoommmommmommna',
  'amomommommmommna',
  'abYbbbbabbbbabaa',
  'addaddddadddaddd',
  'amomommommmommma',
  'ammmmmmommmommma',
  'admmmmmdmmmdmmmd',
  'adaaaaaaaaaaaaad'
], {o:'#914524',n:'#bb6734',r:'#71341e'}, 32).img;

const coffer = sprite([
  '...oYYYYYYYYYYYYYYo...',
  '..yYwyohhhhhhhoywYyo..',
  '.yYyyoHRRRRRRRHoyyYyo.',
  '.YyyyrRrrrrrrrRoyyyyo.',
  '.yhoyorrffffffroyohyo.',
  '.yYyyyyyyyyyyyyyyyYyo.',
  '.okkkaakkYYYYkkaakkko.',
  '.YyyyooyYwwwwYyooyyyo.',
  '.yhoyrroyykkyyorrhoyo.',
  '.yyoyrrroykkyorrryoyo.',
  '.oyoyfffoyyyyofffyoyo.',
  '.oyyyyyyyyyyyyyyyyoyo.',
  '.moooooooooooooooooom.',
  '..mmm............mmm..'
], {}, 24).img;
const spent = sprite([
  '..nnnnnnnnnnnnnnnnnn..',
  '.nhoommmmmmmmmmmmoohn.',
  '.nomddddddddddddddmon.',
  '.nomdkkkkkkkkkkkkdmon.',
  '.nomdkkkkkkkkkkkkdmon.',
  '.oomddddddddddddddmoo.',
  '.nhnnnnnnnnnnnnnnnnhn.',
  '.nmkkkkkkkkkkkkkkkkmn.',
  '.nommmmmmmmmmmmmmmmon.',
  '.nhnnnnnnyyyynnnnnnhn.',
  '.oommmmmmoyyommmmmmoo.',
  '.momffffffffffffffmom.',
  '.omoooooooooooooooomo.',
  '..mmm............mmm..'
], {n:'#925a39',y:'#b98c4a',o:'#633d32'}, 24).img;

function drawGate(x, y, k, progress) {
  const p = T / 32;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(p, p);
  // Brass sill across the direction of travel.
  ctx.save();
  if (isWall(k % W, (k / W | 0) - 1)) {
    ctx.translate(32, 0);
    ctx.rotate(Math.PI / 2);
  }
  for (const v of [11, 20]) {
    rect(0, v, 32, 2, '#1e192b');
    rect(0, v, 32, 1, '#997050');
  }
  ctx.restore();
  const width = Math.round(16 * (1 - progress));
  if (width) {
    for (const side of [0, 1]) {
      ctx.save();
      if (side) { ctx.translate(32, 0); ctx.scale(-1, 1); }
      ctx.drawImage(gateLeaf, 24 - width, 0, width, 32, 0, 0, width, 32);
      ctx.restore();
    }
    glow(16, 16, 9, '#ffae35', .35 * (1 - progress));
  }
  for (const u of [0, 28]) for (const v of [0, 26]) {
    rect(u, v, 4, 6, '#100e1e');
    rect(u, v, 3, 5, '#52526a');
    rect(u, v, 3, 1, '#b1abb2');
    rect(u + 1, v + 2, 1, 1, '#e6b86b');
  }
  ctx.restore();
}

function drawChest(x, y, k, now, progress) {
  const cx = x + T / 2, cy = y + T / 2;
  const closed = map[k] === CHEST;
  const lit = vis[k] && closed;
  const bounce = progress === 1 ? 0 : Math.sin(Math.PI * progress);
  rect(x + T * .12, y + T * .73, T * .76, T * .12, '#0a051887');
  if (lit || bounce) glow(cx, cy, T * .79, '#ffac1d', .33 + .07 * Math.sin(now / 340 + k) + bounce * .45);
  // Lift the lid, keeping the base anchored to the floor.
  const lift = Math.round(T * .18 * bounce);
  ctx.drawImage(progress < .3 ? coffer : spent, x, y - lift, T, T + lift);
  if (lit && (now / 1800 + k * .27) % 1 < .2) spark(cx + T * .29, cy - T * .22, T * .1, '#ffda68');
}

function drawTreasure(now) {
  for (const [k, fx] of openings) {
    if (!fx.loot || !vis[k]) continue;
    const t = clamp((now - fx.start - 80) / 800, 0, 1);
    if (!t || t === 1) continue;
    const x = (k % W + .5) * T - camX;
    const y = ((k / W | 0) + .5 - .93 * Math.sqrt(t)) * T - camY;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - t) * 4);
    glow(x, y, T * .55, '#ffc144', .49);
    icon(fx.loot, x, y, Math.round(T * Math.min(.83, t * 5)));
    ctx.restore();
  }
}
