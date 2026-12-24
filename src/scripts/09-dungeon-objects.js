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
    glow(x, y, T * .55, fx.color || '#ffc144', .49);
    icon(fx.loot, x, y, Math.round(T * Math.min(.83, t * 5)));
    ctx.restore();
  }
}

// Oak staves and iron hoops.
const barrel = sprite([
  '....hnnhhhhhhnn....',
  '..nhhYYhhnhhhnhnn..',
  '.hnommmnmmmmnmmnon.',
  '.nmmnomonoomommmom.',
  '.nhnmmmmnmmmnmmnno.',
  '.noyhhhnhhhnhhnnmo.',
  '.bcscbbbbbbbbbbaaa.',
  '.aasccbbcbcbcbbaad.',
  '.ddaaaaaabaaaaaddd.',
  'mnhhnonhonononomomm',
  'onhnmonhomononmmomm',
  'onhnmonnomononomomm',
  'onhnmonnomononommmm',
  'mnhnmonnomononomomm',
  '.ddaaaaaaaaaaaaddd.',
  '.bcssccccbbbbbbbaa.',
  '.aabbabbbbbbbaaaad.',
  '.momnmonnomoonmmmm.',
  '..mommoonomnommmm..',
  '...mmmmmmmmmmmmm...'
], {}, 26).img;

const basin = sprite([
  '.......oyYYYyo.......',
  '......ocsiiscco......',
  '......ycbccbbay......',
  '.......babbbad.......',
  '.......cbyyyba.......',
  '......bctttttab......',
  '......ccsssscbb......',
  '.......bbcbbaa.......',
  '........abaab........',
  '........cbbaa........',
  '....bbcccsccbbbaa....',
  '..bscaaabbbbbaaaabb..',
  '.ccbaddddddddddddabc.',
  'bsbaadddddddddddddaab',
  'cbbadddddddddddddabaa',
  'acccbbbbaaaaabbbbbbba',
  '.absccsscccccbbbbbaa.',
  '..aabbyyoyyyoyybbaa..',
  '...daabbbayabbbaad...',
  '.....daaaaaaaaad.....',
  '....abccccbbbbbaa....',
  '...daabbbbbbbbaaad...'
], {}, 24).img;

function drawFountain(x, y, k, now) {
  const flowing = map[k] === FOUNTAIN;
  const t = vis[k] ? now : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(T / 24, T / 24);
  rect(3, 21, 18, 2, '#08081895');
  ctx.drawImage(basin, 0, 0);
  if (flowing) {
    const pulse = Math.sin(t / 330);
    if (vis[k]) glow(12, 11, 19, '#19f5fd', .37 + .06 * pulse);
    rect(5, 13, 14, 3, '#187ca6');
    rect(4, 14, 16, 2, '#10baca');
    rect(7, 16, 10, 1, '#63fff5');
    rect(8, 6, 8, 1, '#84fff9');
    for (const u of [8, 11, 14]) {
      rect(u, 7, 2, 8, '#17b6da');
      rect(u, 7, 1, 8, '#65f5ff');
      rect(u, 7 + (Math.floor(t / 63) + u) % 7, 1, 2, '#e3ffff');
      rect(u + Math.round(pulse), 15, 2, 1, '#c7fffa');
    }
    for (const offset of [0, 4, 8, 12]) {
      const phase = (t / 680 + offset / 16) % 1;
      rect(5 + offset, 14 - Math.round(3 * Math.sin(phase * Math.PI)), 1, 1, '#bcfffe');
    }
    glow(12, 3, 7, '#11fbeb', .7);
    diamond(12, 3, 4, '#13abae');
    diamond(12, 3, 2.5, '#b4ffff');
    if (vis[k] && t % 2300 < 260) spark(12, 3, 3, '#e5fffc');
  }
  ctx.restore();
}

function drawBarrel(x, y, k) {
  if (map[k] === BARREL) {
    rect(x + T * .2, y + T * .83, T * .62, T * .1, '#0a051887');
    ctx.drawImage(barrel, x, y, T, T);
    return;
  }
  const r = rng(k);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(T / 24, T / 24);
  for (let i = 0; i < 8; i++) {
    const u = 3 + r(15), v = 10 + r(11), w = 2 + r(4);
    rect(u, v, w, 2, '#261829');
    rect(u, v, w, 1, i % 3 ? '#955531' : '#777889');
  }
  ctx.restore();
}

// A hairline of amber light widens near the player.
const fault = [15, 16, 16, 15, 14, 13, 12, 13, 14, 15, 16, 17, 16, 15, 15, 14, 13, 12, 13, 13, 14, 15];
function drawCrack(x, y, k, now) {
  const near = Math.hypot(k % W - player.x, (k / W | 0) - player.y) <= 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(T / 32, T / 32);
  const pulse = .5 + .5 * Math.sin(now / 400);
  glow(15, 15, 13, '#ff8624', (near ? .43 : .18) + .16 * pulse);
  for (let i = 0; i < fault.length; i++) {
    rect(fault[i] - 1, i + 5, 4, 1, '#19111f');
    rect(fault[i], i + 5, near ? 2 : 1, 1, i > 6 && i < 16 ? '#ffdd70' : '#db692a');
  }
  for (let i = 0; i < 7; i++) {
    rect(11 - i, 10 + (i >> 1), 2, 1, '#cb712c');
    rect(18 + i, 16 - (i >> 1), 2, 1, '#ffb64c');
  }
  if (near || pulse > .85) spark(16, 15, 2 + Math.round(pulse * 2), '#ffde75');
  ctx.restore();
}

// Copper, the traveling fox merchant, behind a brass-trimmed counter.
SPR.merchant = sprite([
  '.....yYyyyo..........',
  '..om..mttttgg..mo....',
  '..oHmgtTTTtttgmHo....',
  '..oyHmtTTtttgmHyo....',
  '..ooymggyygggmyoo....',
  '...moyyyYYyyyoom.....',
  '...oHyyoyyyoyyHo.....',
  '..oHyhkkhnhkkhyHo....',
  '.oohhnskiihksnhhoo...',
  '..mhiihhkkhhiihm.....',
  '...mnhiiwwiihnm..o...',
  '....gtmiihhmtg..yYo..',
  '...tTttmyymtTtghoyo..',
  '..gtTtggyoggttgoyYo..',
  '..gghhggmmgghhgmmom..',
  '.yYoiioYYYYoiioYyoyo.',
  '.hnhhhhhhhhhhhhhhhho.',
  '.mmmmmmmmmmmmmmmmmmm.',
  '..ynmgggggggggggmny..',
  '..yomttttYYtttttmoy..',
  '..nomtttywwyttttmon..',
  '..nomgtttYYttttgmon..',
  '..momgggggggggggmom..',
  '..mmmmmmmmmmmmmmmmm..'
], {}, 26);
function drawMerchant(x, y, k, now) {
  const cx = x + T/2;
  if (vis[k]) glow(cx, y + T*.36, T*.9, '#ffad41', .33);
  icon('merchant', cx, y + T*.45, T*1.12);
  if (markerBlocked(k % W, k/W | 0)) return;
  const cy = y - T*.22 + (vis[k] ? Math.sin(now/300)*T*.045 : 0);
  glow(cx, cy, T*.44, '#ffb744', .4);
  icon('coin', cx, cy, T*.43);
}
