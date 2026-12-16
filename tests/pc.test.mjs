import {CITY_MAPS} from '../metropolis.mjs';
import {installAlborResidents} from '../albor-progress.mjs';
import {OUTDOOR_MAPS} from '../world-layout.mjs';
import {makeNoraRoom} from '../carpenter.mjs';
import {installRouteResidents} from '../valley-residents.mjs';
import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../engine.mjs'
import {MAPS,canWalk,schedule} from '../map.mjs'
import {VILLAGE_INTERIORS,scheduleVillageInteriors,villagerIndoors} from '../village-interiors.mjs'

test('El cofre divide, conserva y devuelve las pilas sin duplicarlas',()=>{
 const s=E.newGame()
 assert.equal(E.transfer(s,'inventory','seed_turnip',9),false)
 assert(E.transfer(s,'inventory','seed_turnip',4))
 const copy=E.loadGame(JSON.parse(JSON.stringify(s)))
 assert.equal(copy.inventory.seed_turnip,4)
 assert(E.transfer(copy,'chest','seed_turnip',4))
 assert.equal(copy.inventory.seed_turnip,8)
 assert.equal(copy.chest.seed_turnip,undefined)
})

test('Dos vetas de cobre permiten regar dos casillas con una acción',()=>{
 const s=E.newGame()
 for(let i=0;i<2;i++){
  E.enterMine(s)
  const n=s.mine.nodes[0]
  while(n.hp)assert(E.mineAction(s,'pickaxe',n.id).ok)
  E.leaveMine(s)
 }
 assert(E.upgrade(s,'water').ok)
 for(let x=11;x<=12;x++)assert(E.farmAction(s,x,12,'hoe').ok)
 assert(E.farmAction(s,11,12,'water').ok)
 assert(E.tileAt(s,12,12).watered)
})

test('El trigo restaura el molino y alimenta la receta de pan',()=>{
 const s=E.newGame()
 assert(!E.mill(s).ok)
 assert(E.buy(s,'seed_wheat',4).ok)
 for(let x=11;x<=14;x++){
  assert(E.farmAction(s,x,12,'hoe').ok)
  assert(E.farmAction(s,x,12,'plant','seed_wheat').ok)
 }
 for(let d=0;d<4;d++){
  for(let x=11;x<=14;x++)if(!s.rain)assert(E.farmAction(s,x,12,'water').ok)
  E.sleep(s)
 }
 for(let x=11;x<=14;x++)assert(E.farmAction(s,x,12,'harvest').ok)
 Object.assign(s.inventory,{wood:12,stone:8,egg:1})
 assert(E.mill(s).ok)
 const copy=E.loadGame(s)
 assert(copy.mill)
 assert(E.mill(copy).ok)
 assert(E.craft(copy,'loaf').ok)
 assert(E.eat(copy,'loaf').ok)
 assert(!E.mill(copy).ok)
})

test('Los vecinos tienen destinos transitables y Mateo solo aparece en un distrito',()=>{
 const districts=Object.fromEntries(Object.entries(OUTDOOR_MAPS).map(([id,m])=>[id,{...m,objects:[...m.objects]}]));
 installRouteResidents(districts);
 const albor=Object.fromEntries(Object.entries(CITY_MAPS).map(([id,m])=>[id,{...m,objects:[...m.objects]}]));
 installAlborResidents(albor);
 for(const t of [360,480,750,930,1150,1230]){
  schedule(t);scheduleVillageInteriors(t)
  const seen=new Set()
  for(const m of [...Object.values(districts),...Object.values(VILLAGE_INTERIORS),...Object.values(albor),makeNoraRoom()])for(const o of m.objects.filter(o=>o.npc&&!o.away&&(m.indoors||!villagerIndoors(o.npc,t)))){
   assert(!seen.has(o.npc))
   assert(canWalk(m,o.x,o.y,{}),o.npc)
   seen.add(o.npc)
  }
  assert.deepEqual(seen,new Set(E.NPCS.map(n=>n.id)))
 }
 schedule(360);scheduleVillageInteriors(360)
})

test('La escena del primer corazón se guarda y las patas consumen su ración',()=>{
 const s=E.newGame()
 s.friendship.rodrigo.points=39
 assert(E.talk(s,'rodrigo').scene)
 assert(!E.talk(E.loadGame(s),'rodrigo').scene)
 Object.assign(s,{money:700,coop:{birds:1,lastFed:0,eggs:0}})
 s.inventory.grain=2
 assert(E.buyDuck(s).ok)
 assert(E.feedHens(s).ok)
 E.sleep(s)
 assert(E.collectEggs(s).ok)
 assert.equal(s.inventory.duckegg,3)
})

test('Rebrote de árboles y semilla perenne del segundo año',()=>{
 const s=E.newGame()
 for(let i=0;i<4;i++){const hit=E.fell(s,3,5);assert(hit.ok);assert.equal(hit.gone,i===3);}
 assert(E.felled(E.loadGame(s),3,5))
 Object.assign(s.inventory,{gem:1,flour:2})
 assert(!E.exchange(s).ok)
 for(let i=0;i<112;i++)E.sleep(s)
 assert(!E.felled(s,3,5))
 assert(E.exchange(s).ok)
 assert.equal(E.loadGame(s).inventory.seed_wild,5)
})