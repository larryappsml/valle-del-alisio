import test from 'node:test';
import assert from 'node:assert/strict';
import {worldCell,pins,arrive,toWorld,ORIGINS} from '../valle.mjs';
import atlas from '../piezas.mjs';
import {readFileSync} from 'node:fs';

test('La hoja nativa contiene los 560 rectángulos y conserva anclas válidas',()=>{
 const png=readFileSync(new URL('../assets/piezas.png',import.meta.url));
 assert.equal(atlas.length,560);
 for(const {id,x,y,w,h,a:[u,v]} of atlas){
  assert(x>=0&&y>=0&&x+w<=png.readUInt32BE(16)&&y+h<=png.readUInt32BE(20),id);
  assert(u>=0&&u<=w&&v>=0&&v<=h,id);
 }
});
for(const open of [false,true])test('Valle continuo con costa y Umbría '+(open?'abiertas':'cerradas'),()=>{
 const s={bridge:open,umbriaOpen:open},queue=[[235,26]],seen=new Set();
 for(const [x,y] of queue)for(const [u,v] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
  const k=u+','+v;if(seen.has(k))continue;
  const c=worldCell(u,v,s);if(!c?.walkable)continue;
  seen.add(k);queue.push([u,v]);
 }
 for(const [i,p] of pins.entries())assert.equal(seen.has(p.join()),open||![11,12,14].includes(i),String(p));
 for(let x=6;x<=21;x++)for(let y=10;y<=24;y++){
  const p=toWorld('farm',x,y);
  assert(seen.has(p.x+','+p.y));
 }
 for(const id of Object.keys(ORIGINS)){
  const a=arrive(s,id,17,9),p=toWorld(a.location,a.x,a.y);
  assert(seen.has(p.x+','+p.y),id);
 }
});
