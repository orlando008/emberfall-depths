'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const source=readFileSync(join(__dirname,'../src/scripts/02-controls.js'),'utf8');

function controls(saved) {
  const store=new Map(saved===undefined?[]:[['emberfall_controls_v1',saved]]);
  const context=vm.createContext({assert,store,localStorage:{
    getItem:key=>store.get(key) ?? null, setItem:(key,value)=>store.set(key,String(value))}});
  vm.runInContext(source,context);
  return {run:code=>vm.runInContext(code,context),store};
}

test('rebinding swaps keys, survives a reload and frees the old key',()=>{
  const {run,store}=controls();
  run(`
    assert.equal(commandOf('KeyF'),'KeyF');
    assert.equal(rebind('KeyF','KeyX').other,null);
    assert.equal(commandOf('KeyX'),'KeyF');
    assert.equal(commandOf('KeyF'),'');
    assert.equal(rebind('KeyF','KeyR').other,'KeyR');
    assert.equal(commandOf('KeyR'),'KeyF');
    assert.equal(commandOf('KeyX'),'KeyR');
    assert.equal(hint('KeyF'),'R');
  `);
  const reload=controls(store.get('emberfall_controls_v1'));
  reload.run(`assert.equal(commandOf('KeyX'),'KeyR');resetBindings();assert.equal(commandOf('KeyF'),'KeyF');`);
});

test('arrows, Enter and Esc cannot be taken, and simulated keys are not remapped',()=>{
  controls().run(`
    for(const code of ['ArrowUp','Enter','Escape','Tab','Numpad5','F5','toString'])assert.equal(rebind('KeyF',code),null);
    rebind('KeyF','KeyX');
    assert.equal(commandOf('ArrowUp'),'ArrowUp');
    assert.equal(commandFor({isTrusted:false,code:'KeyF'}),'KeyF');
    assert.equal(commandFor({isTrusted:true,code:'KeyF'}),'');
  `);
});

test('damaged or clashing saved keys fall back to a playable set',()=>{
  for (const saved of ['{','null','[]','{"KeyF":"Escape"}','{"KeyF":"KeyR"}','{"KeyF":7}']) {
    controls(saved).run(`assert.equal(new Set(Object.values(bindings)).size,Object.keys(COMMANDS).length);
      assert.equal(commandOf('KeyF'),'KeyF');`);
  }
});

test('labels follow the last device and controller family',()=>{
  controls().run(`
    assert.equal(hint('Space'),'Space');
    usingPad=true;assert.equal(hint('KeyF'),'X');assert.equal(hint('KeyP'),'P');
    padStyle=styleOfPad('DualSense Wireless Controller (Vendor: 054c)');assert.equal(hint('Enter'),'Cross');
    padStyle=styleOfPad('Pro Controller (Vendor: 057e Product: 2009)');assert.equal(hint('Enter'),'B');
    assert.equal(styleOfPad('Xbox Wireless Controller (Vendor: 045e)'),'xbox');
  `);
});

test('button names can be chosen, survive a reload and outlast a key reset',()=>{
  const {run,store}=controls();
  run(`usingPad=true;assert.equal(hint('Enter'),'A');
    choosePadNames('sony');assert.equal(hint('Enter'),'Cross');assert.equal(hint('KeyI'),'Create');
    choosePadNames('nonsense');assert.equal(padChoice,'sony');
    rebind('KeyF','KeyX');resetBindings();`);
  controls(store.get('emberfall_controls_v1')).run(`usingPad=true;
    assert.equal(hint('Enter'),'Cross');assert.equal(commandOf('KeyF'),'KeyF');
    padStyle=styleOfPad('Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)');
    assert.equal(hint('KeyI'),'Share');choosePadNames('auto');assert.equal(hint('KeyI'),'Share');`);
  controls('{"padNames":"toString"}').run(`assert.equal(padChoice,'auto');`);
});
