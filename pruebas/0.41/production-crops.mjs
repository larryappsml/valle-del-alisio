/** Placas de producción originales. Cada columna es una cosecha del juego;
 * cada fila, una etapa existente 0–3. No modifica estado ni economía. */
export const productionCropIds=Object.freeze([
 'turnip','radish','berry','wild','bean','snowpea','wheat','corn','melon','pumpkin',
 'frost','beet','eggplant','potato'
]);
import {breezeFrame,drawRootedSprite} from './sprite-motion.mjs';
const W=16,H=16;
export const productionCropAnchor=Object.freeze([8,14]);
const columns=new Map(productionCropIds.map((id,i)=>[id,i]));
const plates=new Map(productionCropIds.map((id,col)=>[id,Object.freeze(
 Array.from({length:4},(_,row)=>Object.freeze([col*W,row*H,W,H]))
)]));
export function productionCropRect(id,stage=0){
 if(!columns.has(id))return null;
 return plates.get(id)[Math.max(0,Math.min(3,stage|0))];
}
let atlasReady=false;
function loadSheet(){
 if(typeof Image!=='function')return null;
 try{
  const sheet=new Image();
  sheet.decoding='async';
  if(typeof sheet.decode!=='function')sheet.onload=()=>{atlasReady=true;};
  sheet.src=new URL('./assets/production-crops.png',import.meta.url).href;
  if(typeof sheet.decode==='function')sheet.decode().then(()=>{atlasReady=true;}).catch(()=>{});
  return sheet;
 }catch{return null;}
}
const atlas=loadSheet();
export function drawProductionCrop(g,x,y,o={},sheet=atlasReady?atlas:null){
 const rect=productionCropRect(o.crop,o.stage);
 // A missing/unloaded sheet never blocks the existing atlas renderer.
 if(!rect||!sheet?.complete||sheet.naturalWidth!==productionCropIds.length*W||sheet.naturalHeight!==4*H)return false;
 const smoothing=g.imageSmoothingEnabled;
 g.imageSmoothingEnabled=false;
 try{
   const frame=(o.stage|0)>0?breezeFrame(o.time,o.seed,o.rain):0;
   drawRootedSprite(g,sheet,...rect,Math.round(x),Math.round(y),frame,2);
   return true;
 }finally{g.imageSmoothingEnabled=smoothing;}
}
