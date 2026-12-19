'use strict';

// Mirrored halves keep the heraldic silhouettes legible at small tile sizes.
function crest(rows, dim, palette = {}) {
  const width = dim/2-1;
  return sprite(rows.map(row => {
    const half = row.padStart(width, '.');
    return half + [...half].reverse().join('');
  }), palette, dim);
}

SPR.imp = crest([
  'y........', 'oy.......', 'myy...y..', '.oYy.oyo.', '.moyyrRyH',
  '..mrRHHyy', 'r..rRRRRR', 'Rrmrffrrf', '.rrffYwkk', '..rrfYYkf',
  '...mrffrr', '..rRrrRyy', '.rRHrrrYY', '.mromfrHy', '..ko.mrRR',
  '.....rmff', '....mrrom', '...moomm.'
],22);
SPR.sporecap = crest([
  '........ee', '.....eEELG', '....LTGGGL', '...TgTLLLL', '..gTTLLggl',
  '.gLLgllgtl', '.lLGGlggll', 'tTGlLlllgg', 'ggggtttttt', '..tgghhinn',
  '...gnhhiii', '...ghikkhh', '..ggnikkhh', '.lLghhhhhh', '.gglgnnnhh',
  '.tgtgTGTTg', '.gg..gttgg', '....llggt.', '...ggggg..'
],22);
SPR.watcher = crest([
  '........V', '.......VP', 'P.....VPp', 'vP....Ppv', '.vP..pvpp',
  '..pVPPVVP', '..vPPppvv', '.vPVpvkkk', '.PPvkkEee', 'pVpkkeETk',
  '.PvkkeeTk', '.vPvvkeee', '..vpPPkkk', '...vvpPPP', '..pPv.vpp',
  '.pPv...vP', '.pv.....p', 'v.......P', '........v'
],22);
SPR.warden = crest([
  '...o........y', '...yo......yY', '...yyo....oyY', '...mYyo.oyYyo',
  '....oyYoccbbb', '....myyyaabbb', '.....mmabsccs', '......dacbbbb',
  '...yh..ayyyyo', '..oyYooabkkkk', '.oYyyyobkrRYY', 'oyyscbaabkkkk',
  'yYcbbaadyabkd', 'oybaaddbycbaa', '.adabccbayyyy', '.kkybsccbyRRy',
  '.dbbacbbaoRYY', 'asccbaadboRYY', 'baabbdkdabyRR', 'baabbdkdaabyy',
  'abbbadkmyyyyo', '.dddd..dbbaaa', '......abbaddr', '......bbbaadr',
  '.....bscbbadf', '....acbbbaad.', '....ddddddd..'
],30);
SPR.briar = crest([
  '.....l.....L.', '.l...Ll...LG.', '.Ll..lLl..LGG', '..Ll..GLlLGLl',
  '..glLllGGGyyY', '...glGGLLyYwY', '.....lLgghyyy', '...gllgtttttt',
  '...lLgttTTTTT', '...LGgTTtggtt', '..lgGgttgkEEk', '..gLggtggkeek',
  '.lglggttgttgt', '.Lg.gtTgggtTT', 'gL..gTtEytyyy', 'gg..ttTtgtTeE',
  'gl.ltgtg.tgeE', 'LlTgtgt..gtTe', 'gLLgtg..gtTTg', '.gggg..gTettg',
  '...l..gtTgtTe', '..lg.gTgtTggt', '.lg.gTtgTgTTg', '.gggtTgtTggtg',
  '.gTggggtggggg', 'gTgg..gggggg.', 'gg....gg..g..'
],30);
SPR.drake = crest([
  'V.............', 'PV.....V......', 'pPV....VP.....', 'vppV...pVP....',
  'vPppV..vPPp..V', '.pVppP..pPVpVP', '.vPVpvP.vpVPpc', '.vpPpvvPvpVPbc',
  '.vPvppvvpppVPb', 'vpPvvppvvpbPPP', 'vPpvpvppvvvkkP', 'pPvvvpvvpvEekp',
  'Pv..vv.vvpbbee', 'v....v.vvpPbPP', '......vpvpbbdk', '....vpppvvpcsk',
  '...pPPpv.vvpvv', '..vpbpv..vpscc', '..pPPv..vppbcs', '.vpbv..vPPvpbb',
  '.ppv..vPPpvvpc', '.v..vPPpvvvpvp', '...vpPPvvvpvvv', '..vpPppvvv.vvv',
  '..vppppvv..vvv', '.cscscbva..vv.', 'sbcbbbaaa....'
],32);

// Add region-specific materials to the cached tiles. Cosmetic randomness
// only uses the tile seed, never the gameplay random stream.
function regionalStone(box, r, tx, ty) {
  const k = idx(tx,ty);
  if (map[k] === CRACKED_WALL) return;
  const face = wallTile(map[k]) && !isWall(tx,ty+1);
  const floor = map[k] === FLOOR;
  const trim = face && !lamps.has(k) && !flags.has(k);
  if (depth <= 3) {
    if (!trim || r(3)) return;
    // Iron rings, chains and small ember-lit furnace grilles.
    if (r(2)) {
      for (let i=0; i<5; i++) {
        const x = 14 + i%2;
        box(x,1+i*4,5,6,'#0b0c19');
        box(x+1,1+i*4,3,1,'#a39378');
        box(x,2+i*4,1,4,'#635867');
      }
      box(13,20,7,6,'#121529'); box(14,21,5,4,'#926446'); box(15,22,3,3,'#231f31');
    } else {
      box(5,10,22,17,'#131226'); box(8,7,16,6,'#131226');
      for(let x=8;x<=22;x+=4){
        const h = 6+r(7);
        box(x,24-h,2,h,'#98362b'); box(x,20,2,4,'#ff8224'); box(x,23,2,1,'#ffe88c');
      }
      box(4,25,24,3,'#514653'); box(4,25,24,1,'#936152');
    }
  } else if (depth <= 6) {
    if (floor && !r(3)) {
      // Scattered pools and ripples on the flooded paving.
      for(let i=0;i<11;i++){
        const x=3+r(10),y=7+r(16);
        box(x,y,8+r(9),3,'#06455085');
        if(i%3===0)box(x+1,y,4+r(4),1,'#5de4cf66');
      }
    }
    if(face){
      for(let x=0;x<32;x+=3){
        const h=3+r(trim?17:5);
        box(x,0,3,h,'#113638');box(x,0,2,h-2,'#246049');box(x,0,2,2+r(4),'#64a745');
        if(h>11)box(x,h-1,1,2,'#83f3c4');
      }
    }
    if (trim && r(2)) for (const x of [6,14,22]) {
      const y=15+r(10);
      box(x,y,2,28-y,'#61bbc1');box(x-3,y-2,8,3,'#19ae9d');
      box(x-2,y-4,6,3,'#51ebc1'); box(x,y-4,2,2,'#d1ffdc');
    }
  } else if (depth <= 9) {
    if (floor && !r(3)) {
      for(let j=0;j<14;j++){
        box(16-Math.min(j,13-j),8+j,1,1,'#b994ff66');
        box(16+Math.min(j,13-j),8+j,1,1,'#b994ff66');
      }
    }
    if (trim) for (const x of [7,23,15]) {
      const h=x===15?19+r(8):8+r(10);
      for(let i=0;i<h;i++){
        const width=Math.min(4,i+1,h-i);
        box(x-width,28-h+i,2*width+1,1,'#46218e');
        box(x-width,28-h+i,width,1,i<6?'#decfff':'#925af2');
        box(x,28-h+i,1,1,i<6?'#fffaff':'#c797ff');
      }
    }
  } else {
    if (floor || trim) {
      // Veins of molten stone, confined to tile seams on the walking surface.
      let x = floor ? 2 : 14;
      for(let i=0;i<32;i++){
        x=clamp(x+r(3)-1,1,floor?4:25);
        box(x-1,i,4,1,'#361529');box(x,i,2,1,'#bf3923');
        if(r(3))box(x,i,1,1,'#ff9835');
      }
    }
  }
}

function drawDanger(now) {
  const m = castingEnemy();
  if (!m) return;
  const pulse = (1 + Math.sin(now/105))/2;
  for (const k of m.cast) {
    if (!vis[k]) continue;
    const x = k%W*T-camX, y = (k/W|0)*T-camY;
    rect(x+1,y+1,T-2,T-2,k===idx(player.x,player.y)?'#ec2f2530':'#ec2f2575');
    ctx.save();
    ctx.strokeStyle = pulse > .5 ? '#ffe48d' : '#ff8055';
    ctx.lineWidth = Math.max(2,T/20);
    ctx.strokeRect(x+3,y+3,T-6,T-6);
    ctx.restore();
    type('!',x+T*.82,y+T*.23,'#fff2ac',Math.round(T*.37),'center');
  }
}

function encounterHUD(small, mx) {
  const m = castingEnemy() || floorBoss();
  if (!m || !vis[idx(m.x,m.y)]) return;
  const warning = m.cast;
  const left = small ? 292 : 304;
  const gap = mx - 8 - left;
  const fits = gap >= 240;
  if (!fits && VH < 550) return; // The combat log and tile warnings stay visible.
  const w = Math.min(small ? 260 : 300, fits ? gap : VW-22);
  const center = Math.round((VW-w)/2);
  const x = fits ? clamp(center,left,mx-8-w) : center;
  const y = fits ? 18 : 155;
  const label = warning ? MON[m.type].skill.name + ' · Move off red!' : m.name;
  panel(x,y,w,52,!!warning);
  icon(m.type,x+26,y+26,39);
  type(label,x+51,y+18,warning?'#ffba85':milk,14,'left',sans,true,w-114);
  type(m.hp+'/'+m.maxhp,x+w-12,y+18,milk,12,'right');
  rect(x+51,y+32,w-64,7,'#341e37');
  rect(x+51,y+32,(w-64)*m.hp/m.maxhp,7,warning?'#ff6653':realm().color);
}
