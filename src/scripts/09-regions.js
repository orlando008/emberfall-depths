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
  if (depth>10) return beyondStone(box,r,floor,trim);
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

// Paint the floor before the actors. Keep the bright marks at the far
// corners of threatened tiles so diagonal strikes do not cover the hero.
function drawDanger(view) {
  const m=castingEnemy();
  if(!m)return;
  for(const k of m.cast){
    if(!vis[k])continue;
    const x=k%W*T-camX,y=(k/W|0)*T-camY;
    view.critical.push({x,y,w:T,h:T});
    rect(x+1,y+1,T-2,T-2,'#e2252ca8');
    ctx.save();
    ctx.strokeStyle='#ff8156';
    ctx.lineWidth=Math.max(2,T/24);
    ctx.strokeRect(x+2,y+2,T-4,T-4);
    ctx.restore();
  }
}

function drawDangerMarks(now) {
  const m=castingEnemy();
  if(!m)return;
  const color=soundOptions.reduced || Math.sin(now/105)>0?'#ffed98':'#ffaf68';
  for(const k of m.cast){
    if(!vis[k])continue;
    const tx=k%W,ty=k/W|0,x=tx*T-camX,y=ty*T-camY;
    if(k===idx(player.x,player.y)){
      // The hero can extend over the upper rim. Bracket their feet.
      const len=Math.ceil(T*.29);
      const r=clamp(Math.round(T*.21),6,12);
      diamond(x+T/2,y+T-3,r*1.72,'#ff5033');
      diamond(x+T/2,y+T-3,r*1.38,'#520918');
      type('!',x+T/2,y+T-2,'#fff6ae',r*1.8,'center',sans);
      for(const side of [-1,1]){
        const u=x+(side===1?T-1:1);
        rect(u,y+T-4,-side*len,3,color);
        rect(u,y+T-1,-side*3,-len,color);
      }
    }else{
      const r=clamp(Math.round(T*.17),5,10);
      const u=x+(tx<player.x?r+2:T-r-2),v=y+(ty>player.y?T-r-2:r+2);
      rect(u-r,v-r,2*r,2*r,'#510c21');
      type('!',u,v+1,color,r*2,'center',sans);
    }
  }
}

function encounterHUD(view,m) {
  if (!m || !vis[idx(m.x,m.y)]) return;
  const warning=m.cast;
  const intro=m.boss && introducingBoss() && !warning;
  const box=encounterBox(view,intro);
  if(!box)return;
  view.blocked.push(box);
  const {x,y,w,h}=box;
  if(h===86)return drawBossBanner(m,x,y,w);
  if (intro || w < 220) {
    panel(x,y,w,52,!!(intro || warning));
    icon(m.type,x+26,y+26,40);
    type(m.name,x+51,y+17,milk,17,'left',serif,true,w-62);
    const cue = warning ? 'Move off red!' : m.hp+' / '+m.maxhp+' HP';
    type(cue,x+51,y+32,warning?'#ffab70':realm().color,13,'left',sans,true,w-62);
    rect(x+51,y+41,w-64,3,'#341e37');
    rect(x+51,y+41,(w-64)*m.hp/m.maxhp,3,warning?'#ff6653':realm().color);
    return;
  }
  const label = warning ? MON[m.type].skill.name + ' · Move off red!' : m.name;
  panel(x,y,w,52,!!warning);
  icon(m.type,x+26,y+26,39);
  type(label,x+51,y+18,warning?'#ffba85':milk,14,'left',sans,true,w-114);
  type(m.hp+'/'+m.maxhp,x+w-12,y+18,milk,12,'right');
  if (m.elite && !warning) {
    type(ELITES[m.elite].hint,x+51,y+36,ELITES[m.elite].color,12,'left',sans,true,w-64);
    return;
  }
  rect(x+51,y+32,w-64,7,'#341e37');
  rect(x+51,y+32,(w-64)*m.hp/m.maxhp,7,warning?'#ff6653':realm().color);
  if (MON[m.type].skill?.second) rect(x+51+(w-64)/2,y+30,2,11,'#fff1ac');
}

// Draw in the same 32-pixel grid as the surrounding floor tiles.
function drawHazard(x,y,k,now) {
  const kind = realm().hazard, color = hazardInfo[kind].color;
  const time = now/450 + k, pulse = .5 + .5*Math.sin(time);
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(T/32,T/32);
  glow(16,18,20,color,.2+.16*pulse);
  rect(5,15,22,10,'#0b081cbf');
  rect(8,13,16,14,'#0b081cbf');
  if (kind === 'vent') {
    // Staggered basalt lips, with a bright core and rising sparks.
    for (let i=0;i<5;i++) {
      const u=5+i*5, v=Math.round(14+Math.sin(i*4)*2);
      rect(u-1,v-2,5,12,'#51223a');
      rect(u,v-2,4,2,'#a65340');
      rect(u,v+1,5,6,'#e03f17');
      rect(u,v+2,5,3,pulse>.45?'#ffcb46':'#ff9029');
      rect(u,v+6,4,3,'#8b3023');
      rect(u,v+8,4,2,'#291728');
      const h=Math.floor((time*5+i*7)%12);
      rect(u+1,v+1-h,2,h<5?4:2,h<5?'#fff081':'#ff7d33');
    }
  } else if (kind === 'spores') {
    for (const [u,v] of [[16,12],[9,18],[22,19],[15,22]]) {
      rect(u-3,v,6,5,'#3f6120');rect(u-5,v-3,10,6,'#739e28');
      rect(u-3,v-5,6,6,'#c2e747');rect(u-1,v-3,3,3,'#314224');
      rect(u-3,v-4,2,2,'#f6ff9a');
    }
    for (let i=0;i<6;i++) {
      const h=Math.floor((time*4+7*i)%13);
      rect(6+i*4+Math.round(2*Math.sin(time+i)),15-h,2,2,h<7?'#b8ee45':'#e7ff9b');
    }
  } else {
    for (const [u,h,tilt] of [[10,12,-1],[22,14,1],[16,20,0]]) {
      for (let i=0;i<h;i++) {
        const w=Math.min(4,1+Math.floor(i/2)), a=u+tilt*Math.floor((h-i)/3);
        rect(a-w,24-h+i,w*2,1,'#873bd5');
        rect(a-w+1,24-h+i,w,1,'#cc8dff');
        rect(a,24-h+i,1,1,'#fff3ff');
      }
    }
    if (pulse>.55) spark(16,6,3);
  }
  // Mark the corners so these stay distinct from decorative stone.
  for (const a of [2,26]) for (const b of [2,26]) {
    rect(a,b===2?b:b+3,4,1,color);rect(a===2?a:a+3,b,1,4,color);
  }
  ctx.restore();
}

function drawArrival(m,u,v,now) {
  const t = clamp((now-bossIntro.start)/1550,0,1);
  if (t >= 1) return;
  const color = realm().color;
  ctx.save();
  ctx.globalAlpha = Math.sin(t*Math.PI);
  glow(u,v,T*2.1,color,.46);
  for (let j=0;j<16;j++) {
    const a = Math.PI*j/8 + t*.7;
    const r = T*(.45+t*.95);
    const x = u+Math.cos(a)*r, y = v+T*.32+Math.sin(a)*r*.45;
    diamond(x,y,T*(j%2?.075:.12),color);
    if (j%2===0) spark(x,y-T*t*(1+j%3*.35),T*.07,color);
  }
  ctx.restore();
}

function drawBossBanner(m,x,y,w) {
  const age = performance.now()-bossIntro.start;
  const slide = soundOptions.reduced ? 0 : Math.max(0,1-age/300);
  const color = realm().color, cx=x+w/2;
  ctx.save();
  ctx.globalAlpha = clamp(age/125,0,1);
  panel(x,y,w,86,true);
  rect(x+6,y+6,w-12,74,'#100c20');
  glow(x+42,y+43,40,color,.32);
  diamond(x+42,y+43,48,color);
  diamond(x+42,y+43,45,'#20172f');
  icon(m.type,x+42,y+43,60);
  const mid=cx+35, width=w-98;
  const subtitle = m.type==='eclipse' && player.journey!=='endless'?'FINAL ENCOUNTER':'GUARDIAN  ·  '+realm().name.toUpperCase();
  type(subtitle,mid,y+18,color,11,'center',sans,true,width);
  type(m.name,mid,y+41,milk,24,'center',serif,true,width);
  const cue =
    m.type==='eclipse' && player.journey!=='endless'?'Recover the Dawn Ember':m.type==='lich' && player.journey!=='rush'?'Claim the Emerald Amulet':'Defeat to unseal the stairs';
  type(cue,mid,y+61,gold,13,'center',sans,true,width);
  rect(mid-width/2,y+72,width,4,'#341e37');
  rect(mid-width/2,y+72,width*m.hp/m.maxhp,4,color);
  for (const sign of [-1,1]) {
    const u = cx + sign*(w/2-14)*(1-slide);
    diamond(u,y+4,8,color);diamond(u,y+4,4,milk);
    diamond(u,y+82,8,color);diamond(u,y+82,4,milk);
  }
  ctx.restore();
}
