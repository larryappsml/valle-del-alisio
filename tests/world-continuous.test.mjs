import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,canWalk} from '../map.mjs';
import {WORLD_BOUNDS,ATLAS_LINKS,OUTDOOR_MAPS,worldCell,worldStep,toWorld} from '../world-layout.mjs';
import {VILLAGE_INTERIORS,VILLAGE_DOORS} from '../village-interiors.mjs';
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
function reachable(start,bridge){
 const q=[start],seen=new Set(q.map(p=>p.x+','+p.y)),regions=new Set(['farm']);
 for(let i=0;i<q.length;i++)for(const [dx,dy] of dirs){
  const p=q[i],key=(p.x+dx)+','+(p.y+dy);
  if(seen.has(key))continue;
  const c=worldStep(p.x,p.y,dx,dy,{bridge});if(!c)continue;
  q.push({x:c.wx,y:c.wy});seen.add(key);regions.add(c.map);
 }
 return regions;
}
test('The connected atlas is walkable without exits teleporting and beach depends on the bridge',()=>{
 const start=toWorld('farm',10,9);
 assert(!worldCell(WORLD_BOUNDS.maxX,WORLD_BOUNDS.minY,{}));
 assert.deepEqual(reachable(start,false),new Set(['farm','orchard-road','town','pine-pass','trail','river','ridge','villa-alta','station','lake','ranch','ruins','festival','arrabal']));
 assert(reachable(start,true).has('beach'));
 for(const link of ATLAS_LINKS)for(let i=1;i<link.points.length;i++){
  const [x0,y0]=link.points[i-1],[x1,y1]=link.points[i],dx=Math.sign(x1-x0),dy=Math.sign(y1-y0);
  for(let [x,y]=[x0,y0];x!==x1||y!==y1;x+=dx,y+=dy)assert(worldStep(x,y,dx,dy,{bridge:true}),link.id);
 }
});
test('Every village door and return is on its own walkable approach, stores have physical counters',()=>{
 assert.equal(VILLAGE_DOORS.length,14);assert.equal(Object.keys(VILLAGE_INTERIORS).length,14);
 for(const d of VILLAGE_DOORS){
  const room=VILLAGE_INTERIORS[d.to];const exit=room.exits[0];
  assert(canWalk(MAPS[d.map]||OUTDOOR_MAPS[d.map],d.backX,d.backY,{bridge:true}),d.label);
  assert(canWalk(room,d.tx,d.ty,{}));assert(canWalk(room,exit.x,exit.y,{}));
  assert.deepEqual([exit.to,exit.tx,exit.ty],[d.map,d.backX,d.backY]);
 }
 assert(VILLAGE_INTERIORS['store-alacena'].objects.some(o=>o.kind==='room-counter'&&o.action==='shop'));
 assert(VILLAGE_INTERIORS['store-ines'].objects.some(o=>o.kind==='room-counter'&&o.action==='shop'));
 assert(VILLAGE_INTERIORS['workshop-hugo'].objects.some(o=>o.action==='carpenter'));
 assert(VILLAGE_INTERIORS['store-herreria'].objects.some(o=>o.kind==='room-counter'&&o.action==='upgrade'));
});
