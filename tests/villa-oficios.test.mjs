import test from 'node:test';
import assert from 'node:assert/strict';
import {populate,worldCell,entryAt,pins,ORIGINS} from '../valle.mjs';
import {SHOPS} from '../villa-oficios.mjs';
import {OUTDOOR_MAPS} from '../world-layout.mjs';
import {villaLandscape} from '../villa-plan.mjs';
import {selectProduction,furrowKey} from '../produccion-mundo.mjs';
const open={bridge:true,umbriaOpen:true};
populate(OUTDOOR_MAPS,[]);
test('Los cuatro nuevos locales tienen una fachada sólida, un acceso cercano y no bloquean los hitos antiguos',()=>{
 const reached=new Set(),pending=[[235,26]];
 for(const [x,y] of pending)for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
  const k=a+','+b;if(reached.has(k)||!worldCell(a,b,open)?.walkable)continue;reached.add(k);pending.push([a,b]);
 }
 for(const p of pins)assert(reached.has(p.join()),p.join());
 for(const z of SHOPS){
  assert(worldCell(z.x,z.y,open).solid,z.id);
  assert(reached.has(z.x+','+(z.y+1)),z.id);
  assert.equal(entryAt(z.x,z.y+1)?.id,z.id);
 }
});
test('La trama urbana conserva umbrales, sustituye césped suelto y distingue jardines de calles',()=>{
 const solid={solid:true},pave={k:'pave',d:2};
 assert.equal(villaLandscape(74.5,88.5,pave,solid),null);
 assert.equal(villaLandscape(32.5,72.5,pave,{}),null);
 assert.equal(villaLandscape(57.5,85.5,pave,{apron:true}),null);
 let gardens=0,courts=0;
 for(let y=49;y<119;y++)for(let x=4;x<112;x++){
  const c=worldCell(x,y,open);
  const a=villaLandscape(x+.5,y+.5,{k:c.ground,d:1},c);
  if(a?.k==='villa-parterre'||a?.k==='villa-arbol'){
    assert(!c.apron&&!c.paint); assert.equal(c.ground,'pave');gardens++;
  }
  if(a?.k==='villa-plaza')courts++;
  assert.notEqual(a?.k,'grass','La trama urbana no inventa manchas de hierba');
 }
 assert(gardens>=110&&gardens<250);
 assert(courts>400);
});
test('El pack liga estación, horario y riego sin cambiar sus estados',()=>{
 assert.equal(selectProduction('herreria_de_los_dos_hornos',{type:'house'},{season:'winter'}),'herreria_de_los_dos_hornos-invierno');
 assert.equal(selectProduction('puesto_fruta_bermellon',{type:'prop'},{minute:1260}),'puesto_fruta_bermellon-cerrado');
 assert.equal(furrowKey({tilled:true,watered:true},()=>true),'surco-humedo-n0f-i00');
 assert.equal(furrowKey({tilled:true,crop:'seed_turnip'},()=>false),'surco-sembrado-n00-i00');
});
