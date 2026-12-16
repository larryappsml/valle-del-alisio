import test from 'node:test';
import assert from 'node:assert/strict';
import {terrainAt} from '../relieve.mjs';
import {paintGround} from '../plano-suelo.mjs';
import {worldCell} from '../valle.mjs';

test('La orilla y el paseo conservan cada píxel al separar fragmentos',()=>{
 const render=(x,y,w)=>paintGround({data:new Uint8ClampedArray(w*16*32*4)},x,y,w,2,'spring',1.2,terrainAt).data;
 for(const [x,y] of [[63,148],[143,81],[127,121],[207,137],[15,35]]){
  const one=render(x,y,2);
  for(let i=0;i<2;i++){
   const half=render(x+i,y,1);
   for(let j=0;j<32;j++)assert.deepEqual(half.subarray(j*64,j*64+64),one.subarray(j*128+i*64,j*128+i*64+64));
  }
 }
});

test('Cruces del Mirto y del puerto continuos, sin huecos de agua',()=>{
 const state={bridge:true,umbriaOpen:true};
 for(const [x,y,n] of [[167,82,24],[25,150,36],[121,121,26],[121,137,29],[130,151,27]]){
  for(let i=x;i<x+n;i++)for(let j=y;j<=y+1;j++){
   const c=worldCell(i,j,state);
   assert.equal(c.ground,'bridge',[i,j].join());
   assert(c.walkable,[i,j].join());
  }
 }
});
