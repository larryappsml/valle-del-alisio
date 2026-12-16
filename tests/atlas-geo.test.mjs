import test from 'node:test';
import assert from 'node:assert/strict';
import {ORIGINS,OVERWORLD_IDS,WORLD_BOUNDS,LEGACY_ORIGINS,ATLAS_VERSION,placeTrailSave,worldCell,worldStep,toWorld,ATLAS_LINKS} from '../world-layout.mjs';
import {districtAt} from '../atlas-geo.mjs';

test('El atlas 0.33 sigue el plano 3:2 sin solapes y con separación visible entre distritos',()=>{
 assert.equal(WORLD_BOUNDS.width*2,WORLD_BOUNDS.height*3);
 const seams=new Set(['town/villa-alta','lake/river']);
 for(const a of OVERWORLD_IDS){
  const o=ORIGINS[a];
  assert(o.x>=WORLD_BOUNDS.minX&&o.y>=WORLD_BOUNDS.minY&&o.x+40<=WORLD_BOUNDS.maxX&&o.y+30<=WORLD_BOUNDS.maxY,a);
  for(const b of OVERWORLD_IDS){
   if(a>=b)continue;const p=ORIGINS[b];
   const gx=Math.max(p.x-(o.x+40),o.x-(p.x+40)),gy=Math.max(p.y-(o.y+30),o.y-(p.y+30));
   const gap=Math.max(gx,gy);
   if(seams.has([a,b].sort().join('/')))assert.equal(gap,0,a+'/'+b);
   else assert(gap>=4,a+'/'+b+' '+gap);
  }
 }
 // Orientación del plano: finca al noreste, villa al oeste, puerto al suroeste, fiesta al sureste.
 assert(ORIGINS.farm.x>ORIGINS.station.x&&ORIGINS.farm.y<ORIGINS.lake.y);
 assert(ORIGINS.town.x<ORIGINS.lake.x&&ORIGINS.port.y>ORIGINS.town.y&&ORIGINS.festival.x>ORIGINS.beach.x);
});
test('Los caminos atraviesan agua solo por puentes transitables y no hay casillas de puente sueltas',()=>{
 let bridges=0;
 for(const link of ATLAS_LINKS)for(let i=1;i<link.points.length;i++){
  const [x0,y0]=link.points[i-1],[x1,y1]=link.points[i],dx=Math.sign(x1-x0),dy=Math.sign(y1-y0);
  for(let [x,y]=[x0,y0];x!==x1||y!==y1;x+=dx,y+=dy){const c=worldCell(x,y,{bridge:true});if(c.ground==='bridge'){bridges++;assert(c.walkable);}}
 }
 assert(bridges>0);
});
test('Migración de partidas en camino: 0.32 conserva distrito y coordenadas locales, 0.33 vuelve al mismo sitio',()=>{
 const state={bridge:true};
 // Dentro de la villa antigua (origen 0,70): local 18,12.
 assert.deepEqual(placeTrailSave({location:'trail',worldX:18,worldY:82,atlasVersion:32},state),{location:'town',x:18,y:12});
 // En el antiguo andén entre pinar (52,0) y estación (104,0): al borde transitable más cercano.
 const mid=placeTrailSave({location:'trail',worldX:97,worldY:15,atlasVersion:32},state);
 assert(['pine-pass','station'].includes(mid.location));
 assert.equal(districtAt(97,15,LEGACY_ORIGINS),null);
 // Camino nuevo: se guarda y se recupera en el mismo distrito.
 const p=ATLAS_LINKS.find(l=>l.id==='anden').points[1];
 const c=worldCell(p[0],p[1],state);assert.equal(c.map,'trail');
 const back=placeTrailSave({location:'trail',worldX:p[0],worldY:p[1],atlasVersion:ATLAS_VERSION},state);
 assert.equal(back.location,'trail');assert.deepEqual([back.x,back.y],p);
 // Sin puente no se coloca a nadie en la costa ni en la Umbría cerrada.
 const coast=placeTrailSave({location:'trail',worldX:60,worldY:125,atlasVersion:32},{});
 assert(!['port','beach','umbria'].includes(coast.location));
 assert.equal(placeTrailSave({location:'trail',worldX:5,worldY:5,atlasVersion:31},state),null);
 // 0.33 (antes del arrabal): el lago estaba en 104,46; local 20,25 sigue siendo local 20,25.
 assert.deepEqual(placeTrailSave({location:'trail',worldX:124,worldY:71,atlasVersion:33},state),{location:'lake',x:20,y:25});
 // Un caminante de 0.33 entre la villa y los humedales aparece en el borde del distrito más cercano.
 const ribera=placeTrailSave({location:'trail',worldX:70,worldY:85,atlasVersion:33},state);
 assert(['town','river'].includes(ribera.location),ribera.location);
});
