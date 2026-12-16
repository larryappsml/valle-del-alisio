import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame} from '../engine.mjs';
import {OUTDOOR_MAPS,toWorld,worldStep} from '../world-layout.mjs';
import {profiles,residents,returning} from '../valley-life.mjs';
import {destination,installRouteResidents,installSites,setShifts,secondShift} from '../valley-residents.mjs';

const dayState={...newGame(),day:19,seasonDay:19,minute:930,bridge:true};
test('Cada vecino tiene un destino de oficio y los eventos respetan el clima y la costa',()=>{
 assert.equal(residents.length,44);
 assert.equal(destination({...dayState,day:20},profiles.clara).location,'ruins');
 assert.equal(destination({...dayState,day:19},profiles.clara).location,'town');
 assert.equal(destination({...dayState,minute:480},profiles.esteban).routine,'En el andén');
 assert.equal(destination({...dayState,minute:480},profiles.rodrigo).routine,'En el muelle');
 assert.equal(destination({...dayState,minute:480,rain:true},profiles.rodrigo).routine,'En la lonja');
 assert.equal(destination({...dayState,minute:754,bridge:false},profiles.candela).location,'port');
 assert.equal(destination({...dayState,day:8,seasonDay:7,minute:990},profiles.adrian).location,'festival');
 assert.equal(destination({...dayState,day:8,seasonDay:7,minute:990,rain:true},profiles.adrian).location,'town');
 assert.equal(destination({...dayState,minute:1040,day:20,bridge:false},profiles.ines).location,'town');
 assert.equal(secondShift({minute:500},'alba'),true);
 assert.equal(secondShift({minute:1100},'alba'),false);
});
function flood(s){
 const origin=toWorld('farm',17,9),todo=[origin],seen=new Set([origin.x+','+origin.y]);
 for(const {x,y} of todo)for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
  const key=(x+dx)+','+(y+dy);
  if(seen.has(key)||!worldStep(x,y,dx,dy,s))continue;
  seen.add(key);todo.push({x:x+dx,y:y+dy});
 }
 return seen;
}
test('Turnos nuevos comprobados a pie, sin duplicar la presencia activa ni recrear turnos iguales',()=>{
 installRouteResidents(OUTDOOR_MAPS);
 installSites(OUTDOOR_MAPS);
 for(const open of [false,true]){
  const state={...dayState,bridge:open,umbriaOpen:open,umbriaShrineOpen:open},seen=flood(state);
  for(const [day,minute,rain] of [[19,480,false],[20,783,false],[13,1010,false],[20,905,false],[19,905,false],[14,1000,false],[20,1055,false],[20,1055,true],[14,1220,false]]){
   const s={...state,day,seasonDay:day,minute,rain};
   setShifts(s,OUTDOOR_MAPS);
   const names=new Set();
   for(const district of Object.values(OUTDOOR_MAPS))for(const o of district.objects.filter(o=>o.resident)){
    assert(!names.has(o.id),o.id);names.add(o.id);
    if(!open&&['port','beach','umbria'].includes(district.id))continue;
    const {x,y}=toWorld(district.id,o.x,o.y);
    assert(seen.has(`${x},${y}`),`${o.id} ${district.id} (${o.x},${o.y}) ${day}/${minute} lluvia ${rain}`);
    assert(o.routine);
   }
   assert.equal(names.size,minute>=480&&minute<1080?44:44-returning.size);
   const before=OUTDOOR_MAPS.town.objects;
   setShifts(s,OUTDOOR_MAPS);
   assert.equal(OUTDOOR_MAPS.town.objects,before);
  }
 }
});
