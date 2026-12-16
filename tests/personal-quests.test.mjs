import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,ITEMS,NPCS} from '../engine.mjs';
import {VILLAGE_INTERIORS} from '../village-interiors.mjs';
import {makeNoraRoom} from '../carpenter.mjs';
import {PERSONAL_QUESTS,personalQuest,listPersonalQuests,acceptPersonalQuest,notePersonalQuestEvent,turnInPersonalQuest,loadPersonalQuests,completedPersonalQuestCount} from '../personal-quests.mjs';
const seed=()=>newGame();
const note=(s,goal)=>notePersonalQuestEvent(s,goal.type,goal.key);
test('Cada vecino tiene un encargo propio y todos los recursos y notas existen',()=>{
 const s=seed(),locations=[...Object.values(VILLAGE_INTERIORS),makeNoraRoom()],inspection=new Set(locations.flatMap(m=>m.objects.filter(o=>o.action==='interior-note').map(o=>o.id)));
 const questIds=Object.keys(PERSONAL_QUESTS);
 for(const n of NPCS)assert.ok(questIds.includes(n.id),n.id);
 assert.equal(questIds.length,NPCS.length);
 assert.equal(listPersonalQuests(s).filter(q=>q.phase==='offer').length,NPCS.length);
 assert.equal(new Set(Object.values(PERSONAL_QUESTS).map(q=>q.title)).size,NPCS.length);
 assert.ok(new Set(Object.values(PERSONAL_QUESTS).flatMap(q=>q.goals.map(g=>g.type))).size>=5);
 for(const [id,q] of Object.entries(PERSONAL_QUESTS)){
  assert.ok(q.reward.money>=30&&q.reward.money<=90,id);
  assert(q.closing&&q.progressLine&&q.offer,id);
  for(const item of Object.keys(q.reward.items))assert.ok(ITEMS[item],item);
  for(const g of q.goals){
   if(g.type==='stat')assert.ok(Object.hasOwn(s.stats,g.key),g.key);
   if(g.type==='supplies')for(const option of g.options)for(const id of Object.keys(option))assert.ok(ITEMS[id],id);
   if(g.type==='inspect')assert.ok(inspection.has(g.key),g.key);
  }
 }
});
test('Las tareas de cultivo solo cuentan desde que se acepta y la entrega es explícita',()=>{
 const s=seed();s.stats.planted=15;s.stats.harvested=11;
 const money=s.money;
 assert.equal(turnInPersonalQuest(s,'vera').ok,false);
 assert.equal(acceptPersonalQuest(s,'vera').ok,true);
 assert.equal(acceptPersonalQuest(s,'vera').ok,false);
 assert.deepEqual(personalQuest(s,'vera').goals.map(x=>x.current),[0,0]);
 s.stats.planted+=3;
 assert.equal(personalQuest(s,'vera').phase,'active');
 s.stats.harvested+=2;
 assert.equal(personalQuest(s,'vera').phase,'ready');
 assert.equal(s.money,money);
 assert.equal(turnInPersonalQuest(s,'vera').ok,true);
 assert.equal(s.money,money+35);
 assert.equal(s.inventory.seed_wild,2);
 assert.equal(s.friendship.vera.points,12);
 assert.equal(personalQuest(s,'vera').phase,'done');
 assert.equal(turnInPersonalQuest(s,'vera').ok,false);
 assert.equal(s.money,money+35);
});
test('Los sucesos pueden avanzar varios encargos a la vez sin acumular el mismo hecho',()=>{
 const s=seed(),id='orchard-road';
 assert.equal(notePersonalQuestEvent(s,'visit',id),false);
 acceptPersonalQuest(s,'mateo');acceptPersonalQuest(s,'clara');acceptPersonalQuest(s,'rodrigo');
 assert.equal(notePersonalQuestEvent(s,'visit',id),true);
 assert.equal(notePersonalQuestEvent(s,'visit',id),false);
 assert(personalQuest(s,'mateo').goals[0].met);
 assert(personalQuest(s,'clara').goals[1].met);
 assert(!personalQuest(s,'rodrigo').goals[0].met);
 notePersonalQuestEvent(s,'inspect','archive-elio-8');notePersonalQuestEvent(s,'talk','alba');
 assert.equal(personalQuest(s,'mateo').phase,'ready');
 assert.equal(personalQuest(s,'clara').phase,'ready');
 assert.equal(personalQuest(s,'rodrigo').phase,'active');
});
test('Se pueden sustituir materiales y no se pierde nada si no están en la mochila',()=>{
 const s=seed();s.inventory.wood=3;s.inventory.wheat=1;acceptPersonalQuest(s,'lucia');
 const q=personalQuest(s,'lucia');note(s,q.goals[0]);
 assert.equal(personalQuest(s,'lucia').phase,'ready');
 s.inventory.wood=2;
 assert.equal(turnInPersonalQuest(s,'lucia').ok,false);
 s.inventory.flour=1;assert.equal(turnInPersonalQuest(s,'lucia').ok,true);
 assert.equal(s.inventory.wood,2);assert.equal(s.inventory.wheat,1);assert.equal(s.inventory.flour,undefined);
 assert.ok(s.inventory.snack>=2);
});
test('La migración conserva el progreso concurrente y nunca duplica una recompensa',()=>{
 const s=seed();s.day=6;acceptPersonalQuest(s,'celia');acceptPersonalQuest(s,'mateo');acceptPersonalQuest(s,'vera');
 notePersonalQuestEvent(s,'visit','albor-gallery');notePersonalQuestEvent(s,'visit','albor-market');
 assert.equal(turnInPersonalQuest(s,'celia').ok,true);
 s.stats.planted+=2;notePersonalQuestEvent(s,'talk','alba');
 const saved=JSON.parse(JSON.stringify(s)),loaded=seed();Object.assign(loaded,{day:s.day+1,stats:{...s.stats},money:s.money});
 loadPersonalQuests(loaded,saved);
 assert.equal(personalQuest(loaded,'vera').goals[0].current,2);
 assert.equal(personalQuest(loaded,'mateo').goals[1].met,true);
 assert.equal(personalQuest(loaded,'celia').phase,'done');
 assert.equal(completedPersonalQuestCount(loaded),1);
 assert.equal(turnInPersonalQuest(loaded,'celia').ok,false);
 assert.equal(loaded.money,s.money);
 assert.deepEqual(loadPersonalQuests(seed(),{day:4,set_old:true}),{});
 assert.deepEqual(loadPersonalQuests(seed(),{personalQuests:{elia:{acceptedDay:1},vera:{acceptedDay:9}}}),{});
});
test('Todos los encargos tienen un camino válido hasta su entrega',()=>{
 const s=seed();for(const id of Object.keys(PERSONAL_QUESTS))acceptPersonalQuest(s,id);
 for(const q of listPersonalQuests(s)){
  for(const g of q.goals){
   if(g.type==='stat')s.stats[g.key]+=g.total;
   else if(g.type==='supplies')Object.assign(s.inventory,g.options[0]);
   else note(s,g);
  }
  assert.equal(personalQuest(s,q.npc).phase,'ready',q.npc);
  assert.equal(turnInPersonalQuest(s,q.npc).ok,true,q.npc);
 }
 assert.equal(completedPersonalQuestCount(s),NPCS.length);
});
