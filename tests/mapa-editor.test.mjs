import test from 'node:test';
import assert from 'node:assert/strict';
import {IMPORTACION,OBJETOS} from '../mapa-editor-datos.mjs';
test('Dos mitades del proyecto nativo, con 55.296 celdas y sus decoraciones originales',()=>{
 assert.deepEqual(IMPORTACION.fuente.map(f=>[f.lado,f.celdasSuelo]),[['oeste',27648],['este',27648]]);
 assert.equal(IMPORTACION.celdasDetalles,1183);
 assert.equal(OBJETOS.reduce((n,o)=>n+o[3].length,0),1183);
 for(const [,y,,tiles] of OBJETOS)for(const [x,v,k] of tiles)assert(x>=0&&x<288&&v>=0&&v<=y&&y<192&&k>=0);
});
test('Las teselas del editor se dibujan en el motor sin desfase en el corte x=144',async()=>{
 globalThis.Image=class {complete=true;naturalWidth=2304};
 try{
  const {paintEditorGround,editorObjects,drawEditorObject}=await import('../mapa-editor.mjs');
  const calls=[],g={drawImage(im,...args){calls.push([new URL(im.src).pathname.split('/').at(-1),...args])}};
  assert(paintEditorGround(g,{left:143,right:145,top:40,bottom:40}));
  assert.deepEqual(calls,[
   ['terreno-oeste.png',2288,640,16,16,4576,1280,32,32],
   ['terreno-este.png',0,640,32,16,4608,1280,64,32],
  ]);
  calls.length=0;
  const stall=editorObjects({left:62,right:73,top:89,bottom:103}).find(o=>o.name==='puesto_fruta_bermellon');
  assert(stall?.y>98);
  drawEditorObject(g,stall);
  assert.equal(calls.length,16);
  assert(calls.every(q=>q[0]==='detalles.png'&&q[3]===16&&q[7]===32));
 }finally{delete globalThis.Image}
});
