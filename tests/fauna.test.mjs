import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {faunaPose,resolveFaunaFrame,drawFauna} from '../fauna.mjs';
import {faunaFrames} from '../fauna-frames.mjs';

const png=readFileSync(new URL('../assets/fauna-atlas.png',import.meta.url));
test('Los fotogramas empaquetados caben en el PNG y conservan sus anclas',()=>{
 const w=png.readUInt32BE(16),h=png.readUInt32BE(20);
 for(const sheet of Object.values(faunaFrames))for(const [x,y,a,b,u,v] of Object.values(sheet)){
  assert(x>0 && y>0 && a>0 && b>0 && x+a<w && y+b<h);
  assert(Number.isInteger(u) && Number.isInteger(v)); // El aire puede dejar el ancla fuera del recorte.
 }
});
test('Gallina diferenciada, postura y alternativas de dirección',()=>{
 const brown=faunaPose('chicken',{time:500,coat:'brown',motion:'walk',direction:'down'});
 assert.deepEqual(brown,{id:'gallina-parda',face:'down',action:'walk3'});
 assert(resolveFaunaFrame(brown.id,brown.face,brown.action));
 assert.deepEqual(faunaPose('chicken',{motion:'sleep',direction:'left'}),{id:'gallina-blanca',face:'left',action:'sleep0'});
 assert.equal(resolveFaunaFrame('gallina-blanca','left','sleep0').flip,true);
 assert.equal(faunaPose('duck',{time:0}).action,'idle');
});
test('Aviso y ataque de la mina conservan estado visual independiente del juego',()=>{
 for(const type of ['slime','bat','spirit']){
  for(const o of [{time:800,alert:true,direction:'left'},{time:945,lunge:.5},{time:0,lunge:.5}]){
   const f=faunaPose('enemy',{type,...o});
   assert(resolveFaunaFrame(f.id,f.face,f.action),[type,o]);
   if(o.alert)assert(f.warning);
   if(o.time===0)assert(!f.action.startsWith('jump')&&!f.action.startsWith('attack'));
  }
 }
 assert.equal(faunaPose('enemy',{type:'other'}),null);
});
test('Peces de captura e icono son distintos y solo se usan para tipos existentes',()=>{
 for(const type of ['trout','carp','smelt','inkfish','minnow','eel']){
  const icon=faunaPose('fish',{type,fishingIcon:true});
  const swim=faunaPose('fish',{type,time:753});
  assert.notEqual(icon.id,swim.id);
  assert(resolveFaunaFrame(icon.id,icon.face,icon.action));
  assert(resolveFaunaFrame(swim.id,swim.face,swim.action));
 }
 assert.equal(drawFauna({},'fish',0,0,{type:'trout'}),false); // Node no dispone de Image.
 assert.equal(faunaPose('valley-site',{type:'cow'}),null);
});
