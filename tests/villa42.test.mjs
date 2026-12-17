import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {quarter,paving} from '../barrios.mjs';
import {castIds} from '../reparto-ids.mjs';
import {strata} from '../riscos-arte.mjs';
import {portals} from '../portales-rects.mjs';
import {levels} from '../miradores.mjs';
import {VILLA_TERRACE_PROTECT} from '../villa-plan.mjs';
test('Villa · rellanos de todos los pasos y plaza',()=>{
 for(const b of VILLA_TERRACE_PROTECT){
  assert.ok(levels.some(([x,y,w])=>x===b.x&&y===b.y&&w===b.w));
  for(const x of b.gaps)for(const y of [b.y-1,b.y+1]){
   const m=quarter(x+.5,y+.5,{k:'pave'});
   assert.ok(['calzada','patio'].includes(m.k));
   assert.ok(paving(x*16,y*16,m.d,m.court).every(Number.isFinite));
  }
 }
 assert.equal(quarter(74,88,{k:'grass'}).k,'patio');
 assert.equal(quarter(74,88,{k:'water'}),null);
});
test('Villa · anclas dentro de las hojas y cuatro estratos completos',()=>{
 const size=n=>{const b=readFileSync(new URL('../assets/'+n+'-042.png',import.meta.url));return [b.readUInt32BE(16),b.readUInt32BE(20)]};
 assert.equal(new Set(castIds).size,44);
 assert.deepEqual(size('reparto'),[128,64*castIds.length]);
 assert.deepEqual(size('salas'),[128,128]);
 const [w,h]=size('portales');
 for(const [x,y,a,b] of Object.values(portals))assert.ok(x+a<=w&&y+b<=h);
 assert.deepEqual(strata.map(a=>a.length),Array(4).fill(512*40*4));
});
