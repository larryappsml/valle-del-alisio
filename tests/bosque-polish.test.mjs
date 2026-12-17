import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {landscapeAt,landscapeProps,suppressScatter} from '../bosque-polish.mjs';
import {bosqueFauna} from '../bosque-fauna-frames.mjs';
import {worldCell} from '../valle.mjs';
import atlas from '../piezas.mjs';

const view={left:0,top:0,right:287,bottom:191},s={bridge:true,umbriaOpen:true,umbriaShrineOpen:true};
test('Lago y Umbría: solo dibujos anclados en agua o hierba sin ocupar camino útil',()=>{
 const get=(x,y)=>worldCell(x,y,s),positions=landscapeAt(view,get);
 assert(positions.length>=64,'El lago y el bosque perdieron demasiados detalles válidos');
 assert.deepEqual(new Set(positions.map(o=>o.group)),new Set(landscapeProps.map(o=>o.group)));
 const declared=new Set(landscapeProps);
 assert(positions.every(o=>declared.has(o)));
 assert.equal(new Set(positions.map(o=>o.x+'-'+o.y)).size,positions.length);
 for(const o of positions){
  assert(atlas[o.id]);assert.equal(o.kind,'piece');
  const tile=get(o.x,o.y);
  assert.equal(tile.walkable,o.terrain==='G');
  assert.equal(tile.ground,o.terrain==='G'?'grass':'water');
  assert(!tile.solid&&!tile.apron&&!tile.resource);
 }
 assert(!suppressScatter(182,82));assert(suppressScatter(130,57));
 assert.equal(landscapeAt({left:0,top:0,right:10,bottom:10},get).length,0);
});
test('Celdas de fauna original compactadas con coordenadas válidas y poses alternas',()=>{
 const png=readFileSync(new URL('../assets/bosque-fauna.png',import.meta.url));
 const W=png.readUInt32BE(16),H=png.readUInt32BE(20);
 for(const body of Object.values(bosqueFauna))for(const frames of Object.values(body)){
  assert(frames.length>4);
  for(const [x,y,w,h,ax,ay] of frames){
   assert(x>0&&y>0&&x+w<W&&y+h<H);
   assert(Number.isInteger(ax)&&Number.isInteger(ay));
  }
 }
});
