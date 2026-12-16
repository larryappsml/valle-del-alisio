import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.mjs';
import {cellOf,sweep,unitVector} from '../free-motion.mjs';
import {fishingTarget} from '../fishing-sites.mjs';
import {MAPS,groundAt,canWalk,SPAWN,farmLanding} from '../map.mjs';
import {ATLAS_LINKS} from '../world-layout.mjs';

test('Free diagonals stay fractional and slide instead of entering solid tiles',()=>{
 const solid=(x,y,nx,ny)=>Math.abs(nx-x)+Math.abs(ny-y)===1&&nx!==3;
 const vec=unitVector(1,1);
 let p=sweep({x:2,y:4},vec.x*.5,vec.y*.5,solid);
 assert(p.x>2&&p.x<2.5&&p.y>4.25);assert.equal(cellOf(p.x,p.y).x,2);
 for(let i=0;i<6;i++)p=sweep(p,.31,.16,solid);
 assert(p.x<2.5&&p.y>5);
});
test('Farm layout and direct routes preserve reachable crop plots and coherent fishing access',()=>{
 assert.equal(SPAWN.x,17);assert.equal(E.FARM.y2,24);assert.equal(ATLAS_LINKS.length,17);
 assert(canWalk('farm',17,7,{}));assert.notDeepEqual(farmLanding(17,6,E.newGame()),{x:17,y:6});
 for(const id of ['farm','river','beach']){
  const land=(x,y)=>groundAt(id,x,y,{}),walk=(x,y)=>canWalk(id,x,y,{});
  let n=0;for(let y=1;y<29;y++)for(let x=1;x<39;x++)for(const [a,b] of [[x+1,y],[x,y+1],[x-1,y],[x,y-1]]){
   const t=fishingTarget(id,{x,y},{x:a,y:b},land,walk);
   if(t){n++;assert(walk(x,y));assert.equal(land(a,b),'water');}
  }
  assert(n>=20,id);
  assert(!MAPS[id].objects.some(o=>o.kind==='sign'&&o.action==='fish'));
 }
});
test('Wild trees and rocks take several strikes and persist partial HP; stronger tools hit harder',()=>{
 const s=E.newGame();
 assert(E.hitResource(s,6,6,'tree').ok);assert.equal(E.resourceAt(s,6,6,'tree').hp,6);
 const p=E.loadGame(JSON.parse(JSON.stringify(s)));assert.equal(E.resourceAt(p,6,6,'tree').hp,6);
 p.tools.clear=3;assert.equal(E.hitResource(p,6,6,'tree').damage,5);
 assert(E.hitResource(p,6,6,'tree').gone);assert.equal(p.inventory.wood,6);
 for(let i=0;i<5;i++){const r=E.hitResource(p,4,4,'rock');assert.equal(r.gone,i===4);}
 assert(E.rockGone(E.loadGame(p),4,4));
});
test('Player-planted orchard ripens and mature tree removal also saves each hit',()=>{
 const s=E.newGame();s.inventory.sapling_apricot=1;
 for(let y=16;y<=18;y++)for(let x=10;x<=12;x++)s.tiles[x+','+y].debris=null;
 assert(E.plantTree(s,11,17,'sapling_apricot').ok);
 assert(E.treeAt(s,11,17).daysLeft>0);
 for(let i=0;i<11;i++)E.sleep(s);
 assert(E.treeAt(s,11,17).ripe);assert(E.harvestTree(s,11,17).ok);assert.equal(s.inventory.apricot,2);
 assert.equal(E.removeTree(s,11,17).hp,6);
 let d=E.loadGame(JSON.parse(JSON.stringify(s)));assert.equal(E.treeAt(d,11,17).axeHp,6);
 for(let i=0;i<3;i++){const r=E.removeTree(d,11,17);assert.equal(r.gone,i===2);}
 assert(!E.treeAt(d,11,17));assert(d.inventory.wood>=4);
});
