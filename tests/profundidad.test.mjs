import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,crownShadow} from '../arbolado.mjs';
import {contacts} from '../valle.mjs';
import {paintGround} from '../plano-suelo.mjs';

test('La copa proyecta hacia abajo a la izquierda sin proyectar su propia sombra',()=>{
 const b=new Buf(33,50);
 b.set(16,0,[0,100,0]);
 b.set(16,48,[50,40,30]);
 b.set(3,47,[38,30,51],105);
 const {mask,ox}=crownShadow(b,16,48);
 assert.equal(mask.alpha(ox,0),255);
 assert.equal(mask.alpha(ox-21,11),255);
 assert.equal(mask.alpha(ox-13,0),0);
 assert.equal(mask.alpha(ox,11),0);
});
test('La sombra de un personaje conserva el mismo lado del pie y se atenúa con la lluvia',()=>{
 const cast=(rain,minute)=>{
  const calls=[];
  contacts({save(){},restore(){},scale(){},fillRect(...a){calls.push([this.globalAlpha,...a])}},
   [{kind:'player',x:10.15,y:12.67}],rain,minute);
  return calls;
 };
 const sun=cast(false,500),rain=cast(true,1080);
 assert(sun[0][0]>rain[0][0]);
 assert(sun[5][1]<sun[0][1]);
 assert.deepEqual(sun.slice(-1),rain.slice(-1));
 assert(sun.every(a=>a.slice(1).every(Number.isInteger)));
});
test('El adoquín de la villa y del puerto se pinta con coordenadas globales',()=>{
 const block=x=>paintGround({data:new Uint8ClampedArray(16*16*4)},x,140,1,1,'spring',1,()=>({k:'pave',d:1})).data;
 const port=block(45),town=block(120);
 assert.notDeepEqual(port,town);
 assert(port.every((v,i)=>i%4!==3||v===255));
});
