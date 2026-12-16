import test from 'node:test';
import assert from 'node:assert/strict';
import {carveCandil,carveMirto,insidePolygon,MIRTO_BASIN} from '../atlas-water-layout.mjs';
import {newGame} from '../engine.mjs';
import {explore,loadLife} from '../exploration.mjs';
const tiles=()=>Array.from({length:30},()=>Array(40).fill('grass'));
test('El Mirto conserva accesos, calado y puente oriental continuo',()=>{
 const t=tiles();carveMirto(t);
 assert(insidePolygon(20.5,15.5,MIRTO_BASIN));
 assert.equal(t[15][11],'water');
 assert.equal(t[15][27],'bridge');
 assert.equal(t[15][36],'bridge');
 assert.notEqual(t[15][39],'water');
 assert.notEqual(t[29][10],'water');
 assert.notEqual(t[6][27],'water');
 assert.notEqual(t[17][20],'water');
});
test('El Candil conserva el acceso de la cala y cuatro embarcaderos geográficos',()=>{
 const t=tiles();carveCandil(t);
 assert.equal(t[16][39],'stone');
 assert.equal(t[22][5],'bridge');
 assert.equal(t[25][14],'bridge');
 assert.equal(t[24][24],'bridge');
 assert.equal(t[23][33],'bridge');
 assert.equal(t[25][18],'water');
});
test('La placa del Mirto deja una pista sin cobrar ni otorgar materiales',()=>{
 const s=newGame();loadLife(s);const coins=s.money;
 const r=explore(s,{type:'plaque',id:'lake-plaque-23-17'});
 assert.match(r.actions[0].run(),/ola/);
 assert.equal(s.life.flags.mirtoKeepers,true);
 assert.equal(s.money,coins);
 assert.match(explore(s,{type:'bollard',id:'port-bollard-12-20'}).actions[0].run(),/marea/i);
});
