'use strict';
// ================= Loop =================
let lastT = performance.now();
function frame(now) {
  pollGamepad(now);
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.imageSmoothingEnabled = false;
  if (village.open) drawVillage(now);
  else if (state === 'title') drawTitle(now);
  else {
    update(dt);
    ctx.fillStyle = '#07060b'; ctx.fillRect(0, 0, VW, VH);
    const view=playLayout();
    drawWorld(now,view);
    if (state === 'dead' || state === 'win') drawEnd(now);
    else { drawHUD(now,view); drawJackpotCaption(now,view); drawDiscoveryCaption(now,view); drawMapLabels(view); }
  }
  syncMenu();
  if (menu==='story') drawChapter(now);
  updateScore();
  requestAnimationFrame(frame);
}
// Hosted previews resume automatically. Offline players choose Resume in the Hall.
const hot = window.claude && window.claude.hot;
if (hot) hot.snapshot(() => state==='play' ? {...captureRun(),slot:activeSlot} : {});
function boot(d) {
  if (d?.state==='play' && d.slot===activeSlot) {
    const run=canSave ? profile[saveKey(d.player)] : d;
    if (validRun(run)) restoreRun(run);
  }
  syncMenu();
  requestAnimationFrame(frame);
}
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data || {});
