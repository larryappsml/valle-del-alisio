import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,loadGame} from '../engine.mjs';
import {KIT_TOOLS,loadKit,hasTool,buyKitTool,setBeltSlot,equipBeltSlot,kitEntry,swapBeltSlots,equipKitItem,clearKitSelection} from '../kit.mjs';
test('The legacy load keeps all owned tools and the new game purchases each one once',()=>{
 const old=newGame();old.tools.water=4;const s=loadGame(old);loadKit(s,old);
 assert.equal(kitEntry(s,'water').level,4);
 assert(Object.keys(KIT_TOOLS).every(id=>hasTool(s,id)));assert(!s.kit.auto);
 const fresh=newGame();loadKit(fresh);
 assert.deepEqual(Object.keys(KIT_TOOLS).filter(id=>hasTool(fresh,id)),['clear','pickaxe']);
 const sum=Object.values(KIT_TOOLS).reduce((a,v)=>a+(hasTool(fresh,v.id)?0:v.price),0);assert(sum<=fresh.money);
 for(const id of Object.keys(KIT_TOOLS)){if(!hasTool(fresh,id))assert(buyKitTool(fresh,id).ok);assert(!buyKitTool(fresh,id).ok);}
 assert.equal(fresh.money,180-sum);
});
test('Named seeds and manually arranged slots survive reload, empty seed packets do not substitute',()=>{
 const s=newGame();loadKit(s);
 assert.deepEqual(s.kit.belt.slice(0,2),['seed_turnip','seed_bean']);assert.equal(s.kit.equipped,null);
 assert(setBeltSlot(s,8,'seed_bean').ok);assert(equipBeltSlot(s,8).ok);
 assert(swapBeltSlots(s,8,7).ok);assert.equal(s.kit.active,7);assert.equal(s.kit.equipped,'seed_bean');
 const raw=JSON.parse(JSON.stringify(s)),copy=loadGame(raw);loadKit(copy,raw);
 assert.equal(equipBeltSlot(copy,7).seed,'seed_bean');delete copy.inventory.seed_bean;
 assert(!equipBeltSlot(copy,7).ok);assert.equal(copy.inventory.seed_turnip,8);
 assert(equipKitItem(copy,'auto').ok);assert(copy.kit.auto);
 clearKitSelection(copy);assert(!copy.kit.auto);
});
