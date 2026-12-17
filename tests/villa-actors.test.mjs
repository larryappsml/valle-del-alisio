import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {villaFrame, villaAppearance, drawVillaPerson, drawVillaPortrait, prepareVillaActors} from '../villa-actors.mjs';
test('SSR safe and missing sheets keep existing renderer',()=>{
 assert.equal(prepareVillaActors(),false);
 assert.equal(drawVillaPerson({},0,0,{style:'player'}),false);
 assert.equal(drawVillaPortrait({},'mateo'),false);
});
test('native frames follow travel phase and skin defaults remain stable',()=>{
 assert.deepEqual(villaFrame({phase:.5,dir:'right'}),{row:2,idle:0,step:4});
 assert.deepEqual(villaFrame({phase:-.001,time:500,dir:'up'}),{row:3,idle:2,step:7});
 assert.deepEqual(villaAppearance({version:1,body:'bogus',skin:9,shirt:'unknown'}),villaAppearance(null));
});
test('art PNG dimensions and draw calls preserve body anchors, frame identity and fallback',()=>{
 const png=readFileSync(new URL('../assets/villa-actors.png',import.meta.url));
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[960,1152]);
 globalThis.document={};
 globalThis.Image=class {complete=true; naturalWidth=960; naturalHeight=1152};
 const calls=[];
 const g={imageSmoothingEnabled:true,drawImage(...a){calls.push(a);assert.equal(this.imageSmoothingEnabled,false);}};
 assert(prepareVillaActors());
 assert(drawVillaPerson(g,32,64,{style:'player',moving:true,dir:'right',phase:0.5}));
 assert.equal(calls.length,6);
 for(const call of calls)assert.deepEqual(call.slice(-4),[32,32,32,64]);
 assert.equal(g.imageSmoothingEnabled,true);
 assert.equal(drawVillaPerson(g,0,0,{style:'player',action:'fish'}),false);
 assert.equal(drawVillaPerson(g,0,0,{style:'nora'}),false);
 assert(drawVillaPerson(g,32,64,{style:'lucia',dir:'up'}));
 assert.equal(calls.length,7);
 assert(drawVillaPortrait(g,'lucia',0,0,{expression:'happy'}));
 assert.deepEqual(calls.at(-1).slice(-4),[0,0,64,64]);
 assert.equal(drawVillaPortrait(g,'vera'),false);
 delete globalThis.document;delete globalThis.Image;
});
