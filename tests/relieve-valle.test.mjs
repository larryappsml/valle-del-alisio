import test from 'node:test';
import assert from 'node:assert/strict';
import {ridgeFaceAt} from '../terrazas-relieve.mjs';
import {worldCell} from '../valle.mjs';
const read=(x,y)=>worldCell(x,y,{bridge:true,umbriaOpen:true,umbriaShrineOpen:true});
test('El Mirto separa agua, isla accesible y marismas sin cambiar la física',()=>{
 assert.equal(read(151,58).ground,'water');
 assert.equal(read(151,58).walkable,false);
 assert.equal(read(153,76).walkable,true);
 assert.equal(read(129,114).ground,'marsh');
});
test('El relieve dibuja tres tipos de cara vertical sin bloquear escalones',()=>{
 const counts={};
 for(let y=0;y<192;y++)for(let x=0;x<288;x++){
  const face=ridgeFaceAt(x,y,read);
  if(face)counts[face.style]=(counts[face.style]||0)+1;
 }
 for(const style of [0,1,2])assert((counts[style]||0)>10,'No hay caras del tipo '+style);
 assert.equal(read(32,72).ground,'stair');
 assert.equal(read(32,72).walkable,true);
 assert.equal(ridgeFaceAt(32,72,read),null);
});

test('La orilla del Mirto no deja troncos sólidos en el agua y el embarcadero de sierra toca tierra',()=>{
 for(const [x,y] of [[117,91],[115,68],[184,90]]){
  assert.equal(read(x,y).ground,'water');
  assert(!read(x,y).solid);
 }
 assert.equal(read(85,39).ground,'bridge');
 assert.equal(read(85,40).ground,'path');
 assert(read(85,39).walkable&&read(85,40).walkable);
 assert.equal(read(82,34).ground,'water');
});
