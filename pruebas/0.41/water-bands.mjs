/** Native water geometry. Tile distance is Manhattan; a padded field lets all
 * chunks make exactly the same choices along their shared edges. */
export const SEA_HALO=3;
export const isSeaTile=(x,y)=>x<118&&y>=130;
export const seaBand=distance=>distance===1?'orilla':distance<=3?'media':'profunda';
export function orthogonalWaterDepth(cells){
 const h=cells.length,w=cells[0].length,depth=new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x;
  depth[i]=cells[y][x]==='water'?Math.min(4,1+(x?depth[i-1]:4),1+(y?depth[i-w]:4)):0;
 }
 for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){
  const i=y*w+x;
  if(depth[i])depth[i]=Math.min(depth[i],1+(x+1<w?depth[i+1]:4),1+(y+1<h?depth[i+w]:4));
 }
 return depth;
}

// Native 16×16 silhouettes. The north face owns the middle; its tips taper
// into lateral grass. Southern grass tucks across both outer corners.
const outerNorth=[6,5,4,3,2,1,1];
const outerSouth=[7,5,4,3,2,1,1];
const inner=[3,2,1];
const tongue=[2,2,3,3,2,1,1,2,3,2,2,1,2,2,1,1];
const vegetation=k=>k==='grass'||k==='snow';
const wet=k=>k==='water'||k==='marsh';
const pick=(a,b)=>a==='snow'&&b==='snow'?'snow':vegetation(a)?a:vegetation(b)?b:null;
export function freshwaterGrass(u,v,adj,diagonal,variant=0){
 const [n,e,s,w]=adj,[nw,ne,se,sw]=diagonal;
 if(!wet(n)&&!wet(w)&&u<(outerNorth[v]||0)&&pick(w,n))return pick(w,n);
 if(!wet(n)&&!wet(e)&&15-u<(outerNorth[v]||0)&&pick(e,n))return pick(e,n);
 if(!wet(s)&&!wet(w)&&u<(outerSouth[15-v]||0)&&pick(w,s))return pick(w,s);
 if(!wet(s)&&!wet(e)&&15-u<(outerSouth[15-v]||0)&&pick(e,s))return pick(e,s);
 if(vegetation(s)&&15-v<tongue[(u+variant)%16])return s;
 // Leave the central top edge open so the 3/4 earth lip can show.
 if(vegetation(w)&&u<tongue[(v+variant)%16])return w;
 if(vegetation(e)&&15-u<tongue[(v+variant)%16])return e;
 // Inside corners appear only when the land touches diagonally; a one-tile
 // rounded nib removes the staircase corner without widening the bank.
 if(wet(n)&&wet(w)&&vegetation(nw)&&u<(inner[v]||0))return nw;
 if(wet(n)&&wet(e)&&vegetation(ne)&&15-u<(inner[v]||0))return ne;
 if(wet(s)&&wet(w)&&vegetation(sw)&&u<(inner[15-v]||0))return sw;
 if(wet(s)&&wet(e)&&vegetation(se)&&15-u<(inner[15-v]||0))return se;
 return null;
}
