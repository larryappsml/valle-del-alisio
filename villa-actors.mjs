import {castIds} from './reparto-ids.mjs';
let cast;
if(typeof window!=='undefined'&&typeof Image==='function'){
 cast=new Image();
 cast.src=new URL('./assets/reparto-042.png',import.meta.url).href;
 try{await cast.decode()}catch{cast=null}
}
/** Native pixel sprites from Alisio's original character production sheets.
 * This module only paints. NPC identities, movement and persistence belong to the game.
 */
import {ACTOR_RECTS} from './villa-actor-rects.mjs';

export const VILLA_ART_IDS=Object.freeze(['mateo','lucia','rodrigo']);
const supported=new Set(VILLA_ART_IDS);
const DIRS=Object.freeze({down:0,left:1,right:2,up:3});
const TILE_ZOOM=2; // local art unit / authored pixel, as in pixel-grid.mjs
const BODY_W=16,BODY_H=32;
const artURL=new URL('./assets/villa-actors.png',import.meta.url).href;
let atlas=null,attempted=false;

export function prepareVillaActors(){
 if(!atlas&&!attempted&&typeof document!=='undefined'&&typeof Image==='function'){
  attempted=true;
  const image=new Image();
  image.decoding='async';
  image.src=artURL;
  atlas=image;
 }
 return !!atlas?.complete&&atlas.naturalWidth===960&&atlas.naturalHeight===1152;
}
/** Select by distance cycle supplied by movement(), not by wall-clock time. */
export function villaFrame(o={}){
 const row=Object.hasOwn(DIRS,o.dir)?DIRS[o.dir]:0;
 const t=Number.isFinite(o.time)?Math.max(0,o.time):0;
 const step=Number.isFinite(o.phase)?((o.phase%1+1)%1):0;
 const idle=Math.floor(t/245)%4;
 return {row,idle,step:Math.min(7,Math.floor(step*8))};
}
function stamp(g,key,col,row,x,y,w=BODY_W,h=BODY_H,scale=TILE_ZOOM){
 const rect=ACTOR_RECTS[key];
 if(!rect||col*w+w>rect[2]||row*h+h>rect[3])return;
 g.drawImage(atlas,rect[0]+col*w,rect[1]+row*h,w,h,x,y,w*scale,h*scale);
}
const snap=(p)=>Math.round(p/TILE_ZOOM)*TILE_ZOOM;
export function villaAppearance(raw){
 const a=raw?.version===1?raw:null;
 return {body:a?.body==='senda'?'senda':'ribera',skin:[0,1,2].includes(a?.skin)?a.skin:0,
   shirt:a?.shirt==='alt'?'shirt_alt':'shirt',pants:a?.trousers==='alt'?'pants_alt':'pants',
   hat:a?.hat==='none'?false:true};
}
export function drawVillaPerson(g,x,y,o={}){
 const index=castIds.indexOf(o.style);
 if(cast&&index>=0&&!o.action){
  const {row,idle,step}=villaFrame(o);
  const pose=o.moving?step%4<2:idle===2;
  const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
  g.drawImage(cast,64+row*16,index*64+(pose?32:0),16,32,snap(x+16)-16,snap(y+29)-62,32,64);
  g.imageSmoothingEnabled=smooth;
  return true;
 }
 const player=o.style==='player';
 // Keep existing action, kit anchors, particles, fishing and tool collisions intact.
 if(!(player||supported.has(o.style))||o.action||!prepareVillaActors())return false;
 const {row,idle,step}=villaFrame(o);
 const x0=snap(x+16)-8*TILE_ZOOM,y0=snap(y+29)-31*TILE_ZOOM;
 const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 try{
  if(player){
    const {body,skin,shirt,pants,hat}=villaAppearance(o.appearance);
    const col=o.moving?(o.run?12:4)+step:idle;
    for(const key of ['skin'+skin,pants,shirt,'hands'+skin,'hair',...(hat?['headwear']:[])])
     stamp(g,body+'/'+key,col,row,x0,y0);
  }else stamp(g,o.style+(o.moving?'/walk':'/idle'),o.moving?step:idle,row,x0,y0);
 }finally{g.imageSmoothingEnabled=smooth;}
 return true;
}
export function drawVillaPortrait(g,id,x=0,y=0,{expression='neutral'}={}){
 const i=castIds.indexOf(id);
 if(cast&&i>=0){g.drawImage(cast,0,i*64,64,64,x,y,64,64);return true}
 if(!supported.has(id)||!prepareVillaActors())return false;
 const frame=['happy','laugh','tender'].includes(expression)?1:expression==='worried'?2:0;
 const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 try{stamp(g,id+'/portrait',frame,0,x,y,64,64,1);}
 finally{g.imageSmoothingEnabled=smooth;}
 return true;
}
