import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.mjs';
import {registerAlborItems,loadAlbor,buyTrainPass,trainPass,openAlborGallery,claimAlborPostcard,buyAlborGoods,arcadeSequence,finishArcadeRound,arcadeStatus} from '../albor-progress.mjs';
import {villageVoice} from '../village-voices.mjs';
registerAlborItems(E.ITEMS);

test('the pass is gated by commissions, skill and cost and is paid only once',()=>{
 const s=E.newGame();loadAlbor(s);
 assert.equal(trainPass(s,{quests:3,best:4}).available,false);
 s.money=900;assert.equal(buyTrainPass(s,{quests:3,best:4}).ok,false);
 assert.equal(buyTrainPass(s,{quests:5,best:2}).ok,false);
 assert.equal(s.money,900);
 assert.ok(buyTrainPass(s,{quests:4,best:3}).ok);assert.equal(s.money,660);
 assert.equal(buyTrainPass(s,{quests:4,best:3}).ok,false);assert.equal(s.money,660);
 const t=E.loadGame(s);loadAlbor(t,s);assert.equal(trainPass(t).passed,true);
});
test('gallery ticket, keeper postcard and daily market orders all persist',()=>{
 const s=E.newGame();s.money=1000;loadAlbor(s);
 assert.equal(openAlborGallery(s,2).ok,false);
 buyTrainPass(s,{quests:4,best:3});const before=s.money;
 assert.ok(openAlborGallery(s,2).ok);assert.equal(s.money,before);
 assert.ok(claimAlborPostcard(s).ok);assert.equal(claimAlborPostcard(s).ok,false);
 assert.equal(E.gift(s,'celia','albor_postcard').ok,false);
 assert.ok(buyAlborGoods(s,'saplings').ok);
 assert.equal(buyAlborGoods(s,'saplings').ok,false);
 const t=E.loadGame(s);loadAlbor(t,s);
 assert.equal(t.inventory.albor_postcard,1);assert.equal(t.inventory.sapling_lemon,1);
 assert.equal(buyAlborGoods(t,'saplings').ok,false);E.sleep(t);assert.ok(buyAlborGoods(t,'saplings').ok);
 const u=E.newGame();u.money=700;loadAlbor(u);buyTrainPass(u,{quests:4,best:4});
 assert.ok(openAlborGallery(u).ok);assert.equal(u.money,370);assert.equal(openAlborGallery(u).ok,false);assert.equal(u.money,370);
});
test('free memory rounds progress in order; no money or repeat prizes',()=>{
 const s=E.newGame();s.money=500;loadAlbor(s);buyTrainPass(s,{quests:4,best:3});const money=s.money;
 assert.equal(finishArcadeRound(s,2,arcadeSequence(s,2)).ok,false);
 assert.equal(finishArcadeRound(s,1,['faro']).ok,false);
 for(let round=1;round<=3;round++)assert.ok(finishArcadeRound(s,round,arcadeSequence(s,round)).ok);
 assert.equal(s.money,money);assert.equal(s.inventory.albor_badge,1);assert.equal(arcadeStatus(s).finished,true);
 const t=E.loadGame(s);loadAlbor(t,s);
 assert.equal(arcadeStatus(t).finished,true);E.sleep(t);
 for(let round=1;round<=3;round++)assert.ok(finishArcadeRound(t,round,arcadeSequence(t,round)).ok);
 assert.equal(t.inventory.albor_badge,1);assert.equal(t.money,money);
});
test('repeated chats on the same day have actual alternate lines',()=>{
 const s=E.newGame();
 for(const n of E.NPCS){
   s.friendship[n.id].points=9;
   assert.notEqual(villageVoice(n.id,s,n.lines[0]),villageVoice(n.id,s,n.lines[0],{turn:1}),n.id);
 }
});
