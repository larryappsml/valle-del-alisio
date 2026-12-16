import test from 'node:test';
import assert from 'node:assert/strict';
import {ATLAS_TRAIN_TIMES, atlasTrainAt, atlasClockHands, drawAtlasClock, drawAtlasTrain} from '../atlas-transport.mjs';

test('El horario del cartel, las llegadas y la salida comparten tres servicios diarios',()=>{
 assert.deepEqual(ATLAS_TRAIN_TIMES,[480,780,1080]);
 for(const m of ATLAS_TRAIN_TIMES){
  assert.equal(atlasTrainAt(m-57),null);
  const approach=[-56,-46,-36,-26,-17].map(q=>atlasTrainAt(m+q));
  assert(approach.every(p=>p.phase==='arrival'));
  assert(approach.every((p,i)=>!i||p.x>approach[i-1].x));
  assert(approach.at(-1).x<atlasTrainAt(m-16).x);
  assert.equal(atlasTrainAt(m).phase,'platform');
  assert.equal(atlasTrainAt(m-16).x,atlasTrainAt(m).x);
  assert.equal(atlasTrainAt(m+1).phase,'departure');
  assert(atlasTrainAt(m+1).x<atlasTrainAt(m+46).x);
  assert.equal(atlasTrainAt(m+47),null);
 }
 assert.equal(atlasTrainAt(NaN),null);
 assert.deepEqual(atlasTrainAt(780+1440),atlasTrainAt(780));
});

test('El reloj gira ambas agujas y repite la posición a las doce horas',()=>{
 assert.deepEqual(atlasClockHands(0),[-Math.PI/2,-Math.PI/2]);
 const [h,m]=atlasClockHands(210);
 assert(Math.abs(h-Math.PI/12)<1e-12);
 assert(Math.abs(m-Math.PI/2)<1e-12);
 assert.deepEqual(atlasClockHands(930),atlasClockHands(210));
});
function ctx(){let depth=0;return {
 points:[],get depth(){return depth;},
 fillRect(x,y,w,h){this.points.push([x,y,w,h,this.fillStyle]);},
 save(){depth++;},restore(){depth--;},scale(){},translate(){},beginPath(){},rect(){},clip(){},
};}
test('El convoy dibuja tres piezas de escala nativa; en reposo y hora sin servicio no agita partículas',()=>{
 const g=ctx(),q=ctx();
 assert(drawAtlasTrain(g,0,0,780,100));
 assert(drawAtlasTrain(q,0,0,780,0));
 assert.deepEqual(g.points,q.points);
 const xs=g.points.map(p=>p[0]);
 assert(Math.min(...xs)<-162&&Math.max(...xs)>85);
 assert(g.points.some(p=>p[4]==='#f4dba3'));
 assert.equal(g.depth,0);
 assert.equal(drawAtlasTrain(g,0,0,541,442),false);
 const a=ctx(),b=ctx();
 drawAtlasClock(a,0,0,720); drawAtlasClock(b,0,0,198);
 assert.notDeepEqual(a.points,b.points);
 assert.equal(a.depth,0);
});
