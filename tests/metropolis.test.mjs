import test from 'node:test';
import assert from 'node:assert/strict';
import {CITY_MAPS,CITY_ARRIVAL,drawCityGround,drawCityDetail} from '../metropolis.mjs';
import {canWalk,groundAt} from '../map.mjs';
const direct=[[0,1],[1,0],[0,-1],[-1,0]];
function flood(m){
 const cells=new Set(),open=[[m.spawn.x,m.spawn.y]],key=(x,y)=>x+'/'+y;
 while(open.length){
  const [x,y]=open.pop(),k=key(x,y);
  if(cells.has(k)||!canWalk(m,x,y,{}))continue;
  cells.add(k);
  for(const [u,v] of direct)open.push([x+u,y+v]);
 }
 return (x,y)=>cells.has(key(x,y));
}
test('Puerto Albor has a connected local station, plaza, open promenade and three interior routes',()=>{
 assert.equal(Object.keys(CITY_MAPS).length,4);
 const city=CITY_MAPS[CITY_ARRIVAL.to];
 assert.ok(canWalk(city,CITY_ARRIVAL.tx,CITY_ARRIVAL.ty,{}));
 assert.equal(city.objects.filter(o=>o.action==='door').length,3);
 assert.ok(city.objects.some(o=>o.action==='city-return'));
 for(const m of Object.values(CITY_MAPS)){
  assert.equal(m.w,40);assert.equal(m.h,30);
  const reach=flood(m);
  for(const o of m.objects.filter(o=>o.action)){
   assert.ok([[0,0],...direct].some(([u,v])=>reach(o.x+u,o.y+v)),o.id+' must be reachable.');
   if(o.to){assert.ok(CITY_MAPS[o.to]);assert.ok(canWalk(CITY_MAPS[o.to],o.tx,o.ty,{}),o.id+' landing.');}
  }
 }
 assert.ok(canWalk(city,11,12,{}));
 assert.ok(canWalk(CITY_MAPS['albor-gallery'],22,16,{}));
});
test('all city art draws to the common native grid and leaves other maps to their normal renderer',()=>{
 let strokes=0;
 const g={fillRect(x,y,w,h){strokes++;for(const v of [x,y,w,h])assert.equal(Math.abs(v%2),0);assert.ok(w>0&&h>0);}};
 for(const [id,m] of Object.entries(CITY_MAPS)){
  assert.ok(drawCityGround(g,(x,y)=>groundAt(m,x,y,{}),id));
  for(const o of m.objects)assert.ok(drawCityDetail(g,o.kind,o.x*32,o.y*32,{time:0,...o.opts}));
 }
 assert.ok(strokes>25000);
 assert.equal(drawCityGround(g,()=>'', 'farm'),false);
 assert.equal(drawCityDetail(g,'barn',0,0),false);
});
