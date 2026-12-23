'use strict';
// ================= Key bindings =================
// Rules and buttons use the default key as the name of each command. Only a
// real key press is translated. Arrows, numpad, Enter and Esc never change.
const COMMANDS={
  KeyW:'Move up', KeyA:'Move left', KeyS:'Move down', KeyD:'Move right',
  KeyQ:'Up and left', KeyE:'Up and right', KeyZ:'Down and left', KeyC:'Down and right',
  Space:'Wait', KeyF:'Class power', KeyR:'Specialization power',
  Digit1:'Healing potion', Digit2:'Scroll of Mapping', Digit3:'Scroll of Teleport',
  KeyI:'Inventory', KeyT:'Skill tree', KeyP:'Save and exit', KeyO:'Sound and options', KeyM:'Mute'
};
const CONTROLS_KEY='emberfall_controls_v1';
const SYMBOL_KEYS={Space:'Space',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',
  Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backspace:'Bksp',Delete:'Del',Insert:'Ins',
  Home:'Home',End:'End',PageUp:'PgUp',PageDown:'PgDn'};
const bindable=code=>typeof code==='string' && (/^(Key[A-Z]|Digit\d)$/.test(code) || Object.hasOwn(SYMBOL_KEYS,code));
const keyName=code=>SYMBOL_KEYS[code] || code.replace(/^(Key|Digit)/,'');
const defaultKeys=()=>Object.fromEntries(Object.keys(COMMANDS).map(command=>[command,command]));

function readBindings() {
  const keys=defaultKeys();
  try {
    const saved=JSON.parse(localStorage.getItem(CONTROLS_KEY));
    for (const command of Object.keys(COMMANDS)) {
      if (bindable(saved?.[command])) keys[command]=saved[command];
    }
  } catch {}
  // Two commands on one key would leave one unreachable. Start over instead.
  return new Set(Object.values(keys)).size===Object.keys(keys).length ? keys : defaultKeys();
}
let bindings=readBindings();
function saveBindings() {
  try { localStorage.setItem(CONTROLS_KEY,JSON.stringify({...bindings,padNames:padChoice})); } catch {}
}
// A key in use swaps with the old one, so every command always has a key.
function rebind(command,code) {
  if (!Object.hasOwn(COMMANDS,command) || !bindable(code)) return null;
  const other=Object.keys(bindings).find(id=>id!==command && bindings[id]===code) || null;
  if (other) bindings[other]=bindings[command];
  bindings[command]=code;
  saveBindings();
  return {other};
}
function resetBindings() {
  bindings=defaultKeys();
  saveBindings();
}
function commandOf(code) {
  const command=Object.keys(bindings).find(id=>bindings[id]===code);
  // A default key that now belongs to nothing must stop doing its old job.
  return command || (Object.hasOwn(COMMANDS,code) ? '' : code);
}
// Canvas buttons and the controller send command names, not physical keys.
const commandFor=e=>e.isTrusted===false ? e.code : commandOf(e.code);

// ================= Controller names =================
const PAD_COMMANDS={0:'Enter',1:'Space',2:'KeyF',3:'KeyR',4:'Digit1',5:'Digit2',6:'KeyT',7:'Digit3',8:'KeyI',9:'KeyO'};
const PAD_NAMES={
  xbox:['A','B','X','Y','LB','RB','LT','RT','View','Menu'],
  sony:['Cross','Circle','Square','Triangle','L1','R1','L2','R2','Create','Options'],
  nintendo:['B','A','Y','X','L','R','ZL','ZR','−','+']
};
// The PS4 controller has Share where the PS5 one has Create.
PAD_NAMES.sony4=PAD_NAMES.sony.map((name,i)=>i===8?'Share':name);
let usingPad=false, padStyle='xbox';
const styleOfPad=id=>/05c4|09cc|dualshock/i.test(id)?'sony4':
  /054c|dualsense|playstation|^wireless controller/i.test(id)?'sony':
  /057e|joy-con|nintendo|switch pro/i.test(id)?'nintendo':'xbox';
// Drivers can disguise a controller as an Xbox one, so the names can be chosen.
const PAD_CHOICES=['auto','xbox','sony','nintendo'];
function readPadChoice() {
  try {
    const saved=JSON.parse(localStorage.getItem(CONTROLS_KEY))?.padNames;
    if (PAD_CHOICES.includes(saved)) return saved;
  } catch {}
  return 'auto';
}
let padChoice=readPadChoice();
function choosePadNames(choice) {
  if (!PAD_CHOICES.includes(choice)) return;
  padChoice=choice;
  saveBindings();
}
function padName(index) {
  // Keep the PS4 name if that is the controller in use.
  const style=padChoice==='auto' || (padChoice==='sony' && padStyle==='sony4') ? padStyle : padChoice;
  return PAD_NAMES[style][index];
}
// The label for a command on whichever device was used last.
function hint(command) {
  if (usingPad) {
    const index=Object.keys(PAD_COMMANDS).find(i=>PAD_COMMANDS[i]===command);
    if (index!=null) return padName(index);
  }
  return keyName(bindings[command] || command);
}
