import test from 'node:test';
import assert from 'node:assert/strict';
import {SPAWN} from '../map.mjs';
import {atlasMap,toWorld,worldCell,worldStep,WORLD_BOUNDS} from '../world-layout.mjs';
import {UMBRIA_GATE,UMBRIA_SHRINE,UMBRIA_CACHE,UMBRIA_FORAGE,drawUmbriaObject,umbriaPassable} from '../umbria.mjs';

const key=(x,y)=>x+','+y;
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
function walk(start,state){
 const q=[start],seen=new Set([key(start.x,start.y)]);
 for(const p of q)for(const [dx,dy] of dirs){
  const n=worldStep(p.x,p.y,dx,dy,state);
  if(!n||seen.has(key(n.wx,n.wy)))continue;
  seen.add(key(n.wx,n.wy));q.push({x:n.wx,y:n.wy});
 }
 return seen;
}
function has(set,site){
 const w=toWorld(site.map,site.x,site.y);return set.has(key(w.x,w.y));
}
test('Umbría is a painted outdoor district with exactly one reachable seam and no teleports',()=>{
 const map=atlasMap('umbria');
 assert.equal(map.tiles.flat().length,1200);assert(map.objects.length>100);assert.equal(map.exits.length,0);
 const start=toWorld('farm',SPAWN.x,SPAWN.y),closed={bridge:true,tools:{axe:2}},open={...closed,umbriaOpen:true};
 const before=walk(start,closed),after=walk(start,open);
 const base=toWorld('umbria',0,0);
 for(let y=0;y<30;y++)for(let x=0;x<40;x++)assert(!before.has(key(base.x+x,base.y+y)),'gate bypass to '+x+','+y);
 assert(has(before,{...UMBRIA_GATE,...UMBRIA_GATE.approach}));
 assert(!has(before,UMBRIA_GATE));assert(has(after,UMBRIA_GATE));
 assert(has(after,UMBRIA_SHRINE));assert(after.size-before.size>400);
 assert(base.y>=WORLD_BOUNDS.minY);
 assert.equal(worldCell(base.x+20,base.y+29,open)?.map,'umbria');
});
test('Sanctuary, cache and optional forage respect the independently persisted second gate',()=>{
 const start=toWorld('umbria',20,28);
 const before=walk(start,{umbriaOpen:true});
 assert(!has(before,UMBRIA_CACHE));
 const state=JSON.parse(JSON.stringify({umbriaOpen:true,umbriaShrineOpen:true,umbriaCacheOpen:true}));
 const after=walk(start,state);
 assert(has(after,UMBRIA_CACHE));
 assert(UMBRIA_FORAGE.every(a=>has(after,a)));
 assert(umbriaPassable('map-outside',4,7,state));
 assert(umbriaPassable('umbria',17,6,state));assert(!umbriaPassable('umbria',17,6,{}));
});
test('Pixel silhouettes and material draws change at both gates and cache on saved states',()=>{
 const make=(k,s)=>{
  const draws=[];
  const ctx={fillRect:(...args)=>{assert(args.every(x=>Number.isFinite(x)&&x%2===0));draws.push([ctx.fillStyle,...args]);}};
  assert(drawUmbriaObject(ctx,k,64,96,{}, {state:s,season:'primavera',time:0}));
  return draws;
 };
 for(const [kind,key] of [['umbriaGate','umbriaOpen'],['umbriaShrine','umbriaShrineOpen'],['umbriaThreshold','umbriaShrineOpen'],['umbriaCache','umbriaCacheOpen']]){
  assert.notDeepEqual(make(kind,{}),make(kind,{[key]:true}),kind);
 }
 assert.equal(drawUmbriaObject({},'pine',0,0,null),false);
});
