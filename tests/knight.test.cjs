'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {inflateSync}=require('node:zlib');
const vm=require('node:vm');

const root=join(__dirname,'..');
const sheets=new Map();
// Decode the bundled non-interlaced RGBA8 art with Node built-ins. The
// browser renderer only draws these images and never reads canvas pixels.
function sheet(name) {
  if(sheets.has(name))return sheets.get(name);
  const png=readFileSync(join(root,'assets/heroes/knight',name+'.png'));
  assert.deepEqual([...png.subarray(24,29)],[8,6,0,0,0]);
  const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
  const chunks=[];
  for(let i=8;i<png.length;){
    const n=png.readUInt32BE(i);
    if(png.toString('ascii',i+4,i+8)==='IDAT')chunks.push(png.subarray(i+8,i+8+n));
    i+=n+12;
  }
  const stream=inflateSync(Buffer.concat(chunks)),stride=width*4;
  assert.equal(stream.length,height*(stride+1));
  const data=Buffer.alloc(stride*height);
  for(let y=0;y<height;y++){
    const filter=stream[y*(stride+1)];
    assert.ok(filter<=4);
    for(let x=0;x<stride;x++){
      const i=y*stride+x;
      const a=x>=4?data[i-4]:0,b=y?data[i-stride]:0,c=x>=4&&y?data[i-stride-4]:0;
      const pa=Math.abs(b-c),pb=Math.abs(a-c),pc=Math.abs(a+b-2*c);
      const paeth=pa<=pb&&pa<=pc?a:pb<=pc?b:c;
      data[i]=stream[i+y+1]+[0,a,b,(a+b)>>1,paeth][filter];
    }
  }
  const result={width,height,data};
  sheets.set(name,result);
  return result;
}

function cell(name,size,col) {
  const {width,height,data}=sheet((size===96?'attack/':'')+name);
  assert.equal(width,size*(size===96?7:6));
  assert.equal(height,size*(name.endsWith('-masks')?4:1));
  const pixels=new Uint32Array(size*size);
  for(let y=0;y<height;y++)for(let x=0;x<size;x++){
    const rgba=data.readUInt32BE(4*(y*width+col*size+x));
    if(!(rgba&255))continue;
    assert.equal(rgba&255,255);
    const j=y%size*size+x;
    assert.equal(pixels[j],0,'mask planes overlap');
    pixels[j]=height===size?rgba:1+Math.floor(y/size);
  }
  return pixels;
}

function connected(pixels,n,label) {
  const remaining=new Set();
  pixels.forEach((v,i)=>{
    if(!v)return;
    assert.ok(i>=n&&i<n*(n-1)&&i%n>0&&i%n<n-1,label+' touches cell edge');
    remaining.add(i);
  });
  assert.ok(remaining.size,label+' empty');
  const queue=[remaining.values().next().value];
  remaining.delete(queue[0]);
  for(const i of queue)for(const j of [i-1,i+1,i-n,i+n])if(remaining.delete(j))queue.push(j);
  assert.equal(remaining.size,0,label+' disconnected pixels');
}

// Shoulder, grip and foot displacements are measured in 64px body space.
// The wide cells add a 16px margin on each side.
const normal=[
  [42,34,53,39,0,0,0,0], [42,33,53,38,0,0,0,0],
  [41,35,53,40,2,-2,0,0], [43,35,53,39,-4,0,5,-2],
  [42,33,53,38,0,0,-1,-3], [40,35,47,44,-1,0,2,-3]
];
const attacks=[
  [40,34,52,21,-2,0,1,0], [43,35,52,37], [43,35,50,23],
  [43,35,52,30], [43,35,51,44], [43,35,55,41], [40,34,42,40]
];
const directions=[-62,135,0,45,135,180,90];

for(const arm of [0,4])for(const wpn of [1,5]){
  test('Knight '+arm+'/'+wpn+' stays connected with whole boots, grip and blade in every pose',()=>{
    const names=['cape-'+arm+'-masks','back-arm-'+arm,'legs-'+arm,'torso-'+arm,
      'helmet-'+arm,'plume-masks','weapon-'+wpn,'front-arm-'+arm];
    const idle=names.map(name=>cell(name,64,0));
    for(const n of [64,96]){
      const poses=n===64?normal:attacks,pad=(n-64)/2;
      const at=(x,y)=>(y+pad)*n+x+pad;
      poses.forEach(([sx,sy,gx,gy,lx=-4,ly=0,rx=4,ry=0],column)=>{
        const label=n+'px, column '+column,body=new Uint32Array(n*n);
        const layers=names.map(name=>{
          const pixels=cell(name,n,column);
          connected(pixels,n,label+' '+name);
          pixels.forEach((v,i)=>{if(v)body[i]=v});
          return pixels;
        });
        connected(body,n,label);
        const [cape,back,legs,torso,helmet,,blade,front]=layers;
        assert.ok(Math.hypot(sx-42,sy-34)<=3);
        // Verify the shoulder itself against the idle artwork at this offset.
        for(let y=-2;y<=0;y++)for(let x=-1;x<=1;x++){
          const reference=idle[7][at(42+x,34+y)];
          if(reference)assert.equal(front[at(sx+x,sy+y)],reference,label+' shoulder');
        }
        assert.ok(front[at(sx,sy)] && front[at(gx,gy)] && blade[at(gx,gy)],label);
        for(const limb of [back,front])assert.ok(limb.some((v,i)=>v&&(torso[i]||helmet[i])),label);
        assert.ok(back.some((v,i)=>v&&i%n<pad+24&&body[i]===v),label);
        idle[2].forEach((v,i)=>{
          if(!v||(i>>6)<(arm?53:51))return;
          const x=i%64,y=i>>6,j=at(x+(x<33?lx:rx),y+(x<33?ly:ry));
          assert.equal(legs[j],v,label+' boot');
          if(y>=55)assert.equal(body[j],v,label+' visible foot');
        });
        if(n===64&&column>=2&&column<=4){
          const dy=gy-39;
          assert.equal(gx,53);
          assert.deepEqual(blade,idle[6].map((_,i)=>idle[6][i-dy*64]||0));
          for(let y=37;y<=41;y++)for(let x=50;x<=56;x++)
            assert.equal(front[at(x,y+dy)],idle[7][at(x,y)],label+' fingers');
          if(column===2)assert.equal(cape[at(23,40)],1,'cape glint at hip');
        }
        const angle=(n===96?directions[column]:column===5?19:0)*Math.PI/180;
        let reach=-Infinity,tip,count=0;
        blade.forEach((v,i)=>{
          if(!v)return;
          const d=(i%n-pad-gx)*Math.sin(angle)-(Math.floor(i/n)-pad-gy)*Math.cos(angle);
          if(d>reach+.001){reach=d;tip=i;count=1}
          else if(Math.abs(d-reach)<.001)count++;
        });
        assert.ok(Math.abs(reach-(wpn===5?36:22))<1,label+' length '+reach);
        assert.equal(count,1,label+' pointed tip');
        assert.equal(body[tip],blade[tip],label+' uncovered tip');
      });
    }
  });
}

function renderer(){
  const images=[],draws=[];
  class Image {
    set src(path){
      const data=readFileSync(join(root,path));
      this.naturalWidth=data.readUInt32BE(16);
      this.naturalHeight=data.readUInt32BE(20);
      images.push(this);
    }
  }
  const context=vm.createContext({
    Image,assert,draws,document:{createElement(){
      const pen={drawImage(...args){draws.push(args)},fillRect(){}};
      return {getContext:()=>pen};
    }}
  });
  const run=code=>vm.runInContext(code,context);
  run(`const soundOptions={reduced:false},profile={trials:{skin:'classic'}};
    const heroArt=p=>p.path||p.hero;
    const REGALIA={classic:{},daily:{colors:'Eet'}};
    const player={hero:'knight',arm:4,wpn:5},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    let DPR=1,T=48,state='play',heroStep=null,meleeEffect=null,facing=1;
    function scalePixelPose(s,size){return {...s,size}}
    function drawSprite(...args){draws.push(args)}`);
  for(const name of ['01-pixel-art','01-hero-art','01-path-art','09-knight-art','09-equipment-art'])
    run(readFileSync(join(root,'src/scripts',name+'.js'),'utf8'));
  return {run,images,draws};
}

test('only complete Knight outfits switch over, including after a cached legacy preview',()=>{
  const {run,images}=renderer();
  const legacy=run('outfitArt(player)');
  assert.ok(run('SPR[outfitArt(player)].rows'));
  const missing=images.pop(),width=missing.naturalWidth;
  images.forEach(image=>image.onload());
  missing.naturalWidth=1;
  missing.onload();
  assert.equal(run('outfitArt(player)'),legacy);
  missing.naturalWidth=width;
  missing.onload();
  assert.notEqual(run('outfitArt(player)'),legacy);
  run(`
    for(const hero of ['knight','rogue','mage'])for(let arm=0;arm<5;arm++)for(let wpn=1;wpn<=5;wpn++){
      const p={hero,arm,wpn};
      const supported=hero==='knight'&&(arm===0||arm===4)&&(wpn===1||wpn===5);
      for(const swing of [false,true]){
        const s=SPR[outfitArt(p,swing)];
        assert.equal(s.img.width,supported?(swing?96:64):32);
        assert.equal(!!s.rows,!supported);
      }
    }
    for(const path of ['paladin','berserker']){
      const p={...player,path};
      assert.ok(SPR[outfitArt(p)].rows);
      assert.ok(SPR[outfitArt(p,true)].rows);
    }
    const key=outfitArt(player);
    assert.notEqual(key,outfitArt(player,false,'daily'));
    const before=draws.length;
    assert.equal(outfitArt(player),key);
    assert.equal(draws.length,before);
    const raw=SPR[key],scaled=scaleKnight(raw,69);
    assert.equal(scaleKnight(raw,69),scaled);
    assert.notEqual(scaleKnight(raw,71),scaled);
    assert.equal(scaleKnight(raw,64),raw);
  `);
});

test('eight melee directions use one registered sprite, then return to idle at 245 ms',()=>{
  const {run,images}=renderer();
  images.forEach(image=>image.onload());
  run(`
    for(const [x,y,col] of [[1,0,6],[-1,0,6],[0,-1,2],[0,1,5],
      [1,-1,3],[-1,-1,3],[1,1,4],[-1,1,4]]){
      meleeEffect={start:1000,x,y,tier:5};
      for(const [ms,want] of [[20,0],[120,col],[200,col===6?1:col]]){
        draws.length=0;
        drawEquippedHero(1000+ms);
        const calls=draws.filter(a=>a[1]===player);
        assert.equal(calls.length,1);
        const [[pose,,scale,,flip]]=calls;
        assert.equal(scale,1.44);
        assert.equal(pose.column,want);
        assert.equal(pose.img.width,96);
        assert.equal(flip,x<0);
      }
      drawEquippedHero(1245);
      assert.equal(meleeEffect,null);
      assert.equal(draws.at(-1)[0].column,0);
    }
    player.flash=.5;
    drawEquippedHero(1300);
    assert.equal(draws.at(-1)[0].column,5);
    soundOptions.reduced=true;
    meleeEffect={start:1000,x:-1,y:1,tier:5};
    heroStep={start:1000,duration:200};
    drawEquippedHero(1100);
    assert.equal(meleeEffect,null);
    assert.equal(draws.at(-1)[0].column,0);
    assert.equal(draws.at(-1)[0].img.width,64);
  `);
});
