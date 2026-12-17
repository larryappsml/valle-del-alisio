import test from 'node:test';
import assert from 'node:assert/strict';
import {worldCell,contacts} from '../valle.mjs';
import {makeReliefProfile,treads,paintStair} from '../terrazas-relieve.mjs';
const read=(x,y)=>worldCell(x,y,{bridge:true,umbriaOpen:true});

test('El descansillo conserva el paso, pero no dibuja escalones en la explanada',()=>{
 for(const [x,y,raised] of [[22,30,false],[22,33,true],[61,72,true],[43,105,true],[43,107,false],[51,128,false],[256,125,true]]){
  const c=read(x,y);
  assert(c.walkable,[x,y].join());
  assert.equal(treads(c),raised);
 }
});
test('El encuentro con la roca se conserva incluso en un corte de un píxel entre bloques',()=>{
 const sample=(x,y)=>({k:y*16<257+(x>16?1:0)?'rock':'grass'});
 const a=makeReliefProfile(0,0,sample),b=makeReliefProfile(0,16,sample),c=makeReliefProfile(16,16,sample);
 assert.equal(a(255,255).toe,1);
 assert.equal(b(255,0).toe,0);
 assert.equal(b(255,1).above,1);
 assert.equal(c(0,0).toe,1);
 assert.equal(c(0,2).above,1);
});
test('Peldaños y apoyos se pintan con píxeles enteros y sin desplazar el acceso',()=>{
 const calls=[],g={save(){},restore(){},scale(){},fillRect(...a){calls.push(a)}};
 const c=read(22,32);
 paintStair(g,6,0,c,read);
 assert(calls.length>15);
 calls.length=0;
 const props=[{kind:'piece',type:'house',x:18,y:33,id:108},{kind:'piece',id:64,x:78,y:94}];
 const snapshot=structuredClone(props);
 contacts(g,props);
 assert(calls.length>5);
 assert(calls.every(a=>a.every(Number.isInteger)));
 assert.deepEqual(props,snapshot);
});
