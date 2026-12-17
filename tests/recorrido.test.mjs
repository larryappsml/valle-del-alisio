import test from 'node:test';
import assert from 'node:assert/strict';
import {WORLD_BOUNDS,worldCell} from '../valle.mjs';
const open={bridge:true,umbriaOpen:true,umbriaShrineOpen:true};
const read=(x,y)=>worldCell(x,y,open);
test('El paseo del faro no reaparece como escalera y el embarcadero conecta al sendero',()=>{
 for(let x=22;x<28;x++)for(let y=168;y<175;y++)assert.notEqual(read(x,y).ground,'stair');
 for(const [x,y] of [[85,39],[85,40],[86,41],[51,123],[51,125],[254,121],[255,124]])assert(read(x,y)?.walkable,`Tramo inaccesible: ${x},${y}`);
});
test('Las tres pasarelas del río cosen las orillas sin modificar las compuertas',()=>{
 for(const y of [122,138,152]){
  let decks=0;
  for(let x=122;x<=151;x++){const c=read(x,y); if(c?.ground==='bridge'){decks++;assert(c.walkable);}}
  assert(decks>4);
 }
 assert.equal(worldCell(51,125,{}).walkable,false);
 assert.equal(worldCell(255,124,{bridge:true}).walkable,false);
});
test('Se puede llegar desde la granja a los dieciséis sectores del exterior con sus accesos desbloqueados',()=>{
 const w=WORLD_BOUNDS.width,key=(x,y)=>x+w*y,queue=[[235,26]],seen=new Set([key(235,26)]),places=new Set();
 for(const [x,y] of queue){
  places.add(read(x,y).map);
  for(const [u,v] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
   const c=read(u,v),k=key(u,v);
   if(!c?.walkable||c.resource||seen.has(k))continue;
   seen.add(k);queue.push([u,v]);
  }
 }
 assert.equal(places.size,16);
 for(const [x,y] of [[145,29],[67,96],[23,171],[221,155],[278,144],[246,175],[153,78]])assert(seen.has(key(x,y)),`No se llega a ${x},${y}`);
});
