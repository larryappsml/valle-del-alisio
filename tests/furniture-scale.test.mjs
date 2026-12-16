import test from 'node:test';
import assert from 'node:assert/strict';
import {drawFarmObject} from '../farm-objects.mjs';
import {drawPlazaObject} from '../plaza-art.mjs';
import {drawVillaProp} from '../villa-art.mjs';
import {drawCityDetail} from '../metropolis.mjs';

function bounds(draw){
 const r=[];const a={x:0,y:0};const states=[];
 const g={fillRect(x,y,w,h){if(String(this.fillStyle).length===9)return;r.push([a.x+x,a.y+y,w,h]);},
  save(){states.push({...a})},restore(){Object.assign(a,states.pop())},translate(x,y){a.x+=x;a.y+=y}};
 assert(draw(g));assert(r.length>10);
 const minX=Math.min(...r.map(x=>x[0])),maxX=Math.max(...r.map(x=>x[0]+x[2]));
 const minY=Math.min(...r.map(x=>x[1])),maxY=Math.max(...r.map(x=>x[1]+x[3]));
 return {width:maxX-minX,height:maxY-minY,maxY};
}
test('park seats, tables and barrels have character-relative sizes and stable feet',()=>{
 for(const b of [
  bounds(g=>drawFarmObject(g,'bench',0,0)),
  bounds(g=>drawFarmObject(g,'table',0,0)),
  bounds(g=>drawPlazaObject(g,'bench',0,0,{map:'town'})),
  bounds(g=>drawPlazaObject(g,'table',0,0,{map:'town'})),
  bounds(g=>drawVillaProp(g,'villa-seat',0,0)),
  bounds(g=>drawCityDetail(g,'city-seat',0,0))
 ]){
  assert(b.width>=43,JSON.stringify(b));
  assert(b.height>=20&&b.height<48,JSON.stringify(b));
  assert(b.maxY>=26&&b.maxY<=36,JSON.stringify(b));
 }
 const barrel=bounds(g=>drawFarmObject(g,'barrel',0,0));
 assert(barrel.width>=30&&barrel.height>=30&&barrel.maxY===28);
});
test('both public fountains read as features, not tabletop-sized props',()=>{
 const town=bounds(g=>drawPlazaObject(g,'fountain',0,0));
 const city=bounds(g=>drawCityDetail(g,'city-fountain',0,0));
 assert(town.width>=105&&town.height>=70);
 assert(city.width>=85&&city.height>=50);
});
