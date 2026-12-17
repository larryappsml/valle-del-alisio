import test from 'node:test';
import assert from 'node:assert/strict';
import {waterLight,tideFrame,drawTide} from '../oleaje.mjs';
import {atlasLamp,lightField} from '../local-light.mjs';

test('Sea repeats eight discrete frames without subpixel motion',()=>{
 for(let i=0;i<8;i++){
  assert.equal(tideFrame(i*240),i);
  assert.equal(tideFrame(i*240+239),i);
 }
 assert.equal(tideFrame(1920),0);
});
test('Weather and sunset have independent seasonal water ramps',()=>{
 const day={minute:720,season:'summer'};
 const noon=waterLight(day);
 assert(waterLight({...day,minute:1100})[0]>noon[0]);
 assert(waterLight({...day,rain:true})[1]<noon[1]);
 assert.notDeepEqual(waterLight({...day,season:'winter'}),noon);
});
test('Lamps follow individual native glass anchors and light the paving below',()=>{
 for(const [id,y] of [[244,-74],[59,-56],[318,-60],[125,-14]]){
  const lamp=atlasLamp(id,64,100);
  assert.equal(lamp.x,80);
  assert.equal(lamp.y,100+y);
  assert(lightField(lamp.style,0,0)>.8);
  assert(lightField(lamp.style,0,30-y)>.4);
 }
 assert.equal(atlasLamp(64,0,0),null);
});
test('Dry blocks bypass all animation surfaces',()=>{
 const image={},calls=[];
 drawTide({drawImage:(...args)=>calls.push(args)},{image},1,2,0,[1,1,1],false);
 assert.deepEqual(calls,[[image,512,1024,512,512]]);
});
