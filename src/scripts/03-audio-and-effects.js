'use strict';

// Layer short pitched transients with filtered noise. Frequencies are in Hz.
function playCue(engine,type,t,hero) {
  const out=engine.effects;
  const note=(hz,span,amp,delay=0,end=hz,wave='sine',pan=0)=>
    engine.tone(out,t+delay,hz,span,amp,wave,.005,pan,end);
  const dust=(hz,span,amp,delay=0,pan=0)=>engine.noise(out,t+delay,span,amp,hz,pan);
  const chime=(notes,step=.08,amp=.125,span=.48)=>notes.forEach((hz,i)=>{
    note(hz,span,amp,i*step);
    note(hz*2.01,span*.36,amp*.22,i*step);
  });
  // Keep the item melody recognizable. The transient identifies the hero
  // even on mono speakers, where stereo placement alone would disappear.
  if (['gold','pick','gear','rare'].includes(type)) {
    if(hero==='knight'){
      note(294,.19,.11,0,220,'triangle');dust(970,.08,.11);
    } else if(hero==='rogue'){
      dust(3300,.055,.135,0,-.35);dust(2250,.055,.12,.041,.35);
      note(1568,.08,.075,.04,1175);
    } else if(hero==='mage'){
      note(392,.31,.098,0,784);note(988,.38,.058,.076,1319);
    }
  }
  switch(type) {
    case 'twoBells': chime([392,494],.56,.09,1.35); break;
    case 'homeBells': chime([392,494,587],.56,.09,1.35); break;
    case 'step':
      dust(510,.11,.20); dust(2100,.064,.078,.012);
      note(134,.09,.044,.006,72,'triangle'); break;
    case 'blessing': chime([392,494,587,784,988],.085,.095,.74);break;
    case 'curse': note(220,.62,.14,0,65,'triangle');note(233,.55,.1,.06,60);break;
    case 'mimic': dust(950,.14,.24);note(152,.25,.18,0,51,'triangle');dust(600,.1,.19,.16);break;
    case 'hammer':
      dust(870,.17,.18);note(146,.2,.21,0,50);
      chime([1175,1760],.038,.062,.48); break;
    case 'socket': chime([659,988,1319],.054,.081,.52);break;
    case 'sword':
      dust(1150,.2,.15); note(1300,.29,.07,.035,890,'triangle'); note(2150,.22,.032,.04); break;
    case 'dagger':
      dust(3600,.075,.16,0,-.35); note(1850,.076,.06,.015,690,'triangle',.28); break;
    case 'staff':
      dust(460,.19,.14); note(135,.14,.17,.024,71); note(362,.12,.078,.028,196,'triangle'); break;
    case 'hit': case 'crit':
      if(hero==='rogue'){
        dust(2950,.078,.24,.01,-.3);dust(2100,.09,.19,.066,.3);
        note(930,.092,.13,.025,215,'triangle');note(620,.12,.11,.08,130,'triangle');
      } else if(hero==='mage'){
        dust(580,.17,.17);note(187,.21,.18,.02,74,'triangle');
        note(523,.36,.11,.03,784);note(1046,.45,.061,.076,1175);
      } else {
        dust(1650,.115,.25);note(215,.2,.22,.024,64,'triangle');
        note(1240,.32,.075,.032,960);note(1830,.28,.042,.045);
      }
      if(type==='crit') chime([784,1175,1568],.04,.11);
      break;
    case 'hurt':
      note(161,.32,.25,0,48,'triangle');dust(630,.25,.28);
      if(hero==='knight')note(936,.23,.068,.016,620,'triangle');
      if(hero==='rogue')dust(2800,.105,.19,.038);
      if(hero==='mage')note(740,.31,.095,.018,247);
      break;
    case 'miss':
      dust(860,.19,.22,0,-.33); dust(1850,.12,.12,.055,.34); break;
    case 'kill':
      note(232,.35,.13,0,51,'triangle'); dust(490,.33,.19); break;
    case 'gold': chime([1175,1760],.055,.078,.29); break;
    case 'jackpot':
      dust(900,.2,.3); chime([523,659,784,1046,1318,1568],.075,.12,.9);
      // Coins ring as they land, then again as they reach the hero.
      for(let i=0;i<9;i++) note(1760+(i*37%5)*147,.13,.05,.5+i*.055);
      for(let i=0;i<10;i++) note(1175+i*88,.12,.055,1.2+i*.065);
      break;
    case 'pick': chime([587,880],.062,.105); break;
    case 'gear':
      dust(3200,.09,.18); chime([440,659,880],.054,.095); break;
    case 'rare': chime([587,880,1175,1480,1760],.085,.11,.88); break;
    case 'unique':
      note(73,1.6,.2,0,55,'triangle'); dust(420,.7,.24);
      chime([294,440,587,880,1175,1760],.13,.13,1.5); break;
    case 'potion':
      [280,420,350,560].forEach((v,i)=>note(v,.14,.11,i*.086,v*1.5)); break;
    case 'level': chime([392,494,587,784,988],.088,.135,.88); break;
    case 'stairs': [294,220,175,147].forEach((v,i)=>note(v,.53,.12,i*.1,v,'triangle')); break;
    case 'die':
      [294,262,220,147].forEach((v,i)=>note(v,1.9,.17,i*.34,v*.986,'triangle'));
      note(73.42,2.8,.18,.96); break;
    case 'victory':
      chime([294,440,587,740,880,1175],.145,.16,1.35);
      [147,220,370,440,587].forEach(v=>note(v,3,.105,.95)); break;
    case 'smash': case 'crumble':
      dust(310,.68,.38); note(118,.34,.21,0,42);
      for(let i=0;i<(type==='smash'?3:7);i++) dust(760+i*220,.12,.18,i*.065,i%2?.26:-.26);
      break;
    case 'spring': chime([740,988,1175,1480],.09,.09,.7); dust(2200,.6,.06); break;
    case 'arrival':
      note(110,1.6,.22,0,43,'triangle'); note(73,1.5,.16,.16,36); dust(310,.88,.33); break;
    case 'warning':
      engine.duck.gain.cancelScheduledValues(t);
      engine.duck.gain.setTargetAtTime(.28,t,.012);
      engine.duck.gain.setTargetAtTime(1,t+.38,.11);
      note(440,.21,.17,0,523,'triangle');note(659,.42,.17,.145,698,'triangle');
      note(1318,.22,.062,.145,1396);
      break;
    case 'seal': chime([440,659,880,1109],.114,.115,.82); break;
    case 'achievement': chime([784,1175,1568],.11,.087,.65); break;
    case 'door':
      dust(300,.51,.3); note(135,.34,.093,0,196,'triangle'); note(95,.18,.2,.215,58); break;
    case 'chest':
      dust(620,.17,.28); note(180,.22,.15,0,90); chime([523,784,1046],.077,.09); break;
    case 'paladin': chime([587,880,1175,1760],.058,.093,.55); break;
    case 'berserker': dust(650,.36,.34); note(196,.46,.23,0,49); break;
    case 'assassin': dust(3400,.09,.25); note(784,.21,.13,.04,110,'triangle'); break;
    case 'ranger': note(310,.17,.15,0,1460); dust(1450,.15,.18,.11); break;
    case 'pyro': dust(550,.59,.38); note(260,.42,.16,0,65); break;
    case 'frost': chime([1976,1568,2349],.06,.07,.65); dust(3900,.21,.09); break;
    case 'knight':
      dust(480,.24,.4); note(176,.38,.25,0,54);
      [740,1119,1683].forEach(v=>note(v,.57,.071,.04)); break;
    case 'rogue':
      dust(2450,.148,.29,0,-.6); dust(1800,.19,.27,.098,.6);
      note(920,.16,.12,.115,180,'triangle'); break;
    case 'mage':
      note(330,.29,.16,0,1760,'triangle'); dust(2600,.24,.16,.085);
      chime([1175,1480,1760],.054,.084); break;
    case 'vent': dust(730,.65,.35); note(124,.42,.17,0,51); break;
    case 'spores': dust(1720,.57,.21); note(470,.32,.1,.015,218); break;
    case 'crystal': dust(4100,.23,.22); chime([2093,1568,1175,988],.053,.08); break;
    case 'magic': note(392,.38,.12,0,1175); note(784,.51,.086,.06,1568); break;
    case 'choose': chime([440,659],.052,.074,.24); break;
    default: return false;
  }
  return true;
}

// Collapse overlapping copies when several enemies die or attack in one turn.
const cueTimes=new Map();
function sfx(type) {
  if (muted || !synth || !soundOptions.effects || synth.context.state!=='running') return;
  const now=synth.context.currentTime;
  if (now-(cueTimes.get(type)??-1)<(type==='step'?.108:.055)) return;
  cueTimes.set(type,now);
  playCue(synth,type,now+.006,state==='play'?player?.hero:undefined);
}

// ================= Messages & FX =================
// Animation is transient. The map holds the persistent opened/closed state.
let powerEffect=null, meleeEffect=null;
// Presentation only. No callbacks, charges or pending moves live in a save.
let heroStep=null, stairReveal=null, fallen=null, jackpot=null, discovery=null, spoils=[];
// Pass arrays for several lines or pictures. They stay up a little longer.
function spoil(m,text,coins,icon=null,color='#ffcf5c') {
  const long=Array.isArray(text) && text.length>1;
  spoils.push({type:m.type,x:m.x,y:m.y,text,coins,icon,color,time:long?2600:1700,start:performance.now()});
  if (spoils.length>8) spoils.shift();
}
const openings = new Map();
function addMsg(text, color) { log.push({ text, color: color || '#ccc', time: performance.now() }); if (log.length > 60) log.shift(); }
function floatT(x,y,txt,col,kind='hit') {
  const f={x,y,txt,col,kind,life:1};
  floats.push(f);
  return f;
}
// Combine a multi-target status from one action, preserving every damage roll.
function statusFeedback(m,id,left) {
  const spec=ailments[id];
  let f=floats.find(a=>a.status===id && a.turn===turn);
  if (!f) {
    f=floatT(m.x,m.y,spec.name,spec.color,'status');
    addMsg('',spec.color);
    Object.assign(f,{status:id,turn,targets:new Map(),message:log.at(-1)});
  }
  // A reapplication updates duration without counting a moving foe twice.
  f.targets.set(m,left);
  const n=f.targets.size;
  let x=0,y=Infinity,shortest=Infinity,longest=0;
  for(const [target,duration] of f.targets){
    x+=target.x;y=Math.min(y,target.y);
    shortest=Math.min(shortest,duration);longest=Math.max(longest,duration);
  }
  f.x=x/n;f.y=y;
  f.txt=spec.name+(n>1?' ×'+n:'');
  const duration=shortest===longest ? String(longest) : shortest+'–'+longest;
  f.message.text=(n===1?m.name:n+' foes')+' · '+spec.name+' ('+duration+' turn'+(longest===1?'':'s')+')';
}
function burst(x, y, col, n) {
  for (let i = 0; i < (n || 12); i++) {
    const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 3;
    parts.push({ x: x + 0.5, y: y + 0.5, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, life: 0.5 + Math.random() * 0.4, col });
  }
}


// Owned by the floor's monster list, outside saved actor data.
const skeletonFalls=new WeakMap();
function dropSkeleton(m){
  if(soundOptions.reduced || !vis[idx(m.x,m.y)])return;
  if(!skeletonFalls.has(monsters))skeletonFalls.set(monsters,[]);
  skeletonFalls.get(monsters).push({x:m.x,y:m.y,start:performance.now()});
}
