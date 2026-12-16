import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,canWalk} from '../map.mjs';
import {atlasMap,toWorld,worldCell,worldStep} from '../world-layout.mjs';
import {HIGH_VILLA_ID,VILLA_RISES,VILLA_SITES,villaGrade} from '../villa-relief.mjs';
import {loadLandmarks,visit} from '../arrival.mjs';
import {VILLAGE_DOORS} from '../village-interiors.mjs';
import {drawVillaProp,paintVillaRelief,paintVillaWaterfall} from '../villa-art.mjs';
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
const key=(x,y)=>x+','+y;
function walk(start,blocked=()=>false){
 const queue=[start],seen=new Set([key(start.x,start.y)]);
 for(const p of queue)for(const [dx,dy] of dirs){
  const n=worldStep(p.x,p.y,dx,dy,{bridge:false});
  if(!n||seen.has(key(n.wx,n.wy))||blocked(n))continue;
  seen.add(key(n.wx,n.wy));queue.push({x:n.wx,y:n.wy});
 }
 return seen;
}
test('Villa de la Sal has three grades, real stair routes and no shortcut up a rock face',()=>{
 const start=toWorld('town',18,12),whole=walk(start);
 const onlyGround=walk(start,c=>['stair','slope'].includes(c.ground));
 const onlyMiddle=walk(start,c=>c.map===HIGH_VILLA_ID&&['stair','slope'].includes(c.ground));
 const top=toWorld(HIGH_VILLA_ID,22,8),mid=toWorld(HIGH_VILLA_ID,18,24);
 assert(whole.has(key(top.x,top.y))&&whole.has(key(mid.x,mid.y)));
 assert(!onlyGround.has(key(mid.x,mid.y))&&!onlyMiddle.has(key(top.x,top.y)));
 assert(onlyMiddle.has(key(mid.x,mid.y)));
 assert.deepEqual([villaGrade('town',18,12),villaGrade(HIGH_VILLA_ID,18,24),villaGrade(HIGH_VILLA_ID,22,8)],[0,1,2]);
 for(const pass of VILLA_RISES){
  const at=toWorld(pass.map,pass.x,pass.y),c=worldCell(at.x,at.y,{});
  assert(['stair','slope'].includes(c.ground));assert(whole.has(key(at.x,at.y)));
 }
 const face=toWorld(HIGH_VILLA_ID,18,15);
 assert.equal(worldCell(face.x,face.y,{}).ground,'cliff');
 assert.equal(worldStep(face.x,face.y+1,0,-1,{}),null);
 assert.equal(canWalk(MAPS.town,21,5),false);
});
test('Street-level and hillside sites have connected on-foot approaches and the discoveries survive reload',()=>{
 const start=toWorld('town',18,12),seen=walk(start);
 // Every plaza door, including the three 0.33 civic interiors, and the station front.
 const townDoorFronts=[...VILLAGE_DOORS.filter(d=>d.map==='town').map(d=>[d.backX,d.backY]),[32,25]];
 assert.equal(townDoorFronts.length,12);
 for(const [x,y] of townDoorFronts){
  const at=toWorld('town',x,y);
  assert(seen.has(key(at.x,at.y)),'door front '+key(x,y));
 }
 const m=atlasMap(HIGH_VILLA_ID);
 assert.equal(m.exits.length,0);
 assert(m.objects.length>=65);
 const s={day:9};loadLandmarks(s,{});
 for(const o of VILLA_SITES){
  const at=toWorld(HIGH_VILLA_ID,o.x,o.y);
  assert(dirs.some(([a,b])=>seen.has(key(at.x+a,at.y+b))),o.id);
  assert.equal(visit(s,o.id),true);assert.equal(visit(s,o.id),false);
 }
 const restored={day:9};loadLandmarks(restored,JSON.parse(JSON.stringify(s)));
 assert.deepEqual(restored.landmarks,s.landmarks);
});
test('Cliff, ramps, waterfall and hillside props paint on the native pixel grid',()=>{
 let strokes=0;const g={fillRect(...a){assert(a.every(v=>Number.isFinite(v)&&v%2===0));assert(a[2]>0&&a[3]>0);strokes++;}};
 const m=atlasMap(HIGH_VILLA_ID);
 paintVillaRelief(g,(x,y)=>m.tiles[y]?.[x],m.id,'spring');
 paintVillaWaterfall(g,0,0,800);
 for(const o of VILLA_SITES)assert(drawVillaProp(g,o.kind,0,0,{season:'winter'}));
 assert(strokes>12000);
});
