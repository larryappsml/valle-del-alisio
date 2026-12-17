/** Sparse, authored exterior decoration, all feet in native world pixels.
 * A visual prop never enters the tile, interaction or resource registries.
 */
import {ART_UNITS_PER_PIXEL as U,TILE_PIXELS as PX} from './pixel-grid.mjs';
export const edgePropFrames=Object.freeze({
 pot:Object.freeze({file:'edge-prop-pot.png',w:12,h:15,ax:6,ay:14,contact:[3,4,3,2,.29]}),
 rosemary:Object.freeze({file:'edge-prop-rosemary.png',w:17,h:14,ax:8,ay:13,contact:[6,6,3,3,.26]}),
 bench:Object.freeze({file:'edge-prop-bench.png',w:22,h:12,ax:11,ay:11,contact:[8,9,4,4,.34]}),
});

// The sites are choices, not a global scatter. At most one eligible object
// per small area; some areas intentionally stay empty if the map has no edge.
const sites=Object.freeze([
 ['ridge','rosemary',18,34,10], ['ridge','rosemary',47,40,9],
 ['pine-pass','rosemary',107,29,10], ['station','bench',146,28,12],
 ['station','pot',174,19,10], ['villa-alta','pot',69,50,7],
 ['villa-alta','bench',48,51,8], ['town','pot',85,112,8],
 ['town','bench',57,108,9], ['arrabal','pot',101,110,8],
 ['arrabal','rosemary',108,116,7], ['lake','bench',153,78,10],
 ['lake','rosemary',167,102,10], ['river','rosemary',117,131,13],
 ['river','bench',139,142,8], ['port','pot',59,127,10],
 ['port','bench',35,170,11], ['beach','rosemary',97,161,10],
 ['orchard-road','rosemary',207,100,10], ['ranch','pot',250,84,11],
 ['ranch','bench',264,80,10], ['ruins','rosemary',208,136,9],
 ['ruins','rosemary',229,151,10], ['umbria','rosemary',267,119,10],
 ['festival','bench',189,182,12], ['festival','pot',236,178,11],
]);
const nearType=new Set(['path','pave','calzada','lane','stone','gravel','brick','sand-path','cobbles','cobble']);
const naturalEdge=new Set(['rock','water','sand','field','forest','cliff']);
const bank=new Set(['grass','sand','field','meadow','darkGrass','clearing']);
const noFoot=new Set(['water','rock','bridge','stair','road','path','pave','calzada','lane','stone','gravel','brick','sand-path','cobbles','cobble']);
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
const hash=(x,y)=>(Math.imul(x+37,2654435761)^Math.imul(y+101,2246822507))>>>0;

export function makeEdgeProps({cell,painted,blocked}){
 const result=[];
 for(const [zone,key,cx,cy,radius] of sites){
  const area=[];
  for(let y=cy-radius;y<=cy+radius;y++)for(let x=cx-radius;x<=cx+radius;x++){
   const distance=Math.hypot(x-cx,y-cy);
   if(distance>radius)continue;
   const c=cell(x,y),tile=painted(x+.5,y+.5);
   if(c?.map!==zone||c.solid||c.apron||c.highShelf||!bank.has(c.ground)||!bank.has(tile)||blocked(x,y,0,key))continue;
   let sides=[];
   for(const [dx,dy] of dirs){
    const c2=cell(x+dx,y+dy);
    if(!c2)continue;
    const k=painted(x+dx+.5,y+dy+.5);
    const road=nearType.has(c2.ground)||nearType.has(k);
    const land=naturalEdge.has(c2.ground)||naturalEdge.has(k);
    if(key==='rosemary'?(road||land):road&&(!dx||key!=='bench'))sides.push([dx,dy,road]);
   }
   if(sides.length!==1)continue; // a verge, never squeezed by two corridors
   const [dx,dy,road]=sides[0],n=hash(x,y);
   if(key==='bench'&&[-1,1].some(v=>{
    const f=cell(x+v,y);
    return !f||f.solid||f.apron||noFoot.has(f.ground)||!bank.has(painted(x+v+.5,y+.5))||blocked(x+v,y,1,key);
   }))continue;
   // Away from the edge: both actual contact and baseline remain on this tile.
   // Native tangent displacement breaks grid repetition without pixel blur.
   const tangent=n%5-2,margin=key==='bench'?3:2;
   const px=x*PX+8-dx*margin+(dy?tangent:0),py=y*PX+9-dy*margin+(dx?tangent:0);
   if(px%PX===8&&py%PX===15)continue;
   if(result.some(o=>Math.hypot(o.tileX-x,o.tileY-y)<6))continue;
   area.push({kind:'piece',type:'edge-prop',id:'edge-'+key+'-'+x+'-'+y,key,zone,tileX:x,tileY:y,edge:[x+dx,y+dy],road,
    x:(px-8)/PX,y:(py-15)/PX,px,py,score:distance+(n%13)*.11-(road&&key!=='rosemary'?.8:0)});
  }
  area.sort((a,b)=>a.score-b.score||a.tileY-b.tileY||a.tileX-b.tileX);
  if(area.length)result.push(Object.freeze(area[0]));
 }
 return Object.freeze(result);
}

const sources=new Map();
function source(key){
 const spec=edgePropFrames[key];
 if(!spec||typeof Image==='undefined')return null;
 if(!sources.has(key)){
  const img=new Image();
  img.decoding='async';
  img.src=new URL('./assets/'+spec.file+'?v=edge1',import.meta.url).href;
  sources.set(key,img);
 }
 const img=sources.get(key);
 return img.complete&&img.naturalWidth===spec.w&&img.naturalHeight===spec.h?{img,spec}:null;
}
export function edgePropContact(o){
 if(o.type!=='edge-prop'||!source(o.key))return null;
 const [l,r,rows,drift,alpha]=edgePropFrames[o.key].contact;
 return {x:o.px,y:o.py-1,l,r,rows,drift,alpha};
}
export function paintEdgeProp(g,o){
 const a=source(o.key);
 if(!a)return false; // original scenery stays as the safe visual fallback
 const {img,spec:f}=a,smooth=g.imageSmoothingEnabled;
 g.imageSmoothingEnabled=false;
 g.drawImage(img,(o.px-f.ax)*U,(o.py-f.ay)*U,f.w*U,f.h*U);
 g.imageSmoothingEnabled=smooth;
 return true;
}
