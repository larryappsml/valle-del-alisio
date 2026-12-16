import test from 'node:test';
import assert from 'node:assert/strict';
import {shortestWalk} from '../navigation.mjs';
import {worldStep,toWorld} from '../world-layout.mjs';
const keyOf=(x,y)=>x+y*256;
test('A* finds the shortest legal walk through a single gap, and reports blocked goals',()=>{
 const goal={x:7,y:2};
 const canStep=(x,y,dx,dy)=>{
  const a=x+dx,b=y+dy;
  return a>=0&&a<12&&b>=0&&b<12&&(a!==4||b===5);
 };
 const path=shortestWalk({x:1,y:2},goal,{keyOf,isGoal:(x,y)=>x===goal.x&&y===goal.y,canStep});
 assert.equal(path.length,12);assert(path.some(a=>a.x===4&&a.y===5));
 assert.equal(shortestWalk({x:1,y:2},{x:69,y:1},{keyOf,isGoal:()=>true,canStep}),null);
});
test('Action goals stop beside the prop, not inside it; street route climbs the visible stairs',()=>{
 const start=toWorld('town',18,8),goal=toWorld('villa-alta',18,25),state={};
 const route=shortestWalk(start,goal,{keyOf,isGoal:(x,y)=>x===goal.x&&y===goal.y,canStep:(x,y,dx,dy)=>!!worldStep(x,y,dx,dy,state)});
 assert.equal(route.length,13);
 const sign=toWorld('villa-alta',21,6),here=toWorld('villa-alta',21,8);
 const stop=shortestWalk(here,sign,{keyOf,reach:1,isGoal:()=>true,canStep:(x,y,dx,dy)=>!!worldStep(x,y,dx,dy,state)});
 assert.equal(stop.length,1);
 assert.deepEqual(stop[0],toWorld('villa-alta',21,7));
});
