'use strict';

// A cast array exists for one warning only. The timer cannot fire an
// attack, survive an interrupt or extend the warning into the next turn.
let warningKey,warningTurn,warningStart;
const guardianFrames=new WeakMap();
function guardianPose(m,now) {
  const base=MON_SPR[m.type];
  // The Lich summons on a schedule instead of targeting damage tiles.
  const summoning=m.type==='lich' && (m.awake || !m.arena || player.journey==='rush') && summonDue(turn+1) && !m.stunned &&
    !m.effects?.stun && !m.effects?.freeze && DIRS.some(([x,y])=>summonSpace(m.x+x,m.y+y));
  const key=summoning ? m : m.cast;
  if(!key || m.hp<=0)return base;
  if(warningKey!==key || warningTurn!==turn){
    warningKey=key;
    warningTurn=turn;
    warningStart=now;
  }
  // Key by artwork so decoding the atlas replaces any fallback frames.
  let pair=guardianFrames.get(base);
  if(!pair){
    pair=[preparePose(base,m.type,1),preparePose(base,m.type,2)];
    guardianFrames.set(base,pair);
  }
  return pair[soundOptions.reduced || now-warningStart>=155 ? 1 : 0];
}

// Work on the atlas's 96 px grid. Move only the named parts, leaving
// the feet planted. New weapons and charge effects stay inside the cell.
function preparePose(base,id,phase) {
  const img=cnv(96),g=img.getContext('2d'),full=phase===2;
  g.imageSmoothingEnabled=false;
  g.drawImage(base.img,0,0,96,96);
  const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  const ink='#120f23';
  function part(points,dy,behind) {
    g.save();
    const shape=new Path2D();
    for(let i=0;i<points.length;i+=2)shape.lineTo(points[i],points[i+1]);
    shape.closePath();
    g.clip(shape);
    g.clearRect(0,0,96,96);
    if(behind)behind();
    g.restore();
    g.save();
    g.translate(0,dy);
    g.clip(shape);
    g.drawImage(base.img,0,0,96,96);
    g.restore();
  }
  function arms(points,dy,behind) {
    part(points,dy,behind);
    part(points.map((v,i)=>i%2?v:96-v),dy,behind);
  }
  function charge(x,y,color,size=phase*3) {
    const r=size*2.6;
    const halo=g.createRadialGradient(x,y,1,x,y,r);
    halo.addColorStop(0,'#fffde3');halo.addColorStop(.32,color);
    halo.addColorStop(1,color+'00');
    box(x-r,y-r,r*2,r*2,halo);
    box(x-size,y-1,size*2,2,'#fff9bc');
    box(x-1,y-size,2,size*2,'#fffde4');
  }
  // Fill newly exposed fabric behind raised hands and the spellbook.
  function robe(color,trim) {
    box(30,44,36,24,ink);
    for(let x=33;x<64;x+=5)box(x,47,4,20,color);
    for(const x of [42,53])box(x,46,1,22,trim);
    box(46,51,4,16,trim);box(47,52,2,15,ink);
  }
  switch(id){
    case 'warden': {
      const lift=full?26:10,head=37-lift;
      // Raise the gauntlet, leaving the grip in front of the shaft.
      part([2,47,19,42,26,50,33,64,27,75,7,81,2,67],-lift);
      box(15,head,8,42,ink);box(17,head,4,40,'#a55528');
      box(17,head+8,2,14,'#ffca63');box(16,head+37,6,3,'#efad45');
      box(2,head-8,34,16,ink);box(4,head-6,30,12,'#555279');
      box(4,head-6,30,3,'#c8d9ed');box(4,head+3,30,2,'#26253f');
      for(const x of [5,29]){
        box(x,head-8,4,16,'#ffd776');box(x,head-5,2,11,'#bf5830');
      }
      g.drawImage(base.img,10,61,17,12,10,61-lift,17,12);
      charge(19,head,'#ff600e');
      break;
    }
    case 'briar':
      arms([6,51,26,43,36,49,25,56,11,78,5,77],-phase*6);
      for(const side of [-1,1]){
        const x=48+side*34,y=47-phase*12;
        for(let j=0;j<24;j++){
          const u=x+Math.round(4*Math.sin(j*.22))*side;
          box(u-2,y+j,5,3,'#1b3526');box(u,y+j,2,2,'#aada46');
          if(j%7===2)box(u+side*3-2,y+j-2,5,4,'#67b647');
        }
        box(x-4,y-4,9,9,'#ac1053');charge(x,y,'#ff3982');
      }
      break;
    case 'drake':
      part([31,29,38,11,48,8,59,12,65,29,59,44,48,53,37,43],-phase*3);
      // Prismatic flecks converge on the open jaws.
      for(const side of [-1,1])for(let i=0;i<3;i++){
        const d=26-phase*7+i*4;
        box(47+side*d,43+i*5,3,3,i===1?'#58edff':'#ff9bff');
      }
      charge(48,47-phase*3,'#55eaff',phase*4);
      break;
    case 'lich':
      part([26,49,42,45,48,39,57,46,70,49,70,57,26,57],-phase*4,()=>robe('#851637','#ffbd52'));
      charge(48,50-phase*4,'#1cff9a',phase*4);
      break;
    case 'leviathan':
      arms([1,25,19,26,22,45,31,52,27,60,9,66,1,54],-phase*8,()=>{
        for(const side of [-1,1])for(let j=0;j<23;j++){
          const x=47+side*Math.round(28+6*Math.sin(j*.14));
          box(x-4,39+j,10,2,'#0a263f');
          box(x-2,39+j,6,2,'#10798b');box(x,39+j,2,2,'#55e6df');
        }
      });
      for(const x of [12,84])charge(x,39-phase*8,'#47ecff');
      break;
    case 'colossus':
      arms([2,51,18,47,31,54,37,69,31,83,10,83,2,72],-phase*10,()=>{
        for(const x of [29,67]){
          box(x-7,56,14,28,ink);box(x-5,56,10,27,'#94511c');
          box(x-3,56,3,26,'#ffcd65');
          for(let y=61;y<82;y+=7){
            box(x-6,y,12,4,'#4b2b21');box(x-5,y+1,9,1,'#ffc44d');
          }
        }
      });
      for(const x of [21,75])charge(x,69-phase*10,'#ff8215');
      break;
    case 'stag':
      part([4,2,92,2,92,38,65,40,48,52,32,40,4,38],phase*5);
      for(const x of [16,80])charge(x,16+phase*5,'#ff81e5');
      break;
    case 'oracle':
      part([31,46,48,50,65,46,62,65,48,66,34,65],-phase*5,()=>robe('#223b8c','#ffc84c'));
      charge(48,54-phase*5,'#76baff');
      for(const side of [-1,1])for(let j=0;j<phase+1;j++){
        box(47+side*(19+j*4),47-phase*6-j*4,3,4,'#ffe889');
      }
      break;
    case 'eclipse':
      arms([5,58,23,53,30,72,12,85,5,78],-phase*11);
      for(const x of [19,77])charge(x,72-phase*11,'#ff5c14');
      charge(48,46,'#ffaa28',phase*4);
      break;
  }
  const flash=cnv(96),f=flash.getContext('2d');
  f.drawImage(img,0,0);
  f.globalCompositeOperation='source-in';
  f.fillStyle='#fff';f.fillRect(0,0,96,96);
  return {img,flash};
}

// A fallen guardian breaks apart over the tile where it died. This is drawn
// from the kill alone, so it never delays a turn or reaches a save.
const FALL_STYLE={warden:'crumble',colossus:'crumble',briar:'petals',stag:'petals',
  drake:'shatter',oracle:'shatter',lich:'rise',leviathan:'rise',eclipse:'eclipse'};
function drawFallen(now) {
  const {type:id,x,y,start}=fallen, last=id==='eclipse';
  const t=(now-start)/(last?1600:950);
  if(t>=1 || soundOptions.reduced){fallen=null;return;}
  const {img,flash}=MON_SPR[id],style=FALL_STYLE[id];
  const s=Math.round(T*1.53),n=12,cell=s/n,src=img.width/n;
  const left=(x+.5)*T-camX-s/2,top=(y+.5)*T-camY-s*.5-(s-T)*.27;
  const cx=left+s/2,cy=top+s/2,color=realm().color;
  // Hold the figure for a beat before it breaks.
  const hold=last?.32:.24,k=clamp((t-hold)/(1-hold),0,1);
  ctx.save();
  if(last){
    glow(cx,cy,T*(1+2.6*Math.min(1,t*1.6)),'#ffe08a',.8*(1-t));
    ctx.save();ctx.translate(cx,cy);ctx.rotate(t*.35);ctx.fillStyle='#fff2b8';
    ctx.globalAlpha=.7*Math.sin(Math.PI*t);
    for(let i=0;i<8;i++){
      ctx.rotate(Math.PI/4);
      ctx.fillRect(T*(.5+k),-T*.035,T*(.5+1.7*k),T*.07);
    }
    ctx.restore();
  } else glow(cx,cy,T*(1+k),color,.55*(1-t));
  const jolt=k?0:Math.round(Math.sin(now/17)*T*.035);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    // A fixed scatter per cell keeps the pieces steady from frame to frame.
    const r=((i*73+j*151+i*j*29)%97)/97,u=(i+.5)/n-.5,v=(j+.5)/n-.5;
    const p=clamp(k*1.5-r*.5,0,1),q=p*p;
    let dx=0,dy=0,size=1-.55*q;
    if(style==='crumble'){dx=u*T*.7*q;dy=(.62-v)*s*.62*q;}
    else if(style==='petals'){dx=(u*.8+.35*Math.sin(p*5+r*9))*T*p;dy=(r*.7+.2)*T*q;}
    else if(style==='rise'){dx=Math.sin(p*4+r*8)*T*.18*p;dy=-(.6+r)*T*1.3*q;}
    else {dx=u*T*(2+r*1.6)*p;dy=v*T*(2+r*1.6)*p;}
    ctx.globalAlpha=1-q;
    const w=Math.ceil(cell*size),a=Math.round(left+i*cell+dx+jolt),b=Math.round(top+j*cell+dy);
    ctx.drawImage(img,i*src,j*src,src,src,a,b,w,w);
    if(t<hold || last){
      ctx.globalAlpha=(1-q)*(last?Math.min(1,.25+t):.75*(1-t/hold));
      ctx.drawImage(flash,i*flash.width/n,j*flash.width/n,flash.width/n,flash.width/n,a,b,w,w);
    }
  }
  ctx.restore();
}
