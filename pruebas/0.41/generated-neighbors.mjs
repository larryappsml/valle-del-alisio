/** Native pixel-art resident atlas dedicated to the 0.41 public preview. */
import {ART_UNITS_PER_PIXEL as U,snapArt} from './pixel-grid.mjs';
export const neighborIds=Object.freeze('celia nora mateo ines vera alba bruna dario adrian clara lucia bruno gabriel hugo samuel elisa nicolas marina leonardo olivia hector valentina tomas ulises aitana erik gael esteban amalia iris elias lia ismael rodrigo mia baltasar alex candela noa felix silvana leandro abril sira'.split(' '));
const portrait=64,bodyW=16,bodyH=32,width=512,height=576;
const directions=new Map([['down',0],['left',1],['right',2],['up',3]]);
const cells=new Map(neighborIds.map((id,i)=>{
 const x=(i%8)*64,y=Math.floor(i/8)*96;
 return [id,Object.freeze({
   face:Object.freeze([x,y,portrait,portrait]),
   poses:Object.freeze(Array.from({length:4},(_,j)=>Object.freeze([x+j*bodyW,y+portrait,bodyW,bodyH])))
 })];
}));
export function neighborAtlasRect(id,dir='portrait'){
 const cell=cells.get(id);
 return !cell?null:dir==='portrait'?cell.face:cell.poses[directions.get(dir)??0];
}
function ready(s){return !!(s?.complete&&s.naturalWidth===width&&s.naturalHeight===height);}
const image=typeof Image==='function'?new Image():null;
export const generatedNeighborsReady=image?new Promise(resolve=>{
 image.decoding='async';
 image.addEventListener('load',()=>resolve(ready(image)),{once:true});
 image.addEventListener('error',()=>resolve(false),{once:true});
 image.src=new URL('./assets/generated-neighbors.png?v=0414',import.meta.url).href;
}):Promise.resolve(false);
function stamp(g,s,rect,x,y,w,h){
 if(!rect||!ready(s))return false;
 const smoothed=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 try{g.drawImage(s,...rect,x,y,w,h);}finally{g.imageSmoothingEnabled=smoothed;}
 return true;
}
export function drawGeneratedNeighbor(g,x,y,o={},s=image){
 // No fabricated walk-strips: keep the exact generated directional pose stable.
 // A real scripted action can still use the authored action renderer.
 if(o.action||!cells.has(o.style))return false;
 const dir=directions.has(o.dir)?o.dir:'down';
 return stamp(g,s,neighborAtlasRect(o.style,dir),snapArt(x+16)-8*U,snapArt(y+29)-31*U,bodyW*U,bodyH*U);
}
export function drawGeneratedPortrait(g,id,x=0,y=0,s=image){
 return stamp(g,s,neighborAtlasRect(id),Math.round(x),Math.round(y),portrait,portrait);
}

