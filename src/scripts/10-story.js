'use strict';

// The stage is painted once. Only the foreground actors, sky and motes move.
let chapterStage;
function paintChapter(d) {
  const base=cnv(360,144),g=base.getContext('2d'),random=rng(3100+d);
  const tint={
    11:['#10203d','#1d6482','#69e9fb','#17506b','#102843'],
    14:['#43172b','#9b3228','#ffbd59','#762634','#3d1b29'],
    17:['#2a1744','#923d76','#ffb3ba','#6b315c','#392242'],
    20:['#090d33','#303291','#7ce4fa','#292466','#17133c'],
    23:['#2b111e','#ae3428','#ffcb65','#75202c','#381226'],
    25:['#774673','#ff8561','#fff2a2','#b05250','#613051']
  }[d];
  const [sky,haze,light,far,near]=tint,ink='#090a1a';
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
  function disk(x,y,r,c) {
    for(let j=-r;j<=r;j++){
      const a=Math.floor(Math.sqrt(r*r-j*j));
      box(x-a,y+j,2*a+1,1,c);
    }
  }
  const gradient=g.createLinearGradient(0,0,0,115);
  gradient.addColorStop(0,sky);gradient.addColorStop(.65,haze);gradient.addColorStop(1,light);
  box(0,0,360,144,gradient);
  for(let i=0;i<200;i++)box(random(360),random(82),1,1,i%5?'#fff8cd85':light);
  const sun=d===25?209:189,sy=d===25?76:52,r=d===23?40:28;
  const halo=g.createRadialGradient(sun,sy,3,sun,sy,87);
  halo.addColorStop(0,light+'e0');halo.addColorStop(1,light+'00');
  box(85,0,209,144,halo);
  disk(sun,sy,r,light);disk(sun,sy,r-2,'#fffbe1');
  if(d!==25)disk(sun+(d===23?0:7),sy-(d===23?0:6),r-4,d===23?ink:haze);
  for(let i=0;i<35;i++)box(random(344),random(70)+20,random(42)+2,random(3)+1,sky+'3d');
  for(let i=0;i<2;i++)for(let x=0;x<360;x++){
    const y=Math.floor(91+i*12-Math.abs(x-180)*.16+Math.sin(x/14+i*7)*7+Math.sin(x/4)*2+random(3));
    box(x,y,1,145-y,i?near:far);
  }
  const tower=(x,y,w,c)=>{
    box(x-w,y,w*2,125-y,c);box(x-w-2,y,4+2*w,3,ink);
    for(let i=0;i<w*2;i++)box(x-(i>>1),y-w*2+i,i+1,1,i%6?c:ink);
    box(x,y-w*2-6,1,9,c);
    for(let j=y+6;j<112;j+=10)for(let u=x-w+3;u<x+w-1;u+=5)if(random(3))box(u,j,2,4,light);
  };
  if(d===11 || d===25) {
    for(let i=0;i<12;i++)tower(random(351),82+random(20),4+random(7),near);
    tower(76,52,14,near);tower(281,62,11,near);
    if(d===11){
      box(0,101,360,43,'#12415f');
      for(let i=0;i<400;i++)box(random(360),102+random(35),2+random(16),1,i%4?'#227e9d':'#8de9dc');
      for(const x of [44,115,248,313]){
        box(x,0,2,41,ink);
        for(let i=0;i<19;i++){
          const w=5+Math.floor(i*i/41);
          box(x-w,34+i,2*w+1,1,ink);box(x+w-2,34+i,2,1,'#b26742');
        }
        box(x-15,52,31,3,ink);box(x-14,54,29,1,'#fab563');disk(x,58,3,ink);
      }
    }
  } else if(d===14) {
    for(let x=9;x<360;x+=23){
      const y=42+random(55);box(x,y,11,119-y,near);box(x-2,y,15,4,ink);
      box(x,y+6,9,2,light);
      for(let i=0;i<6;i++)disk(x+4+i*3,y-5-i*5,4+i,sky+'78');
    }
    for(const x of [52,283]){
      disk(x,85,30,ink);disk(x,85,25,haze);disk(x,85,21,near);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        box(x+30*Math.cos(a)-4,81+30*Math.sin(a),8,8,ink);
        for(let k=0;k<23;k++)box(x+k*Math.cos(a),85+k*Math.sin(a),2,2,ink);
      }
    }
  } else if(d===17) {
    for(const side of [-1,1]){
      for(let j=0;j<100;j++){
        const x=180+side*(140-j*.3+12*Math.sin(j/12));
        box(x,120-j,15,2,ink);
        if(j>55)box(x+side*(54-j),120-j,30,3,ink);
      }
      for(let i=0;i<180;i++){
        const x=180+side*(54+random(117)),y=12+random(29);
        disk(x,y,4+random(11),[near,far,'#bd5582'][i%3]);
        if(i%3===0)box(x,y,4,2,light);
      }
    }
  } else if(d===20) {
    for(const x of [9,58,263,312]){
      box(x,0,40,124,ink);
      for(let y=3;y<119;y+=16){
        for(let i=2;i<37;i+=4)box(x+i,y+random(4),3,11,pickBinding(random));
        box(x,y+13,40,2,'#a07c60');
      }
    }
    for(let i=0;i<6;i++){
      const x=123+i*23,y=26+Math.round(Math.sin(i*2)*19);
      disk(x,y,3,light);disk(x,y,2,'#fffbe2');
    }
  } else {
    for(let j=0;j<17;j++){
      const x=j*22,y=55+random(50);
      box(x,y,12,122-y,near);box(x,y,12,2,light);
    }
    for(let i=0;i<32;i++)box(148-i,91+i,82+2*i,1,i%5?near:light);
  }
  // Foreground arch, rim-lit stone walkway and torches.
  for(let i=0;i<360;i++) {
    const a=Math.abs(i-180)/180;
    box(i,0,1,Math.floor(3+31*a**6+random(3)),ink);
  }
  for(const x of [0,337]){
    box(x,0,23,126,ink);
    for(let y=19;y<123;y+=17)box(x,y,23,1,near);
    box(x-4,31,31,6,ink);box(x-3,110,29,13,ink);
  }
  box(0,122,360,22,ink);
  for(let x=0;x<360;x+=18){
    box(x,122,17,9,near);box(x,122,17,1,light);box(x+random(12),125,6,2,far);
    box(x-8,132,17,6,near);
  }
  return {base,light};
}
function drawChapter(now) {
  const stage=chapterStage;
  if(!stage || !stage.canvas.isConnected)return;
  const {base,canvas,light}=stage,g=canvas.getContext('2d');
  const t=soundOptions.reduced?0:now/1000;
  g.imageSmoothingEnabled=false;g.drawImage(base,0,0);
  for(let i=0;i<48;i++){
    const x=Math.floor((i*73+t*9)%360),y=Math.floor((i*37+125-(t*11)%125)%125);
    g.fillStyle=i%3?light:'#fff';g.fillRect(x,depth===17?125-y:y,i%4?1:2,1);
  }
  const draw=(key,x,y,size,flip=false)=>{
    g.save();g.translate(x,Math.round(y));if(flip)g.scale(-1,1);
    g.drawImage(SPR[key].img,-size/2,-size,size,size);g.restore();
  };
  const bob=Math.round(Math.sin(t*2)*3);
  if(depth!==25){
    g.globalAlpha=depth===23?1:.68;
    draw(realm().guardian,189,depth===23?99+bob:103+bob,depth===23?86:60);
    g.globalAlpha=1;
  }
  draw(outfitArt(player),95,125,44);
  const speaker=CHAPTERS[depth].lines[player.storyPage][0];
  const other=speaker==='Copper'?'merchant':speaker==='The Lich'?'lich':speaker==='Eclipse King'?'eclipse':'rescue';
  if(other!=='eclipse')draw(other,267,other==='lich'?117+bob:125,42,true);
  draw(depth===25?'dawn':'amulet',133,96+bob,20);
  if(player.companion)draw(player.companion,65,player.companion==='fox'?124:92+bob,22);
}
function showChapter(body) {
  const scene=CHAPTERS[depth],i=player.storyPage,[who,words]=scene.lines[i];
  const last=i===scene.lines.length-1,won=state==='win';
  if(chapterStage?.depth!==depth) chapterStage={...paintChapter(depth),canvas:cnv(360,144),depth};
  const {canvas,light}=chapterStage;
  dialog.style.setProperty('--chapter',light);
  canvas.setAttribute('aria-hidden','true');
  const caption=el('div','caption');
  caption.setAttribute('aria-live','polite');
  const title=el('h2','',scene.title);title.id='menuTitle';
  caption.append(el('small','',(won?'Epilogue':realm().name+' · '+depth)+'   /   '+(i+1)+' of '+scene.lines.length),
    title,el('h3','',who),el('p','',words));
  const foot=el('footer');
  const next=control(last?(won?'Run summary':'Explore'):'Continue','primary',()=>advanceChapter());
  foot.append(control('Skip scene','',()=>advanceChapter(true)),next);
  body.append(canvas,caption);
  dialog.append(body,foot);
}
