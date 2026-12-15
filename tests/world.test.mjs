import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.mjs';
import {MAPS,SPAWN,canWalk,groundAt,BRIDGE} from '../map.mjs';
function walk(m,x,y,state){
 const q=[[x,y]],seen=new Set([x+','+y]);
 for(let i=0;i<q.length;i++)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const [x,y]=q[i],nx=x+dx,ny=y+dy,k=nx+','+ny;
   if(!seen.has(k)&&canWalk(m,nx,ny,state)){seen.add(k);q.push([nx,ny]);}
 }
 return seen;
}
test('all districts connect on foot; bridge gates the beach',()=>{
 assert.equal(Object.keys(MAPS).length,6);
 for(const m of Object.values(MAPS))for(const e of m.exits)assert(canWalk(MAPS[e.to],e.tx,e.ty,{bridge:true}));
 const farm=walk(MAPS.farm,SPAWN.x,SPAWN.y,{bridge:false});
 assert(MAPS.farm.exits.every(q=>farm.has(q.x+','+q.y)));
 assert(!walk(MAPS.river,10,1,{bridge:false}).has('39,17'));
 assert(walk(MAPS.river,10,1,{bridge:true}).has('39,17'));
 assert.equal(groundAt(MAPS.river,BRIDGE.x+2,BRIDGE.y,{bridge:true}),'bridge');
});
test('new field becomes 40 farm tiles and survives a reload',()=>{
 const s=E.newGame();s.money=1000;s.inventory.wood=30;s.inventory.stone=30;
 const base=Object.keys(s.tiles).length;assert.equal(E.tileAt(s,25,15),null);assert(E.expandFarm(s).ok);
 assert(E.tileAt(s,25,15));assert.equal(Object.keys(s.tiles).length,base+40);
 const restored=E.loadGame(JSON.parse(JSON.stringify(s)));
 assert(restored.expanded);assert(E.tileAt(restored,25,15));
});
test('hen, feed, overnight eggs and shipment',()=>{
 const s=E.newGame();s.money=900;s.inventory.wood=25;s.inventory.stone=22;s.inventory.grain=3;
 assert(E.buildCoop(s).ok);assert(E.buyHen(s).ok);assert(E.feedHens(s).ok);
 E.sleep(s);assert.equal(s.coop.eggs,2);
 assert(E.collectEggs(s).ok);assert(E.shipAll(s).ok);assert.equal(E.sleep(s).paid,62);
 assert.equal(E.loadGame(s).coop.birds,2);
});
test('forage returns only after two days',()=>{
 const s=E.newGame();assert(E.forage(s,'wood-2','wood').ok);
 assert(!E.forage(s,'wood-2','wood').ok);E.sleep(s);assert(!E.forage(s,'wood-2','wood').ok);
 E.sleep(s);assert(E.forage(s,'wood-2','wood').ok);assert.equal(s.inventory.wood,6);
});
