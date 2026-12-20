'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

// Drive the sequencer with a fake clock and inspect its scheduled events.
function audio(storage) {
  const scope=vm.createContext({assert,localStorage:storage,window:{},document:{hidden:false},
    heroHall:{open:false},setTimeout:fn=>fn(),clamp:(n,a,b)=>Math.max(a,Math.min(b,n))});
  const run=src=>vm.runInContext(src,scope);
  for (const file of ['02-game-data','02-regions','02-town','02-beyond','03-score','03-synth','03-audio-and-effects']) {
    run(readFileSync(join(__dirname,'../src/scripts',file+'.js'),'utf8'));
  }
  run(`
    const events=[];
    const gain={setValueAtTime(){},setTargetAtTime(){}};
    const bus={gain,connect(){},disconnect(){}};
    const engine={context:{state:'running',currentTime:0,createGain:()=>bus},
      master:bus,music:bus,effects:bus,scoreInput:bus,
      tone:(...args)=>events.push(args),noise:(...args)=>events.push(args)};
    Math.random=()=>{throw Error('audio consumed game randomness')};
    monsters=[];
  `);
  return run;
}

test('all 13 scores have complete bars, valid pitches and a repeatable loop',()=>{
  audio()(`
    assert.equal(Object.keys(SCORE).length,13);
    for(const song of Object.values(SCORE)){
      for (const bar of song.bars) {
        assert.equal(bar.line.length,song.pulse.length);
        assert.equal(bar.chord.length,5);
        for(const n of bar.line) assert.ok(n==='.' || melodyNotes[n]);
      }
      const n=song.bars.length*song.pulse.length;
      events.length=0;
      for(let i=0;i<n;i++) scoreStep(engine,bus,song,i,i*30/song.tempo);
      assert.ok(events.length>n);
      for(const [out,t,hz,span,amp] of events){
        assert.ok(out===bus && t>=0 && hz>0 && span>0 && amp>0);
      }
      events.length=0;
      scoreStep(engine,bus,song,0,0);
      const first=events.splice(0);
      scoreStep(engine,bus,song,n,0);
      assert.deepEqual(events,first);
    }
  `);
});

test('the score follows exploration, discovery, retreat, victory and the Hall',()=>{
  audio()(`
    assert.equal(gameTrack(),'hall');
    state='play';
    for (const [level,key] of [[1,'keep'],[4,'grove'],[7,'vaults'],[10,'throne'],
      [11,'bells'],[14,'brass'],[17,'orchard'],[20,'stars'],[23,'sun']]){
      depth=level;
      assert.equal(gameTrack(),key);
    }
    depth=9;
    vis=new Uint8Array(W*H);
    const boss={type:'drake',boss:true,aware:0,x:3,y:4};
    monsters=[boss];
    assert.equal(gameTrack(),'vaults');
    boss.introduced=true;
    vis[idx(3,4)]=1;
    assert.equal(gameTrack(),'guardian');
    vis.fill(0);
    assert.equal(gameTrack(),'vaults');
    depth=25;boss.type='eclipse';boss.aware=20;assert.equal(gameTrack(),'eclipse');
    depth=10;boss.type='lich';boss.aware=20;
    assert.equal(gameTrack(),'lich');
    monsters=[];
    assert.equal(gameTrack(),'throne');
    state='win';
    assert.equal(gameTrack(),null);
    state='dead';
    assert.equal(gameTrack(),null);
    heroHall.open=true;
    assert.equal(gameTrack(),'hall');
  `);
});

test('clock gaps skip the backlog and previews, mute and effects stay independent',()=>{
  audio()(`
    synth=engine;
    updateScore();
    assert.equal(currentTrack.key,'hall');
    const count=events.length;
    updateScore();
    assert.equal(events.length,count);
    engine.context.currentTime=300;
    updateScore();
    assert.equal(currentTrack.step,2);
    previewTrack='lich';
    updateScore();
    assert.equal(currentTrack.key,'lich');
    soundOptions.music=0;
    updateScore();
    assert.equal(currentTrack,null);
    events.length=0;
    sfx('hit');
    const hits=events.length;
    assert.ok(hits>0);
    sfx('hit');
    assert.equal(events.length,hits);
    soundOptions.effects=0;
    sfx('pick');
    assert.equal(events.length,hits);
    soundOptions.music=25;
    previewTrack=null;
    updateScore();
    assert.equal(currentTrack.key,'hall');
    setMuted(true);
    updateScore();
    assert.equal(currentTrack,null);
    soundOptions.effects=55;
    events.length=0;
    sfx('level');
    assert.equal(events.length,0);
  `);
});

test('audio tolerates absent browser APIs and corrupt or out-of-range preferences',()=>{
  let prefs='{';
  const store={getItem:key=>key==='emberfall_settings_v1'?prefs:null,setItem:(k,s)=>{prefs=s}};
  const run=audio(store);
  run(`
    assert.equal(soundOptions.music,24);
    unlockAudio();updateScore();sfx('step');
    assert.equal(synth,null);
    soundOptions.effects=33;soundOptions.reduced=true;
    setMuted(true);
  `);
  audio(store)(`assert.ok(muted && soundOptions.reduced && soundOptions.effects===33)`);
  prefs='{"music":-8,"effects":101,"quiet":"yes"}';
  audio(store)(`assert.equal(soundOptions.music,0);assert.equal(soundOptions.effects,100);assert.equal(muted,false)`);
});

test('each specialization schedules a distinct power cue without consuming game randomness',()=>{
  audio()(`
    const cues=new Set();
    for (const path of ['paladin','berserker','assassin','ranger','pyro','frost']) {
      events.length=0;
      assert.ok(playCue(engine,path,0));
      assert.ok(events.length>0);
      cues.add(JSON.stringify(events));
    }
    assert.equal(cues.size,6);
  `);
});

test('swords, daggers and staffs have distinct melee cues',()=>{
  audio()(`
    const cues=new Set();
    for (const style of ['sword','dagger','staff']) {
      events.length=0;
      assert.ok(playCue(engine,style,0));
      cues.add(JSON.stringify(events));
    }
    assert.equal(cues.size,3);
  `);
});

test('tempering and socketing play distinct workshop sounds',()=>{
  audio()(`
    assert.ok(playCue(engine,'hammer',0));
    assert.ok(events.length);
    const hammer=JSON.stringify(events);
    events.length=0;
    assert.ok(playCue(engine,'socket',0));
    assert.ok(events.length);
    assert.notEqual(JSON.stringify(events),hammer);
  `);
});

test('shrines and mimics have distinct encounter cues',()=>{
  audio()(`
    const cues=new Set();
    for (const kind of ['curse','blessing','mimic']) {
      events.length=0;
      assert.ok(playCue(engine,kind,0));assert.ok(events.length);
      cues.add(JSON.stringify(events));
    }
    assert.equal(cues.size,3);
  `);
});

test('the two bells under the Grove resolve with a third note at home',()=>{
  audio()(`
    for(const [cue,notes] of [['twoBells',[392,494]],['homeBells',[392,494,587]]]){
      playCue(engine,cue,0);
      const bells=events.splice(0).filter((_,i)=>i%2===0);
      assert.deepEqual(bells.map(e=>e[2]),notes);
      assert.deepEqual(bells.map(e=>e[1]),notes.map((_,i)=>i*.56));
    }
  `);
});
