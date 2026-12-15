import test from 'node:test';
import assert from 'node:assert/strict';
import {canWalk,MAPS} from '../map.mjs';
import {
 CAVE, FARM_CAVE, FARM_FEATURES, TERRACE, CAVE_BEDS, EXPANSION_ITEMS,
 registerFarmExpansionItems,loadFarmExpansion,featureOpen,unlockFarmFeature,harvestCave,caveYield,
 isTerraceTile,canPlantTerrace,syncTerraceTiles,
} from '../farm-expansion.mjs';
const seed=()=>({money:500,day:1,inventory:{wood:60,stone:60,fiber:40},tiles:{'6,10':{crop:'seed_bean'}}});
test('El Bancal del Norte aporta 45 casillas independientes, sin tocar las existentes',()=>{
 const s=seed();loadFarmExpansion(s,{});
 assert.equal(canPlantTerrace(s,3,2),false);
 assert.equal(syncTerraceTiles(s),0);
 assert.equal(isTerraceTile(6,10),false);
 const r=unlockFarmFeature(s,'terrace');
 assert.deepEqual([r.ok,r.plots,Object.keys(s.tiles).length],[true,45,46]);
 assert.equal(s.money,500-FARM_FEATURES.terrace.cost.money);
 assert.equal(s.inventory.stone,60-FARM_FEATURES.terrace.cost.stone);
 const snapshot=JSON.stringify(s);
 assert.equal(unlockFarmFeature(s,'terrace').code,'already');
 assert.equal(JSON.stringify(s),snapshot);
 assert.deepEqual(s.tiles['6,10'],{crop:'seed_bean'});
 assert.equal(canPlantTerrace(s,TERRACE.x2,TERRACE.y2),true);
 assert.equal(canPlantTerrace(s,TERRACE.x2+1,TERRACE.y2),false);
 s.tiles['3,2'].crop='seed_wild';syncTerraceTiles(s);
 assert.equal(s.tiles['3,2'].crop,'seed_wild');
});
test('Las obras no descuentan nada si no se pueden completar',()=>{
 const s=seed();s.inventory.wood=1;const snapshot=JSON.stringify(s);
 assert.equal(unlockFarmFeature(s,'mycology').code,'locked');
 assert.deepEqual(unlockFarmFeature(s,'cave').missing,{wood:7});
 assert.equal(unlockFarmFeature(s,'terrace').code,'cost');
 assert.equal(JSON.stringify(s),snapshot);
 assert.equal(unlockFarmFeature(s,'constructor').code,'feature');
});
test('La cueva, la inversión de humus y el rebrote quedan registrados por día',()=>{
 const s=seed(),items=registerFarmExpansionItems({});
 for(const f of Object.values(EXPANSION_ITEMS)){assert.equal(items[f.id].sell>0,true);assert.equal(items[f.id].price,0);}
 assert.equal(caveYield(s,'constructor'),null);
 assert.equal(harvestCave(s,'oyster').code,'locked');
 assert.equal(unlockFarmFeature(s,'cave').ok,true);
 assert.equal(caveYield(s,'oyster').ready,true);
 assert.equal(harvestCave(s,'oyster').ok,true);
 assert.equal(s.inventory.oyster_mushroom,2);
 assert.equal(harvestCave(s,'oyster').code,'growing');
 assert.equal(harvestCave(s,'seedbed').code,'locked');
 assert.equal(unlockFarmFeature(s,'mycology').ok,true);
 assert.equal(harvestCave(s,'seedbed').item,'seed_wild');
 assert.equal(harvestCave(s,'lantern').item,'copper_mushroom');
 const raw=JSON.parse(JSON.stringify(s));
 const old=seed();old.day=3;
 loadFarmExpansion(old,raw);
 assert.equal(featureOpen(old,'mycology'),true);
 assert.equal(caveYield(old,'oyster').remaining,1);
 old.day=4;
 assert.equal(harvestCave(old,'oyster').ok,true);
 assert.equal(caveYield(old,'seedbed').remaining,1);
 old.day=5;
 assert.equal(harvestCave(old,'seedbed').ok,true);
});
test('Una partida vieja no cobra ni abre obras; normaliza estados incompatibles',()=>{
 const s=seed();
 assert.deepEqual(loadFarmExpansion(s,{seed:96}),{terrace:false,cave:false,mycology:false,harvests:{}});
 loadFarmExpansion(s,{farmExpansion:{cave:false,mycology:true,terrace:'true',harvests:{seedbed:10}}});
 assert.equal(featureOpen(s,'mycology'),false);
 assert.equal(featureOpen(s,'terrace'),false);
 loadFarmExpansion(s,{farmExpansion:{cave:true,mycology:true,terrace:true,harvests:{oyster:999,seedbed:1,invalid:1}}});
 assert.deepEqual(s.farmExpansion.harvests,{seedbed:1});
 assert.equal(Object.keys(s.tiles).length,46);
});
test('La cueva y todos sus lechos son alcanzables sin cruzar el remanso',()=>{
 const s=seed(),seen=new Set(),pending=[[FARM_CAVE.spawn.x,FARM_CAVE.spawn.y]];
 while(pending.length){
  const [x,y]=pending.shift(),key=x+','+y;
  if(seen.has(key)||!canWalk(FARM_CAVE,x,y,s))continue;
  seen.add(key);pending.push([x-1,y],[x+1,y],[x,y-1],[x,y+1]);
 }
 assert.ok(seen.size>80);
 for(const o of FARM_CAVE.objects)assert.ok([[o.x,o.y],[o.x-1,o.y],[o.x+1,o.y],[o.x,o.y-1],[o.x,o.y+1]].some(([x,y])=>seen.has(x+','+y)),o.id);
 assert.equal(FARM_CAVE.exits[0].to,'farm');assert.equal(seen.has(CAVE.exitX+','+CAVE.exitY),true);
 assert.ok(canWalk(MAPS.farm,CAVE.backX,CAVE.backY,s));
 for(const b of Object.values(CAVE_BEDS))assert.equal(FARM_CAVE.objects.some(o=>o.bed===b.id),true);
});
