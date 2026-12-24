'use strict';
// ================= Monster loot payoffs =================
// The loot is already banked when this starts. Drawing it never delays a
// turn, uses the combat dice or reaches a save.
const JACKPOT_TIME=2700, COINS=30;
const jackpotAge=now=>jackpot ? (now-jackpot.start)/1000 : 0;
const easeOut=t=>1-(1-t)**3;

// A fixed scatter gives each coin its own arc without random numbers.
const coinPath=i=>{
  const r=(i*61%97)/97,angle=i*2.399963;
  return {dx:Math.cos(angle)*(.35+1.15*r),dy:Math.sin(angle)*(.25+.8*r),
    high:.9+1.1*((i*37%89)/89),delay:.05+.16*r,leave:.95+i*.022};
};
function coinShower(age,x,y,heroX,heroY,count=COINS,early=0) {
  for (let i=0;i<count;i++) {
    const c=coinPath(i),t=age-c.delay;
    if (t<=0) continue;
    const fly=clamp(t/.5,0,1),bounce=clamp((t-.5)/.22,0,1);
    let u=x+c.dx*T*fly,v=y+(c.dy*fly-4*c.high*fly*(1-fly)-.6*bounce*(1-bounce))*T;
    const home=clamp((age-c.leave+early)/.3,0,1);
    if (home===1) continue;
    u+=(heroX-u)*home*home;v+=(heroY-v)*home*home;
    // Narrow the coin as it spins, then let it settle face up.
    const spin=fly<1 || home ? Math.max(.25,Math.abs(Math.cos(age*15+i))) : 1;
    const s=T*.34;
    ctx.drawImage(SPR.coin.img,Math.round(u-s*spin/2),Math.round(v-s/2),Math.ceil(s*spin),Math.ceil(s));
  }
}
function drawJackpot(now) {
  if (!jackpot) return;
  // A level-up can open on the same kill. Save the show until it closes.
  if (menu) {jackpot.start=now;return;}
  const age=jackpotAge(now);
  if (age*1000>=JACKPOT_TIME) {jackpot=null;return;}
  const x=(jackpot.x+.5)*T-camX,y=(jackpot.y+.5)*T-camY;
  const heroX=(player.rx+.5)*T-camX,heroY=(player.ry+.4)*T-camY;
  const still=soundOptions.reduced,color=GEMS[jackpot.gem].color;
  ctx.save();
  if (!still) {
    // The goblin swells white and pops.
    if (age<.2) {
      const p=age/.2,s=T*(1.1+.75*p);
      ctx.globalAlpha=1-p*p;
      ctx.drawImage(MON_SPR.treasure.flash,x-s/2,y-s*.6,s,s);
      ctx.globalAlpha=1;
    }
    glow(x,y,T*(1+2.2*easeOut(clamp(age/.35,0,1))),'#ffc84a',.8*clamp(1-age/1.3,0,1));
    coinShower(age,x,y,heroX,heroY);
    const catching=clamp((age-1.2)/.2,0,1)*clamp((2-age)/.3,0,1);
    if (catching) glow(heroX,heroY,T*1.15,'#ffd668',.5*catching);
  }
  // The gem rises over the pile, holds, then drops into the pack.
  const rise=still?1:easeOut(clamp((age-.1)/.45,0,1)),home=still?0:clamp((age-2.05)/.3,0,1);
  if (rise && home<1) {
    const gx=x+(heroX-x)*home*home,top=y-T*1.15*rise,gy=top+(heroY-top)*home*home;
    const size=T*.95*rise*(1-.6*home);
    ctx.globalAlpha=still?clamp((JACKPOT_TIME/1000-age)/.4,0,1):1;
    glow(gx,gy,T*1.25*rise,color,.75);
    if (!still && !home) {
      ctx.save();ctx.translate(gx,gy);ctx.rotate(age*.8);ctx.fillStyle='#fff3bf';ctx.globalAlpha=.4*rise;
      for (let i=0;i<8;i++) {
        ctx.rotate(Math.PI/4);
        ctx.beginPath();ctx.moveTo(T*.4,-T*.03);ctx.lineTo(T*(i%2?.95:1.2)*rise,-T*.09);
        ctx.lineTo(T*(i%2?.95:1.2)*rise,T*.09);ctx.lineTo(T*.4,T*.03);ctx.fill();
      }
      ctx.restore();
    }
    icon(jackpot.gem,gx,gy,size);
  }
  ctx.restore();
}
// Drawn over the HUD and kept on screen, so the reward reads at a glance.
function drawJackpotCaption(now,view) {
  if (!jackpot || menu || state!=='play') return;
  const age=jackpotAge(now),pop=soundOptions.reduced?1:clamp(age/.18,0,1);
  const scale=pop<1 ? .5+.65*pop : 1+.15*clamp(1-(age-.18)/.14,0,1)*(soundOptions.reduced?0:1);
  const w=Math.min(270,VW-20),h=62;
  const x=clamp((jackpot.x+.5)*T-camX,w/2+10,VW-w/2-10);
  const y=clamp((jackpot.y-1.5)*T-camY-h/2,h/2+8,view.sy-h);
  ctx.save();
  ctx.globalAlpha=Math.min(pop,clamp((JACKPOT_TIME/1000-age)/.35,0,1));
  ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale);
  panel(-w/2,-h/2,w,h,true);
  type('Jackpot!',0,-11,gold,26,'center',serif,true,w-20);
  type('+'+jackpot.gold+' gold  ·  '+GEMS[jackpot.gem].name,0,16,milk,16,'center',sans,true,w-20);
  ctx.restore();
  // Keep site names and damage numbers clear of the callout and the gem.
  view.blocked.push({x:x-w/2,y:y-h/2,w,h},
    {x:(jackpot.x-.2)*T-camX,y:(jackpot.y-1.35)*T-camY,w:T*1.4,h:T*1.4});
}

// Every other reward gets a shorter show so the goblin stays special.
// Several can fall at once. drawMapLabels adds the text beside the hits.
function drawSpoils(now) {
  let kept=0;
  for (const s of spoils) {
    if (menu) s.start=now;
    if (now-s.start<s.time) spoils[kept++]=s;
  }
  spoils.length=kept;
  if (menu) return;
  const heroX=(player.rx+.5)*T-camX,heroY=(player.ry+.4)*T-camY,still=soundOptions.reduced;
  for (const s of spoils) {
    const age=(now-s.start)/1000,x=(s.x+.5)*T-camX,y=(s.y+.5)*T-camY;
    ctx.save();
    if (!still) {
      if (age<.16 && s.type in MON_SPR) {
        const p=age/.16,size=T*(1.1+.45*p);
        ctx.globalAlpha=1-p*p;
        ctx.drawImage(MON_SPR[s.type].flash,x-size/2,y-size*.58,size,size);
        ctx.globalAlpha=1;
      }
      glow(x,y,T*(.8+.9*easeOut(clamp(age/.3,0,1))),s.color,.6*clamp(1-age/.8,0,1));
      coinShower(age,x,y,heroX,heroY,s.coins,.25);
    }
    const icons=[s.icon || []].flat(),leave=s.time/1000-.5;
    icons.forEach((name,i)=>{
      // Several rewards rise side by side, then follow each other home.
      const wait=i*.09,rise=still?1:easeOut(clamp((age-.08-wait)/.35,0,1)),home=still?0:clamp((age-leave-wait)/.28,0,1);
      if (!rise || home===1) return;
      const rest=x+(i-(icons.length-1)/2)*T*.85*rise;
      const gx=rest+(heroX-rest)*home*home,top=y-T*.95*rise,gy=top+(heroY-top)*home*home;
      ctx.globalAlpha=still?clamp((s.time/1000-age)/.3,0,1):1;
      glow(gx,gy,T*.8*rise,s.color,.6);
      icon(name,gx,gy,Math.round(T*.8*rise*(1-.5*home)));
    });
    ctx.restore();
  }
}

// A unique rises over the hero and explains itself before the next step.
const DISCOVERY_TIME=4200;
function drawDiscovery(now) {
  if (!discovery) return;
  if (menu) {discovery.start=now;return;}
  const age=(now-discovery.start)/1000,still=soundOptions.reduced;
  if (age*1000>=DISCOVERY_TIME) {discovery=null;return;}
  const color=RARITIES[5].color,x=(player.rx+.5)*T-camX,y=(player.ry+.5)*T-camY;
  const rise=still?1:easeOut(clamp(age/.4,0,1)),fade=clamp((DISCOVERY_TIME/1000-age)/.4,0,1);
  const gy=y-T*1.35*rise,size=T*1.05*rise;
  ctx.save();
  ctx.globalAlpha=fade;
  glow(x,gy,T*1.5*rise,color,.75);
  if (!still) {
    ctx.save();ctx.translate(x,gy);ctx.rotate(age*.6);ctx.fillStyle='#ffc2a8';ctx.globalAlpha=.38*rise*fade;
    for (let i=0;i<10;i++) {
      ctx.rotate(Math.PI/5);
      ctx.beginPath();ctx.moveTo(T*.45,-T*.03);ctx.lineTo(T*(i%2?1:1.35)*rise,-T*.1);
      ctx.lineTo(T*(i%2?1:1.35)*rise,T*.1);ctx.lineTo(T*.45,T*.03);ctx.fill();
    }
    ctx.restore();
  }
  icon('unique-'+discovery.id,x,gy,size);
  ctx.restore();
}
function drawDiscoveryCaption(now,view) {
  if (!discovery || menu || state!=='play') return;
  const {id,fresh,start}=discovery,age=(now-start)/1000,spec=UNIQUES[id],color=RARITIES[5].color;
  const pop=soundOptions.reduced?1:easeOut(clamp(age/.25,0,1));
  const w=Math.min(330,VW-20),h=88;
  const x=clamp((player.rx+.5)*T-camX,w/2+10,VW-w/2-10);
  const above=(player.ry-1.5)*T-camY-h/2;
  const y=above>h/2+8 ? above : clamp((player.ry+1.6)*T-camY+h/2,h/2+8,view.sy-h/2-8);
  ctx.save();
  ctx.globalAlpha=Math.min(pop,clamp((DISCOVERY_TIME/1000-age)/.4,0,1));
  ctx.translate(Math.round(x),Math.round(y));ctx.scale(.7+.3*pop,.7+.3*pop);
  panel(-w/2,-h/2,w,h,true);
  type((fresh?'New unique · ':'Unique · ')+SLOTS[spec.kind],0,-27,'#ffb9a6',13,'center',sans,true,w-24);
  type(spec.name,0,-4,color,27,'center',serif,true,w-24);
  type(spec.tag,0,23,milk,15,'center',sans,true,w-24);
  ctx.restore();
  buttons.push({x:x-w/2,y:y-h/2,w,h,code:'KeyG'});
  view.blocked.push({x:x-w/2,y:y-h/2,w,h},{x:(player.rx-.2)*T-camX,y:(player.ry-1.5)*T-camY,w:T*1.4,h:T*1.4});
}
