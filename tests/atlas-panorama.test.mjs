import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {axisWindows,pad3x2,attachAtlasCapture} from '../tools/atlas-panorama/model.mjs';
test('Panorama: destinos contiguos, fuente válida y solape para todo borde',()=>{
 for(const [length,camera,margin] of [[3360,768,96],[2432,512,96],[320,768,96],[1,512,96]]){
  const entries=axisWindows(length,camera,margin);
  let progress=0;
  for(const v of entries){
   assert.equal(v.dest,progress);
   assert.equal(v.origin+v.source,v.dest);
   assert(v.origin>=0 && v.source>=0 && v.source+v.size<=camera);
   if(v.origin>0)assert(v.source>=margin);
   progress+=v.size;
  }
  assert.equal(progress,length);
 }
 assert.throws(()=>axisWindows(200,100,50),/inválidas/);
});
test('Panorama: la imagen se encaja a 3:2 sin cambiar escala e instrumenta el renderer local',()=>{
 assert.deepEqual(pad3x2(3360,2432),{width:3648,height:2432,x:144,y:0});
 assert.deepEqual(pad3x2(768,507),{width:768,height:512,x:0,y:2});
 const game=readFileSync(new URL('../game.mjs',import.meta.url),'utf8');
 assert.match(attachAtlasCapture(game),/globalThis\.qaAtlas/);
 assert.throws(()=>attachAtlasCapture(''),/Cambió el renderizador/);
});
