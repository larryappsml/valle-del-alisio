/** Low native (16px tile) outcrops on existing rock, not new collision.
 * All dimensions and anchors are world tiles. The art ends at the original
 * south lip; the small cast shadow is decorative on the existing verge. */
import {terrainArt} from './tierra-arte.mjs';
import {strata} from './riscos-arte.mjs';

export const mesaSites=Object.freeze([
 {id:'lomita-sierra',map:'ridge',x:50,y:19,size:3,face:14,style:0,plants:[[12,15,'pine'],[34,24,'herb'],[23,9,'herb']]},
 {id:'lomita-huerta',map:'ranch',x:229,y:85,size:3,face:13,style:1,plants:[[14,13,'herb'],[31,22,'blossom'],[30,9,'blossom']]},
 {id:'lomita-umbria',map:'umbria',x:273,y:124,size:4,face:17,style:2,plants:[[15,19,'fern'],[42,20,'pine'],[25,36,'fern'],[51,37,'herb']]}
].map(Object.freeze));

export function mesaFits({x,y,size,map},get,occupied=()=>false){
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const c=get(x+i,y+j);
  if(!c||c.map!==map||c.ground!=='rock'||c.walkable||c.apron||c.paint||c.highShelf||
     c.resource||c.facade!=null||occupied(x+i,y+j))return false;
 }
 // Side flowers and benches can sit beyond the lip; only the 3 px shadow
 // reaches this unchanged walkable verge, below the normal sprite sorter.
 for(let i=0;i<size;i++){
  const c=get(x+i,y+size);
  if(!c||c.map!==map||c.solid||c.apron||c.resource||c.facade!=null||c.paint||
     !['grass','path'].includes(c.ground))return false;
 }
 return true;
}

const palette={
 spring:[148,170,66],summer:[156,180,69],autumn:[160,142,72],winter:[179,195,181]
};
const litho=[[130,111,85],[148,115,78],[111,103,87]];
const cache=new Map();
const mod=(a,b)=>((a%b)+b)%b;
const hash=(x,y,n=0)=>((Math.imul(x+45,73856093)^Math.imul(y+71,19349663)^Math.imul(n+23,83492791))>>>8)&255;
const blend=(a,b,t)=>Math.round(a+(b-a)*t);
const clamp=v=>Math.max(0,Math.min(255,v));

function nativeMesa(site,season){
 const {x:tx,y:ty,size,face,style,plants}=site,N=size*16,top=N-face,margin=3;
 const turf=terrainArt[season==='winter'?2:season==='autumn'?1:0],
       stone=strata[style],base=palette[season]??palette.spring;
 const cv=document.createElement('canvas');cv.width=N;cv.height=N+margin;
 const g=cv.getContext('2d');const img=g.createImageData(N,N+margin),data=img.data;
 for(let x=0;x<N;x++){
  const corner=Math.min(x,N-1-x),inset=Math.max(0,5-(corner>>1));
  const wav=hash(x>>1,ty,style)%3,lip=top+wav-(corner<5?2:0);
  for(let y=inset;y<N;y++){
   // Low gently clipped corners; wall face and turf break on the same lip.
   if(corner<5&&y>N-1-inset)continue;
   const wx=tx*16+x,wy=ty*16+y;let rgb;
   if(y<lip){
    const j=3*(mod(wx,64)+64*mod(wy,64));
    let shade=y<inset+2?4:y>lip-5?-8:0;
    if(corner<3)shade-=12;
    if(x>=N-3&&y>inset+3)shade-=5;
    const speck=hash(wx,wy,style);
    rgb=base.map((v,k)=>clamp(blend(v,turf[j+k],.58)+shade+(speck%7-3)));
    if(lip-y===1)rgb=[71,89,37];
    else if(lip-y===2&&speck%4===0)rgb=[174,185,69];
    else if(corner===0&&y>inset+2)rgb=litho[style].map(v=>clamp(v-31));
    else if(corner===1&&y>inset+2&&speck%4!==0)rgb=litho[style].map(v=>clamp(v-16));
   }else{
    const rel=y-lip,artY=Math.min(39,Math.floor(rel*40/Math.max(1,N-lip)));
    const u=mod(wx+19*ty,512),j=4*(u+512*artY),t=(stone[j+3]??0)*.60/255;
    const bevel=(corner<3?-12:0)+(y>N-4?-13:0)+(rel===0?-8:0);
    rgb=litho[style].map((v,k)=>clamp(blend(v,stone[j+k]??v,t)+bevel));
    if(rel===0)rgb=style===2?[60,62,41]:[84,73,43];
    if(rel===1&&hash(wx,wy,style)%5!==0)rgb=style===2?[113,109,74]:[153,125,65];
   }
   const i=(y*N+x)*4;data[i]=rgb[0];data[i+1]=rgb[1];data[i+2]=rgb[2];data[i+3]=255;
  }
 }
 g.putImageData(img,0,0);
 ['#372d234d','#372d2334','#372d231d'].forEach((c,i)=>{
  g.fillStyle=c;g.fillRect(4+i,N+i,N-8-2*i,1);
 });
 for(const [x,y,kind] of plants)vegetation(g,x,y,kind,season);
 return cv;
}
function vegetation(g,x,y,kind,season){
 const fill=(dx,dy,w,h,c)=>{g.fillStyle=c;g.fillRect(x+dx,y+dy,w,h);};
 const winter=season==='winter',autumn=season==='autumn';
 const [deep,leaf,sun]=winter?['#485c4d','#697d62','#a4ad7e']:autumn?['#4a5231','#7d8240','#a2a052']:['#304d2b','#547c38','#88a84b'];
 fill(-5,0,10,2,'#30342350');
 if(kind==='pine'){
  fill(-1,-6,2,7,'#705a3d');
  for(const [dy,w] of [[-13,1],[-12,3],[-10,5],[-8,7],[-6,9],[-4,11]]){
   fill(-(w>>1),dy,w,3,deep);fill(-(w>>1),dy,w-1,1,sun);fill(-(w>>1)+1,dy+1,w-2,1,leaf);
  }
  return;
 }
 if(kind==='fern'){
  fill(0,-8,1,9,leaf);
  for(const [dx,dy,w] of [[-2,-7,4],[-4,-5,7],[-5,-3,9],[-6,-1,11]]){
   fill(dx,dy,w,1,sun);fill(dx+1,dy+1,w-1,1,deep);
  }
  return;
 }
 fill(-4,-2,8,2,deep);fill(-3,-4,6,3,leaf);
 fill(-3,-4,2,1,sun);fill(0,-5,3,2,sun);fill(3,-3,2,1,leaf);
 if(kind==='blossom'&&!winter){
  fill(-3,-5,2,2,'#a55d7f');fill(-2,-5,1,1,'#eed0bb');
  fill(2,-6,2,2,'#b28292');fill(2,-6,1,1,'#f3dbb1');
 }
}

export function paintMiniMesas(g,box,get,occupied,season='spring'){
 for(const site of mesaSites){
  if(site.x>box.right+1||site.y>box.bottom+1||site.x+site.size<box.left||site.y+site.size<box.top||
     !mesaFits(site,get,occupied))continue;
  const key=site.id+'/'+season;
  if(!cache.has(key))cache.set(key,nativeMesa(site,season));
  g.drawImage(cache.get(key),site.x*16,site.y*16);
 }
}
