import test from 'node:test';
import assert from 'node:assert/strict';
import {heroPose} from '../hero-art.mjs';
import {frames} from '../frames.mjs';
import {anchors} from '../anchors.mjs';
import {duration} from '../motion.mjs';
import {villageVoice} from '../village-voices.mjs';
import {newGame,NPCS} from '../engine.mjs';

test('El protagonista dibujado conserva todos los fotogramas y las puntas de herramienta',()=>{
 for(const dir of ['down','up','left','right']){
  for(const action of ['walk','run','idle',...Object.keys(duration)]){
   for(let frame=0;frame<(action==='idle'?8:16);frame++){
    const key='player'+dir+action+frame;
    assert.ok(frames[key],key);
    const p=heroPose(key);
    assert.deepEqual([p.dir,p.action,p.n],[dir,action,frame]);
    assert.deepEqual(p.anchor,anchors[key]||null);
   }
  }
 }
 assert.equal(heroPose('veradownidle1'),null);
});
test('Las voces son distintas, permanecen estables durante el día y no escriben el guardado',()=>{
 const state=newGame(),before=JSON.stringify(state);
 let lines=NPCS.map(n=>villageVoice(n.id,state,n.lines[0]));
 assert.equal(new Set(lines).size,NPCS.length);
 for(const [i,n] of NPCS.entries()){
  assert.equal(villageVoice(n.id,state,n.lines[0]),lines[i]);
  let set=new Set();
  for(let day=2;day<25;day++){
   const fixture={...state,day,seasonDay:day,rain:day%5===0,friendship:{...state.friendship,[n.id]:{...state.friendship[n.id],points:18}}};
   set.add(villageVoice(n.id,fixture,n.lines[0]));
  }
  assert.ok(set.size>=4,n.id+' varía el diálogo');
 }
 assert.equal(before,JSON.stringify(state));
 assert.equal(villageVoice('desconocido',state,'Sin diálogo'),'Sin diálogo');
});
