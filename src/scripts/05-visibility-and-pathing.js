'use strict';
// ================= FOV & pathing =================
function computeFOV() {
  vis.fill(0);
  const rad = 8, px = player.x + 0.5, py = player.y + 0.5;
  for (let a = 0; a < 720; a++) {
    const ang = a * Math.PI / 360, dx = Math.cos(ang) * 0.5, dy = Math.sin(ang) * 0.5;
    let x = px, y = py;
    for (let i = 0; i < rad * 2; i++) {
      const tx = Math.floor(x), ty = Math.floor(y);
      if (!inb(tx, ty)) break;
      const k = idx(tx, ty); vis[k] = 1; seen[k] = 1;
      if (wallTile(map[k]) || map[k] === DOOR) break;
      x += dx; y += dy;
    }
  }
  for (const it of items) if (vis[idx(it.x, it.y)]) it.seen = true;
  spotRegionFeatures();
}
function computeDist() {
  dist = new Int16Array(W * H).fill(-1);
  const s = idx(player.x, player.y); dist[s] = 0;
  const q = [s]; let h = 0;
  while (h < q.length) {
    const c = q[h++], x = c % W, y = (c / W) | 0;
    if (dist[c] >= 30) continue;
    for (const [dx, dy] of DIRS) {
      const n = idx(x + dx, y + dy);
      if (!inb(x + dx, y + dy) || dist[n] !== -1 || !canStep(x, y, dx, dy)) continue;
      dist[n] = dist[c] + 1; q.push(n);
    }
  }
}
function findPath(tx, ty) {
  const prev = new Int32Array(W * H).fill(-1), s = idx(player.x, player.y), t = idx(tx, ty);
  prev[s] = s; const q = [s]; let h = 0;
  while (h < q.length) {
    const c = q[h++]; if (c === t) break;
    const x = c % W, y = (c / W) | 0;
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy; if (!inb(nx, ny)) continue;
      const n = idx(nx, ny);
      // An interactive object can end a route, never be a waypoint.
      if (n !== t && hazards.has(n)) continue;
      if (prev[n] !== -1 || !seen[n] || !canStep(x, y, dx, dy, n === t)) continue;
      prev[n] = c; q.push(n);
    }
  }
  if (prev[t] === -1) return [];
  const path = []; let c = t;
  while (c !== s) { path.push(c); c = prev[c]; }
  return path.reverse();
}
const visibleMonsters = () => monsters.filter(m => vis[idx(m.x, m.y)]).length;

