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
  if (hero==='knight') {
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
