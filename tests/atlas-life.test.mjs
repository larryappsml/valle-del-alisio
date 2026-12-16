import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,loadGame,NPCS,talk} from '../engine.mjs';
import {OUTDOOR_MAPS,worldStep,toWorld} from '../world-layout.mjs';
import {installSites,installRouteResidents,setShifts} from '../valley-residents.mjs';
import {explore,loadLife} from '../exploration.mjs';
import {stops} from '../atlas-guide.mjs';
import {migrateCast,residents} from '../valley-life.mjs';

function reachable(s){
 const pending=[toWorld('farm',17,9)],seen=new Set(['173,9']);
 for(const {x,y} of pending)for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){
  const key=[x+dx,y+dy].join(',');
  if(seen.has(key)||!worldStep(x,y,dx,dy,s))continue;
  seen.add(key);pending.push({x:x+dx,y:y+dy});
 }
 return (map,x,y)=>{
  const p=toWorld(map,x,y);
  return seen.has([p.x,p.y].join(','));
 };
}
test('El atlas tiene 15 regiones y sus destinos y accesos funcionan con los bloqueos previstos',()=>{
 assert.equal(Object.keys(OUTDOOR_MAPS).length,16); // 15 regiones; el Pueblo ocupa tres distritos (plaza, barrio alto y arrabal)
 installRouteResidents(OUTDOOR_MAPS);
 installSites(OUTDOOR_MAPS);
 const s=newGame();
 const start=reachable(s);
 const all=reachable({...s,bridge:true,umbriaOpen:true,umbriaShrineOpen:true});
 for(const [id,,,x,y,title] of stops){
  assert.equal(start(id,x,y),!['beach','port','umbria'].includes(id),title);
  assert(all(id,x,y),title);
 }
 for(const m of Object.values(OUTDOOR_MAPS))for(const o of m.objects.filter(o=>o.action==='explore')){
  assert([[1,0],[0,1],[-1,0],[0,-1]].some(([u,v])=>all(m.id,o.x+u,o.y+v)),o.label);
 }
 for(const minute of [480,760,840,970,1080,1200]){
  setShifts({...s,day:21,seasonDay:21,minute,bridge:true},OUTDOOR_MAPS);
  for(const m of Object.values(OUTDOOR_MAPS))for(const o of m.objects.filter(o=>o.resident))
   assert(all(m.id,o.x,o.y),o.npc+' '+minute+' '+m.id);
 }
});
test('44 historias y una sola recompensa del primer corazón por partida',()=>{
 assert.equal(residents.length,44);
 assert.equal(new Set(NPCS.map(n=>n.id)).size,44);
 const s=newGame();
 for(const n of NPCS){
  s.friendship[n.id].points=39;
  assert(talk(s,n.id).scene,n.id);
  assert(!talk(loadGame(s),n.id).scene);
 }
 const old={friendship:{nil:{points:81}},personalQuests:{nil:{flags:{'talk:simon':true}}}};
 migrateCast(old);
 assert.equal(old.friendship.rodrigo.points,81);
 assert(old.personalQuests.rodrigo.flags['talk:baltasar']);
});
test('Los sellos, las cosechas del invernadero y la feria sobreviven al guardado',()=>{
 const s=newGame();loadLife(s);
 const use=(type,i=0)=>explore(s,{type,id:type}).actions[i].run();
 use('moon');assert.equal(s.life.sequence,'');
 use('sun');use('wave');loadLife(s,JSON.parse(JSON.stringify(s)));use('moon');
 assert.equal(s.inventory.gem,1);assert.equal(explore(s,{type:'sun'}).actions.length,0);
 s.inventory.seed_wheat=1;use('glass');assert.equal(s.life.harvest,3);
 s.day=3;use('glass');assert.equal(s.inventory.seed_wild,2);
 Object.assign(s,{day:7,seasonDay:7,minute:1000});s.inventory.turnip=5;
 use('race',2);assert.equal(s.inventory.seed_wild,7);
 assert(explore(s,{type:'stage'}).actions.every(a=>a.blocked));
});
