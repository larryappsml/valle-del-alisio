/** Base tiles for the continuous world, always authored, sampled and copied
 * at 16×16 native px. The survey is consulted ONCE per tile center; edges
 * select from small fixed masks, not from the source contour at each pixel. */
import {quayWalkInk,pilotRibera,shortBankTongue} from './alisio-acabado.mjs?v=04211';
import {terrainArt} from './tierra-arte.mjs';
import {TILE_PIXELS as N} from './pixel-grid.mjs';
import {reliefGround} from './terrazas-relieve.mjs?v=0427';
import {biomeAccent,coastalBands,drawBiomeDetail,dryLimestone,isVegetation} from './biome-transitions.mjs?v=0425';
import {SEA_HALO,isSeaTile,orthogonalWaterDepth,freshwaterGrass} from './water-bands.mjs?v=0425';
import {contourTile,contourPixel} from './meadow-contours.mjs?v=0426';
import {marshEdge} from './litoral-polish.mjs';
import {snowDrift} from './north-snow.mjs?v=0427';
import {pavingJoint,JOINT_CURB,JOINT_GRASS,JOINT_SNOW,JOINT_SHADE} from './paving-joints.mjs';
import {landingJointTile,landingJointPixel} from './landing-joints.mjs?v=04211';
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
 snow:[[160,185,182],[203,214,199],[234,238,215]],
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
export const meadowAccent=biomeAccent;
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
 if(k==='snow'){const cloud=hash(x>>2,y>>2,variation)%13;return shade(cloud<2?mix(p[1],p[0],.22):cloud>9?mix(p[1],p[2],.32):p[1],(n%9)-3);}
 if(k==='water')return shade(p[1],(n%8)-3+group);
 return p[1];
}
function cornerUnder(u,v,n,e,s,w){
 return n&&w&&v<4&&u<cut[v]||n&&e&&v<4&&15-u<cut[v]||
  s&&w&&v>=12&&u<cut[15-v]||s&&e&&v>=12&&15-u<cut[15-v];
}
const seaPalette=[[65,187,172],[65,187,172],[29,144,167],[29,144,167],[11,83,129]];
function marineEdge(u,v,depth,edges,variant){
 const spans=[v,15-u,15-v,u];
 let closest=6,neighbor=depth;
 for(let side=0;side<4;side++){
  const rel=edges>>(side*2)&3;
  const d=spans[side];
  if(rel&&d<closest){closest=d;neighbor=depth+(rel===1?-1:1);}
 }
 const width=2+((hash(u>>1,v>>1,variant+27)>>2)&1);
 return closest<width?mix(seaPalette[depth],seaPalette[neighbor],(width-closest)*.49/width):seaPalette[depth];
}
function materialTile(k,adj,variant,season,group,phase,sea=false,waterBand=0,accent=0,diagonal=null,marineEdges=0,hasContour=false,quayWalk=false,ribera=0){
 const key=[k,...adj,variant,season,group,phase,sea,waterBand,accent,marineEdges,hasContour,quayWalk,ribera,...(diagonal??[])].join('/');
 if(matCache.has(key))return matCache.get(key);
 const px=new Uint8ClampedArray(N*N*4), depths=new Uint8Array(N*N);
 const paving=isPaving(k);
 const joints=paving&&(adj.some(isVegetation)||diagonal?.some(isVegetation));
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
  if(quayWalk)c=quayWalkInk(c,u,v);
  if(k==='grass'){
   if(hash(u,v,variant+18)%53===0)c=mix(c,flat(floor,u,v,season,variant,group,phase),.22);
   c=drawBiomeDetail(c,k,u,v,variant,accent,season);
  }
  if(k==='water'){
   const texture=terrainArt[sea?13:12];
   const offset=(((variant&3)*16+u)+(((variant>>2)&3)*16+v)*64)*3;
   const wave=[texture[offset],texture[offset+1],texture[offset+2]];
   if(sea){
    const palette=marineEdges?marineEdge(u,v,waterBand,marineEdges,variant):seaPalette[waterBand];
    const luma=Math.max(-17,Math.min(17,Math.round((wave[1]-122)*.26)));
    const deep=shade(palette,luma);
    c=d===0?mix([172,181,125],deep,.47):d<3?mix([135,200,168],deep,.58):deep;
    if(d<6&&hash(u>>1,v,variant)%13===1)c=shade(c,8);
    if(grd&&cornerUnder(u,v,n,e,s,w))c=flat(a,u,v,season,variant,group,phase,true);
    else depths[i]=d<16?d+1:waterBand<=3?24:42;
   }else{
    const core=mix([9,105,159],wave,.54),surf=[48,151,170],bank=[115,125,94];
    let edge=freshwaterGrass(u,v,adj,diagonal,variant);
    if(ribera&&isVegetation(adj[1])){
     const x=142+(ribera-1)%5,y=141+Math.floor((ribera-1)/5);
     const tongue=shortBankTongue(x,y,u,v);
     if(side===1&&d<tongue)edge=adj[1];
     if(!edge&&side===1&&d===tongue)c=mix(c,[71,113,99],.23);
     if(isVegetation(adj[2])&&isVegetation(diagonal[2])){
      // Only a genuine convex water corner: join both keyed turf edges
      // with one deeper piece. No rounding across the north-bank face.
      const hx=15-u,hy=15-v;
      const r=10+(hash(x,y,81)&1);
      const bend=hx*hx+hy*hy;
      if(bend<r*r)edge=adj[1];
      else if(!edge&&bend<(r+1)*(r+1))c=mix(c,[71,113,99],.30);
     }
    }
    const depth=d<16?d+1:waterBand===2?24:42;
    c=d===0?mix(surf,bank,.58):d<3?mix(surf,bank,.35):d<7?mix(surf,core,.33+(d-3)*.10):
      d<13?mix(surf,core,.68+(d-7)*.043):waterBand===2?mix(surf,core,.87):core;
    if(d<7&&hash(u>>1,v,variant)%13===1)c=shade(c,9);
    if(edge)c=flat(edge,u,v,season,variant,group,phase,true);
    else depths[i]=depth;
   }
  }else if(k==='sand'){
   const {strength,fringe,veg}=coastalBands(adj,variant,u,v);
   c=drawBiomeDetail(c,k,u,v,variant,accent,season);
   if(strength)c=dryLimestone(c,u,v,variant,season,strength);
   if(fringe&&!hasContour)c=shade(flat(adj[veg],u,v,season,variant,group,phase),fringe===1?7:-3);
  }else if(joints){
   const joint=pavingJoint(u,v,adj,diagonal,variant);
   if(joint===JOINT_GRASS||joint===JOINT_SNOW){
    const material=joint===JOINT_SNOW?'snow':'grass';
    const edgeDistance=Math.min(v,15-u,15-v,u);
    c=shade(flat(material,u,v,season,variant,group,phase),edgeDistance>=2?-7:0);
   }else if(joint===JOINT_CURB){
    c=v===0?mix(profiles[k][1],[160,143,100],.57):v===1?mix(profiles[k][1],profiles[k][0],.45):
     mix(profiles[k][1],[65,56,41],.20);
    if(u%8===0&&v>0)c=shade(c,-8);
   }else if(joint===JOINT_SHADE)c=mix(c,[72,59,45],.16);
  }else if(grd&&(k==='path'&&!hasContour||k==='field')){
   const blade=blades[((side%2?v:u)+variant)&15];
   if(cornerUnder(u,v,n&&family(adj[0])==='vegetation',e&&family(adj[1])==='vegetation',s&&family(adj[2])==='vegetation',w&&family(adj[3])==='vegetation')||
    (side!==0&&d<blade)||(k==='path'&&d===0&&blade>0)){
    c=flat(a,u,v,season,variant,group,phase);
    if(blade>1&&d<blade)c=shade(c,d===blade-1?6:-4);
   }else if(k==='path'&&d<3)c=mix(c,(ink[season]||ink.spring).path[0],.25+(2-d)*.09);
  }
  if(k==='snow'){
   const border=snowDrift(u,v,adj,variant);
   if(border)c=flat(border,u,v,season,variant,group,phase);
  }
  if(k==='marsh'){
   const shore=marshEdge(u,v,adj,variant);
   if(shore)c=mix(c,shore,.70);
  }
  if(k==='path'&&d>=3){const rut=n&&s&&!e&&!w?v:e&&w&&!n&&!s?u:-1;
   if((rut===4||rut===11)&&hash(u>>1,v>>1,variant)%6!==0)c=shade(c,-6);
  }
  if(k==='path'&&d>=3)c=drawBiomeDetail(c,k,u,v,variant,accent,season);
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
 const halo=SEA_HALO;
 for(let y=-halo;y<th+halo;y++){
  const row=[];
  for(let x=-halo;x<tw+halo;x++)row.push(read(x+x0,y+y0));
  cells.push(row);
 }
 const width=tw*N, target=img.data, stride=tw+2*halo;
 const ocean=x0<118&&y0+th>130?orthogonalWaterDepth(cells):null;
 for(let y=0;y<th;y++)for(let x=0;x<tw;x++){
  const wx=x+x0,wy=y+y0,ux=x+halo,vy=y+halo,k=cells[vy][ux],adj=sides.map(([u,v])=>cells[vy+v][ux+u]);
  const quayWalk=k==='quay'&&sample(wx+.5,wy+.5).k==='puerto-paseo';
  const ribera=k==='water'&&pilotRibera(wx,wy)?1+(wy-141)*5+(wx-142):0;
  const v=hash(wx,wy,5)&15,group=(hash(wx>>2,wy>>2,8)%9)-4;
  const sea=k==='water'&&isSeaTile(wx,wy);
  const diagonal=(k==='water'&&!sea||isPaving(k))?[cells[vy-1][ux-1],cells[vy-1][ux+1],cells[vy+1][ux+1],cells[vy+1][ux-1]]:null;
  const waterBand=k==='water'?(sea?ocean[vy*stride+ux]:adj.some(a=>a!=='water')?1:sides.some(([u,v])=>cells[vy+v*2][ux+u*2]!=='water')?2:3):0;
  const accent=isVegetation(k)||k==='sand'&&adj.every(a=>!isWet(a))||k==='path'&&adj.filter(a=>a==='path').length>=3?biomeAccent(wx,wy):0;
  let marineEdges=0;
  if(sea)for(let side=0;side<4;side++){
   const [u,v]=sides[side],next=ocean[(vy+v)*stride+ux+u];
   if(next&&((next===1)!==(waterBand===1)||(next===4)!==(waterBand===4)))marineEdges|=(next<waterBand?1:2)<<(side*2);
  }
  const contour=contourTile((a,b)=>cells[b-y0+halo]?.[a-x0+halo]??read(a,b),wx,wy);
  const {px,depths}=materialTile(k,adj,v,season,group,(wy>>1)&1,sea,waterBand,accent,diagonal,marineEdges,!!contour,quayWalk,ribera);
  const landing=landingJointTile(wx,wy,k,adj);
  for(let i=0;i<N;i++){
   const off=(y*N+i)*width+x*N;
   target.set(px.subarray(i*N*4,(i+1)*N*4),off*4);
   if(contour)for(let j=0;j<N;j++){
    const pixel=contour[i*N+j];
    if(pixel<8&&pixel===(k==='grass'?1:k==='snow'?2:k==='path'?3:4))continue;
    const {material,lip,shadow,speck}=contourPixel(contour,i*N+j);
    if(!material)continue;
    const dest=(off+j)*4;
    let c=material===k?[target[dest],target[dest+1],target[dest+2]]:
      flat(material,j,i,season,v,group,(wy>>1)&1);
    if(material==='sand'&&material!==k)c=dryLimestone(c,j,i,v,season,.75);
    if(lip)c=c.map((z,q)=>Math.round(z*[.75,.77,.78][q]));
    else if(shadow)c=c.map(z=>Math.round(z*.85));
    else if(speck)c=mix(c,(ink[season]||ink.spring).grass[0],.73);
    target.set(c,dest);
   }
   if(k==='water'&&waterMask)waterMask.set(depths.subarray(i*N,(i+1)*N),off);
   if(relief&&(k==='rock'||k==='grass'||k==='sand'))for(let j=0;j<N;j++){
    const profile=relief(x*N+j,y*N+i);
    if(!profile||profile.above===99&&k!=='rock')continue;
    const dest=(off+j)*4, old=[target[dest],target[dest+1],target[dest+2]];
    const grassColor=k==='rock'?grass(j,i,season,v,group,false):null;
    const rgb=reliefGround(k,wx*N+j,wy*N+i,season,1,old,profile,grassColor);
    target.set(rgb,dest);
   }
   if(landing)for(let j=0;j<N;j++){
    const dest=(off+j)*4;
    const c=landingJointPixel(landing,wx,wy,j,i,[target[dest],target[dest+1],target[dest+2]]);
    if(c)target.set(c,dest);
   }
  }
 }
 return img;
}
