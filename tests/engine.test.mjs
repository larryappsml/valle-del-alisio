import test from 'node:test';
import assert from 'node:assert/strict';
import {
 CROPS, ITEMS, DAYS_PER_SEASON, SEASONS, newGame,loadGame,tileAt,farmAction,buy,ship,shipAll,
 sleep,tick,talk,gift,itemCount,enterMine,mineAction,descend,leaveMine,cast,reel,
 questStatus,claim,craft,upgrade,upgradeCost,donate
} from '../engine.mjs';
function grow(s,x,y,id){
 const t=tileAt(s,x,y);if(t.debris)assert.ok(farmAction(s,x,y,'clear').ok);
 assert.ok(farmAction(s,x,y,'hoe').ok);
 assert.ok(farmAction(s,x,y,'plant',id).ok);
 for(let i=0;i<CROPS[id].days;i++){
  if(!tileAt(s,x,y).watered)assert.ok(farmAction(s,x,y,'water').ok);
  sleep(s);
 }
 assert.ok(farmAction(s,x,y,'harvest').ok);
}
test('first crop and overnight sale is an immediately profitable repeatable loop',()=>{
 const s=newGame(18331);
 grow(s,12,12,'seed_turnip');
 assert.equal(itemCount(s,'turnip'),1);
 const money=s.money;
 assert.ok(ship(s,'turnip').ok);
 assert.equal(s.money,money);
 assert.equal(sleep(s).paid,ITEMS.turnip.sell);
 assert.equal(s.money,money+ITEMS.turnip.sell);
 assert.ok(buy(s,'seed_turnip',2).ok);
});
test('dry crops pause, rain fills the canning routine, and only valid crops survive transitions',()=>{
 const s=newGame(18331);assert.ok(farmAction(s,12,12,'hoe').ok);assert.ok(farmAction(s,12,12,'plant','seed_turnip').ok);
 const t=tileAt(s,12,12);
 sleep(s);assert.equal(t.age,0);
 s.rain=true;sleep(s);assert.equal(t.age,1);
 s.day=DAYS_PER_SEASON;s.season='spring';sleep(s);assert.equal(s.season,SEASONS[1].id);assert.equal(t.crop,null);
 assert.equal(buy(s,'seed_turnip').reason,'unavailable');
 s.day=DAYS_PER_SEASON*4;s.season='winter';sleep(s);assert.equal(s.season,'spring');assert.equal(s.year,2);
});
test('bean regrowth yields another harvest without buying seeds, and farm decor can be moved',()=>{
 const s=newGame();
 grow(s,12,12,'seed_bean');const t=tileAt(s,12,12);
 assert.equal(t.crop,'seed_bean');
 assert.equal(t.age,2);
 assert.ok(buy(s,'flowerpot').ok);
 assert.ok(farmAction(s,11,12,'build','flowerpot').ok);
 assert.equal(tileAt(s,11,12).decor,'flowerpot');
 assert.ok(farmAction(s,11,12,'remove').ok);
 assert.equal(itemCount(s,'flowerpot'),1);
});
test('fishing distinguishes correctly timed catch from escape and can feed overnight shipment',()=>{
 const s=newGame();
 assert.ok(cast(s,'river').ok);
 assert.equal(reel(s,.1).reason,'escaped');
 assert.ok(cast(s,'lake').ok);
 const r=reel(s,1);assert.ok(r.ok);
 assert.equal(itemCount(s,r.item),1);
 assert.equal(s.stats.fished,1);
 assert.ok(shipAll(s).ok);
 assert.ok(sleep(s).paid>0);
});
test('real mine nodes and creature combat preserve state; lower floor requires discovery',()=>{
 const s=newGame();
 assert.ok(enterMine(s).ok);
 assert.equal(descend(s).reason,'stairs');
 const first=s.mine.nodes[0];assert.ok(mineAction(s,'pickaxe',first.x,first.y).ok);
 const restored=loadGame(JSON.parse(JSON.stringify(s)));
 assert.equal(restored.mine.nodes[0].hp,s.mine.nodes[0].hp);assert.equal(restored.mine.floor,1);
 for(const r of restored.mine.nodes.slice(0,4))while(r.hp>0)assert.ok(mineAction(restored,'pickaxe',r.id).ok);
 assert.ok(descend(restored).ok);assert.equal(restored.mine.floor,2);
 const enemy=restored.mine.enemies[0];while(enemy.hp)assert.ok(mineAction(restored,'attack',enemy.id).ok);
 assert.equal(restored.stats.creatures,1);assert.ok(itemCount(restored,'moss'));
 assert.ok(leaveMine(restored).ok);assert.equal(restored.mine.floor,0);
});
test('cash cannot go negative; copper upgrades and construction consume actual inputs',()=>{
 const s=newGame();
 assert.equal(buy(s,'seed_turnip',-4).ok,false);
 assert.equal(upgrade(s,'hoe').ok,false);
 s.inventory.copper=7;s.inventory.coal=1;s.inventory.wood=2;
 assert.ok(craft(s,'copper_bar').ok);
 assert.equal(itemCount(s,'copper'),4);assert.equal(itemCount(s,'copper_bar'),1);
 const c=upgradeCost(s,'hoe'),before=s.money;
 assert.ok(upgrade(s,'hoe').ok);
 assert.equal(s.money,before-c.money);assert.equal(s.tools.hoe,2);
 assert.ok(craft(s,'fence').ok);assert.equal(itemCount(s,'wood'),0);
 assert.ok(donate(s,'copper_bar').ok);assert.equal(donate(s,'copper_bar').ok,false);
});
test('talk and gift are once per day; friendship and quests have persistent one-off payouts',()=>{
 const s=newGame();s.inventory.turnip=3;
 assert.ok(talk(s,'vera').ok);talk(s,'vera');
 assert.equal(s.friendship.vera.points,9);
 assert.ok(gift(s,'vera','turnip').ok);assert.equal(gift(s,'vera','turnip').ok,false);
 sleep(s);talk(s,'vera');
 assert.ok(questStatus(s,'heart').ready);
 const cash=s.money;assert.ok(claim(s,'heart').ok);assert.ok(s.money>cash);assert.equal(claim(s,'heart').ok,false);
 assert.equal(questStatus(loadGame(JSON.parse(JSON.stringify(s))),'heart').claimed,true);
 assert.equal(questStatus(s,'first_harvest').available,false);
});
test('save validates coordinates, economy, seeds and tiles; day ends without corrupting state',()=>{
 const s=loadGame({day:3,money:-2,energy:1000,inventory:{seed_turnip:1,fake:4},tiles:{'12,12':{crop:'x','age':44}},mine:{maxFloor:3,floor:3}});
 assert.equal(s.money,0);assert.equal(s.energy,100);assert.equal(itemCount(s,'fake'),0);assert.equal(tileAt(s,12,12).crop,null);
 assert.ok(s.mine.nodes.length);
 for(let i=0;i<5;i++)tick(s,380);
 assert.equal(s.minute,1440);sleep(s);assert.equal(s.minute,360);
});
