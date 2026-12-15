import test from 'node:test';
import assert from 'node:assert/strict';
import {voiceMood,spriteMood} from '../conversation-art.mjs';
import {drawPortrait,PORTRAIT_W,PORTRAIT_H,PORTRAIT_MOODS} from '../portraits.mjs';
import {NPCS} from '../engine.mjs';

test('gifts, memories and mistakes change the conversation expression',()=>{
 assert.equal(voiceMood('vera',{moment:'memory'}),'tender');
 assert.equal(voiceMood('vera',{moment:'favourite'}),'surprise');
 assert.equal(voiceMood('irene',{moment:'favourite'}),'laugh');
 assert.equal(voiceMood('maia',{moment:'unavailable'}),'worried');
 assert.equal(spriteMood('surprise'),'surprised');
 assert.equal(spriteMood('laugh'),'happy');
 assert.equal(voiceMood('elio',{points:30}),'tender');
});
test('all seven portrait expressions differ for each of the neighbors',()=>{
 assert.deepEqual([PORTRAIT_W,PORTRAIT_H],[64,64]);
 assert.equal(PORTRAIT_MOODS.length,7);
 const faces=new Set();
 for(const {id} of NPCS){
  const frames=new Set();
  for(const expression of PORTRAIT_MOODS){
   const cells=[];
   let color;
   const g={fillRect(x,y,w,h){cells.push([color,x,y,w,h]);},set fillStyle(v){color=v;},save(){},restore(){},translate(){}};
   drawPortrait(g,id,0,0,{expression});
   assert.ok(cells.length>50,id);
   for(const [,x,y,w,h] of cells){
    assert.ok([x,y,w,h].every(Number.isInteger));
    assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=64&&y+h<=64);
   }
   const stamp=JSON.stringify(cells);
   frames.add(stamp);faces.add(stamp);
  }
  assert.equal(frames.size,7,id);
 }
 assert.equal(faces.size,NPCS.length*PORTRAIT_MOODS.length);
});
