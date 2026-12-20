'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');

// The canvas and CSS both crop these sheets by coordinates. Catch missing,
// truncated or resized exports even when the renderer falls back to pixel art.
function sheet(name) {
  const data=readFileSync(join(__dirname,'../assets/realms',name+'.webp'));
  assert.equal(data.toString('ascii',0,4),'RIFF');
  assert.equal(data.readUInt32LE(4)+8,data.length);
  assert.equal(data.toString('ascii',8,12),'WEBP');
  const format=data.toString('ascii',12,16);
  if(format==='VP8X'){
    return [data.readUIntLE(24,3)+1,data.readUIntLE(27,3)+1,!!(data[20]&16)];
  }
  assert.equal(format,'VP8 ');
  return [data.readUInt16LE(26)&16383,data.readUInt16LE(28)&16383,false];
}

test('cover and three hero portrait crops match the bundled illustrations',()=>{
  assert.deepEqual(sheet('dawn'),[941,1672,false]);
  assert.deepEqual(sheet('heroes'),[3*512,1024,false]);
});

test('the nine landscapes occupy three rows per sheet',()=>{
  for(const name of ['upper','middle','lower'])assert.deepEqual(sheet(name),[1024,3*512,false]);
});

test('guardian sprites retain their transparency and full atlas bounds',()=>{
  assert.deepEqual(sheet('guardians'),[1254,1254,true]);
});
