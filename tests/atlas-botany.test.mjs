import test from 'node:test';
import assert from 'node:assert/strict';
import {drawBotany} from '../botany-art.mjs';

// A very small Canvas double records native raster plates without requiring a browser.
test('Atlas specimens extend ordinary terrain props without changing their foot anchor',()=>{
 const rasters=[];
 const previous=globalThis.document;
 globalThis.document={createElement(tag){
  assert.equal(tag,'canvas');
  const record={rects:0,stamp:null};
  const context={
   translate(){},scale(){},fillRect(){record.rects++;},
   drawImage(...args){record.stamp=args},
  };
  rasters.push(record);
  return {getContext(){return context}};
 }};
 try{
  const stamps=[],g={drawImage(...args){stamps.push(args)}};
  assert.equal(drawBotany(g,'not-a-plant',100,200),false);
  for(const [kind,species] of [['tree','cherry'],['pine','cypress'],['bush','blossom-shrub'],['flower','lavender']]){
   const before=rasters.length;
   assert(drawBotany(g,kind,100,200,{species,season:'spring',seed:19}));
   assert(rasters[before].rects>20,`${species} has original raster detail`);
   assert(drawBotany(g,kind,100,200,{species,season:'spring',seed:19}));
   assert.equal(rasters.length,before+2,`${species} uses its cached native plate`);
   assert.equal(stamps.at(-1)[0],stamps.at(-2)[0]);
  }
  assert.deepEqual(stamps[0].slice(1),[68,118,96,128]);
  assert.deepEqual(stamps[2].slice(1),[68,114,96,132]);
  assert(drawBotany(g,'tree',100,200,{season:'spring',seed:19}));
  assert.notEqual(stamps[0][0],stamps.at(-1)[0], 'species is part of the cache key');
 }finally{
  if(previous===undefined)delete globalThis.document;else globalThis.document=previous;
 }
});
