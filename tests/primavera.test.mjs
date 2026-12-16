import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,loadGame} from '../engine.mjs';
import {loadLife,explore} from '../exploration.mjs';
import {tiles,album} from '../azulejos.mjs';
import {entryAt,populate,worldCell} from '../valle.mjs';
import {OUTDOOR_MAPS} from '../world-layout.mjs';

test('Los seis calcos persisten y no se duplican',()=>{
 const s=newGame();loadLife(s);
 assert.equal(album(s).count,0);
 for(const tile of tiles){
  const piece={...tile,type:'azulejo'};
  const a=explore(s,piece).actions;
  assert.equal(a.length,1);a[0].run();a[0].run();
  assert.equal(explore(s,piece).actions.length,0);
 }
 const raw=JSON.parse(JSON.stringify(s)),copy=loadGame(raw);
 loadLife(copy,raw);
 assert.equal(album(copy).count,6);
});
test('Las seis piezas tienen una posición transitable con los pasos abiertos',()=>{
 populate(OUTDOOR_MAPS,[]);
 const ids=new Set();
 for(let x=0;x<288;x++)for(let y=0;y<192;y++){
  const o=entryAt(x,y);
  if(o?.type!=='azulejo')continue;
  assert(worldCell(x,y,{bridge:true,umbriaOpen:true}).walkable);
  ids.add(o.id);
 }
 assert.deepEqual(ids,new Set(tiles.map(t=>t.id)));
});
