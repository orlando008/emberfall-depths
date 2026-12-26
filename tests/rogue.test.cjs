'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {inflateSync}=require('node:zlib');
const vm=require('node:vm');

const root=join(__dirname,'..');
// Decode an RGBA8 atlas with Node built-ins.
function decode(name) {
  const png=readFileSync(join(root,'assets/heroes/rogue',name+'.png')),chunks=[];
  assert.deepEqual([...png.subarray(24,29)],[8,6,0,0,0]);
  const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
  for(let i=8;i<png.length;){
    const n=png.readUInt32BE(i);
    if(png.toString('ascii',i+4,i+8)==='IDAT')chunks.push(png.subarray(i+8,i+8+n));
    i+=n+12;
  }
  const raw=inflateSync(Buffer.concat(chunks)),stride=width*4,data=Buffer.alloc(stride*height);
  for(let y=0;y<height;y++)for(let x=0;x<stride;x++){
    const i=y*stride+x,a=x>=4?data[i-4]:0,b=y?data[i-stride]:0,c=x>=4&&y?data[i-stride-4]:0;
    const pa=Math.abs(b-c),pb=Math.abs(a-c),pc=Math.abs(a+b-2*c);
    data[i]=raw[i+y+1]+[0,a,b,(a+b)>>1,pa<=pb&&pa<=pc?a:pb<=pc?b:c][raw[y*(stride+1)]];
  }
  return {width,height,data};
}
function renderer() {
  const images=[],draws=[];
  class Image { set src(path){
    const data=readFileSync(join(root,path));
    Object.assign(this,{path,naturalWidth:data.readUInt32BE(16),naturalHeight:data.readUInt32BE(20)});
    images.push(this);
  } }
  const context=vm.createContext({Image,assert,draws,document:{createElement(){
    const pen={drawImage(...a){draws.push(a)},fillRect(){}};
    return {getContext:()=>pen};
  }}});
  const run=code=>vm.runInContext(code,context);
  run(`const soundOptions={reduced:false},profile={trials:{skin:'classic'}};
    const heroArt=p=>p.path||p.hero,REGALIA={classic:{},daily:{colors:'Eet'}};
    const player={hero:'rogue',arm:1,wpn:2},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    let powerEffect=null,DPR=1,T=48,state='play',heroStep=null,meleeEffect=null,facing=1;
    function scalePixelPose(s,size){return {...s,size}}
    function drawSprite(...args){draws.push(args)}`);
  for(const name of ['01-pixel-art','01-hero-art','01-path-art','09-knight-art','09-rogue-art','09-equipment-art'])
    run(readFileSync(join(root,'src/scripts',name+'.js'),'utf8'));
  return {run,images:images.filter(i=>i.path.includes('/rogue/')),draws};
}

test('every Rogue pose is whole, clear of its cell edge and wearing the right parts',()=>{
  const {run}=renderer();
  for(const [kind,n,columns] of [['normal',64,6],['attack',96,12]]){
    const sheets=Object.fromEntries(['','assassin','ranger'].map(id=>{
      const sheet=decode((id?id+'-':'')+kind);
      sheet.rows=run(`rogueRows('${id}')`);
      assert.equal(sheet.width,n*columns);assert.equal(sheet.height,n*sheet.rows.length);
      return [id,sheet];
    }));
    for(const id of ['rogue','assassin','ranger'])for(const loose of id==='ranger'&&n===96?[false,true]:[false])
    for(let column=0;column<columns;column++)for(let arm=0;arm<5;arm++)for(let wpn=0;wpn<=5;wpn++){
      if(column>6 && id!=='ranger')continue;
      const label=[id,kind,column,arm,wpn].join('/'),body=new Set();
      for(const name of run(`rogueLayers('${id}',${arm},${wpn},${kind==='attack'?column:null},${loose})`)){
        const [part,path='']=name.split('/').reverse(),{rows,width,data}=sheets[path],row=rows.indexOf(part);
        assert.ok(row>=0,name);
        let count=0;
        for(let y=0;y<n;y++)for(let x=0;x<n;x++){
          const alpha=data[4*((row*n+y)*width+column*n+x)+3];
          if(!alpha)continue;
          assert.equal(alpha,255);
          assert.ok(x>0&&y>0&&x<n-1&&y<n-1,label+' '+name+' touches the edge');
          body.add(y*n+x);count++;
        }
        // A cloth may leave its brightest or darkest tones unused.
        assert.ok(count || /^(cape|skirt|hood)-\d$/.test(part),label+' '+name+' is empty');
      }
      const seen=[body.values().next().value];
      body.delete(seen[0]);
      for(const i of seen)for(const j of [i-1,i+1,i-n,i+n])if(body.delete(j))seen.push(j);
      assert.equal(body.size,0,label+' has loose pixels');
    }
  }
});

test('the Rogue waits for both atlases, dyes only cloth and strikes with the shared timer',()=>{
  const {run,images,draws}=renderer();
  assert.equal(images.length,6);
  assert.ok(run('SPR[outfitArt(player)].rows'));
  images[0].onload();
  assert.ok(run('SPR[outfitArt(player)].rows'));
  images[1].onload();
  run("globalThis.plain=outfitArt({...player,path:'ranger'})");
  images.slice(2).forEach(i=>i.onload());
  run("assert.notEqual(outfitArt({...player,path:'ranger'}),plain)");
  run(`
    const key=outfitArt(player);
    assert.ok(SPR[key].rogue && SPR[key].knight);
    for(const path of ['assassin','ranger'])assert.notEqual(outfitArt({...player,path}),key);
    assert.notEqual(outfitArt(player,false,'daily'),key);
    assert.ok(!SPR[outfitArt({...player,hero:'mage'})].rogue);
    for(const [x,y,col] of [[1,0,6],[-1,0,6],[0,-1,2],[0,1,5],[1,-1,3],[-1,1,4]]){
      meleeEffect={start:1000,x,y,tier:2};
      for(const [ms,want] of [[20,0],[120,col],[200,col===6?1:col]]){
        draws.length=0;drawEquippedHero(1000+ms);
        const [pose,,,,flip]=draws.find(a=>a[1]===player);
        assert.equal(pose.column,want);assert.equal(flip,x<0);
      }
    }
    // Powers lunge, and the Ranger aims at the target before loosing.
    meleeEffect=null;
    for(const [path,tx,ty,early,late] of [[undefined,1,0,0,1],['assassin',0,-1,0,2],['ranger',4,0,7,7],['ranger',-3,-3,8,8],['ranger',0,4,11,11]]){
      player.path=path;powerEffect={start:3000,hero:'rogue',path,x:0,y:0,tx,ty};
      for(const [ms,want] of [[20,early],[330,late]]){
        draws.length=0;drawEquippedHero(3000+ms);
        const [pose,,,,flip]=draws.find(a=>a[1]===player);
        assert.equal(pose.column,want);assert.equal(flip,tx<0);
      }
    }
    powerEffect=null;player.path=undefined;player.flash=.5;draws.length=0;
    drawEquippedHero(2000);
    assert.equal(draws.find(a=>a[1]===player)[0].column,5);
  `);
});

test('the story cast fills its atlas and replaces the small stand-ins',()=>{
  const {run,draws}=renderer();
  const png=readFileSync(join(root,'assets/cast.png'));
  assert.equal(png.readUInt32BE(16),320);assert.equal(png.readUInt32BE(20),64);
  run('globalThis.crest=sprite');
  run(readFileSync(join(root,'src/scripts/09-encounter-art.js'),'utf8').replace(/^function [\s\S]*$/m,''));
  for(const name of ['mara','bram','copper','rescue'])assert.ok(run('SPR.'+name));
  run('cast.onload()');
  assert.deepEqual(draws.slice(-5).map(a=>a[1]),[0,64,128,192,256]);
});

test('the enemy atlas has a full row for every common enemy',()=>{
  const {run,draws}=renderer();
  const png=readFileSync(join(root,'assets/enemies.png'));
  run('globalThis.crest=sprite;globalThis.scalePixelPose=(pose,size)=>({...pose,size})');
  run(readFileSync(join(root,'src/scripts/09-enemy-art.js'),'utf8'));
  assert.equal(png.readUInt32BE(16),288);
  assert.equal(png.readUInt32BE(20),96*run('ENEMY_ROWS.length'));
  run(`
    assert.equal(enemyPose({type:'orc'},40,0),null);
    enemySheet.naturalWidth=288;enemySheet.naturalHeight=96*ENEMY_ROWS.length;enemySheet.onload();
    for(const type of ENEMY_ROWS){
      assert.ok(MON_SPR[type].img && ENEMY_SIZE[type],type);
      assert.equal(enemyFrames[type].length,FLAPS[type]?3:2);
    }
    soundOptions.reduced=false;player.x=3;
    const orc={type:'orc',x:player.x+1,ph:0,bt:0},frames=enemyFrames.orc;
    assert.equal(enemyPose(orc,64/DPR,0),frames[0]);
    assert.equal(enemyPose({...orc,bt:.5},64/DPR,0),frames[1]);
    assert.equal(enemyPose({...orc,cast:{}},64/DPR,0),frames[1]);
    assert.equal(enemyPose({...orc,type:'bat',ph:4},64/DPR,0),enemyFrames.bat[2]);
    assert.equal(enemyPose(orc,50/DPR,0).size,75);
    // Turned toward the hero, and unchanged while directly above or below.
    assert.equal(facesLeft(orc),true);
    orc.x=player.x;assert.equal(facesLeft(orc),true);
    orc.x=player.x-1;assert.equal(facesLeft(orc),false);
    soundOptions.reduced=true;
    assert.equal(enemyPose({...orc,type:'bat',ph:4,bt:1},64/DPR,0),enemyFrames.bat[0]);
  `);
});
