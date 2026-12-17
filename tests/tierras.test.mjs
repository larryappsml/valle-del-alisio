import test from 'node:test';
import assert from 'node:assert/strict';
import {terrainArt} from '../tierra-arte.mjs';
import {paintGround} from '../plano-suelo.mjs';
import {pieces} from '../taller-rects.mjs';
import {villaSprites} from '../villa-oficios-sprites.mjs';

test('La villa conserva tamaños y anclajes',()=>{
 for(const [id,rect] of Object.entries(villaSprites))assert.deepEqual(pieces[id].slice(2),rect.slice(2),id);
});
test('Las muestras de suelo y orilla están completas',()=>{
 assert.equal(terrainArt.length,20);
 terrainArt.forEach((v,i)=>assert.equal(v.length,i<16?64*64*3:256*32*3));
});
test('Las curvas no cambian al cruzar el borde de un fragmento',()=>{
 for(const k of ['water','pave','path','field','sand','snow','grass','marsh','rock']){
  const read=(x,w)=>paintGround({data:new Uint8ClampedArray(w*16*16*4)},x,155,w,1,'spring',1,
    (u,v)=>({k,d:Math.abs(u-64+.35*Math.sin(v*4))})).data;
  const full=read(63,2),left=read(63,1),right=read(64,1);
  for(let y=0;y<16;y++){
   assert.deepEqual(full.slice(128*y,128*y+64),left.slice(64*y,64*y+64),k);
   assert.deepEqual(full.slice(128*y+64,128*y+128),right.slice(64*y,64*y+64),k);
  }
 }
});
