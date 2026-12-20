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
  return {context,master,music,effects,scoreInput,duck,tone,noise};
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
    scoreStep(synth,track.output,score,track.step++,track.next,round,entrance);
    track.round=round;
    track.next+=30/score.tempo;
  }
}

// When a boss falls during his own theme, its farewell cuts the loop and
// the score rests until it has finished.
function playFarewell(key) {
  const farewell=SCORE[key]?.farewell;
  if (!farewell || !synth || currentTrack?.key!==key || synth.context.state!=='running') return;
  const context=synth.context, output=context.createGain();
  output.connect(synth.scoreInput);
  const rest=farewell(synth,output,context.currentTime+.03);
  musicRest=context.currentTime+rest;
  setTimeout(()=>output.disconnect(),(rest+2)*1000);
}
