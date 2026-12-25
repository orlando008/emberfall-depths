'use strict';

// Effects use the original tile positions, even if a foe moves or dies.
function drawPower(now) {
  if (!powerEffect || soundOptions.reduced) return;
  const {start,hero,x,y,tx,ty}=powerEffect;
  const t=clamp((now-start)/390,0,1);
  if (t>=1) { powerEffect=null; return; }
  const col=HEROES[hero].color;
  ctx.save();
  ctx.translate((x+.5)*T-camX,(y+.5)*T-camY);
  ctx.scale(T,T);
  ctx.globalAlpha=Math.min(1,(1-t)*1.8);
  ctx.lineCap='round';
  if (powerEffect.path) drawSkillFX(powerEffect.path,tx-x,ty-y,t);
  else if (hero==='knight') {
    const radius=.35+1.35*(1-(1-t)**3);
    ctx.scale(1,.82);
    for (const [offset,width,color] of [[0,.13,'#ff992663'],[0,.04,'#fff1a0'],[-.18,.025,col]]) {
      ctx.strokeStyle=color;ctx.lineWidth=width;
      ctx.beginPath();ctx.arc(0,0,radius+offset,0,Math.PI*2);ctx.stroke();
    }
    for (let i=0;i<8;i++) {
      ctx.rotate(Math.PI/4);
      diamond(radius,0,.16,col);
    }
  } else if (hero==='mage') {
    ctx.rotate(Math.atan2(ty-y,tx-x));
    const length=Math.hypot(tx-x,ty-y), count=Math.ceil(length*6);
    ctx.beginPath();ctx.moveTo(.14,0);
    for (let i=1;i<count;i++) ctx.lineTo(length*i/count,.13*Math.sin(i*9+Math.floor(t*7)));
    ctx.lineTo(length,0);
    for (const [width,color] of [[.24,'#ad59ff55'],[.09,col],[.035,'#ffffff']]) {
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
    }
    diamond(length,0,.42*(1-t),'#fff3ff');
  } else {
    ctx.translate(tx-x,ty-y);
    for (const sign of [-1,1]) {
      const sweep=clamp((t-(sign>0?.18:0))*3.2,0,1);
      ctx.save();ctx.rotate(sign*.76);
      ctx.beginPath();ctx.moveTo(-.75,0);
      ctx.quadraticCurveTo(0,-.3*sweep,1.5*sweep-.75,0);
      ctx.quadraticCurveTo(0,.14*sweep,-.75,0);
      ctx.fillStyle=sign>0?'#f1fffd':col;ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawAilments(m,u,v,size,view) {
  const active=Object.entries(m.effects || {});
  const w=Math.max(22,Math.round(T*.52));
  let x=u-w*(active.length-1)/2;
  for (const [id,fx] of active) {
    const y=v-T*(m.boss?1.15:.73)-size/2-3;
    view.critical.push({x:x-w/2,y:y-size/2,w,h:size});
    rect(x-w/2,y-size/2,w,size,'#08091dee');
    icon(id+'Icon',x-5,y,size);
    type(fx.left,x+size*.32,y,ailments[id].color,11,'center');
    x+=w;
  }
}

function drawSkillFX(id,dx,dy,t) {
  const hue=PATHS[id].color;
  if (id==='berserker') {
    ctx.rotate(t*Math.PI*2);
    for (let i=0;i<3;i++) {
      ctx.rotate(Math.PI*2/3);
      ctx.lineWidth=.15*(1-t)+.04;
      ctx.strokeStyle=hue;
      ctx.beginPath();ctx.arc(0,0,.45+t,0,1.4);ctx.stroke();
    }
    return;
  }
  if (id==='ranger') {
    // The arrow leaves the bow when the string snaps back, then splinters.
    if (t<.3) return;
    const length=Math.hypot(dx,dy),fly=clamp((t-.3)/.32,0,1);
    const at=Math.min(.5,length)+(length-Math.min(.5,length))*fly;
    ctx.translate(0,-.08);
    ctx.rotate(Math.atan2(dy,dx));
    const box=(x,y,w,h,color)=>{ ctx.fillStyle=color; ctx.fillRect(x,y,w,h); };
    if (fly<1) {
      const tail=Math.min(1.1,at-.3);
      box(at-tail,-.05,tail-.3,.1,'#54ffe644');
      box(at-tail*.6,-.02,tail*.6-.2,.04,'#c8fff6aa');
      box(at-.5,-.03,.44,.06,'#f2fff9');
      for (const side of [-1,1]) box(at-.52,side*.06-.025,.14,.05,'#54ffe6');
      for (let i=0;i<4;i++) box(at-.1+i*.045,-.1+i*.026,.045,.2-i*.052,'#54ffe6');
    } else {
      const spread=(t-.62)/.38;
      ctx.translate(length,0);
      for (let i=0;i<8;i++) {
        ctx.rotate(Math.PI/4);
        box(.12+spread*.45,-.03,.2*(1-spread)+.04,.06,i%2?'#54ffe6':hue);
      }
    }
    return;
  }
  const fly=Math.min(1,t*2.5);
  if (id==='paladin') {
    ctx.translate(dx,dy);
    ctx.fillStyle='#ffdc8066';
    ctx.fillRect(-.26,-2.6,.52,3);
    ctx.fillStyle='#fff4bd';
    ctx.fillRect(-.055,-2.6,.11,3);
    ctx.fillRect(-.5,-.3,1,.11);
  } else {
    ctx.strokeStyle=hue;ctx.lineWidth=.085;
    ctx.beginPath();ctx.moveTo(dx*fly*.4,dy*fly*.4);ctx.lineTo(dx*fly,dy*fly);ctx.stroke();
    ctx.translate(dx*fly,dy*fly);
    if (id==='pyro' || id==='frost') {
      for (let i=0;i<8;i++) {
        ctx.rotate(Math.PI/4);
        diamond(0,(t-.4)*(id==='pyro'?2.2:1),.24,i%2?hue:'#fff');
      }
    }
  }
  ctx.drawImage(SPR[id+'Icon'].img,-.4,-.4,.8,.8);
}
