import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,canWalk} from '../map.mjs';
import {VILLAGE_DOORS} from '../village-interiors.mjs';
import {TRAIN_STATION,STATION_ARRIVAL,installStation,paintStation} from '../estuary-station.mjs';

const key=(x,y)=>x+','+y;
function walk(map,start){
 const seen=new Set(),pending=[start];
 for(let i=0;i<pending.length;i++){
  const [x,y]=pending[i],id=key(x,y);
  if(seen.has(id)||!canWalk(map,x,y))continue;
  seen.add(id);pending.push([x-1,y],[x+1,y],[x,y-1],[x,y+1]);
 }
 return seen;
}
test('Apeadero is reachable from the plaza, is idempotent and preserves existing visits',()=>{
 const town=structuredClone(MAPS.town),original=structuredClone(town);
 assert.ok(installStation(town));
 assert.deepEqual(town.objects.slice(0,original.objects.length),original.objects);
 assert.ok(installStation(town));
 assert.equal(town.objects.filter(o=>o.action==='city-train').length,1);
 const {x,y,hitbox}=TRAIN_STATION;
 for(let j=hitbox.y;j<hitbox.y+hitbox.h;j++)for(let i=hitbox.x;i<hitbox.x+hitbox.w;i++){
  assert.ok(canWalk(original,i,j),'footprint had an existing solid '+key(i,j));
  assert.ok(!canWalk(town,i,j),'new building should be solid '+key(i,j));
 }
 const seen=walk(town,[19,12]);
 assert.ok(seen.has(key(STATION_ARRIVAL.x,STATION_ARRIVAL.y)));
 assert.deepEqual([STATION_ARRIVAL.x,STATION_ARRIVAL.y],[x,y+1]);
 const before=walk(original,[19,12]);
 for(const d of VILLAGE_DOORS.filter(d=>d.map==='town')){
  for(const [a,b] of [[d.x,d.y+1],[d.x,d.y-1],[d.x+1,d.y],[d.x-1,d.y]]){
   assert.equal(seen.has(key(a,b)),before.has(key(a,b)),'lost access to '+d.to);
  }
 }
 for(const xx of [0,39])for(const yy of [4,12,13,22])assert.equal(seen.has(key(xx,yy)),before.has(key(xx,yy)),'changed seam '+key(xx,yy));
});
test('Station paint is pixel-aligned, visibly changes when opened, and hides the train when locked',()=>{
 const draw=(kind,unlocked,time=0)=>{
  const strokes=[],stack=[];let x=0,y=0,s=1;
  const g={fillStyle:'',
   save(){stack.push([x,y,s]);},
   restore(){[x,y,s]=stack.pop();},
   scale(a,b){assert.equal(a,b);s*=a;},
   translate(a,b){x+=a*s;y+=b*s;},
   fillRect(a,b,w,h){
    assert.ok([x+a*s,y+b*s,w*s,h*s].every(Number.isInteger));
    strokes.push([this.fillStyle,x+a*s,y+b*s,w*s,h*s]);
   }
  };
  assert.ok(paintStation(g,kind,64,64,{unlocked,time}));
  return strokes;
 };
 for(const k of ['estuary-station','estuary-rail','estuary-buffer','estuary-sign'])assert.ok(draw(k,false).length>5,k);
 assert.notDeepEqual(draw('estuary-station',false),draw('estuary-station',true));
 assert.equal(draw('estuary-locomotive',false).length,0);
 assert.ok(draw('estuary-locomotive',true,700).length>100);
 assert.equal(paintStation({},'unrelated',0,0),false);
});
