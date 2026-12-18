'use strict';

// The diamond count conveys quality even without color.
function rankGems(it, x, y, spacing) {
  const n = (it.rarity ?? 0) + 1;
  for (let i = 0; i < n; i++) {
    const u = Math.round(x + (i - (n - 1) / 2) * spacing);
    diamond(u, y, spacing * .8, '#0b0816');
    diamond(u, y, spacing * .52, quality(it).color);
  }
}

function gearIcon(it, x, y, size) {
  const color = quality(it).color;
  rect(x-size/2, y-size/2, size, size, color);
  rect(x-size/2+1, y-size/2+1, size-2, size-2, '#0b0d1d');
  glow(x, y, size * .62, color, .36);
  icon(it.kind, x, y - size * .07, size * .86);
  rankGems(it, x, y + size * .36, size * .15);
}

function drawGearNotice(now, small, mx) {
  if (!gearNotice) return;
  const {it, title, detail, start} = gearNotice;
  const age = now - start;
  if (age >= 2600) { gearNotice = null; return; }
  const w = Math.min(274, VW - 20);
  const x = Math.round((VW - w) / 2);
  const fits = x >= (small ? 292 : 304) && x + w < mx - 6;
  if (!fits && VH < 560) return; // Leave room around the player in landscape.
  const y = (fits ? 18 : 143) - Math.round(7 * Math.max(0, 1 - age / 175));
  ctx.save();
  ctx.globalAlpha = clamp((2600 - age) / 380, 0, 1);
  buttons.push({x, y, w, h: 66, code: 'KeyG'});
  panel(x, y, w, 66, hover(x, y, w, 66));
  gearIcon(it, x + 35, y + 33, 46);
  type(title, x + 70, y + 23, quality(it).color, 16, 'left', serif, true, w - 85);
  type(detail, x + 70, y + 44, milk, 13, 'left', sans, true, w - 142);
  type('Gear ›', x + w - 15, y + 44, gold, 13, 'right', sans);
  ctx.restore();
}

function drawGearCard(small) {
  rect(0, 0, VW, VH, '#040715ac');
  ctx.save();
  const scale = Math.min(1, (VW - 20) / 372, (VH - 16) / 312);
  ctx.translate(Math.round(VW/2), Math.round(VH/2));
  ctx.scale(scale, scale);
  panel(-186, -156, 372, 312);
  type('EQUIPMENT', 0, -128, gold, 21, 'center', serif);
  for (const side of [-1, 1]) {
    rect(side * 91, -129, side * 60, 1, '#977247');
    diamond(side * 91, -129, 5, gold);
  }
  for (const [kind, stat, y] of [['weapon', 'ATK', -65], ['armor', 'DEF', 19]]) {
    const it = equipped(kind), rank = quality(it);
    rect(-166, y - 39, 332, 78, '#090e20');
    rect(-166, y - 39, 3, 78, rank.color);
    gearIcon(it, -122, y, 60);
    type(rank.name.toUpperCase(), -79, y - 21, rank.color, 12, 'left', mono);
    type(gearName(it), -79, y, milk, 19, 'left', serif);
    type('+' + gearPower(it) + ' ' + stat, 153, y, rank.color, 16, 'right');
    type(gearBase(it) + ' base  +  ' + rank.bonus + ' rarity bonus', -79, y + 22, mutedInk, 13, 'left', sans);
  }
  type('Stronger gear equips automatically.', 0, 78, milk, 14, 'center', sans);
  type('Equal or weaker gear turns into gold.', 0, 97, mutedInk, 13, 'center', sans, false);
  type(small ? 'Tap to close' : 'Click or press G to close', 0, 129, gold, 14, 'center', sans);
  ctx.restore();
}
