'use strict';
// ================= FOV & pathing =================
// Rays share most of their cells. Store the distinct paths in a prefix
// tree once, then skip a whole branch when the first blocker is reached.
const sightSteps=16;
function buildSightPaths() {
  const root=new Map(), boundary=[], cells=[];
  for(let a=0;a<720;a++){
    const angle=a*Math.PI/360, dx=Math.cos(angle)*.5, dy=Math.sin(angle)*.5;
    // Some half-steps land right on a grid line. Floating-point rounding
    // can depend on the origin, so trace those headings in world space.
    if(a%60===0){boundary.push({dx,dy});continue;}
    let x=.5,y=.5,previous=0,branch=root;
    for(let i=1;i<sightSteps;i++){
      x+=dx;y+=dy;
      const tx=Math.floor(x),ty=Math.floor(y),offset=idx(tx,ty);
      if(offset===previous)continue;
      if(!branch.has(offset))branch.set(offset,{tx,ty,children:new Map()});
      previous=offset;
      branch=branch.get(offset).children;
    }
  }
  // Depth-first order keeps the hot loop iterative. 'end' is the first
  // index outside this cell's subtree.
  function flatten(branch){
    for(const {tx,ty,children} of branch.values()){
      const cell={tx,ty,end:0};
      cells.push(cell);
      flatten(children);
      cell.end=cells.length;
    }
  }
  flatten(root);
  return {cells,boundary};
}
const sightPaths=buildSightPaths();
function revealCell(x,y){
  if(!inb(x,y))return false;
  const k=idx(x,y);
  vis[k]=seen[k]=1;
  return !wallTile(map[k]) && map[k]!==DOOR;
}
let sightVersion=0;
function computeFOV() {
  sightVersion++;
  vis.fill(0);
  const px=player.x,py=player.y;
  if(revealCell(px,py)){
    const {cells,boundary}=sightPaths;
    for(let i=0;i<cells.length;){
      const cell=cells[i];
      i=revealCell(px+cell.tx,py+cell.ty)?i+1:cell.end;
    }
    for(const {dx,dy} of boundary){
      let x=px+.5,y=py+.5;
      for(let i=1;i<sightSteps;i++){
        x+=dx;y+=dy;
        if(!revealCell(Math.floor(x),Math.floor(y)))break;
      }
    }
  }
  for (const it of items) if (vis[idx(it.x, it.y)]) it.seen = true;
  spotRegionFeatures();
}

// Both breadth-first searches are synchronous. Each tile enters the
// queue at most once, and the returned route owns its own storage.
const searchQueue=new Uint16Array(W*H), prevStep=new Int16Array(W*H);
// Waiting or attacking usually leaves the distance field intact. A door,
// barrel or chest can change in place, so compare the actual tile values.
const distanceTiles=new Uint8Array(W*H);
function sameTerrain() {
  for(let i=0;i<distanceTiles.length;i++)if(distanceTiles[i]!==map[i])return false;
  return true;
}
function computeDist() {
  const s=idx(player.x,player.y);
  if(dist && dist[s]===0 && sameTerrain())return;
  distanceTiles.set(map);
  if(!dist)dist=new Int16Array(W*H);
  dist.fill(-1);
  dist[s]=0;
  const q=searchQueue; q[0]=s; let h=0,tail=1;
  while (h < tail) {
    const c = q[h++], x = c % W, y = (c / W) | 0;
    if (dist[c] >= 30) continue;
    for (let d=0;d<DIRS.length;d++) {
      const dx=DIRS[d][0],dy=DIRS[d][1];
      const n = idx(x + dx, y + dy);
      if (!inb(x + dx, y + dy) || dist[n] !== -1 || !canStep(x, y, dx, dy)) continue;
      dist[n] = dist[c] + 1; q[tail++]=n;
    }
  }
}
function findPath(tx, ty) {
  const prev = prevStep.fill(-1), s = idx(player.x, player.y), t = idx(tx, ty);
  if(t===s || !inb(tx,ty) || !seen[t])return [];
  prev[s]=s;
  const q=searchQueue; q[0]=s; let h=0,tail=1;
  search: while (h < tail) {
    const c = q[h++];
    const x = c % W, y = (c / W) | 0;
    for (let d=0;d<DIRS.length;d++) {
      const dx=DIRS[d][0],dy=DIRS[d][1];
      const nx = x + dx, ny = y + dy; if (!inb(nx, ny)) continue;
      const n = idx(nx, ny);
      // An interactive object can end a route, never be a waypoint.
      if (prev[n] !== -1 || !seen[n] || (n !== t && hazards.has(n))) continue;
      if (!canStep(x, y, dx, dy, n === t)) continue;
      prev[n] = c;
      if(n===t)break search;
      q[tail++]=n;
    }
  }
  if (prev[t] === -1) return [];
  const path = []; let c = t;
  while (c !== s) { path.push(c); c = prev[c]; }
  return path.reverse();
}
function visibleMonsters() {
  let count=0;
  for(const m of monsters)if(vis[idx(m.x,m.y)])count++;
  return count;
}

