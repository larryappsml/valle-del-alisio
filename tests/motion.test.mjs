import test from 'node:test'
import assert from 'node:assert/strict'
import {arm,commit,frameKey,duration} from '../motion.mjs'
import {frames} from '../frames.mjs'
import {frames as large} from '../frames3.mjs'
import {anchors} from '../anchors.mjs'

test('Los dos atlas cubren cada pose y dirección del personaje',()=>{
 for(const dir of ['down','up','left','right']){
  for(const action of ['walk','run',...Object.keys(duration)]){
   for(let f=0;f<16;f++){
    const moving=['walk','run'].includes(action)
    const key=frameKey({dir,style:'player',moving,run:action==='run',phase:f/16,action:moving?'':action,progress:f/16})
    assert.equal(key,'player'+dir+action+f)
    assert(frames[key]&&large[key],key)
    if(!moving)assert(anchors[key]?.every(Number.isFinite),key)
   }
  }
  for(const style of ['player','vera','maia','nil','elio'])for(let i=0;i<8;i++){
   const key=frameKey({style,dir,time:i*205})
   assert(frames[key]&&large[key],key)
  }
 }
})

test('Un solo impacto, aun si el reloj salta un fotograma o toda la acción',()=>{
 for(const action of [...Object.keys(duration),'build','fertilize','remove']){
  for(const skip of [0,16,1500]){
   let hits=0
   const stroke=arm(action,12,13,150,()=>++hits)
   assert.equal(commit(stroke,stroke.hit-1),null)
   assert.equal(hits,0)
   assert.equal(commit(stroke,stroke.hit+skip),1)
   assert.equal(commit(stroke,stroke.end+2000),null)
   assert.equal(hits,1)
  }
 }
})

