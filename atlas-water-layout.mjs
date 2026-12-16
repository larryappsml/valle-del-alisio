/** Curated basins and coastlines on the saved district-local 40×30 grid.
 * Coordinates are tile corners. Planks and access routes are painted after water.
 */
export const MIRTO_BASIN=Object.freeze([[5,12],[7,10],[9,9],[10,7],[14,6],[17,5],[21,5],[23,6],[27,6],[31,8],[32,9],[35,10],[37,13],[37,17],[35,19],[34,21],[31,22],[29,24],[25,24],[22,25],[18,26],[14,25],[13,23],[9,23],[8,21],[6,20],[5,18],[4,16]]);
export const MIRTO_ISLAND=Object.freeze([[15,12],[17,11],[19,10],[22,11],[24,12],[24,14],[26,15],[24,17],[23,18],[21,19],[18,19],[17,18],[15,18],[14,16]]);
const CANDIL_TIDE_LINE=Object.freeze([16,16,15,16,17,18,17,16,16,17,17,18,18,18,19,19,19,18,17,17,18,17,17,18,18,18,18,17,17,17,18,18,19,19,18,18,17,17,16,16]);
export const MIRTO_BRIDGE_ROWS=Object.freeze([15,16]);
export function insidePolygon(x,y,points){
 let inside=false;
 for(let a=0,b=points.length-1;a<points.length;b=a++){
  const [u,v]=points[a],[p,q]=points[b];
  if((v>y)!==(q>y)&&x<(p-u)*(y-v)/(q-v)+u)inside=!inside;
 }
 return inside;
}
function line(points,set){
 let last=null;
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[u,v]=points[i],n=Math.max(Math.abs(u-a),Math.abs(v-b),1);
  for(let j=0;j<=n;j++){
   const x=Math.round(a+(u-a)*j/n),y=Math.round(b+(v-b)*j/n);
   if(last&&x!==last[0]&&y!==last[1])set(x,last[1]);
   set(x,y);last=[x,y];
  }
 }
}
const offsets=[[1,0],[0,1],[-1,0],[0,-1]];
const wet=(x,y)=>insidePolygon(x+.5,y+.5,MIRTO_BASIN)&&!insidePolygon(x+.5,y+.5,MIRTO_ISLAND);
export function carveMirto(tiles){
 const put=(x,y,k)=>{if(tiles[y]?.[x])tiles[y][x]=k;};
 for(let y=3;y<28;y++)for(let x=2;x<39;x++){
  const island=insidePolygon(x+.5,y+.5,MIRTO_ISLAND);
  if(wet(x,y)){put(x,y,'water');continue;}
  if(offsets.some(([u,v])=>wet(x+u,y+v)))put(x,y,'sand');
  else if(island)put(x,y,'grass');
 }
 const walk=(x,y)=>{if(tiles[y]?.[x]!=='water')put(x,y,'path');};
 for(const p of [
  [[20,0],[20,3],[16,3],[13,4],[9,5],[7,7],[5,8],[4,11],[3,12],[3,15],[0,15]],
  [[20,3],[25,3],[29,4],[33,6],[36,8],[37,11],[38,14],[38,15],[39,15]],
  [[3,15],[3,19],[5,22],[7,24],[9,26],[10,26],[10,29]],
  [[10,26],[14,27],[20,28],[25,27],[31,26],[35,24],[37,22],[38,19],[38,15]],
  [[25,15],[23,15],[22,16],[22,17],[20,17],[19,18],[17,17]],
 ])line(p,walk);
 for(const y of MIRTO_BRIDGE_ROWS)for(let x=24;x<=38;x++)put(x,y,tiles[y][x]==='water'?'bridge':'path');
 for(let y=22;y<=26;y++)for(const x of [11,12])put(x,y,y<=24?'bridge':'path');
 for(let x=25;x<=30;x++)put(x,6,tiles[6][x]==='water'?'bridge':'path');
 put(25,5,'path');put(30,5,'path');
 for(const [x,y] of [[12,5],[27,5],[33,10],[18,16],[20,14],[23,13],[7,23],[6,24]])if(tiles[y][x]==='water')put(x,y,'sand');
}
export function carveCandil(tiles){
 for(let x=0;x<40;x++){
  const tide=CANDIL_TIDE_LINE[x];
  for(let y=10;y<30;y++)tiles[y][x]=y===tide?'sand':y>tide?'water':'stone';
 }
 // Original quay to the beach still connects at local (39,16).
 for(let x=0;x<40;x++)for(let y=14;y<=16;y++)tiles[y][x]='stone';
 for(const [x,w,end] of [[4,3,25],[12,3,28],[22,3,26],[32,3,25]])
  for(let j=x;j<x+w;j++)for(let y=CANDIL_TIDE_LINE[j];y<end;y++)tiles[y][j]='bridge';
 // A curved sandy tooth and a stone platform for the old lighthouse path.
 for(const [x,y] of [[1,17],[2,17],[1,18],[3,18],[4,18],[7,18],[8,17],[8,18],[8,19]])if(tiles[y][x]==='water')tiles[y][x]='sand';
}
