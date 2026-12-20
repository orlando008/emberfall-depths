'use strict';

// The same arena leaves room for every warning pattern. The gate opens
// after the guardian falls. Healing and gear growth happen on entry.
function generateArena() {
  const round=RUSH_DEPTHS.indexOf(depth);
  const room={x:22,y:13,w:13,h:11,cx:28,cy:18};
  rooms.push(room);
  for(let x=22;x<=34;x++)for(let y=13;y<=23;y++) {
    if(Math.abs(x-28)+Math.abs(y-18)<=9)map[idx(x,y)]=FLOOR;
  }
  torches=new Set([idx(25,12),idx(31,12),idx(21,17),idx(35,17)]);
  dungeon=freshDungeon();activeSite=null;
  hazards=new Set();hazardSeen=false;stock=[];
  player.x=player.rx=28;player.y=player.ry=21;
  if(round>0){
    player.readyTurn=player.skillReady=0;
    player.poison=0;
    player.hp=Math.min(player.maxhp,player.hp+Math.ceil(player.maxhp*.35));
    player.baseAtk++;player.baseDef++;
    player.wpn=Math.min(5,2+round);
    player.arm=Math.min(4,1+round);
    player.wpnRarity=player.armRarity=Math.min(3,Math.floor(round/2));
  }
  if(depth<MAXD)map[idx(28,13)]=STAIRS;
  const boss=spawn(guardianType(),28,15);
  boss.arena=room;
  computeFOV();computeDist();
}
