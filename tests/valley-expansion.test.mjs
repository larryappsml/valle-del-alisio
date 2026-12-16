import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.mjs';
import * as W from '../workshop.mjs';
import {buyNora,eatAnnex,loadNora,installNora,NORA_PINE,makeNoraRoom,installAnnex} from '../carpenter.mjs';
import {installRelics,loadRelics,relicProgress,collectRelic,depositRelic,claimRelicTier} from '../relic-house.mjs';
import {coastTide,poolStatus,installCoast} from '../coast-expansion.mjs';
import {MAPS,canWalk} from '../map.mjs';
import {atlasMap,toWorld,worldStep} from '../world-layout.mjs';

W.registerWorkshop();installRelics(E.ITEMS);
test('The valley really has two intervening traversable districts, not teleports',()=>{
 function length(start,dst){
  const q=[{...start,n:0}],seen=new Set([start.x+':'+start.y]);
  for(let i=0;i<q.length;i++){
   const p=q[i];if(p.x===dst.x&&p.y===dst.y)return p.n;
   for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const c=worldStep(p.x,p.y,a,b,{bridge:true});
    const key=c?.wx+':'+c?.wy;if(!c||seen.has(key))continue;
    q.push({x:c.wx,y:c.wy,n:p.n+1});seen.add(key);
   }
  }
  return Infinity;
 }
 for(const [a,b] of [['farm','town'],['town','ridge'],['farm','lake']]){
  const n=length(toWorld(a,17,9),toWorld(b,18,12));
  assert.ok(n>=80&&n<330,n);
 }
});
test('Nora is reachable; buying the annex adds matching walkable floor and one meal per day',()=>{
 const pine={...atlasMap('pine-pass'),objects:[...atlasMap('pine-pass').objects]};
 installNora(pine);
 assert.equal(pine.objects.filter(o=>o.id==='nora-door').length,1);
 assert.ok(canWalk(pine,NORA_PINE.backX,NORA_PINE.backY,{}));
 const room=makeNoraRoom();
 assert.ok(canWalk(room,20,19,{}));
 assert.equal(room.objects.find(o=>o.action==='carpenter').x,20);
 const home={...MAPS.house,tiles:MAPS.house.tiles.map(r=>r.slice()),objects:[...MAPS.house.objects]};
 assert.ok(!canWalk(home,31,16,{}));
 const s=E.newGame();s.money=1000;Object.assign(s.inventory,{wood:50,stone:50});
 assert.ok(buyNora(s,'workroom').ok);assert.equal(s.money,580);
 assert.equal(buyNora(s,'workroom').ok,false);
 installAnnex(home);assert.ok(canWalk(home,31,16,{}));
 assert.ok(!canWalk(home,31,14,{}));
 s.energy=50;assert.ok(eatAnnex(s).ok);assert.equal(s.energy,80);
 assert.equal(eatAnnex(s).ok,false);
 const t=E.loadGame(s);loadNora(t,s);assert.equal(eatAnnex(t).ok,false);
 E.sleep(t);t.energy=50;assert.ok(eatAnnex(t).ok);
});
test('Exclusive furnace: two copper bars per coal, ready to collect after save and reload',()=>{
 const s=E.newGame();s.money=1000;Object.assign(s.inventory,{stone:80,copper:20,coal:5});
 assert.equal(W.buildMachine(s,'industrial_kiln').ok,false);
 assert.ok(buyNora(s,'industrial_kiln').ok);
 assert.ok(E.farmAction(s,13,12,'build','industrial_kiln').ok);
 assert.ok(W.startBatch(s,13,12,'industrial_copper',1).ok);
 assert.equal(s.inventory.coal,2);
 E.tick(s,55);
 const t=E.loadGame(s);W.loadWorkshop(t,s);
 assert.equal(W.jobAt(t,13,12).status,'ready');
 assert.ok(W.collectBatch(t,13,12).ok);assert.equal(t.inventory.copper_bar,2);
 assert.equal(W.collectBatch(t,13,12).ok,false);
});
test('Relics are one-off discoveries with recoverable snapshots and unique prizes',()=>{
 const s=E.newGame();loadRelics(s);
 assert.ok(collectRelic(s,'relic_tile').ok);assert.ok(collectRelic(s,'relic_bell').ok);
 assert.equal(collectRelic(s,'relic_bell').ok,false);
 assert.ok(depositRelic(s,'relic_tile').ok);assert.ok(depositRelic(s,'relic_bell').ok);
 assert.equal(relicProgress(s).stage,1);
 assert.ok(claimRelicTier(s,'open-shutters').ok);
 const t=E.loadGame(s);loadRelics(t,s);
 assert.equal(relicProgress(t).count,2);assert.equal(claimRelicTier(t,'open-shutters').ok,false);
});
test('The cove rewards low tide only, and the two-day cooldown survives reload',()=>{
 const beach={...MAPS.beach,tiles:MAPS.beach.tiles.map(r=>r.slice()),objects:[...MAPS.beach.objects]};
 installCoast(beach);
 const pools=beach.objects.filter(o=>o.action==='tidepool');assert.equal(pools.length,3);
 const s=E.newGame();assert.ok(coastTide(s.minute).low);
 assert.ok(poolStatus(s,pools[0]).ok);assert.ok(E.forage(s,pools[0].id,'shell').ok);
 assert.equal(s.inventory.shell,1);
 const t=E.loadGame(s);assert.equal(poolStatus(t,pools[0]).reason,'regrow');assert.equal(t.inventory.shell,1);
 E.sleep(t);E.sleep(t);t.minute=700;
 assert.equal(poolStatus(t,pools[0]).reason,'tide');
 t.minute=1000;assert.ok(poolStatus(t,pools[0]).ok);
});
