/** Native contact profiles for two authored public rooms of the overworld.
 * Inputs are rendered tile materials only. No replacement tiles, terrain
 * geometry, collision or shadow overlays are created by these rules. */
const PAVING=new Set(['stone','plaza','villa','quay']);
const meadow=k=>k==='grass'||k==='snow';
const paved=k=>PAVING.has(k);
const colors={
 masias:{limestone:[192,166,135],chalk:[222,199,164],mortar:[151,125,94]},
 station:{limestone:[177,158,132],chalk:[210,191,161],mortar:[126,110,91]}
};
export const STATION_LIMESTONE=Object.freeze({
 ...colors.station,
 steps:Object.freeze(['#443d35','#65584a','#85725c','#a28d72','#b8a184','#d0b998','#e2c9a7']),
 // Tint used only inside the masonry cheek, tapering into the native stone band.
 cheek:'189,162,127'
});
export const MASIAS_THRESHOLDS=Object.freeze([
 {id:'masias-umbral-norte',l:214,r:216,t:72,b:74},
 {id:'masias-umbral-poniente',l:211,r:213,t:75,b:77},
 {id:'masias-umbral-bodega',l:219,r:222,t:75,b:77},
 {id:'masias-umbral-tomas',l:216,r:219,t:77,b:79},
].map(Object.freeze));
const near=(x,y,o)=>x>=o.l&&x<o.r&&y>=o.t&&y<o.b;
const mask=(adj,f)=>adj.reduce((m,k,i)=>f(k)?m|(1<<i):m,0);

export function landingJointTile(x,y,k,adj){
 if(x>=211&&x<=222&&y>=72&&y<=78){
  const gate=MASIAS_THRESHOLDS.find(o=>near(x,y,o));
  if(gate&&paved(k)){
   const edges=mask(adj,n=>n==='path');
   if(edges)return {name:gate.id,mode:'stone-to-dirt',edges,skin:'masias'};
  }
  if(gate&&k==='path'){
   const edges=mask(adj,paved);
   if(edges)return {name:gate.id,mode:x===220?'winery-weave':'gravel',edges,skin:'masias'};
  }
  if(paved(k)&&x<=219&&y<=77){
   const edges=mask(adj,meadow);
   if(edges)return {name:'masias-canto-perimetral',mode:'perimeter',edges,skin:'masias'};
  }
 }
 if(y>=37&&y<=42&&((x>=141&&x<=149)||(x>=165&&x<=173))){
  const onStairAxis=(x>=144&&x<=146)||(x>=168&&x<=170);
  if(k==='path'&&onStairAxis&&y===37)
   return {name:'estacion-descanso-pie',mode:'lower-step',edges:mask(adj,n=>n==='rock'||paved(n))|1,skin:'station'};
  if(k==='path'){
   const edges=mask(adj,n=>n==='rock'||paved(n));
   if(edges)return {name:'estacion-paso-de-arido',mode:'gravel',edges,skin:'station'};
  }
  if(k==='rock'||paved(k)){
   const edges=mask(adj,n=>n==='path');
   if(edges)return {name:'estacion-roca-a-paso',mode:k==='rock'?'rock-edge':'stone-to-dirt',edges,skin:'station'};
  }
 }
 return null;
}
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
function noise(x,y,s){
 let v=Math.imul(x+711,1597334677)^Math.imul(y+71,3812015801)^Math.imul(s+21,3266489917);
 v=Math.imul(v^(v>>>13),73244475);return (v^(v>>>17))>>>0;
}
export function landingJointPixel(plan,wx,wy,u,v,old){
 const d0=[v,15-u,15-v,u];
 let d=16,side=0;
 for(let i=0;i<4;i++)if(plan.edges&(1<<i)&&d0[i]<d){d=d0[i];side=i;}
 const ax=wx*16+u,ay=wy*16+v;
 const along=side%2?ay:ax;
 const {mode,skin}=plan,art=colors[skin];
 const seed=noise(ax,ay,31),course=noise(along>>2,(side%2?wx:wy),7);
 if(mode==='stone-to-dirt'||mode==='perimeter'||mode==='rock-edge'){
  if(d>=3)return null;
  if(mode==='rock-edge'){
   if(d===0)return mix(old,art.mortar,course%5===0?.12:.29);
   if(d===1&&course%4!==0)return mix(old,art.limestone,.36);
   return d===2&&seed%7===0?mix(old,art.chalk,.18):null;
  }
  if(d===0&&along%8!==0)return mix(old,art.mortar,mode==='perimeter'?.41:.52);
  if(d===1&&along%8!==0&&course%6!==0)return mix(old,art.chalk,.44);
  return d===2&&seed%13===0?mix(old,art.limestone,.35):null;
 }
 if(skin==='station'&&mode==='gravel'&&d<5){
  // Sparse contiguous chips fade out across the lower landing. Do not copy
  // a curb to the other three sides of the neighboring cell.
  const trail=[[0,1,1,2,3,2,1,0],[1,1,2,3,3,1,0,0],[0,0,1,2,3,2,1,1]];
  const length=trail[course%3][((along%8)+8)%8]+1;
  if(d<length)return mix(old,d===0?art.mortar:art.limestone,(length-d)*.09);
  return null;
 }
 if(mode==='lower-step'&&v<7){
  // One level line of limestone headers and shallow chips below. Not a
  // second step: no full-width riser, shadow, or matrix material is added.
  const length=5+noise((ax>>3),wy,13)%3,span=ax%8;
  if(v<2&&span>0&&span<=length)return mix(old,v===0?art.mortar:art.limestone,.46);
  if(v<5&&span>=2&&span<=length&&course%3!==0)return mix(old,art.limestone,.35-(v-2)*.07);
 }
 const limit=mode==='winery-weave'?7:5;
 if(d>=limit)return null;
 // Compact oblong aggregate, distributed by world coordinates so neither
 // adjacent tile nor paired mouth restarts a regular zipper pattern.
 const lump=noise(ax>>2,ay>>1,17),patch=lump%7<(d<2?5:3);
 const grain=lump>>4&3;
 if(patch&&(seed%11>3||grain===0)){
  const alpha=(1-d/limit)*(mode==='winery-weave'?.7:.56);
  return mix(old,seed%6===0?art.chalk:art.limestone,alpha);
 }
 if(d<3&&seed%11===1)return mix(old,art.mortar,(3-d)*.09);
 return null;
}
