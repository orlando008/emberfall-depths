'use strict';
// ================= Release details =================
// Version, fullscreen and credits. Change VERSION for each public build.
const VERSION='0.9.0';
const creditsPanel=document.getElementById('credits');
const fullscreenButton=document.getElementById('fullscreen');
const page=document.documentElement;
const canFullscreen=()=>!!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const isFullscreen=()=>!!(document.fullscreenElement || document.webkitFullscreenElement);

async function toggleFullscreen() {
  if (!canFullscreen()) return;
  try {
    if (isFullscreen()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else {
      await (page.requestFullscreen || page.webkitRequestFullscreen).call(page);
      // Where supported, a tap of Esc still closes menus. Holding it leaves fullscreen.
      await navigator.keyboard?.lock?.(['Escape']);
    }
  } catch { /* The browser or embedding page declined. Stay in the window. */ }
}
function showFullscreen() {
  fullscreenButton.hidden=!canFullscreen();
  fullscreenButton.textContent=isFullscreen()?'Exit fullscreen':'Fullscreen';
}
fullscreenButton.onclick=toggleFullscreen;
for (const event of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(event,showFullscreen);
addEventListener('keydown',e=>{
  if (!e.altKey || e.code!=='Enter') return;
  e.preventDefault();
  if (!e.repeat) toggleFullscreen();
});

function openCredits() {
  if (!creditsPanel.open) creditsPanel.showModal();
}
document.getElementById('openCredits').onclick=openCredits;
document.getElementById('closeCredits').onclick=()=>creditsPanel.close();
// Keep typed keys away from the game while the credits are open.
creditsPanel.addEventListener('keydown',e=>{if(!e.altKey)e.stopPropagation();});
creditsPanel.querySelector('.crest').append(art('amulet'));
for (const label of document.querySelectorAll('.version')) label.textContent='Version '+VERSION;
showFullscreen();

function fullscreenIcon(x,y,s) {
  const hot=hover(x,y,s,s),inward=isFullscreen();
  buttons.push({x,y,w:s,h:s,code:'fullscreen'});panel(x,y,s,s,hot);
  ctx.save();ctx.translate(x+s/2,y+s/2);ctx.scale(s/42,s/42);
  for (const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]]) {
    ctx.save();ctx.scale(u,v);
    if (inward) {rect(3,3,7,2,gold);rect(3,3,2,7,gold);}
    else {rect(3,8,7,2,gold);rect(8,3,2,7,gold);}
    ctx.restore();
  }
  ctx.restore();
}
// Title corners: fullscreen beside the speaker, version and credits below.
function titleDetails() {
  if (canFullscreen()) fullscreenIcon(VW-103,13,42);
  const y=VH-20;
  type('v'+VERSION,14,y,mutedInk,12,'left',mono);
  const b={x:VW-74,y:VH-38,w:70,h:36,code:'credits'};
  buttons.push(b);
  type('Credits',VW-14,y,hover(b.x,b.y,b.w,b.h)?gold:milk,14,'right',sans);
}
