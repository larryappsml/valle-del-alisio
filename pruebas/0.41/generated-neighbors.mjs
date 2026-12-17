/** Native pixel-art resident atlas dedicated to the 0.41 public preview. */
import {ART_UNITS_PER_PIXEL as U,snapArt} from './pixel-grid.mjs';
export const neighborIds=Object.freeze('celia nora mateo ines vera alba bruna dario adrian clara lucia bruno gabriel hugo samuel elisa nicolas marina leonardo olivia hector valentina tomas ulises aitana erik gael esteban amalia iris elias lia ismael rodrigo mia baltasar alex candela noa felix silvana leandro abril sira'.split(' '));
const portrait=64,bodyW=16,bodyH=32,width=512,height=576;
const directions=new Map([['down',0],['left',1],['right',2],['up',3]]);
const residentIndex=new Map(neighborIds.map((id,i)=>[id,i]));
export const generatedNeighborMotion=Object.freeze({
 width:832,height:1408,idle:5,walk:8,cellWidth:bodyW,cellHeight:bodyH
});
const stride=generatedNeighborMotion.idle+generatedNeighborMotion.walk;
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
function ready(s,w=width,h=height){return !!(s?.complete&&s.naturalWidth===w&&s.naturalHeight===h);}
const image=typeof Image==='function'?new Image():null;
export const generatedNeighborsReady=image?new Promise(resolve=>{
 image.decoding='async';
 image.addEventListener('load',()=>resolve(ready(image)),{once:true});
 image.addEventListener('error',()=>resolve(false),{once:true});
 image.src=new URL('./assets/generated-neighbors.png?v=0414',import.meta.url).href;
}):Promise.resolve(false);
const motion=typeof Image==='function'?new Image():null;
if(motion){
 motion.decoding='async';
 motion.src=new URL('./assets/generated-neighbors-motion.png?v=0416',import.meta.url).href;
}
/** Time zero is the settings toggle for reduced motion; the body remains still
 * even if its simulation position is still moving. Phase follows distance so
 * a villager doesn't treadmill at an obstruction or race a sprite on a bend. */
export function neighborMotionFrame(o={}){
 const row=residentIndex.get(o.style),time=o.time;
 if(row===undefined||!Number.isFinite(time)||time<=0||o.action)return 0;
 if(o.moving){
   const phase=Number.isFinite(o.phase)?((o.phase%1)+1)%1:(time%760)/760;
   return generatedNeighborMotion.idle+Math.floor(phase*generatedNeighborMotion.walk);
 }
 const t=(time+row*991)%(4720+(row%7)*235);
 if(t>=375&&t<510)return 2; // Blink when the source has recognizable eyes.
 if(t>=1570&&t<1800||t>=2540&&t<2720)return 1; // Breath/shoulder settle.
 if(t>=3290&&t<3500)return 3; // A brief look and small arm gesture.
 if(t>=3500&&t<3660)return 4; // Return to neutral.
 return 0;
}
export function neighborMotionRect(id,dir='down',f=0){
 const row=residentIndex.get(id);
 if(row===undefined||!Number.isInteger(f)||f<0||f>=stride)return null;
 return [((directions.get(dir)??0)*stride+f)*bodyW,row*bodyH,bodyW,bodyH];
}
function stamp(g,s,rect,x,y,w,h,sw=width,sh=height){
 if(!rect||!ready(s,sw,sh))return false;
 const smoothed=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 try{g.drawImage(s,...rect,x,y,w,h);}finally{g.imageSmoothingEnabled=smoothed;}
 return true;
}
export function drawGeneratedNeighbor(g,x,y,o={},s=image,m=motion){
 // Preserve original action fallback and native shadow/foot placement.
 if(o.action||!cells.has(o.style))return false;
 const dir=directions.has(o.dir)?o.dir:'down';
 const dx=snapArt(x+16)-8*U,dy=snapArt(y+29)-31*U,w=bodyW*U,h=bodyH*U;
 const f=neighborMotionFrame(o);
 const {width:mw,height:mh}=generatedNeighborMotion;
 if(f&&stamp(g,m,neighborMotionRect(o.style,dir,f),dx,dy,w,h,mw,mh))return true;
 return stamp(g,s,neighborAtlasRect(o.style,dir),dx,dy,w,h);
}
export function drawGeneratedPortrait(g,id,x=0,y=0,s=image){
 return stamp(g,s,neighborAtlasRect(id),Math.round(x),Math.round(y),portrait,portrait);
}
