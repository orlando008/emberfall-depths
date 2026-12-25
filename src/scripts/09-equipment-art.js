'use strict';

// Each weapon uses a shared hand position in its icon, idle pose and attack.
// Rows are centered on the grip. Daggers can be mirrored for the off hand.
const weaponPixels={
  knight:[
    null,
    {grip:10,rows:'.s. shn cno son cno shn cno bon n...n nyyyn ..m.. ..o.. ..Y..'},
    {grip:12,rows:'.w. swc swb swb swb swb swb swb scb bcb c...c syyys .o. .m. .o. .y.'},
    {grip:14,rows:'.w. ssc wsb wsb wBb wBb wBb wBb wBb wBb scb scb y.b.y .Y.y.Y. .oyByo. .o. .m. .o. .Y.'},
    {grip:14,rows:'.w. sws wsscB wscub wscub wscub wscub wscub wscub wscub .scb. y.c.y YybybyY .YYRYY. ..ooo.. .m. .o. .m. .Y.'},
    {grip:15,rows:'.E. wEe sEetT wBebu wEBeu wBeeu wEBeu wBebu wEEeu sEBeu .sBu. .sBu. Y.s.s.Y Yyubuoy ..YYeYY.. .oyYeyo.. .u. .B. .u. .y. .E.'}
  ],
  rogue:[
    null,
    {grip:8,rows:'..w .ws swc wcb wcb sca bca syyys .m. .n. .o.'},
    {grip:9,rows:'..w .ws sws wBc wBc wBc wcb ccb YyByY .o. .m. .y.'},
    {grip:10,rows:'..w .ws swb whb .hb wnb .nb wnb cba yHoHy .m. .n. .o.'},
    {grip:11,rows:'...V. ..VP. .VPv. VPpv. VPvd. Vpvd. Vpvd. Ppvv. .Pvv. .bva. PsyYsVP .p. .v. .P.'},
    {grip:12,rows:'....E. ...Ee. ..Eeg. .Eetg. Eetg.. Eetg.. Eetg.. .Eetg. .Eetg. ..etg. y..t..y .YyeyY. .o. .g. .t. .E.'}
  ],
  mage:[
    null,
    {grip:11,rows:'.hn.. hooh. n..oh .m.no ..no. ..ho. .no .no .ho .no .nm .no .no .no .nm .no .nm .mm'},
    {grip:13,rows:'.E. EeT etg h...h .oYYYo. .oyo. .hm. .no. .no. .Yo. .no. .no. .no. .no. .no. .no. .no. .nm. .yo. .Y.'},
    {grip:14,rows:'.w. wEB .sEEBu. .sEBBu. y.EBu.y Yo.B.oY .yYBYy. .oyYo.. .sb. .cb. .cB. .cb. .sb. .Yy. .cb. .cb. .cB. .cb. .cb. .yY. .B.'},
    {grip:14,rows:'y..V..y Y.VwV.Y yVPwPVy oyVPVyo .YYPYY. .oyPyo. .yYy. .Vv. .Pp. .pv. .Yy. .Pv. .Pp. .pv. .Pp. .pv. .Pp. .Yy. .yo. .V.'},
    {grip:15,rows:'...Y... .YYwYY. Ys.E.sY Y.EeE.Y yEewEeY Y.EeE.Y .Y.E.Y. YyYwYyY .oyeYo. .YyY. .eB. .Bu. .eB. .Yy. .Bu. .eB. .Bu. .eB. .Bu. .Yy. .e.'}
  ]
};

// The same jacket or robe is visible in the pack and on the hero.
const armorPixels={
  knight:[
    ['..nhh.....hhn..','.nhhho...ohhhn.','nhhhnho.ohnnnnm','ohnnnhhohnnnnmo','mm.mnnnhnnnm.mm',
      '...onhnnnnmo...','...mnnnnnnmm...','...ooyyYyyoo...','...mmnooonmm...','..onnnhonnnmo..','..mmommmommmm..'],
    ['.ssscc...cccss.','swscbsb.bscbcsb','scbcbacscbbcbcb','babcbcbcbababaa','aa.acbcbcbba.aa',
      '...bcbcbcbab...','...abbcbcbba...','...mmoYYyoom...','...abbcbcbba...','..bcbcbcbcbba..','..aababababaa..'],
    ['.yYyh.....hyYy.','yswssy...yssccy','yscbbyYYYycbaby','obcbyssYssbybco','yy.byscYcbyb.yy',
      '...ysbycybcy...','...bcybcbysa...','...oyyyRyyyo...','...omsybycmo...','..oybcybycbbo..','..aaoyoyoyaaa..'],
    ['..wscc...ccsw..','.wwsscb.bcsssw.','wsccbswwwssbccs','csbbbswsccbbbcc','ba.sybswsbsy.ab',
      '...bssbscsbb...','...abscscbba...','...myyYBYYym...','..sscbbybbccs..','..cbbccyccbbc..','..baabbobbaab..'],
    ['Y..EE.....EE..Y','wYwEss...ssEwYw','sEwsBsy.ycsEwEs','yssBuyYwYyuBssy','Yo.yBuYEYuBy.oY',
      '...yBsyeysBy...','...ycsYBYscy...','...YyyYeYyyY...','..EsybuyubysE..','..sBbyBEBybBs..','..yoByuYuyBoy..']
  ],
  rogue:[
    ['..hhn.....nnh..','.hhhom...mohhn.','.nnmmh...hmmno.','nmmmooh.hoommmo','mo.mmmnonmmm.mo',
      '...nmmmonnmm...','...mmmnnmmmo...','...ooyyhyooo...','..nmmommonnmm..','..ommo..monmo..','..m.m....m..m..'],
    ['..hhh.....hhh..','.ihhnm...mnhhi.','hhnnmnh.hnmnnnh','nnoommnhnmmooon','mm.onnnomnmo.mm',
      '...mmnhonmmm...','...onhmonnmo...','...ooyYYyooo...','..nmnmooomnmn..','..omnno.onnmo..','..mommm.mmomm..'],
    ['.ssnh.....hnsb.','shnhnn...nnhnhs','nynmomh.hmomnyn','mmynmmnhnmmnymm','oo.oncnomcno.oo',
      '...nmonhnomn...','...ombchcbmo...','...oyyYRYyyo...','..nhmmoyommhn..','..mcmmo.ommcm..','..oommm.mmmoo..'],
    ['.pppv.....vppp.','Ppvvdd...ddvvpP','vvpvpaP.Papvpvv','dppbadpVpdabppd','pd.vbPpvvpab.dp',
      '...dapPpppvd...','...pabpPPavd...','...yyoyVyoyy...','..pvdvpopvdvp..','..vvdvp.pvdvv..','.vpvdd...ddvpv.'],
    ['.eBBu.....uBBe.','EBuavB...BvauBE','BuuvpBE.EBpvuuB','uvpBvvBeBvvBpvu','eB.uVvuBuVvu.Be',
      '...vuBeveBuv...','...vBuVeVuBv...','...yyYyeyYyy...','..BpvBvyvBvpB..','.BvvuBe.eBuvvB.','evuvBv...vBvuve']
  ],
  mage:[
    ['..ncb.....bcn..','.bccba...abccb.','bccbabn.nbabbcb','abaababnbabaaaa','ba.bbabnbaba.ab',
      '...abbanabba...','...aaonhnoaa...','..ababanababa..','..aabbanaabaa..','.ababbanabbaba.','.aaanaaannaaaa.'],
    ['..PPp.....pPP..','.pPpvy...yvpPp.','pPpvvoy.yovvpPp','ppvvpyyYyypvvpp','yy.vppvyvppv.yy',
      '...pvpvyvpvp...','...vvoyYyovv...','..ppvvyoyvvpp..','..vpvvyoyvvpv..','.pppvvyoyvvppp.','.vyyyyyyyyyyyv.'],
    ['..VPP.....PPV..','.PVpPy...yPpVP.','PppvpyE.EypvppP','ppyvpyeTeypvypP','YY.pPPyeyPPp.YY',
      '...pPpvYvpPp...','...oyyYeYyyo...','..pPpvyoyvpPp..','..vPevyoyvePv..','.ppvpyyoyypvpp.','.yYYyeYYYeyYYy.'],
    ['.YyVP.....PVyY.','YVpPpy...ypPpVY','ypvyypV.Vpyyvpy','ppypvyYVYyvpypp','Yy.vPpyYypPv.yY',
      '...pPpyPypPp...','...YyyYVYyyY...','..pPvyYPYyvPp..','..VpyvYPYvypV..','.PypVvyYyvVpyP.','yYyyYyyVyyYyyYy'],
    ['.YwBE.....EBwY.','wEBsBy...yBsBEw','EsuyYBE.EBYyusE','BeyBsyYwYysByeB','YY.sBuYEYuBs.YY',
      '...BBsyeysBB...','...YyyYwYyyY...','..EbuyYBYyubE..','..sBeuYEYueBs..','.EBysByeyBsyBE.','YywYyeYwYeyYwyY']
  ]
};

// Stamp the original pixel rows before outlining so the layers share one silhouette.
function pixelGrid(n) {
  const grid=Array.from({length:n},()=>Array(n).fill('.'));
  function stamp(rows,x,y,mirror=false) {
    rows.forEach((row,j)=>{
      for (let i=0;i<row.length;i++) {
        const dx=i-(row.length>>1);
        if (row[i]!=='.') grid[y+j][x+(mirror?-dx:dx)]=row[i];
      }
    });
  }
  return {stamp,build:()=>sprite(grid.map(r=>r.join('')),{},n)};
}
for (const [hero,tiers] of Object.entries(weaponPixels)) {
  SPR[hero+'-weapon-0']??=SPR.weapon;
  tiers.forEach((weapon,tier)=>{
    if (!weapon) return;
    const grid=pixelGrid(24);
    const rows=weapon.rows.split(' ');
    const y=(24-rows.length)>>1;
    const paired=hero==='rogue' && tier>=2;
    grid.stamp(rows,paired?16:12,y);
    if (paired) grid.stamp(rows,7,y,true);
    SPR[hero+'-weapon-'+tier]=grid.build();
    if (paired) {
      const single=pixelGrid(24);
      single.stamp(rows,12,y);
      weapon.sprite=single.build();
    } else weapon.sprite=SPR[hero+'-weapon-'+tier];
    weapon.top=y;
  });
  armorPixels[hero].forEach((rows,tier)=>{ SPR[hero+'-armor-'+tier]=sprite(rows,{},18); });
}

// Face center, source width (excluding old weapons), first body row and cape colors.
const silhouettes={
  knight:[11,18,14,'Rrf'], paladin:[10,19,11,'sBu'], berserker:[9,17,11,'Rrf'],
  rogue:[10,18,11,'Ttg'], assassin:[11,22,11,'Ppv'], ranger:[10,18,11,'Llg'],
  mage:[8,15,12,'Ppv'], pyro:[10,17,11,'HRr'], frost:[10,17,11,'EBu']
};
// Two footfalls per tile. The passing foot lifts while the supporting
// boot stays on the ground. Frame 3 raises only the upper body at rest.
function heroFrame(now,progress) {
  if(soundOptions.reduced)return 0;
  if(progress==null)return now%2800<900 ? 3 : 0;
  return [1,2,1,-1,-2,-1][clamp(Math.floor(progress*6),0,5)];
}
function outfitArt(p,swing=false,skin=profile.trials.skin,frame=0,attackColumn=0,loose=false) {
  const id=heroArt(p), tier=p.arm;
  if(p.hero==='knight' && typeof knightOutfit==='function'){
    const equipped=knightOutfit(p,skin,frame,swing?attackColumn:null);
    if(equipped)return equipped;
  }
  if(p.hero==='rogue' && typeof rogueOutfit==='function'){
    const hooded=rogueOutfit(p,skin,frame,swing?attackColumn:null,loose);
    if(hooded)return hooded;
  }
  const key=['outfit',id,tier,p.wpn,Number(swing),skin,frame].join('-');
  if (SPR[key]) return key;
  const {stamp:place,build}=pixelGrid(32);
  const passing=Math.abs(frame)===2, idle=frame===3;
  const lift=Number(passing || idle);
  // Keep each grip, hand, armor trim and crest in one coordinate space.
  const stamp=(rows,x,y,mirror)=>place(rows,x,y-lift,mirror);
  const [center,width,cut,colors]=silhouettes[id];
  const regalia=REGALIA[skin];
  const [light,mid,dark]=regalia.colors || colors;
  const robe=p.hero==='mage', cloak=p.hero==='rogue';
  const head=SPR[id].rows.slice(0,cut).map(row=>row.slice(0,width).padEnd(width,'.'));
  // Boots, mantle and the off-hand echo the path even in matching armor.
  if(!frame || idle) place(['..ba.....ab..','.abb.....bba.','dbbaa...aabbd'],14,25);
  else {
    const lead=Math.sign(frame);
    for(const side of [-1,1]){
      const raised=passing && side!==lead;
      const trailing=!passing && side!==lead;
      const boot=raised?['.ab.','bba.','daa.']:trailing?['.ba.','abb.','dbbd']:['.ab..','.bca.','aabbd'];
      place(boot,14+side*(passing?3:trailing?5:6),raised?23:trailing?24:25,side<0);
    }
  }
  for (let j=0;j<11;j++) {
    const x=7-Math.floor(j/4)-(passing && j>5 ? 1 : 0);
    stamp([j===10?dark+mid+'.'+dark+'.':mid+dark+dark+mid+dark],x,16+j);
    if (robe || cloak) stamp([dark+mid+dark],20,16+j);
  }
  if (tier>=2) {
    const edge=tier===4?'E':tier===3?'Y':'c';
    stamp([edge+'..',mid+edge+'.',dark+mid+edge],5,23);
  }
  if (id==='ranger') stamp(['...y.','..yo.','.yo..','oy...','mh...','om...','om...','om...','.om..','..oo.','...y.'],5,11);
  stamp(armorPixels[p.hero][tier],14,15);
  if (tier>1) {
    const metal=robe?'Y':cloak?'c':'s';
    stamp([metal+light+mid,mid+dark+mid],8,19);
    stamp([metal+light+mid,mid+dark+mid],20,19,true);
  }
  if (id==='mage') head[8]=SPR.mage.rows[8].slice(0,16);
  stamp(head,14-center+(width>>1),16-cut);
  if (p.hero==='knight' && tier>=2) {
    const trim=['','','y','s','E'][tier];
    stamp([trim+'...'+trim,'.'+trim+'Y'+trim+'.'],14,9);
  } else if (cloak && tier>=2) {
    const trim=tier===4?'e':tier===3?'P':'c';
    stamp(['..'+trim+'..','.'+trim+dark+trim+'.'],14,8);
    if (tier===4) stamp(['e.......e'],14,10);
  } else if (robe && tier>=2) {
    const gem=tier===4?'E':tier===3?'V':'e';
    stamp(['.Y.','y'+gem+'y'],14,9);
  }
  stamp([light+mid+'.........'+mid+light,mid+light+mid+mid+'.....'+mid+mid+light+mid,
    '..'+dark+mid+light+'Y'+mid+'Y'+light+mid+dark+'..'],14,14);
  if (id==='berserker') stamp(['mRrwwrRm','.mRrrRm.','..mrRm..','...mm...'],14,14);
  if (id==='paladin') stamp(['.YYYYY.','YwwwwwY','YsBYBsY','YsYYYsY','ysBYBsy','.ysYsy.','..yyy..'],7,18);
  if (robe) stamp(['..'+light+'..','.'+mid+'w'+mid+'.','..'+light+'..'],7,19);
  if(regalia.crest)stamp(regalia.crest,14,2);
  const weapon=weaponPixels[p.hero][p.wpn];
  if (weapon && !swing) {
    const rows=weapon.rows.split(' ');
    stamp(rows,24,20-weapon.grip);
    if (cloak && p.wpn>=2) stamp(rows,4,20-weapon.grip,true);
  }
  const hand=p.hero==='knight' ? ['bcsbc','abccb'] : ['onhhn','omnnm'];
  stamp(hand,22,20);
  if (cloak) stamp(hand,6,20,true);
  SPR[key]=build();
  return key;
}

function drawEquippedHero(now) {
  const t=meleeEffect ? clamp((now-meleeEffect.start)/245,0,1) : 1;
  if (t===1 || soundOptions.reduced || state!=='play') meleeEffect=null;
  const progress=heroStep && (now-heroStep.start)/heroStep.duration;
  const power=!meleeEffect && state==='play' && typeof roguePower==='function' && roguePower(now);
  if(power && rogueSheets.attack){
    const pose=SPR[outfitArt(player,true,profile.trials.skin,0,power.column,power.loose)];
    if(pose.rogue){
      drawSprite(scaleKnight(pose,Math.round(T*1.44)),player,1.44,0,power.flip,power.t);
      return;
    }
  }
  const swinging=!!meleeEffect;
  const frame=swinging ? 0 : heroFrame(now,progress);
  let column=swinging && typeof knightStrike==='function'?knightStrike(meleeEffect,t):0;
  if(column===1 && player.path==='ranger')column=6;
  const pose=SPR[outfitArt(player,swinging,profile.trials.skin,frame,column)];
  if(pose.knight){
    const hit=!swinging && player.flash>0 && !soundOptions.reduced;
    const body=hit?SPR[outfitArt(player,false,profile.trials.skin,4)]:pose;
    const flip=(meleeEffect?.x || facing)<0;
    drawSprite(scaleKnight(body,Math.round(T*1.44)),player,1.44,0,flip,t);
    return;
  }
  drawSprite(pose,player,1.44,0,facing<0);
  if (!swinging || !meleeEffect.tier) return;

  const {x,y,tier}=meleeEffect;
  const weapon=weaponPixels[player.hero][tier];
  const style=EQUIPMENT[player.hero].swing;
  const angle=Math.atan2(y,x);
  const sweep=Math.sin(Math.PI*t);
  const reach=style==='dagger'?.3+.48*sweep:.29+.18*sweep;
  ctx.save();
  ctx.translate((player.rx+.5)*T-camX,(player.ry+.5)*T-camY);
  ctx.rotate(angle);
  ctx.scale(T/32,T/32);
  ctx.globalAlpha=Math.min(1,(1-t)*5);
  if (style==='dagger') {
    ctx.fillStyle='#bafff1';
    ctx.fillRect(9,-2,22*sweep,1);
    if (tier>1) ctx.fillRect(6,3,20*sweep,1);
  } else {
    const staff=style==='staff';
    ctx.strokeStyle=staff?'#d3a5ffb0':'#fff1bccc';
    ctx.lineWidth=staff?1.4:2.4;
    ctx.beginPath();
    ctx.arc(0,0,staff?29:25,-1.22+1.7*t,-.72+1.9*t);
    ctx.stroke();
  }
  ctx.translate(reach*32,0);
  ctx.rotate(Math.PI/2+(style==='dagger'?-.15:style==='staff'?2.8*(t-.45):2*(t-.45)));
  ctx.drawImage(weapon.sprite.img,-12,-weapon.top-weapon.grip);
  if (style==='dagger' && tier>1) ctx.drawImage(weapon.sprite.img,-7,4-weapon.top-weapon.grip);
  ctx.restore();
}
