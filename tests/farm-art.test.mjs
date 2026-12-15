import test from 'node:test';
import assert from 'node:assert/strict';
import {CROPS} from '../engine.mjs';
import {cropArtIds,cropFrame,drawCrop,drawFurrow} from '../farm-crops.mjs';

function run(fn){
 const old=globalThis.document, sprites=[];
 globalThis.document={createElement(tag){
  assert.equal(tag,'canvas');
  let dx=0,dy=0;
  const c={width:0,height:0,rects:[],getContext(){return {
   fillStyle:'',
   translate(x,y){dx=x;dy=y},
   fillRect(x,y,w,h){if(w&&h)c.rects.push([x+dx,y+dy,w,h,this.fillStyle])}
  }}};
  return c;
 }};
 try{fn({drawImage(c,x,y,w,h){sprites.push({c,x,y,w,h})}},sprites)}
 finally{if(old===undefined)delete globalThis.document;else globalThis.document=old}
}
test('Los cultivos tienen cuatro fotogramas de 16×16, todos dentro de una casilla',()=>run((g,sprites)=>{
 assert.deepEqual(new Set(cropArtIds),new Set(Object.values(CROPS).map(c=>c.harvest)));
 const unique=new Set();
 for(const crop of cropArtIds){
  const before=sprites.length;
  for(let stage=0;stage<4;stage++)assert.equal(drawCrop(g,100,200,{crop,stage,seed:127}),true);
  const versions=sprites.slice(before);
  assert.equal(new Set(versions.map(({c})=>JSON.stringify(c.rects))).size,4);
  for(const [stage,{c,x,y,w,h}] of versions.entries()){
   assert.deepEqual([x,y,w,h,c.width,c.height],[100,200,32,32,16,16]);
   const sprite=cropFrame(crop,stage);
   assert.equal(sprite.length,256);
   assert.ok(Object.isFrozen(sprite));
   assert.ok(c.rects.length>2);
   assert.ok(c.rects.every(([a,b,w,h])=>a>=0&&b>=0&&a+w<=16&&b+h<=16&&w===1&&h===1));
   unique.add(JSON.stringify(sprite));
  }
 }
 assert.equal(unique.size,56);
 assert.equal(drawCrop(g,0,0,{crop:'unknown',stage:3}),false);
}));
test('Los surcos secos y mojados tienen color distinto y se unen por el borde',()=>run((g,sprites)=>{
 drawFurrow(g,0,0,{seed:7,soil:{n:true,s:true,w:true,e:true}},false);
 drawFurrow(g,0,0,{seed:7,soil:{n:true,s:true,w:true,e:true}},true);
 drawFurrow(g,0,0,{seed:7,soil:{}},false);
 const [dry,wet,alone]=sprites.map(s=>s.c.rects);
 assert.deepEqual(dry.filter(([x,y,w,h])=>x===0&&w===32&&h===1).map(a=>a[1]),Array.from({length:32},(_,i)=>i));
 assert.notDeepEqual(dry.map(a=>a[4]),wet.map(a=>a[4]));
 assert.ok(alone.some(([x,y,w])=>x>0&&w<31));
}));
