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
  icon(gearArt(it), x, y - size * .07, size * .86);
  rankGems(it, x, y + size * .36, size * .15);
}

function drawGearNotice(now, small, mx) {
  if (!gearNotice) return;
  const {it, title, detail, start} = gearNotice;
  const age = now - start;
  if (age >= 2600) { gearNotice = null; return; }
  const w = Math.min(274, VW - 20);
  const left = small ? 292 : 304;
  const fits = mx - 8 - left >= w;
  const center = Math.round((VW - w) / 2);
  const x = fits ? clamp(center, left, mx - 8 - w) : center;
  if (!fits && VH < 560) return; // Leave room around the player in landscape.
  const y = (fits ? 18 : 162) - Math.round(7 * Math.max(0, 1 - age / 175));
  ctx.save();
  ctx.globalAlpha = clamp((2600 - age) / 380, 0, 1);
  buttons.push({x, y, w, h: 66, code: 'KeyG'});
  panel(x, y, w, 66, hover(x, y, w, 66));
  gearIcon(it, x + 35, y + 33, 46);
  type(title, x + 70, y + 23, quality(it).color, 16, 'left', serif, true, w - 85);
  type(detail, x + 70, y + 44, milk, 13, 'left', sans, true, w - 142);
  type('Pack ›', x + w - 15, y + 44, gold, 13, 'right', sans);
  ctx.restore();
}

SPR.pack = sprite([
  '.....hnnnnh.....',
  '....ho....on....',
  '...nhyyyyyyhn...',
  '..nhonhnnnnoon..',
  '..hoyyoooooyoh..',
  '..hnnnoooomnon..',
  '.mohhhnnnnnnnom.',
  '.mommoyyyyomoom.',
  'noyoooykkyoooyon',
  'hnhmmoyYYyomohnh',
  'onooyooooooyoono',
  'onooyhhhhhnyoomo',
  'omomyooooooyommo',
  'mmomyooooooyommm',
  '..mmmmmmmmmmmm..'
], {}, 20);
function packButton(x, y, small) {
  const w = small ? 42 : 106;
  const hot = hover(x, y, w, 42);
  buttons.push({x, y, w, h:42, code:'KeyI'});
  panel(x, y, w, 42, hot);
  icon('pack', x+21, y+21, 31);
  if (!small) type(hint('KeyI').length<3 ? 'Pack  '+hint('KeyI') : 'Pack', x+67, y+22, milk, 14, 'center', sans);
}
