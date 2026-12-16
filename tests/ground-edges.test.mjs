import test from 'node:test';
import assert from 'node:assert/strict';
import {groundBeneath,pavingCoverage,softGround} from '../ground-edges.mjs';
test('the meadow under paving inherits nearby materials and preserves canals and structures',()=>{
 const land=(x,y)=>x===0&&y===0?'stone':x===1&&y===0?'sand':x===0&&y===1?'water':x===-1&&y===0?'bridge':'wall';
 const natural=groundBeneath(land);
 assert.equal(natural(0,0),'sand');
 assert.equal(natural(0,1),'water');
 assert.equal(natural(-1,0),'bridge');
 assert.equal(natural(3,3),'wall');
 for(const k of ['water','bridge','woodFloor','tilled','void'])assert.equal(softGround(k),false);
});
test('paving reaches its solid center, feathers on both sides and rounds a right angle',()=>{
 const cell=(x,y)=>x>=0&&y>=0&&x<2&&y<2?'stone':'grass';
 assert.equal(pavingCoverage(cell,10,10),1);
 assert.equal(pavingCoverage(cell,-12,6),0);
 const margins=Array.from({length:24},(_,y)=>pavingCoverage(cell,-1,y+4));
 assert.ok(margins.some(v=>v>0&&v<.6));
 assert.ok(new Set(margins).size>=8);
 assert.ok(pavingCoverage(cell,0,0)<pavingCoverage(cell,0,11));
});
test('native edge field is deterministic across chunk boundaries, including negative origins',()=>{
 const world=(x,y)=>x>=-2&&y<0?'stone':'path';
 const chunk=(dx,dy)=>(x,y)=>world(x+dx,y+dy);
 const second=chunk(-40,30);
 const across=(x,y)=>second(x+40,y-30);
 for(const [x,y] of [[-1,-1],[-32,-11],[65,-1],[78,0]]){
  assert.equal(pavingCoverage(world,x,y),pavingCoverage(across,x,y));
 }
});
