/** Base tiles for the continuous world, always authored, sampled and copied
 * at 16×16 native px. The survey is consulted ONCE per tile center; edges
 * select from small fixed masks, not from the source contour at each pixel. */
import {terrainArt} from './tierra-arte.mjs';
import {TILE_PIXELS as N} from './pixel-grid.mjs';
import {reliefGround} from './terrazas-relieve.mjs?v=0424';
const ink={
 spring:{grass:[[133,162,63],[150,174,72],[171,188,82]],path:[[189,146,86],[213,171,105],[224,186,124]]},
 summer:{grass:[[132,157,49],[153,174,57],[181,192,69]],path:[[191,147,81],[218,176,103],[229,186,116]]},
 autumn:{grass:[[137,116,53],[166,143,60],[182,160,79]],path:[[173,130,80],[199,153,95],[221,176,118]]},
 winter:{grass:[[154,170,149],[183,195,174],[212,222,204]],path:[[155,147,131],[179,169,146],[199,185,158]]}
};
const profiles={
 villa:[[166,149,120],[210,190,154],[235,215,179]],
 plaza:[[171,151,121],[216,195,164],[237,219,185]],
 stone:[[153,131,117],[193,174,157],[215,194,179]],
 quay:[[135,133,126],[175,172,160],[201,194,181]],
 rock:[[93,77,75],[132,115,112],[160,143,135]],
 sand:[[206,172,110],[230,197,135],[242,215,157]],
 field:[[100,69,38],[141,96,55],[170,119,76]],
 snow:[[157,178,189],[204,219,220],[231,239,238]],
 marsh:[[89,117,74],[113,143,98],[147,165,108]],
 water:[[39,115,153],[45,146,178],[95,180,185]]
};
const sides=[[0,-1],[1,0],[0,1],[-1,0]];
const cut=[4,2,1,1];
// Silhouettes for 2–3 px blades on a grass/stone join. Phase is chosen
// per cell, so no repetitive zipper line; the same rule applies in all biomes.
const blades=[0,0,1,2,3,2,0,1,2,0,0,1,3,2,1,0];
const matCache=new Map();
const hash=(x,y,n=0)=>{let r=Math.imul(x+391,1597334677)^Math.imul(y-195,3812015801)^Math.imul(n+23,1284865837);r=Math.imul(r^(r>>>16),73244475);return (r^(r>>>15))>>>0;};
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const limit=(v)=>Math.max(0,Math.min(255,v));
const shade=(a,d)=>a.map(z=>limit(z+d));
const grassId={spring:0,summer:0,autumn:1,winter:2};
/** One stable accent place per five cells on every row (20% density);
 * run the rule only on grassy cells, never on a doorway or on the path. */
export function meadowAccent(tx,ty){
 const block=Math.floor(tx/5),offset=tx-block*5;
 return offset===hash(block,ty,157)%5?1+(hash(tx,ty,159)%5):0;
}
function meadowMark(c,u,v,variant,accent,season){
 if(!accent||season==='winter')return c;
 const x=4+(variant%7),y=5+((variant>>1)%5);
 const dx=u-x,dy=v-y;
 if(accent<=2&&(dx===0&&dy>=-2&&dy<=1||dx===1&&dy===-1||dx===-1&&dy===0))
  return shade(c,dy===-2?12:-12);
 if(accent<=4&&accent>2&&(dx===0&&dy===0||Math.abs(dx)+Math.abs(dy)===1))
  return shade(c,dx===0&&dy===0?10:-14);
 if(accent===5&&Math.abs(dx)+Math.abs(dy)<=1)
  return mix(c,dx===0&&dy===0?[202,170,67]:[226,210,155],.43);
 return c;
}
const tileMap=(k,x,y)=>{
 if(k==='patio'||k==='villa-plaza')return 'plaza';
 if(k==='calzada'||k==='villa-calle')return 'villa';
 if(k==='quay'||k==='puerto-paseo'||k==='pave'&&x<113&&y>=119)return 'quay';
 if(k==='pave')return 'stone';
 if(k==='villa-parterre')return 'grass';
 if(k==='villa-arbol')return 'field';
 return k in profiles||k==='path'||k==='grass'?k:'grass';
};
export function worldTileMaterial(sample,x,y){return tileMap(sample(x+.5,y+.5).k,x,y);}
const isPaving=k=>['villa','plaza','stone','quay'].includes(k);
const isWet=k=>k==='water'||k==='marsh';
function family(k){return isPaving(k)?'pave':k==='grass'||k==='snow'?'vegetation':k;}
function grass(x,y,season,variation,group,bank){
 const pal=(ink[season]||ink.spring).grass, t=terrainArt[grassId[season]??0];
 // One of sixteen uncropped native meadow tiles. No mirrors or scale.
 const s=(((variation&3)*16+x)+(((variation>>2)&3)*16+y)*64)*3;
 let rgb=mix(pal[1],[t[s],t[s+1],t[s+2]],.40);
 const clump=hash(x>>2,y>>2,variation+7);
 if(clump%9===0&&((x+y)&3)<=1)rgb=mix(rgb,pal[(clump&1)?2:0],.26);
 if(bank)rgb=mix(rgb,pal[0],.22);
 return shade(rgb,group);
}
function stone(x,y,k,variation,parity){
 const pal=profiles[k]; const row=y>>3,dy=y&7,du=(x+((row^parity)?4:0))&7;
 const p=hash((x+((row^parity)?4:0))>>3,row,variation);
 if(dy===0||du===0)return shade(mix(pal[1],pal[0],.67),(p%8)-3);
 const corner=(du===1&&dy===1)||(du===7&&dy===7);
 if(corner)return mix(pal[0],pal[1],.54);
 const joint=dy===1&&du>=2&&du<=5?8:dy===7?-4:0;
 const fleck=hash(x,y,variation)%29;
 return shade(pal[1],p%19-9+joint+(fleck===0?-5:fleck===1?4:0));
}
function flat(k,x,y,season,variation,group,parity,bank=false){
 const n=hash(x,y,variation);
 if(k==='grass')return grass(x,y,season,variation,group,bank);
 if(isPaving(k))return stone(x,y,k,variation,parity);
 const p=k==='path'?(ink[season]||ink.spring).path:profiles[k]||profiles.path;
 if(k==='path'||k==='sand'){
  // Deliberate pixel clusters and the occasional loose gravel; never move
  // a texture in x/y to imitate diagonal wheel tracks or bend masonry.
  const patch=hash(x>>2,y>>2,(variation>>1)+11)%7;
  const c=n%29===0?p[n%2?0:2]:shade(p[1],patch-3+group);
  return c;
 }
 if(k==='field')return shade(p[y%4===0?0:y%4===1?2:1],(n%8)-3);
 if(k==='rock')return shade(p[hash(x>>2,y>>2,variation)%3],n%5-2);
 if(k==='marsh')return shade(p[(hash(x>>2,y>>2,variation)%6===1)?2:1],(n%6)-3);
 if(k==='snow')return shade(p[1],(n%9)-3+(n%14===0?8:0));
 if(k==='water')return shade(p[1],(n%8)-3+group);
 return p[1];
}
function cornerUnder(u,v,n,e,s,w){
 return n&&w&&v<4&&u<cut[v]||n&&e&&v<4&&15-u<cut[v]||
  s&&w&&v>=12&&u<cut[15-v]||s&&e&&v>=12&&15-u<cut[15-v];
}
function materialTile(k,adj,variant,season,group,phase,sea=false,waterBand=0,accent=0){
 const key=[k,...adj,variant,season,group,phase,sea,waterBand,accent].join('/');
 if(matCache.has(key))return matCache.get(key);
 const px=new Uint8ClampedArray(N*N*4), depths=new Uint8Array(N*N);
 const n=family(k)!==family(adj[0]),e=family(k)!==family(adj[1]),s=family(k)!==family(adj[2]),w=family(k)!==family(adj[3]);
 for(let v=0;v<N;v++)for(let u=0;u<N;u++){
  const i=v*N+u, dd=[n?v:16,e?15-u:16,s?15-v:16,w?u:16], d=Math.min(...dd), side=dd.indexOf(d);
  const a=adj[side]||k, grd=a==='grass'||a==='snow';
  // Layer 0: a continuous substrate on each tile. Pull the warm subsoil
  // through only where the vegetation stencil leaves small gaps.
  const floor=k==='sand'||k==='water'?k:'path';
  let c=flat(floor,u,v,season,variant,group,phase);
  // Layers 1–2: meadow cap and then the stone/soil top, which is covered
  // locally by the cardinal grass fringe defined below.
  if(k!=='path'&&k!=='sand'&&k!=='water')
   c=flat(k,u,v,season,variant,group,phase,isWet(a)&&d<2);
  if(k==='grass'){
   if(hash(u,v,variant+18)%53===0)c=mix(c,flat(floor,u,v,season,variant,group,phase),.22);
   c=meadowMark(c,u,v,variant,accent,season);
  }
  if(k==='water'){
   const texture=terrainArt[sea?13:12];
   const offset=(((variant&3)*16+u)+(((variant>>2)&3)*16+v)*64)*3;
   const wave=[texture[offset],texture[offset+1],texture[offset+2]];
   const core=mix(sea?[10,91,135]:[9,105,159],wave,.54);
   const surf=sea?[76,184,179]:[48,151,170], bank=sea?[184,173,114]:[115,125,94];
   const depth=d<16?d+1:waterBand===2?24:42;
   c=d===0?mix(surf,bank,.58):d<3?mix(surf,bank,.35):d<7?mix(surf,core,.33+(d-3)*.10):
     d<13?mix(surf,core,.68+(d-7)*.043):waterBand===2?mix(surf,core,.87):core;
   if(d<7&&hash(u>>1,v,variant)%13===1)c=shade(c,9);
   if(grd&&cornerUnder(u,v,n,e,s,w))c=flat(a,u,v,season,variant,group,phase,true);
   else depths[i]=depth;
  }else if(grd&&(isPaving(k)||k==='path'||k==='sand'||k==='field')){
   const blade=blades[((side%2?v:u)+variant)&15];
   if(cornerUnder(u,v,n&&family(adj[0])==='vegetation',e&&family(adj[1])==='vegetation',s&&family(adj[2])==='vegetation',w&&family(adj[3])==='vegetation')||
    (side!==0&&d<blade)||(k==='path'&&d===0&&blade>0)){
    c=flat(a,u,v,season,variant,group,phase);
    if(blade>1&&d<blade)c=shade(c,d===blade-1?6:-4);
   }
   else if(isPaving(k)&&side===0&&v<3){
    c=v===0?mix(profiles[k][1],[160,143,100],.57):v===1?mix(profiles[k][1],profiles[k][0],.45):
     mix(profiles[k][1],[65,56,41],.20);
    if(blade===3&&v===0)c=flat(a,u,v,season,variant,group,phase);
    if(u%8===0&&v>0)c=shade(c,-8);
   }else if(k==='path'&&d<3)c=mix(c,(ink[season]||ink.spring).path[0],.25+(2-d)*.09);
  }
  if(k==='path'&&d>=3){const rut=n&&s&&!e&&!w?v:e&&w&&!n&&!s?u:-1;
   if((rut===4||rut===11)&&hash(u>>1,v>>1,variant)%6!==0)c=shade(c,-6);
  }
  px.set([...c,255],i*4);
 }
 if(matCache.size>=420)matCache.delete(matCache.keys().next().value);
 const entry={px,depths};matCache.set(key,entry);return entry;
}

/** Paint one exact cached array for each tile; look at N/E/S/W only for edges.
 * Natural 3/4 cliff faces are a distinct relief pass over rock, like stairs;
 * props, projections, sea movement and physical collision remain independent. */
export function paintWorldTiles(img,x0,y0,tw,th,season,sample,relief=null,waterMask=null){
 const read=(x,y)=>worldTileMaterial(sample,x,y), cells=[];
 for(let y=-2;y<=th+1;y++){
  const row=[];
  for(let x=-2;x<=tw+1;x++)row.push(read(x+x0,y+y0));
  cells.push(row);
 }
 const width=tw*N, target=img.data;
 for(let y=0;y<th;y++)for(let x=0;x<tw;x++){
  const wx=x+x0,wy=y+y0,k=cells[y+2][x+2],adj=sides.map(([u,v])=>cells[y+2+v][x+2+u]);
  const v=hash(wx,wy,5)&15,group=(hash(wx>>2,wy>>2,8)%9)-4;
  const waterBand=k==='water'?(adj.some(a=>a!=='water')?1:sides.some(([u,v])=>cells[y+2+v*2][x+2+u*2]!=='water')?2:3):0;
  const {px,depths}=materialTile(k,adj,v,season,group,(wy>>1)&1,k==='water'&&wy>=130&&wx<118,waterBand,k==='grass'?meadowAccent(wx,wy):0);
  for(let i=0;i<N;i++){
   const off=(y*N+i)*width+x*N;
   target.set(px.subarray(i*N*4,(i+1)*N*4),off*4);
   if(k==='water'&&waterMask)waterMask.set(depths.subarray(i*N,(i+1)*N),off);
   if(relief&&(k==='rock'||k==='grass'||k==='sand'))for(let j=0;j<N;j++){
    const profile=relief(x*N+j,y*N+i);
    if(!profile||profile.above===99&&k!=='rock')continue;
    const dest=(off+j)*4, old=[target[dest],target[dest+1],target[dest+2]];
    const grassColor=k==='rock'?grass(j,i,season,v,group,false):null;
    const rgb=reliefGround(k,wx*N+j,wy*N+i,season,1,old,profile,grassColor);
    target.set(rgb,dest);
   }
  }
 }
 return img;
}
