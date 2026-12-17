import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CROPS} from '../engine.mjs';
import {productionCropIds,productionCropRect,productionCropAnchor,drawProductionCrop} from '../production-crops.mjs';

test('Todas las cosechas activas usan cuatro celdas originales de 16×16, sin añadir semillas',()=>{
 const png=readFileSync(new URL('../assets/production-crops.png',import.meta.url));
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[224,64]);
 assert.deepEqual(new Set(productionCropIds),new Set(Object.values(CROPS).map(item=>item.harvest)));
 assert.deepEqual(productionCropAnchor,[8,14]);
 const keys=new Set();
 for(const id of productionCropIds)for(let stage=0;stage<4;stage++){
  const [x,y,w,h]=productionCropRect(id,stage);
  assert.deepEqual([y,w,h],[stage*16,16,16]);
  assert.ok(x>=0&&x+w<=224);
  keys.add(x+'/'+y);
 }
 assert.equal(keys.size,56);
 assert.equal(productionCropRect('tomate',3),null);
 assert.equal(productionCropRect('girasol',3),null);
 assert.equal(productionCropRect('lettuce',3),null);
});
test('Una placa lista dibuja solo el rectángulo de la etapa; sin placa continúa el dibujo anterior',()=>{
 const mock={complete:true,naturalWidth:224,naturalHeight:64};
 const calls=[];
 const g={imageSmoothingEnabled:true,drawImage(...p){assert.equal(this.imageSmoothingEnabled,false);calls.push(p);}};
 assert.equal(drawProductionCrop(g,64,96,{crop:'eggplant',stage:3},null),false);
 assert.equal(drawProductionCrop(g,64,96,{crop:'eggplant',stage:3},{...mock,complete:false}),false);
 assert.equal(drawProductionCrop(g,64,96,{crop:'eggplant',stage:3},mock),true);
 assert.deepEqual(calls,[[mock,192,48,16,16,64,96,32,32]]);
 assert.equal(g.imageSmoothingEnabled,true);
});
