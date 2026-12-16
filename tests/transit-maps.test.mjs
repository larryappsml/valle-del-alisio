import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,SPAWN,canWalk} from '../map.mjs';
import {TRANSIT_HOMES,TRANSIT_MAPS} from '../transit-maps.mjs';
import {ATLAS_LINKS,OUTDOOR_MAPS,OVERWORLD_IDS,TRAIL_SCENERY,WORLD_BOUNDS,toWorld,worldCell,worldStep} from '../world-layout.mjs';

const dirs=[[1,0],[0,1],[-1,0],[0,-1]],key=(x,y)=>x+':'+y;
function walk(start,bridge){
 const q=[start],seen=new Set([key(start.x,start.y)]),maps=new Set();
 for(const p of q){
  maps.add(worldCell(p.x,p.y,{bridge}).map);
  for(const [dx,dy] of dirs){
   const b=worldStep(p.x,p.y,dx,dy,{bridge});if(!b)continue;
   const k=key(b.wx,b.wy);if(seen.has(k))continue;
   seen.add(k);q.push({x:b.wx,y:b.wy});
  }
 }
 return {maps,seen};
}
test('Both new exterior districts have 1200 tiles and original maps retain local coordinates',()=>{
 assert.deepEqual(Object.keys(TRANSIT_MAPS),['orchard-road','pine-pass']);
 assert.equal(WORLD_BOUNDS.width,240);assert.equal(WORLD_BOUNDS.height,160);
 for(const id of OVERWORLD_IDS){
  const m=OUTDOOR_MAPS[id];if(MAPS[id])assert.equal(m,MAPS[id]);
  assert.equal(m.h,30);assert.equal(m.w,40);assert(m.tiles.every(row=>row.length===40));
  const w=toWorld(id,12,10),b=worldCell(w.x,w.y,{bridge:true});
  assert.deepEqual([b.map,b.x,b.y],[id,12,10]);
 }
 assert(TRANSIT_MAPS['orchard-road'].objects.length>80);
 assert(TRANSIT_MAPS['pine-pass'].objects.length>100);
});
test('Every marked route and each side-path crosses its boundary on foot, without an exit/warp',()=>{
 for(const r of ATLAS_LINKS)for(let i=1;i<r.points.length;i++){
  const [a,b]=r.points[i-1],[u,v]=r.points[i],dx=Math.sign(u-a),dy=Math.sign(v-b),n=Math.abs(u-a)+Math.abs(v-b);
  assert(!dx||!dy,r.id);
  for(let j=0;j<n;j++)assert(worldStep(a+dx*j,b+dy*j,dx,dy,{bridge:true}),r.id+' '+key(a+dx*j,b+dy*j));
 }
 assert(ATLAS_LINKS.some(x=>x.id==='huertos-norte'));
 assert(ATLAS_LINKS.some(x=>x.id==='pinar-sur'));
 assert.equal(TRANSIT_MAPS['pine-pass'].exits.length,0);
 assert.equal(TRANSIT_MAPS['orchard-road'].exits.length,0);
});
test('The bridge unlocks the coast with neither gap bypass nor hidden forest wall',()=>{
 const start=toWorld('farm',SPAWN.x,SPAWN.y),before=walk(start,false),after=walk(start,true);
 assert.deepEqual(before.maps,new Set(['farm','orchard-road','town','pine-pass','ridge','trail','river','villa-alta','station','lake','ranch','ruins','festival','arrabal']));
 assert.deepEqual(after.maps,new Set([...before.maps,'beach','port']));
 assert(after.seen.size-before.seen.size>900);
 const trunks=new Set(TRAIL_SCENERY.filter(o=>o.solid).map(o=>key(o.x,o.y)));
 for(const pos of before.seen){
  const [x,y]=pos.split(':').map(Number);
  for(const [dx,dy] of dirs){
   const b=worldCell(x+dx,y+dy);
   if(b?.map==='trail'&&!b.walkable&&b.ground!=='water')assert(trunks.has(key(b.wx,b.wy)),key(b.wx,b.wy));
  }
 }
});
test('The two reserved mountain doorsteps and the three story/collectible stops stay free and reachable',()=>{
 const reached=walk(toWorld('farm',SPAWN.x,SPAWN.y),false).seen;
 for(const site of Object.values(TRANSIT_HOMES)){
  const [x,y]=[site.returnX??site.x,site.returnY??site.y],p=toWorld(site.map,x,y);
  assert(canWalk(OUTDOOR_MAPS[site.map],x,y));
  assert(reached.has(key(p.x,p.y)),JSON.stringify(site));
 }
});
