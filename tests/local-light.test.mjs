import test from 'node:test';
import assert from 'node:assert/strict';
import {eveningLight,lightField,localEmission,selectLights,lightRadius} from '../local-light.mjs';
import {addStreetLights,drawStreetLamp} from '../street-lights.mjs';
import {canWalk,MAPS} from '../map.mjs';
import {OUTDOOR_MAPS,worldStep,toWorld} from '../world-layout.mjs';

test('Dawn and sunset change ambient light and switch off the lamps during daylight',()=>{
 assert.equal(eveningLight(720).shade,0);
 assert.equal(eveningLight(720).lamps,0);
 assert(eveningLight(1080).dusk>0);
 assert(eveningLight(1120).lamps<eveningLight(1240).lamps);
 assert(eveningLight(1290,true).shade>eveningLight(1290).shade);
 assert.deepEqual(eveningLight(1440),eveningLight(0));
 assert(eveningLight(340).lamps<eveningLight(310).lamps);
 assert.equal(eveningLight(395).shade,0);
});
test('A lamp illuminates ground below its bulb, fades at distance, and has bounded cost',()=>{
 assert(lightField('street',15,27)>lightField('street',15,-27));
 assert(lightField('street',39,38)>.2);
 assert.equal(lightField('street',150,0),0);
 assert.deepEqual(localEmission('city-lamp',3,5),{style:'street',x:112,y:154});
 assert.equal(localEmission('bench',3,5),null);
 assert(lightRadius('copper').x<lightRadius('street').x);
 const lights=Array.from({length:27},(_,i)=>({style:'street',x:i*15,y:80}));
 lights.push({style:'street',x:-10000,y:80});
 const found=selectLights(lights,{x:0,y:0,w:360,h:160});
 assert.equal(found.length,18);
 assert(found.every(o=>o.x>=0));
});
test('New posts are on native pixels, do not block entries, and brighten even in reduced-motion mode',()=>{
 const world=Object.fromEntries(Object.entries(OUTDOOR_MAPS).map(([id,m])=>[id,{...m,objects:m.objects.slice()}]));
 addStreetLights(world,canWalk);
 for(const id of ['town','villa-alta','farm','beach']){
  const m=world[id],lamps=m.objects.filter(o=>o.kind==='village-lamp');
  assert(lamps.length>=2);
  assert(lamps.every(o=>canWalk(m,o.x,o.y,{bridge:true})&&o.solid===false));
  assert.equal(new Set(lamps.map(o=>o.x+','+o.y)).size,lamps.length);
 }
 for(const [x,y] of [[10,10],[34,16],[32,25]])assert(canWalk(MAPS.town,x,y,{}));
 const foot=toWorld('town',18,6);assert(worldStep(foot.x,foot.y,0,-1,{}));
 function art(minute){
  const calls=[],g={fillRect(x,y,w,h){calls.push([g.fillStyle,x,y,w,h]);}};
  assert(drawStreetLamp(g,'village-lamp',0,0,{minute,time:0}));
  return calls;
 }
 assert.notDeepEqual(art(720),art(1270));
});
