'use strict';

const settingsPanel=document.getElementById('settings');
const songSelect=document.getElementById('song');
const muteButton=document.getElementById('quiet');
const motionBox=document.getElementById('reduced');
const songArt=document.getElementById('songArt');
const songIcons={hall:'ember',keep:'imp',grove:'sporecap',vaults:'watcher',throne:'wraith',guardian:'warden',lich:'lich',
  village:'dawn',rush:'eclipse',bells:'siren',brass:'rivet',orchard:'moth',stars:'scribe',sun:'flare',eclipse:'eclipse'};

function showSong() {
  const key=previewTrack || gameTrack();
  const score=SCORE[key];
  songArt.replaceChildren(art(songIcons[key] || 'amulet'));
  document.getElementById('trackTitle').textContent=score?.name || 'Journey’s end';
  document.getElementById('trackScene').textContent=score?.scene || 'Choose a track below';
  const label=muted ? 'Muted' : !synth ? 'Audio unavailable' :
    soundOptions.music===0 ? 'Music off' : previewTrack ? 'Preview' : 'Game score';
  document.getElementById('playLabel').textContent=label;
  muteButton.setAttribute('aria-pressed',String(muted));
  muteButton.textContent=muted?'Unmute all':'Mute all';
}

function openSettings() {
  if (settingsPanel.open) return;
  travel=[];
  help=false;
  unlockAudio();
  songSelect.value='';
  previewTrack=null;
  motionBox.checked=soundOptions.reduced;
  showSong();
  settingsPanel.showModal();
}
function closeSettings() {
  previewTrack=null;
  settingsPanel.close();
}
settingsPanel.addEventListener('cancel',e=>{e.preventDefault();closeSettings();});
document.getElementById('closeSettings').onclick=closeSettings;
muteButton.onclick=()=>{
  setMuted(!muted);
  showSong();
};
motionBox.onchange=()=>{
  soundOptions.reduced=motionBox.checked;
  saveOptions();
};
for (const [id,score] of Object.entries(SCORE)) {
  songSelect.add(new Option(score.scene,id));
}
songSelect.onchange=()=>{
  previewTrack=songSelect.value || null;
  showSong();
};
function setVolume(channel,value) {
  soundOptions[channel]=value;
  document.getElementById(channel).value=value;
  document.getElementById(channel+'Value').textContent=value+'%';
  saveOptions();
}
for (const channel of ['music','effects']) {
  const slider=document.getElementById(channel);
  slider.value=soundOptions[channel];
  document.getElementById(channel+'Value').textContent=slider.value+'%';
  slider.oninput=()=>{
    setVolume(channel,slider.valueAsNumber);
    showSong();
  };
  if (channel==='effects') slider.onchange=()=>sfx('gold');
}
document.getElementById('testEffects').onclick=()=>sfx('warning');
for(const button of settingsPanel.querySelectorAll('[data-sample]')){
  button.onclick=()=>{
    if(muted || !soundOptions.effects || synth?.context.state!=='running')return;
    const hero=button.dataset.sample,now=synth.context.currentTime;
    playCue(synth,EQUIPMENT[hero].swing,now);
    playCue(synth,'hit',now+.035,hero);
    playCue(synth,'pick',now+.52,hero);
  };
}

// Start only from user gestures, including mobile browsers that first
// permit playback on touchend. Leave muted profiles silent on reload.
for (const event of ['keydown','pointerdown','touchend','click']) {
  document.addEventListener(event,unlockAudio,{capture:true,passive:true});
}
document.addEventListener('visibilitychange',()=>{
  if (!synth) return;
  if (document.hidden) {
    travel=[];
    synth.context.suspend().catch(()=>{});
  } else if (!muted) unlockAudio();
});
