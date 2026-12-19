'use strict';
// ================= Audio =================
let AC = null;
function sfx(type) {
  if (muted) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    const S = { hit:[260,90,'square',.08,.06], crit:[520,120,'square',.12,.08], hurt:[140,50,'sawtooth',.14,.09],
      miss:[400,300,'triangle',.06,.04], pick:[660,1000,'square',.09,.05], step:[90,70,'triangle',.03,.03],
      level:[440,880,'square',.35,.07], stairs:[300,120,'triangle',.4,.08], die:[200,40,'sawtooth',.7,.1],
      smash:[182,36,'sawtooth',.13,.055], crumble:[106,26,'sawtooth',.38,.075],
      spring:[440,1320,'sine',.55,.08],
      arrival:[165,44,'triangle',1.2,.17],
      warning:[220,540,'triangle',.24,.09], seal:[740,1470,'sine',.56,.09],
      door:[155,48,'triangle',.31,.12], chest:[720,1460,'sine',.29,.08],
      magic:[300,1200,'sine',.3,.08], kill:[300,60,'square',.15,.07] }[type];
    if (!S) return;
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.type = S[2]; o.frequency.setValueAtTime(S[0], t); o.frequency.exponentialRampToValueAtTime(S[1], t + S[3]);
    g.gain.setValueAtTime(S[4], t); g.gain.exponentialRampToValueAtTime(0.0001, t + S[3]);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + S[3] + 0.02);
  } catch (e) {}
}

// ================= Messages & FX =================
// Animation is transient. The map holds the persistent opened/closed state.
const openings = new Map();
function addMsg(text, color) { log.push({ text, color: color || '#ccc', time: performance.now() }); if (log.length > 60) log.shift(); }
function floatT(x, y, txt, col) { floats.push({ x, y, txt, col, life: 1 }); }
function burst(x, y, col, n) {
  for (let i = 0; i < (n || 12); i++) {
    const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 3;
    parts.push({ x: x + 0.5, y: y + 0.5, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, life: 0.5 + Math.random() * 0.4, col });
  }
}

