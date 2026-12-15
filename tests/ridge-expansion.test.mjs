import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS, canWalk, interactAt, exitAt} from '../map.mjs';
import {installRidge, RIDGE_PORTAL, RIDGE_APPROACH, RIDGE_ROCK_TILES} from '../ridge-expansion.mjs';

const mounted=()=>{const m=structuredClone(MAPS.ridge);assert.equal(installRidge(m),true);return m;};
function reachable(m,origin){
 const open=[origin],seen=new Set();
 while(open.length){
  const [x,y]=open.pop(),key=x+','+y;
  if(seen.has(key)||!canWalk(m,x,y,{}))continue;
  seen.add(key);open.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
 }
 return seen;
}
test('mounts a single real mine entrance without changing saved approach points',()=>{
 const m=mounted();
 const mine=interactAt(m,RIDGE_PORTAL.x,RIDGE_PORTAL.y);
 assert.equal(mine.id,'mine');assert.equal(mine.action,'mine');
 assert.equal(m.objects.filter(o=>o.action==='mine').length,1);
 for(const [x,y] of RIDGE_APPROACH)assert(canWalk(m,x,y,{}));
 const n=m.objects.length;assert.equal(installRidge(m),false);assert.equal(m.objects.length,n);
});
test('both historic approaches to the sierra still lead to the front of the mine',()=>{
 const m=mounted();
 for(const [x,y] of [[0,13],[8,29]]){
  assert(exitAt(m,x,y));
  const seen=reachable(m,[x,y]);
  assert(seen.has('26,10'));assert(seen.has('27,11'));
 }
});
test('mountain has a large physical footprint and three accessible details',()=>{
 const m=mounted();
 assert(RIDGE_ROCK_TILES.length>=130);
 for(const {x,y} of RIDGE_ROCK_TILES)assert(!canWalk(m,x,y,{}),x+','+y);
 const details=m.objects.filter(o=>o.id.startsWith('bermeja-')&&o.action==='interior-note');
 assert.equal(details.length,3);
 const seen=reachable(m,[27,11]);
 for(const {x,y} of details)assert([[x+1,y],[x-1,y],[x,y+1],[x,y-1]].some(([u,v])=>seen.has(u+','+v)));
});
