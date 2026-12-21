'use strict';

// All sounds are generated locally. Audio never consumes the dungeon's RNG.
function createSynth(context) {
  const master=context.createGain();
  const limiter=context.createDynamicsCompressor();
  limiter.threshold.value=-12;
  limiter.ratio.value=8;
  limiter.knee.value=8;
  limiter.attack.value=.004;
  limiter.release.value=.19;
  const music=context.createGain(), effects=context.createGain();
  music.connect(master);
  effects.connect(master);
  master.connect(limiter).connect(context.destination);

  const hiss=context.createBuffer(1,context.sampleRate,context.sampleRate);
  const samples=hiss.getChannelData(0);
  let seed=931;
  for (let i=0;i<samples.length;i++) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    samples[i]=seed/2147483648-1;
  }
  function envelope(output,t,duration,amp,attack,pan) {
    const node=context.createGain();
    node.gain.setValueAtTime(0,t);
    node.gain.linearRampToValueAtTime(amp,t+Math.min(attack,duration*.46));
    node.gain.exponentialRampToValueAtTime(.0001,t+duration);
    if (pan && context.createStereoPanner) {
      const stereo=context.createStereoPanner();
      stereo.pan.value=pan;
      node.connect(stereo).connect(output);
    } else node.connect(output);
    return node;
  }
  function tone(out,t,hz,duration,amp,wave='sine',attack=.006,pan=0,end=hz) {
    const source=context.createOscillator();
    source.type=wave;
    source.frequency.setValueAtTime(hz,t);
    if (hz!==end) source.frequency.exponentialRampToValueAtTime(end,t+duration*.75);
    source.connect(envelope(out,t,duration,amp,attack,pan));
    source.start(t);
    source.stop(t+duration+.01);
  }
  function noise(out,t,duration,amp,hz,pan=0) {
    const source=context.createBufferSource(), filter=context.createBiquadFilter();
    source.buffer=hiss;
    filter.type='bandpass';
    filter.frequency.value=hz;
    filter.Q.value=.72;
    source.connect(filter).connect(envelope(out,t,duration,amp,.008,pan));
    source.start(t);
    source.stop(t+duration+.01);
  }
  // A single, low-passed reflection gives the music a little space.
  const room=context.createDelay(), damp=context.createBiquadFilter(), wet=context.createGain();
  room.delayTime.value=.31;
  damp.frequency.value=2400;
  wet.gain.value=.2;
  // Duck the dry signal and its reflection together, upstream of the
  // player's volume slider. A warning cannot change saved levels.
  const scoreInput=context.createGain(),duck=context.createGain();
  scoreInput.connect(duck);
  scoreInput.connect(room).connect(damp).connect(wet).connect(duck);
  duck.connect(music);
  // Electric guitar: a plucked string (Karplus-Strong) through overdrive, a
  // speaker-cabinet filter and an echo. Two amps: 'clean' rings with a long
  // echo (the Drowned Belfry); 'crunch' drives harder with a short slap echo
  // for palm-muted chugs and leads (the Brass Foundry). Each music output gets
  // its own chains so a fading track fades its guitar too.
  const curve=k=>{
    const c=new Float32Array(1024);
    for (let i=0;i<1024;i++) c[i]=Math.tanh(k*(i/511.5-1))/Math.tanh(k);
    return c;
  };
  const AMPS={
    clean:{drive:curve(2.6),low:110,body:[900,3,.9],cabinet:[3000,.8],level:1,feedback:.38,wet:.42,release:.12},
    crunch:{drive:curve(7),low:90,body:[1100,4,.8],cabinet:[2600,1],level:.3,feedback:.22,wet:.25,release:.08}
  };
  const chains=new WeakMap(), strings=new Map();
  let pickSeed=4242;
  function guitarChain(out,echoTime,tone) {
    let amps=chains.get(out);
    if (!amps) chains.set(out,amps={});
    let chain=amps[tone];
    if (!chain) {
      const amp=AMPS[tone];
      const input=context.createGain(), shaper=context.createWaveShaper(), level=context.createGain();
      const low=context.createBiquadFilter(), body=context.createBiquadFilter(), cabinet=context.createBiquadFilter();
      const echo=context.createDelay(2), feedback=context.createGain(), dark=context.createBiquadFilter(), wet=context.createGain();
      shaper.curve=amp.drive;
      low.type='highpass'; low.frequency.value=amp.low;
      body.type='peaking'; [body.frequency.value,body.gain.value,body.Q.value]=amp.body;
      cabinet.type='lowpass'; [cabinet.frequency.value,cabinet.Q.value]=amp.cabinet;
      dark.type='lowpass'; dark.frequency.value=1800;
      level.gain.value=amp.level; feedback.gain.value=amp.feedback; wet.gain.value=amp.wet;
      input.connect(shaper).connect(low).connect(body).connect(cabinet).connect(level).connect(out);
      level.connect(echo);
      if (tone==='clean') {
        echo.connect(dark).connect(feedback).connect(echo);
        dark.connect(wet).connect(out);
      } else {
        echo.connect(feedback).connect(echo);
        echo.connect(wet).connect(out);
      }
      chain=amps[tone]={input,echo};
    }
    chain.echo.delayTime.value=echoTime;
    return chain.input;
  }
  // A string's sound depends only on its pitch, length and pick, so each is
  // computed once. Audio never consumes the dungeon's RNG.
  function string(hz,duration,bright) {
    const key=hz.toFixed(2)+'/'+duration.toFixed(2)+'/'+bright;
    if (strings.has(key)) return strings.get(key);
    const rate=context.sampleRate, period=Math.max(2,Math.round(rate/hz));
    const length=Math.ceil((duration+.4)*rate), buffer=context.createBuffer(1,length,rate), data=buffer.getChannelData(0);
    const line=new Float32Array(period);
    for (let i=0;i<period;i++) {
      pickSeed=(Math.imul(pickSeed,1664525)+1013904223)>>>0;
      line[i]=pickSeed/2147483648-1;
    }
    // A softer pick leaves fewer high partials in the string.
    for (let pass=0;pass<(bright>.6?1:3);pass++) for (let i=1;i<period;i++) line[i]=(line[i]+line[i-1])*.5;
    const decay=.9965+Math.min(.003,hz/400000);
    for (let i=0,p=0;i<length;i++) {
      const now=line[p];
      data[i]=now;
      line[p]=decay*.5*(now+line[(p+1)%period]);
      p=(p+1)%period;
    }
    strings.set(key,buffer);
    return buffer;
  }
  function pluck(out,t,hz,duration,amp,pan=0,swell=0,bright=.5,echoTime=.5,tone='clean') {
    const source=context.createBufferSource(), level=context.createGain();
    source.buffer=string(hz,duration,bright);
    if (swell) {
      level.gain.setValueAtTime(0,t);
      level.gain.linearRampToValueAtTime(amp,t+swell);
    } else level.gain.setValueAtTime(amp,t);
    // A palm-muted note is choked almost at once.
    level.gain.setTargetAtTime(0,t+duration,tone==='crunch' && duration<.2?.02:AMPS[tone].release);
    const input=guitarChain(out,echoTime,tone);
    if (context.createStereoPanner) {
      const stereo=context.createStereoPanner();
      stereo.pan.value=pan;
      source.connect(level).connect(stereo).connect(input);
    } else source.connect(level).connect(input);
    source.start(t);
    source.stop(t+duration+.5);
  }
  return {context,master,music,effects,scoreInput,duck,tone,noise,pluck};
}

let synth=null, currentTrack=null, previewTrack=null, musicRest=0;
const PREFS_KEY='emberfall_settings_v1';
function readOptions() {
  const defaults={music:24,effects:55,quiet:false,
    reduced:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches};
  try {
    const saved=JSON.parse(localStorage.getItem(PREFS_KEY));
    for (const key of ['music','effects']) {
      if (Number.isFinite(saved?.[key])) defaults[key]=clamp(Math.round(saved[key]),0,100);
    }
    for (const key of ['quiet','reduced']) {
      if (typeof saved?.[key]==='boolean') defaults[key]=saved[key];
    }
  } catch { /* Local storage can be unavailable for file URLs. */ }
  return defaults;
}
const soundOptions=readOptions();
muted=soundOptions.quiet;

function mixAudio() {
  if (!synth) return;
  const now=synth.context.currentTime;
  synth.master.gain.setTargetAtTime(muted?0:1,now,.009);
  synth.music.gain.setTargetAtTime(soundOptions.music/100,now,.03);
  synth.effects.gain.setTargetAtTime(soundOptions.effects/100,now,.02);
}
function saveOptions() {
  soundOptions.quiet=muted;
  mixAudio();
  try { localStorage.setItem(PREFS_KEY,JSON.stringify(soundOptions)); } catch {}
}
function unlockAudio() {
  if (muted || document.hidden) return;
  try {
    if (!synth) {
      const Audio=window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      synth=createSynth(new Audio());
      synth.master.gain.value=0;
      synth.music.gain.value=soundOptions.music/100;
      synth.effects.gain.value=soundOptions.effects/100;
      mixAudio();
    }
    if (synth.context.state!=='running') synth.context.resume().catch(()=>{});
  } catch { /* Audio is optional on older browsers. */ }
}
function setMuted(value) {
  muted=value;
  if (!muted) unlockAudio();
  saveOptions();
}

function gameTrack() {
  if (village.open && profile.feats.includes('dawn')) return 'village';
  if (heroHall.open || state==='title') return 'hall';
  if (state!=='play') return null;
  if (player?.journey==='rush') return 'rush';
  const boss=floorBoss();
  if (boss?.introduced && (boss.aware>0 || vis[idx(boss.x,boss.y)])) {
    return ['eclipse','lich'].includes(boss.type) ? boss.type : 'guardian';
  }
  return realm().track || (depth<4?'keep':depth<7?'grove':depth<10?'vaults':'throne');
}

// The audio clock schedules eighth notes ahead of the next frame. Never
// replay a backlog after a suspended tab or a long frame.
function updateScore() {
  if (!synth || synth.context.state!=='running') return;
  const context=synth.context, now=context.currentTime;
  // After the Lich's farewell the score rests until the bells have rung.
  const resting=!previewTrack && now<musicRest;
  const key=muted || !soundOptions.music || resting ? null : previewTrack || gameTrack();
  if (!key && !currentTrack) return;
  if (currentTrack?.key!==key) {
    if (currentTrack) {
      const old=currentTrack.output;
      old.gain.setTargetAtTime(0,now,.125);
      setTimeout(()=>old.disconnect(),900);
      currentTrack=null;
    }
    if (!key) return;
    const output=context.createGain();
    output.gain.setValueAtTime(.22,now);
    output.gain.setTargetAtTime(1,now,.22);
    output.connect(synth.scoreInput);
    currentTrack={key,output,next:now+.025,step:0,intro:SCORE[key]?.intro?0:null};
  }
  const track=currentTrack, score=SCORE[key];
  if (track.next<now) track.next=now+.015;
  while (track.next<now+.28) {
    // A score with an intro plays it once, then joins its loop.
    if (track.intro!==null) {
      const intro=score.intro, steps=intro.bars.length*intro.pulse.length;
      // The first wound cuts the intro short at the next bar line.
      const boss=!previewTrack && floorBoss();
      if (boss && boss.hp<boss.maxhp && track.intro%intro.pulse.length===0) track.intro=steps;
      if (track.intro<steps) {
        intro.cue?.(synth,track.output,track.intro,track.next);
        scoreStep(synth,track.output,intro,track.intro++,track.next);
        track.next+=30/intro.tempo;
      } else {
        track.next+=intro.roll?.(synth,track.output,track.next) || 0;
        track.intro=null;
      }
      continue;
    }
    let round=1;
    if (key==='rush') {
      // The preview demonstrates each layer without reading a saved run.
      // During play a cleared arena strips the theme back until the gate.
      round=previewTrack ? 1+3*Math.floor((track.step/score.pulse.length%score.bars.length)/12) :
        floorBoss() ? RUSH_DEPTHS.indexOf(depth)+1 : 0;
    }
    const entrance=key==='rush' && round>0 && round!==track.round;
    score.cue?.(synth,track.output,track.step,track.next);
    scoreStep(synth,track.output,score,track.step++,track.next,round,entrance);
    track.round=round;
    track.next+=30/score.tempo;
  }
}

// The ending is played in order: the sunrise, three bells under Mara's line,
// then the fanfare on the last page. Each waits for the one before it.
let farewellMix=null, bellsEnd=0;
const canCue=()=>synth && !muted && soundOptions.effects && synth.context.state==='running';
function playHomecoming() {
  bellsEnd=0;
  const now=synth?.context.currentTime ?? 0;
  let start=now+.9;
  if (farewellMix && farewellMix.end>now) {
    start=now+Math.max(.9,Math.min(4,farewellMix.end-now));
    farewellMix.output.gain.setTargetAtTime(0,start-.75,.18);
  }
  farewellMix=null;
  if (!canCue()) return;
  playCue(synth,'homeBells',start);
  bellsEnd=start+2.2;
}
function playVictory() {
  if (canCue()) playCue(synth,'victory',Math.max(synth.context.currentTime+.006,bellsEnd));
}

// When a boss falls during his own theme, its farewell cuts the loop and
// the score rests until it has finished.
function playFarewell(key) {
  const farewell=SCORE[key]?.farewell;
  farewellMix=null;
  if (!farewell || !synth || currentTrack?.key!==key || synth.context.state!=='running') return;
  const context=synth.context, output=context.createGain();
  output.connect(synth.scoreInput);
  const rest=farewell(synth,output,context.currentTime+.03);
  musicRest=context.currentTime+rest;
  farewellMix={output,end:musicRest};
  setTimeout(()=>output.disconnect(),(rest+2)*1000);
}
