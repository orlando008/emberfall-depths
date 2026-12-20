'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {compileFunction}=require('node:vm');

// Run the shipped scripts in a fresh scope, without a browser or level generator.
const code=['02-game-data','05-visibility-and-pathing'].map(name=>
  readFileSync(join(__dirname,'../src/scripts',name+'.js'),'utf8')).join('\n');
const fixture=compileFunction(code+`
  const hazards=new Set();
  function spotRegionFeatures() {}
  map=new Uint8Array(W*H);
  vis=new Uint8Array(W*H);
  seen=new Uint8Array(W*H);
  player={x:0,y:0};
  items=[];
  return {W,H,FLOOR,WALL,DOOR,CRACKED_WALL,CHEST,BARREL,idx,player,items,map,seen,vis,
    computeFOV,computeDist,findPath,hazards,get dist(){return dist}};
`);

// The previous implementation deliberately adds each half-step in world
// coordinates. Replacing that addition with multiplication changes some rays.
function referenceSight({W,H,map,player,WALL,CRACKED_WALL,DOOR}){
  const expected=new Uint8Array(W*H);
  for(let a=0;a<720;a++){
    const angle=a*Math.PI/360,dx=Math.cos(angle)*.5,dy=Math.sin(angle)*.5;
    let x=player.x+.5,y=player.y+.5;
    for(let i=0;i<16;i++){
      const u=Math.floor(x),v=Math.floor(y);
      if(u<0 || v<0 || u>=W || v>=H)break;
      const k=v*W+u;
      expected[k]=1;
      if(map[k]===WALL || map[k]===CRACKED_WALL || map[k]===DOOR)break;
      x+=dx;y+=dy;
    }
  }
  return expected;
}

test('visibility matches all 720 rays from every origin on open and obstructed floors',()=>{
  const game=fixture();
  const {map,seen,vis,player,W,WALL,CRACKED_WALL,DOOR}=game;
  let seed=913;
  for(const obstructed of [false,true]){
    if(obstructed)for(let i=0;i<map.length;i++){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      map[i]=[WALL,CRACKED_WALL,DOOR][seed>>>28] || 0;
    }
    for(let i=0;i<map.length;i++){
      player.x=i%W;player.y=Math.floor(i/W);
      seen.fill(0);
      game.computeFOV();
      assert.deepEqual(vis,referenceSight(game),'origin '+i);
      assert.deepEqual(seen,vis);
    }
  }
});

test('stationary actors notice newly visible items and in-place terrain changes',()=>{
  const g=fixture();
  const {player,map,items,idx,FLOOR,WALL,DOOR,CHEST,BARREL,CRACKED_WALL}=g;
  map.fill(WALL);
  player.x=3;player.y=4;
  const start=idx(3,4),blocker=idx(4,4),target=idx(5,4);
  map[start]=map[target]=FLOOR;
  for(const tile of [DOOR,CHEST,BARREL,CRACKED_WALL]){
    map[blocker]=tile;
    g.computeFOV();g.computeDist();
    assert.equal(g.dist[target],-1);
    assert.deepEqual(g.findPath(5,4),[]);
    map[blocker]=FLOOR;
    g.computeFOV();g.computeDist();
    assert.equal(g.dist[target],2);
    assert.deepEqual(g.findPath(5,4),[blocker,target]);
  }
  items.push({x:5,y:4,seen:false});
  g.computeFOV();g.computeDist();
  assert.equal(items[0].seen,true);
});

test('routes keep their tie order and survive further searches using the shared queue',()=>{
  const g=fixture();
  const {idx,player,seen,map,WALL}=g;
  seen.fill(1);player.x=3;player.y=3;
  map[idx(4,3)]=WALL;
  map[idx(4,1)]=WALL; // Exclude a second, equally short detour above the hazard.
  const upper=g.findPath(5,3);
  g.computeDist();
  assert.equal(g.dist[idx(5,3)],4);
  g.hazards.add(idx(4,2));
  assert.deepEqual(g.findPath(5,3),[idx(3,4),idx(4,4),idx(5,4),idx(5,3)]);
  assert.deepEqual(g.findPath(4,2),[idx(3,2),idx(4,2)]);
  assert.deepEqual(upper,[idx(3,2),idx(4,2),idx(5,2),idx(5,3)]);
  player.x=5;g.computeDist();
  assert.equal(g.dist[idx(3,3)],4);
  assert.equal(g.dist[idx(5,3)],0);
});
