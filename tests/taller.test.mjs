import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pieces} from '../taller-rects.mjs';
import atlas from '../piezas.mjs';
import {treeKey} from '../taller.mjs';
import {tiles} from '../taller-suelos.mjs';

test('Taller respeta los marcos y apoyos del atlas',()=>{
 const png=readFileSync(new URL('../assets/alisio-taller.png',import.meta.url));
 for(const [key,frame] of Object.entries(pieces)){
  const [x,y,w,h]=frame;
  assert.ok(w>0&&h>0&&x>=0&&y>=0&&x+w<=png.readUInt32BE(16)&&y+h<=png.readUInt32BE(20),key);
  if(/^\d+$/.test(key)){
   const a=atlas[key];
   assert.deepEqual(frame.slice(2),[a.w,a.h,...a.a],key);
  }
 }
});
test('Copas por estación y muestras de suelo completas',()=>{
 for(const season of ['spring','summer','autumn','winter'])
  for(const id of [145,146,147,148,151,198,558])
   for(let v=0;v<9;v++)
    for(const small of [true,false])assert.ok(pieces[treeKey(id,season,v,small)]);
 assert.equal(tiles.length,9);
 for(const tile of tiles)assert.equal(tile.length,64*64*3);
});
