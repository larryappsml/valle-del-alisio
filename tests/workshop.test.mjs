import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.mjs';
import * as W from '../workshop.mjs';
import {MAPS,LANDMARKS,interactAt,canWalk} from '../map.mjs';
import {CHAPTERS,loadLandmarks,visit,refresh} from '../arrival.mjs';
W.registerWorkshop();
function setup(){
 const s=E.newGame();
 W.loadWorkshop(s);loadLandmarks(s);
 Object.assign(s.inventory,{wood:80,stone:65,copper:28,coal:20,turnip:7,pumpkin:5,berry:6,quartz:4,amber:3,gem:2});
 return s;
}
function place(s,id,x,y){
 assert(W.buildMachine(s,id).ok);const t=E.tileAt(s,x,y);t.debris=null;
 assert(E.farmAction(s,x,y,'build',id).ok);
 assert.equal(W.machineAt(s,x,y),id);
}
test('World landmarks are discoverable from walkable neighboring tiles, without moving any player spawn',()=>{
 assert.equal(LANDMARKS.length,5);assert.equal(CHAPTERS.length,3);
 for(const l of LANDMARKS){
  const m=MAPS[l.map];
  assert.equal(interactAt(m,l.x,l.y),l);
  assert([[1,0],[0,1],[-1,0],[0,-1]].some(([x,y])=>canWalk(m,l.x+x,l.y+y)));
 }
});
test('Visited landmarks and limited recovery persist without altering old saves',()=>{
 const s=setup();s.energy=70;
 assert(visit(s,'lime-well'));assert(!visit(s,'lime-well'));
 assert(refresh(s,true).ok);assert.equal(s.energy,80);assert(!refresh(s,true).ok);
 assert(refresh(s).ok);assert.equal(s.energy,96);
 const raw=JSON.parse(JSON.stringify(s)),restored=E.loadGame(raw);loadLandmarks(restored,raw);
 assert.deepEqual(restored.landmarks,{'lime-well':1});assert(!refresh(restored,true).ok);
 E.sleep(restored);restored.energy=85;assert(refresh(restored).ok);assert.equal(restored.energy,100);
});
test('Seeds are seasonal and all press/prep crops are stocked in their planting seasons',()=>{
 for(const id of ['beet','eggplant','potato']){
  const crop=Object.values(E.CROPS).find(r=>r.harvest===id);assert(crop,id);
  const s=E.newGame();s.season=crop.seasons[0];assert(E.shopInventory(s).some(i=>i.id===crop.id));
  s.season=E.SEASONS.find(x=>!crop.seasons.includes(x.id)).id;assert(!E.shopInventory(s).some(i=>i.id===crop.id));
 }
});
test('All four production machines can be built, preserve jobs through reload and sell for more than inputs',()=>{
 const s=setup();
 for(const [id,x,y,r] of [['press',11,11,'pumpkin_juice'],['prep_station',12,11,'chopped_turnip'],['kiln',13,11,'copper_bar'],['polisher',14,11,'quartz_polished']]){
  place(s,id,x,y);
  const recipe=W.PRODUCTION[r];
  assert(E.ITEMS[r].sell>Object.entries(recipe.cost).reduce((a,[k,n])=>a+E.ITEMS[k].sell*n,0));
  assert(!W.startBatch(s,x,y,r,-1).ok);assert(!W.startBatch(s,x,y,r,6).ok);
  assert(W.startBatch(s,x,y,r,2).ok);assert(!W.startBatch(s,x,y,r,1).ok);
  assert.equal(W.jobAt(s,x,y).status,'working');assert(!W.collectBatch(s,x,y).ok);
 }
 const raw=JSON.parse(JSON.stringify(s));const restored=E.loadGame(raw);W.loadWorkshop(restored,raw);
 assert.deepEqual(restored.machines,s.machines);E.sleep(restored);
 for(const [x,y,shop,r] of [[11,11,'grocer','pumpkin_juice'],[12,11,'grocer','chopped_turnip'],[13,11,'smith','copper_bar'],[14,11,'smith','quartz_polished']]){
  assert.equal(W.jobAt(restored,x,y).status,'ready');assert(W.collectBatch(restored,x,y).ok);
  assert(!W.collectBatch(restored,x,y).ok);
  assert(!W.sellNow(restored,shop==='smith'?'grocer':'smith',r,1).ok);
  const money=restored.money;assert(W.sellNow(restored,shop,r,2).ok);assert.equal(restored.money,money+2*E.ITEMS[r].sell);
  assert(!W.sellNow(restored,shop,r,1).ok);
  assert(E.farmAction(restored,x,y,'remove').ok);assert(!W.machineAt(restored,x,y));
 }
});
