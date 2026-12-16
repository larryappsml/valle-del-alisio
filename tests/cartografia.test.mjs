import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validate,toTile,unit,validFeature} from '../tools/cartografia/model.mjs';
const data=JSON.parse(readFileSync(new URL('../tools/cartografia/plano.json',import.meta.url)));
test('El plano conserva escala nativa 16, aspecto 3:2 y 15 regiones editables',()=>{
 assert.equal(validate(data),data);assert.equal(data.target.nativeTile,16);
 assert.equal(data.features.filter(f=>f.kind==='region').length,15);
 assert.deepEqual(toTile([0.5,0.5],data.target),[384,256]);
 assert.deepEqual(toTile([1,1],data.target),[767,511]);
 assert.equal(unit(-1,15),0);
});
test('Rechaza geometría inválida, duplicados y referencias rotas',()=>{
 const hito={kind:'hito',id:'h',label:'Hito',points:[[0.5,0.6]]};
 assert(validFeature(hito));assert(!validFeature({...hito,points:[[2,1]]}));
 assert(!validFeature({...hito,kind:'agua'}));
 assert.throws(()=>validate({...data,features:[hito,hito]}));
 assert.throws(()=>validate({...data,features:[{...hito,kind:'conexion',points:[[0,0],[1,1]],fromRegion:'nunca'}]}));
});
