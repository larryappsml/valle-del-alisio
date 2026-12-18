/** Detailed façades use individually anchored native artwork. The threshold is
 * owned by resident-home-sites. Feet are opaque [left,right) columns of the
 * final seven native rows, not projected roofs or padded frame bounds. */
import {ART_UNITS_PER_PIXEL as U,snapArt} from './pixel-grid.mjs';
export const detailedFacades=Object.freeze({
 adrian:Object.freeze({path:'./assets/fachada-adrian-0424.png',width:96,height:104,doorX:48,doorY:104,feet:Object.freeze([19,77])}),
 bruno:Object.freeze({path:'./assets/fachada-bruno-0424.png',width:96,height:104,doorX:48,doorY:104,feet:Object.freeze([19,77])})
,
 mateo:Object.freeze({"path":"./assets/fachada-mateo-0425.png","width":96,"height":104,"doorX":48,"doorY":104,feet:Object.freeze([17,78])}),
 hugo:Object.freeze({"path":"./assets/fachada-hugo-0425.png","width":96,"height":104,"doorX":48,"doorY":104,feet:Object.freeze([15,81])}),
 nora:Object.freeze({"path":"./assets/fachada-nora-0425.png","width":96,"height":104,"doorX":48,"doorY":104,feet:Object.freeze([16,79])})
});
const images=new Map();
if(typeof Image!=='undefined'){
 for(const [id,{path}] of Object.entries(detailedFacades)){
  const img=new Image();
  img.decoding='async';
  img.src=new URL(path,import.meta.url).href;
  images.set(id,img);
 }
}
export function drawDetailedFacade(g,id,x,y,getImage=id=>images.get(id)){
 if(!Object.hasOwn(detailedFacades,id))return false;
 const {width,height,doorX,doorY}=detailedFacades[id],img=getImage(id);
 if(!img?.complete||img.naturalWidth!==width||img.naturalHeight!==height)return false;
 const smoothing=g.imageSmoothingEnabled;
 g.imageSmoothingEnabled=false;
 try{
  g.drawImage(img,snapArt(x-doorX*U),snapArt(y-doorY*U),width*U,height*U);
  return true;
 }finally{g.imageSmoothingEnabled=smoothing;}
}
