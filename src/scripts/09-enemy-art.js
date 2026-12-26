// The common enemies are drawn by tools/enemy_art.py: one row each, facing
// right, with cells for standing, striking and (for some fliers) the wing beat.
// Each 96px cell holds a 64px body with room around it for weapons and wings.
const ENEMY_ROWS=['rat','bat','slime','goblin','orc','wraith','imp','sporecap','watcher','treasure','mimic',
  'sentinel','siren','crab','rivet','smithguard','moth','thorn','scribe','quill','flare','hollow'];
const FLAPS={bat:79,moth:120,flare:105};
// Drawn height in tiles, so a brute stands over a goblin.
const ENEMY_SIZE={rat:1.1,bat:1.15,slime:1.2,goblin:1.25,orc:1.48,wraith:1.36,imp:1.2,sporecap:1.32,watcher:1.25,
  treasure:1.3,mimic:1.2,sentinel:1.48,siren:1.4,crab:1.35,rivet:1.25,smithguard:1.46,moth:1.3,thorn:1.4,
  scribe:1.38,quill:1.44,flare:1.35,hollow:1.5};
// Horns, plumes and crowns that rise above the 64px body, in pixels.
const ENEMY_CREST={orc:10,wraith:3,imp:2,treasure:8,mimic:2,sentinel:6,siren:6,rivet:2,smithguard:13,moth:1,quill:10,flare:6,hollow:7};
const enemyFrames={};
const enemySheet=new Image();
// The small stand-ins remain until the whole sheet has arrived.
enemySheet.onload=()=>{
  if(enemySheet.naturalWidth!==288 || enemySheet.naturalHeight!==96*ENEMY_ROWS.length)return;
  const cell=(size,x,y)=>{
    const img=cnv(size),flash=cnv(size),mask=flash.getContext('2d');
    img.getContext('2d').drawImage(enemySheet,x,y,size,size,0,0,size,size);
    mask.drawImage(img,0,0);
    mask.globalCompositeOperation='source-in';
    mask.fillStyle='#fff';
    mask.fillRect(0,0,size,size);
    return {img,flash};
  };
  ENEMY_ROWS.forEach((type,row)=>{
    enemyFrames[type]=[0,1,...(FLAPS[type]?[2]:[])].map(i=>({...cell(96,96*i,96*row),wide:true}));
    // Icons, trophies and burst effects use the body alone.
    MON_SPR[type]={...MON_SPR[type],...cell(64,16,96*row+16)};
  });
  SPR.duel=SPR.sentinel;
};
enemySheet.src='assets/enemies.png';

const enemyFacing=new WeakMap();
// Enemies look at the hero. A treasure goblin looks where it is running.
function facesLeft(m){
  if(player.x!==m.x)enemyFacing.set(m,player.x<m.x);
  const left=enemyFacing.get(m) || false;
  return m.type==='treasure' ? !left : left;
}
let enemyScale=0;
const scaledEnemies=new Map();
function enemyPose(m,size,now){
  const frames=enemyFrames[m.type];
  if(!frames)return null;
  const beat=FLAPS[m.type] && Math.sin(now/FLAPS[m.type]+m.ph)<0;
  const pose=soundOptions.reduced?0:m.bt>0 || m.cast?1:beat?2:0;
  const pixels=Math.round(size*DPR),key=m.type+pose+':'+pixels;
  if(pixels%64===0)return frames[pose];
  if(enemyScale!==T*DPR){
    scaledEnemies.clear();
    enemyScale=T*DPR;
  }
  if(!scaledEnemies.has(key))scaledEnemies.set(key,scalePixelPose(frames[pose],Math.round(pixels*1.5)));
  return scaledEnemies.get(key);
}
